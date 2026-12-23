import { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Package,
    Pill,
    RefreshCw,
    Search,
    Snowflake,
    Tablets,
} from 'lucide-react';
import { RevealSection } from '@/components/MotionPrimitives';
import { stockBadge } from '@/components/pharmacy-badges';

interface StockSectionProps {
    contents: any;
    featuredMedicines: any[];
    totalMedicinesCount?: number;
    primaryLicense?: any;
}

const FILTER_TABS = ['All Medicines', 'OTC', 'Schedule H', 'Chronic Care', 'Cold-Chain'] as const;
type FilterTab = (typeof FILTER_TABS)[number];

function medicineIcon(dosageForm?: string) {
    const form = (dosageForm || '').toLowerCase();
    if (form.includes('sachet') || form.includes('powder') || form.includes('pack')) return Package;
    if (form.includes('cap')) return Pill;
    return Tablets;
}

function quantityUnitLabel(dosageForm?: string, quantity?: number): string {
    const form = (dosageForm || '').toLowerCase();
    if (form.includes('sachet') || form.includes('pack') || form.includes('powder')) return 'Packs';
    if (form.includes('bottle') || form.includes('syrup') || form.includes('liquid')) return 'Bottles';
    if (form.includes('pen') || form.includes('vial') || form.includes('inj')) return 'Units';
    return quantity === 1 ? 'Strip' : 'Strips';
}

function formatMrp(mrp: any): string {
    const num = Number(mrp);
    if (Number.isNaN(num)) return `₹${mrp}`;
    return `₹${num.toFixed(2)}`;
}

function renderSchedulePill(scheduleType?: string) {
    const raw = (scheduleType || '').trim();
    if (!raw || raw.toLowerCase() === 'otc' || raw.toLowerCase() === 'none') {
        return (
            <span className="inline-flex items-center rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1 text-[11px] font-bold text-[var(--p-primary)] whitespace-nowrap">
                OTC
            </span>
        );
    }

    const label = raw.toLowerCase().includes('schedule') ? raw : `Schedule ${raw}`;
    return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#eef3fc] border border-blue-700/15 px-3 py-1 text-[11px] font-bold text-[#2f5597] whitespace-nowrap">
            <span className="text-[10px] font-extrabold opacity-80">Rx</span>
            <span>{label}</span>
        </span>
    );
}

/**
 * Live Medicine Stock Highlights matching the reference UI:
 * - Eyebrow pill, deep-teal heading, subtitle
 * - Toolbar row: search input + filter pills + dark-teal "View Full Inventory" CTA
 * - Single elevated white table card with top status chips, 7-column table,
 *   and bottom sync footer bar.
 */
