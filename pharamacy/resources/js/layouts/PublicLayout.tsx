import { Head, Link, router, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Mail, MapPin, Menu, Phone, Plus, Search, X } from 'lucide-react';
import { PropsWithChildren, useEffect, useRef, useState } from 'react';
import { PageTransition } from '@/components/MotionPrimitives';
import { RouteSkeleton } from '@/components/skeletons/PageSkeletons';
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
    const [pendingRoute, setPendingRoute] = useState<string | null>(null);
    const navTimerRef = useRef<number | null>(null);

    // Show route-matched skeleton only when cross-page navigation takes >120ms
    useEffect(() => {
        const currentPath = url.split('?')[0];
        const removeStart = router.on('start', (event) => {
            const visitUrl = event.detail?.visit?.url;
            if (!visitUrl) return;
            const targetPath = visitUrl.pathname;
            // Ignore same-page filter/sort/pagination queries & non-GET form submits
            if (event.detail?.visit?.method !== 'get' || targetPath === currentPath) return;

            if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
            navTimerRef.current = window.setTimeout(() => {
                setPendingRoute(targetPath);
                setMenuOpen(false);
            }, 120);
        });

        const stop = () => {
            if (navTimerRef.current) {
                window.clearTimeout(navTimerRef.current);
                navTimerRef.current = null;
            }
            setPendingRoute(null);
        };

        const removeFinish = router.on('finish', stop);

        return () => {
            removeStart();
            removeFinish();
            if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
        };
    }, [url]);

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
            <div style={{ backgroundColor: 'var(--p-primary)' }} className="text-white/95 text-[11px] sm:text-xs border-b border-white/15 print:hidden">
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8 h-9 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <span className="inline-flex items-center gap-1.5 font-medium text-white min-w-0">
                            <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" />
                            <span className="truncate">{safeContents.trust_dock_compliance_code}</span>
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
                                    <Phone className="w-3.5 h-3.5 shrink-0" />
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
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8 h-16 lg:h-20 flex items-center justify-between gap-3 sm:gap-4">
                    <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0 theme-focus rounded-xl">
                        {safeSettings?.logo_path ? (
                            <img
                                src={`/storage/${safeSettings.logo_path}`}
                                alt={safeSettings.pharmacy_name}
                                className="h-9 sm:h-11 lg:h-12 w-auto max-w-[165px] sm:max-w-[220px] object-contain"
                            />
                        ) : (
                            <>
                                <div
                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                    className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl text-white flex items-center justify-center font-bold text-sm lg:text-base shrink-0 shadow-xs"
                                >
                                    {initials}
                                </div>
                                <div className="min-w-0">
                                    <span
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="block font-bold text-base sm:text-lg lg:text-xl tracking-tight truncate text-slate-950"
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
                                    prefetch="hover"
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
                            prefetch="hover"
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
                            <div className="px-4 py-4 pb-6 space-y-1.5">
                                {navLinks.map((item) => {
                                    const active = url === item.href || (item.href !== '/' && url.startsWith(item.href));
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMenuOpen(false)}
                                            style={active ? { backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' } : undefined}
                                            className={`flex items-center justify-between min-h-[44px] px-4 py-2.5 rounded-xl text-[15px] ${
                                                active ? 'font-semibold' : 'font-medium text-slate-700 hover:bg-slate-100'
                                            }`}
                                        >
                                            <span>{item.label}</span>
                                            {active && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--p-primary)' }} />}
                                        </Link>
                                    );
                                })}

                                <div className="pt-3 mt-2 border-t border-slate-100 space-y-2.5">
                                    <Link
                                        href="/medicines"
                                        onClick={() => setMenuOpen(false)}
                                        style={{ backgroundColor: 'var(--p-primary)' }}
                                        className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-95 transition"
                                    >
                                        <Search className="w-4 h-4" />
                                        <span>{safeContents.header_stock_cta}</span>
                                    </Link>
                                    {safeSettings?.phone && (
                                        <a
                                            href={`tel:${safeSettings.phone}`}
                                            className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-sm font-semibold"
                                        >
                                            <Phone className="w-4 h-4 text-[var(--p-primary)]" />
                                            <span>Call {safeSettings.phone}</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        </motion.nav>
                    )}
                </AnimatePresence>
            </header>

            {/* Main */}
            <main id="main" className="flex-1">
                <AnimatePresence mode="wait" initial={false}>
                    {pendingRoute ? (
                        <motion.div
                            key={`skeleton-${pendingRoute}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.16 }}
                        >
                            <RouteSkeleton targetUrl={pendingRoute} />
                        </motion.div>
                    ) : (
                        <PageTransition pageKey={url.split('?')[0]}>{children}</PageTransition>
                    )}
                </AnimatePresence>
            </main>

            {/* Deep-Emerald Editorial Footer */}
            <footer
                style={{
                    background: 'linear-gradient(180deg, var(--p-primary-deep) 0%, var(--p-primary-darker) 100%)',
                }}
                className="text-slate-200 mt-4 print:hidden relative overflow-hidden"
            >
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-10 pb-8">
                    <div className="pb-8 sm:pb-10 grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-8 lg:gap-8">
                        {/* Column 1: Brand + About */}
                        <div className="col-span-2 lg:col-span-4 space-y-5">
                            {safeSettings?.logo_path ? (
                                <img
                                    src={`/storage/${safeSettings.logo_path}`}
                                    alt={safeSettings.pharmacy_name}
                                    className="h-12 w-auto max-w-[220px] object-contain rounded-xl bg-white p-1.5 shadow-sm"
                                />
                            ) : (
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-11 h-11 rounded-full bg-[var(--p-primary)] border border-white/20 flex items-center justify-center text-white/85 shrink-0">
                                        <Plus className="w-5 h-5 stroke-[2.5]" />
                                    </div>
                                    <div className="min-w-0">
                                        <p
                                            style={{ fontFamily: 'var(--font-display)' }}
                                            className="font-extrabold text-white text-xl leading-tight tracking-tight"
                                        >
                                            {safeSettings?.pharmacy_name || 'Sample Care Pharmacy'}
                                        </p>
                                        <p className="text-[13px] text-white/75 mt-0.5 leading-snug">
                                            {safeSettings?.pharmacy_name || 'Licensed Pharmacy'} • Verified Retail Medical Store
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2.5">
                                <h3 className="text-xs uppercase tracking-[0.12em] font-bold text-white/70">
                                    About {safeSettings?.pharmacy_name || 'Our Pharmacy'}
                                </h3>
                                <p className="text-[14.5px] leading-relaxed text-white/85 max-w-sm">
                                    {safeSettings?.about ||
                                        'A licensed retail medical store committed to regulatory transparency, genuine medicines, and qualified pharmacist supervision.'}
                                </p>
                            </div>
                        </div>

                        {/* Column 2: Quick Links */}
                        <div className="col-span-1 lg:col-span-2">
                            <h3 className="text-[11px] uppercase tracking-[0.12em] font-bold text-white/65 mb-3">
                                {safeContents.footer_quick_links_title || 'Quick Links'}
                            </h3>
                            <ul className="space-y-2.5 text-[14px]">
                                {navLinks.slice(0, 4).map((n) => (
                                    <li key={n.href}>
                                        <Link
                                            href={n.href}
                                            className="inline-flex items-start gap-2 text-white/85 hover:text-white transition leading-snug"
                                        >
                                            <span className="text-white/50 font-bold leading-snug shrink-0">+</span>
                                            <span>{n.label}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 3: Help & Legal */}
                        <div className="col-span-1 lg:col-span-2">
                            <h3 className="text-[11px] uppercase tracking-[0.12em] font-bold text-white/65 mb-3">
                                Help &amp; Legal
                            </h3>
                            <ul className="space-y-2.5 text-[14px]">
                                {navLinks.slice(4).map((n) => (
                                    <li key={n.href}>
                                        <Link
                                            href={n.href}
                                            className="inline-flex items-start gap-2 text-white/85 hover:text-white transition leading-snug"
                                        >
                                            <span className="text-white/50 font-bold leading-snug shrink-0">+</span>
                                            <span>{n.label}</span>
                                        </Link>
                                    </li>
                                ))}
                                <li>
                                    <Link
                                        href="/privacy-policy"
                                        className="inline-flex items-start gap-2 text-white/85 hover:text-white transition leading-snug"
                                    >
                                        <span className="text-white/50 font-bold leading-snug shrink-0">+</span>
                                        <span>{safeContents.footer_legal_privacy || 'Privacy Policy'}</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/terms"
                                        className="inline-flex items-start gap-2 text-white/85 hover:text-white transition leading-snug"
                                    >
                                        <span className="text-white/50 font-bold leading-snug shrink-0">+</span>
                                        <span>{safeContents.footer_legal_terms || 'Terms & Conditions'}</span>
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Column 4: Store Info & Hours */}
                        <div className="col-span-2 lg:col-span-4 rounded-2xl bg-white/[0.06] lg:bg-transparent border border-white/10 lg:border-0 p-4 lg:p-0">
                            <h3 className="text-[11px] uppercase tracking-[0.12em] font-bold text-white/65 mb-3">
                                Store Info &amp; Hours
                            </h3>
                            <div className="space-y-2.5 text-[13.5px] sm:text-[14px] text-white/85">
                                {(() => {
                                    const fullAddress = [
                                        safeSettings?.address_line_1,
                                        safeSettings?.address_line_2,
                                        [safeSettings?.district_state, safeSettings?.pin_code].filter(Boolean).join(' – '),
                                    ]
                                        .filter(Boolean)
                                        .join(', ');
                                    if (!fullAddress) return null;
                                    return (
                                        <p className="flex items-start gap-2.5 leading-snug">
                                            <MapPin className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                                            <span>{fullAddress}</span>
                                        </p>
                                    );
                                })()}
                                {safeSettings?.phone && (
                                    <a
                                        href={`tel:${safeSettings.phone}`}
                                        className="flex items-center gap-2.5 hover:text-white transition"
                                    >
                                        <Phone className="w-4 h-4 text-white/80 shrink-0" />
                                        <span>{safeSettings.phone}</span>
                                    </a>
                                )}
                                {safeSettings?.email && (
                                    <a
                                        href={`mailto:${safeSettings.email}`}
                                        className="flex items-center gap-2.5 hover:text-white transition"
                                    >
                                        <Mail className="w-4 h-4 text-white/80 shrink-0" />
                                        <span className="truncate">{safeSettings.email}</span>
                                    </a>
                                )}
                                {safeSettings?.business_hours && (
                                    <p className="flex items-start gap-2.5 leading-snug">
                                        <Clock className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                                        <span>{safeSettings.business_hours}</span>
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Bottom Copyright Row */}
                    <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-center sm:text-left text-xs sm:text-[13px] text-white/70">
                        <p>
                            © {new Date().getFullYear()} {safeSettings?.pharmacy_name || 'Pharmacy'}. All rights reserved.
                        </p>
                        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-1">
                            <Link href="/terms" className="hover:text-white transition">
                                Terms of Service
                            </Link>
                            <span className="text-white/20">|</span>
                            <Link href="/privacy-policy" className="hover:text-white transition">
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
