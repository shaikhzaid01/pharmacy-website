import { Link, useForm, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send, ShieldAlert } from 'lucide-react';
import { FormEvent } from 'react';
import CustomSelect from '@/components/CustomSelect';
import { BentoCard } from '@/components/MotionPrimitives';
import PublicLayout from '@/layouts/PublicLayout';

const INQUIRY_SUBJECTS = [
    { value: 'Medicine Availability', label: 'Medicine Availability' },
    { value: 'Prescription Verification', label: 'Prescription Verification' },
    { value: 'License & Regulatory Info', label: 'License & Regulatory Info' },
    { value: 'General Store Inquiry', label: 'General Store Inquiry' },
];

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

    const whatsappHref = settings?.whatsapp_number
        ? `https://wa.me/${String(settings.whatsapp_number).replace(/[^0-9]/g, '')}`
        : null;

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title="Contact Us">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
                <nav aria-label="Breadcrumb" className="text-sm text-slate-600 mb-3">
                    <Link href="/" className="hover:underline">
                        {contents.nav_home || 'Home'}
                    </Link>{' '}
                    / <span className="text-slate-900 font-medium">{contents.nav_contact || 'Contact'}</span>
                </nav>

                <div className="max-w-2xl mb-8">
                    <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-3xl sm:text-4xl font-bold text-slate-950 text-balance">
                        {contents.contact_section_title || 'Contact & Premises Information'}
                    </h1>
                    <p className="text-base text-slate-600 mt-2 leading-relaxed text-pretty">
                        {contents.contact_section_subtitle ||
                            'Visit our licensed premises during business hours or send an inquiry for stock and regulatory verification.'}
                    </p>
                </div>

                {settings?.emergency_notice && (
                    <div className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-950 flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
                        <p className="leading-relaxed">{settings.emergency_notice}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                    {/* Left Column: Structured Premises, Hours & Direct Actions */}
                    <div className={`${showForm ? 'lg:col-span-5 space-y-6' : 'lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6'}`}>
                        <BentoCard hover={false} className="p-6 sm:p-8 space-y-4">
                            <div className="flex items-center gap-2.5 font-semibold text-base text-slate-950">
                                <div
                                    style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                                >
                                    <MapPin className="w-4 h-4" />
                                </div>
                                <span>{contents.contact_premises_title || 'Licensed Premises'}</span>
                            </div>

                            <div className="space-y-1.5 text-[15px] text-slate-700">
                                <p className="font-bold text-lg text-slate-950">{settings?.pharmacy_name}</p>
                                <p>{settings?.address_line_1}</p>
                                {settings?.address_line_2 && <p>{settings.address_line_2}</p>}
                                <p>
                                    {settings?.district_state} - {settings?.pin_code}
                                </p>
                            </div>

                            {settings?.map_url && (
                                <a
                                    href={settings.map_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: 'var(--p-primary)' }}
                                    className="inline-flex items-center min-h-[44px] text-sm font-semibold hover:underline"
                                >
                                    {contents.contact_maps_cta || 'Open in Google Maps →'}
                                </a>
                            )}
                        </BentoCard>

                        <BentoCard hover={false} className="p-6 sm:p-8 space-y-4">
                            <div className="flex items-center gap-2.5 font-semibold text-base text-slate-950">
                                <div
                                    style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                                >
                                    <Clock className="w-4 h-4" />
                                </div>
                                <span>{contents.contact_hours_title || 'Business Hours & Direct Contact'}</span>
                            </div>

                            <p className="text-[15px] text-slate-700 leading-relaxed">{settings?.business_hours}</p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                {settings?.phone && (
                                    <a
                                        href={`tel:${settings.phone}`}
                                        style={{ backgroundColor: 'var(--p-primary)' }}
                                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-95 active:scale-[0.98] transition"
                                    >
                                        <Phone className="w-4 h-4 shrink-0" />
                                        <span className="truncate">Call {settings.phone}</span>
                                    </a>
                                )}
                                {settings?.email && (
                                    <a
                                        href={`mailto:${settings.email}`}
                                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition"
                                    >
                                        <Mail className="w-4 h-4 shrink-0" />
                                        <span>Email Pharmacy</span>
                                    </a>
                                )}
                                {whatsappHref && (
                                    <a
                                        href={whatsappHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="sm:col-span-2 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm font-semibold hover:bg-emerald-100/80 transition"
                                    >
                                        <MessageCircle className="w-4 h-4 shrink-0" />
                                        <span>{contents.contact_whatsapp_cta || 'Message on WhatsApp'}</span>
                                    </a>
                                )}
                            </div>

                            {settings?.grievance_officer_name && (
                                <div className="pt-4 mt-2 border-t border-slate-100 text-sm text-slate-600 space-y-1">
                                    <p className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                                        <ShieldAlert className="w-4 h-4" style={{ color: 'var(--p-primary)' }} />
                                        {contents.legal_grievance_title || 'Grievance Redressal Officer'}
                                    </p>
                                    <p>{settings.grievance_officer_name}</p>
                                    {settings.grievance_officer_email && <p>{settings.grievance_officer_email}</p>}
                                </div>
                            )}
                        </BentoCard>
                    </div>

                    {/* Right Column: Clean Store Inquiry Form */}
                    {showForm && (
                        <div className="lg:col-span-7">
                            <BentoCard hover={false} className="p-6 sm:p-8">
                                <div className="mb-6">
                                    <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-xl sm:text-2xl font-bold text-slate-950">
                                        {contents.contact_form_title || 'Send a Store Inquiry'}
                                    </h2>
                                    <p className="text-sm text-slate-600 mt-1">
                                        {contents.contact_form_subtitle ||
                                            'Questions about medicine availability, prescription verification, or store hours.'}
                                    </p>
                                </div>

                                {props.flash?.success && (
                                    <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-800 flex items-start gap-2.5">
                                        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
                                        <span>{props.flash.success}</span>
                                    </div>
                                )}

                                <form onSubmit={submit} className="space-y-5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700">
                                                Your Name *
                                            </label>
                                            <input
                                                id="contact-name"
                                                type="text"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] theme-ring transition"
                                                required
                                            />
                                            {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                                        </div>

                                        <div className="space-y-1.5">
                                            <label htmlFor="contact-info" className="block text-sm font-medium text-slate-700">
                                                Phone or Email *
                                            </label>
                                            <input
                                                id="contact-info"
                                                type="text"
                                                value={data.contact_info}
                                                onChange={(e) => setData('contact_info', e.target.value)}
                                                className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] theme-ring transition"
                                                required
                                            />
                                            {errors.contact_info && <p className="text-xs text-red-600">{errors.contact_info}</p>}
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-medium text-slate-700">Inquiry Topic *</label>
                                        <CustomSelect
                                            value={data.subject}
                                            options={INQUIRY_SUBJECTS}
                                            onChange={(val) => setData('subject', val)}
                                        />
                                        {errors.subject && <p className="text-xs text-red-600">{errors.subject}</p>}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700">
                                            Message *
                                        </label>
                                        <textarea
                                            id="contact-message"
                                            rows={4}
                                            value={data.message}
                                            onChange={(e) => setData('message', e.target.value)}
                                            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-[15px] theme-ring transition resize-y"
                                            required
                                        />
                                        {errors.message && <p className="text-xs text-red-600">{errors.message}</p>}
                                    </div>

                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={processing}
                                        style={{ backgroundColor: 'var(--p-primary)' }}
                                        className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition disabled:opacity-60 theme-focus"
                                    >
                                        <Send className="w-4 h-4" />
                                        <span>{processing ? 'Sending...' : contents.contact_form_submit || 'Send Inquiry'}</span>
                                    </motion.button>
                                </form>
                            </BentoCard>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
