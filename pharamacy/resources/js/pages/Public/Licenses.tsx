import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowUpRight,
    Check,
    CheckCircle2,
    Download,
    FileBadge,
    Hourglass,
    Landmark,
    Printer,
    Scale,
    Sparkles,
    X,
} from 'lucide-react';
import { fmtDate, getValidityBadge } from '@/components/pharmacy-badges';
import PublicLayout from '@/layouts/PublicLayout';

function getDaysRemaining(expiryDate?: string | null): number | null {
    if (!expiryDate) return null;
    const expiry = new Date(expiryDate);
    if (Number.isNaN(expiry.getTime())) return null;
    const diff = Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
}

function shortAuthority(authority?: string): string {
    if (!authority) return 'State Drug Authority';
    if (authority.toLowerCase().includes('uttar pradesh')) return 'FSDA, Uttar Pradesh';
    if (authority.toLowerCase().includes('food safety and drug administration')) return 'FSDA State Office';
    return authority;
}

export default function PublicLicenses({ settings, contents = {}, primaryLicense, licenses = [], qrSvg }: any) {
    const [selectedCert, setSelectedCert] = useState<any | null>(null);

    const activePrimary = primaryLicense || licenses[0];
    const pharmacyName = settings?.pharmacy_name || 'Sample Care Pharmacy';
    const shortPremises = [settings?.address_line_1, settings?.district_state]
        .filter(Boolean)
        .join(', ');

    const primaryDaysLeft = getDaysRemaining(activePrimary?.expiry_date);
    const primaryPdfUrl = activePrimary?.document_path ? `/storage/${activePrimary.document_path}` : null;

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title="License Details">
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
                                {/* Breadcrumb inside banner */}
                                <nav aria-label="Breadcrumb" className="text-[11px] sm:text-xs text-white/75 print:hidden">
                                    <Link href="/" className="hover:text-white transition-colors">
                                        {contents.nav_home || 'Home'}
                                    </Link>
                                    <span className="mx-2 text-white/40">/</span>
                                    <span className="text-white font-semibold">
                                        {contents.nav_licenses || 'License Details'}
                                    </span>
                                </nav>

                                {/* Glass Eyebrow Pill */}
                                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-3 py-1 text-[10px] sm:text-[10.5px] font-semibold text-white/95 backdrop-blur-xs max-w-full">
                                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/85 shrink-0" />
                                    <span className="truncate">
                                        {pharmacyName} • {contents.license_section_eyebrow || 'FSDA Verified Pharmacy'}
                                    </span>
                                </div>

                                <h1
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[22px] sm:text-[38px] font-extrabold text-white tracking-tight leading-tight text-balance print:text-slate-950"
                                >
                                    {contents.license_section_title || 'Pharmacy License Details'}
                                </h1>
                                <p className="text-[12.5px] sm:text-[15px] text-white/80 leading-relaxed print:text-slate-600">
                                    {contents.license_section_subtitle ||
                                        'Official drug license information and regulatory certificates for our licensed premises.'}
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 print:hidden shrink-0">
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-4 rounded-xl bg-[#f5cf63] hover:bg-[#eebc3d] text-slate-950 text-[12px] sm:text-sm font-bold shadow-sm transition cursor-pointer whitespace-nowrap"
                                >
                                    <Printer className="w-4 h-4 shrink-0" />
                                    <span className="sm:hidden">Print Cert</span>
                                    <span className="hidden sm:inline">{contents.license_print_btn || 'Print Verification Certificate'}</span>
                                </button>

                                {primaryPdfUrl ? (
                                    <a
                                        href={primaryPdfUrl}
                                        download
                                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-[12px] sm:text-sm font-semibold backdrop-blur-xs transition whitespace-nowrap"
                                    >
                                        <Download className="w-4 h-4 shrink-0" />
                                        <span className="sm:hidden">Download PDF</span>
                                        <span className="hidden sm:inline">Download Official Licenses</span>
                                    </a>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-[12px] sm:text-sm font-semibold backdrop-blur-xs transition cursor-pointer whitespace-nowrap"
                                    >
                                        <Download className="w-4 h-4 shrink-0" />
                                        <span className="sm:hidden">Download PDF</span>
                                        <span className="hidden sm:inline">Download Official Licenses</span>
                                    </button>
                                )}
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
                                    {licenses.length} Active {licenses.length === 1 ? 'License' : 'Licenses'}
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Fully Verified &amp; Active</p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Check className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.5]" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">FSDA Approved</p>
                                <p className="text-[11px] sm:text-xs text-slate-500 font-mono truncate mt-0.5">
                                    {activePrimary?.license_number || 'Verified Record'}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Hourglass className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight tabular-nums">
                                    {primaryDaysLeft !== null && primaryDaysLeft > 0
                                        ? `${primaryDaysLeft.toLocaleString('en-IN')} Days Remaining`
                                        : 'Active Status'}
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 tabular-nums">
                                    {activePrimary?.expiry_date
                                        ? `Valid until ${fmtDate(activePrimary.expiry_date)}`
                                        : 'Current Term'}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Landmark className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">Issuing Authority</p>
                                <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">
                                    {shortAuthority(activePrimary?.issuing_authority)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* License Certificate Cards Grid */}
                    {licenses.length === 0 ? (
                        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-600">
                            {contents.license_empty_text || 'License details are currently being updated.'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {licenses.map((lic: any) => {
                                const validity = getValidityBadge(lic.expiry_date);
                                const daysLeft = getDaysRemaining(lic.expiry_date);
                                const isPrimary = Boolean(lic.is_primary);
                                const docUrl = lic.document_path ? `/storage/${lic.document_path}` : null;

                                return (
                                    <article
                                        key={lic.id}
                                        className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.09)] overflow-hidden flex flex-col"
                                    >
                                        {/* Top Authority Banner Strip */}
                                        <div className="px-5 py-3 bg-[var(--p-primary-soft)] border-b border-[var(--p-primary-border)] flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Landmark className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--p-primary-deep)] truncate">
                                                    {lic.issuing_authority || 'Food Safety & Drug Administration'}
                                                </span>
                                            </div>
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--p-primary-deep)] whitespace-nowrap tabular-nums">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                                <span>
                                                    {validity.label}
                                                    {daysLeft !== null && daysLeft > 0
                                                        ? ` • ${daysLeft.toLocaleString('en-IN')} days remaining`
                                                        : ''}
                                                </span>
                                            </span>
                                        </div>

                                        {/* Certificate Body */}
                                        <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col">
                                            {/* Title Row */}
                                            <div className="flex flex-wrap items-start justify-between gap-2.5">
                                                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                                    <div className="w-9 h-9 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                                        <FileBadge className="w-4 h-4" />
                                                    </div>
                                                    <h2
                                                        style={{ fontFamily: 'var(--font-display)' }}
                                                        className="text-[16.5px] sm:text-[19px] font-extrabold text-slate-950 leading-snug"
                                                    >
                                                        {lic.title} ({lic.license_type})
                                                    </h2>
                                                </div>
                                                <span className="rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[var(--p-primary-deep)] shrink-0">
                                                    {isPrimary ? 'Primary' : 'Specialized'}
                                                </span>
                                            </div>

                                            {/* License No & Holder Row */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                        License Number
                                                    </p>
                                                    <div
                                                        style={{ backgroundColor: 'var(--p-primary)' }}
                                                        className="inline-block mt-1.5 rounded-xl px-3.5 py-1.5 font-mono text-xs sm:text-[13px] font-extrabold text-white tracking-tight break-all shadow-xs"
                                                    >
                                                        {lic.license_number}
                                                    </div>
                                                </div>

                                                <div>
                                                    <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                        Holder Name
                                                    </p>
                                                    <p className="text-[13.5px] font-semibold text-slate-900 mt-1.5 leading-snug">
                                                        {lic.holder_name}
                                                        {pharmacyName ? ` (${pharmacyName})` : ''}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Issuing Authority */}
                                            <div>
                                                <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                    Issuing Authority
                                                </p>
                                                <p className="text-[13.5px] font-medium text-slate-800 mt-1 leading-snug">
                                                    {lic.issuing_authority}
                                                </p>
                                            </div>

                                            {/* Issue Date / Expiry Date / Premises */}
                                            <div className="grid grid-cols-2 sm:grid-cols-12 gap-4 pt-1">
                                                <div className="sm:col-span-3">
                                                    <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                        Issue Date
                                                    </p>
                                                    <p className="text-[13px] font-semibold text-slate-900 mt-1 tabular-nums">
                                                        {fmtDate(lic.issue_date)}
                                                    </p>
                                                </div>
                                                <div className="sm:col-span-3">
                                                    <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                        Expiry Date
                                                    </p>
                                                    <p className="text-[13px] font-semibold text-slate-900 mt-1 tabular-nums">
                                                        {fmtDate(lic.expiry_date)}
                                                    </p>
                                                </div>
                                                <div className="col-span-2 sm:col-span-6">
                                                    <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                        {isPrimary ? 'Premises' : 'Authorized For'}
                                                    </p>
                                                    <p className="text-[13px] font-medium text-slate-800 mt-1 leading-snug">
                                                        {isPrimary
                                                            ? shortPremises || pharmacyName
                                                            : `${lic.license_type} • ${lic.title}`}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Bottom Card Footer */}
                                            <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 print:hidden">
                                                <p className="text-[11px] text-slate-500 leading-snug max-w-[260px]">
                                                    Authorized under State Drug Control Administration
                                                </p>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedCert(lic)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200/90 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[var(--p-primary-border)] hover:text-[var(--p-primary)] transition cursor-pointer"
                                                    >
                                                        <span>View Certificate</span>
                                                        <ArrowUpRight className="w-3.5 h-3.5" />
                                                    </button>

                                                    {docUrl ? (
                                                        <a
                                                            href={docUrl}
                                                            download
                                                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200/90 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[var(--p-primary-border)] hover:text-[var(--p-primary)] transition"
                                                        >
                                                            <span>Download PDF</span>
                                                            <Download className="w-3.5 h-3.5" />
                                                        </a>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => window.print()}
                                                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200/90 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[var(--p-primary-border)] hover:text-[var(--p-primary)] transition cursor-pointer"
                                                        >
                                                            <span>Download PDF</span>
                                                            <Download className="w-3.5 h-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {/* Bottom Verification QR Panel + Regulatory Compliance Notice */}
                    <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                        {qrSvg && (
                            <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.08)] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
                                <div className="flex flex-col items-center shrink-0">
                                    <div className="relative p-2 bg-white rounded-xl">
                                        <span className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-[var(--p-primary)] rounded-tl-md" />
                                        <span className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-[var(--p-primary)] rounded-tr-md" />
                                        <span className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-[var(--p-primary)] rounded-bl-md" />
                                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-[var(--p-primary)] rounded-br-md" />
                                        <div
                                            className="w-24 h-24 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                                            dangerouslySetInnerHTML={{ __html: qrSvg }}
                                        />
                                    </div>
                                    <span className="text-[9px] font-bold uppercase tracking-[0.06em] text-slate-500 mt-1">
                                        Scan to Verify Live
                                    </span>
                                </div>

                                <div className="space-y-1.5 text-center sm:text-left">
                                    <p className="text-xs font-semibold text-slate-500">
                                        {contents.license_qr_badge || 'Digital Verification Panel'}
                                    </p>
                                    <h2
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="font-extrabold text-lg sm:text-xl text-slate-950 leading-tight"
                                    >
                                        {contents.license_qr_title || 'Scan to Verify Official License'}
                                    </h2>
                                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                        {contents.license_qr_subtitle ||
                                            `Scan this secure QR code with any smartphone camera to open the official verification page for ${activePrimary?.license_number || 'our pharmacy licenses'}.`}
                                    </p>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1 text-[11px] font-semibold text-[var(--p-primary-deep)] mt-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                        <span>Verified Live on Official Registry</span>
                                    </span>
                                </div>
                            </div>
                        )}

                        <div
                            className={`${qrSvg ? '' : 'lg:col-span-2'} rounded-2xl bg-white border border-slate-200/85 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.08)] p-5 sm:p-6 flex items-start gap-4`}
                        >
                            <div className="w-11 h-11 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Scale className="w-5 h-5" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs font-semibold text-slate-500">
                                    {contents.license_fsda_title || 'Regulatory Notice'}
                                </p>
                                <h2
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="font-extrabold text-lg sm:text-xl text-slate-950 leading-tight"
                                >
                                    Regulatory Compliance Notice
                                </h2>
                                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                    {contents.license_fsda_note ||
                                        'All drug licenses displayed above are legally issued, maintained, and publicly displayed in compliance with the Drugs and Cosmetics Act, 1940 and Rules, 1945.'}
                                </p>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1 text-[11px] font-semibold text-[var(--p-primary-deep)]">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--p-primary)]" />
                                    <span>State Drug Control Administration Compliant</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Clean Certificate Preview Modal */}
            <AnimatePresence>
                {selectedCert && (
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm print:hidden"
                        onClick={() => setSelectedCert(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 10 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--p-primary)]">
                                    Official License Record
                                </p>
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-xl font-extrabold text-slate-950 mt-0.5"
                                >
                                    {selectedCert.title} ({selectedCert.license_type})
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedCert(null)}
                                className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="rounded-xl bg-[var(--p-bg)] border border-slate-200/80 p-4 space-y-2.5 text-sm">
                            <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                                <span className="text-xs sm:text-sm text-slate-500">License Number</span>
                                <span className="font-mono font-bold text-slate-950 break-words">{selectedCert.license_number}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                                <span className="text-xs sm:text-sm text-slate-500">Holder Name</span>
                                <span className="font-semibold text-slate-900 sm:text-right">{selectedCert.holder_name}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                                <span className="text-xs sm:text-sm text-slate-500">Issuing Authority</span>
                                <span className="font-medium text-slate-800 sm:text-right">{selectedCert.issuing_authority}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3">
                                <span className="text-xs sm:text-sm text-slate-500">Validity</span>
                                <span className="font-semibold text-slate-900 tabular-nums">
                                    {fmtDate(selectedCert.issue_date)} – {fmtDate(selectedCert.expiry_date)}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2 pt-1">
                            {selectedCert.document_path && (
                                <a
                                    href={`/storage/${selectedCert.document_path}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white hover:opacity-95 transition"
                                >
                                    <span>Open PDF</span>
                                    <ArrowUpRight className="w-4 h-4" />
                                </a>
                            )}
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
                            >
                                <Printer className="w-4 h-4" />
                                <span>Print</span>
                            </button>
                        </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </PublicLayout>
    );
}
