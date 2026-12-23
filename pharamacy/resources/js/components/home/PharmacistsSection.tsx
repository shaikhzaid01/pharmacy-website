import { Link } from '@inertiajs/react';
import { ArrowRight, Check, Clock, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { RevealSection } from '@/components/MotionPrimitives';
import SmartImage from '@/components/SmartImage';
import { getInitials } from '@/components/pharmacy-badges';

interface PharmacistRecord {
    id: number;
    full_name: string;
    role?: string;
    qualification: string;
    registration_number: string;
    registration_authority: string;
    specialization?: string;
    experience_years?: number;
    duty_schedule?: string;
    photo_path?: string | null;
    status?: string;
}

interface PharmacistsSectionProps {
    contents: any;
    pharmacists: PharmacistRecord[];
}

function splitSpecializationTags(spec?: string): string[] {
    if (!spec) return [];
    return spec
        .split(/\s*(?:&|,|\/|\|)\s*/)
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 2);
}

function shortCouncilLabel(authority?: string): string {
    if (!authority) return 'State Council';
    const lower = authority.toLowerCase();
    if (lower.includes('uttar pradesh')) return 'UPPC';
    if (lower.includes('maharashtra')) return 'MSPC';
    if (lower.includes('delhi')) return 'DPCI';
    if (lower.includes('karnataka')) return 'KSPC';
    return 'State Council';
}

/**
 * Registered Pharmacists section matching the exact 2-column reference UI:
 * - Left: eyebrow pill, bold deep-teal headline, subheading, editorial copy,
 *   2 check pills, dark-teal "View All Pharmacists ->" button, and micro caption.
 * - Right: 3-col grid of clean vertical pharmacist cards (no overlays on photo).
 */
