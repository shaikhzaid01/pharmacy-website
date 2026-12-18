import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { BentoCard, RevealSection } from '@/components/MotionPrimitives';
import { scheduleBadge, stockBadge } from '@/components/pharmacy-badges';

interface StockSectionProps {
    contents: any;
    featuredMedicines: any[];
}

/**
 * Live medicine stock highlights — clean table on desktop, cards on mobile.
 */
export default function StockSection({ contents, featuredMedicines }: StockSectionProps) {
    return (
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
    );
}
