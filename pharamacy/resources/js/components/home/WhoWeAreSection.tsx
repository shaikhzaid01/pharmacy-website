import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import SmartImage from '@/components/SmartImage';
import {
    ArrowRight,
    ArrowUpRight,
    Award,
    CheckCircle2,
    PackageCheck,
    ShieldCheck,
    Sparkles,
    Star,
    Thermometer,
} from 'lucide-react';
import BrandLogoMarquee from '@/components/home/BrandLogoMarquee';

const CHECK_ITEMS_FALLBACK = [
    'who_we_are_check_1',
    'who_we_are_check_2',
    'who_we_are_check_3',
    'who_we_are_check_4',
];

const DEFAULT_CHECK_LABELS = [
    '100% Genuine Medicines',
    'Registered Pharmacists on Duty',
    '2°C–8°C Cold-Chain Storage',
    'Complete Batch Traceability',
];

interface WhoWeAreSectionProps {
    contents: any;
    settings?: any;
    primaryLicense?: any;
    partnerBrands?: any[];
}

/**
 * "Who We Are" editorial section matching the reference UI:
 * rounded pharmacy image with floating cold-chain pill, deep-teal checklist card,
 * and rating badge; right column with eyebrow pill, copy, 2x2 trust cards,
 * dual CTAs; bottom "TRUSTED PARTNER" divider line + seamless logo marquee.
 */
