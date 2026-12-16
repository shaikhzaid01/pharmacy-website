import { Link } from '@inertiajs/react';
import { Award, Clock, Info, ShieldCheck } from 'lucide-react';
import { BentoCard, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';
import PublicLayout from '@/layouts/PublicLayout';

const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
};

export default function PublicPharmacists({ settings, contents = {}, primaryLicense, pharmacists = [] }: any) {
    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title="Registered Pharmacists">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
                <nav aria-label="Breadcrumb" className="text-sm text-slate-600 mb-3">
                    <Link href="/" className="hover:underline">
                        {contents.nav_home || 'Home'}
                    </Link>{' '}
                    / <span className="text-slate-900 font-medium">{contents.nav_pharmacists || 'Registered Pharmacists'}</span>
                </nav>

                <div className="max-w-2xl mb-10">
                    <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-3xl sm:text-4xl font-bold text-slate-950 text-balance">
                        {contents.pharmacist_section_title || 'Registered Pharmacists'}
                    </h1>
                    <p className="text-base text-slate-600 mt-2 leading-relaxed">{contents.pharmacist_section_subtitle}</p>
                </div>

                {pharmacists.length === 0 ? (
                    <BentoCard hover={false} className="p-10 text-center text-base text-slate-600">
                        {contents.pharmacist_empty_text || 'No registered pharmacist records are currently published.'}
                    </BentoCard>
                ) : (
                    <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                        {pharmacists.map((p: any) => (
                            <StaggerItem key={p.id}>
                                <BentoCard className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 h-full">
                                    {p.photo_path ? (
                                        <img
                                            src={`/storage/${p.photo_path}`}
                                            alt={p.full_name}
                                            className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
                                        />
                                    ) : (
                                        <div
                                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                            className="w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-xl shrink-0"
                                        >
                                            {getInitials(p.full_name)}
                                        </div>
                                    )}
                                    <div className="min-w-0 space-y-2 flex-1">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h2 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-xl text-slate-950">
                                                {p.full_name}
                                            </h2>
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                                                <ShieldCheck className="w-3.5 h-3.5" />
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
                                            <div className="flex flex-wrap items-center gap-2 pt-1.5">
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
                )}

                {contents.pharmacist_council_note && (
                    <div className="mt-10 rounded-2xl border border-slate-200 bg-white/80 px-5 py-4 text-sm text-slate-600 flex items-start gap-3">
                        <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--p-primary)' }} />
                        <p className="leading-relaxed">{contents.pharmacist_council_note}</p>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