export default function PharmacistsSection({ contents, pharmacists }: PharmacistsSectionProps) {
    const activePharmacists = pharmacists.filter(
        (p) => (p.status || 'currently_appointed') === 'currently_appointed'
    );

    const primaryCouncil = shortCouncilLabel(activePharmacists[0]?.registration_authority);
    const scrollerRef = useRef<HTMLDivElement>(null);
    const [activeSlide, setActiveSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    // Auto-advance carousel on mobile/tablet when multiple pharmacists exist
    useEffect(() => {
        if (activePharmacists.length <= 1 || isPaused) return;
        const interval = window.setInterval(() => {
            const el = scrollerRef.current;
            if (!el || window.innerWidth >= 1024) return;
            const next = (activeSlide + 1) % activePharmacists.length;
            const card = el.children[next] as HTMLElement | undefined;
            if (card) {
                el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' });
                setActiveSlide(next);
            }
        }, 4000);
        return () => window.clearInterval(interval);
    }, [activePharmacists.length, activeSlide, isPaused]);

    const handleCarouselScroll = () => {
        const el = scrollerRef.current;
        if (!el || activePharmacists.length <= 1) return;
        const children = Array.from(el.children) as HTMLElement[];
        let closestIdx = 0;
        let closestDist = Infinity;
        children.forEach((child, idx) => {
            const dist = Math.abs(child.offsetLeft - el.offsetLeft - el.scrollLeft);
            if (dist < closestDist) {
                closestDist = dist;
                closestIdx = idx;
            }
        });
        if (closestIdx !== activeSlide) setActiveSlide(closestIdx);
    };

    const scrollToSlide = (idx: number) => {
        const el = scrollerRef.current;
        const card = el?.children[idx] as HTMLElement | undefined;
        if (el && card) {
            el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' });
            setActiveSlide(idx);
        }
    };

    return (
        <RevealSection>
            <section
                id="pharmacists"
                className="relative overflow-hidden bg-[var(--p-bg)] py-10 sm:py-12"
            >
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                        {/* Left Column: Editorial Intro + Check Pills + CTA */}
                        <div className="lg:col-span-4 space-y-4 sm:space-y-5 flex flex-col items-center text-center lg:items-start lg:text-left">
                            {/* Top Eyebrow Pill */}
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 sm:px-3.5 py-1 sm:py-1.5 max-w-full">
                                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--p-primary)] shrink-0" />
                                <span className="text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.1em] text-[var(--p-primary-deep)] whitespace-nowrap truncate">
                                    <span className="sm:hidden">Meet Our Pharmacists • Verified</span>
                                    <span className="hidden sm:inline">{contents.pharmacist_section_eyebrow || 'Meet Our Pharmacists • Verified Appointments'}</span>
                                </span>
                            </div>

                            {/* Bold Deep-Teal Display Heading */}
                            <h2
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-3xl sm:text-[40px] font-extrabold text-[var(--p-primary-deep)] tracking-tight leading-[1.1] text-balance"
                            >
                                {contents.pharmacist_hero_heading || 'Your Partner in Health and Healing'}
                            </h2>

                            {/* Subheading */}
                            <h3 className="text-base sm:text-[17px] font-bold text-slate-900 leading-snug">
                                {contents.pharmacist_section_title || 'Registered Pharmacists Appointed at Our Pharmacy'}
                            </h3>

                            {/* Body Copy */}
                            <p className="text-sm text-slate-600 leading-relaxed">
                                {contents.pharmacist_section_subtitle ||
                                    `Only pharmacists whose appointment is currently active are verified and listed here. Every dispensing professional is duly registered with the ${primaryCouncil === 'UPPC' ? 'Uttar Pradesh Pharmacy Council (UPPC)' : 'State Pharmacy Council'} under the Pharmacy Act, 1948, ensuring safe, qualified, and trustworthy medical supervision.`}
                            </p>

                            {/* Check Pills */}
                            <div className="flex flex-wrap justify-center lg:justify-start lg:flex-col lg:items-start gap-2 pt-1">
                                <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white border border-slate-200/80 px-3.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(15,23,42,0.03)] whitespace-nowrap">
                                    <Check className="w-3.5 h-3.5 text-[var(--p-primary)] shrink-0" />
                                    <span>{primaryCouncil} State Council Registered</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white border border-slate-200/80 px-3.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(15,23,42,0.03)] whitespace-nowrap">
                                    <Check className="w-3.5 h-3.5 text-[var(--p-primary)] shrink-0" />
                                    <span>100% Active Appointments</span>
                                </span>
                            </div>

                            {/* Dark Teal CTA Button */}
                            <div className="pt-1 sm:pt-2 space-y-2 flex flex-col items-center lg:items-start">
                                <Link
                                    href="/registered-pharmacists"
                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                    className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 sm:py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
                                >
                                    <span>{contents.pharmacist_view_all_cta || 'View All Pharmacists'}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                                <p className="text-[11px] sm:text-[11.5px] text-slate-500 leading-snug max-w-[280px]">
                                    All licenses &amp; qualifications are verified live on official regulatory records.
                                </p>
                            </div>
                        </div>

                        {/* Right Column: Auto-Swipe Carousel on Mobile, 3-Col Grid on Desktop */}
                        <div className="lg:col-span-8 min-w-0">
                            <div
                                ref={scrollerRef}
                                onScroll={handleCarouselScroll}
                                onTouchStart={() => setIsPaused(true)}
                                onTouchEnd={() => setIsPaused(false)}
                                onMouseEnter={() => setIsPaused(true)}
                                onMouseLeave={() => setIsPaused(false)}
                                className={
                                    activePharmacists.length === 1
                                        ? 'flex justify-center lg:grid lg:grid-cols-3 gap-4 lg:gap-5'
                                        : 'flex lg:grid lg:grid-cols-3 gap-4 lg:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 pb-2 lg:pb-0'
                                }
                            >
                                {activePharmacists.map((p, idx) => {
                                    const specTags = splitSpecializationTags(p.specialization);
                                    const council = shortCouncilLabel(p.registration_authority);
                                    const roleLabel =
                                        p.role ||
                                        (idx === 0
                                            ? 'Lead Registered Pharmacist'
                                            : idx === 1
                                              ? 'Senior Clinical Pharmacist'
                                              : 'Pharmacist & Counselor');

                                    return (
                                        <article
                                            key={p.id}
                                            className={`shrink-0 lg:shrink snap-start rounded-2xl bg-white border border-slate-200/80 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.1)] overflow-hidden flex flex-col hover:shadow-[0_14px_34px_-12px_rgba(15,94,86,0.16)] hover:border-[var(--p-primary-border)] transition-all duration-300 ${
                                                activePharmacists.length > 1 ? 'w-[80vw] max-w-[290px] sm:w-[290px] lg:w-auto' : 'w-full max-w-[300px] mx-auto lg:mx-0 lg:max-w-none'
                                            }`}
                                        >
                                            {/* Compact Portrait Image */}
                                            <div className="aspect-[16/11] lg:aspect-[4/4.2] w-full overflow-hidden bg-slate-100">
                                                {p.photo_path ? (
                                                    <SmartImage
                                                        src={`/storage/${p.photo_path}`}
                                                        alt={p.full_name}
                                                        wrapperClassName="w-full h-full"
                                                        className="w-full h-full object-cover object-top"
                                                    />
                                                ) : (
                                                    <div
                                                        style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                                        className="w-full h-full flex items-center justify-center font-extrabold text-3xl lg:text-4xl"
                                                    >
                                                        {getInitials(p.full_name)}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Card Body */}
                                            <div className="p-3.5 sm:p-4 lg:p-5 flex-1 flex flex-col">
                                                <h3
                                                    style={{ fontFamily: 'var(--font-display)' }}
                                                    className="text-base lg:text-[17px] font-extrabold text-slate-950 leading-tight"
                                                >
                                                    {p.full_name}
                                                </h3>
                                                <p className="text-[11.5px] lg:text-xs text-slate-500 mt-0.5">{roleLabel}</p>

                                                {/* Active Status Pill */}
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] text-[var(--p-primary)] px-2.5 py-0.5 text-[10.5px] lg:text-[11px] font-semibold mt-2 w-fit">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                                    <span>{contents.pharmacist_status_badge || 'Currently Appointed'}</span>
                                                </span>

                                                {/* Qualification + Registration Number */}
                                                <p className="text-[11.5px] lg:text-xs font-semibold text-slate-800 mt-2.5 leading-snug">
                                                    <span>{p.qualification}</span>
                                                    <span className="mx-1.5 text-slate-400">•</span>
                                                    <span className="font-mono">{p.registration_number}</span>
                                                </p>
                                                <p className="text-[11px] lg:text-xs text-slate-500 mt-0.5 leading-snug truncate">
                                                    {p.registration_authority}
                                                </p>

                                                {/* Specialization & Experience Chips */}
                                                {(specTags.length > 0 || p.experience_years) && (
                                                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                                                        {specTags.map((tag) => (
                                                            <span
                                                                key={tag}
                                                                className="rounded-full bg-slate-100 border border-slate-200/70 px-2.5 py-1 text-[10px] lg:text-[10.5px] font-semibold text-slate-700 leading-none"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                        {p.experience_years && (
                                                            <span className="rounded-full bg-slate-100 border border-slate-200/70 px-2.5 py-1 text-[10px] lg:text-[10.5px] font-semibold text-slate-700 leading-none tabular-nums">
                                                                {p.experience_years}+ Yrs Exp
                                                            </span>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Divider + Duty Schedule + Verify Link */}
                                                <div className="mt-auto pt-3">
                                                    <div className="border-t border-slate-100 pt-2.5 flex items-center gap-1.5 text-[11px] lg:text-[11.5px] text-slate-600 font-medium">
                                                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span className="truncate">
                                                            {p.duty_schedule || 'Mon–Sat: 9:00 AM – 6:00 PM'}
                                                        </span>
                                                    </div>
                                                    <Link
                                                        href="/registered-pharmacists"
                                                        className="inline-flex items-center gap-1 text-[11px] lg:text-[11.5px] font-bold text-[var(--p-primary)] hover:underline mt-1.5"
                                                    >
                                                        <span>Verify {council} Registration</span>
                                                        <Check className="w-3.5 h-3.5" />
                                                    </Link>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            {/* Mobile Carousel Pagination Dots */}
                            {activePharmacists.length > 1 && (
                                <div className="flex lg:hidden items-center justify-center gap-1.5 mt-3">
                                    {activePharmacists.map((p, idx) => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => scrollToSlide(idx)}
                                            aria-label={`Show pharmacist ${idx + 1}`}
                                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                                activeSlide === idx
                                                    ? 'w-5 bg-[var(--p-primary)]'
                                                    : 'w-1.5 bg-slate-300'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
