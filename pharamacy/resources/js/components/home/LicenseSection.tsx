import { useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    CreditCard,
    Download,
    Landmark,
    ShieldCheck,
    Sparkles,
    UserCheck,
} from 'lucide-react';
import { RevealSection } from '@/components/MotionPrimitives';
import { fmtDate, getValidityBadge } from '@/components/pharmacy-badges';

interface LicenseRecord {
    id: number;
    title: string;
    license_type: string;
    license_number: string;
    holder_name: string;
    issuing_authority: string;
    issue_date?: string | null;
    expiry_date?: string | null;
    document_path?: string | null;
    premises_address?: string | null;
    is_primary?: boolean;
    is_active?: boolean;
}

interface LicenseSectionProps {
    contents: Record<string, any>;
    primaryLicense: LicenseRecord;
    licenses?: LicenseRecord[];
    settings?: Record<string, any>;
    totalLicensesCount: number;
    qrSvg?: string;
}

/**
 * Guilloche-inspired light mint scalloped border SVG data URI for the certificate frame.
 */
const GUILLOCHE_BG = `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%230f645c' stroke-opacity='0.14' stroke-width='1'%3E%3Ccircle cx='20' cy='20' r='17'/%3E%3Ccircle cx='20' cy='20' r='12'/%3E%3Cpath d='M0 20 Q10 4 20 20 T40 20'/%3E%3Cpath d='M0 20 Q10 36 20 20 T40 20'/%3E%3Cpath d='M20 0 Q4 10 20 20 T20 40'/%3E%3Cpath d='M20 0 Q36 10 20 20 T20 40'/%3E%3C/g%3E%3C/svg%3E")`;

/**
 * Short display label for the segmented switcher tab.
 */
function shortTabLabel(license: LicenseRecord): string {
    const type = license.license_type?.trim() || 'License';
    const title = license.title?.trim() || '';
    if (title.toLowerCase().includes('wholesale') || type.toLowerCase().includes('21')) {
        return `${type} • Wholesale & Cold-Chain`;
    }
    if (title.toLowerCase().includes('retail') || type.toLowerCase().includes('20')) {
        return `${type} • Retail License`;
    }
    return `${type} • ${title}`;
}

/**
 * Short authority acronym for the compact 2x2 info grid card.
 */
function shortAuthorityLabel(authority?: string): string {
    if (!authority) return 'Govt Verified';
    const lower = authority.toLowerCase();
    if (lower.includes('food safety and drug administration') && lower.includes('uttar pradesh')) {
        return 'FSDA UP Compliant';
    }
    if (lower.includes('food safety and drug administration')) {
        return 'FSDA Compliant';
    }
    if (lower.includes('fda')) {
        return 'FDA Compliant';
    }
    return 'Govt Authority Verified';
}

/**
 * Light-mode official Pharmacy License Dossier matching the certificate +
 * floating QR verification UI reference. Zero dark mode surfaces.
 */
