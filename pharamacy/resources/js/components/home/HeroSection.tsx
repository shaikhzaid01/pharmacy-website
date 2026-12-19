import { Link, router } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileCheck2, Pill, Search, ShieldCheck, ThermometerSnowflake, UserCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';

const POPULAR_TERMS = ['Paracetamol', 'Insulin', 'Blood Pressure', 'Vitamins'];

const CARE_CARDS = [
    { icon: UserCheck, href: '/registered-pharmacists' },
    { icon: Pill, href: '/medicines' },
    { icon: ThermometerSnowflake, href: '/medicines' },
    { icon: FileCheck2, href: '/license-details' },
] as const;

const CATEGORIES = [
    { title: 'Prescription & OTC', desc: 'Genuine tablets, syrups, and daily essential medicines.', q: '' },
    { title: 'Diabetes & Cold-Chain', desc: '2°C–8°C refrigerated insulins and temperature-safe biologics.', q: 'Insulin' },
    { title: 'Heart & Cardio Care', desc: 'Blood pressure, cholesterol, and chronic care formulations.', q: 'Cardio' },
    { title: 'Vitamins & Wellness', desc: 'Daily supplements, immunity boosters, and personal care.', q: 'Vitamin' },
];

interface HeroSectionProps {
    settings?: any;
    contents?: any;
    primaryLicense?: any;
    totalMedicinesCount: number;
    pharmacists: any[];
    heroSearch: string;
    setHeroSearch: (v: string) => void;
    handleHeroSearch: (e: FormEvent) => void;
    isEnabled: (key: string) => boolean;
}

/**
 * Wide, patient-first hero with glassmorphic care highlights,
 * the elevated search command bar, and the 4-column category strip.
 */
