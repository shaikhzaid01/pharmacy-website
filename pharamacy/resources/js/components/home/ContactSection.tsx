import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    Clock,
    Mail,
    Map as MapIcon,
    MapPin,
    MessageCircle,
    Phone,
    Sparkles,
} from 'lucide-react';
import { RevealSection } from '@/components/MotionPrimitives';

interface ContactSectionProps {
    contents: any;
    settings?: any;
    primaryLicense?: any;
}

/**
 * Contact & Premises Information matching the exact 2-column reference UI:
 * - Header: eyebrow pill, deep-teal title, subtitle + dark-teal "Send an Inquiry ->" CTA.
 * - Left card: Licensed Premises, FSDA Verified badge, address lines, crisp stylized
 *   map preview with teal pin, and "Get Directions on Google Maps" link.
 * - Right card: Business Hours & Direct Contact, "Pharmacist On Duty" pill, stacked
 *   Call / Email / WhatsApp buttons, and Quick Inquiry Form callout box.
 * - Bottom subtle compliance strip.
 */
export default function ContactSection({ contents, settings, primaryLicense }: ContactSectionProps) {
    const pharmacyName = settings?.pharmacy_name || 'Sample Care Pharmacy';
    const address1 = settings?.address_line_1 || 'Ground Floor, Shop No. 12, Main Market Road';
    const address2 = settings?.address_line_2 || '';
    const districtPin = [settings?.district_state, settings?.pin_code].filter(Boolean).join(' – ');
    const fullAddressQuery = [pharmacyName, address1, address2, districtPin].filter(Boolean).join(', ');
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddressQuery)}`;

    const phone = settings?.phone || '+91 9876543210';
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    const waDigits = (settings?.whatsapp_number || cleanPhone).replace(/\D/g, '');
    const email = settings?.email || 'contact@pharmacy.in';
    const businessHours = settings?.business_hours || 'Monday – Saturday: 8:00 AM – 10:00 PM';

    return (
        <RevealSection>
            <section id="contact" className="bg-[var(--p-bg)] py-10 sm:py-12">
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
                        <div className="space-y-2.5">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--p-primary)]">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{contents.contact_eyebrow || 'Contact & Location • Licensed Premises'}</span>
                            </div>
                            <h2
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-3xl sm:text-[36px] font-extrabold text-[var(--p-primary-deep)] tracking-tight leading-tight text-balance"
                            >
                                {contents.contact_section_title || 'Contact & Premises Information'}
                            </h2>
                            <p className="text-sm sm:text-[15px] text-slate-600">
                                {contents.contact_section_subtitle ||
                                    'Official licensed pharmacy premises, verified operational hours, and direct pharmacist support lines.'}
                            </p>
                        </div>

                        <Link
                            href="/contact"
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl text-white text-sm font-semibold hover:opacity-95 transition shrink-0 shadow-xs w-fit"
                        >
                            <span>{contents.contact_send_inquiry_cta || 'Send an Inquiry'}</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {/* 2-Column Main Cards */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Left Card: Licensed Premises + Stylized Map */}
                        <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] p-5 sm:p-7 flex flex-col gap-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 font-bold text-[15px] text-slate-950">
                                    <MapPin className="w-4.5 h-4.5 text-[var(--p-primary)] shrink-0" />
                                    <span>{contents.contact_premises_title || 'Licensed Premises'}</span>
                                </div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--p-primary-deep)]">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--p-primary)]" />
                                    <span>FSDA Verified Address</span>
                                </span>
                            </div>

                            <div className="space-y-2 text-[13.5px] text-slate-700">
                                <p className="text-base font-extrabold text-slate-950">{pharmacyName}</p>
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
                                {primaryLicense?.license_number && (
                                    <p className="text-xs text-slate-500 pt-1">
                                        Official Premises Registered under FSDA Lic.{' '}
                                        <span className="font-mono font-semibold text-slate-700">
                                            {primaryLicense.license_number}
                                        </span>
                                    </p>
                                )}
                            </div>

                            {/* Clean Vector Map Preview */}
                            <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${pharmacyName} on Google Maps`}
                                className="relative block h-[145px] rounded-xl overflow-hidden border border-slate-200/80 bg-[#edf2f1] group"
                            >
                                <svg
                                    viewBox="0 0 600 180"
                                    className="w-full h-full object-cover"
                                    preserveAspectRatio="xMidYMid slice"
                                    aria-hidden="true"
                                >
                                    <rect width="600" height="180" fill="#edf2f1" />
                                    <path d="M-10 35 L610 155" stroke="#ffffff" strokeWidth="14" />
                                    <path d="M40 -10 L210 190" stroke="#ffffff" strokeWidth="10" />
                                    <path d="M180 190 L430 -10" stroke="#d9e6e3" strokeWidth="12" />
                                    <path d="M360 -10 L510 190" stroke="#ffffff" strokeWidth="9" />
                                    <path d="M-10 125 L610 48" stroke="#ffffff" strokeWidth="8" />
                                    <rect x="65" y="18" width="75" height="44" rx="6" fill="#e1ebe8" />
                                    <rect x="200" y="12" width="90" height="40" rx="6" fill="#e4eeeb" />
                                    <rect x="115" y="110" width="80" height="48" rx="6" fill="#e2ece9" />
                                    <rect x="375" y="75" width="105" height="62" rx="8" fill="#f7e3e3" />
                                    <circle cx="428" cy="100" r="10" fill="#e06d6d" />
                                    <text
                                        x="428"
                                        y="104"
                                        textAnchor="middle"
                                        fill="#ffffff"
                                        fontSize="11"
                                        fontWeight="700"
                                        fontFamily="system-ui, sans-serif"
                                    >
                                        H
                                    </text>
                                    <text
                                        x="428"
                                        y="124"
                                        textAnchor="middle"
                                        fill="#9e4747"
                                        fontSize="10"
                                        fontWeight="600"
                                        fontFamily="system-ui, sans-serif"
                                    >
                                        Nearby Hospital
                                    </text>
                                </svg>
                                <div className="absolute top-1/2 left-[44%] -translate-x-1/2 -translate-y-2/3 drop-shadow-md transition-transform duration-200 group-hover:-translate-y-[74%]">
                                    <div className="w-9 h-9 rounded-full bg-[var(--p-primary)] border-2 border-white flex items-center justify-center text-white shadow-lg">
                                        <MapPin className="w-4.5 h-4.5" />
                                    </div>
                                </div>
                            </a>

                            <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[var(--p-primary)] hover:underline w-fit pt-0.5"
                            >
                                <MapIcon className="w-4 h-4 shrink-0" />
                                <span>Get Directions on Google Maps</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                        </div>

                        {/* Right Card: Business Hours & Direct Contact */}
                        <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.08)] p-5 sm:p-7 flex flex-col gap-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 font-bold text-[15px] text-slate-950">
                                    <Phone className="w-4.5 h-4.5 text-[var(--p-primary)] shrink-0" />
                                    <span>{contents.contact_hours_title || 'Business Hours & Direct Contact'}</span>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--p-primary-deep)]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary-soft)]0" />
                                    <span>Pharmacist On Duty</span>
                                </span>
                            </div>

                            <div className="space-y-2 text-[13px] text-slate-700">
                                <p className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                                    <span>{businessHours}</span>
                                </p>
                                <p className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                                    <span>Status: Open Everyday for Essential &amp; Emergency Dispensing</span>
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col items-start gap-2.5 pt-1">
                                <a
                                    href={`tel:${cleanPhone}`}
                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                    className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-white text-xs sm:text-[13px] font-semibold hover:opacity-95 transition shadow-xs"
                                >
                                    <Phone className="w-4 h-4" />
                                    <span>Call {phone}</span>
                                </a>

                                <a
                                    href={`mailto:${email}`}
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-slate-800 text-xs sm:text-[13px] font-semibold hover:border-[var(--p-primary)]/40 hover:text-[var(--p-primary)] transition"
                                >
                                    <Mail className="w-4 h-4 text-slate-500" />
                                    <span>Email Us ({email})</span>
                                </a>

                                <a
                                    href={waDigits ? `https://wa.me/${waDigits}` : '/contact'}
                                    target={waDigits ? '_blank' : undefined}
                                    rel={waDigits ? 'noopener noreferrer' : undefined}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-4 py-2 text-[var(--p-primary-deep)] text-xs sm:text-[13px] font-semibold hover:bg-[var(--p-primary-border)] transition"
                                >
                                    <MessageCircle className="w-4 h-4 text-[var(--p-primary)]" />
                                    <span>WhatsApp Inquiry</span>
                                </a>
                            </div>

                            {/* Quick Inquiry Callout Box */}
                            <div className="mt-auto rounded-xl bg-[var(--p-bg)] border border-slate-200/80 p-4 space-y-2">
                                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                    Have a prescription or stock inquiry? Drop us a message or send an inquiry directly to our pharmacist desk.
                                </p>
                                <Link
                                    href="/contact"
                                    className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[var(--p-primary)] hover:underline"
                                >
                                    <span>Quick Inquiry Form</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Subtle Compliance Bar */}
                    <div className="mt-6 rounded-xl bg-white/80 border border-slate-200/75 px-4 py-3 text-center text-[11.5px] text-slate-600">
                        Registered licensed pharmacy counter compliant with State Drug Control Administration. Emergency dispatch available during operational hours.
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