export default function WhoWeAreSection({
    contents,
    settings,
    primaryLicense,
    partnerBrands = [],
}: WhoWeAreSectionProps) {
    const checkItems = CHECK_ITEMS_FALLBACK.map((k, i) => contents[k] || DEFAULT_CHECK_LABELS[i]);

    const licenseSubtitle = primaryLicense?.license_number
        ? `${primaryLicense.license_number} compliant.`
        : 'Govt verified licensed premises.';

    const featureCards = [
        {
            icon: PackageCheck,
            title: '100% Genuine Stock',
            subtitle: 'Directly from authorized manufacturers.',
        },
        {
            icon: ShieldCheck,
            title: 'Registered Pharmacists',
            subtitle: 'Expert counseling & verified dispensing.',
        },
        {
            icon: Thermometer,
            title: 'Cold-Chain Preserved',
            subtitle: 'Strict 2°C–8°C refrigerated storage.',
        },
        {
            icon: Award,
            title: 'FSDA Licensed',
            subtitle: licenseSubtitle,
        },
    ];

    return (
        <section
            className="relative overflow-x-clip py-8 sm:py-12"
            style={{
                background: 'linear-gradient(180deg, #ffffff 0%, var(--p-bg) 100%)',
            }}
        >
            {/* Subtle faint grid accent on right edge */}
            <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute top-0 right-0 w-[38%] h-full opacity-40"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, color-mix(in srgb, var(--p-primary) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--p-primary) 6%, transparent) 1px, transparent 1px)',
                    backgroundSize: '56px 56px',
                    maskImage: 'linear-gradient(to left, black, transparent)',
                    WebkitMaskImage: 'linear-gradient(to left, black, transparent)',
                }}
            />

            <div className="relative max-w-[1380px] mx-auto px-4 sm:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                    {/* Left: Rounded Pharmacy Image + Floating Cold-Chain Pill + Teal Checklist + Rating Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-6 relative pb-0 md:pb-12"
                    >
                        <div className="relative rounded-3xl overflow-hidden shadow-[0_20px_50px_-20px_rgba(15,23,42,0.18)] border border-slate-200/80 bg-slate-100 aspect-[4/3]">
                            <SmartImage
                                src={
                                    contents.who_we_are_image_path
                                        ? `/storage/${contents.who_we_are_image_path}`
                                        : settings?.hero_banner_path
                                          ? `/storage/${settings.hero_banner_path}`
                                          : '/images/pharmacy-placeholder.jpg'
                                }
                                alt={contents.who_we_are_title || 'Our Pharmacy'}
                                wrapperClassName="w-full h-full"
                                className="w-full h-full object-cover"
                            />

                            {/* Floating Top-Right Cold-Chain Pill */}
                            <div className="hidden sm:flex items-center gap-2.5 absolute top-4 right-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/75 px-3.5 py-2.5 shadow-[0_12px_28px_-10px_rgba(15,23,42,0.18)]">
                                <div className="w-8 h-8 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                    <Thermometer className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs font-extrabold text-slate-900 leading-tight">
                                        2°C–8°C Cold-Chain
                                    </p>
                                    <p className="text-[10.5px] text-slate-500 leading-tight mt-0.5">
                                        100% Insulin &amp; Biologics Safe
                                    </p>
                                </div>
                            </div>

                            {/* Floating Bottom-Right Rating Pill */}
                            <div className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-4 right-4 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/75 px-3.5 py-1.5 shadow-[0_10px_24px_-8px_rgba(15,23,42,0.16)]">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                                <span className="text-xs font-extrabold text-slate-900 tabular-nums">4.9</span>
                                <span className="text-[11px] text-slate-500 font-medium">(1,200+ Trusted Reviews)</span>
                            </div>
                        </div>

                        {/* Floating Bottom-Left Deep Teal Checklist Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="relative md:absolute md:bottom-0 md:left-5 mt-4 md:mt-0 rounded-2xl p-4 sm:p-6 text-white shadow-[0_18px_40px_-14px_rgba(14,79,71,0.55)] border border-white/10 w-full md:w-[272px]"
                        >
                            <ul className="space-y-3 text-[13.5px] font-medium">
                                {checkItems.map((item) => (
                                    <li key={item} className="flex items-center gap-2.5">
                                        <CheckCircle2 className="w-4 h-4 text-white/85 shrink-0" />
                                        <span className="leading-snug">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    </motion.div>

                    {/* Right: Editorial Copy + 2x2 Trust Cards + Dual CTAs */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ duration: 0.36, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-6 space-y-5"
                    >
                        {/* Eyebrow Pill */}
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3.5 py-1">
                            <Sparkles className="w-3.5 h-3.5 text-[var(--p-primary)]" />
                            <span className="text-[11px] uppercase tracking-[0.12em] font-bold text-[var(--p-primary)]">
                                {contents.who_we_are_eyebrow || 'WHO WE ARE'}
                            </span>
                        </div>

                        <h2
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-3xl sm:text-[42px] font-extrabold text-slate-950 tracking-tight leading-[1.12] text-balance"
                        >
                            {contents.who_we_are_title || 'We Are The Most Trusted Pharmacy In This Town'}
                        </h2>

                        <p className="text-[15px] sm:text-[16.5px] text-slate-700 leading-relaxed font-medium">
                            {contents.who_we_are_lead ||
                                'Licensed retail pharmacy committed to authentic medicines, transparent regulatory records, and qualified pharmacist supervision.'}
                        </p>

                        <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                            {contents.who_we_are_body ||
                                'Every prescription and over-the-counter formulation is sourced directly from authorized pharmaceutical distributors, stored under temperature-monitored conditions, and dispensed with complete batch traceability.'}
                        </p>

                        {/* 2x2 Feature Cards Grid */}
                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 pt-1">
                            {featureCards.map((card) => {
                                const Icon = card.icon;
                                return (
                                    <div
                                        key={card.title}
                                        className="rounded-2xl bg-white/95 border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                            <Icon className="w-4.5 h-4.5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-slate-950 leading-snug">{card.title}</p>
                                            <p className="text-xs text-slate-500 leading-snug mt-0.5">{card.subtitle}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Dual CTA Buttons */}
                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3.5 pt-2">
                            <Link
                                href={contents.who_we_are_cta_href || '/license-details'}
                                style={{ backgroundColor: 'var(--p-primary)' }}
                                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-11 px-3 sm:px-5 rounded-xl text-white font-semibold text-[12.5px] sm:text-sm shadow-sm hover:opacity-95 transition whitespace-nowrap"
                            >
                                <span>{contents.who_we_are_cta_text || 'More About Us'}</span>
                                <ArrowRight className="w-4 h-4 shrink-0" />
                            </Link>

                            <Link
                                href="/license-details"
                                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-11 px-3 sm:px-5 rounded-xl bg-white border border-slate-200/90 text-slate-800 font-semibold text-[12.5px] sm:text-sm shadow-xs hover:border-[var(--p-primary)]/35 hover:text-[var(--p-primary)] transition whitespace-nowrap"
                            >
                                <span className="sm:hidden">License Details</span>
                                <span className="hidden sm:inline">View License Details</span>
                                <ArrowUpRight className="w-4 h-4 shrink-0" />
                            </Link>
                        </div>
                    </motion.div>
                </div>

                {/* Trusted Partner Divider Line + Seamless Logo Marquee */}
                <div className="mt-10 sm:mt-14 pt-2">
                    <div className="flex items-center justify-center gap-3 sm:gap-6">
                        <div className="hidden sm:block h-px flex-1 bg-slate-200/90" />
                        <p className="text-[10.5px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-slate-500 text-center leading-snug">
                            {contents.trusted_partners_label || 'Trusted Partner of Leading Healthcare Brands'}
                        </p>
                        <div className="hidden sm:block h-px flex-1 bg-slate-200/90" />
                    </div>

                    <BrandLogoMarquee partnerBrands={partnerBrands} />
                </div>
            </div>
        </section>
    );
}
