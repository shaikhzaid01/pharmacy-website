import { Head, router, useForm } from '@inertiajs/react';
import {
    Eye,
    FileText,
    Pencil,
    Plus,
    Trash2,
    UploadCloud,
    Users,
    X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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

const inputClass =
    'w-full h-11 rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 hover:border-slate-300/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 transition-all px-3.5 text-[14px]';

const labelClass = 'block text-[13px] font-medium text-slate-700 mb-1.5';

export default function AdminPharmacists({ pharmacists }: { pharmacists: any[] }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [viewingPharmacist, setViewingPharmacist] = useState<any | null>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);
    const certInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, post, reset, processing, errors, clearErrors } = useForm({
        full_name: '',
        qualification: 'D.Pharma',
        registration_number: '',
        registration_authority: '',
        specialization: '',
        experience_years: '',
        duty_schedule: '',
        status: 'currently_appointed',
        photo: null as File | null,
        certificate: null as File | null,
        remove_certificate: false,
    });

    const photoObjectUrl = useMemo(() => (data.photo ? URL.createObjectURL(data.photo) : null), [data.photo]);

    useEffect(() => {
        return () => {
            if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
        };
    }, [photoObjectUrl]);

    const editingPharmacist = useMemo(
        () => (editingId ? pharmacists.find((p) => p.id === editingId) : null),
        [editingId, pharmacists]
    );

    const currentPhotoUrl = photoObjectUrl || (editingPharmacist?.photo_path ? `/storage/${editingPharmacist.photo_path}` : null);
    const existingCertUrl =
        !data.remove_certificate && editingPharmacist?.certificate_path
            ? `/storage/${editingPharmacist.certificate_path}`
            : null;

    const openAddModal = () => {
        clearErrors();
        setEditingId(null);
        reset();
        setFormOpen(true);
    };

    const startEdit = (p: any) => {
        clearErrors();
        setEditingId(p.id);
        setData({
            full_name: p.full_name || '',
            qualification: p.qualification || 'D.Pharma',
            registration_number: p.registration_number || '',
            registration_authority: p.registration_authority || '',
            specialization: p.specialization || '',
            experience_years: p.experience_years ?? '',
            duty_schedule: p.duty_schedule || '',
            status: p.status || 'currently_appointed',
            photo: null,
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
        if (photoInputRef.current) photoInputRef.current.value = '';
        if (certInputRef.current) certInputRef.current.value = '';
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId) {
            router.post(
                `/admin/pharmacists/${editingId}`,
                {
                    ...data,
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => closeFormModal(),
                }
            );
        } else {
            post('/admin/pharmacists', {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => closeFormModal(),
            });
        }
    };

    return (
        <AdminLayout title="Registered Pharmacists">
            <Head title="Pharmacists" />

            {/* Clean Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h2
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="text-2xl font-bold text-slate-900 tracking-tight"
                    >
                        Registered Pharmacists
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage your appointed pharmacists, registration details, photos, and certificates.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openAddModal}
                    style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                    className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition active:scale-[0.98] cursor-pointer shrink-0"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add Pharmacist</span>
                </button>
            </div>

            {/* Clean Minimal Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-[14px]">
                        <thead className="bg-[#f4f6f5] border-b border-slate-200/80 text-slate-600 text-xs uppercase tracking-wider font-semibold">
                            <tr>
                                <th className="px-6 py-3.5">Pharmacist</th>
                                <th className="px-5 py-3.5">Qualification</th>
                                <th className="px-5 py-3.5">Reg. No.</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-6 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {pharmacists.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-14 text-center">
                                        <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                                        <p className="text-sm font-semibold text-slate-700">No pharmacists added yet</p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Click &ldquo;Add Pharmacist&rdquo; to register your first pharmacist.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                pharmacists.map((p) => (
                                    <tr key={p.id} className="hover:bg-[#f4f6f5]/60 transition-colors">
                                        <td className="px-6 py-3.5">
                                            <div className="flex items-center gap-3">
                                                {p.photo_path ? (
                                                    <img
                                                        src={`/storage/${p.photo_path}`}
                                                        alt={p.full_name}
                                                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-[#0a6e58]/10 text-[#0a6e58] flex items-center justify-center font-bold text-xs shrink-0">
                                                        {p.full_name.slice(0, 2).toUpperCase()}
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-slate-900 truncate">{p.full_name}</p>
                                                    {p.experience_years ? (
                                                        <p className="text-xs text-slate-500">{p.experience_years} yrs exp</p>
                                                    ) : null}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-700">{p.qualification}</td>
                                        <td className="px-5 py-3.5 font-mono text-[13px] text-slate-700">
                                            {p.registration_number}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                                    p.status === 'currently_appointed'
                                                        ? 'bg-[#0a6e58]/10 text-[#0a6e58]'
                                                        : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${
                                                        p.status === 'currently_appointed' ? 'bg-[#109675]' : 'bg-slate-400'
                                                    }`}
                                                />
                                                {p.status === 'currently_appointed' ? 'Appointed' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setViewingPharmacist(p)}
                                                    className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition cursor-pointer"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    <span>View</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(p)}
                                                    className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold text-[#0a6e58] bg-[#0a6e58]/10 hover:bg-[#0a6e58]/15 transition cursor-pointer"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => router.delete(`/admin/pharmacists/${p.id}`)}
                                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-red-600 bg-red-50 hover:bg-red-100 transition cursor-pointer"
                                                    aria-label="Delete"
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

            {/* Add / Edit Modal Popup (Portaled to body) */}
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
                                        {editingId ? 'Edit Pharmacist' : 'Add Pharmacist'}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Enter registration details, optional photo, and certificate file.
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
                                        <label className={labelClass}>Full Name *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Priya Sharma"
                                            value={data.full_name}
                                            onChange={(e) => setData('full_name', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                        {errors.full_name && <p className="text-xs text-red-600 mt-1">{errors.full_name}</p>}
                                    </div>
                                    <div>
                                        <label className={labelClass}>Qualification *</label>
                                        <CustomSelect
                                            value={data.qualification}
                                            options={QUALIFICATIONS}
                                            onChange={(val) => setData('qualification', val)}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Registration Number *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. UPPC/2024/001234"
                                            value={data.registration_number}
                                            onChange={(e) => setData('registration_number', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Status *</label>
                                        <CustomSelect
                                            value={data.status}
                                            options={STATUSES}
                                            onChange={(val) => setData('status', val)}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelClass}>Registration Authority *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Uttar Pradesh Pharmacy Council"
                                            value={data.registration_authority}
                                            onChange={(e) => setData('registration_authority', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Specialization</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Clinical Dispensing"
                                            value={data.specialization}
                                            onChange={(e) => setData('specialization', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Experience (Years)</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={70}
                                            placeholder="e.g. 5"
                                            value={data.experience_years}
                                            onChange={(e) => setData('experience_years', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelClass}>Duty Schedule</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Mon–Sat, 9:00 AM – 6:00 PM"
                                            value={data.duty_schedule}
                                            onChange={(e) => setData('duty_schedule', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                {/* Photograph & Optional Certificate */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="rounded-xl border border-slate-200/80 bg-[#f4f6f5] p-4 space-y-3">
                                        <p className="text-[13px] font-semibold text-slate-800">
                                            Photograph <span className="text-slate-400 font-normal">(Optional)</span>
                                        </p>
                                        <div className="flex items-center gap-3">
                                            {currentPhotoUrl ? (
                                                <img
                                                    src={currentPhotoUrl}
                                                    alt="Preview"
                                                    className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                                                />
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 text-xs font-bold shrink-0">
                                                    Rx
                                                </div>
                                            )}
                                            <input
                                                ref={photoInputRef}
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setData('photo', e.target.files?.[0] || null)}
                                                className="hidden"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => photoInputRef.current?.click()}
                                                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                                            >
                                                <UploadCloud className="w-3.5 h-3.5 text-[#0a6e58]" />
                                                <span>{currentPhotoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-slate-200/80 bg-[#f4f6f5] p-4 space-y-3">
                                        <p className="text-[13px] font-semibold text-slate-800">
                                            Certificate (PDF/Image){' '}
                                            <span className="text-slate-400 font-normal">(Optional)</span>
                                        </p>
                                        <input
                                            ref={certInputRef}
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
                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => certInputRef.current?.click()}
                                                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                                            >
                                                <UploadCloud className="w-3.5 h-3.5 text-[#0a6e58]" />
                                                <span>
                                                    {data.certificate || existingCertUrl
                                                        ? 'Replace Certificate'
                                                        : 'Upload Certificate'}
                                                </span>
                                            </button>
                                            {data.certificate && (
                                                <span className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white border border-slate-200 px-2.5 h-8 rounded-full max-w-[180px] truncate">
                                                    <FileText className="w-3 h-3 text-[#0a6e58] shrink-0" />
                                                    <span className="truncate">{data.certificate.name}</span>
                                                </span>
                                            )}
                                            {!data.certificate && existingCertUrl && (
                                                <a
                                                    href={existingCertUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0a6e58] bg-white border border-[#0a6e58]/20 px-2.5 h-8 rounded-full"
                                                >
                                                    <FileText className="w-3 h-3" />
                                                    <span>Current File</span>
                                                </a>
                                            )}
                                        </div>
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
                                        {processing ? 'Saving...' : editingId ? 'Update Pharmacist' : 'Add Pharmacist'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>,
                    document.body
                )}

            {/* View Details Modal (Portaled to body) */}
            {viewingPharmacist &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
                        onClick={() => setViewingPharmacist(null)}
                    >
                        <div
                            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]">
                                <div className="flex items-center gap-2.5">
                                    <Users className="w-5 h-5 text-[#0a6e58]" />
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-lg font-bold text-slate-900"
                                    >
                                        Pharmacist Details
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setViewingPharmacist(null)}
                                    className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                                    aria-label="Close"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5 text-sm overflow-y-auto">
                                <div className="flex items-center gap-4">
                                    {viewingPharmacist.photo_path ? (
                                        <img
                                            src={`/storage/${viewingPharmacist.photo_path}`}
                                            alt={viewingPharmacist.full_name}
                                            className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 rounded-full bg-[#0a6e58]/10 text-[#0a6e58] flex items-center justify-center font-bold text-lg shrink-0">
                                            {viewingPharmacist.full_name.slice(0, 2).toUpperCase()}
                                        </div>
                                    )}
                                    <div>
                                        <p className="font-bold text-slate-900 text-base">{viewingPharmacist.full_name}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">{viewingPharmacist.qualification}</p>
                                        <span
                                            className={`inline-flex items-center gap-1.5 mt-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                                viewingPharmacist.status === 'currently_appointed'
                                                    ? 'bg-[#0a6e58]/10 text-[#0a6e58]'
                                                    : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {viewingPharmacist.status === 'currently_appointed'
                                                ? 'Currently Appointed'
                                                : 'Inactive'}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                                    <div>
                                        <p className="text-xs text-slate-500">Registration Number</p>
                                        <p className="font-mono font-semibold text-slate-800 mt-0.5">
                                            {viewingPharmacist.registration_number}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Experience</p>
                                        <p className="font-medium text-slate-800 mt-0.5">
                                            {viewingPharmacist.experience_years
                                                ? `${viewingPharmacist.experience_years} years`
                                                : '—'}
                                        </p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-xs text-slate-500">Registration Authority</p>
                                        <p className="font-medium text-slate-800 mt-0.5">
                                            {viewingPharmacist.registration_authority || '—'}
                                        </p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-xs text-slate-500">Specialization</p>
                                        <p className="font-medium text-slate-800 mt-0.5">
                                            {viewingPharmacist.specialization || '—'}
                                        </p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-xs text-slate-500">Duty Schedule</p>
                                        <p className="font-medium text-slate-800 mt-0.5">
                                            {viewingPharmacist.duty_schedule || '—'}
                                        </p>
                                    </div>
                                </div>

                                {viewingPharmacist.certificate_path && (
                                    <div className="pt-3 border-t border-slate-100">
                                        <p className="text-xs text-slate-500 mb-2">Uploaded Certificate</p>
                                        <a
                                            href={`/storage/${viewingPharmacist.certificate_path}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#0a6e58]/10 text-[#0a6e58] text-xs font-semibold hover:bg-[#0a6e58]/15 transition"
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
                                            const p = viewingPharmacist;
                                            setViewingPharmacist(null);
                                            startEdit(p);
                                        }}
                                        className="h-9 px-4 rounded-full bg-[#0a6e58]/10 text-[#0a6e58] text-xs font-semibold hover:bg-[#0a6e58]/15 cursor-pointer"
                                    >
                                        Edit Pharmacist
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewingPharmacist(null)}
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
