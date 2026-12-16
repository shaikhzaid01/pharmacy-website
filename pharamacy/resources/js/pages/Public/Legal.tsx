import { Link } from '@inertiajs/react';
import { Clock, ListTree, Mail, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { useMemo } from 'react';
import { BentoCard } from '@/components/MotionPrimitives';
import PublicLayout from '@/layouts/PublicLayout';

interface LegalSection {
    id: string;
    heading: string;
    body: string;
}

function parseLegalSections(rawText: string): LegalSection[] {
    const blocks = rawText
        .split(/\n{2,}/)
        .map((b) => b.trim())
        .filter(Boolean);

    const sections: LegalSection[] = [];
    blocks.forEach((block, idx) => {
        const lines = block.split('\n');
        const firstLine = lines[0].trim();
        const isHeading =
            lines.length > 1 &&
            (firstLine.startsWith('#') ||
                /^\d+\.\s+/.test(firstLine) ||
                (firstLine.length <= 72 && !firstLine.endsWith('.')));

        if (isHeading) {
            sections.push({
                id: `legal-sec-${idx}`,
                heading: firstLine.replace(/^#+\s*/, ''),
                body: lines.slice(1).join('\n').trim(),
            });
        } else if (sections.length > 0 && !/^\d+\.\s+/.test(firstLine)) {
            sections[sections.length - 1].body = [sections[sections.length - 1].body, block].filter(Boolean).join('\n\n');
        } else {
            sections.push({
                id: `legal-sec-${idx}`,
                heading: /^\d+\.\s+/.test(firstLine) ? firstLine : `Section ${sections.length + 1}`,
                body: /^\d+\.\s+/.test(firstLine) ? lines.slice(1).join('\n').trim() : block,
            });
        }
    });

    return sections;
}

export default function PublicLegal({ settings, contents = {}, primaryLicense, pageTitle, legalKey }: any) {
    const resolvedTitle =
        legalKey === 'privacy_policy_content'
            ? contents.legal_privacy_title || pageTitle
            : legalKey === 'terms_content'
              ? contents.legal_terms_title || pageTitle
              : pageTitle;

    const rawText = settings?.[legalKey] || 'Legal information is being updated.';
    const sections = useMemo(() => parseLegalSections(rawText), [rawText]);

    const updatedDate = settings?.info_last_updated_at
        ? new Date(settings.info_last_updated_at).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
          })
        : null;

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title={resolvedTitle}>
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
                <nav aria-label="Breadcrumb" className="text-sm text-slate-600 mb-3">
                    <Link href="/" className="hover:underline">
                        {contents.nav_home || 'Home'}
                    </Link>{' '}
                    / <span className="text-slate-900 font-medium">{resolvedTitle}</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                    <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-3xl sm:text-4xl font-bold text-slate-950 text-balance">
                        {resolvedTitle}
                    </h1>
                    {updatedDate && (
                        <span
                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-current/15 shrink-0 self-start sm:self-auto"
                        >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Last updated: {updatedDate}</span>
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Desktop Editorial Table of Contents Sidebar */}
                    <aside className="hidden lg:block lg:col-span-4 sticky top-28">
                        <BentoCard hover={false} className="p-6 space-y-4">
                            <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-slate-500">
                                <ListTree className="w-4 h-4" style={{ color: 'var(--p-primary)' }} />
                                <span>{contents.legal_toc_title || 'Table of Contents'}</span>
                            </div>
                            <nav aria-label="Document sections" className="space-y-1.5">
                                {sections.map((sec) => (
                                    <a
                                        key={sec.id}
                                        href={`#${sec.id}`}
                                        className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100/80 transition truncate"
                                    >
                                        {sec.heading}
                                    </a>
                                ))}
                                {settings?.grievance_officer_name && (
                                    <a
                                        href="#grievance-officer"
                                        className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100/80 transition truncate"
                                    >
                                        {contents.legal_grievance_title || 'Grievance Redressal Officer'}
                                    </a>
                                )}
                            </nav>
                        </BentoCard>
                    </aside>

                    {/* Main Legal Document */}
                    <div className="lg:col-span-8">
                        <BentoCard hover={false} className="p-6 sm:p-10 space-y-8">
                            <div className="max-w-[65ch] space-y-6">
                                {sections.map((sec) => (
                                    <section key={sec.id} id={sec.id} className="scroll-mt-28 space-y-2">
                                        {sections.length > 1 && (
                                            <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg sm:text-xl font-bold text-slate-950">
                                                {sec.heading}
                                            </h2>
                                        )}
                                        {sec.body && (
                                            <div className="text-base text-slate-700 leading-relaxed whitespace-pre-line text-pretty">
                                                {sec.body}
                                            </div>
                                        )}
                                    </section>
                                ))}
                            </div>

                            {settings?.grievance_officer_name && (
                                <div id="grievance-officer" className="scroll-mt-28 pt-6 border-t border-slate-100">
                                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 sm:p-6 space-y-2.5">
                                        <div className="flex items-center gap-2 font-semibold text-base text-slate-950">
                                            <ShieldAlert className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                                            <span>{contents.legal_grievance_title || 'Grievance Redressal Officer'}</span>
                                        </div>
                                        <p className="font-semibold text-slate-900">{settings.grievance_officer_name}</p>
                                        <div className="space-y-1 text-sm text-slate-600">
                                            {settings.grievance_officer_email && (
                                                <p className="flex items-center gap-2">
                                                    <Mail className="w-4 h-4 shrink-0" />
                                                    <span>{settings.grievance_officer_email}</span>
                                                </p>
                                            )}
                                            {settings.grievance_officer_phone && (
                                                <p className="flex items-center gap-2">
                                                    <Phone className="w-4 h-4 shrink-0" />
                                                    <span>{settings.grievance_officer_phone}</span>
                                                </p>
                                            )}
                                            {settings.grievance_officer_address && (
                                                <p className="flex items-start gap-2">
                                                    <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                                                    <span>{settings.grievance_officer_address}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </BentoCard>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
