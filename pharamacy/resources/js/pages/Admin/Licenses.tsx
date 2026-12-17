import { Head, router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
import AdminLayout from '@/layouts/AdminLayout';

const LICENSE_TYPES = [
    { value: 'Form 20', label: 'Form 20 (Retail)' },
    { value: 'Form 21', label: 'Form 21 (Schedule C/C1)' },
    { value: 'Form 20B', label: 'Form 20B (Wholesale)' },
    { value: 'Form 21B', label: 'Form 21B (Wholesale C/C1)' },
    { value: 'Other', label: 'Other' },
];

export default function AdminLicenses({ licenses }: { licenses: any[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const { data, setData, post, put, reset, processing } = useForm({
        title: '',
        license_type: 'Form 20',
        license_number: '',
        holder_name: '',
        issuing_authority: '',
        issue_date: '',
        expiry_date: '',
        is_primary: false,
        is_active: true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId) {
            put(`/admin/licenses/${editingId}`, {
                onSuccess: () => {
                    setEditingId(null);
                    reset();
                },
            });
        } else {
            post('/admin/licenses', { onSuccess: () => reset() });
        }
    };

    const startEdit = (lic: any) => {
        setEditingId(lic.id);
        setData({
            title: lic.title,
            license_type: lic.license_type,
            license_number: lic.license_number,
            holder_name: lic.holder_name,
            issuing_authority: lic.issuing_authority,
            issue_date: lic.issue_date?.slice(0, 10) || '',
            expiry_date: lic.expiry_date?.slice(0, 10) || '',
            is_primary: Boolean(lic.is_primary),
            is_active: Boolean(lic.is_active),
        });
    };

    return (
        <AdminLayout title="License Management">
            <Head title="Licenses" />

            <form onSubmit={submit} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 mb-8 space-y-5 shadow-xs">
                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">
                    {editingId ? 'Edit License' : 'Add New License'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input type="text" placeholder="License Title *" value={data.title} onChange={(e) => setData('title', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                    <CustomSelect value={data.license_type} options={LICENSE_TYPES} onChange={(val) => setData('license_type', val)} />
                    <input type="text" placeholder="License Number *" value={data.license_number} onChange={(e) => setData('license_number', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                    <input type="text" placeholder="Holder Name *" value={data.holder_name} onChange={(e) => setData('holder_name', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                    <input type="text" placeholder="Issuing Authority *" value={data.issuing_authority} onChange={(e) => setData('issuing_authority', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] md:col-span-2" required />
                    <div>
                        <label className="block text-sm text-slate-600 mb-1">Issue Date *</label>
                        <input type="date" value={data.issue_date} onChange={(e) => setData('issue_date', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                    </div>
                    <div>
                        <label className="block text-sm text-slate-600 mb-1">Expiry Date *</label>
                        <input type="date" value={data.expiry_date} onChange={(e) => setData('expiry_date', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                    </div>
                    <label className="flex items-center gap-2.5 text-[15px] text-slate-800 pt-6 cursor-pointer">
                        <input type="checkbox" checked={data.is_primary} onChange={(e) => setData('is_primary', e.target.checked)} className="w-4 h-4 rounded border-slate-200/90" />
                        Primary License
                    </label>
                </div>
                <div className="flex gap-3">
                    <button type="submit" disabled={processing} style={{ backgroundColor: 'var(--p-primary)' }} className="h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition">
                        {editingId ? 'Update License' : 'Add License'}
                    </button>
                    {editingId && (
                        <button type="button" onClick={() => { setEditingId(null); reset(); }} className="h-11 px-5 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all text-[15px]">
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-xs">
                <table className="w-full text-left text-[15px]">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-sm font-semibold">
                        <tr>
                            <th className="px-5 py-4">Title</th>
                            <th className="px-5 py-4">Type</th>
                            <th className="px-5 py-4">License No.</th>
                            <th className="px-5 py-4">Expiry</th>
                            <th className="px-5 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {licenses.map((lic) => (
                            <tr key={lic.id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-4 font-medium">
                                    {lic.title} {lic.is_primary && <span style={{ backgroundColor: 'color-mix(in srgb, var(--p-primary) 12%, transparent)', color: 'var(--p-primary)' }} className="ml-2 text-xs px-2.5 py-0.5 rounded-full font-semibold">Primary</span>}
                                </td>
                                <td className="px-5 py-4">{lic.license_type}</td>
                                <td className="px-5 py-4 font-mono text-sm">{lic.license_number}</td>
                                <td className="px-5 py-4">{lic.expiry_date?.slice(0, 10)}</td>
                                <td className="px-5 py-4 flex items-center gap-4">
                                    <button type="button" onClick={() => startEdit(lic)} style={{ color: 'var(--p-primary)' }} className="hover:underline text-sm font-semibold">Edit</button>
                                    <button type="button" onClick={() => router.delete(`/admin/licenses/${lic.id}`)} className="text-red-600 hover:text-red-700" aria-label="Delete">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
