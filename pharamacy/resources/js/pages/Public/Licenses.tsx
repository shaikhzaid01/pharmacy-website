import { Link } from '@inertiajs/react';
import { Clock, FileBadge, Info, Printer, QrCode, ShieldCheck } from 'lucide-react';
import { BentoCard, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';
import PublicLayout from '@/layouts/PublicLayout';

const fmtDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const getValidityBadge = (expiryDate: string) => {
    const diffDays = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (diffDays > 30) {
        return {
            label: `Valid until ${fmtDate(expiryDate)}`,
            countdown: `${diffDays} days remaining`,
            cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
            countdownCls: 'text-emerald-700',
        };
    }
    if (diffDays > 0) {
        return {
            label: `Expiring Soon (${fmtDate(expiryDate)})`,
            countdown: `${diffDays} ${diffDays === 1 ? 'day' : 'days'} remaining`,
            cls: 'bg-amber-50 text-amber-800 border-amber-200',
            countdownCls: 'text-amber-700',
        };
    }
    const daysAgo = Math.abs(diffDays);
    return {
        label: `Expired on ${fmtDate(expiryDate)}`,
        countdown: daysAgo === 0 ? 'Expires today' : `Expired ${daysAgo} ${daysAgo === 1 ? 'day' : 'days'} ago`,
        cls: 'bg-red-50 text-red-800 border-red-200',
        countdownCls: 'text-red-700',
    };
};

export default function PublicLicenses({ settings, contents = {}, primaryLicense, licenses = [], qrSvg }: any) {
    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title="License Details">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20 print:py-4">
                <nav aria-label="Breadcrumb" className="text-sm text-slate-600 mb-3 print:hidden">
                    <Link href="/" className="hover:underline">
                        {contents.nav_home || 'Home'}
                    </Link>{' '}
                    / <span className="text-slate-900 font-medium">{contents.nav_licenses || 'License Details'}</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                    <div className="max-w-2xl">
                        <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-3xl sm:text-4xl font-bold text-slate-950 text-balance">
                            {contents.license_section_title || 'Pharmacy License Details'}
                        </h1>
                        <p className="text-base text-slate-600 mt-2 leading-relaxed">{contents.license_section_subtitle}</p>
                    </div>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        style={{ backgroundColor: 'var(--p-primary)' }}
                        className="print:hidden inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-white text-sm font-semibold shadow-xs hover:opacity-95 active:scale-[0.98] transition shrink-0 theme-focus"
                    >
                        <Printer className="w-4 h-4" />
                        <span>{contents.license_print_btn || 'Print Compliance Summary'}</span>
                    </button>
                </div>

                {licenses.length === 0 ? (
                    <BentoCard hover={false} className="p-10 text-center text-base text-slate-600">
                        {contents.license_empty_text || 'License details are currently being updated.'}
                    </BentoCard>
                ) : (
                    <StaggerGrid className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                        {licenses.map((lic: any) => {
                            const validity = getValidityBadge(lic.expiry_date);
                            return (
                                <StaggerItem key={lic.id}>
                                    <BentoCard className="p-6 sm:p-8 h-full flex flex-col justify-between">
                                        <div>
                                            <div className="flex flex-wrap items-start justify-between gap-3 pb-5 mb-5 border-b border-slate-100">
                                                <div className="flex items-start gap-3.5 min-w-0">
                                                    <div
                                                        style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                                                    >
                                                        <FileBadge className="w-5 h-5" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h2 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-xl text-slate-950">
                                                                {lic.title}
                                                            </h2>
                                                            {Boolean(lic.is_primary) && (
                                                                <span
                                                                    style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                                                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                                                                >
                                                                    <ShieldCheck className="w-3.5 h-3.5" />
                                                                    Primary
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-slate-600 mt-0.5">{lic.license_type}</p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col items-start sm:items-end gap-1">
                                                    <span className={`text-sm font-semibold px-3 py-1 rounded-full border whitespace-nowrap ${validity.cls}`}>
                                                        {validity.label}
                                                    </span>
                                                    <span className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${validity.countdownCls}`}>
                                                        <Clock className="w-3 h-3" />
                                                        {validity.countdown}
                                                    </span>
                                                </div>
                                            </div>

                                            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-base">
                                                <div>
                                                    <dt className="text-sm text-slate-500 font-medium">License Number</dt>
                                                    <dd className="font-mono font-semibold text-slate-950 mt-1 break-all">{lic.license_number}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm text-slate-500 font-medium">Holder Name</dt>
                                                    <dd className="font-medium text-slate-900 mt-1">{lic.holder_name}</dd>
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <dt className="text-sm text-slate-500 font-medium">Issuing Authority</dt>
                                                    <dd className="font-medium text-slate-900 mt-1">{lic.issuing_authority}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm text-slate-500 font-medium">Issue Date</dt>
                                                    <dd className="text-slate-900 mt-1 tabular-nums">{fmtDate(lic.issue_date)}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm text-slate-500 font-medium">Expiry Date</dt>
                                                    <dd className="text-slate-900 mt-1 tabular-nums">{fmtDate(lic.expiry_date)}</dd>
                                                </div>
                                            </dl>
                                        </div>
                                    </BentoCard>
                                </StaggerItem>
                            );
                        })}
                    </StaggerGrid>
                )}

                {/* Verification QR Card & FSDA Regulatory Note */}
                {(qrSvg || contents.license_fsda_note) && (
                    <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                        {qrSvg && (
                            <BentoCard hover={false} className="lg:col-span-7 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                                <div
                                    className="w-28 h-28 shrink-0 rounded-2xl bg-white border border-slate-200 p-2.5 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                                />
                                <div className="space-y-1.5 text-center sm:text-left">
                                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--p-primary)' }}>
                                        <QrCode className="w-3.5 h-3.5" />
                                        <span>{contents.license_qr_badge || 'Digital Verification'}</span>
                                    </div>
                                    <h2 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-xl text-slate-950">
                                        {contents.license_qr_title || 'Scan to Verify Store Credentials'}
                                    </h2>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        {contents.license_qr_subtitle || 'Scan this QR code with any smartphone camera to verify our active drug licenses and appointed pharmacists.'}
                                    </p>
                                </div>
                            </BentoCard>
                        )}

                        {contents.license_fsda_note && (
                            <div className={`${qrSvg ? 'lg:col-span-5' : 'lg:col-span-12'} rounded-3xl border border-slate-200 bg-white/80 p-6 sm:p-8 flex items-start gap-3.5`}>
                                <Info className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--p-primary)' }} />
                                <div className="space-y-1">
                                    <p className="text-xs uppercase tracking-wider font-semibold text-slate-500">
                                        {contents.license_fsda_title || 'Regulatory Notice'}
                                    </p>
                                    <p className="text-sm text-slate-700 leading-relaxed">{contents.license_fsda_note}</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
