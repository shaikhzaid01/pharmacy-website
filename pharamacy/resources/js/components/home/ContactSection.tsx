import { Link } from '@inertiajs/react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { BentoCard, RevealSection } from '@/components/MotionPrimitives';

interface ContactSectionProps {
    contents: any;
    settings?: any;
}

/**
 * Contact & premises section: address card + hours/phone/email card.
 */
export default function ContactSection({ contents, settings }: ContactSectionProps) {
    return (
        <RevealSection>
            <section id="contact" className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
                    <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                        {contents.contact_section_title || 'Contact & Premises Information'}
                    </h2>
                    <Link
                        href="/contact"
                        style={{ color: 'var(--p-primary)' }}
                        className="text-base font-semibold hover:underline inline-flex items-center gap-1 min-h-[44px]"
                    >
                        <span>{contents.contact_send_inquiry_cta || 'Send an inquiry'}</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                    <BentoCard hover={false} className="p-6 sm:p-8 space-y-3">
                        <div className="flex items-center gap-2 font-semibold text-base text-slate-950">
                            <MapPin className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                            <span>{contents.contact_premises_title || 'Licensed Premises'}</span>
                        </div>
                        <p className="text-base font-semibold text-slate-900">{settings?.pharmacy_name}</p>
                        <p className="text-[15px] text-slate-700">{settings?.address_line_1}</p>
                        {settings?.address_line_2 && <p className="text-[15px] text-slate-700">{settings.address_line_2}</p>}
                        <p className="text-[15px] text-slate-700">
                            {settings?.district_state} - {settings?.pin_code}
                        </p>
                    </BentoCard>

                    <BentoCard hover={false} className="p-6 sm:p-8 space-y-4">
                        <div className="flex items-center gap-2 font-semibold text-base text-slate-950">
                            <Phone className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                            <span>{contents.contact_hours_title || 'Business Hours & Direct Contact'}</span>
                        </div>
                        <p className="text-[15px] text-slate-700">{settings?.business_hours}</p>
                        <div className="flex flex-wrap gap-3 pt-1">
                            {settings?.phone && (
                                <a
                                    href={`tel:${settings.phone}`}
                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-95 active:scale-[0.98] transition"
                                >
                                    <Phone className="w-4 h-4" />
                                    Call {settings.phone}
                                </a>
                            )}
                            {settings?.email && (
                                <a
                                    href={`mailto:${settings.email}`}
                                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition"
                                >
                                    <Mail className="w-4 h-4" />
                                    Email Us
                                </a>
                            )}
                        </div>
                    </BentoCard>
                </div>
            </section>
        </RevealSection>
    );
}
