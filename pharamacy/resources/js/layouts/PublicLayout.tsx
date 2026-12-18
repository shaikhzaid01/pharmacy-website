import { Head, Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Building2, Calendar, Check, Clock, Info, Mail, MapPin, Menu, Phone, Plus, Search, ShieldCheck, X } from 'lucide-react';
import { PropsWithChildren, useState } from 'react';
import { PageTransition } from '@/components/MotionPrimitives';
import { getThemeCssVars } from '@/lib/palettes';

interface PublicLayoutProps extends PropsWithChildren {
    settings: any;
    contents: Record<string, string>;
    primaryLicense?: any;
    title?: string;
}

export default function PublicLayout({ settings, contents, primaryLicense, title, children }: PublicLayoutProps) {
    const { url } = usePage();
    const [menuOpen, setMenuOpen] = useState(false);

    // Default content fallbacks
    const defaultContents = {
        nav_home: 'Home',
        nav_licenses: 'License Details',
        nav_pharmacists: 'Registered Pharmacists',
        nav_medicines: 'Medicines',
        nav_contact: 'Contact',
        trust_dock_compliance_code: 'FSDA Verified',
        header_stock_cta: 'Stock Lookup',
        footer_quick_links_title: 'Quick Links',
        footer_legal_privacy: 'Privacy Policy',
        footer_legal_terms: 'Terms & Conditions',
        footer_license_title: 'License Summary',
        legal_grievance_title: 'Grievance Officer',
        footer_contact_title: 'Premises & Hours',
        footer_disclaimer: 'This is a pharmacy portal for informational purposes only.',
    };

    const safeContents = { ...defaultContents, ...contents };
    const safeSettings = settings || {};
    
    const navLinks = [
        { label: safeContents.nav_home, href: '/' },
        { label: safeContents.nav_licenses, href: '/license-details' },
        { label: safeContents.nav_pharmacists, href: '/registered-pharmacists' },
        { label: safeContents.nav_medicines, href: '/medicines' },
        { label: safeContents.nav_contact, href: '/contact' },
    ];

    const cssVars = getThemeCssVars(safeSettings);
    const isEnabled = (key: string) => safeSettings?.section_toggles?.[key] !== false;

    const initials = (safeSettings?.pharmacy_name || 'PH')
        .split(' ')
        .slice(0, 2)
        .map((w: string) => w[0])
        .join('')
        .toUpperCase();

    return (
        <div
            style={{
                ...cssVars,
                backgroundColor: 'var(--p-bg)',
                color: 'var(--p-text)',
            }}
            className="min-h-dvh flex flex-col font-sans text-base leading-relaxed antialiased"
        >
            <Head title={title ? `${title} | ${safeSettings?.pharmacy_name}` : safeSettings?.seo_title || safeSettings?.pharmacy_name}>
                <meta name="description" content={safeSettings?.seo_description || safeSettings?.about} />
                {safeSettings?.seo_keywords && <meta name="keywords" content={safeSettings.seo_keywords} />}
                <meta property="og:type" content="website" />
                <meta property="og:title" content={title ? `${title} | ${safeSettings?.pharmacy_name}` : safeSettings?.seo_title || safeSettings?.pharmacy_name} />
                <meta property="og:description" content={safeSettings?.seo_description || safeSettings?.about} />
                {safeSettings?.logo_path && <meta property="og:image" content={`/storage/${safeSettings.logo_path}`} />}
                {safeSettings?.favicon_path && <link rel="icon" href={`/storage/${safeSettings.favicon_path}`} />}
            </Head>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 bg-white px-4 py-2.5 rounded-xl shadow-md text-sm font-semibold theme-focus"
            >
                Skip to main content
            </a>

            {/* Top Regulatory Utility Bar */}
            {/* Top Utility Bar */}
            <div style={{ backgroundColor: 'var(--p-primary)' }} className="text-white/95 text-xs border-b border-white/15 print:hidden">
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-9 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex items-center gap-1.5 font-medium text-white shrink-0">
                            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                            <span>{safeContents.trust_dock_compliance_code}</span>
                        </span>
                        {primaryLicense?.license_number && (
                            <Link href="/license-details" className="hidden sm:inline-flex items-center gap-2 text-white/80 hover:text-white transition truncate">
                                <span className="text-white/35">|</span>
                                <span>{primaryLicense.license_number}</span>
                            </Link>
                        )}
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                        {safeSettings?.email && (
                            <a href={`mailto:${safeSettings.email}`} className="hidden md:inline-flex items-center gap-1.5 text-white/90 hover:text-white transition">
                                <Mail className="w-3.5 h-3.5" />
                                <span>{safeSettings.email}</span>
                            </a>
                        )}
                        {safeSettings?.phone && (
                            <>
                                {safeSettings?.email && <span className="hidden md:inline text-white/35">|</span>}
                                <a href={`tel:${safeSettings.phone}`} className="inline-flex items-center gap-1.5 text-white/95 hover:text-white transition font-medium tabular-nums">
                                    <Phone className="w-3.5 h-3.5" />
                                    <span>{safeSettings.phone}</span>
                                </a>
                            </>
                        )}
                        {safeSettings?.business_hours && (
                            <>
                                <span className="hidden lg:inline text-white/35">|</span>
                                <span className="hidden lg:inline-flex items-center gap-1.5 text-white/90 truncate">
                                    <Clock className="w-3.5 h-3.5 shrink-0" />
                                    <span className="truncate">{safeSettings.business_hours}</span>
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Sticky Frosted Header */}
            <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/92 border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.04)] print:hidden">
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
                    <Link href="/" className="flex items-center gap-3 min-w-0 theme-focus rounded-xl shrink-0">
                        {safeSettings?.logo_path ? (
                            <img
                                src={`/storage/${safeSettings.logo_path}`}
                                alt={safeSettings.pharmacy_name}
                                className="h-11 sm:h-12 w-auto max-w-[220px] object-contain"
                            />
                        ) : (
                            <>
                                <div
                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                    className="w-11 h-11 rounded-xl text-white flex items-center justify-center font-bold text-base shrink-0 shadow-xs"
                                >
                                    {initials}
                                </div>
                                <div className="min-w-0">
                                    <span
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="block font-bold text-lg sm:text-xl tracking-tight truncate text-slate-950"
                                    >
                                        {safeSettings?.pharmacy_name}
                                    </span>
                                    <span className="hidden sm:block text-xs text-slate-500 truncate">
                                        {safeSettings?.district_state}
                                    </span>
                                </div>
                            </>
                        )}
                    </Link>

                    {/* Desktop Nav */}
                    <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
                        {navLinks.map((item) => {
                            const active = url === item.href || (item.href !== '/' && url.startsWith(item.href));
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    style={active ? { color: 'var(--p-primary)' } : undefined}
                                    className={`relative px-3.5 py-2 min-h-[42px] inline-flex items-center rounded-lg text-[14.5px] transition-colors theme-focus ${
                                        active
                                            ? 'font-semibold'
                                            : 'font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100/70'
                                    }`}
                                >
                                    {item.label}
                                    {active && (
                                        <motion.span
                                            layoutId="public-nav-active"
                                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                            style={{ backgroundColor: 'var(--p-primary)' }}
                                            className="absolute bottom-0.5 left-3.5 right-3.5 h-0.5 rounded-full"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/medicines"
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="hidden sm:inline-flex items-center gap-2 h-11 px-5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition theme-focus shrink-0"
                        >
                            <Search className="w-4 h-4" />
                            <span>{safeContents.header_stock_cta}</span>
                        </Link>

                        {/* Mobile Hamburger */}
                        <button
                            type="button"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-expanded={menuOpen}
                            aria-label="Toggle navigation"
                            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 theme-focus"
                        >
                            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                <AnimatePresence>
                    {menuOpen && (
                        <motion.nav
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            aria-label="Mobile navigation"
                            className="lg:hidden overflow-hidden border-t border-slate-200 bg-white shadow-lg"
                        >
                            <div className="px-5 py-4 pb-6 space-y-1.5">
                                {navLinks.map((item) => {
                                    const active = url === item.href || (item.href !== '/' && url.startsWith(item.href));
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMenuOpen(false)}
                                            style={active ? { backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' } : undefined}
                                            className={`flex items-center justify-between min-h-[44px] px-4 py-2.5 rounded-xl text-base ${
                                                active ? 'font-semibold' : 'font-medium text-slate-700 hover:bg-slate-100'
                                            }`}
                                        >
                                            <span>{item.label}</span>
                                            {active && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--p-primary)' }} />}
                                        </Link>
                                    );
                                })}
                            </div>
                        </motion.nav>
                    )}
                </AnimatePresence>
            </header>

            {/* Main */}
            <main id="main" className="flex-1">
                <PageTransition pageKey={url.split('?')[0]}>{children}</PageTransition>
            </main>

            {/* Deep-Emerald Editorial Footer */}
            <footer
                style={{
                    background: 'linear-gradient(180deg, var(--p-primary-deep) 0%, var(--p-primary-darker) 100%)',
                }}
                className="text-slate-200 mt-4 print:hidden relative overflow-hidden"
            >
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8 pt-12 pb-8">
                    {/* Top Brand Identity + Verification Badges Bar */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-9 border-b border-white/10">
                        <div className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-full bg-[var(--p-primary)] border border-emerald-300/25 flex items-center justify-center text-emerald-200 shrink-0">
                                <Plus className="w-5 h-5 stroke-[2.5]" />
                            </div>
                            <div>
                                <p
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="font-extrabold text-white text-xl sm:text-2xl leading-tight tracking-tight"
                                >
                                    {safeSettings?.pharmacy_name || 'Sample Care Pharmacy'}
                                </p>
                                <p className="text-xs text-emerald-100/70 mt-0.5">
                                    {safeSettings?.pharmacy_name || 'Licensed Pharmacy'} • Verified Retail Medical Store
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-50">
                                <Check className="w-3.5 h-3.5 text-emerald-300" />
                                <span>FSDA Verified Pharmacy</span>
                            </span>
                            {primaryLicense?.license_number && (
                                <span className="inline-flex items-center rounded-lg bg-white/[0.06] border border-white/10 px-3 py-1.5 text-[11px] font-mono font-semibold text-emerald-50">
                                    {primaryLicense.license_number}
                                    {primaryLicense.license_type ? ` (${primaryLicense.license_type})` : ''}
                                </span>
                            )}
                            <span className="inline-flex items-center rounded-lg bg-white/[0.06] border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-50">
                                State Council Registered
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-50">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                <span>On-Duty Pharmacist Available</span>
                            </span>
                        </div>
                    </div>

                    {/* Main 4-Column Grid */}
                    <div className="py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
                        {/* Column 1: About */}
                        <div className="lg:col-span-4 space-y-4">
                            <h3 className="text-[11px] uppercase tracking-[0.12em] font-bold text-emerald-100/60">
                                About {safeSettings?.pharmacy_name || 'Our Pharmacy'}
                            </h3>
                            <p className="text-[13.5px] leading-relaxed text-emerald-50/75 max-w-sm">
                                {safeSettings?.about ||
                                    'A licensed retail medical store committed to regulatory transparency, genuine medicines, and qualified pharmacist supervision.'}
                            </p>

                            <div className="flex flex-col items-start gap-2 pt-1">
                                {safeContents.trust_dock_compliance_code && (
                                    <span className="inline-flex items-center rounded-lg bg-white/[0.05] border border-white/12 px-3 py-1.5 text-[11px] font-mono font-semibold text-emerald-100">
                                        {safeContents.trust_dock_compliance_code}
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] border border-white/12 px-3 py-1.5 text-[11px] font-semibold text-emerald-100">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                                    <span>Registered • Form 20 &amp; 21</span>
                                </span>
                            </div>

                            <div className="space-y-2 pt-1 text-[13px] text-emerald-50/85">
                                {safeSettings?.phone && (
                                    <a
                                        href={`tel:${safeSettings.phone}`}
                                        className="flex items-center gap-2 hover:text-white transition"
                                    >
                                        <Phone className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                                        <span>{safeSettings.phone}</span>
                                    </a>
                                )}
                                {safeSettings?.email && (
                                    <a
                                        href={`mailto:${safeSettings.email}`}
                                        className="flex items-center gap-2 hover:text-white transition"
                                    >
                                        <Mail className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                                        <span className="truncate">{safeSettings.email}</span>
                                    </a>
                                )}
                            </div>

                            {/* Payment Chips */}
                            <div className="flex flex-wrap items-center gap-2 pt-2 text-[10px] font-extrabold tracking-wider text-emerald-100/55">
                                <span className="rounded bg-white/[0.06] border border-white/10 px-2 py-1">VISA</span>
                                <span className="rounded bg-white/[0.06] border border-white/10 px-2 py-1">UPI</span>
                                <span className="rounded bg-white/[0.06] border border-white/10 px-2 py-1">RuPay</span>
                                <span className="rounded bg-white/[0.06] border border-white/10 px-2 py-1">G Pay</span>
                                <span className="rounded bg-white/[0.06] border border-white/10 px-2 py-1">CARD</span>
                            </div>
                        </div>

                        {/* Column 2: Quick Links */}
                        <div className="lg:col-span-2">
                            <h3 className="text-[11px] uppercase tracking-[0.12em] font-bold text-emerald-100/60 mb-4">
                                {safeContents.footer_quick_links_title || 'Quick Links'}
                            </h3>
                            <ul className="space-y-2.5 text-[13.5px]">
                                {navLinks.map((n) => (
                                    <li key={n.href}>
                                        <Link
                                            href={n.href}
                                            className="inline-flex items-center gap-2 text-emerald-50/80 hover:text-white transition"
                                        >
                                            <span className="text-emerald-300/70 font-bold">+</span>
                                            <span>{n.label}</span>
                                        </Link>
                                    </li>
                                ))}
                                <li>
                                    <Link
                                        href="/privacy-policy"
                                        className="inline-flex items-center gap-2 text-emerald-50/80 hover:text-white transition"
                                    >
                                        <span className="text-emerald-300/70 font-bold">+</span>
                                        <span>{safeContents.footer_legal_privacy || 'Privacy Policy'}</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/terms"
                                        className="inline-flex items-center gap-2 text-emerald-50/80 hover:text-white transition"
                                    >
                                        <span className="text-emerald-300/70 font-bold">+</span>
                                        <span>{safeContents.footer_legal_terms || 'Terms & Conditions'}</span>
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Column 3: License Summary + Grievance Officer */}
                        <div className="lg:col-span-3 space-y-6">
                            <div>
                                <h3 className="text-[11px] uppercase tracking-[0.12em] font-bold text-emerald-100/60 mb-4">
                                    {safeContents.footer_license_title || 'License Summary'}
                                </h3>
                                <div className="rounded-xl bg-white/[0.04] border border-white/12 p-4 space-y-2">
                                    {primaryLicense ? (
                                        <>
                                            <p className="text-xs text-emerald-100/70">
                                                License No:{' '}
                                                <span className="text-white font-mono font-bold">
                                                    {primaryLicense.license_number}
                                                </span>
                                            </p>
                                            <p className="text-xs text-emerald-100/70">
                                                Type: <span className="text-emerald-50">{primaryLicense.license_type}</span>
                                            </p>
                                            <Link
                                                href="/license-details"
                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition pt-1"
                                            >
                                                <span>View All License Records</span>
                                                <ArrowRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </>
                                    ) : (
                                        <p className="text-xs text-emerald-100/60">License details updating.</p>
                                    )}
                                </div>
                            </div>

                            {isEnabled('footer_grievance') && safeSettings?.grievance_officer_name && (
                                <div className="space-y-2 pt-1">
                                    <h3 className="text-[11px] uppercase tracking-[0.12em] font-bold text-emerald-100/60">
                                        {safeContents.legal_grievance_title || 'Grievance Redressal Officer'}
                                    </h3>
                                    <p className="text-sm font-bold text-white">{safeSettings.grievance_officer_name}</p>
                                    {safeSettings.grievance_officer_phone && (
                                        <p className="flex items-center gap-2 text-xs text-emerald-50/80">
                                            <Phone className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                                            <span>{safeSettings.grievance_officer_phone}</span>
                                        </p>
                                    )}
                                    {(safeSettings.grievance_officer_email || safeSettings.email) && (
                                        <p className="flex items-center gap-2 text-xs text-emerald-50/80">
                                            <Mail className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                                            <span className="truncate">
                                                {safeSettings.grievance_officer_email || safeSettings.email}
                                            </span>
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Column 4: Premises & Hours */}
                        <div className="lg:col-span-3 space-y-4">
                            <h3 className="text-[11px] uppercase tracking-[0.12em] font-bold text-emerald-100/60">
                                {safeContents.footer_contact_title || 'Premises & Hours'}
                            </h3>

                            <div className="space-y-2 text-[13px] text-emerald-50/80">
                                {safeSettings?.address_line_1 && (
                                    <p className="flex items-start gap-2">
                                        <Building2 className="w-4 h-4 text-emerald-300/80 shrink-0 mt-0.5" />
                                        <span>{safeSettings.address_line_1}</span>
                                    </p>
                                )}
                                {safeSettings?.address_line_2 && (
                                    <p className="flex items-start gap-2">
                                        <Building2 className="w-4 h-4 text-emerald-300/80 shrink-0 mt-0.5" />
                                        <span>{safeSettings.address_line_2}</span>
                                    </p>
                                )}
                                {(safeSettings?.district_state || safeSettings?.pin_code) && (
                                    <p className="flex items-start gap-2">
                                        <MapPin className="w-4 h-4 text-emerald-300/80 shrink-0 mt-0.5" />
                                        <span>
                                            {[safeSettings?.district_state, safeSettings?.pin_code].filter(Boolean).join(' – ')}
                                        </span>
                                    </p>
                                )}
                            </div>

                            {safeSettings?.business_hours && (
                                <div className="rounded-xl bg-white/[0.04] border border-white/12 p-3.5 space-y-1.5 text-xs text-emerald-50/85">
                                    <p className="flex items-start gap-2">
                                        <Calendar className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                                        <span className="leading-snug">{safeSettings.business_hours}</span>
                                    </p>
                                    <p className="flex items-center gap-2 text-emerald-100/65">
                                        <Clock className="w-3.5 h-3.5 text-emerald-300/80 shrink-0" />
                                        <span>Open for Essential &amp; Counter Dispensing</span>
                                    </p>
                                </div>
                            )}

                            {safeSettings?.phone && (
                                <div className="pt-1 space-y-1">
                                    <p className="text-[11px] font-semibold text-emerald-100/60">Emergency / Direct</p>
                                    <a
                                        href={`tel:${safeSettings.phone}`}
                                        className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-50 hover:text-white transition"
                                    >
                                        <Phone className="w-3.5 h-3.5 text-emerald-300" />
                                        <span>{safeSettings.phone} (Support Desk)</span>
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Disclaimer Banner */}
                    <div className="rounded-xl bg-white/[0.04] border border-white/12 px-4 py-3 flex items-start sm:items-center gap-2.5 text-xs text-emerald-50/80 leading-relaxed">
                        <Info className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5 sm:mt-0" />
                        <span>{safeContents.footer_disclaimer}</span>
                    </div>

                    {/* Bottom Copyright Row */}
                    <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11.5px] text-emerald-100/55">
                        <p>
                            © {new Date().getFullYear()} {safeSettings?.pharmacy_name || 'Pharmacy'}. All rights reserved.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                            <Link href="/terms" className="hover:text-emerald-100 transition">
                                Terms of Service
                            </Link>
                            <span className="text-white/20">|</span>
                            <Link href="/privacy-policy" className="hover:text-emerald-100 transition">
                                Privacy Policy
                            </Link>
                            {safeSettings?.info_last_updated_at && (
                                <>
                                    <span className="text-white/20">|</span>
                                    <span>
                                        Information last updated:{' '}
                                        {new Date(safeSettings.info_last_updated_at).toLocaleDateString('en-IN', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                        })}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
