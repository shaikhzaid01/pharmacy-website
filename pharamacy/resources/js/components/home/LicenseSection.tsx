import { Link } from '@inertiajs/react';
import { ArrowRight, FileBadge, QrCode } from 'lucide-react';
import { BentoCard, RevealSection } from '@/components/MotionPrimitives';
import { fmtDate, getValidityBadge } from '@/components/pharmacy-badges';

interface LicenseSectionProps {
    contents: any;
    primaryLicense: any;
    totalLicensesCount: number;
    qrSvg?: string;
}

/**
 * Primary license dossier: asymmetric 12-col split with the regulatory
 * details card and a "scan to verify" QR panel.
 */
export default function LicenseSection({ contents, primaryLicense, totalLicensesCount, qrSvg }: LicenseSectionProps) {
    const badge = primaryLicense ? getValidityBadge(primaryLicense.expiry_date) : null;

    return (
        <RevealSection>
            <section id="license" className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-4 space-y-4">
                        <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--p-primary)' }}>
                            {contents.license_section_eyebrow || 'Regulatory Transparency'}
                        </p>
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                            {contents.license_section_title || 'Pharmacy License Details'}
                        </h2>
                        <p className="text-base text-slate-600 leading-relaxed">{contents.license_section_subtitle}</p>
                        <Link
                            href="/license-details"
                            style={{ color: 'var(--p-primary)' }}
                            className="inline-flex items-center gap-1.5 text-base font-semibold hover:underline pt-1 min-h-[44px]"
                        >
                            <span>{totalLicensesCount > 1 ? `View all ${totalLicensesCount} licenses` : 'View license details'}</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="lg:col-span-8 space-y-5">
                        <div style={{ backgroundColor: 'var(--p-surface)' }} className="rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
                            <div
                                style={{ backgroundColor: 'var(--p-primary-soft)' }}
                                className="px-6 sm:px-8 py-4 border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-3"
                            >
                                <div className="flex items-center gap-2.5">
                                    <FileBadge className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                                    <span className="font-semibold text-slate-950">
                                        {primaryLicense.title} ({primaryLicense.license_type})
                                    </span>
                                </div>
                                {badge && (
                                    <span className={`text-xs sm:text-sm font-semibold px-3 py-1 rounded-full border ${badge.lightCls}`}>
                                        {badge.label}
                                    </span>
                                )}
                            </div>
                            <dl className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-base">
                                <div>
                                    <dt className="text-xs uppercase tracking-wider text-slate-500 font-semibold">License Number</dt>
                                    <dd className="font-mono font-bold text-slate-950 mt-1.5">{primaryLicense.license_number}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs uppercase tracking-wider text-slate-500 font-semibold">License Holder</dt>
                                    <dd className="font-semibold text-slate-900 mt-1.5">{primaryLicense.holder_name}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Valid Until</dt>
                                    <dd className="font-semibold text-slate-900 mt-1.5 tabular-nums">{fmtDate(primaryLicense.expiry_date)}</dd>
                                </div>
                                <div className="sm:col-span-3 pt-4 border-t border-slate-100">
                                    <dt className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Issuing Authority</dt>
                                    <dd className="font-medium text-slate-800 mt-1">{primaryLicense.issuing_authority}</dd>
                                </div>
                            </dl>
                        </div>

                        {qrSvg && (
                            <BentoCard hover={false} className="p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
                                <div
                                    className="w-24 h-24 shrink-0 rounded-2xl bg-white border border-slate-200 p-2 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                                />
                                <div className="space-y-1 text-center sm:text-left">
                                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--p-primary)' }}>
                                        <QrCode className="w-3.5 h-3.5" />
                                        <span>{contents.license_qr_badge || 'Digital Verification'}</span>
                                    </div>
                                    <h3 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-lg text-slate-950">
                                        {contents.license_qr_title || 'Scan to Verify Store Credentials'}
                                    </h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        {contents.license_qr_subtitle || 'Scan this QR code with any smartphone camera to open our live regulatory compliance dossier.'}
                                    </p>
                                </div>
                            </BentoCard>
                        )}
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