export default function HeroSection({
    settings,
    contents,
    primaryLicense,
    totalMedicinesCount,
    pharmacists,
    heroSearch,
    setHeroSearch,
    handleHeroSearch,
    isEnabled,
}: HeroSectionProps) {
    const cardTitles = [
        `${pharmacists.length} On Duty`,
        `${totalMedicinesCount} Medicines`,
        '2°C–8°C Storage',
        'FSDA Licensed',
    ];
    const cardSubs = [
        'Registered Pharmacist',
        'Live Counter Stock',
        'Insulin & Biologics Safe',
        primaryLicense?.license_number || 'Verified Form 20/21',
    ];

    return (
        <section className="bg-white pt-3 pb-3">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
                <div
                    className="relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-md"
                    style={{ background: 'linear-gradient(135deg, var(--p-primary-darker) 0%, var(--p-primary-deep) 55%, color-mix(in srgb, var(--p-primary) 72%, #ffffff) 100%)' }}
                >
                    {settings?.hero_banner_path && (
                        <div className="absolute inset-0 pointer-events-none z-0">
                            <img
                                src={`/storage/${settings.hero_banner_path}`}
                                alt={settings?.pharmacy_name || 'Pharmacy Banner'}
                                fetchPriority="high"
                                loading="eager"
                                className="w-full h-full object-cover object-center"
                            />
                            <div
                                className="absolute inset-0"
                                style={{
                                    background: 'linear-gradient(115deg, color-mix(in srgb, var(--p-primary-darker) 88%, transparent) 0%, color-mix(in srgb, var(--p-primary-deep) 74%, transparent) 55%, color-mix(in srgb, var(--p-primary) 52%, transparent) 100%)',
                                }}
                            />
                        </div>
                    )}

                    <div className="relative z-10 px-4 sm:px-10 lg:px-14 py-6 sm:py-12 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
                        {/* Left Column: Patient-First Copy + Search + Quick Chips */}
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                            className="lg:col-span-7 space-y-4 sm:space-y-6"
                        >
                            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-sm font-medium bg-white/20 text-white border border-white/30 backdrop-blur-xs max-w-full">
                                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-white/85" />
                                <span className="truncate">
                                    {settings?.pharmacy_name} • {contents.hero_badge_prefix || 'FSDA Verified'}
                                </span>
                            </div>

                            <h1
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[26px] sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.1] text-balance text-white drop-shadow-xs"
                            >
                                Trusted Care, Genuine Medicines — Every Single Day.
                                <span className="block text-sm sm:text-lg lg:text-xl font-medium mt-2.5 sm:mt-3 leading-snug text-white/90">
                                    {contents.hero_headline_suffix || 'Verified Drug Licenses, On-Duty Pharmacists & Live Counter Stock'}
                                </span>
                            </h1>

                            {/* Elevated Search Command Bar */}
                            {isEnabled('hero_search') && (
                                <div className="space-y-2.5 sm:space-y-3 max-w-xl">
                                    <form
                                        onSubmit={handleHeroSearch}
                                        className="flex flex-col sm:flex-row gap-2 sm:gap-2.5 p-1.5 sm:p-2 rounded-2xl bg-white border border-white/30 shadow-lg"
                                    >
                                        <div className="relative flex-1">
                                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                            <input
                                                type="search"
                                                value={heroSearch}
                                                onChange={(e) => setHeroSearch(e.target.value)}
                                                placeholder={contents.hero_search_placeholder || 'Search medicine, brand, or generic...'}
                                                className="w-full h-10 sm:h-11 pl-10 pr-3 sm:pr-4 rounded-xl bg-transparent text-[15px] sm:text-base focus:outline-none text-slate-900 placeholder:text-slate-400"
                                            />
                                        </div>
                                        <motion.button
                                            whileTap={{ scale: 0.97 }}
                                            type="submit"
                                            style={{ backgroundColor: 'var(--p-primary)' }}
                                            className="h-10 sm:h-11 px-5 sm:px-6 rounded-xl text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-xs hover:opacity-95 transition shrink-0 theme-focus"
                                        >
                                            <span>{contents.hero_search_button || 'Check Stock'}</span>
                                            <ArrowRight className="w-4 h-4" />
                                        </motion.button>
                                    </form>

                                    {/* Quick-Search Popular Chips */}
                                    <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-white/85 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0">
                                        <span className="font-medium text-white/75 shrink-0">Popular:</span>
                                        {POPULAR_TERMS.map((term) => (
                                            <button
                                                key={term}
                                                type="button"
                                                onClick={() => router.get('/medicines', { q: term })}
                                                className="px-2.5 sm:px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white transition cursor-pointer shrink-0"
                                            >
                                                {term}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1 text-xs sm:text-sm">
                                <Link
                                    href="/medicines"
                                    className="font-semibold h-11 px-3 sm:px-5 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#c9cb6a] hover:bg-[#bcbe5c] text-slate-900 transition shadow-sm whitespace-nowrap"
                                >
                                    <span className="sm:hidden">Browse Stock</span>
                                    <span className="hidden sm:inline">Browse Live Stock</span>
                                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                                </Link>
                                <Link
                                    href="/license-details"
                                    className="font-semibold h-11 px-3 sm:px-5 rounded-xl inline-flex items-center justify-center gap-1.5 border border-white/75 text-white hover:bg-white/15 transition whitespace-nowrap"
                                >
                                    <span className="sm:hidden">License Details</span>
                                    <span className="hidden sm:inline">{contents.hero_cta_primary || 'View License Details'}</span>
                                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                                </Link>
                            </div>
                        </motion.div>

                        {/* Right Column: 4 Sleek Glassmorphic Care & Trust Cards */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                            className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:gap-3.5"
                        >
                            {CARE_CARDS.map((card, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ y: -3, scale: 1.01 }}
                                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                                >
                                    <Link
                                        href={card.href}
                                        className="block h-full rounded-2xl bg-slate-950/25 hover:bg-slate-950/35 backdrop-blur-md border border-white/25 p-3.5 sm:p-5 text-white transition shadow-sm"
                                    >
                                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/20 flex items-center justify-center mb-2.5 sm:mb-3">
                                            <card.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                        </div>
                                        <p className="font-bold text-[15px] sm:text-lg leading-snug">{cardTitles[i]}</p>
                                        <p className="text-[11px] sm:text-xs text-white/90 mt-0.5 break-words">{cardSubs[i]}</p>
                                    </Link>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* 4-Column Care & Medicine Category Strip (2x2 on mobile/tablet, 4-col on desktop) */}
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 mt-3 sm:mt-4">
                <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 shadow-xs grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
                    {CATEGORIES.map((cat, idx) => (
                        <Link
                            key={cat.title}
                            href={cat.q ? `/medicines?q=${encodeURIComponent(cat.q)}` : '/medicines'}
                            className={`group flex items-center justify-between gap-2 sm:gap-4 px-3.5 py-3.5 sm:px-6 sm:py-5 hover:bg-white transition-colors border-slate-200/80 ${
                                idx < 2 ? 'border-b lg:border-b-0' : ''
                            } ${idx % 2 === 0 ? 'border-r' : 'lg:border-r'} ${idx === 3 ? 'lg:border-r-0' : ''}`}
                        >
                            <div className="space-y-0.5 sm:space-y-1 min-w-0">
                                <h3
                                    className="text-[13.5px] sm:text-base font-bold transition-colors leading-tight"
                                    style={{ color: 'var(--p-primary)' }}
                                >
                                    {cat.title}
                                </h3>
                                <p className="text-[11.5px] sm:text-sm text-slate-600 leading-snug line-clamp-2">{cat.desc}</p>
                            </div>
                            <span
                                className="shrink-0 w-5 h-5 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs sm:text-sm transition-transform group-hover:translate-x-1"
                                style={{ color: 'var(--p-primary)' }}
                                aria-hidden="true"
                            >
                                ▸
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
