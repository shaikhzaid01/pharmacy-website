import {
    Check,
    CheckCircle2,
    FileCheck2,
    ShieldCheck,
    Sparkles,
    Star,
    ThermometerSnowflake,
    UserCheck,
} from 'lucide-react';
import { RevealSection } from '@/components/MotionPrimitives';
import SmartImage from '@/components/SmartImage';

interface GuaranteesSectionProps {
    contents: any;
    settings?: any;
    pharmacists?: any[];
}

/**
 * "Our Clinical & Regulatory Guarantees" — exact 2-column split matching
 * the reference UI:
 * - Left: eyebrow pill, bold deep-teal heading, subtitle, 2x2 white guarantee
 *   cards grid, and 3 bottom trust check pills.
 * - Right: tall rounded pharmacist portrait with 3 floating badges
 *   (Registered Pharmacist on Duty, gold-bordered 15+ Years Experience card,
 *   and 4.9 Trusted Care badge).
 */
export default function GuaranteesSection({
    contents,
    settings,
    pharmacists = [],
}: GuaranteesSectionProps) {
    const guaranteePillars = [
        {
            icon: ShieldCheck,
            title: contents.guarantee_1_title || '100% Genuine Sourcing',
            desc:
                contents.guarantee_1_desc ||
                'Procured exclusively from authorized pharmaceutical distributors with verifiable batch and GST invoices.',
        },
        {
            icon: ThermometerSnowflake,
            title: contents.guarantee_2_title || 'Cold-Chain Monitored',
            desc:
                contents.guarantee_2_desc ||
                'Temperature-sensitive insulins and vaccines stored in calibrated 2°C–8°C medical refrigerators.',
        },
        {
            icon: UserCheck,
            title: contents.guarantee_3_title || 'Pharmacist-Supervised',
            desc:
                contents.guarantee_3_desc ||
                'All Schedule H/H1 prescriptions are verified and dispensed under a registered pharmacist on duty.',
        },
        {
            icon: FileCheck2,
            title: contents.guarantee_4_title || 'Zero-Substitution Policy',
            desc:
                contents.guarantee_4_desc ||
                'We never substitute prescribed brands without explicit physician or patient consent.',
        },
    ];

    const trustPills = [
        contents.guarantee_pill_1 || 'Honesty & Transparency',
        contents.guarantee_pill_2 || 'Expert Pharmacists',
        contents.guarantee_pill_3 || 'Extra Discounts & Patient Care',
    ];

    const featuredPharmacist = pharmacists.find((p) => p?.photo_path) || pharmacists[0];
    const portraitSrc = contents.guarantees_image_path
        ? `/storage/${contents.guarantees_image_path}`
        : featuredPharmacist?.photo_path
          ? `/storage/${featuredPharmacist.photo_path}`
          : settings?.hero_banner_path
            ? `/storage/${settings.hero_banner_path}`
            : '/images/pharmacy-placeholder.jpg';

    return (
        <RevealSection>
            <section id="guarantees" className="relative overflow-hidden bg-[var(--p-bg)] py-10 sm:py-12">
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                        {/* Left Column: Heading, 2x2 Cards, Bottom Check Pills */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Top Eyebrow Pill */}
                            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-4 py-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[var(--p-primary)] shrink-0" />
                                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--p-primary-deep)]">
                                    {contents.guarantees_eyebrow || 'Why Choose Us • Clinical & Regulatory Guarantees'}
                                </span>
                            </div>

                            {/* Bold Deep-Teal Headline */}
                            <h2
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-3xl sm:text-[42px] font-extrabold text-[var(--p-primary-deep)] tracking-tight leading-[1.12] text-balance"
                            >
                                {contents.guarantees_title || 'We Care Beyond What Your Doctors Have Prescribed'}
                            </h2>

                            {/* Subtitle */}
                            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-xl">
                                {contents.guarantees_subtitle ||
                                    'Every medicine dispensed from our counter adheres to strict FSDA storage, sourcing, and supervision standards.'}
                            </p>

                            {/* 2x2 Guarantee Cards Grid */}
                            <div className="grid grid-cols-2 gap-2.5 sm:gap-5 pt-1">
                                {guaranteePillars.map((pillar, idx) => {
                                    const Icon = pillar.icon;
                                    return (
                                        <div
                                            key={idx}
                                            className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-6 shadow-[0_4px_16px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_28px_-10px_rgba(15,94,86,0.12)] hover:border-[var(--p-primary-border)] transition-all duration-300 space-y-2 sm:space-y-3"
                                        >
                                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                                <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                                            </div>
                                            <div className="space-y-1 sm:space-y-1.5">
                                                <h3
                                                    style={{ fontFamily: 'var(--font-display)' }}
                                                    className="font-bold text-[14px] sm:text-[16px] text-slate-950 leading-snug"
                                                >
                                                    {pillar.title}
                                                </h3>
                                                <p className="text-[13px] sm:text-[13.5px] text-slate-600 leading-relaxed">
                                                    {pillar.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Bottom 3 Trust Check Pills */}
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3 pt-1">
                                {trustPills.map((label) => (
                                    <span
                                        key={label}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white border border-slate-200/80 px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-[13px] font-semibold text-slate-700 shadow-[0_2px_8px_rgba(15,23,42,0.03)] whitespace-nowrap"
                                    >
                                        <Check className="w-3.5 h-3.5 text-[var(--p-primary)] shrink-0" />
                                        <span>{label}</span>
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Right Column: Tall Rounded Pharmacist Portrait + 3 Floating Cards */}
                        <div className="lg:col-span-5 relative sm:px-4">
                            <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 bg-slate-100 shadow-[0_24px_55px_-22px_rgba(15,23,42,0.2)] aspect-[4/5]">
                                <SmartImage
                                    src={portraitSrc}
                                    alt={featuredPharmacist?.name || 'Registered Pharmacist on Duty'}
                                    wrapperClassName="w-full h-full"
                                    className="w-full h-full object-cover object-top"
                                />
                            </div>

                            {/* Floating Top-Right Pill: Registered Pharmacist on Duty */}
                            <div className="hidden md:flex items-center gap-2.5 absolute top-8 -right-2 lg:-right-4 rounded-2xl bg-white border border-slate-200/80 shadow-[0_14px_32px_-12px_rgba(15,23,42,0.16)] px-4 py-3 z-10">
                                <div className="w-7 h-7 rounded-full bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-900 leading-tight">Registered</p>
                                    <p className="text-xs font-semibold text-slate-700 leading-tight">
                                        Pharmacist on Duty
                                    </p>
                                </div>
                            </div>

                            {/* Floating Bottom-Left Gold-Bordered Card: 15+ Years Experience */}
                            <div className="relative -mt-10 mx-4 md:mx-0 md:mt-0 md:absolute md:bottom-5 md:-left-4 lg:-left-6 z-10 md:w-[205px] rounded-2xl bg-white border border-[#e3c874] shadow-[0_18px_38px_-14px_rgba(15,23,42,0.18)] px-4 py-3.5 sm:px-5 sm:py-4 text-center">
                                <p
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-3xl sm:text-[34px] font-extrabold text-[#e4c15a] leading-none"
                                >
                                    {contents.guarantees_experience_count || '15+'}
                                </p>
                                <p className="text-sm font-bold text-slate-900 mt-1.5">
                                    {contents.guarantees_experience_label || 'Years Experience'}
                                </p>
                                <p className="text-[11px] text-slate-500 leading-snug mt-1">
                                    {contents.guarantees_experience_desc ||
                                        'Dedicated patient care and clinical pharmacy supervision.'}
                                </p>
                            </div>

                            {/* Floating Bottom-Right Rating Card: 4.9 Trusted Care */}
                            <div className="hidden md:flex flex-col items-center justify-center absolute bottom-8 -right-1 lg:-right-3 z-10 rounded-2xl bg-white border border-slate-200/80 shadow-[0_14px_30px_-12px_rgba(15,23,42,0.16)] px-4 py-2.5">
                                <div className="inline-flex items-center gap-1">
                                    <span className="text-sm font-extrabold text-slate-900 tabular-nums">4.9</span>
                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                </div>
                                <span className="text-[11px] font-semibold text-slate-600 mt-0.5">Trusted Care</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
