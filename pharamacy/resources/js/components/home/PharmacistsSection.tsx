import { Link } from '@inertiajs/react';
import { ArrowRight, Award, Clock } from 'lucide-react';
import { BentoCard, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';
import { getInitials } from '@/components/pharmacy-badges';

interface PharmacistsSectionProps {
    contents: any;
    pharmacists: any[];
}

/**
 * Registered pharmacists grid with photo/initials, registration details and
 * specialization / experience / duty-schedule chips.
 */
export default function PharmacistsSection({ contents, pharmacists }: PharmacistsSectionProps) {
    return (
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
    );
}
