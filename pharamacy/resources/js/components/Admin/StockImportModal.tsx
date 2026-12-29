import { router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Download,
    FileSpreadsheet,
    Loader2,
    Upload,
    X,
} from 'lucide-react';
import { FormEvent, RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface ImportFieldMeta {
    key: string;
    label: string;
    required: boolean;
    hint: string;
}

interface PreviewData {
    headers: string[];
    sample_rows: string[][];
    total_rows: number;
    suggested_mapping: Record<string, number | null>;
    fields: ImportFieldMeta[];
}

interface StockImportModalProps {
    open: boolean;
    onClose: () => void;
    triggerRef?: RefObject<HTMLButtonElement | null>;
}

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function parseNumericString(raw: string): number | null {
    if (!raw) {
        return null;
    }
    const cleaned = raw.replace(/,/g, '');
    const match = cleaned.match(/-?\d+(?:\.\d+)?/);
    if (!match) {
        return null;
    }
    const num = Number(match[0]);
    return Number.isFinite(num) ? Math.max(0, num) : null;
}

export default function StockImportModal({ open, onClose, triggerRef }: StockImportModalProps) {
    const [step, setStep] = useState<'upload' | 'map'>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<PreviewData | null>(null);
    const [mapping, setMapping] = useState<Record<string, number | null>>({});
    const [mrpFallbackMode, setMrpFallbackMode] = useState<'zero' | 'markup'>('zero');
    const [mrpMarkupPercent, setMrpMarkupPercent] = useState<number>(25);
    const [runInBackground, setRunInBackground] = useState<boolean>(false);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const previewAbortRef = useRef<AbortController | null>(null);
    const wasOpenRef = useRef(false);

    const matchedCount = useMemo(
        () => Object.values(mapping).filter((idx) => idx !== null && idx !== undefined).length,
        [mapping],
    );

    const isNameMapped = mapping.name !== null && mapping.name !== undefined;

    const resetState = () => {
        if (previewAbortRef.current) {
            previewAbortRef.current.abort();
            previewAbortRef.current = null;
        }
        setStep('upload');
        setFile(null);
        setPreview(null);
        setMapping({});
        setMrpFallbackMode('zero');
        setMrpMarkupPercent(25);
        setRunInBackground(false);
        setLoadingPreview(false);
        setImporting(false);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleClose = () => {
        if (importing) {
            return;
        }
        resetState();
        onClose();
    };

    // Keyboard Escape dismissal and abort in-flight preview on unmount/close.
    useEffect(() => {
        if (!open) {
            if (wasOpenRef.current) {
                wasOpenRef.current = false;
                triggerRef?.current?.focus();
            }
            return;
        }

        wasOpenRef.current = true;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !importing) {
                event.preventDefault();
                resetState();
                onClose();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            if (previewAbortRef.current) {
                previewAbortRef.current.abort();
                previewAbortRef.current = null;
            }
        };
    }, [open, importing, onClose, triggerRef]);

    const handleFileSelect = (selected: File | null) => {
        setError(null);
        setFile(selected);
    };

    const handlePreview = async (e: FormEvent) => {
        e.preventDefault();
        if (!file) {
            setError('Please choose a CSV or Excel (.xlsx) file first.');
            return;
        }

        if (previewAbortRef.current) {
            previewAbortRef.current.abort();
        }
        const controller = new AbortController();
        previewAbortRef.current = controller;

        setLoadingPreview(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('csv_file', file);

            const response = await fetch('/admin/medicines/import/preview', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getXsrfToken(),
                },
                body: formData,
                signal: controller.signal,
            });

            if (response.status === 401 || response.status === 419) {
                setError('Your session expired. Please refresh the page and sign in again.');
                return;
            }

            if (response.status === 429) {
                setError('Too many import attempts. Please wait a minute and try again.');
                return;
            }

            const json = await response.json();

            if (!response.ok || !json?.success) {
                const validationMsg = json?.errors?.csv_file?.[0];
                setError(
                    validationMsg ||
                        json?.message ||
                        'Unable to read this file. Please check it is a valid .csv, .xlsx, or .txt file.',
                );
                return;
            }

            const data = json.data as PreviewData;
            setPreview(data);
            setMapping(data.suggested_mapping || {});
            setRunInBackground((data.total_rows ?? 0) >= 1000);
            setStep('map');
        } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
                return;
            }
            setError('Network error while reading the file. Please try again.');
        } finally {
            if (previewAbortRef.current === controller) {
                previewAbortRef.current = null;
            }
            setLoadingPreview(false);
        }
    };

    const handleImport = () => {
        if (!file || !isNameMapped) {
            setError('Please map a column to Medicine / Item Name before importing.');
            return;
        }

        setImporting(true);
        setError(null);

        const formData = new FormData();
        formData.append('csv_file', file);
        formData.append('mapping', JSON.stringify(mapping));
        formData.append('mrp_fallback_mode', mrpFallbackMode);
        formData.append('mrp_markup_percent', String(mrpFallbackMode === 'markup' ? mrpMarkupPercent : 0));
        formData.append('run_in_background', runInBackground ? '1' : '0');

        router.post('/admin/medicines/import', formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                resetState();
                onClose();
            },
            onError: (errors) => {
                setError(
                    errors.csv_file ||
                        errors.mapping ||
                        errors.mrp_markup_percent ||
                        'Import failed. No changes were saved — please verify your file and column mapping.',
                );
            },
            onFinish: () => {
                setImporting(false);
            },
        });
    };

    if (!open || typeof document === 'undefined') {
        return null;
    }

    const previewFields = [
        { key: 'name', label: 'Medicine Name' },
        { key: 'quantity', label: 'Qty' },
        { key: 'mrp', label: 'MRP' },
        { key: 'purchase_rate', label: 'PTR' },
        { key: 'manufacturer', label: 'Company' },
    ];

    return createPortal(
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="stock-import-modal-title"
                className={`w-full ${step === 'map' ? 'max-w-3xl' : 'max-w-md'} bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col transition-all`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#f4f6f5] shrink-0">
                    <div>
                        <h3
                            id="stock-import-modal-title"
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-lg font-bold text-slate-900"
                        >
                            {step === 'upload' ? 'Import Stock (CSV / Excel / TXT)' : 'Map Columns & Preview'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {step === 'upload'
                                ? 'Works with Marg ERP, Tally, MediVision, Busy, Vyapar (.csv, .xlsx, .txt).'
                                : 'Match your file columns with our inventory fields before importing.'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={importing}
                        className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer disabled:opacity-50"
                        aria-label="Close"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                {step === 'upload' ? (
                    <form onSubmit={handlePreview} className="p-6 space-y-5 overflow-y-auto">
                        {error && (
                            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="rounded-xl border border-dashed border-slate-300 bg-[#f4f6f5] p-6 text-center space-y-3">
                            {file ? (
                                <FileSpreadsheet className="w-8 h-8 text-[#0a6e58] mx-auto" />
                            ) : (
                                <Upload className="w-8 h-8 text-[#0a6e58] mx-auto" />
                            )}
                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    {file ? file.name : 'Choose a .csv, .xlsx, or .txt stock report'}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">
                                    Max 10 MB • Supports fixed-width print reports (.txt) with auto Value ÷ Qty → PTR.
                                </p>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".csv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                                className="hidden"
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="h-9 px-4 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                            >
                                {file ? 'Change File' : 'Browse File'}
                            </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <a
                                href="/admin/medicines/sample-csv"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a6e58] hover:underline"
                            >
                                <Download className="w-3.5 h-3.5" />
                                Sample CSV
                            </a>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="h-9 px-4 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loadingPreview || !file}
                                    style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                    className="inline-flex items-center gap-1.5 h-9 px-5 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer disabled:opacity-50"
                                >
                                    {loadingPreview && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    <span>{loadingPreview ? 'Reading...' : 'Next: Map Columns'}</span>
                                </button>
                            </div>
                        </div>
                    </form>
                ) : (
                    <div className="flex flex-col min-h-0 flex-1">
                        <div className="p-6 space-y-5 overflow-y-auto flex-1">
                            {error && (
                                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* File Summary Strip */}
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0a6e58]/5 border border-[#0a6e58]/15 px-4 py-2.5 text-xs">
                                <div className="flex items-center gap-2 text-slate-800 font-semibold min-w-0">
                                    <FileSpreadsheet className="w-4 h-4 text-[#0a6e58] shrink-0" />
                                    <span className="truncate">{file?.name}</span>
                                </div>
                                <div className="flex items-center gap-3 text-slate-600 shrink-0">
                                    <span>
                                        <strong className="text-slate-900">{preview?.total_rows ?? 0}</strong> rows found
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[#0a6e58] font-semibold">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        {matchedCount} columns mapped
                                    </span>
                                </div>
                            </div>

                            {/* Column Mapping Grid */}
                            <div>
                                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2.5">
                                    Column Mapping
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {preview?.fields.map((field) => {
                                        const selectedIdx = mapping[field.key];
                                        const isMapped = selectedIdx !== null && selectedIdx !== undefined;
                                        return (
                                            <div
                                                key={field.key}
                                                className={`rounded-xl border px-3.5 py-2.5 ${
                                                    field.required && !isMapped
                                                        ? 'border-amber-300 bg-amber-50/50'
                                                        : 'border-slate-200 bg-white'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <label
                                                        htmlFor={`map-${field.key}`}
                                                        className="text-xs font-semibold text-slate-800"
                                                    >
                                                        {field.label}
                                                        {field.required && (
                                                            <span className="text-red-500 ml-0.5">*</span>
                                                        )}
                                                    </label>
                                                    <span className="text-[10px] text-slate-400 truncate">
                                                        {field.hint}
                                                    </span>
                                                </div>
                                                <select
                                                    id={`map-${field.key}`}
                                                    value={isMapped ? String(selectedIdx) : ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setMapping((prev) => ({
                                                            ...prev,
                                                            [field.key]: val === '' ? null : Number(val),
                                                        }));
                                                        if (error) {
                                                            setError(null);
                                                        }
                                                    }}
                                                    className="w-full h-9 rounded-lg border border-slate-200 bg-[#f4f6f5] px-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/20 focus:border-[#0a6e58]"
                                                >
                                                    <option value="">— Skip this field —</option>
                                                    {preview.headers.map((header, idx) => {
                                                        const sampleVal = preview.sample_rows[0]?.[idx] ?? '';
                                                        const previewText = sampleVal
                                                            ? ` (e.g. ${sampleVal.slice(0, 28)})`
                                                            : '';
                                                        return (
                                                            <option key={`${header}-${idx}`} value={idx}>
                                                                {header || `Column ${idx + 1}`}{previewText}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Missing MRP Fallback Options */}
                            <div className="rounded-xl border border-slate-200 bg-[#f4f6f5]/70 p-4 space-y-3">
                                <div>
                                    <p className="text-xs font-semibold text-slate-800">
                                        If MRP is missing (or 0) on a row
                                    </p>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                        Applies <strong>only</strong> to rows where MRP is missing. Existing MRP values are never changed.
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setMrpFallbackMode('zero')}
                                        className={`h-8 px-3.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                            mrpFallbackMode === 'zero'
                                                ? 'bg-[#0a6e58] text-white border-[#0a6e58]'
                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        Keep MRP as ₹0
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setMrpFallbackMode('markup')}
                                        className={`h-8 px-3.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                            mrpFallbackMode === 'markup'
                                                ? 'bg-[#0a6e58] text-white border-[#0a6e58]'
                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        Purchase Rate + Markup %
                                    </button>
                                </div>

                                {mrpFallbackMode === 'markup' && (
                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                        {[20, 25, 30].map((pct) => (
                                            <button
                                                key={pct}
                                                type="button"
                                                onClick={() => setMrpMarkupPercent(pct)}
                                                className={`h-7 px-3 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                                    mrpMarkupPercent === pct
                                                        ? 'bg-[#0a6e58]/15 text-[#0a6e58] border-[#0a6e58]/40'
                                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                }`}
                                            >
                                                +{pct}%
                                            </button>
                                        ))}
                                        <div className="inline-flex items-center gap-1.5 ml-1">
                                            <span className="text-[11px] text-slate-500">Custom:</span>
                                            <input
                                                type="number"
                                                min={0}
                                                max={500}
                                                step={1}
                                                value={mrpMarkupPercent}
                                                onChange={(e) => setMrpMarkupPercent(Math.max(0, Math.min(500, Number(e.target.value) || 0)))}
                                                className="w-16 h-7 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/20 focus:border-[#0a6e58]"
                                            />
                                            <span className="text-xs text-slate-500">%</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Live Preview Table */}
                            {preview && preview.sample_rows.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                                        Preview (first {Math.min(3, preview.sample_rows.length)} rows)
                                    </p>
                                    <div className="rounded-xl border border-slate-200 overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-[#f4f6f5] border-b border-slate-200 text-slate-600 font-semibold">
                                                <tr>
                                                    {previewFields.map((pf) => (
                                                        <th key={pf.key} className="px-3 py-2 whitespace-nowrap">
                                                            {pf.label}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {preview.sample_rows.slice(0, 3).map((row, rowIdx) => {
                                                    const directPtr =
                                                        mapping.purchase_rate !== null && mapping.purchase_rate !== undefined
                                                            ? parseNumericString(row[mapping.purchase_rate] || '')
                                                            : null;
                                                    const stockVal =
                                                        mapping.stock_value !== null && mapping.stock_value !== undefined
                                                            ? parseNumericString(row[mapping.stock_value] || '')
                                                            : null;
                                                    const qtyVal =
                                                        mapping.quantity !== null && mapping.quantity !== undefined
                                                            ? parseNumericString(row[mapping.quantity] || '')
                                                            : null;
                                                    const derivedPtr =
                                                        directPtr !== null
                                                            ? directPtr
                                                            : stockVal !== null && qtyVal !== null && qtyVal > 0
                                                              ? stockVal / qtyVal
                                                              : null;

                                                    return (
                                                        <tr key={rowIdx}>
                                                            {previewFields.map((pf) => {
                                                                const colIdx = mapping[pf.key];
                                                                let val =
                                                                    colIdx !== null && colIdx !== undefined
                                                                        ? row[colIdx] || '—'
                                                                        : '—';

                                                                if (
                                                                    pf.key === 'purchase_rate' &&
                                                                    directPtr === null &&
                                                                    derivedPtr !== null
                                                                ) {
                                                                    val = `₹${derivedPtr.toFixed(2)} (auto)`;
                                                                }

                                                                if (pf.key === 'mrp') {
                                                                    const parsedMrp =
                                                                        colIdx !== null && colIdx !== undefined
                                                                            ? parseNumericString(row[colIdx] || '')
                                                                            : null;
                                                                    if (parsedMrp === null || parsedMrp <= 0) {
                                                                        if (
                                                                            mrpFallbackMode === 'markup' &&
                                                                            derivedPtr !== null &&
                                                                            derivedPtr > 0 &&
                                                                            mrpMarkupPercent > 0
                                                                        ) {
                                                                            const est = derivedPtr * (1 + mrpMarkupPercent / 100);
                                                                            val = `₹${est.toFixed(2)} (PTR+${mrpMarkupPercent}%)`;
                                                                        } else {
                                                                            val = '₹0.00';
                                                                        }
                                                                    }
                                                                }

                                                                return (
                                                                    <td
                                                                        key={pf.key}
                                                                        className="px-3 py-2 text-slate-700 whitespace-nowrap"
                                                                    >
                                                                        {val}
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                    <p className="text-[11px] text-slate-400 mt-1.5">
                                        Safe import: if any error happens, no changes are saved. You can also undo the last import for 24 hours (up to 5,000 rows).
                                    </p>
                                </div>
                            )}

                            {/* Optional Background Queue for Large Files */}
                            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={runInBackground}
                                    onChange={(e) => setRunInBackground(e.target.checked)}
                                    className="mt-0.5 rounded border-slate-300 text-[#0a6e58] focus:ring-[#0a6e58]"
                                />
                                <span>
                                    <span className="font-semibold text-slate-800">
                                        Run in background queue
                                    </span>
                                    <span className="block text-[11px] text-slate-500 mt-0.5">
                                        Recommended for large distributor files (1,000+ rows). Requires a running queue worker (`php artisan queue:work`).
                                    </span>
                                </span>
                            </label>
                        </div>

                        {/* Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t border-slate-100 bg-[#f4f6f5] shrink-0">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep('upload');
                                    setError(null);
                                }}
                                disabled={importing}
                                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Back</span>
                            </button>
                            <div className="flex flex-wrap items-center gap-2">
                                {!isNameMapped && (
                                    <span className="text-[11px] font-medium text-amber-700">
                                        Map &ldquo;Medicine / Item Name&rdquo; to enable import
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    disabled={importing}
                                    className="h-9 px-4 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleImport}
                                    disabled={importing || !isNameMapped}
                                    title={!isNameMapped ? 'Map Medicine / Item Name to enable import' : undefined}
                                    style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                    className="inline-flex items-center gap-1.5 h-9 px-5 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {importing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    <span>
                                        {importing
                                            ? runInBackground
                                                ? 'Queueing...'
                                                : 'Importing...'
                                            : runInBackground
                                              ? `Queue ${preview?.total_rows ?? 0} Rows`
                                              : `Import ${preview?.total_rows ?? 0} Rows`}
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>,
        document.body,
    );
}