export default function LicenseSection({
    contents,
    primaryLicense,
    licenses = [],
    settings,
    totalLicensesCount,
    qrSvg,
}: LicenseSectionProps) {
    const availableLicenses = licenses.length > 0 ? licenses : [primaryLicense];
    const [activeId, setActiveId] = useState<number>(primaryLicense.id);

    const activeLicense =
        availableLicenses.find((item) => item.id === activeId) || availableLicenses[0] || primaryLicense;

    const validityBadge = activeLicense.expiry_date ? getValidityBadge(activeLicense.expiry_date) : null;
    const isActiveValid = !validityBadge || !validityBadge.label.toLowerCase().includes('expired');

    const pharmacyName = settings?.pharmacy_name || 'Sample Care Pharmacy';
    const premisesText =
        activeLicense.premises_address ||
        [settings?.address_line, settings?.city, settings?.state].filter(Boolean).join(', ') ||
        pharmacyName;

    const authorityUpper = (activeLicense.issuing_authority || 'Food Safety & Drug Administration').toUpperCase();
    const shortAuthority = shortAuthorityLabel(activeLicense.issuing_authority);

    const validityRange =
        activeLicense.issue_date && activeLicense.expiry_date
            ? `${fmtDate(activeLicense.issue_date)} – ${fmtDate(activeLicense.expiry_date)}`
            : activeLicense.expiry_date
              ? `Valid Until ${fmtDate(activeLicense.expiry_date)}`
              : 'Active & Valid';

    const pdfUrl = activeLicense.document_path ? `/storage/${activeLicense.document_path}` : '/license-details';
    const isExternalPdf = Boolean(activeLicense.document_path);

    const rawTitle = contents.license_section_title || 'Pharmacy License Details';
    const titleWords = rawTitle.trim().split(/\s+/);
    const lastWord = titleWords.length > 1 ? titleWords.pop() : '';
    const leadingTitle = titleWords.join(' ');

    return (
        <RevealSection>
            <section
                id="license"
                className="relative overflow-hidden py-10 sm:py-14"
                style={{
                    background:
                        'radial-gradient(circle at 82% 20%, rgba(20, 128, 114, 0.08), transparent 42%), radial-gradient(circle at 12% 85%, rgba(20, 128, 114, 0.07), transparent 40%), linear-gradient(180deg, var(--p-bg) 0%, var(--p-bg) 100%)',
                }}
            >
                {/* Subtle background grid */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-45"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, color-mix(in srgb, var(--p-primary) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--p-primary) 6%, transparent) 1px, transparent 1px)',
                        backgroundSize: '56px 56px',
                    }}
                />

                <div className="relative max-w-[1380px] mx-auto px-4 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                        {/* Left Column: Editorial Info, Switcher Tabs, 2x2 Mini Cards & CTAs */}
                        <div className="lg:col-span-6 space-y-6">
                            {/* Top Eyebrow Pill */}
                            <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/90 border border-[var(--p-primary-border)] px-3 sm:px-4 py-1 sm:py-1.5 shadow-[0_2px_10px_rgba(15,100,92,0.06)] max-w-full">
                                <Sparkles className="w-3.5 h-3.5 text-[var(--p-primary)] shrink-0" />
                                <span className="text-[9.5px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.1em] text-[var(--p-primary-deep)] whitespace-nowrap truncate">
                                    {contents.license_section_eyebrow || 'Regulatory Transparency'} • <span className="sm:hidden">Govt Verified</span><span className="hidden sm:inline">Government Verified</span>
                                </span>
                            </div>

                            {/* Bold Heading with Curved Teal Underline */}
                            <h2
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-4xl sm:text-[48px] font-extrabold tracking-tight leading-[1.08] text-[var(--p-primary-deep)] text-balance"
                            >
                                {leadingTitle}{' '}
                                {lastWord && (
                                    <span className="relative inline-block">
                                        {lastWord}
                                        <svg
                                            viewBox="0 0 180 14"
                                            fill="none"
                                            aria-hidden="true"
                                            className="absolute left-0 -bottom-1.5 w-full h-3 text-[var(--p-primary)]/70"
                                        >
                                            <path
                                                d="M3 10.5C52 3.5 128 3.5 177 9.5"
                                                stroke="currentColor"
                                                strokeWidth="3.5"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                    </span>
                                )}
                            </h2>

                            {/* Description */}
                            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-xl">
                                {contents.license_section_subtitle ||
                                    'Official drug license information issued under the Drugs and Cosmetics Rules. Fully verified, transparent, and compliant for our licensed premises.'}
                            </p>

                            {/* Segmented License Switcher Pill Tabs */}
                            {availableLicenses.length > 1 && (
                                <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 rounded-full bg-white/75 border border-slate-200/80 p-1 shadow-[0_2px_10px_rgba(15,23,42,0.04)] w-full sm:w-auto">
                                    {availableLicenses.slice(0, 3).map((lic) => {
                                        const selected = lic.id === activeLicense.id;
                                        return (
                                            <button
                                                key={lic.id}
                                                type="button"
                                                onClick={() => setActiveId(lic.id)}
                                                className={`px-2.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-[13px] transition-all cursor-pointer whitespace-nowrap truncate text-center ${
                                                    selected
                                                        ? 'bg-white text-slate-900 font-bold shadow-sm border border-slate-200/80'
                                                        : 'text-slate-500 font-medium hover:text-slate-800 border border-transparent'
                                                }`}
                                            >
                                                {shortTabLabel(lic)}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* 2x2 Mini Feature Cards Grid */}
                            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 max-w-xl pt-1">
                                <div className="bg-white/95 rounded-2xl border border-slate-200/80 p-3 sm:p-3.5 shadow-[0_4px_14px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                        <CreditCard className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-mono text-[12.5px] sm:text-sm font-bold text-slate-900 truncate">
                                            {activeLicense.license_number}
                                        </p>
                                        <p className="text-[11px] sm:text-xs text-slate-500">Official License Number</p>
                                    </div>
                                </div>

                                <div className="bg-white/95 rounded-2xl border border-slate-200/80 p-3 sm:p-3.5 shadow-[0_4px_14px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                        <CheckCircle2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[13px] sm:text-sm font-bold text-slate-900 truncate tabular-nums">
                                            {activeLicense.expiry_date
                                                ? `Valid Until ${fmtDate(activeLicense.expiry_date)}`
                                                : 'Active License'}
                                        </p>
                                        <p className="text-[11px] sm:text-xs text-slate-500">
                                            {isActiveValid ? 'Active & Fully Valid' : 'Renewal Required'}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-white/95 rounded-2xl border border-slate-200/80 p-3 sm:p-3.5 shadow-[0_4px_14px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                        <UserCheck className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[13px] sm:text-sm font-bold text-slate-900 truncate">Registered Pharmacist</p>
                                        <p className="text-[11px] sm:text-xs text-slate-500">Qualified Supervision</p>
                                    </div>
                                </div>

                                <div className="bg-white/95 rounded-2xl border border-slate-200/80 p-3 sm:p-3.5 shadow-[0_4px_14px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                        <ShieldCheck className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[13px] sm:text-sm font-bold text-slate-900 truncate">{shortAuthority}</p>
                                        <p className="text-[11px] sm:text-xs text-slate-500">Govt Verified Premises</p>
                                    </div>
                                </div>
                            </div>

                            {/* CTA Buttons */}
                            <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2.5 sm:gap-5 pt-2">
                                <Link
                                    href="/license-details"
                                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-[#f5cf63] hover:bg-[#eebc3d] text-slate-950 font-bold text-[12.5px] sm:text-sm h-11 px-3 sm:px-5 shadow-[0_8px_20px_-8px_rgba(217,164,29,0.75)] transition-colors whitespace-nowrap"
                                >
                                    <span className="sm:hidden">
                                        {totalLicensesCount > 1 ? `All ${totalLicensesCount} Licenses` : 'View License'}
                                    </span>
                                    <span className="hidden sm:inline">
                                        {totalLicensesCount > 1
                                            ? `View All ${totalLicensesCount} Licenses`
                                            : 'View License Details'}
                                    </span>
                                    <ArrowRight className="w-4 h-4 shrink-0" />
                                </Link>

                                {isExternalPdf ? (
                                    <a
                                        href={pdfUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-11 px-3 sm:px-0 rounded-xl sm:rounded-none border border-slate-200 sm:border-0 bg-white sm:bg-transparent text-[12.5px] sm:text-sm font-semibold text-slate-800 hover:text-[var(--p-primary)] transition-colors whitespace-nowrap"
                                    >
                                        <span className="sm:hidden">Download PDF</span>
                                        <span className="hidden sm:inline">Download Official PDF</span>
                                        <Download className="w-4 h-4 shrink-0" />
                                    </a>
                                ) : (
                                    <Link
                                        href="/license-details"
                                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-11 px-3 sm:px-0 rounded-xl sm:rounded-none border border-slate-200 sm:border-0 bg-white sm:bg-transparent text-[12.5px] sm:text-sm font-semibold text-slate-800 hover:text-[var(--p-primary)] transition-colors whitespace-nowrap"
                                    >
                                        <span className="sm:hidden">Download PDF</span>
                                        <span className="hidden sm:inline">Download Official PDF</span>
                                        <Download className="w-4 h-4 shrink-0" />
                                    </Link>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Official Certificate Card + Floating QR Verification Card */}
                        <div className="lg:col-span-6 relative pb-4 sm:pb-12">
                            {/* Outer White Certificate Shell */}
                            <div className="relative rounded-[24px] bg-white p-2.5 sm:p-3 shadow-[0_24px_55px_-22px_rgba(15,76,71,0.22)] border border-[var(--p-primary)]/15">
                                {/* Top Floating Gold Verification Ribbon */}
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f7e5a8] via-[#edd179] to-[#f7e5a8] border border-[#d9b44a] px-3.5 sm:px-4 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-[#4b3806] shadow-sm">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-[#146c43]" />
                                        <span>Verified • Official Drug Administration</span>
                                    </span>
                                </div>

                                {/* Decorative Guilloche Mint Border Frame */}
                                <div
                                    className="rounded-[18px] p-2.5 sm:p-3 border border-[var(--p-primary)]/20"
                                    style={{
                                        backgroundImage: GUILLOCHE_BG,
                                        backgroundColor: 'var(--p-bg)',
                                    }}
                                >
                                    {/* Inner Crisp White Certificate Document */}
                                    <div className="rounded-[13px] overflow-hidden bg-white border border-slate-200/90 shadow-xs">
                                        {/* Deep Teal Certificate Header Banner */}
                                        <div
                                            className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5 text-white"
                                            style={{ backgroundColor: 'var(--p-primary)' }}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                                                    <Landmark className="w-4 h-4 text-white/90" />
                                                </div>
                                                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] leading-tight text-white/95 line-clamp-2 max-w-[240px]">
                                                    {authorityUpper}
                                                </p>
                                            </div>
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-white shrink-0">
                                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                                <span>{isActiveValid ? 'Active & Verified' : 'Expired'}</span>
                                            </span>
                                        </div>

                                        {/* Certificate Title Row */}
                                        <div className="px-4 sm:px-5 pt-4 pb-3 flex items-center gap-2.5 border-b border-slate-100">
                                            <div className="w-7 h-7 rounded-full border-2 border-slate-700/80 bg-slate-50 flex items-center justify-center shrink-0">
                                                <Landmark className="w-3.5 h-3.5 text-slate-800" />
                                            </div>
                                            <h3
                                                style={{ fontFamily: 'var(--font-display)' }}
                                                className="text-base sm:text-lg font-extrabold text-slate-950 leading-tight"
                                            >
                                                {activeLicense.title} ({activeLicense.license_type})
                                            </h3>
                                        </div>

                                        {/* 2x3 Certificate Fields Grid */}
                                        <div className="px-4 sm:px-5 pt-4 pb-6 md:pb-24 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {/* Licensee */}
                                            <div className="rounded-xl border border-slate-200/85 bg-slate-50/55 px-3.5 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                    Licensee
                                                </p>
                                                <p className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                                                    {activeLicense.holder_name}
                                                </p>
                                                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{pharmacyName}</p>
                                            </div>

                                            {/* License No. (Highlighted Deep Teal Box) */}
                                            <div
                                                className="rounded-xl px-3.5 py-3 text-white shadow-sm flex flex-col justify-center"
                                                style={{ backgroundColor: 'var(--p-primary)' }}
                                            >
                                                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-white/85/90">
                                                    License No.
                                                </p>
                                                <p className="font-mono text-sm sm:text-[15px] font-extrabold tracking-tight mt-1 break-all">
                                                    {activeLicense.license_number}
                                                </p>
                                            </div>

                                            {/* Validity */}
                                            <div className="rounded-xl border border-slate-200/85 bg-slate-50/55 px-3.5 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                    Validity
                                                </p>
                                                <p className="text-xs sm:text-[13px] font-bold text-slate-900 mt-1 tabular-nums leading-snug">
                                                    {validityRange}
                                                </p>
                                            </div>

                                            {/* Issued By */}
                                            <div className="rounded-xl border border-slate-200/85 bg-slate-50/55 px-3.5 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                    Issued By
                                                </p>
                                                <p className="text-xs sm:text-[13px] font-bold text-slate-900 mt-1 leading-snug">
                                                    {activeLicense.issuing_authority}
                                                </p>
                                            </div>

                                            {/* Premises */}
                                            <div className="rounded-xl border border-slate-200/85 bg-slate-50/55 px-3.5 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                    Premises
                                                </p>
                                                <p className="text-xs sm:text-[13px] font-bold text-slate-900 mt-1 leading-snug">
                                                    {premisesText}
                                                </p>
                                            </div>

                                            {/* Form Type */}
                                            <div className="rounded-xl border border-slate-200/85 bg-slate-50/55 px-3.5 py-3">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                                                    Form Type
                                                </p>
                                                <p className="text-xs sm:text-[13px] font-bold text-slate-900 mt-1 leading-snug">
                                                    {activeLicense.license_type} • {activeLicense.title}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Overlapping Floating QR Digital Verification Card */}
                            {qrSvg && (
                                <div className="relative mt-4 md:mt-0 md:absolute md:bottom-0 md:-right-2 lg:-right-4 z-30 w-full md:w-[405px] max-w-full rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_20px_45px_-16px_rgba(15,23,42,0.2)] p-3.5 sm:p-4 flex flex-col min-[380px]:flex-row items-center gap-3.5 sm:gap-4">
                                    {/* QR Scanner Frame with Corner Brackets */}
                                    <div className="flex flex-col items-center shrink-0">
                                        <div className="relative p-2 bg-white rounded-xl">
                                            {/* 4 Teal Corner Brackets */}
                                            <span className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-[var(--p-primary)]/70 rounded-tl-md" />
                                            <span className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-[var(--p-primary)]/70 rounded-tr-md" />
                                            <span className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-[var(--p-primary)]/70 rounded-bl-md" />
                                            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-[var(--p-primary)]/70 rounded-br-md" />
                                            <div
                                                className="w-[74px] h-[74px] flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                                                dangerouslySetInnerHTML={{ __html: qrSvg }}
                                            />
                                        </div>
                                        <span className="text-[8.5px] font-bold uppercase tracking-[0.06em] text-slate-500 mt-1 whitespace-nowrap">
                                            Scan to Verify Live
                                        </span>
                                    </div>

                                    {/* Right Text Info */}
                                    <div className="min-w-0 space-y-1.5">
                                        <div className="inline-flex items-center gap-1 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary)]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--p-primary)]">
                                            <Sparkles className="w-3 h-3" />
                                            <span>{contents.license_qr_badge || 'Digital Verification'}</span>
                                        </div>
                                        <h4
                                            style={{ fontFamily: 'var(--font-display)' }}
                                            className="text-sm sm:text-[15px] font-extrabold text-slate-950 leading-tight"
                                        >
                                            {contents.license_qr_title || 'Scan to Verify Official License'}
                                        </h4>
                                        <p className="text-[11px] sm:text-xs text-slate-500 leading-snug">
                                            {contents.license_qr_subtitle ||
                                                'Scan with your smartphone camera to verify this active license on our official portal.'}
                                        </p>
                                        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--p-primary-deep)]">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                            <span>Live Sync: Verified on Official Registry</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
