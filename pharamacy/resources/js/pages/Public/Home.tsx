import { Link, router } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    ArrowUpRight,
    Award,
    CheckCircle2,
    Clock,
    FileBadge,
    FileCheck2,
    HelpCircle,
    Mail,
    MapPin,
    Phone,
    Pill,
    QrCode,
    Search,
    ShieldCheck,
    ThermometerSnowflake,
    UserCheck,
    Users,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import FaqAccordion, { FaqItem } from '@/components/FaqAccordion';
import { BentoCard, RevealSection, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';
import PublicLayout from '@/layouts/PublicLayout';

const fmtDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
};

const scheduleBadge = (schedule?: string) => {
    if (!schedule) return null;
    const normalized = schedule.trim().toUpperCase();
    if (normalized === 'OTC') {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                {schedule}
            </span>
        );
    }
    if (normalized.includes('X')) {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 whitespace-nowrap">
                {schedule}
            </span>
        );
    }
    if (normalized.includes('H1')) {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                {schedule}
            </span>
        );
    }
    return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200 whitespace-nowrap">
            {schedule}
        </span>
    );
};

export default function PublicHome({
    settings,
    contents = {},
    primaryLicense,
    totalLicensesCount = 0,
    pharmacists = [],
    featuredMedicines = [],
    totalMedicinesCount = 0,
    qrSvg,
}: any) {
    const [heroSearch, setHeroSearch] = useState('');

    const isEnabled = (key: string) => settings?.section_toggles?.[key] !== false;

    const handleHeroSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get('/medicines', { q: heroSearch });
    };

    const getValidityBadge = (expiryDate: string) => {
        const diffDays = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        if (diffDays > 30) {
            return {
                label: `Valid until ${fmtDate(expiryDate)}`,
                cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
                lightCls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
            };
        }
        if (diffDays > 0) {
            return {
                label: `Expiring Soon (${fmtDate(expiryDate)})`,
                cls: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
                lightCls: 'bg-amber-50 text-amber-800 border-amber-200',
            };
        }
        return {
            label: `Expired on ${fmtDate(expiryDate)}`,
            cls: 'bg-red-500/15 text-red-300 border-red-400/30',
            lightCls: 'bg-red-50 text-red-800 border-red-200',
        };
    };

    const stockBadge = (status: string) => {
        if (status === 'in_stock') {
            return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">In Stock</span>;
        }
        if (status === 'low_stock') {
            return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">Low Stock</span>;
        }
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-200 whitespace-nowrap">Out of Stock</span>;
    };

    const badge = primaryLicense ? getValidityBadge(primaryLicense.expiry_date) : null;
    const showTrustDock = isEnabled('trust_dock');

    const guaranteePillars = [
        {
            icon: ShieldCheck,
            title: contents.guarantee_1_title || '100% Authentic Sourced Stock',
            desc: contents.guarantee_1_desc || 'Procured exclusively from authorized pharmaceutical distributors with verifiable batch records.',
        },
        {
            icon: ThermometerSnowflake,
            title: contents.guarantee_2_title || 'Cold-Chain Monitored Storage',
            desc: contents.guarantee_2_desc || 'Temperature-controlled refrigeration for insulin, vaccines, and heat-sensitive biologics.',
        },
        {
            icon: UserCheck,
            title: contents.guarantee_3_title || 'Registered Pharmacist Supervision',
            desc: contents.guarantee_3_desc || 'Every prescription is reviewed and dispensed under a state-registered pharmacist on duty.',
        },
        {
            icon: FileCheck2,
            title: contents.guarantee_4_title || 'FSDA & Schedule Compliance',
            desc: contents.guarantee_4_desc || 'Strict adherence to Drugs & Cosmetics Rules for Schedule H, H1, and X medications.',
        },
    ];

    const verificationSteps = [
        {
            step: '01',
            title: contents.step_1_title || 'Check Live Availability',
            desc: contents.step_1_desc || 'Search our real-time inventory catalog by brand or generic molecule before visiting.',
        },
        {
            step: '02',
            title: contents.step_2_title || 'Pharmacist Verification',
            desc: contents.step_2_desc || 'Present a valid prescription at the counter for Schedule H/H1/X clinical review.',
        },
        {
            step: '03',
            title: contents.step_3_title || 'Dispense with GST Invoice',
            desc: contents.step_3_desc || 'Collect batch-verified medicines with dosage counseling and itemized tax invoice.',
        },
    ];

    const faqItems: FaqItem[] = [1, 2, 3, 4]
        .map((n) => ({
            id: `faq-${n}`,
            question: contents[`faq_${n}_q`] || '',
            answer: contents[`faq_${n}_a`] || '',
        }))
        .filter((item) => item.question && item.answer);

    const fallbackFaqs: FaqItem[] =
        faqItems.length > 0
            ? faqItems
            : [
                  {
                      id: 'faq-1',
                      question: 'Do I need a valid prescription for Schedule H or H1 medicines?',
                      answer: 'Yes. Under the Drugs & Cosmetics Rules, Schedule H, H1, and X medicines are dispensed only against a valid, dated prescription from a registered medical practitioner.',
                  },
                  {
                      id: 'faq-2',
                      question: 'How can I verify the authenticity of this pharmacy’s drug license?',
                      answer: 'You can inspect our active Form 20/21 license numbers, validity dates, and issuing authority on the License Details page or scan the verification QR code.',
                  },
                  {
                      id: 'faq-3',
                      question: 'Is the medicine stock status on this portal updated in real time?',
                      answer: 'Yes. Our counter inventory is synchronized regularly with store stock levels and MRP so patients can confirm availability prior to visiting.',
                  },
                  {
                      id: 'faq-4',
                      question: 'Can I reserve a medicine before coming to the counter?',
                      answer: 'Yes. Use the Check / Reserve option on the Medicines page or submit an inquiry on our Contact page for the duty pharmacist to confirm.',
                  },
              ];

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense}>
            {/* Editorial-Clinical Hero with Architectural Grid & Dark Credential Card */}
            <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.35]"
                    style={{
                        backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                        backgroundSize: '24px 24px',
                    }}
                />
                <div
                    className="pointer-events-none absolute -top-32 right-0 w-[600px] h-[600px] rounded-full opacity-15 blur-3xl"
                    style={{ background: 'radial-gradient(circle, var(--p-primary), transparent 70%)' }}
                />

                <div className="relative max-w-[1380px] mx-auto px-5 sm:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className={`${showTrustDock ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl'} space-y-6`}
                    >
                        <div
                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold border border-current/15"
                        >
                            <ShieldCheck className="w-4 h-4 shrink-0" />
                            <span>
                                {contents.hero_badge_prefix || 'FSDA Verified Pharmacy'} • {settings?.district_state}
                            </span>
                        </div>

                        <h1
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-slate-950 text-balance"
                        >
                            {settings?.pharmacy_name}
                            <span className="block text-xl sm:text-2xl lg:text-[1.65rem] font-semibold text-slate-600 mt-3 leading-snug">
                                {contents.hero_headline_suffix || 'License & Registered Pharmacist Information'}
                            </span>
                        </h1>

                        <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-[60ch] text-pretty">
                            {contents.hero_lead}
                        </p>

                        {/* Elevated Search Command Bar */}
                        {isEnabled('hero_search') && (
                            <form
                                onSubmit={handleHeroSearch}
                                className="flex flex-col sm:flex-row gap-2.5 max-w-xl p-2 rounded-2xl bg-white border border-slate-200/90 shadow-md"
                            >
                                <div className="relative flex-1">
                                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="search"
                                        value={heroSearch}
                                        onChange={(e) => setHeroSearch(e.target.value)}
                                        placeholder={contents.hero_search_placeholder || 'Search medicine, brand, or generic...'}
                                        className="w-full h-11 pl-10 pr-4 rounded-xl bg-transparent text-base focus:outline-none text-slate-900 placeholder:text-slate-400"
                                    />
                                </div>
                                <motion.button
                                    whileTap={{ scale: 0.97 }}
                                    type="submit"
                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                    className="h-11 px-6 rounded-xl text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-xs hover:opacity-95 transition shrink-0 theme-focus"
                                >
                                    <span>{contents.hero_search_button || 'Check Stock'}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </motion.button>
                            </form>
                        )}

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm">
                            <Link
                                href="/license-details"
                                className="font-semibold hover:underline inline-flex items-center gap-1 min-h-[44px]"
                                style={{ color: 'var(--p-primary)' }}
                            >
                                <span>{contents.hero_cta_primary || 'View License Details'}</span>
                                <ArrowUpRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/registered-pharmacists"
                                className="font-semibold hover:underline text-slate-800 inline-flex items-center gap-1 min-h-[44px]"
                            >
                                <span>{contents.hero_cta_secondary || 'View Pharmacist Details'}</span>
                                <ArrowUpRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </motion.div>

                    {/* Right Column: Signature Dark Digital Credential Card */}
                    {showTrustDock && (
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                            className="lg:col-span-5"
                        >
                            <div
                                style={{ backgroundColor: 'var(--p-secondary)' }}
                                className="relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-white/10"
                            >
                                <div
                                    className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full opacity-25 blur-2xl"
                                    style={{ backgroundColor: 'var(--p-accent)' }}
                                />

                                <div className="relative space-y-6">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                            {contents.trust_dock_license_label || 'Primary Drug License'}
                                        </span>
                                        {contents.trust_dock_compliance_code && (
                                            <span className="text-xs font-mono text-slate-300 bg-white/10 px-2.5 py-1 rounded-lg border border-white/10">
                                                {contents.trust_dock_compliance_code}
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <p className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-white break-all">
                                            {primaryLicense?.license_number || '—'}
                                        </p>
                                        <p className="text-sm text-slate-300 mt-1">
                                            {primaryLicense?.title} ({primaryLicense?.license_type})
                                        </p>
                                    </div>

                                    {badge && (
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className={`inline-block text-xs sm:text-sm font-semibold px-3 py-1 rounded-full border whitespace-nowrap ${badge.cls}`}>
                                                {badge.label}
                                            </span>
                                            <Link
                                                href="/license-details"
                                                style={{ color: 'var(--p-accent)' }}
                                                className="text-sm font-semibold hover:underline inline-flex items-center gap-1"
                                            >
                                                <span>{contents.trust_dock_verify_cta || 'Verify'}</span>
                                                <ArrowUpRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                                        <Link
                                            href="/registered-pharmacists"
                                            className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-4 transition"
                                        >
                                            <div className="flex items-center gap-2 text-slate-300 text-xs font-medium mb-1">
                                                <Users className="w-4 h-4" style={{ color: 'var(--p-accent)' }} />
                                                <span>{contents.trust_dock_pharmacists_label || 'Pharmacists on Duty'}</span>
                                            </div>
                                            <p className="text-2xl font-extrabold text-white tabular-nums">{pharmacists.length}</p>
                                        </Link>

                                        <Link
                                            href="/medicines"
                                            className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-4 transition"
                                        >
                                            <div className="flex items-center gap-2 text-slate-300 text-xs font-medium mb-1">
                                                <Pill className="w-4 h-4" style={{ color: 'var(--p-accent)' }} />
                                                <span>{contents.trust_dock_stock_label || 'Live Stock'}</span>
                                            </div>
                                            <p className="text-2xl font-extrabold text-white tabular-nums">
                                                {totalMedicinesCount}
                                                <span className="ml-1.5 text-xs font-semibold" style={{ color: 'var(--p-accent)' }}>
                                                    →
                                                </span>
                                            </p>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Architectural Trust & Metrics Strip */}
                {showTrustDock && (
                    <div className="relative border-t border-slate-200/80 bg-slate-50/80">
                        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80">
                            <div className="py-5 pr-4">
                                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    {contents.metric_licenses_label || 'Active Licenses'}
                                </p>
                                <p className="text-xl font-bold text-slate-950 mt-0.5 tabular-nums">{totalLicensesCount} Verified</p>
                            </div>
                            <div className="py-5 sm:px-6">
                                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    {contents.metric_pharmacists_label || 'Appointed Pharmacists'}
                                </p>
                                <p className="text-xl font-bold text-slate-950 mt-0.5 tabular-nums">{pharmacists.length} On Duty</p>
                            </div>
                            <div className="py-5 sm:px-6">
                                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    {contents.metric_inventory_label || 'Inventory Catalog'}
                                </p>
                                <p className="text-xl font-bold text-slate-950 mt-0.5 tabular-nums">{totalMedicinesCount} Medicines</p>
                            </div>
                            <div className="py-5 sm:pl-6">
                                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    {contents.metric_updated_label || 'Portal Updated'}
                                </p>
                                <p className="text-xl font-bold text-slate-950 mt-0.5 tabular-nums flex items-center gap-1.5">
                                    <Clock className="w-4 h-4" style={{ color: 'var(--p-primary)' }} />
                                    {fmtDate(settings?.info_last_updated_at)}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* Primary License Dossier (Asymmetric 12-Col Split + Verification QR) */}
            {isEnabled('home_license') && primaryLicense && (
                <RevealSection>
                    <section id="license" className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            <div className="lg:col-span-4 space-y-4">
                                <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--p-primary)' }}>
                                    {contents.license_section_eyebrow || 'Regulatory Transparency'}
                                </p>
                                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                                    {contents.license_section_title || 'Pharmacy License Details'}
                                </h2>
                                <p className="text-base text-slate-600 leading-relaxed">{contents.license_section_subtitle}</p>
                                <Link
                                    href="/license-details"
                                    style={{ color: 'var(--p-primary)' }}
                                    className="inline-flex items-center gap-1.5 text-base font-semibold hover:underline pt-1 min-h-[44px]"
                                >
                                    <span>{totalLicensesCount > 1 ? `View all ${totalLicensesCount} licenses` : 'View license details'}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>

                            <div className="lg:col-span-8 space-y-5">
                                <div style={{ backgroundColor: 'var(--p-surface)' }} className="rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
                                    <div
                                        style={{ backgroundColor: 'var(--p-primary-soft)' }}
                                        className="px-6 sm:px-8 py-4 border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <FileBadge className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                                            <span className="font-semibold text-slate-950">
                                                {primaryLicense.title} ({primaryLicense.license_type})
                                            </span>
                                        </div>
                                        {badge && (
                                            <span className={`text-xs sm:text-sm font-semibold px-3 py-1 rounded-full border ${badge.lightCls}`}>
                                                {badge.label}
                                            </span>
                                        )}
                                    </div>
                                    <dl className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-base">
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-slate-500 font-semibold">License Number</dt>
                                            <dd className="font-mono font-bold text-slate-950 mt-1.5">{primaryLicense.license_number}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-slate-500 font-semibold">License Holder</dt>
                                            <dd className="font-semibold text-slate-900 mt-1.5">{primaryLicense.holder_name}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Valid Until</dt>
                                            <dd className="font-semibold text-slate-900 mt-1.5 tabular-nums">{fmtDate(primaryLicense.expiry_date)}</dd>
                                        </div>
                                        <div className="sm:col-span-3 pt-4 border-t border-slate-100">
                                            <dt className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Issuing Authority</dt>
                                            <dd className="font-medium text-slate-800 mt-1">{primaryLicense.issuing_authority}</dd>
                                        </div>
                                    </dl>
                                </div>

                                {qrSvg && (
                                    <BentoCard hover={false} className="p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
                                        <div
                                            className="w-24 h-24 shrink-0 rounded-2xl bg-white border border-slate-200 p-2 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                                            dangerouslySetInnerHTML={{ __html: qrSvg }}
                                        />
                                        <div className="space-y-1 text-center sm:text-left">
                                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--p-primary)' }}>
                                                <QrCode className="w-3.5 h-3.5" />
                                                <span>{contents.license_qr_badge || 'Digital Verification'}</span>
                                            </div>
                                            <h3 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-lg text-slate-950">
                                                {contents.license_qr_title || 'Scan to Verify Store Credentials'}
                                            </h3>
                                            <p className="text-sm text-slate-600 leading-relaxed">
                                                {contents.license_qr_subtitle || 'Scan this QR code with any smartphone camera to open our live regulatory compliance dossier.'}
                                            </p>
                                        </div>
                                    </BentoCard>
                                )}
                            </div>
                        </div>
                    </section>
                </RevealSection>
            )}

            {/* Clinical Quality & Safety Pillars */}
            {isEnabled('home_guarantees') && (
                <RevealSection>
                    <section id="guarantees" className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
                        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                            <div className="max-w-2xl mb-10">
                                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                                    {contents.guarantees_title || 'Clinical Quality & Safety Pillars'}
                                </h2>
                                <p className="text-base text-slate-600 mt-1.5 text-pretty">
                                    {contents.guarantees_subtitle || 'Every medicine dispensed follows strict storage, sourcing, and regulatory protocols.'}
                                </p>
                            </div>

                            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                                {guaranteePillars.map((pillar, idx) => {
                                    const Icon = pillar.icon;
                                    return (
                                        <StaggerItem key={idx}>
                                            <BentoCard className="p-6 h-full flex flex-col gap-4">
                                                <div
                                                    style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                                                >
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <h3 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-lg text-slate-950 text-pretty">
                                                        {pillar.title}
                                                    </h3>
                                                    <p className="text-sm text-slate-600 leading-relaxed text-pretty">{pillar.desc}</p>
                                                </div>
                                            </BentoCard>
                                        </StaggerItem>
                                    );
                                })}
                            </StaggerGrid>
                        </div>
                    </section>
                </RevealSection>
            )}

            {/* How Counter Verification & Pickup Works */}
            {isEnabled('home_how_it_works') && (
                <RevealSection>
                    <section id="how-it-works" className="border-t border-slate-200/80 py-16 sm:py-20">
                        <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                            <div className="max-w-2xl mb-10">
                                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                                    {contents.steps_title || 'How Counter Verification & Pickup Works'}
                                </h2>
                                <p className="text-base text-slate-600 mt-1.5 text-pretty">
                                    {contents.steps_subtitle || 'A transparent three-step process for safe, compliant dispensing.'}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                                {verificationSteps.map((s) => (
                                    <BentoCard key={s.step} hover={false} className="p-6 sm:p-7 space-y-3 relative">
                                        <span
                                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                            className="inline-flex items-center justify-center font-mono text-sm font-bold px-3 py-1 rounded-xl border border-current/15"
                                        >
                                            {s.step}
                                        </span>
                                        <h3 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-xl text-slate-950">
                                            {s.title}
                                        </h3>
                                        <p className="text-[15px] text-slate-600 leading-relaxed">{s.desc}</p>
                                    </BentoCard>
                                ))}
                            </div>
                        </div>
                    </section>
                </RevealSection>
            )}

            {/* Registered Pharmacists */}
            {isEnabled('home_pharmacists') && (
                <section id="pharmacists" className="bg-slate-100/80 border-y border-slate-200/80 py-16 sm:py-20">
                    <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
                            <div>
                                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                                    {contents.pharmacist_section_title || 'Registered Pharmacists'}
                                </h2>
                                <p className="text-base text-slate-600 mt-1.5">{contents.pharmacist_section_subtitle}</p>
                            </div>
                            <Link
                                href="/registered-pharmacists"
                                style={{ color: 'var(--p-primary)' }}
                                className="text-base font-semibold hover:underline inline-flex items-center gap-1 min-h-[44px]"
                            >
                                <span>{contents.pharmacist_view_all_cta || 'View all pharmacists'}</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                            {pharmacists.map((p: any) => (
                                <StaggerItem key={p.id}>
                                    <BentoCard className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 h-full">
                                        {p.photo_path ? (
                                            <img
                                                src={`/storage/${p.photo_path}`}
                                                alt={p.full_name}
                                                className="w-22 h-22 rounded-2xl object-cover border border-slate-200 shrink-0"
                                            />
                                        ) : (
                                            <div
                                                style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                                className="w-22 h-22 rounded-2xl flex items-center justify-center font-bold text-2xl shrink-0 border border-current/15"
                                            >
                                                {getInitials(p.full_name)}
                                            </div>
                                        )}
                                        <div className="min-w-0 space-y-2 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-xl text-slate-950">
                                                    {p.full_name}
                                                </h3>
                                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                                                    {contents.pharmacist_status_badge || 'Currently Appointed'}
                                                </span>
                                            </div>
                                            <p className="text-[15px] text-slate-700 flex flex-wrap items-center gap-1.5">
                                                <Award className="w-4 h-4 shrink-0" style={{ color: 'var(--p-primary)' }} />
                                                <span className="font-medium">{p.qualification}</span>
                                                <span>•</span>
                                                <span className="font-mono font-semibold text-slate-900">{p.registration_number}</span>
                                            </p>
                                            <p className="text-sm text-slate-600">{p.registration_authority}</p>
                                            {(p.specialization || p.experience_years || p.duty_schedule) && (
                                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                                    {p.specialization && (
                                                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                                                            {p.specialization}
                                                        </span>
                                                    )}
                                                    {p.experience_years && (
                                                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200 tabular-nums">
                                                            {p.experience_years}+ yrs exp
                                                        </span>
                                                    )}
                                                    {p.duty_schedule && (
                                                        <span
                                                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                                            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                                                        >
                                                            <Clock className="w-3 h-3" />
                                                            {p.duty_schedule}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </BentoCard>
                                </StaggerItem>
                            ))}
                        </StaggerGrid>
                    </div>
                </section>
            )}

            {/* Live Stock Highlights — Clean Table on Desktop + Cards on Mobile */}
            {isEnabled('home_stock') && featuredMedicines.length > 0 && (
                <RevealSection>
                    <section id="stock-highlights" className="max-w-[1380px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
                            <div>
                                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                                    {contents.home_stock_title || 'Live Medicine Stock Highlights'}
                                </h2>
                                <p className="text-base text-slate-600 mt-1.5">
                                    {contents.home_stock_subtitle || 'Real-time counter availability and MRP for frequently requested medicines.'}
                                </p>
                            </div>
                            <Link
                                href="/medicines"
                                style={{ backgroundColor: 'var(--p-primary)' }}
                                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-white text-sm font-semibold hover:opacity-95 transition shrink-0"
                            >
                                <span>{contents.home_stock_cta || 'View Full Inventory'}</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* Desktop Table */}
                        <div style={{ backgroundColor: 'var(--p-surface)' }} className="hidden md:block rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
                            <table className="w-full text-left text-[15px]">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider font-semibold">
                                    <tr>
                                        <th className="px-6 py-4">Medicine</th>
                                        <th className="px-6 py-4">Brand / Generic</th>
                                        <th className="px-6 py-4">Schedule</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Qty</th>
                                        <th className="px-6 py-4 text-right">MRP</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {featuredMedicines.map((med: any) => (
                                        <tr key={med.id} className="hover:bg-slate-50/70 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-semibold text-slate-950">{med.name}</p>
                                                {(med.dosage_form || med.pack_size) && (
                                                    <p className="text-xs text-slate-500 mt-0.5">
                                                        {[med.dosage_form, med.pack_size].filter(Boolean).join(' • ')}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {[med.brand_name, med.generic_name, med.manufacturer].filter(Boolean).join(' • ')}
                                            </td>
                                            <td className="px-6 py-4">{scheduleBadge(med.schedule_type) || <span className="text-xs text-slate-400">—</span>}</td>
                                            <td className="px-6 py-4">{stockBadge(med.availability)}</td>
                                            <td className="px-6 py-4 text-right tabular-nums font-medium text-slate-800">{med.quantity}</td>
                                            <td className="px-6 py-4 text-right tabular-nums font-mono font-bold text-slate-950">₹{med.mrp}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="md:hidden grid grid-cols-1 gap-3.5">
                            {featuredMedicines.map((med: any) => (
                                <BentoCard key={med.id} hover={false} className="p-5 space-y-2.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-base text-slate-950">{med.name}</h3>
                                                {scheduleBadge(med.schedule_type)}
                                            </div>
                                            <p className="text-sm text-slate-600 truncate mt-0.5">
                                                {[med.brand_name, med.generic_name].filter(Boolean).join(' • ')}
                                            </p>
                                            {(med.dosage_form || med.pack_size) && (
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    {[med.dosage_form, med.pack_size].filter(Boolean).join(' • ')}
                                                </p>
                                            )}
                                        </div>
                                        {stockBadge(med.availability)}
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm tabular-nums">
                                        <span className="text-slate-600">
                                            Qty: <strong className="text-slate-900">{med.quantity}</strong>
                                        </span>
                                        <span className="font-mono font-bold text-slate-950">₹{med.mrp}</span>
                                    </div>
                                </BentoCard>
                            ))}
                        </div>
                    </section>
                </RevealSection>
            )}

            {/* Patient & Regulatory FAQ Accordion */}
            {isEnabled('home_faq') && (
                <RevealSection>
                    <section id="faq" className="max-w-[1380px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            <div className="lg:col-span-4 space-y-3">
                                <div
                                    style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                                >
                                    <HelpCircle className="w-3.5 h-3.5" />
                                    <span>{contents.faq_eyebrow || 'Patient & Regulatory FAQ'}</span>
                                </div>
                                <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                                    {contents.faq_title || 'Frequently Asked Questions'}
                                </h2>
                                <p className="text-base text-slate-600 leading-relaxed">
                                    {contents.faq_subtitle || 'Quick answers regarding prescription rules, license verification, and stock updates.'}
                                </p>
                            </div>
                            <div className="lg:col-span-8">
                                <FaqAccordion items={fallbackFaqs} />
                            </div>
                        </div>
                    </section>
                </RevealSection>
            )}

            {/* Contact Section */}
            {isEnabled('home_contact') && (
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
            )}
        </PublicLayout>
    );
}
