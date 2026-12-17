import { Head, router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
import AdminLayout from '@/layouts/AdminLayout';

const QUALIFICATIONS = [
    { value: 'D.Pharma', label: 'D.Pharma' },
    { value: 'B.Pharma', label: 'B.Pharma' },
    { value: 'M.Pharma', label: 'M.Pharma' },
    { value: 'Pharm.D', label: 'Pharm.D' },
];

const STATUSES = [
    { value: 'currently_appointed', label: 'Currently Appointed' },
    { value: 'inactive', label: 'Inactive' },
];

export default function AdminPharmacists({ pharmacists }: { pharmacists: any[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const { data, setData, post, reset, processing } = useForm({
        full_name: '',
        qualification: 'D.Pharma',
        registration_number: '',
        registration_authority: '',
        specialization: '',
        experience_years: '',
        duty_schedule: '',
        status: 'currently_appointed',
        photo: null as File | null,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId) {
            post(`/admin/pharmacists/${editingId}`, {
                forceFormData: true,
                onSuccess: () => {
                    setEditingId(null);
                    reset();
                },
            });
        } else {
            post('/admin/pharmacists', { forceFormData: true, onSuccess: () => reset() });
        }
    };

    const startEdit = (p: any) => {
        setEditingId(p.id);
        setData({
            full_name: p.full_name,
            qualification: p.qualification,
            registration_number: p.registration_number,
            registration_authority: p.registration_authority,
            specialization: p.specialization || '',
            experience_years: p.experience_years ?? '',
            duty_schedule: p.duty_schedule || '',
            status: p.status,
            photo: null,
        });
    };

    return (
        <AdminLayout title="Registered Pharmacists">
            <Head title="Pharmacists" />

            <form onSubmit={submit} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 mb-8 space-y-5 shadow-xs">
                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">
                    {editingId ? 'Edit Pharmacist' : 'Add Pharmacist'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input type="text" placeholder="Full Name *" value={data.full_name} onChange={(e) => setData('full_name', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" required />
                    <CustomSelect value={data.qualification} options={QUALIFICATIONS} onChange={(val) => setData('qualification', val)} />
                    <input type="text" placeholder="Registration Number *" value={data.registration_number} onChange={(e) => setData('registration_number', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" required />
                    <input type="text" placeholder="Registration Authority *" value={data.registration_authority} onChange={(e) => setData('registration_authority', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] md:col-span-2 theme-ring transition" required />
                    <CustomSelect value={data.status} options={STATUSES} onChange={(val) => setData('status', val)} />
                    <input type="text" placeholder="Specialization (e.g. Clinical Oncology)" value={data.specialization} onChange={(e) => setData('specialization', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <input type="number" min={0} max={70} placeholder="Experience (Years)" value={data.experience_years} onChange={(e) => setData('experience_years', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <input type="text" placeholder="Duty Schedule (e.g. Mon–Sat, 9 AM – 6 PM)" value={data.duty_schedule} onChange={(e) => setData('duty_schedule', e.target.value)} className="h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                    <div className="md:col-span-3 min-w-0">
                        <label className="block text-sm text-slate-600 mb-1.5">Photograph (JPG/PNG/WebP, max 2MB)</label>
                        <input type="file" accept="image/*" onChange={(e) => setData('photo', e.target.files?.[0] || null)} className="text-sm w-full max-w-full" />
                    </div>
                </div>
                <div className="flex gap-3">
                    <button type="submit" disabled={processing} style={{ backgroundColor: 'var(--p-primary)' }} className="h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition">
                        {editingId ? 'Update Pharmacist' : 'Add Pharmacist'}
                    </button>
                    {editingId && (
                        <button type="button" onClick={() => { setEditingId(null); reset(); }} className="h-11 px-5 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all text-[15px]">
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {pharmacists.map((p) => (
                    <div key={p.id} className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
                        <div className="flex items-center gap-4 min-w-0">
                            {p.photo_path ? (
                                <img src={`/storage/${p.photo_path}`} alt={p.full_name} className="w-16 h-16 rounded-2xl object-cover border border-slate-200" />
                            ) : (
                                <div style={{ backgroundColor: 'color-mix(in srgb, var(--p-primary) 12%, transparent)', color: 'var(--p-primary)' }} className="w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-lg">
                                    {p.full_name.slice(0, 2).toUpperCase()}
                                </div>
                            )}
                            <div className="min-w-0">
                                <p className="font-semibold text-base text-slate-950 truncate">{p.full_name}</p>
                                <p className="text-sm text-slate-600 truncate">
                                    {p.qualification} • {p.registration_number}
                                    {p.experience_years ? ` • ${p.experience_years} yrs exp` : ''}
                                </p>
                                {(p.specialization || p.duty_schedule) && (
                                    <p className="text-xs text-slate-500 mt-1 truncate">
                                        {[p.specialization, p.duty_schedule].filter(Boolean).join(' • ')}
                                    </p>
                                )}
                                <span className={`inline-block mt-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${p.status === 'currently_appointed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {p.status === 'currently_appointed' ? 'Currently Appointed' : 'Inactive'}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <button type="button" onClick={() => startEdit(p)} style={{ color: 'var(--p-primary)' }} className="hover:underline text-sm font-semibold">Edit</button>
                            <button type="button" onClick={() => router.delete(`/admin/pharmacists/${p.id}`)} className="text-red-600" aria-label="Delete">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </AdminLayout>
    );
}