export default function StockSection({
    contents,
    featuredMedicines,
    totalMedicinesCount = 0,
    primaryLicense,
}: StockSectionProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<FilterTab>('All Medicines');

    const filteredMedicines = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return featuredMedicines.filter((med) => {
            if (q) {
                const haystack = [med.name, med.brand_name, med.generic_name, med.manufacturer]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(q)) return false;
            }

            if (activeFilter === 'All Medicines') return true;
            const sched = (med.schedule_type || '').toLowerCase();
            const cat = (med.category || med.dosage_form || med.name || '').toLowerCase();
            const storage = (med.storage_condition || med.storage_type || '').toLowerCase();

            if (activeFilter === 'OTC') return !sched || sched === 'otc' || sched === 'none';
            if (activeFilter === 'Schedule H') return sched.includes('h');
            if (activeFilter === 'Cold-Chain') {
                return Boolean(med.is_cold_chain) || storage.includes('cold') || storage.includes('2') || cat.includes('insulin');
            }
            if (activeFilter === 'Chronic Care') {
                return cat.includes('chronic') || cat.includes('cardiac') || cat.includes('diabet') || sched.includes('h');
            }
            return true;
        });
    }, [featuredMedicines, searchQuery, activeFilter]);

    const displayTotal = totalMedicinesCount > 0 ? totalMedicinesCount.toLocaleString('en-IN') : `${featuredMedicines.length}`;

    return (
        <RevealSection>
            <section id="stock-highlights" className="bg-[var(--p-bg)] py-10 sm:py-12">
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8">
                    {/* Eyebrow Pill */}
                    <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 sm:px-3.5 py-1 mb-3 sm:mb-4 max-w-full">
                        <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[var(--p-primary)] shrink-0" />
                        <span className="text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.1em] text-[var(--p-primary-deep)] whitespace-nowrap truncate">
                            <span className="sm:hidden">Live Stock • Real-Time Updates</span>
                            <span className="hidden sm:inline">{contents.home_stock_eyebrow || 'Live Stock Tracker • Real-Time Counter Updates'}</span>
                        </span>
                    </div>

                    {/* Heading + Subtitle */}
                    <div className="mb-6">
                        <h2
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-3xl sm:text-[36px] font-extrabold text-[var(--p-primary-deep)] tracking-tight leading-tight text-balance"
                        >
                            {contents.home_stock_title || 'Live Medicine Stock Highlights'}
                        </h2>
                        <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5">
                            {contents.home_stock_subtitle ||
                                'Real-time counter availability, MRP, and regulatory schedules for frequently requested medicines.'}
                        </p>
                    </div>

                    {/* Toolbar Row: Search + Filter Pills + CTA */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
                            {/* Search Input */}
                            <div className="relative w-full sm:w-[270px] shrink-0">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search medicine, brand, or generic..."
                                    className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-white border border-slate-200/90 text-xs sm:text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)]/40 shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
                                />
                            </div>

                            {/* Filter Pills */}
                            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                                {FILTER_TABS.map((tab) => {
                                    const active = activeFilter === tab;
                                    return (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() => setActiveFilter(tab)}
                                            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                                                active
                                                    ? 'bg-[var(--p-primary)] text-white shadow-xs'
                                                    : 'bg-white border border-slate-200/90 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                                            }`}
                                        >
                                            {tab}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* View Full Inventory CTA */}
                        <Link
                            href="/medicines"
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition shrink-0 shadow-xs"
                        >
                            <span>{contents.home_stock_cta || 'View Full Inventory'}</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {/* Main Elevated White Table Card */}
                    <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.1)] overflow-hidden">
                        {/* Top Info Chips Strip (single-line scroll on mobile) */}
                        <div className="px-4 sm:px-6 py-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap">
                            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200/90 px-3 py-1 text-[11px] font-semibold text-slate-700">
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                <span>{displayTotal} Active Medicines</span>
                            </span>
                            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200/90 px-3 py-1 text-[11px] font-semibold text-slate-700">
                                <RefreshCw className="w-3 h-3 text-slate-500" />
                                <span>Last Synced: Live</span>
                            </span>
                            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200/90 px-3 py-1 text-[11px] font-semibold text-slate-700">
                                <Check className="w-3 h-3 text-[var(--p-primary)]" />
                                <span>100% Genuine Batch Sourced</span>
                            </span>
                            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200/90 px-3 py-1 text-[11px] font-semibold text-slate-700">
                                <Snowflake className="w-3 h-3 text-sky-600" />
                                <span>Cold-Chain Monitored</span>
                            </span>
                        </div>

                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="border-b border-slate-100 text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-500">
                                    <tr>
                                        <th className="px-6 py-3.5">Medicine</th>
                                        <th className="px-4 py-3.5">Brand / Generic</th>
                                        <th className="px-4 py-3.5">Schedule</th>
                                        <th className="px-4 py-3.5">Status</th>
                                        <th className="px-4 py-3.5">Quantity</th>
                                        <th className="px-4 py-3.5 text-right">MRP (INR)</th>
                                        <th className="px-6 py-3.5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredMedicines.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-500">
                                                No medicines match your current filter. Try clearing the search or choosing &ldquo;All Medicines&rdquo;.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredMedicines.map((med: any) => {
                                            const Icon = medicineIcon(med.dosage_form);
                                            const meta = [med.dosage_form, med.pack_size].filter(Boolean).join(' • ');
                                            const brandLine = [med.brand_name, med.generic_name, med.manufacturer]
                                                .filter(Boolean)
                                                .join(' • ');

                                            return (
                                                <tr key={med.id} className="hover:bg-[var(--p-bg)] transition-colors">
                                                    <td className="px-6 py-3.5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                                                <Icon className="w-4 h-4" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-[13.5px] font-bold text-slate-900 leading-tight">
                                                                    {med.name}
                                                                </p>
                                                                {meta && (
                                                                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                                                                        {meta}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs sm:text-[13px] text-slate-600">
                                                        {brandLine || '—'}
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        {renderSchedulePill(med.schedule_type)}
                                                    </td>
                                                    <td className="px-4 py-3.5">{stockBadge(med.availability)}</td>
                                                    <td className="px-4 py-3.5 text-xs sm:text-[13px] font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                                                        {med.quantity} {quantityUnitLabel(med.dosage_form, med.quantity)}
                                                    </td>
                                                    <td className="px-4 py-3.5 text-right text-[13.5px] font-bold text-slate-950 font-mono tabular-nums whitespace-nowrap">
                                                        {formatMrp(med.mrp)}
                                                    </td>
                                                    <td className="px-6 py-3.5 text-right">
                                                        <Link
                                                            href={`/medicines?q=${encodeURIComponent(med.name)}`}
                                                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-[11.5px] font-semibold text-slate-800 hover:border-[var(--p-primary)]/40 hover:text-[var(--p-primary)] transition whitespace-nowrap"
                                                        >
                                                            <span>Check Stock</span>
                                                            <ArrowRight className="w-3 h-3" />
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="md:hidden divide-y divide-slate-100">
                            {filteredMedicines.length === 0 ? (
                                <p className="p-6 text-center text-sm text-slate-500">
                                    No medicines match your current filter.
                                </p>
                            ) : (
                                filteredMedicines.map((med: any) => {
                                    const Icon = medicineIcon(med.dosage_form);
                                    return (
                                    <div key={med.id} className="p-3.5 space-y-2.5">
                                            <div className="flex items-start justify-between gap-2.5">
                                                <div className="flex items-start gap-2.5 min-w-0">
                                                    <div className="w-9 h-9 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                                        <Icon className="w-4 h-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h3 className="font-bold text-[13.5px] text-slate-900 leading-snug">{med.name}</h3>
                                                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                                            {[med.brand_name, med.generic_name].filter(Boolean).join(' • ')}
                                                        </p>
                                                    </div>
                                                </div>
                                                {stockBadge(med.availability)}
                                            </div>
                                            <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/80 border border-slate-100 px-2.5 py-2 text-xs">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    {renderSchedulePill(med.schedule_type)}
                                                    <span className="font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                                                        {med.quantity} {quantityUnitLabel(med.dosage_form, med.quantity)}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <span className="font-mono font-bold text-slate-950">
                                                        {formatMrp(med.mrp)}
                                                    </span>
                                                    <Link
                                                        href={`/medicines?q=${encodeURIComponent(med.name)}`}
                                                        style={{ backgroundColor: 'var(--p-primary)' }}
                                                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white shadow-xs hover:opacity-95 transition whitespace-nowrap"
                                                    >
                                                        <span>Check</span>
                                                        <ArrowRight className="w-3 h-3" />
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Bottom Footer Bar */}
                        <div className="px-4 sm:px-6 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)] shrink-0" />
                                <span>
                                    Live Stock Counter synced with physical pharmacy inventory
                                    {primaryLicense?.license_number ? ` • ${primaryLicense.license_number} verified` : ''}
                                </span>
                            </span>
                            <span className="font-medium tabular-nums">
                                Showing {filteredMedicines.length} of {displayTotal} frequently requested medicines
                            </span>
                        </div>
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
