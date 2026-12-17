import { Head, router, useForm } from '@inertiajs/react';
import { Download, Trash2, Upload } from 'lucide-react';
import { FormEvent, useState } from 'react';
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

export default function AdminMedicines({ medicines, filters }: { medicines: any; filters: any }) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [search, setSearch] = useState(filters?.q || '');

    const { data, setData, post, put, reset, processing } = useForm({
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

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId) {
            put(`/admin/medicines/${editingId}`, {
                onSuccess: () => {
                    setEditingId(null);
                    reset();
                },
            });
        } else {
            post('/admin/medicines', { onSuccess: () => reset() });
        }
    };

    const submitCsv = (e: FormEvent) => {
        e.preventDefault();
        if (!csvForm.data.csv_file) return;
        csvForm.post('/admin/medicines/import', {
            forceFormData: true,
            onSuccess: () => csvForm.reset(),
        });
    };

    const startEdit = (m: any) => {
        setEditingId(m.id);
        setData({
            name: m.name,
            brand_name: m.brand_name || '',
            generic_name: m.generic_name || '',
            manufacturer: m.manufacturer || '',
            category: m.category || '',
            dosage_form: m.dosage_form || '',
            pack_size: m.pack_size || '',
            schedule_type: m.schedule_type || 'OTC',
            availability: m.availability,
            quantity: m.quantity,
            mrp: m.mrp,
            purchase_rate: m.purchase_rate ?? '',
        });
    };

    return (
        <AdminLayout title="Medicines & Stock Inventory">
            <Head title="Medicines & Stock" />

            {/* CSV Import Bar */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                <form onSubmit={submitCsv} className="flex flex-wrap items-center gap-3 min-w-0 w-full sm:w-auto">
                    <input
                        type="file"
                        accept=".csv,text/csv"
                        onChange={(e) => csvForm.setData('csv_file', e.target.files?.[0] || null)}
                        className="text-sm w-full sm:w-auto max-w-full"
                        required
                    />
                    <button type="submit" disabled={csvForm.processing} className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold">
                        <Upload className="w-4 h-4" />
                        Import CSV
                    </button>
                </form>
                <a href="/admin/medicines/sample-csv" style={{ color: 'var(--p-primary)' }} className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline">
                    <Download className="w-4 h-4" />
                    Download Sample CSV
                </a>
            </div>

            {/* Add / Edit Form */}
            <form onSubmit={submit} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 mb-8 space-y-5 shadow-xs">
                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">
                    {editingId ? 'Edit Medicine' : 'Add Medicine'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <input type="text" placeholder="Medicine Name *" value={data.name} onChange={(e) => setData('name', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" required />
                    <input type="text" placeholder="Brand Name" value={data.brand_name} onChange={(e) => setData('brand_name', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <input type="text" placeholder="Generic Name" value={data.generic_name} onChange={(e) => setData('generic_name', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <input type="text" placeholder="Manufacturer" value={data.manufacturer} onChange={(e) => setData('manufacturer', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <input type="text" placeholder="Category (e.g. Cardiac, Antibiotic)" value={data.category} onChange={(e) => setData('category', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <input type="text" placeholder="Dosage Form (e.g. Tablet, Syrup)" value={data.dosage_form} onChange={(e) => setData('dosage_form', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <input type="text" placeholder="Pack Size (e.g. Strip of 10)" value={data.pack_size} onChange={(e) => setData('pack_size', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <CustomSelect value={data.schedule_type} options={SCHEDULE_OPTIONS} onChange={(val) => setData('schedule_type', val)} />
                    <CustomSelect value={data.availability} options={AVAILABILITY_OPTIONS} onChange={(val) => setData('availability', val)} />
                    <input type="number" min={0} placeholder="Quantity *" value={data.quantity} onChange={(e) => setData('quantity', Number(e.target.value))} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" required />
                    <input type="number" step="0.01" min={0} placeholder="MRP (₹) *" value={data.mrp} onChange={(e) => setData('mrp', Number(e.target.value))} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" required />
                    <input type="number" step="0.01" min={0} placeholder="Purchase Rate / PTR (₹)" value={data.purchase_rate} onChange={(e) => setData('purchase_rate', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                </div>
                <div className="flex gap-3">
                    <button type="submit" disabled={processing} style={{ backgroundColor: 'var(--p-primary)' }} className="h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition">
                        {editingId ? 'Update Medicine' : 'Add Medicine'}
                    </button>
                    {editingId && (
                        <button type="button" onClick={() => { setEditingId(null); reset(); }} className="h-11 px-5 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all text-[15px]">
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {/* Search */}
            <div className="mb-5 flex gap-3">
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search medicines..."
                    className="w-full max-w-md h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all bg-white px-4 text-[15px]"
                />
                <button
                    type="button"
                    onClick={() => router.get('/admin/medicines', { q: search }, { preserveState: true })}
                    style={{ backgroundColor: 'var(--p-primary)' }}
                    className="h-11 px-5 rounded-xl text-white text-[15px] font-semibold"
                >
                    Search
                </button>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
                {medicines.data.map((m: any) => {
                    const schedule = m.schedule_type || 'OTC';
                    return (
                        <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="font-semibold text-slate-950 text-[15px] truncate">{m.name}</p>
                                    {(m.brand_name || m.manufacturer) && (
                                        <p className="text-xs text-slate-600 truncate">
                                            {[m.brand_name, m.manufacturer].filter(Boolean).join(' • ')}
                                        </p>
                                    )}
                                    {(m.category || m.dosage_form || m.pack_size) && (
                                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                                            {[m.category, m.dosage_form, m.pack_size].filter(Boolean).join(' • ')}
                                        </p>
                                    )}
                                </div>
                                <span
                                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                                        SCHEDULE_BADGE_CLASSES[schedule] || SCHEDULE_BADGE_CLASSES.OTC
                                    }`}
                                >
                                    {schedule}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-100">
                                <span className="capitalize text-slate-700 font-medium">{m.availability.replace('_', ' ')}</span>
                                <span className="tabular-nums text-slate-600">Qty: {m.quantity}</span>
                                <span className="tabular-nums font-bold text-slate-950">₹{m.mrp}</span>
                            </div>
                            <div className="flex items-center justify-between pt-1">
                                <span className="text-xs text-slate-500 tabular-nums">
                                    PTR: {m.purchase_rate ? `₹${m.purchase_rate}` : '—'}
                                </span>
                                <div className="flex items-center gap-4">
                                    <button type="button" onClick={() => startEdit(m)} style={{ color: 'var(--p-primary)' }} className="hover:underline text-sm font-semibold">Edit</button>
                                    <button type="button" onClick={() => router.delete(`/admin/medicines/${m.id}`)} className="text-red-600" aria-label="Delete">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-xs">
                <table className="w-full text-left text-[15px]">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-sm font-semibold">
                        <tr>
                            <th className="px-5 py-4">Medicine</th>
                            <th className="px-5 py-4">Schedule</th>
                            <th className="px-5 py-4">Availability</th>
                            <th className="px-5 py-4 text-right">Qty</th>
                            <th className="px-5 py-4 text-right">MRP</th>
                            <th className="px-5 py-4 text-right">PTR</th>
                            <th className="px-5 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {medicines.data.map((m: any) => {
                            const schedule = m.schedule_type || 'OTC';
                            return (
                                <tr key={m.id} className="hover:bg-slate-50/70">
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-slate-950">{m.name}</p>
                                        {(m.brand_name || m.manufacturer) && (
                                            <p className="text-sm text-slate-600">
                                                {[m.brand_name, m.manufacturer].filter(Boolean).join(' • ')}
                                            </p>
                                        )}
                                        {(m.category || m.dosage_form || m.pack_size) && (
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {[m.category, m.dosage_form, m.pack_size].filter(Boolean).join(' • ')}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                                                SCHEDULE_BADGE_CLASSES[schedule] || SCHEDULE_BADGE_CLASSES.OTC
                                            }`}
                                        >
                                            {schedule}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-sm font-medium capitalize">{m.availability.replace('_', ' ')}</td>
                                    <td className="px-5 py-4 tabular-nums text-right">{m.quantity}</td>
                                    <td className="px-5 py-4 tabular-nums font-semibold text-right">₹{m.mrp}</td>
                                    <td className="px-5 py-4 tabular-nums text-right">{m.purchase_rate ? `₹${m.purchase_rate}` : '—'}</td>
                                    <td className="px-5 py-4 flex items-center gap-4">
                                        <button type="button" onClick={() => startEdit(m)} style={{ color: 'var(--p-primary)' }} className="hover:underline text-sm font-semibold">Edit</button>
                                        <button type="button" onClick={() => router.delete(`/admin/medicines/${m.id}`)} className="text-red-600" aria-label="Delete">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
