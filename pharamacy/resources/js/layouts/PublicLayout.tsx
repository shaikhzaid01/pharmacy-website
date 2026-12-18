import { Head, Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Clock, Mail, Menu, Phone, Search, ShieldCheck, X } from 'lucide-react';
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

            {/* 4-Column Editorial Footer */}
            <footer style={{ backgroundColor: 'var(--p-secondary)' }} className="text-slate-200 mt-8 print:hidden">
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-14 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-4 space-y-4">
                        <div className="flex items-center gap-2.5">
                            <ShieldCheck className="w-5 h-5 shrink-0" style={{ color: 'var(--p-accent)' }} />
                            <span style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-white text-lg">
                                {safeSettings?.pharmacy_name}
                            </span>
                        </div>
                        <p className="text-[15px] leading-relaxed text-slate-300 max-w-sm">{safeSettings?.about}</p>
                        {safeContents.trust_dock_compliance_code && (
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-mono text-slate-200">
                                <span>{safeContents.trust_dock_compliance_code}</span>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-2">
                        <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-4">
                            {safeContents.footer_quick_links_title}
                        </h3>
                        <ul className="space-y-2.5 text-[15px]">
                            {navLinks.map((n) => (
                                <li key={n.href}>
                                    <Link href={n.href} className="text-slate-300 hover:text-white transition">
                                        {n.label}
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link href="/privacy-policy" className="text-slate-300 hover:text-white transition">
                                    {safeContents.footer_legal_privacy}
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="text-slate-300 hover:text-white transition">
                                    {safeContents.footer_legal_terms}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="lg:col-span-3">
                        <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-4">
                            {safeContents.footer_license_title}
                        </h3>
                        {primaryLicense ? (
                            <div className="text-[15px] space-y-2 text-slate-300">
                                <p className="text-white font-mono font-semibold">{primaryLicense.license_number}</p>
                                <p>{primaryLicense.license_type}</p>
                                <Link
                                    href="/license-details"
                                    style={{ color: 'var(--p-accent)' }}
                                    className="inline-flex items-center gap-1 font-medium hover:underline pt-1"
                                >
                                    <span>View all license records</span>
                                    <ArrowUpRight className="w-4 h-4" />
                                </Link>
                            </div>
                        ) : (
                            <p className="text-[15px] text-slate-400">License details updating.</p>
                        )}
                        {isEnabled('footer_grievance') && safeSettings?.grievance_officer_name && (
                            <div className="mt-5 pt-4 border-t border-white/10 text-sm text-slate-300 space-y-1">
                                <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                                    {safeContents.legal_grievance_title}
                                </p>
                                <p className="text-white font-medium">{safeSettings.grievance_officer_name}</p>
                                {safeSettings.grievance_officer_phone && <p>{safeSettings.grievance_officer_phone}</p>}
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-3">
                        <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-4">
                            {safeContents.footer_contact_title}
                        </h3>
                        <div className="text-[15px] space-y-1.5 text-slate-300">
                            <p>{safeSettings?.address_line_1}</p>
                            {safeSettings?.address_line_2 && <p>{safeSettings.address_line_2}</p>}
                            <p>
                                {safeSettings?.district_state} - {safeSettings?.pin_code}
                            </p>
                            <p className="pt-2 text-white font-medium">{safeSettings?.business_hours}</p>
                            {safeSettings?.phone && (
                                <p className="pt-1">
                                    <a href={`tel:${safeSettings.phone}`} style={{ color: 'var(--p-accent)' }} className="font-semibold hover:underline">
                                        {safeSettings.phone}
                                    </a>
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10">
                    <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-6 space-y-4">
                        <p className="text-sm text-slate-300 bg-white/5 rounded-xl px-4 py-3 border border-white/10 leading-relaxed">
                            {safeContents.footer_disclaimer}
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-slate-400">
                            <p>
                                © {new Date().getFullYear()} {safeSettings?.pharmacy_name}. All rights reserved.
                            </p>
                            {safeSettings?.info_last_updated_at && (
                                <p>
                                    Information last updated:{' '}
                                    {new Date(safeSettings.info_last_updated_at).toLocaleDateString('en-IN', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                    })}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
