import { Head, router, useForm } from '@inertiajs/react';
import {
    Download,
    Eye,
    Pencil,
    Pill,
    Plus,
    Search,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CustomSelect from '@/components/CustomSelect';
import AdminLayout from '@/layouts/AdminLayout';

const AVAILABILITY_OPTIONS = [
    { value: 'in_stock', label: 'In Stock' },
    { value: 'low_stock', label: 'Low Stock' },
    { value: 'out_of_stock', label: 'Out of Stock' },
];

const SCHEDULE_OPTIONS = [
    { value: 'OTC', label: 'OTC (Over the Counter)' },
    { value: 'Schedule H', label: 'Schedule H' },
    { value: 'Schedule H1', label: 'Schedule H1' },
    { value: 'Schedule X', label: 'Schedule X' },
];

const SCHEDULE_BADGE_CLASSES: Record<string, string> = {
    OTC: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Schedule H': 'bg-amber-50 text-amber-800 border-amber-200',
    'Schedule H1': 'bg-orange-50 text-orange-800 border-orange-200',
    'Schedule X': 'bg-red-50 text-red-700 border-red-200',
};

const AVAILABILITY_STYLES: Record<string, { badge: string; dot: string; label: string }> = {
    in_stock: { badge: 'bg-[#0a6e58]/10 text-[#0a6e58]', dot: 'bg-[#109675]', label: 'In Stock' },
    low_stock: { badge: 'bg-amber-50 text-amber-800', dot: 'bg-amber-500', label: 'Low Stock' },
    out_of_stock: { badge: 'bg-red-50 text-red-700', dot: 'bg-red-500', label: 'Out of Stock' },
};

const inputClass =
    'w-full h-11 rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 hover:border-slate-300/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 transition-all px-3.5 text-[14px]';

const labelClass = 'block text-[13px] font-medium text-slate-700 mb-1.5';

export default function AdminMedicines({ medicines, filters }: { medicines: any; filters: any }) {
    const [formOpen, setFormOpen] = useState(false);
    const [csvOpen, setCsvOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [viewingMedicine, setViewingMedicine] = useState<any | null>(null);
    const [search, setSearch] = useState(filters?.q || '');
    const csvInputRef = useRef<HTMLInputElement>(null);
    const isFirstRender = useRef(true);

    // Debounced live search on typing (300ms)
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                '/admin/medicines',
                search ? { q: search } : {},
                { preserveState: true, preserveScroll: true, replace: true }
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const { data, setData, post, put, reset, processing, clearErrors } = useForm({
        name: '',
        brand_name: '',
        generic_name: '',
        manufacturer: '',
        category: '',
        dosage_form: '',
        pack_size: '',
        schedule_type: 'OTC',
        availability: 'in_stock',
        quantity: 0,
        mrp: 0,
        purchase_rate: '',
    });

    const csvForm = useForm<{ csv_file: File | null }>({ csv_file: null });

    const openAddModal = () => {
        clearErrors();
        setEditingId(null);
        reset();
        setFormOpen(true);
    };

    const startEdit = (m: any) => {
        clearErrors();
        setEditingId(m.id);
        setData({
            name: m.name || '',
            brand_name: m.brand_name || '',
            generic_name: m.generic_name || '',
            manufacturer: m.manufacturer || '',
            category: m.category || '',
            dosage_form: m.dosage_form || '',
            pack_size: m.pack_size || '',
            schedule_type: m.schedule_type || 'OTC',
            availability: m.availability || 'in_stock',
            quantity: m.quantity ?? 0,
            mrp: m.mrp ?? 0,
            purchase_rate: m.purchase_rate ?? '',
        });
        setFormOpen(true);
    };

    const closeFormModal = () => {
        setFormOpen(false);
        setEditingId(null);
        clearErrors();
        reset();
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId) {
            put(`/admin/medicines/${editingId}`, {
                preserveScroll: true,
                onSuccess: () => closeFormModal(),
            });
        } else {
            post('/admin/medicines', {
                preserveScroll: true,
                onSuccess: () => closeFormModal(),
            });
        }
    };

    const submitCsv = (e: FormEvent) => {
        e.preventDefault();
        if (!csvForm.data.csv_file) return;
        csvForm.post('/admin/medicines/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                csvForm.reset();
                setCsvOpen(false);
                if (csvInputRef.current) csvInputRef.current.value = '';
            },
        });
    };

    const handleSearch = (e?: FormEvent) => {
        if (e) e.preventDefault();
        router.get('/admin/medicines', { q: search }, { preserveState: true });
    };

    return (
        <AdminLayout title="Medicines & Stock Inventory">
            <Head title="Medicines & Stock" />

            {/* Clean Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h2
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="text-2xl font-bold text-slate-900 tracking-tight"
                    >
                        Medicines &amp; Stock
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage inventory, pricing, schedule types, and bulk CSV imports.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => setCsvOpen(true)}
                        className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 shadow-2xs transition cursor-pointer"
                    >
                        <Upload className="w-4 h-4 text-[#0a6e58]" />
                        <span>Import CSV</span>
                    </button>
                    <button
                        type="button"
                        onClick={openAddModal}
                        style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                        className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition active:scale-[0.98] cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Medicine</span>
                    </button>
                </div>
            </div>

            {/* Clean Search Bar */}
            <form onSubmit={handleSearch} className="mb-5 flex items-center gap-2.5">
                <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search medicines by name, brand, or generic..."
                        className="w-full h-10 pl-10 pr-4 rounded-full border border-slate-200/80 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 shadow-2xs text-sm transition"
                    />
                </div>
                <button
                    type="submit"
                    className="h-10 px-5 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-[#0a6e58] text-sm font-semibold shadow-2xs transition cursor-pointer"
                >
                    Search
                </button>
            </form>

            {/* Clean Minimal Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-[14px]">
                        <thead className="bg-[#f4f6f5] border-b border-slate-200/80 text-slate-600 text-xs uppercase tracking-wider font-semibold">
                            <tr>
                                <th className="px-6 py-3.5">Medicine</th>
                                <th className="px-4 py-3.5">Schedule</th>
                                <th className="px-4 py-3.5">Availability</th>
                                <th className="px-4 py-3.5 text-right">Qty</th>
                                <th className="px-4 py-3.5 text-right">MRP</th>
                                <th className="px-4 py-3.5 text-right">PTR</th>
                                <th className="px-6 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {medicines.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-14 text-center">
                                        <Pill className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                                        <p className="text-sm font-semibold text-slate-700">No medicines found</p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Add a medicine or import a CSV file to populate your inventory.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                medicines.data.map((m: any) => {
                                    const schedule = m.schedule_type || 'OTC';
                                    const avail = AVAILABILITY_STYLES[m.availability] || AVAILABILITY_STYLES.in_stock;
                                    return (
                                        <tr key={m.id} className="hover:bg-[#f4f6f5]/60 transition-colors">
                                            <td className="px-6 py-3.5">
                                                <p className="font-semibold text-slate-900">{m.name}</p>
                                                {(m.brand_name || m.manufacturer) && (
                                                    <p className="text-xs text-slate-500 mt-0.5">
                                                        {[m.brand_name, m.manufacturer].filter(Boolean).join(' • ')}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                                                        SCHEDULE_BADGE_CLASSES[schedule] || SCHEDULE_BADGE_CLASSES.OTC
                                                    }`}
                                                >
                                                    {schedule}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${avail.badge}`}
                                                >
                                                    <span className={`w-1.5 h-1.5 rounded-full ${avail.dot}`} />
                                                    {avail.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 tabular-nums text-right text-slate-700 font-medium">
                                                {m.quantity}
                                            </td>
                                            <td className="px-4 py-3.5 tabular-nums text-right font-semibold text-slate-900">
                                                ₹{m.mrp}
                                            </td>
                                            <td className="px-4 py-3.5 tabular-nums text-right text-slate-600">
                                                {m.purchase_rate ? `₹${m.purchase_rate}` : '—'}
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setViewingMedicine(m)}
                                                        className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition cursor-pointer"
                                                    >
                                                        <Eye className="w-3.5 h-3.5" />
                                                        <span>View</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(m)}
                                                        className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold text-[#0a6e58] bg-[#0a6e58]/10 hover:bg-[#0a6e58]/15 transition cursor-pointer"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                        <span>Edit</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => router.delete(`/admin/medicines/${m.id}`)}
                                                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-red-600 bg-red-50 hover:bg-red-100 transition cursor-pointer"
                                                        aria-label="Delete"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Bar */}
                {medicines?.links && medicines.links.length > 3 && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-t border-slate-100 bg-[#f4f6f5]/60">
                        <p className="text-xs text-slate-500">
                            Showing <span className="font-semibold text-slate-700">{medicines.from ?? 0}</span> to{' '}
                            <span className="font-semibold text-slate-700">{medicines.to ?? 0}</span> of{' '}
                            <span className="font-semibold text-slate-700">{medicines.total ?? 0}</span> medicines
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                            {medicines.links.map((link: any, idx: number) => {
                                const label = String(link.label)
                                    .replace('&laquo; Previous', 'Prev')
                                    .replace('Next &raquo;', 'Next')
                                    .replace('&laquo;', '«')
                                    .replace('&raquo;', '»');
                                return (
                                    <button
                                        key={`${label}-${idx}`}
                                        type="button"
                                        disabled={!link.url}
                                        onClick={() =>
                                            link.url &&
                                            router.get(link.url, {}, { preserveState: true, preserveScroll: true })
                                        }
                                        className={`h-8 min-w-[32px] px-3 rounded-full text-xs font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                            link.active
                                                ? 'bg-[#0a6e58] text-white shadow-2xs'
                                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Add / Edit Modal (Portaled to body) */}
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
                                        {editingId ? 'Edit Medicine' : 'Add Medicine'}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Update medicine details, stock quantity, and pricing.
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
                                        <label className={labelClass}>Medicine Name *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Paracetamol 500mg Tab"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Brand Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Calpol 500"
                                            value={data.brand_name}
                                            onChange={(e) => setData('brand_name', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Generic Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Acetaminophen"
                                            value={data.generic_name}
                                            onChange={(e) => setData('generic_name', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Manufacturer</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. GSK"
                                            value={data.manufacturer}
                                            onChange={(e) => setData('manufacturer', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Category</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Cardiac, Antibiotic"
                                            value={data.category}
                                            onChange={(e) => setData('category', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Dosage Form</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Tablet, Syrup"
                                            value={data.dosage_form}
                                            onChange={(e) => setData('dosage_form', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Pack Size</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Strip of 10"
                                            value={data.pack_size}
                                            onChange={(e) => setData('pack_size', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Schedule Type *</label>
                                        <CustomSelect
                                            value={data.schedule_type}
                                            options={SCHEDULE_OPTIONS}
                                            onChange={(val) => setData('schedule_type', val)}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Availability *</label>
                                        <CustomSelect
                                            value={data.availability}
                                            options={AVAILABILITY_OPTIONS}
                                            onChange={(val) => setData('availability', val)}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Quantity *</label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={data.quantity}
                                            onChange={(e) => setData('quantity', Number(e.target.value))}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>MRP (₹) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min={0}
                                            value={data.mrp}
                                            onChange={(e) => setData('mrp', Number(e.target.value))}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Purchase Rate / PTR (₹)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min={0}
                                            value={data.purchase_rate}
                                            onChange={(e) => setData('purchase_rate', e.target.value)}
                                            className={inputClass}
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
                                        {processing ? 'Saving...' : editingId ? 'Update Medicine' : 'Add Medicine'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>,
                    document.body
                )}

            {/* View Details Modal (Portaled to body) */}
            {viewingMedicine &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
                        onClick={() => setViewingMedicine(null)}
                    >
                        <div
                            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]">
                                <div className="flex items-center gap-2.5">
                                    <Pill className="w-5 h-5 text-[#0a6e58]" />
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-lg font-bold text-slate-900"
                                    >
                                        Medicine Details
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setViewingMedicine(null)}
                                    className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                                    aria-label="Close"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="p-6 space-y-4 text-sm overflow-y-auto">
                                <div>
                                    <p className="text-xs text-slate-500">Medicine Name</p>
                                    <p className="font-bold text-slate-900 text-base mt-0.5">{viewingMedicine.name}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {[viewingMedicine.brand_name, viewingMedicine.manufacturer].filter(Boolean).join(' • ') || '—'}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                                    <div>
                                        <p className="text-xs text-slate-500">Generic Name</p>
                                        <p className="font-medium text-slate-800 mt-0.5">{viewingMedicine.generic_name || '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Category</p>
                                        <p className="font-medium text-slate-800 mt-0.5">{viewingMedicine.category || '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Dosage Form</p>
                                        <p className="font-medium text-slate-800 mt-0.5">{viewingMedicine.dosage_form || '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Pack Size</p>
                                        <p className="font-medium text-slate-800 mt-0.5">{viewingMedicine.pack_size || '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Schedule</p>
                                        <p className="font-semibold text-slate-800 mt-0.5">{viewingMedicine.schedule_type || 'OTC'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Quantity</p>
                                        <p className="font-semibold text-slate-800 mt-0.5 tabular-nums">{viewingMedicine.quantity}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">MRP</p>
                                        <p className="font-bold text-slate-900 mt-0.5 tabular-nums">₹{viewingMedicine.mrp}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">PTR</p>
                                        <p className="font-medium text-slate-800 mt-0.5 tabular-nums">
                                            {viewingMedicine.purchase_rate ? `₹${viewingMedicine.purchase_rate}` : '—'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const m = viewingMedicine;
                                            setViewingMedicine(null);
                                            startEdit(m);
                                        }}
                                        className="h-9 px-4 rounded-full bg-[#0a6e58]/10 text-[#0a6e58] text-xs font-semibold hover:bg-[#0a6e58]/15 cursor-pointer"
                                    >
                                        Edit Medicine
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewingMedicine(null)}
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

            {/* Import CSV Modal (Portaled to body) */}
            {csvOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
                        onClick={() => setCsvOpen(false)}
                    >
                        <div
                            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]">
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Import Medicines CSV
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setCsvOpen(false)}
                                    className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                                    aria-label="Close"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <form onSubmit={submitCsv} className="p-6 space-y-5">
                                <div className="rounded-xl border border-dashed border-slate-300 bg-[#f4f6f5] p-5 text-center space-y-3">
                                    <Upload className="w-7 h-7 text-[#0a6e58] mx-auto" />
                                    <p className="text-xs text-slate-600">
                                        {csvForm.data.csv_file
                                            ? csvForm.data.csv_file.name
                                            : 'Choose a .csv file matching the sample template'}
                                    </p>
                                    <input
                                        ref={csvInputRef}
                                        type="file"
                                        accept=".csv,text/csv"
                                        onChange={(e) => csvForm.setData('csv_file', e.target.files?.[0] || null)}
                                        className="hidden"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => csvInputRef.current?.click()}
                                        className="h-9 px-4 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                                    >
                                        Choose CSV File
                                    </button>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                    <a
                                        href="/admin/medicines/sample-csv"
                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a6e58] hover:underline"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        Download Sample
                                    </a>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setCsvOpen(false)}
                                            className="h-9 px-4 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={csvForm.processing || !csvForm.data.csv_file}
                                            style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                            className="h-9 px-5 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer disabled:opacity-50"
                                        >
                                            {csvForm.processing ? 'Importing...' : 'Import'}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>,
                    document.body
                )}
        </AdminLayout>
    );
}
