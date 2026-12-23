import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Check,
    CheckCircle2,
    Clock,
    Download,
    FileText,
    Landmark,
    Scale,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { getInitials } from '@/components/pharmacy-badges';
import PublicLayout from '@/layouts/PublicLayout';

function shortCouncilLabel(authority?: string): string {
    if (!authority) return 'State Council';
    const lower = authority.toLowerCase();
    if (lower.includes('uttar pradesh')) return 'UPPC';
    if (lower.includes('maharashtra')) return 'MSPC';
    if (lower.includes('delhi')) return 'DPCI';
    if (lower.includes('karnataka')) return 'KSPC';
    return 'State Council';
}

export default function PublicPharmacists({ settings, contents = {}, primaryLicense, pharmacists = [] }: any) {
    const pharmacyName = settings?.pharmacy_name || 'Sample Care Pharmacy';
    const leadPharmacist = pharmacists[0];
    const councilShort = shortCouncilLabel(leadPharmacist?.registration_authority);
    const hoursText = settings?.business_hours || 'Mon–Sat: 8:00 AM – 10:00 PM';

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title="Registered Pharmacists">
            <div className="bg-[var(--p-bg)] min-h-[70vh] print:bg-white">
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-6 sm:py-12 print:py-4">
                    {/* Deep-Theme Hero Banner */}
                    <div
                        className="relative overflow-hidden rounded-2xl sm:rounded-3xl px-4 sm:px-9 py-5 sm:py-8 mb-4 sm:mb-6 shadow-[0_18px_40px_-18px_rgba(15,76,71,0.35)] print:bg-white print:text-slate-950 print:shadow-none print:border print:border-slate-200"
                        style={{
                            background:
                                'linear-gradient(115deg, var(--p-primary-deep) 0%, var(--p-primary) 62%, color-mix(in srgb, var(--p-primary) 75%, var(--p-accent)) 100%)',
                        }}
                    >
                        {/* Subtle molecular hexagon SVG pattern on right */}
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 420 220"
                            fill="none"
                            className="pointer-events-none hidden md:block absolute right-0 top-0 h-full w-[420px] opacity-[0.14] text-white print:hidden"
                        >
                            <g stroke="currentColor" strokeWidth="1.5">
                                <polygon points="260,20 295,40 295,80 260,100 225,80 225,40" />
                                <polygon points="330,20 365,40 365,80 330,100 295,80 295,40" />
                                <polygon points="295,80 330,100 330,140 295,160 260,140 260,100" />
                                <polygon points="365,80 400,100 400,140 365,160 330,140 330,100" />
                                <polygon points="225,80 260,100 260,140 225,160 190,140 190,100" />
                                <polygon points="260,140 295,160 295,200 260,220 225,200 225,160" />
                                <polygon points="330,140 365,160 365,200 330,220 295,200 295,160" />
                                <circle cx="295" cy="80" r="4" fill="currentColor" />
                                <circle cx="330" cy="100" r="4" fill="currentColor" />
                                <circle cx="260" cy="140" r="4" fill="currentColor" />
                                <circle cx="365" cy="160" r="3" fill="currentColor" />
                            </g>
                        </svg>

                        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
                            <div className="max-w-2xl space-y-2 sm:space-y-3">
                                <nav aria-label="Breadcrumb" className="text-[11px] sm:text-xs text-white/75 print:hidden">
                                    <Link href="/" className="hover:text-white transition-colors">
                                        {contents.nav_home || 'Home'}
                                    </Link>
                                    <span className="mx-2 text-white/40">/</span>
                                    <span className="text-white font-semibold">
                                        {contents.nav_pharmacists || 'Registered Pharmacists'}
                                    </span>
                                </nav>

                                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-3 py-1 text-[10px] sm:text-[10.5px] font-semibold text-white/95 backdrop-blur-xs max-w-full">
                                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/85 shrink-0" />
                                    <span className="truncate">{pharmacyName} • FSDA Verified Pharmacy</span>
                                </div>

                                <h1
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[22px] sm:text-[38px] font-extrabold text-white tracking-tight leading-[1.15] text-balance print:text-slate-950"
                                >
                                    {contents.pharmacist_section_title || 'Registered Pharmacists Appointed at Our Pharmacy'}
                                </h1>
                                <p className="text-[12.5px] sm:text-[15px] text-white/80 leading-relaxed print:text-slate-600">
                                    {contents.pharmacist_section_subtitle ||
                                        'Only pharmacists whose appointment is currently active are verified and listed on this page.'}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 print:hidden shrink-0">
                                <Link
                                    href="/license-details"
                                    className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-[#f5cf63] hover:bg-[#eebc3d] text-slate-950 text-[12px] sm:text-sm font-bold shadow-sm transition whitespace-nowrap"
                                >
                                    <span className="sm:hidden">Verify Portal</span>
                                    <span className="hidden sm:inline">Verify on {councilShort} Portal</span>
                                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* 4-Column Summary Stats Strip (2x2 on mobile) */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-6 sm:mb-7">
                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] flex items-center justify-center shrink-0">
                                <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[var(--p-primary)]" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">
                                    {pharmacists.length} Registered {pharmacists.length === 1 ? 'Pharmacist' : 'Pharmacists'}
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Currently Appointed &amp; Active</p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Check className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.5]" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">
                                    {councilShort} State Verified
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">Registered under Pharmacy Act, 1948</p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] flex items-center justify-center shrink-0">
                                <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[var(--p-primary)]" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">Lead Pharmacist On Duty</p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                                    {leadPharmacist?.full_name ? `${leadPharmacist.full_name} • Active Now` : 'Active Duty Desk'}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Clock className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">100% Shift Coverage</p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">{hoursText}</p>
                            </div>
                        </div>
                    </div>

                    {/* Pharmacist Cards Grid */}
                    {pharmacists.length === 0 ? (
                        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-600">
                            {contents.pharmacist_empty_text || 'No registered pharmacist records are currently published.'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {pharmacists.map((p: any, idx: number) => {
                                const council = shortCouncilLabel(p.registration_authority);
                                const rankBadge = idx === 0 ? 'Lead' : idx === 1 ? 'Senior' : 'Advisory';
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
                                        className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.09)] overflow-hidden flex flex-col"
                                    >
                                        {/* Top Council Strip */}
                                        <div className="px-4 py-2.5 bg-[var(--p-primary-soft)] border-b border-[var(--p-primary-border)] flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <Landmark className="w-3.5 h-3.5 text-[var(--p-primary)] shrink-0" />
                                                <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--p-primary-deep)] truncate">
                                                    {p.registration_authority}
                                                </span>
                                            </div>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--p-primary-deep)] whitespace-nowrap shrink-0">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                                <span>
                                                    {idx === 0 ? 'Currently Appointed • On Duty' : contents.pharmacist_status_badge || 'Currently Appointed'}
                                                </span>
                                            </span>
                                        </div>

                                        {/* Card Body */}
                                        <div className="p-5 flex-1 flex flex-col gap-4">
                                            {/* Name + Role + Portrait Thumbnail */}
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <FileText className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                                        <h2
                                                            style={{ fontFamily: 'var(--font-display)' }}
                                                            className="text-lg font-extrabold text-slate-950 truncate"
                                                        >
                                                            {p.full_name}
                                                        </h2>
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <p className="text-xs text-slate-500 truncate">{roleLabel}</p>
                                                        <span className="rounded-full bg-slate-100 border border-slate-200/80 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 shrink-0">
                                                            {rankBadge}
                                                        </span>
                                                    </div>
                                                </div>

                                                {p.photo_path ? (
                                                    <img
                                                        src={`/storage/${p.photo_path}`}
                                                        alt={p.full_name}
                                                        className="w-14 h-14 rounded-xl object-cover object-top border border-slate-200 shrink-0"
                                                    />
                                                ) : (
                                                    <div
                                                        style={{
                                                            backgroundColor: 'var(--p-primary-soft)',
                                                            color: 'var(--p-primary)',
                                                        }}
                                                        className="w-14 h-14 rounded-xl flex items-center justify-center font-extrabold text-base shrink-0 border border-[var(--p-primary-border)]"
                                                    >
                                                        {getInitials(p.full_name)}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Registration & Council */}
                                            <div className="grid grid-cols-2 gap-3 text-xs">
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-400">
                                                        Registration No.
                                                    </p>
                                                    <p className="font-mono font-bold text-slate-900 mt-1 break-all leading-snug">
                                                        {p.registration_number}
                                                        {p.qualification ? ` • ${p.qualification}` : ''}
                                                    </p>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-400">
                                                        Council
                                                    </p>
                                                    <p className="font-medium text-slate-800 mt-1 leading-snug">
                                                        {p.registration_authority}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Specialization */}
                                            {p.specialization && (
                                                <div className="text-xs">
                                                    <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-400">
                                                        Specialization
                                                    </p>
                                                    <p className="font-medium text-slate-800 mt-1 leading-snug">
                                                        {p.specialization}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Experience & Shift Timing */}
                                            <div className="grid grid-cols-2 gap-3 text-xs">
                                                <div>
                                                    <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-400">
                                                        Experience
                                                    </p>
                                                    <p className="font-semibold text-slate-900 mt-1 tabular-nums">
                                                        {p.experience_years ? `${p.experience_years}+ Years Experience` : 'Qualified Practice'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-slate-400">
                                                        Shift Timing
                                                    </p>
                                                    <p className="font-semibold text-slate-900 mt-1 leading-snug">
                                                        {p.duty_schedule || hoursText}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Card Footer Actions */}
                                            <div className="mt-auto pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 print:hidden">
                                                <span className="text-[10.5px] text-slate-500 leading-tight">
                                                    Registered Pharmacist
                                                </span>

                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    {p.certificate_path && (
                                                        <a
                                                            href={`/storage/${p.certificate_path}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1.5 text-[11px] font-semibold text-[var(--p-primary-deep)] hover:opacity-90 transition"
                                                        >
                                                            <FileText className="w-3.5 h-3.5" />
                                                            <span>View Certificate</span>
                                                        </a>
                                                    )}
                                                    <Link
                                                        href="/license-details"
                                                        className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200/90 px-3.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-[var(--p-primary-border)] hover:text-[var(--p-primary)] transition"
                                                    >
                                                        <span>Verify {council}</span>
                                                        <Check className="w-3 h-3 text-[var(--p-primary)]" />
                                                    </Link>
                                                    <a
                                                        href={settings?.phone ? `tel:${settings.phone}` : '/contact'}
                                                        className="inline-flex items-center rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:text-[var(--p-primary)] transition"
                                                    >
                                                        Ext: #{101 + idx}
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {/* Bottom 2-Column Verification & Regulatory Notice Row */}
                    <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                        <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.08)] p-5 sm:p-6 flex items-start gap-4">
                            <div className="w-11 h-11 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs font-semibold text-slate-500">Independent Verification Panel</p>
                                <h2
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="font-extrabold text-lg sm:text-xl text-slate-950 leading-tight"
                                >
                                    Verify Registration Credentials
                                </h2>
                                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                    Patients and regulators may independently verify each appointed pharmacist&apos;s registration number with the State Pharmacy Council register or inspect our licensed compliance summary.
                                </p>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1 text-[11px] font-semibold text-[var(--p-primary-deep)]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                    <span>Verified Active on {councilShort} State Council</span>
                                </span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.08)] p-5 sm:p-6 flex items-start gap-4">
                            <div className="w-11 h-11 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Scale className="w-5 h-5" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs font-semibold text-slate-500">Regulatory Notice</p>
                                <h2
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="font-extrabold text-lg sm:text-xl text-slate-950 leading-tight"
                                >
                                    Pharmacy Act Compliance
                                </h2>
                                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                    {contents.pharmacist_council_note ||
                                        `All appointed pharmacists displayed on this page are duly registered with the ${leadPharmacist?.registration_authority || 'State Pharmacy Council'} under Section 32 of the Pharmacy Act, 1948.`}
                                </p>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1 text-[11px] font-semibold text-[var(--p-primary-deep)]">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--p-primary)]" />
                                    <span>{councilShort} Registered &amp; Compliant</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
