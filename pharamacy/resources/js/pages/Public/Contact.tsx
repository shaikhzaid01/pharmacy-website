import { Link, useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    AlertTriangle,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    Clock,
    Download,
    Info,
    Landmark,
    Mail,
    Map as MapIcon,
    MapPin,
    MessageCircle,
    MessageSquare,
    Phone,
    Scale,
    Send,
    Sparkles,
    User,
} from 'lucide-react';
import { FormEvent } from 'react';
import CustomSelect from '@/components/CustomSelect';
import PublicLayout from '@/layouts/PublicLayout';

const INQUIRY_SUBJECTS = [
    { value: 'Medicine Availability', label: 'Medicine Availability' },
    { value: 'Prescription Verification', label: 'Prescription Verification' },
    { value: 'Store Hours', label: 'Store Hours' },
    { value: 'License & Regulatory Info', label: 'License & Regulatory Info' },
    { value: 'Other Inquiries', label: 'Other Inquiries' },
];

const POPULAR_TOPICS = ['Medicine Availability', 'Prescription Verification', 'Store Hours', 'Other Inquiries'];

export default function PublicContact({ settings, contents = {}, primaryLicense }: any) {
    const { props } = usePage<{ flash?: { success?: string } }>();
    const isEnabled = (key: string) => settings?.section_toggles?.[key] !== false;
    const showForm = isEnabled('contact_form');

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        contact_info: '',
        subject: 'Medicine Availability',
        message: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/contact', {
            preserveScroll: true,
            onSuccess: () => reset('name', 'contact_info', 'message'),
        });
    };

    const pharmacyName = settings?.pharmacy_name || 'Sample Care Pharmacy';
    const address1 = settings?.address_line_1 || 'Ground Floor, Shop No. 12, Main Market Road';
    const address2 = settings?.address_line_2 || '';
    const districtPin = [settings?.district_state, settings?.pin_code].filter(Boolean).join(' – ');
    const fullAddress = [pharmacyName, address1, address2, districtPin].filter(Boolean).join(', ');
    const mapsHref =
        settings?.map_url ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

    const phone = settings?.phone || '+91 9876543210';
    const cleanPhone = String(phone).replace(/[^\d+]/g, '');
    const email = settings?.email || 'contact@pharmacy.in';
    const waDigits = String(settings?.whatsapp_number || cleanPhone).replace(/\D/g, '');
    const whatsappHref = waDigits ? `https://wa.me/${waDigits}` : null;
    const businessHours = settings?.business_hours || 'Monday – Saturday: 8:00 AM – 10:00 PM';

    const downloadVCard = () => {
        const vcard = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `FN:${pharmacyName}`,
            `ORG:${pharmacyName}`,
            `TEL;TYPE=WORK,VOICE:${cleanPhone}`,
            `EMAIL:${email}`,
            `ADR;TYPE=WORK:;;${[address1, address2].filter(Boolean).join(' ')};${settings?.district_state || ''};;${settings?.pin_code || ''};India`,
            'END:VCARD',
        ].join('\r\n');
        const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${pharmacyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.vcf`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title="Contact Us">
            <div className="bg-[var(--p-bg)] min-h-[70vh]">
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-6 sm:py-12">
                    {/* Deep-Theme Hero Banner */}
                    <div
                        className="relative overflow-hidden rounded-2xl sm:rounded-3xl px-4 sm:px-9 py-5 sm:py-8 mb-4 sm:mb-6 shadow-[0_18px_40px_-18px_rgba(15,76,71,0.35)]"
                        style={{
                            background:
                                'linear-gradient(115deg, var(--p-primary-deep) 0%, var(--p-primary) 62%, color-mix(in srgb, var(--p-primary) 75%, var(--p-accent)) 100%)',
                        }}
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 420 220"
                            fill="none"
                            className="pointer-events-none hidden md:block absolute right-0 top-0 h-full w-[420px] opacity-[0.14] text-white"
                        >
                            <g stroke="currentColor" strokeWidth="1.5">
                                <polygon points="260,20 295,40 295,80 260,100 225,80 225,40" />
                                <polygon points="330,20 365,40 365,80 330,100 295,80 295,40" />
                                <polygon points="295,80 330,100 330,140 295,160 260,140 260,100" />
                                <polygon points="365,80 400,100 400,140 365,160 330,140 330,100" />
                                <polygon points="225,80 260,100 260,140 225,160 190,140 190,100" />
                                <polygon points="260,140 295,160 295,200 260,220 225,200 225,160" />
                                <polygon points="330,140 365,160 365,200 330,220 295,200 295,160" />
                                <circle cx="295" cy="80" r="4" fill="currentColor" />
                                <circle cx="330" cy="100" r="4" fill="currentColor" />
                                <circle cx="260" cy="140" r="4" fill="currentColor" />
                                <circle cx="365" cy="160" r="3" fill="currentColor" />
                            </g>
                        </svg>

                        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
                            <div className="max-w-2xl space-y-2 sm:space-y-3">
                                <nav aria-label="Breadcrumb" className="text-[11px] sm:text-xs text-white/75">
                                    <Link href="/" className="hover:text-white transition-colors">
                                        {contents.nav_home || 'Home'}
                                    </Link>
                                    <span className="mx-2 text-white/40">/</span>
                                    <span className="text-white font-semibold">
                                        {contents.nav_contact || 'Contact'}
                                    </span>
                                </nav>

                                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-3 py-1 text-[10px] sm:text-[10.5px] font-semibold text-white/95 backdrop-blur-xs max-w-full">
                                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/85 shrink-0" />
                                    <span className="truncate">CONTACT &amp; PREMISES • FSDA VERIFIED</span>
                                </div>

                                <h1
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[22px] sm:text-[38px] font-extrabold text-white tracking-tight leading-tight text-balance"
                                >
                                    {contents.contact_section_title || 'Contact & Premises Information'}
                                </h1>
                                <p className="text-[12.5px] sm:text-[15px] text-white/80 leading-relaxed">
                                    {contents.contact_section_subtitle ||
                                        'Visit our licensed premises during business hours or send an inquiry for stock and regulatory verification.'}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 shrink-0 w-full lg:w-auto">
                                <a
                                    href={mapsHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-4 rounded-xl bg-[#f5cf63] hover:bg-[#eebc3d] text-slate-950 text-[12px] sm:text-sm font-bold shadow-sm transition whitespace-nowrap"
                                >
                                    <span className="sm:hidden">Google Maps</span>
                                    <span className="hidden sm:inline">Get Directions on Google Maps</span>
                                    <MapIcon className="w-4 h-4 shrink-0" />
                                </a>

                                <button
                                    type="button"
                                    onClick={downloadVCard}
                                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-[12px] sm:text-sm font-semibold backdrop-blur-xs transition cursor-pointer whitespace-nowrap"
                                >
                                    <Download className="w-4 h-4 shrink-0" />
                                    <span className="sm:hidden">Save Contact</span>
                                    <span className="hidden sm:inline">Download Contact Card</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 4-Column Summary Stats Strip (2x2 on mobile) */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] flex items-center justify-center shrink-0">
                                <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[var(--p-primary)]" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">Pharmacist On Duty</p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Ready to Assist You</p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <MapPin className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">Licensed Premises</p>
                                <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">
                                    {settings?.district_state || pharmacyName}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Clock className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">Open Today</p>
                                <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">{businessHours}</p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Phone className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">Direct Support Line</p>
                                <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">{phone}</p>
                            </div>
                        </div>
                    </div>

                    {settings?.emergency_notice && (
                        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm font-medium text-amber-950 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
                            <p className="leading-relaxed">{settings.emergency_notice}</p>
                        </div>
                    )}

                    {/* Main 2-Column Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Left Column: Premises + Hours + Regulatory Compliance */}
                        <div className={`${showForm ? 'lg:col-span-6 space-y-5' : 'lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6'}`}>
                            {/* Card 1: FSDA Licensed Premises + Map */}
                            <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.08)] overflow-hidden">
                                <div className="px-5 py-3 bg-[var(--p-primary-soft)] border-b border-[var(--p-primary-border)] flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Landmark className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--p-primary-deep)] truncate">
                                            FSDA Licensed Premises
                                            {primaryLicense?.license_number ? ` • ${primaryLicense.license_number}` : ''}
                                        </span>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-2.5 py-0.5 text-[10.5px] font-semibold text-[var(--p-primary-deep)]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                        <span>Active</span>
                                    </span>
                                </div>

                                <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                                    <div className="sm:col-span-7 space-y-2 text-[13px] text-slate-700">
                                        <p className="text-base font-extrabold text-slate-950 flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                            <span>{pharmacyName}</span>
                                        </p>
                                        <p className="flex items-start gap-2">
                                            <Building2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                            <span>{address1}</span>
                                        </p>
                                        {address2 && (
                                            <p className="flex items-start gap-2">
                                                <Building2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                                <span>{address2}</span>
                                            </p>
                                        )}
                                        {districtPin && (
                                            <p className="flex items-start gap-2">
                                                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                                <span>{districtPin}</span>
                                            </p>
                                        )}
                                    </div>

                                    {/* Mini Vector Map Preview */}
                                    <a
                                        href={mapsHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`Open ${pharmacyName} on Google Maps`}
                                        className="sm:col-span-5 relative block h-[155px] sm:h-[120px] rounded-xl overflow-hidden border border-slate-200/80 bg-[#edf2f1] group"
                                    >
                                        <svg
                                            viewBox="0 0 320 160"
                                            className="w-full h-full object-cover"
                                            preserveAspectRatio="xMidYMid slice"
                                            aria-hidden="true"
                                        >
                                            <rect width="320" height="160" fill="#edf2f1" />
                                            <path d="M-10 30 L330 140" stroke="#ffffff" strokeWidth="12" />
                                            <path d="M40 -10 L145 170" stroke="#ffffff" strokeWidth="8" />
                                            <path d="M120 170 L265 -10" stroke="#d9e6e3" strokeWidth="10" />
                                            <rect x="210" y="34" width="76" height="50" rx="6" fill="#f7e3e3" />
                                            <circle cx="248" cy="54" r="9" fill="#e06d6d" />
                                            <text x="248" y="58" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="system-ui">H</text>
                                        </svg>
                                        <div className="absolute top-[42%] left-[44%] -translate-x-1/2 -translate-y-1/2 drop-shadow-md">
                                            <div
                                                style={{ backgroundColor: 'var(--p-primary)' }}
                                                className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white shadow-md"
                                            >
                                                <MapPin className="w-4 h-4" />
                                            </div>
                                        </div>
                                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-white/95 border border-slate-200/80 px-2.5 py-1 text-[10px] font-bold text-slate-800 shadow-xs group-hover:text-[var(--p-primary)]">
                                            <span>Get Directions</span>
                                            <ArrowUpRight className="w-3 h-3" />
                                        </span>
                                    </a>
                                </div>
                            </div>

                            {/* Card 2: Operational Hours & Direct Contact */}
                            <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.08)] overflow-hidden">
                                <div className="px-5 py-3 bg-[var(--p-primary-soft)] border-b border-[var(--p-primary-border)] flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                    <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--p-primary-deep)]">
                                        {contents.contact_hours_title || 'Operational Hours & Direct Contact'}
                                    </span>
                                </div>

                                <div className="p-5 sm:p-6 space-y-4">
                                    <p className="text-[13px] font-medium text-slate-700 flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                                        <span>{businessHours}</span>
                                    </p>

                                    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5">
                                        <a
                                            href={`tel:${cleanPhone}`}
                                            style={{ backgroundColor: 'var(--p-primary)' }}
                                            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-white text-xs sm:text-[13px] font-semibold hover:opacity-95 transition shadow-xs"
                                        >
                                            <Phone className="w-4 h-4 shrink-0" />
                                            <span>Call {phone}</span>
                                        </a>
                                        {whatsappHref && (
                                            <a
                                                href={whatsappHref}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-white text-xs sm:text-[13px] font-semibold transition"
                                            >
                                                <MessageCircle className="w-4 h-4 shrink-0" />
                                                <span>{contents.contact_whatsapp_cta || 'Message on WhatsApp'}</span>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Card 3: Regulatory Compliance / Grievance Redressal Officer */}
                            {settings?.grievance_officer_name && (
                                <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.08)] overflow-hidden">
                                    <div className="px-5 py-3 bg-[var(--p-primary-soft)] border-b border-[var(--p-primary-border)] flex items-center gap-2">
                                        <Scale className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--p-primary-deep)]">
                                            {contents.legal_grievance_title || 'Regulatory Compliance'}
                                        </span>
                                    </div>

                                    <div className="p-5 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <p className="text-sm font-extrabold text-slate-950">
                                                {settings.grievance_officer_name}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">Grievance Redressal Officer</p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 font-medium">
                                            {settings.grievance_officer_phone && (
                                                <a
                                                    href={`tel:${settings.grievance_officer_phone}`}
                                                    className="inline-flex items-center gap-1.5 hover:text-[var(--p-primary)]"
                                                >
                                                    <Phone className="w-3.5 h-3.5 text-[var(--p-primary)]" />
                                                    <span>{settings.grievance_officer_phone}</span>
                                                </a>
                                            )}
                                            {(settings.grievance_officer_email || email) && (
                                                <a
                                                    href={`mailto:${settings.grievance_officer_email || email}`}
                                                    className="inline-flex items-center gap-1.5 hover:text-[var(--p-primary)]"
                                                >
                                                    <Mail className="w-3.5 h-3.5 text-[var(--p-primary)]" />
                                                    <span>{settings.grievance_officer_email || email}</span>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Send a Store Inquiry Form */}
                        {showForm && (
                            <div className="lg:col-span-6">
                                <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.09)] p-6 sm:p-8">
                                    <div className="mb-6">
                                        <h2
                                            style={{ fontFamily: 'var(--font-display)' }}
                                            className="text-xl sm:text-2xl font-extrabold text-[var(--p-primary-deep)]"
                                        >
                                            {contents.contact_form_title || 'Send a Store Inquiry'}
                                        </h2>
                                        <p className="text-sm text-slate-600 mt-1">
                                            {contents.contact_form_subtitle ||
                                                'Questions about medicine availability, prescription verification, or store hours.'}
                                        </p>
                                    </div>

                                    {props.flash?.success && (
                                        <div className="mb-5 rounded-xl border border-[var(--p-primary-border)] bg-[var(--p-primary-soft)] px-4 py-3 text-sm font-medium text-[var(--p-primary-deep)] flex items-start gap-2.5">
                                            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[var(--p-primary)]" />
                                            <span>{props.flash.success}</span>
                                        </div>
                                    )}

                                    <form onSubmit={submit} className="space-y-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label htmlFor="contact-name" className="block text-xs sm:text-[13px] font-bold text-slate-800">
                                                    Your Name <span className="text-rose-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        id="contact-name"
                                                        type="text"
                                                        value={data.name}
                                                        onChange={(e) => setData('name', e.target.value)}
                                                        placeholder="e.g. Rajesh Kumar"
                                                        className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 theme-ring transition"
                                                        required
                                                    />
                                                </div>
                                                {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                                            </div>

                                            <div className="space-y-1.5">
                                                <label htmlFor="contact-info" className="block text-xs sm:text-[13px] font-bold text-slate-800">
                                                    Phone or Email <span className="text-rose-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                        id="contact-info"
                                                        type="text"
                                                        value={data.contact_info}
                                                        onChange={(e) => setData('contact_info', e.target.value)}
                                                        placeholder="e.g. +91 98765 43210 or name@email.com"
                                                        className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 theme-ring transition"
                                                        required
                                                    />
                                                </div>
                                                {errors.contact_info && <p className="text-xs text-red-600">{errors.contact_info}</p>}
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="block text-xs sm:text-[13px] font-bold text-slate-800">
                                                Inquiry Topic <span className="text-rose-500">*</span>
                                            </label>
                                            <CustomSelect
                                                value={data.subject}
                                                options={INQUIRY_SUBJECTS}
                                                onChange={(val) => setData('subject', val)}
                                            />
                                            {errors.subject && <p className="text-xs text-red-600">{errors.subject}</p>}
                                        </div>

                                        <div className="space-y-1.5">
                                            <label htmlFor="contact-message" className="block text-xs sm:text-[13px] font-bold text-slate-800">
                                                Message <span className="text-rose-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                                                <textarea
                                                    id="contact-message"
                                                    rows={4}
                                                    value={data.message}
                                                    onChange={(e) => setData('message', e.target.value)}
                                                    placeholder="Describe your medicine, prescription, or store query in detail..."
                                                    className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 theme-ring transition resize-y"
                                                    required
                                                />
                                            </div>
                                            {errors.message && <p className="text-xs text-red-600">{errors.message}</p>}
                                        </div>

                                        {/* Popular Topic Quick Chips */}
                                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                            <span className="text-xs font-semibold text-slate-500">Popular Topics:</span>
                                            {POPULAR_TOPICS.map((topic) => {
                                                const active = data.subject === topic;
                                                return (
                                                    <button
                                                        key={topic}
                                                        type="button"
                                                        onClick={() => setData('subject', topic)}
                                                        className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition cursor-pointer ${
                                                            active
                                                                ? 'bg-[var(--p-primary-soft)] border-[var(--p-primary)] text-[var(--p-primary-deep)]'
                                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                                        }`}
                                                    >
                                                        {topic}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <div className="pt-2 space-y-3">
                                            <motion.button
                                                whileTap={{ scale: 0.98 }}
                                                type="submit"
                                                disabled={processing}
                                                style={{ backgroundColor: 'var(--p-primary)' }}
                                                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl text-white text-sm font-semibold hover:opacity-95 transition disabled:opacity-60 theme-focus cursor-pointer"
                                            >
                                                <span>{processing ? 'Sending...' : contents.contact_form_submit || 'Send Inquiry'}</span>
                                                <Send className="w-4 h-4" />
                                            </motion.button>

                                            <p className="flex items-center gap-2 text-xs text-slate-500">
                                                <Info className="w-3.5 h-3.5 text-[var(--p-primary)] shrink-0" />
                                                <span>
                                                    Submissions are typically reviewed by an on-duty registered pharmacist within 15–30 minutes.
                                                </span>
                                            </p>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
