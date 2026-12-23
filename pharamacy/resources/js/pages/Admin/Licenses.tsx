import { Head, router, useForm } from '@inertiajs/react';
import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    Eye,
    FileBadge,
    FileText,
    Pencil,
    Plus,
    Trash2,
    UploadCloud,
    X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CustomSelect from '@/components/CustomSelect';
import AdminLayout from '@/layouts/AdminLayout';

const LICENSE_TYPES = [
    { value: 'Form 20', label: 'Form 20 (Retail)' },
    { value: 'Form 21', label: 'Form 21 (Schedule C/C1)' },
    { value: 'Form 20B', label: 'Form 20B (Wholesale)' },
    { value: 'Form 21B', label: 'Form 21B (Wholesale C/C1)' },
    { value: 'Other', label: 'Other' },
];

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const inputClass =
    'w-full h-11 rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 hover:border-slate-300/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 transition-all px-3.5 text-[14px]';

const labelClass = 'block text-[13px] font-medium text-slate-700 mb-1.5';

function formatDisplayDate(iso: string): string {
    if (!iso) return '';
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
    if (!y || !m || !d) return iso;
    return `${String(d).padStart(2, '0')} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

function ToggleSwitch({
    checked,
    onChange,
    label,
}: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0a6e58]/40 focus-visible:ring-offset-2 ${
                checked ? 'bg-[#0a6e58]' : 'bg-slate-300'
            }`}
        >
            <span
                className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
                }`}
            />
        </button>
    );
}

function CustomDatePicker({
    label,
    value,
    onChange,
    required,
    placeholder = 'Select date',
}: {
    label: string;
    value: string;
    onChange: (iso: string) => void;
    required?: boolean;
    placeholder?: string;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const parsed = useMemo(() => {
        if (value) {
            const [y, m, d] = value.slice(0, 10).split('-').map(Number);
            if (y && m && d) return new Date(y, m - 1, d);
        }
        return new Date();
    }, [value]);

    const [viewYear, setViewYear] = useState(parsed.getFullYear());
    const [viewMonth, setViewMonth] = useState(parsed.getMonth());

    useEffect(() => {
        if (open) {
            setViewYear(parsed.getFullYear());
            setViewMonth(parsed.getMonth());
        }
    }, [open, parsed]);

    useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        if (open) document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [open]);

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const prevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const nextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    const selectDay = (day: number) => {
        const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        onChange(iso);
        setOpen(false);
    };

    const selectedIso = value ? value.slice(0, 10) : '';
    const today = new Date();
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const years = useMemo(() => {
        const current = new Date().getFullYear();
        const arr: number[] = [];
        for (let y = current - 25; y <= current + 25; y++) arr.push(y);
        return arr;
    }, []);

    return (
        <div ref={ref} className="relative">
            <label className={labelClass}>
                {label} {required && '*'}
            </label>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className={`${inputClass} flex items-center justify-between text-left cursor-pointer ${
                    open ? 'bg-white ring-2 ring-[#0a6e58]/15 border-[#0a6e58]/60' : ''
                }`}
            >
                <span className={value ? 'text-slate-900 font-medium' : 'text-slate-400'}>
                    {value ? formatDisplayDate(value) : placeholder}
                </span>
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            {open && (
                <div className="absolute left-0 sm:left-0 w-[296px] bottom-full mb-2 z-[70] rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                        <button
                            type="button"
                            onClick={prevMonth}
                            className="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition cursor-pointer shrink-0"
                            aria-label="Previous month"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <div className="flex items-center gap-1.5">
                            <div className="relative">
                                <select
                                    value={viewMonth}
                                    onChange={(e) => setViewMonth(Number(e.target.value))}
                                    className="appearance-none h-8 rounded-full border border-slate-200 bg-[#f4f6f5] pl-3 pr-3 text-xs font-semibold text-slate-800 hover:border-slate-300 focus:outline-none focus:border-[#0a6e58] focus:ring-2 focus:ring-[#0a6e58]/15 cursor-pointer text-center"
                                >
                                    {MONTHS.map((m, idx) => (
                                        <option key={m} value={idx}>
                                            {m.slice(0, 3)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="relative">
                                <select
                                    value={viewYear}
                                    onChange={(e) => setViewYear(Number(e.target.value))}
                                    className="appearance-none h-8 rounded-full border border-slate-200 bg-[#f4f6f5] pl-3 pr-3 text-xs font-semibold text-slate-800 hover:border-slate-300 focus:outline-none focus:border-[#0a6e58] focus:ring-2 focus:ring-[#0a6e58]/15 cursor-pointer text-center tabular-nums"
                                >
                                    {years.map((y) => (
                                        <option key={y} value={y}>
                                            {y}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={nextMonth}
                            className="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition cursor-pointer shrink-0"
                            aria-label="Next month"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center mb-1">
                        {DAYS.map((d) => (
                            <span key={d} className="text-[11px] font-semibold text-slate-400 py-1">
                                {d}
                            </span>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center">
                        {Array.from({ length: firstDay }).map((_, idx) => (
                            <span key={`empty-${idx}`} />
                        ))}
                        {Array.from({ length: daysInMonth }).map((_, idx) => {
                            const day = idx + 1;
                            const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                            const isSelected = iso === selectedIso;
                            const isToday = iso === todayIso;
                            return (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => selectDay(day)}
                                    className={`h-8 w-8 mx-auto rounded-lg text-xs font-medium transition cursor-pointer ${
                                        isSelected
                                            ? 'bg-[#0a6e58] text-white font-semibold shadow-sm'
                                            : isToday
                                              ? 'border border-[#0a6e58] text-[#0a6e58] font-semibold hover:bg-[#0a6e58]/10'
                                              : 'text-slate-700 hover:bg-slate-100'
                                    }`}
                                >
                                    {day}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => {
                                onChange(todayIso);
                                setOpen(false);
                            }}
                            className="text-xs font-semibold text-[#0a6e58] hover:underline cursor-pointer"
                        >
                            Today
                        </button>
                        {value && (
                            <button
                                type="button"
                                onClick={() => {
                                    onChange('');
                                    setOpen(false);
                                }}
                                className="text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default function AdminLicenses({ licenses }: { licenses: any[] }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [viewingLicense, setViewingLicense] = useState<any | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, post, reset, processing, errors, clearErrors } = useForm({
        title: '',
        license_type: 'Form 20',
        license_number: '',
        holder_name: '',
        issuing_authority: '',
        issue_date: '',
        expiry_date: '',
        is_primary: false,
        is_active: true,
        certificate: null as File | null,
        remove_certificate: false,
    });

    const openAddModal = () => {
        clearErrors();
        setEditingId(null);
        reset();
        setFormOpen(true);
    };

    const startEdit = (lic: any) => {
        clearErrors();
        setEditingId(lic.id);
        setData({
            title: lic.title || '',
            license_type: lic.license_type || 'Form 20',
            license_number: lic.license_number || '',
            holder_name: lic.holder_name || '',
            issuing_authority: lic.issuing_authority || '',
            issue_date: lic.issue_date?.slice(0, 10) || '',
            expiry_date: lic.expiry_date?.slice(0, 10) || '',
            is_primary: Boolean(lic.is_primary),
            is_active: Boolean(lic.is_active),
            certificate: null,
            remove_certificate: false,
        });
        setFormOpen(true);
    };

    const closeFormModal = () => {
        setFormOpen(false);
        setEditingId(null);
        clearErrors();
        reset();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId) {
            router.post(
                `/admin/licenses/${editingId}`,
                {
                    ...data,
                    _method: 'put',
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => closeFormModal(),
                }
            );
        } else {
            post('/admin/licenses', {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => closeFormModal(),
            });
        }
    };

    const existingCertUrl = useMemo(() => {
        if (!editingId || data.remove_certificate) return null;
        const lic = licenses.find((l) => l.id === editingId);
        return lic?.certificate_path ? `/storage/${lic.certificate_path}` : null;
    }, [editingId, data.remove_certificate, licenses]);

    return (
        <AdminLayout title="License Management">
            <Head title="Licenses" />

            {/* Clean Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h2
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="text-2xl font-bold text-slate-900 tracking-tight"
                    >
                        Drug Licenses
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage your pharmacy regulatory licenses, expiry dates, and uploaded certificates.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openAddModal}
                    style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                    className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition active:scale-[0.98] cursor-pointer shrink-0"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add License</span>
                </button>
            </div>

            {/* Clean Minimal Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-[14px]">
                        <thead className="bg-[#f4f6f5] border-b border-slate-200/80 text-slate-600 text-xs uppercase tracking-wider font-semibold">
                            <tr>
                                <th className="px-6 py-3.5">Title</th>
                                <th className="px-5 py-3.5">Type</th>
                                <th className="px-5 py-3.5">License No.</th>
                                <th className="px-5 py-3.5">Expiry</th>
                                <th className="px-6 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {licenses.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-14 text-center">
                                        <FileBadge className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                                        <p className="text-sm font-semibold text-slate-700">No licenses added yet</p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Click &ldquo;Add License&rdquo; to upload your first pharmacy license.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                licenses.map((lic) => (
                                    <tr key={lic.id} className="hover:bg-[#f4f6f5]/60 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <span className="font-semibold text-slate-900">{lic.title}</span>
                                                {lic.is_primary && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#0a6e58]/10 text-[#0a6e58]">
                                                        Primary
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-slate-700">{lic.license_type}</td>
                                        <td className="px-5 py-4 font-mono text-[13px] text-slate-700">
                                            {lic.license_number}
                                        </td>
                                        <td className="px-5 py-4 text-slate-700 tabular-nums whitespace-nowrap">
                                            {formatDisplayDate(lic.expiry_date)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setViewingLicense(lic)}
                                                    className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition cursor-pointer"
                                                    title="View details"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    <span>View</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(lic)}
                                                    className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold text-[#0a6e58] bg-[#0a6e58]/10 hover:bg-[#0a6e58]/15 transition cursor-pointer"
                                                    title="Edit license"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => router.delete(`/admin/licenses/${lic.id}`)}
                                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-red-600 bg-red-50 hover:bg-red-100 transition cursor-pointer"
                                                    aria-label="Delete"
                                                    title="Delete license"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add / Edit Modal Popup (Portaled to body to avoid container clipping) */}
            {formOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
                        onClick={closeFormModal}
                    >
                        <div
                            className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                        >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]">
                            <div>
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-lg font-bold text-slate-900"
                                >
                                    {editingId ? 'Edit License' : 'Add New License'}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Fill in the regulatory details and optionally attach the certificate file.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeFormModal}
                                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={submit} className="p-6 space-y-5 overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>License Title *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Primary Retail Drug License"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        className={inputClass}
                                        required
                                    />
                                    {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
                                </div>
                                <div>
                                    <label className={labelClass}>License Type *</label>
                                    <CustomSelect
                                        value={data.license_type}
                                        options={LICENSE_TYPES}
                                        onChange={(val) => setData('license_type', val)}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>License Number *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. UP-LKO-20-2026-0001"
                                        value={data.license_number}
                                        onChange={(e) => setData('license_number', e.target.value)}
                                        className={inputClass}
                                        required
                                    />
                                    {errors.license_number && (
                                        <p className="text-xs text-red-600 mt-1">{errors.license_number}</p>
                                    )}
                                </div>
                                <div>
                                    <label className={labelClass}>Holder Name *</label>
                                    <input
                                        type="text"
                                        placeholder="Registered license holder"
                                        value={data.holder_name}
                                        onChange={(e) => setData('holder_name', e.target.value)}
                                        className={inputClass}
                                        required
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Issuing Authority *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. State Food & Drug Administration"
                                        value={data.issuing_authority}
                                        onChange={(e) => setData('issuing_authority', e.target.value)}
                                        className={inputClass}
                                        required
                                    />
                                </div>

                                {/* Custom Calendar Date Pickers */}
                                <CustomDatePicker
                                    label="Issue Date"
                                    value={data.issue_date}
                                    onChange={(val) => setData('issue_date', val)}
                                    required
                                    placeholder="Select issue date"
                                />
                                <CustomDatePicker
                                    label="Expiry Date"
                                    value={data.expiry_date}
                                    onChange={(val) => setData('expiry_date', val)}
                                    required
                                    placeholder="Select expiry date"
                                />
                            </div>

                            {/* Certificate Upload (PDF / Image) */}
                            <div className="rounded-xl border border-slate-200/80 bg-[#f4f6f5] p-4 space-y-3">
                                <div>
                                    <p className="text-[13px] font-semibold text-slate-800">
                                        License Certificate (PDF or Image)
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        PDF, PNG, JPG or WebP • Max 5MB (Optional)
                                    </p>
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
                                    onChange={(e) =>
                                        setData((prev) => ({
                                            ...prev,
                                            certificate: e.target.files?.[0] || null,
                                            remove_certificate: false,
                                        }))
                                    }
                                    className="hidden"
                                />
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 shadow-2xs transition cursor-pointer"
                                    >
                                        <UploadCloud className="w-4 h-4 text-[#0a6e58]" />
                                        <span>
                                            {data.certificate || existingCertUrl ? 'Replace Certificate' : 'Upload Certificate'}
                                        </span>
                                    </button>
                                    {data.certificate && (
                                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 px-3 h-9 rounded-xl max-w-[260px] truncate">
                                            <FileText className="w-3.5 h-3.5 text-[#0a6e58] shrink-0" />
                                            <span className="truncate">{data.certificate.name}</span>
                                        </span>
                                    )}
                                    {!data.certificate && existingCertUrl && (
                                        <a
                                            href={existingCertUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a6e58] bg-white border border-[#0a6e58]/20 px-3 h-9 rounded-xl hover:bg-[#0a6e58]/5"
                                        >
                                            <FileText className="w-3.5 h-3.5" />
                                            <span>Current File</span>
                                        </a>
                                    )}
                                    {(data.certificate || existingCertUrl) && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData((prev) => ({
                                                    ...prev,
                                                    certificate: null,
                                                    remove_certificate: true,
                                                }));
                                                if (fileInputRef.current) fileInputRef.current.value = '';
                                            }}
                                            className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-white border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>Remove</span>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Proper Toggle Switches */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#f4f6f5] border border-slate-200/80">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">Primary License</p>
                                        <p className="text-xs text-slate-500">
                                            Highlight this license first on the public portal.
                                        </p>
                                    </div>
                                    <ToggleSwitch
                                        checked={data.is_primary}
                                        onChange={(next) => setData('is_primary', next)}
                                        label="Primary License"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={closeFormModal}
                                    className="h-10 px-5 rounded-full border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                    className="h-10 px-6 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                                >
                                    {processing ? 'Saving...' : editingId ? 'Update License' : 'Add License'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>,
                    document.body
                )}

            {/* View Full Details Modal (Portaled to body to avoid container clipping) */}
            {viewingLicense &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
                        onClick={() => setViewingLicense(null)}
                    >
                        <div
                            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                        >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]">
                            <div className="flex items-center gap-2.5">
                                <FileBadge className="w-5 h-5 text-[#0a6e58]" />
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-lg font-bold text-slate-900"
                                >
                                    License Details
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setViewingLicense(null)}
                                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4 text-sm">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs text-slate-500">Title</p>
                                    <p className="font-bold text-slate-900 text-base mt-0.5">{viewingLicense.title}</p>
                                </div>
                                {viewingLicense.is_primary && (
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#0a6e58]/10 text-[#0a6e58] shrink-0">
                                        Primary
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                                <div>
                                    <p className="text-xs text-slate-500">License Type</p>
                                    <p className="font-semibold text-slate-800 mt-0.5">{viewingLicense.license_type}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">License Number</p>
                                    <p className="font-mono font-semibold text-slate-800 mt-0.5">
                                        {viewingLicense.license_number}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Holder Name</p>
                                    <p className="font-medium text-slate-800 mt-0.5">{viewingLicense.holder_name || '—'}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Issuing Authority</p>
                                    <p className="font-medium text-slate-800 mt-0.5">
                                        {viewingLicense.issuing_authority || '—'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Issue Date</p>
                                    <p className="font-medium text-slate-800 mt-0.5">
                                        {formatDisplayDate(viewingLicense.issue_date)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Expiry Date</p>
                                    <p className="font-medium text-slate-800 mt-0.5">
                                        {formatDisplayDate(viewingLicense.expiry_date)}
                                    </p>
                                </div>
                            </div>

                            {viewingLicense.certificate_path && (
                                <div className="pt-3 border-t border-slate-100">
                                    <p className="text-xs text-slate-500 mb-2">Attached Certificate</p>
                                    <a
                                        href={`/storage/${viewingLicense.certificate_path}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-[#0a6e58]/10 text-[#0a6e58] text-xs font-semibold hover:bg-[#0a6e58]/15 transition"
                                    >
                                        <FileText className="w-4 h-4" />
                                        <span>Open Certificate File</span>
                                    </a>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const lic = viewingLicense;
                                        setViewingLicense(null);
                                        startEdit(lic);
                                    }}
                                    className="h-9 px-4 rounded-full bg-[#0a6e58]/10 text-[#0a6e58] text-xs font-semibold hover:bg-[#0a6e58]/15 cursor-pointer"
                                >
                                    Edit License
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewingLicense(null)}
                                    className="h-9 px-4 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                    document.body
                )}
        </AdminLayout>
    );
}
