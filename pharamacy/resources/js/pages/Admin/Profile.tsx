import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
import NicEditor from '@/components/NicEditor';
import AdminLayout from '@/layouts/AdminLayout';

const PHARMACY_TYPES = [
    { value: 'retail', label: 'Retail Medical Store' },
    { value: 'hospital', label: 'Hospital-Attached Pharmacy' },
];

export default function AdminProfile({ settings }: { settings: any }) {
    const [activeTab, setActiveTab] = useState<'store' | 'branding' | 'legal' | 'seo'>('store');
    const logoInputRef = useRef<HTMLInputElement>(null);
    const faviconInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        pharmacy_name: settings.pharmacy_name || '',
        pharmacy_type: settings.pharmacy_type || 'retail',
        about: settings.about || '',
        address_line_1: settings.address_line_1 || '',
        address_line_2: settings.address_line_2 || '',
        district_state: settings.district_state || '',
        pin_code: settings.pin_code || '',
        business_hours: settings.business_hours || '',
        phone: settings.phone || '',
        whatsapp_number: settings.whatsapp_number || '',
        email: settings.email || '',
        map_url: settings.map_url || '',
        emergency_notice: settings.emergency_notice || '',
        cold_chain_certified: Boolean(settings.cold_chain_certified),
        show_purchase_rate: Boolean(settings.show_purchase_rate),
        grievance_officer_name: settings.grievance_officer_name || '',
        grievance_officer_email: settings.grievance_officer_email || '',
        grievance_officer_phone: settings.grievance_officer_phone || '',
        grievance_officer_address: settings.grievance_officer_address || '',
        privacy_policy_content: settings.privacy_policy_content || '',
        terms_content: settings.terms_content || '',
        seo_title: settings.seo_title || '',
        seo_description: settings.seo_description || '',
        seo_keywords: settings.seo_keywords || '',
        logo: null as File | null,
        favicon: null as File | null,
        remove_logo: false,
        remove_favicon: false,
    });

    // Live preview URLs for newly selected files
    const logoObjectUrl = useMemo(() => (data.logo ? URL.createObjectURL(data.logo) : null), [data.logo]);
    const faviconObjectUrl = useMemo(() => (data.favicon ? URL.createObjectURL(data.favicon) : null), [data.favicon]);

    useEffect(() => {
        return () => {
            if (logoObjectUrl) URL.revokeObjectURL(logoObjectUrl);
        };
    }, [logoObjectUrl]);

    useEffect(() => {
        return () => {
            if (faviconObjectUrl) URL.revokeObjectURL(faviconObjectUrl);
        };
    }, [faviconObjectUrl]);

    const currentLogoUrl = logoObjectUrl || (!data.remove_logo && settings?.logo_path ? `/storage/${settings.logo_path}` : null);
    const currentFaviconUrl = faviconObjectUrl || (!data.remove_favicon && settings?.favicon_path ? `/storage/${settings.favicon_path}` : null);

    const handleFileChange = (field: 'logo' | 'favicon', file: File | null) => {
        clearErrors(field);
        if (!file) return;

        const maxBytes = field === 'logo' ? 2 * 1024 * 1024 : 512 * 1024;
        const maxLabel = field === 'logo' ? '2 MB' : '512 KB';

        if (file.size > maxBytes) {
            const fileSizeMb = file.size >= 1024 * 1024
                ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                : `${Math.round(file.size / 1024)} KB`;
            setError(field, `File size (${fileSizeMb}) exceeds the ${maxLabel} limit. Please choose a smaller file.`);
            if (field === 'logo' && logoInputRef.current) logoInputRef.current.value = '';
            if (field === 'favicon' && faviconInputRef.current) faviconInputRef.current.value = '';
            return;
        }

        setData((prev) => ({
            ...prev,
            [field]: file,
            [field === 'logo' ? 'remove_logo' : 'remove_favicon']: false,
        }));
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setData((prev) => ({
                    ...prev,
                    logo: null,
                    favicon: null,
                    remove_logo: false,
                    remove_favicon: false,
                }));
                if (logoInputRef.current) logoInputRef.current.value = '';
                if (faviconInputRef.current) faviconInputRef.current.value = '';
            },
        });
    };

    const tabs = [
        { id: 'store', label: 'Store & Address', hasError: Boolean(errors.pharmacy_name || errors.about || errors.address_line_1 || errors.district_state || errors.pin_code || errors.business_hours || errors.phone || errors.whatsapp_number || errors.email || errors.map_url || errors.emergency_notice) },
        { id: 'branding', label: 'Logo & Stock Display', hasError: Boolean(errors.logo || errors.favicon || errors.show_purchase_rate) },
        { id: 'legal', label: 'Legal & Privacy', hasError: Boolean(errors.grievance_officer_email || errors.privacy_policy_content || errors.terms_content) },
        { id: 'seo', label: 'Google SEO', hasError: Boolean(errors.seo_title || errors.seo_description || errors.seo_keywords) },
    ] as const;

    return (
        <AdminLayout title="Profile, Premises & Settings">
            <Head title="Profile & Premises" />

            {/* Clean Category Tabs */}
            <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200 mb-6 w-full sm:w-fit shadow-2xs">
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        style={activeTab === t.id ? { backgroundColor: 'var(--p-primary)', color: '#fff' } : undefined}
                        className={`relative h-10 px-4 rounded-xl text-sm font-semibold transition theme-focus inline-flex items-center gap-2 ${
                            activeTab === t.id ? 'shadow-xs' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                        }`}
                    >
                        <span>{t.label}</span>
                        {t.hasError && (
                            <span className={`w-2 h-2 rounded-full ${activeTab === t.id ? 'bg-red-200' : 'bg-red-500'}`} />
                        )}
                    </button>
                ))}
            </div>

            <form onSubmit={submit} className="space-y-6">
                {activeTab === 'store' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">Store & Address</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Pharmacy Name *</label>
                                <input type="text" value={data.pharmacy_name} onChange={(e) => setData('pharmacy_name', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                                {errors.pharmacy_name && <p className="text-xs text-red-600 mt-1">{errors.pharmacy_name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Pharmacy Type *</label>
                                <CustomSelect value={data.pharmacy_type} options={PHARMACY_TYPES} onChange={(val) => setData('pharmacy_type', val)} />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">About Your Pharmacy *</label>
                            <NicEditor value={data.about} onChange={(val) => setData('about', val)} rows={3} />
                            {errors.about && <p className="text-xs text-red-600 mt-1">{errors.about}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Address Line 1 *</label>
                                <input type="text" value={data.address_line_1} onChange={(e) => setData('address_line_1', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Address Line 2 / Khasra</label>
                                <input type="text" value={data.address_line_2} onChange={(e) => setData('address_line_2', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">District & State *</label>
                                <input type="text" value={data.district_state} onChange={(e) => setData('district_state', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">PIN Code *</label>
                                <input type="text" value={data.pin_code} onChange={(e) => setData('pin_code', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                                {errors.pin_code && <p className="text-xs text-red-600 mt-1">{errors.pin_code}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Business Hours *</label>
                                <input type="text" value={data.business_hours} onChange={(e) => setData('business_hours', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone *</label>
                                <input type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">WhatsApp Number</label>
                                <input type="text" placeholder="+91 98765 43210" value={data.whatsapp_number} onChange={(e) => setData('whatsapp_number', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                                {errors.whatsapp_number && <p className="text-xs text-red-600 mt-1">{errors.whatsapp_number}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                                <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Google Map URL</label>
                                <input type="url" value={data.map_url} onChange={(e) => setData('map_url', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Emergency / After-Hours Notice</label>
                                <input type="text" placeholder="e.g. 24x7 emergency dispensing available on call after 10 PM" value={data.emergency_notice} onChange={(e) => setData('emergency_notice', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                                {errors.emergency_notice && <p className="text-xs text-red-600 mt-1">{errors.emergency_notice}</p>}
                            </div>
                        </div>

                        <label className="flex items-center gap-3 text-[15px] font-medium text-slate-800 cursor-pointer p-4 rounded-2xl bg-slate-50 border border-slate-200">
                            <input
                                type="checkbox"
                                checked={data.cold_chain_certified}
                                onChange={(e) => setData('cold_chain_certified', e.target.checked)}
                                style={{ accentColor: 'var(--p-primary)' }}
                                className="w-4 h-4 rounded border-slate-200/90 shrink-0"
                            />
                            <span>Cold-Chain Storage Certified (2°C–8°C insulin &amp; biologics refrigeration)</span>
                        </label>
                    </div>
                )}

                {activeTab === 'branding' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
                        <div>
                            <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">
                                Logo &amp; Stock Display
                            </h2>
                            <p className="text-sm text-slate-500 mt-0.5">
                                Upload your pharmacy logo and browser favicon. Changes appear immediately across header, footer, and public pages.
                            </p>
                        </div>

                        {/* PTR Toggle Card */}
                        <label className="flex items-start sm:items-center justify-between gap-4 cursor-pointer p-4 rounded-2xl bg-slate-50/90 border border-slate-200/90 hover:border-slate-300 transition">
                            <div>
                                <p className="text-[15px] font-semibold text-slate-900">
                                    Show Purchase Rate (PTR) on Public Medicines Page
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    When disabled, only MRP and availability status are shown to visitors.
                                </p>
                            </div>
                            <input
                                type="checkbox"
                                checked={data.show_purchase_rate}
                                onChange={(e) => setData('show_purchase_rate', e.target.checked)}
                                style={{ accentColor: 'var(--p-primary)' }}
                                className="w-5 h-5 rounded border-slate-300 shrink-0 mt-0.5 sm:mt-0 cursor-pointer"
                            />
                        </label>

                        {/* Upload Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Store Logo Card */}
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 flex flex-col gap-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">Store Logo</p>
                                        <p className="text-xs text-slate-500 mt-0.5">PNG, JPG, WebP or SVG • Max 2MB</p>
                                    </div>
                                    {data.logo ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 shrink-0">
                                            Unsaved
                                        </span>
                                    ) : currentLogoUrl ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0">
                                            <CheckCircle2 className="w-3 h-3" />
                                            Active
                                        </span>
                                    ) : null}
                                </div>

                                {/* Preview Box */}
                                <div
                                    onClick={() => logoInputRef.current?.click()}
                                    className="relative h-36 rounded-xl border-2 border-dashed border-slate-300/90 hover:border-[var(--p-primary)] bg-white flex flex-col items-center justify-center p-4 cursor-pointer transition group overflow-hidden"
                                >
                                    {currentLogoUrl ? (
                                        <img
                                            src={currentLogoUrl}
                                            alt="Store Logo Preview"
                                            className="max-h-24 w-auto max-w-full object-contain"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-slate-400 group-hover:text-[var(--p-primary)] transition">
                                            <ImagePlus className="w-8 h-8 stroke-[1.75]" />
                                            <span className="text-xs font-medium text-slate-600">
                                                Click to choose your pharmacy logo
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {data.logo && (
                                    <p className="text-xs text-slate-600 truncate">
                                        Selected: <span className="font-semibold text-slate-800">{data.logo.name}</span>
                                    </p>
                                )}

                                <input
                                    ref={logoInputRef}
                                    type="file"
                                    accept=".png,.jpg,.jpeg,.webp,.svg,image/*"
                                    onChange={(e) => handleFileChange('logo', e.target.files?.[0] || null)}
                                    className="hidden"
                                />

                                <div className="flex flex-wrap items-center gap-2.5 mt-auto">
                                    <button
                                        type="button"
                                        onClick={() => logoInputRef.current?.click()}
                                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50 shadow-2xs transition cursor-pointer"
                                    >
                                        <UploadCloud className="w-4 h-4 text-slate-500" />
                                        <span>{currentLogoUrl ? 'Change Logo' : 'Upload Logo'}</span>
                                    </button>
                                    {currentLogoUrl && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData((prev) => ({
                                                    ...prev,
                                                    logo: null,
                                                    remove_logo: true,
                                                }));
                                                if (logoInputRef.current) logoInputRef.current.value = '';
                                            }}
                                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>Remove</span>
                                        </button>
                                    )}
                                </div>

                                {errors.logo && <p className="text-xs font-medium text-red-600">{errors.logo}</p>}
                            </div>

                            {/* Browser Favicon Card */}
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 flex flex-col gap-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">Browser Favicon</p>
                                        <p className="text-xs text-slate-500 mt-0.5">PNG, SVG or ICO • Max 512KB</p>
                                    </div>
                                    {data.favicon ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 shrink-0">
                                            Unsaved
                                        </span>
                                    ) : currentFaviconUrl ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0">
                                            <CheckCircle2 className="w-3 h-3" />
                                            Active
                                        </span>
                                    ) : null}
                                </div>

                                {/* Preview Box */}
                                <div
                                    onClick={() => faviconInputRef.current?.click()}
                                    className="relative h-36 rounded-xl border-2 border-dashed border-slate-300/90 hover:border-[var(--p-primary)] bg-white flex flex-col items-center justify-center p-4 cursor-pointer transition group overflow-hidden"
                                >
                                    {currentFaviconUrl ? (
                                        <div className="flex flex-col items-center gap-2.5">
                                            <div className="w-16 h-16 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center p-2 shadow-2xs">
                                                <img
                                                    src={currentFaviconUrl}
                                                    alt="Favicon Preview"
                                                    className="w-10 h-10 object-contain"
                                                />
                                            </div>
                                            <span className="text-[11px] text-slate-500">Shown in browser tab</span>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-slate-400 group-hover:text-[var(--p-primary)] transition">
                                            <ImagePlus className="w-8 h-8 stroke-[1.75]" />
                                            <span className="text-xs font-medium text-slate-600">
                                                Click to choose a favicon icon
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {data.favicon && (
                                    <p className="text-xs text-slate-600 truncate">
                                        Selected: <span className="font-semibold text-slate-800">{data.favicon.name}</span>
                                    </p>
                                )}

                                <input
                                    ref={faviconInputRef}
                                    type="file"
                                    accept=".png,.svg,.ico,image/*"
                                    onChange={(e) => handleFileChange('favicon', e.target.files?.[0] || null)}
                                    className="hidden"
                                />

                                <div className="flex flex-wrap items-center gap-2.5 mt-auto">
                                    <button
                                        type="button"
                                        onClick={() => faviconInputRef.current?.click()}
                                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50 shadow-2xs transition cursor-pointer"
                                    >
                                        <UploadCloud className="w-4 h-4 text-slate-500" />
                                        <span>{currentFaviconUrl ? 'Change Favicon' : 'Upload Favicon'}</span>
                                    </button>
                                    {currentFaviconUrl && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData((prev) => ({
                                                    ...prev,
                                                    favicon: null,
                                                    remove_favicon: true,
                                                }));
                                                if (faviconInputRef.current) faviconInputRef.current.value = '';
                                            }}
                                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>Remove</span>
                                        </button>
                                    )}
                                </div>

                                {errors.favicon && <p className="text-xs font-medium text-red-600">{errors.favicon}</p>}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'legal' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">Legal & Grievance Officer</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" placeholder="Grievance Officer Name" value={data.grievance_officer_name} onChange={(e) => setData('grievance_officer_name', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                            <input type="email" placeholder="Grievance Officer Email" value={data.grievance_officer_email} onChange={(e) => setData('grievance_officer_email', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                            <input type="text" placeholder="Grievance Officer Phone" value={data.grievance_officer_phone} onChange={(e) => setData('grievance_officer_phone', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                            <input type="text" placeholder="Grievance Officer Address" value={data.grievance_officer_address} onChange={(e) => setData('grievance_officer_address', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Privacy Policy</label>
                            <NicEditor value={data.privacy_policy_content} onChange={(val) => setData('privacy_policy_content', val)} rows={4} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Terms & Conditions</label>
                            <NicEditor value={data.terms_content} onChange={(val) => setData('terms_content', val)} rows={4} />
                        </div>
                    </div>
                )}

                {activeTab === 'seo' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">Google Search (SEO)</h2>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Page Title</label>
                            <input type="text" value={data.seo_title} onChange={(e) => setData('seo_title', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Search Description</label>
                            <textarea rows={3} value={data.seo_description} onChange={(e) => setData('seo_description', e.target.value)} className="w-full rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 py-2.5 text-[15px]" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Keywords</label>
                            <input type="text" value={data.seo_keywords} onChange={(e) => setData('seo_keywords', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={processing}
                    style={{ backgroundColor: 'var(--p-primary)' }}
                    className="h-11 px-7 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98]"
                >
                    {processing ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </AdminLayout>
    );
}
