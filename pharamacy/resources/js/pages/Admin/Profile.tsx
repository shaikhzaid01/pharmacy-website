import { Head, useForm } from '@inertiajs/react';
import {
    Building2,
    CheckCircle2,
    Clock,
    ExternalLink,
    Globe,
    Image,
    ImagePlus,
    Info,
    MapPin,
    Phone,
    ShieldCheck,
    Snowflake,
    Store,
    Trash2,
    UploadCloud,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
import NicEditor from '@/components/NicEditor';
import AdminLayout from '@/layouts/AdminLayout';

const PHARMACY_TYPES = [
    { value: 'retail', label: 'Retail Medical Store' },
    { value: 'hospital', label: 'Hospital-Attached Pharmacy' },
];

const inputClass =
    'w-full h-11 rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 hover:border-slate-300/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 transition-all px-3.5 text-[14px]';

const textareaClass =
    'w-full rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 hover:border-slate-300/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 transition-all px-3.5 py-2.5 text-[14px]';

const labelClass = 'block text-[13px] font-medium text-slate-700 mb-1.5';

const ROBOTS_OPTIONS = [
    { value: 'index, follow', label: 'index, follow (Recommended)' },
    { value: 'noindex, follow', label: 'noindex, follow' },
    { value: 'index, nofollow', label: 'index, nofollow' },
    { value: 'noindex, nofollow', label: 'noindex, nofollow' },
];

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

export default function AdminProfile({ settings }: { settings: any }) {
    const [activeTab, setActiveTab] = useState<'store' | 'branding' | 'legal' | 'seo'>('store');
    const logoInputRef = useRef<HTMLInputElement>(null);
    const faviconInputRef = useRef<HTMLInputElement>(null);
    const ogImageInputRef = useRef<HTMLInputElement>(null);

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
        seo_robots: settings.seo_robots || 'index, follow',
        seo_canonical_url: settings.seo_canonical_url || '',
        seo_theme_color: settings.seo_theme_color || '#0a6e58',
        twitter_handle: settings.twitter_handle || '',
        logo: null as File | null,
        favicon: null as File | null,
        og_image: null as File | null,
        remove_logo: false,
        remove_favicon: false,
        remove_og_image: false,
    });

    // Live preview URLs for newly selected files
    const logoObjectUrl = useMemo(() => (data.logo ? URL.createObjectURL(data.logo) : null), [data.logo]);
    const faviconObjectUrl = useMemo(() => (data.favicon ? URL.createObjectURL(data.favicon) : null), [data.favicon]);
    const ogImageObjectUrl = useMemo(() => (data.og_image ? URL.createObjectURL(data.og_image) : null), [data.og_image]);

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

    useEffect(() => {
        return () => {
            if (ogImageObjectUrl) URL.revokeObjectURL(ogImageObjectUrl);
        };
    }, [ogImageObjectUrl]);

    const currentLogoUrl = logoObjectUrl || (!data.remove_logo && settings?.logo_path ? `/storage/${settings.logo_path}` : null);
    const currentFaviconUrl = faviconObjectUrl || (!data.remove_favicon && settings?.favicon_path ? `/storage/${settings.favicon_path}` : null);
    const currentOgImageUrl =
        ogImageObjectUrl || (!data.remove_og_image && settings?.seo_og_image_path ? `/storage/${settings.seo_og_image_path}` : null);

    const handleFileChange = (field: 'logo' | 'favicon' | 'og_image', file: File | null) => {
        clearErrors(field);
        if (!file) return;

        const maxBytes = field === 'favicon' ? 512 * 1024 : 2 * 1024 * 1024;
        const maxLabel = field === 'favicon' ? '512 KB' : '2 MB';

        if (file.size > maxBytes) {
            const fileSizeMb =
                file.size >= 1024 * 1024
                    ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                    : `${Math.round(file.size / 1024)} KB`;
            setError(field, `File size (${fileSizeMb}) exceeds the ${maxLabel} limit. Please choose a smaller file.`);
            if (field === 'logo' && logoInputRef.current) logoInputRef.current.value = '';
            if (field === 'favicon' && faviconInputRef.current) faviconInputRef.current.value = '';
            if (field === 'og_image' && ogImageInputRef.current) ogImageInputRef.current.value = '';
            return;
        }

        const removeKey = field === 'logo' ? 'remove_logo' : field === 'favicon' ? 'remove_favicon' : 'remove_og_image';
        setData((prev) => ({
            ...prev,
            [field]: file,
            [removeKey]: false,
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
                    og_image: null,
                    remove_logo: false,
                    remove_favicon: false,
                    remove_og_image: false,
                }));
                if (logoInputRef.current) logoInputRef.current.value = '';
                if (faviconInputRef.current) faviconInputRef.current.value = '';
                if (ogImageInputRef.current) ogImageInputRef.current.value = '';
            },
        });
    };

    const tabs = [
        {
            id: 'store',
            label: 'Store & Address',
            icon: Store,
            hasError: Boolean(
                errors.pharmacy_name ||
                    errors.about ||
                    errors.address_line_1 ||
                    errors.district_state ||
                    errors.pin_code ||
                    errors.business_hours ||
                    errors.phone ||
                    errors.whatsapp_number ||
                    errors.email ||
                    errors.map_url ||
                    errors.emergency_notice
            ),
        },
        {
            id: 'branding',
            label: 'Logo & Stock Display',
            icon: Image,
            hasError: Boolean(errors.logo || errors.favicon || errors.show_purchase_rate),
        },
        {
            id: 'legal',
            label: 'Legal & Privacy',
            icon: ShieldCheck,
            hasError: Boolean(errors.grievance_officer_email || errors.privacy_policy_content || errors.terms_content),
        },
        {
            id: 'seo',
            label: 'Google SEO',
            icon: Globe,
            hasError: Boolean(errors.seo_title || errors.seo_description || errors.seo_keywords),
        },
    ] as const;

    const pharmacyTypeLabel =
        PHARMACY_TYPES.find((t) => t.value === data.pharmacy_type)?.label || 'Retail Medical Store';

    return (
        <AdminLayout title="Profile, Premises & Settings">
            <Head title="Profile & Premises" />

            {/* Page Heading */}
            <div className="mb-5">
                <h2
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-bold text-slate-900 tracking-tight"
                >
                    Profile, Premises &amp; Settings
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                    Manage your pharmacy details, branding assets, legal policies, and search visibility.
                </p>
            </div>

            {/* Clean Professional Underline Tabs */}
            <div className="border-b border-slate-200/90 mb-6 overflow-x-auto">
                <div className="flex items-center gap-1 min-w-max">
                    {tabs.map((t) => {
                        const Icon = t.icon;
                        const active = activeTab === t.id;
                        return (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setActiveTab(t.id)}
                                className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                    active
                                        ? 'text-[#0a6e58] font-semibold'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#0a6e58]' : 'text-slate-400'}`} />
                                <span>{t.label}</span>
                                {t.hasError && (
                                    <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                                )}
                                {active && (
                                    <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0a6e58]" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Main Form Column */}
                <div className="lg:col-span-8 space-y-5">
                    {activeTab === 'store' && (
                        <>
                            {/* Card 1: Pharmacy Information */}
                            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                                <div className="flex items-center gap-2.5">
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-[16px] font-bold text-slate-900"
                                    >
                                        Pharmacy Information
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Pharmacy Name *</label>
                                        <input
                                            type="text"
                                            value={data.pharmacy_name}
                                            onChange={(e) => setData('pharmacy_name', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                        {errors.pharmacy_name && (
                                            <p className="text-xs text-red-600 mt-1">{errors.pharmacy_name}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className={labelClass}>Pharmacy Type *</label>
                                        <CustomSelect
                                            value={data.pharmacy_type}
                                            options={PHARMACY_TYPES}
                                            onChange={(val) => setData('pharmacy_type', val)}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>About Your Pharmacy *</label>
                                    <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-[#f4f6f5]">
                                        <NicEditor value={data.about} onChange={(val) => setData('about', val)} rows={3} />
                                    </div>
                                    {errors.about && <p className="text-xs text-red-600 mt-1">{errors.about}</p>}
                                </div>
                            </section>

                            {/* Card 2: Premises & Location */}
                            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[16px] font-bold text-slate-900"
                                >
                                    Premises &amp; Location
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className={labelClass}>Address Line 1 *</label>
                                        <input
                                            type="text"
                                            value={data.address_line_1}
                                            onChange={(e) => setData('address_line_1', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Address Line 2 / Khasra</label>
                                        <input
                                            type="text"
                                            value={data.address_line_2}
                                            onChange={(e) => setData('address_line_2', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>District &amp; State *</label>
                                        <input
                                            type="text"
                                            value={data.district_state}
                                            onChange={(e) => setData('district_state', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>PIN Code *</label>
                                        <input
                                            type="text"
                                            value={data.pin_code}
                                            onChange={(e) => setData('pin_code', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                        {errors.pin_code && (
                                            <p className="text-xs text-red-600 mt-1">{errors.pin_code}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className={labelClass}>Google Map URL</label>
                                        <input
                                            type="url"
                                            placeholder="https://maps.google.com/..."
                                            value={data.map_url}
                                            onChange={(e) => setData('map_url', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Card 3: Contact & Operations */}
                            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[16px] font-bold text-slate-900"
                                >
                                    Contact &amp; Operations
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Business Hours *</label>
                                        <input
                                            type="text"
                                            value={data.business_hours}
                                            onChange={(e) => setData('business_hours', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Phone *</label>
                                        <input
                                            type="text"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>WhatsApp Number</label>
                                        <input
                                            type="text"
                                            placeholder="+91 98765 43210"
                                            value={data.whatsapp_number}
                                            onChange={(e) => setData('whatsapp_number', e.target.value)}
                                            className={inputClass}
                                        />
                                        {errors.whatsapp_number && (
                                            <p className="text-xs text-red-600 mt-1">{errors.whatsapp_number}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className={labelClass}>Email</label>
                                        <input
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelClass}>Emergency / After-Hours Notice</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 24x7 emergency dispensing available on call after 10 PM"
                                            value={data.emergency_notice}
                                            onChange={(e) => setData('emergency_notice', e.target.value)}
                                            className={inputClass}
                                        />
                                        {errors.emergency_notice && (
                                            <p className="text-xs text-red-600 mt-1">{errors.emergency_notice}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#f4f6f5] border border-slate-200/80 hover:border-[#0a6e58]/35 transition">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            Cold-Chain Storage Certified
                                        </p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            2°C–8°C insulin &amp; biologics refrigeration verified for this premises.
                                        </p>
                                    </div>
                                    <ToggleSwitch
                                        checked={data.cold_chain_certified}
                                        onChange={(next) => setData('cold_chain_certified', next)}
                                        label="Cold-Chain Storage Certified"
                                    />
                                </div>
                            </section>
                        </>
                    )}

                    {activeTab === 'branding' && (
                        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-6">
                            <div>
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[16px] font-bold text-slate-900"
                                >
                                    Logo &amp; Stock Display
                                </h3>
                                <p className="text-xs text-slate-500 mt-1">
                                    Upload your pharmacy logo and browser favicon. Changes appear immediately across header, footer, and public pages.
                                </p>
                            </div>

                            {/* PTR Toggle Card */}
                            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#f4f6f5] border border-slate-200/80 hover:border-[#0a6e58]/35 transition">
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        Show Purchase Rate (PTR) on Public Medicines Page
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        When disabled, only MRP and availability status are shown to visitors.
                                    </p>
                                </div>
                                <ToggleSwitch
                                    checked={data.show_purchase_rate}
                                    onChange={(next) => setData('show_purchase_rate', next)}
                                    label="Show Purchase Rate (PTR) on Public Medicines Page"
                                />
                            </div>

                            {/* Upload Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Store Logo Card */}
                                <div className="rounded-xl border border-slate-200/80 bg-[#f4f6f5] p-5 flex flex-col gap-4">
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

                                    <div
                                        onClick={() => logoInputRef.current?.click()}
                                        className="relative h-36 rounded-xl border-2 border-dashed border-slate-300/80 hover:border-[#0a6e58] bg-white flex flex-col items-center justify-center p-4 cursor-pointer transition group overflow-hidden"
                                    >
                                        {currentLogoUrl ? (
                                            <img
                                                src={currentLogoUrl}
                                                alt="Store Logo Preview"
                                                className="max-h-24 w-auto max-w-full object-contain"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 text-slate-400 group-hover:text-[#0a6e58] transition">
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
                                <div className="rounded-xl border border-slate-200/80 bg-[#f4f6f5] p-5 flex flex-col gap-4">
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

                                    <div
                                        onClick={() => faviconInputRef.current?.click()}
                                        className="relative h-36 rounded-xl border-2 border-dashed border-slate-300/80 hover:border-[#0a6e58] bg-white flex flex-col items-center justify-center p-4 cursor-pointer transition group overflow-hidden"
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
                                            <div className="flex flex-col items-center gap-2 text-slate-400 group-hover:text-[#0a6e58] transition">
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
                        </section>
                    )}

                    {activeTab === 'legal' && (
                        <>
                            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                                <div>
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-[16px] font-bold text-slate-900"
                                    >
                                        Grievance Officer Details
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Displayed in your portal footer for regulatory compliance and customer escalations.
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Officer Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Rajesh Sharma"
                                            value={data.grievance_officer_name}
                                            onChange={(e) => setData('grievance_officer_name', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Officer Email</label>
                                        <input
                                            type="email"
                                            placeholder="grievance@pharmacy.com"
                                            value={data.grievance_officer_email}
                                            onChange={(e) => setData('grievance_officer_email', e.target.value)}
                                            className={inputClass}
                                        />
                                        {errors.grievance_officer_email && (
                                            <p className="text-xs text-red-600 mt-1">{errors.grievance_officer_email}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className={labelClass}>Officer Phone</label>
                                        <input
                                            type="text"
                                            placeholder="+91 98765 43210"
                                            value={data.grievance_officer_phone}
                                            onChange={(e) => setData('grievance_officer_phone', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelClass}>Officer Address</label>
                                        <input
                                            type="text"
                                            placeholder="Full premises or office address"
                                            value={data.grievance_officer_address}
                                            onChange={(e) => setData('grievance_officer_address', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                                <div>
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-[16px] font-bold text-slate-900"
                                    >
                                        Legal Policies
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Published on your public Privacy Policy and Terms &amp; Conditions pages.
                                    </p>
                                </div>
                                <div>
                                    <label className={labelClass}>Privacy Policy</label>
                                    <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-[#f4f6f5]">
                                        <NicEditor
                                            value={data.privacy_policy_content}
                                            onChange={(val) => setData('privacy_policy_content', val)}
                                            rows={4}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className={labelClass}>Terms &amp; Conditions</label>
                                    <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-[#f4f6f5]">
                                        <NicEditor
                                            value={data.terms_content}
                                            onChange={(val) => setData('terms_content', val)}
                                            rows={4}
                                        />
                                    </div>
                                </div>
                            </section>
                        </>
                    )}

                    {activeTab === 'seo' && (
                        <>
                            {/* Card 1: Essential Meta Tags */}
                            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                                <div>
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-[16px] font-bold text-slate-900"
                                    >
                                        Essential Meta Tags
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Controls how your pharmacy appears in Google Search results and browser tabs.
                                    </p>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-[13px] font-medium text-slate-700">Page Title</label>
                                        <span className="text-[11px] text-slate-400 tabular-nums">
                                            {data.seo_title.length} / 60 recommended
                                        </span>
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="e.g. AK Medical Store | Drug License & Live Medicine Stock"
                                        value={data.seo_title}
                                        onChange={(e) => setData('seo_title', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-[13px] font-medium text-slate-700">Meta Description</label>
                                        <span className="text-[11px] text-slate-400 tabular-nums">
                                            {data.seo_description.length} / 160 recommended
                                        </span>
                                    </div>
                                    <textarea
                                        rows={3}
                                        placeholder="Clear summary of your pharmacy, licenses, and medicine stock..."
                                        value={data.seo_description}
                                        onChange={(e) => setData('seo_description', e.target.value)}
                                        className={textareaClass}
                                    />
                                </div>

                                <div className="rounded-xl bg-[#0a6e58]/[0.06] border border-[#0a6e58]/15 p-3.5 text-xs text-slate-700 leading-relaxed">
                                    <span className="font-semibold text-[#0b2e26]">Auto-configured for public pages:</span>{' '}
                                    Canonical URL automatically uses your live page URL, search indexing is set to{' '}
                                    <code className="bg-white/80 px-1 py-0.5 rounded text-[11px]">index, follow</code>{' '}
                                    (and <code className="bg-white/80 px-1 py-0.5 rounded text-[11px]">noindex, nofollow</code> on admin pages),
                                    and Browser Theme Color automatically syncs with your selected Appearance color.
                                </div>
                            </section>

                            {/* Card 2: Open Graph & Twitter/X Social Share */}
                            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                                <div>
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-[16px] font-bold text-slate-900"
                                    >
                                        Social Share Preview (Open Graph &amp; Twitter/X)
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        When someone shares your link on WhatsApp, Facebook, LinkedIn, or X, this exact image, title, and description will appear.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-slate-200/80 bg-[#f4f6f5] p-4 space-y-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">Share Image (og:image / twitter:image)</p>
                                            <p className="text-xs text-slate-500 mt-0.5">Recommended 1200×630 px • PNG, JPG or WebP • Max 2MB</p>
                                        </div>
                                        {data.og_image ? (
                                            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 shrink-0">
                                                Unsaved
                                            </span>
                                        ) : currentOgImageUrl ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0">
                                                <CheckCircle2 className="w-3 h-3" />
                                                Active
                                            </span>
                                        ) : null}
                                    </div>

                                    <div
                                        onClick={() => ogImageInputRef.current?.click()}
                                        className="relative aspect-[1.91/1] max-h-56 w-full rounded-xl border-2 border-dashed border-slate-300/80 hover:border-[#0a6e58] bg-white flex flex-col items-center justify-center cursor-pointer transition group overflow-hidden"
                                    >
                                        {currentOgImageUrl ? (
                                            <img
                                                src={currentOgImageUrl}
                                                alt="Social Share Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 text-slate-400 group-hover:text-[#0a6e58] transition p-4 text-center">
                                                <ImagePlus className="w-8 h-8 stroke-[1.75]" />
                                                <span className="text-xs font-medium text-slate-600">
                                                    Click to upload your social share banner (1200×630)
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <input
                                        ref={ogImageInputRef}
                                        type="file"
                                        accept=".png,.jpg,.jpeg,.webp,image/*"
                                        onChange={(e) => handleFileChange('og_image', e.target.files?.[0] || null)}
                                        className="hidden"
                                    />

                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => ogImageInputRef.current?.click()}
                                            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50 shadow-2xs transition cursor-pointer"
                                        >
                                            <UploadCloud className="w-4 h-4 text-slate-500" />
                                            <span>{currentOgImageUrl ? 'Change Share Image' : 'Upload Share Image'}</span>
                                        </button>
                                        {currentOgImageUrl && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setData((prev) => ({
                                                        ...prev,
                                                        og_image: null,
                                                        remove_og_image: true,
                                                    }));
                                                    if (ogImageInputRef.current) ogImageInputRef.current.value = '';
                                                }}
                                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                <span>Remove</span>
                                            </button>
                                        )}
                                    </div>
                                    {errors.og_image && <p className="text-xs font-medium text-red-600">{errors.og_image}</p>}
                                </div>

                                <div>
                                    <label className={labelClass}>Twitter / X Handle (twitter:site)</label>
                                    <input
                                        type="text"
                                        placeholder="@yourpharmacy"
                                        value={data.twitter_handle}
                                        onChange={(e) => setData('twitter_handle', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </section>

                            {/* Card 3: Structured Data & Legacy Tags */}
                            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                                <div>
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-[16px] font-bold text-slate-900"
                                    >
                                        Structured Data (JSON-LD) &amp; Technical SEO
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Auto-generated in your website <code className="text-[11px] bg-slate-100 px-1 py-0.5 rounded">&lt;head&gt;</code> from your store profile.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    {[
                                        { title: 'Pharmacy / LocalBusiness Schema', desc: 'Name, address, phone, hours & image' },
                                        { title: 'WebSite Schema', desc: 'Website identity & canonical URL' },
                                        { title: 'Open Graph & Twitter Cards', desc: 'WhatsApp, FB, LinkedIn & X previews' },
                                        { title: 'Favicon & Apple Touch Icon', desc: 'Synced with your uploaded favicon' },
                                    ].map((item) => (
                                        <div
                                            key={item.title}
                                            className="flex items-start gap-2.5 p-3 rounded-xl bg-[#f4f6f5] border border-slate-200/70"
                                        >
                                            <CheckCircle2 className="w-4 h-4 text-[#0a6e58] mt-0.5 shrink-0" />
                                            <div>
                                                <p className="font-semibold text-slate-800">{item.title}</p>
                                                <p className="text-slate-500 mt-0.5">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-2 border-t border-slate-100">
                                    <label className={labelClass}>
                                        Meta Keywords <span className="text-slate-400 font-normal">(Optional — Google ignores this tag)</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.seo_keywords}
                                        onChange={(e) => setData('seo_keywords', e.target.value)}
                                        className={inputClass}
                                    />
                                    <p className="text-[11px] text-slate-500 mt-1.5">
                                        Tags like <span className="font-medium">author, revisit-after, copyright, distribution</span> are intentionally omitted because modern search engines do not use them for ranking.
                                    </p>
                                </div>
                            </section>
                        </>
                    )}
                </div>

                {/* Right Sticky Summary & Action Panel (Reference Style) */}
                <aside className="lg:col-span-4 lg:sticky lg:top-[88px] space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-6">
                        <div>
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[16px] font-bold text-slate-900 mb-4"
                            >
                                Store Summary
                            </h3>

                            <div className="space-y-3.5 text-[13px]">
                                <div className="flex items-start justify-between gap-3">
                                    <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                                        <Building2 className="w-4 h-4 text-slate-400" />
                                        Name
                                    </span>
                                    <span className="font-semibold text-slate-900 text-right truncate max-w-[180px]">
                                        {data.pharmacy_name || '—'}
                                    </span>
                                </div>
                                <div className="flex items-start justify-between gap-3">
                                    <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                                        <Store className="w-4 h-4 text-slate-400" />
                                        Type
                                    </span>
                                    <span className="font-medium text-slate-800 text-right">
                                        {pharmacyTypeLabel}
                                    </span>
                                </div>
                                <div className="flex items-start justify-between gap-3">
                                    <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                                        <MapPin className="w-4 h-4 text-slate-400" />
                                        Location
                                    </span>
                                    <span className="font-medium text-slate-800 text-right">
                                        {data.district_state || '—'}
                                    </span>
                                </div>
                                <div className="flex items-start justify-between gap-3">
                                    <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                                        <Phone className="w-4 h-4 text-slate-400" />
                                        Phone
                                    </span>
                                    <span className="font-medium text-slate-800 text-right tabular-nums">
                                        {data.phone || '—'}
                                    </span>
                                </div>
                                <div className="flex items-start justify-between gap-3">
                                    <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                                        <Clock className="w-4 h-4 text-slate-400" />
                                        Hours
                                    </span>
                                    <span className="font-medium text-slate-800 text-right max-w-[175px] leading-snug">
                                        {data.business_hours || '—'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 pt-1">
                                    <span className="inline-flex items-center gap-2 text-slate-500 shrink-0">
                                        <CheckCircle2 className="w-4 h-4 text-slate-400" />
                                        Status
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0a6e58]/10 px-2.5 py-0.5 text-[12px] font-semibold text-[#0a6e58]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#109675]" />
                                        Active
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-5 border-t border-slate-100 space-y-3">
                            <h4 className="text-[14px] font-bold text-slate-900">Display Settings</h4>
                            <div className="flex items-start gap-2.5 text-[13px]">
                                <Snowflake
                                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                                        data.cold_chain_certified ? 'text-[#0a6e58]' : 'text-slate-300'
                                    }`}
                                />
                                <div>
                                    <p className="font-medium text-slate-800">Cold-Chain Certified</p>
                                    <p className="text-[11px] text-slate-500">
                                        {data.cold_chain_certified ? 'Enabled on public portal' : 'Not enabled'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2.5 text-[13px]">
                                <CheckCircle2
                                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                                        data.show_purchase_rate ? 'text-[#0a6e58]' : 'text-slate-300'
                                    }`}
                                />
                                <div>
                                    <p className="font-medium text-slate-800">Show Purchase Rate (PTR)</p>
                                    <p className="text-[11px] text-slate-500">
                                        {data.show_purchase_rate ? 'Visible to public visitors' : 'Hidden from public view'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Soft Tip Callout matching reference screenshot */}
                        <div className="rounded-xl bg-[#0a6e58]/[0.08] border border-[#0a6e58]/15 p-3.5 flex items-start gap-2.5">
                            <Info className="w-4 h-4 text-[#0a6e58] mt-0.5 shrink-0" />
                            <div>
                                <p className="text-xs font-semibold text-[#0b2e26]">Tip: Keep details updated</p>
                                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                                    Changes here update your public portal header, footer, and contact page immediately after saving.
                                </p>
                            </div>
                        </div>

                        {/* Primary & Secondary Action Buttons */}
                        <div className="space-y-2.5 pt-1">
                            <button
                                type="submit"
                                disabled={processing}
                                style={{
                                    background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)',
                                }}
                                className="w-full h-11 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition active:scale-[0.99] cursor-pointer disabled:opacity-60"
                            >
                                {processing ? 'Saving...' : 'Save Changes'}
                            </button>
                            <a
                                href="/"
                                target="_blank"
                                rel="noreferrer"
                                className="w-full h-10 rounded-full border border-slate-200 bg-slate-50/80 hover:bg-white hover:border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                            >
                                <span>Preview Live Portal</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                        </div>
                    </div>
                </aside>
            </form>
        </AdminLayout>
    );
}
