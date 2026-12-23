import { Head, Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    FileBadge,
    Inbox,
    LayoutDashboard,
    LogOut,
    Mail,
    Menu,
    Palette,
    Pill,
    QrCode,
    Sparkles,
    Users,
    X,
} from 'lucide-react';
import { PropsWithChildren, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getThemeCssVars } from '@/lib/palettes';

interface AdminLayoutProps extends PropsWithChildren {
    title: string;
}

const SIDEBAR_STORAGE_KEY = 'admin_sidebar_collapsed';
const SIDEBAR_GRADIENT =
    'linear-gradient(180deg, #109675 0%, #0a6e58 38%, #043228 74%, #021410 100%)';

// Persisted across Inertia page remounts so the white cutout glides smoothly between tabs
let lastIndicatorTop: number | null = null;
let lastIndicatorHeight: number | null = null;
let lastCollapsedState: boolean | null = null;

const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Inquiries Inbox', href: '/admin/inquiries', icon: Inbox, showUnreadBadge: true },
    { label: 'Profile & Premises', href: '/admin/profile', icon: Building2 },
    { label: 'Licenses', href: '/admin/licenses', icon: FileBadge },
    { label: 'Pharmacists', href: '/admin/pharmacists', icon: Users },
    { label: 'Medicines & Stock', href: '/admin/medicines', icon: Pill },
    { label: 'Appearance & CMS', href: '/admin/appearance', icon: Palette },
    { label: 'Brands & Who We Are', href: '/admin/brands', icon: Sparkles },
    { label: 'Mail Settings', href: '/admin/mail-settings', icon: Mail },
    { label: 'QR Code', href: '/admin/qr-code', icon: QrCode },
];

function readInitialCollapsed(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
}

export default function AdminLayout({ title, children }: AdminLayoutProps) {
    const { url, props } = usePage<{
        flash?: { success?: string; error?: string };
        pharmacyTheme?: any;
        unreadInquiriesCount?: number;
    }>();
    const [open, setOpen] = useState(false);
    const [collapsed, setCollapsed] = useState<boolean>(readInitialCollapsed);
    const [pendingHref, setPendingHref] = useState<string | null>(null);
    const navRef = useRef<HTMLElement | null>(null);
    const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
    const theme = props.pharmacyTheme;
    const unreadCount = Number(props.unreadInquiriesCount || 0);

    const cssVars = getThemeCssVars(theme);

    useEffect(() => {
        setPendingHref(null);
    }, [url]);

    const toggleCollapsed = () => {
        setCollapsed((prev) => {
            const next = !prev;
            try {
                window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
            } catch {
                // Ignore storage errors (private browsing / quota)
            }
            return next;
        });
    };

    const effectiveUrl = pendingHref ?? url;
    const isItemActive = (href: string) =>
        effectiveUrl === href ||
        (href === '/admin/dashboard' && effectiveUrl === '/admin') ||
        (href !== '/admin/dashboard' && effectiveUrl.startsWith(href));

    const activeIndex = navItems.findIndex((item) => isItemActive(item.href));

    const [indicator, setIndicator] = useState<{
        top: number;
        height: number;
        visible: boolean;
        animate: boolean;
    }>(() => ({
        top: lastIndicatorTop ?? 0,
        height: lastIndicatorHeight ?? (collapsed ? 44 : 46),
        visible: activeIndex >= 0 && lastIndicatorTop !== null,
        animate: false,
    }));

    useLayoutEffect(() => {
        const el = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
        if (!el) {
            setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
            return;
        }

        const nextTop = el.offsetTop;
        const nextHeight = el.offsetHeight;
        const shouldSlide =
            lastIndicatorTop !== null &&
            lastCollapsedState === collapsed &&
            (lastIndicatorTop !== nextTop || lastIndicatorHeight !== nextHeight);

        if (shouldSlide) {
            // Start from previous tab coordinates, then glide on next animation frame
            setIndicator({
                top: lastIndicatorTop as number,
                height: lastIndicatorHeight ?? nextHeight,
                visible: true,
                animate: false,
            });
            const raf = window.requestAnimationFrame(() => {
                lastIndicatorTop = nextTop;
                lastIndicatorHeight = nextHeight;
                lastCollapsedState = collapsed;
                setIndicator({
                    top: nextTop,
                    height: nextHeight,
                    visible: true,
                    animate: true,
                });
            });
            return () => window.cancelAnimationFrame(raf);
        }

        lastIndicatorTop = nextTop;
        lastIndicatorHeight = nextHeight;
        lastCollapsedState = collapsed;
        setIndicator({
            top: nextTop,
            height: nextHeight,
            visible: true,
            animate: false,
        });
    }, [activeIndex, collapsed]);

    useEffect(() => {
        const navEl = navRef.current;
        if (!navEl || typeof ResizeObserver === 'undefined') return;

        const observer = new ResizeObserver(() => {
            const el = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
            if (!el) return;
            const nextTop = el.offsetTop;
            const nextHeight = el.offsetHeight;
            lastIndicatorTop = nextTop;
            lastIndicatorHeight = nextHeight;
            lastCollapsedState = collapsed;
            setIndicator({
                top: nextTop,
                height: nextHeight,
                visible: true,
                animate: false,
            });
        });

        observer.observe(navEl);
        return () => observer.disconnect();
    }, [activeIndex, collapsed]);

    const renderBrandLogo = (mode: 'expanded' | 'collapsed' | 'mobile') => {
        if (theme?.logo_path) {
            if (mode === 'collapsed') {
                return (
                    <div className="inline-flex items-center justify-center rounded-lg bg-white/95 p-1 shadow-sm max-w-[60px]">
                        <img
                            src={`/storage/${theme.logo_path}`}
                            alt={theme.pharmacy_name || 'Pharmacy Admin'}
                            className="max-h-9 w-auto max-w-full object-contain"
                        />
                    </div>
                );
            }
            if (mode === 'mobile') {
                return (
                    <div className="inline-flex items-center justify-center rounded-lg bg-white/95 px-2 py-1 shadow-sm shrink-0">
                        <img
                            src={`/storage/${theme.logo_path}`}
                            alt={theme.pharmacy_name || 'Pharmacy Admin'}
                            className="h-7 w-auto max-w-[130px] object-contain"
                        />
                    </div>
                );
            }
            return (
                <div className="inline-flex items-center justify-center rounded-xl bg-white/95 px-2.5 py-1.5 shadow-sm max-w-full">
                    <img
                        src={`/storage/${theme.logo_path}`}
                        alt={theme.pharmacy_name || 'Pharmacy Admin'}
                        className="max-h-10 w-auto max-w-[168px] object-contain"
                    />
                </div>
            );
        }

        const sizeClass = mode === 'mobile' ? 'w-8 h-8' : mode === 'collapsed' ? 'w-11 h-11' : 'w-10 h-10';
        return (
            <div
                className={`${sizeClass} rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm`}
            >
                Rx
            </div>
        );
    };

    return (
        <div
            style={{ ...cssVars, backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
            className="min-h-dvh font-sans text-[15px] flex flex-col lg:flex-row antialiased"
        >
            <Head title={title ? `${title} | ${theme?.pharmacy_name || 'Pharmacy Admin'}` : theme?.pharmacy_name || 'Pharmacy Admin'}>
                {theme?.favicon_path && <link rel="icon" href={`/storage/${theme.favicon_path}`} />}
            </Head>

            {/* Mobile Topbar */}
            <header
                style={{ background: 'linear-gradient(90deg, #0d8568 0%, #064739 100%)' }}
                className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-white/15 px-5 py-3 text-white shadow-sm"
            >
                <div className="flex items-center gap-2.5 min-w-0">
                    {renderBrandLogo('mobile')}
                    {!theme?.logo_path && (
                        <span style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-base text-white truncate">
                            {theme?.pharmacy_name || 'Pharmacy Admin'}
                        </span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white transition"
                    aria-label="Toggle menu"
                    aria-expanded={open}
                >
                    {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </header>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {open && (
                    <motion.aside
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        style={{ background: SIDEBAR_GRADIENT }}
                        className="lg:hidden overflow-hidden border-b border-white/15 shadow-lg text-white"
                    >
                        <div className="flex flex-col p-4 space-y-4">
                            <nav aria-label="Mobile admin navigation" className="space-y-1.5">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    const active = isItemActive(item.href);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setOpen(false)}
                                            className={`flex items-center gap-3 px-4 min-h-[44px] rounded-full text-[15px] transition-colors ${
                                                active
                                                    ? 'bg-white text-[#0b2e26] font-bold shadow-sm'
                                                    : 'bg-white/[0.06] hover:bg-white/[0.14] text-white/90 font-medium'
                                            }`}
                                        >
                                            <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#0a6e58]' : 'text-white/85'}`} />
                                            <span className="truncate">{item.label}</span>
                                            {item.showUnreadBadge && unreadCount > 0 && (
                                                <span
                                                    className={`ml-auto inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 ${
                                                        active ? 'bg-[#0a6e58] text-white' : 'bg-white text-[#0a6e58]'
                                                    }`}
                                                >
                                                    {unreadCount > 99 ? '99+' : unreadCount}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </nav>

                            <div className="pt-3 border-t border-white/10 space-y-1.5">
                                <a
                                    href="/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-between px-4 min-h-[44px] rounded-full text-[15px] font-medium text-white/85 hover:text-white hover:bg-white/[0.1] transition"
                                >
                                    <span>View Live Site</span>
                                    <ExternalLink className="w-4 h-4 text-white/60" />
                                </a>
                                <Link
                                    href="/admin/logout"
                                    method="post"
                                    as="button"
                                    className="w-full flex items-center gap-2.5 px-4 min-h-[44px] rounded-full text-[15px] font-medium text-white/85 hover:text-rose-200 hover:bg-rose-500/20 transition cursor-pointer"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Logout</span>
                                </Link>
                            </div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Desktop Emerald Gradient Sidebar */}
            <aside
                style={{
                    background: SIDEBAR_GRADIENT,
                    boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.12)',
                }}
                className={`hidden lg:flex shrink-0 sticky top-0 h-dvh flex-col justify-between text-white transition-all duration-300 ease-in-out z-20 ${
                    collapsed ? 'w-[80px]' : 'w-[260px]'
                }`}
            >
                <div className="flex flex-col flex-1 min-h-0">
                    {/* Top Brand Header + Collapse Toggle */}
                    <div
                        className={`pt-5 pb-4 ${
                            collapsed ? 'flex flex-col items-center gap-3 px-2' : 'pl-5 pr-4 space-y-2.5'
                        }`}
                    >
                        {collapsed ? (
                            <>
                                {renderBrandLogo('collapsed')}
                                <button
                                    type="button"
                                    onClick={toggleCollapsed}
                                    title="Expand sidebar"
                                    aria-label="Expand sidebar"
                                    className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white backdrop-blur-sm flex items-center justify-center shrink-0 transition cursor-pointer"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </>
                        ) : (
                            <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    {renderBrandLogo('expanded')}
                                </div>
                                <button
                                    type="button"
                                    onClick={toggleCollapsed}
                                    title="Collapse sidebar"
                                    aria-label="Collapse sidebar"
                                    className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white backdrop-blur-sm flex items-center justify-center shrink-0 transition cursor-pointer"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Desktop Navigation */}
                    <nav
                        ref={navRef}
                        aria-label="Admin navigation"
                        className={`relative flex-1 overflow-y-auto overflow-x-hidden py-6 ${
                            collapsed ? 'flex flex-col items-center gap-2 px-2' : 'space-y-1.5 pl-4 pr-0'
                        }`}
                    >
                        {/* Single sliding white cutout / circular indicator */}
                        {indicator.visible && (
                            <div
                                aria-hidden="true"
                                style={{
                                    height: `${indicator.height}px`,
                                    transform: `translate3d(0, ${indicator.top}px, 0)`,
                                    backgroundColor: collapsed ? '#ffffff' : 'var(--p-bg, #ffffff)',
                                }}
                                className={`pointer-events-none absolute top-0 z-0 ${
                                    indicator.animate ? 'admin-nav-slider' : ''
                                } ${
                                    collapsed
                                        ? 'left-1/2 -ml-[22px] w-11 rounded-full shadow-md'
                                        : 'left-4 right-0 rounded-l-full'
                                }`}
                            >
                                {!collapsed && (
                                    <>
                                        {/* Top concave inverted corner curve */}
                                        <svg
                                            aria-hidden="true"
                                            viewBox="0 0 20 20"
                                            className="pointer-events-none absolute -top-5 right-0 w-5 h-5"
                                        >
                                            <path
                                                d="M20 0 A20 20 0 0 1 0 20 L20 20 Z"
                                                style={{ fill: 'var(--p-bg, #ffffff)' }}
                                            />
                                        </svg>
                                        {/* Bottom concave inverted corner curve */}
                                        <svg
                                            aria-hidden="true"
                                            viewBox="0 0 20 20"
                                            className="pointer-events-none absolute -bottom-5 right-0 w-5 h-5"
                                        >
                                            <path
                                                d="M0 0 A20 20 0 0 1 20 20 L20 0 Z"
                                                style={{ fill: 'var(--p-bg, #ffffff)' }}
                                            />
                                        </svg>
                                    </>
                                )}
                            </div>
                        )}

                        {navItems.map((item, idx) => {
                            const Icon = item.icon;
                            const active = isItemActive(item.href);

                            if (collapsed) {
                                return (
                                    <Link
                                        key={item.href}
                                        ref={(el) => {
                                            itemRefs.current[idx] = el as HTMLAnchorElement | null;
                                        }}
                                        href={item.href}
                                        onClick={() => setPendingHref(item.href)}
                                        title={item.label}
                                        aria-label={item.label}
                                        className={`relative z-10 w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-200 ${
                                            active
                                                ? 'text-[#0b2e26]'
                                                : 'bg-white/[0.06] hover:bg-white/[0.14] text-white/90'
                                        }`}
                                    >
                                        <Icon className="w-[18px] h-[18px] shrink-0" />
                                        {item.showUnreadBadge && unreadCount > 0 && (
                                            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#0a6e58] text-[10px] font-bold flex items-center justify-center shadow-sm tabular-nums">
                                                {unreadCount > 9 ? '9+' : unreadCount}
                                            </span>
                                        )}
                                    </Link>
                                );
                            }

                            return (
                                <Link
                                    key={item.href}
                                    ref={(el) => {
                                        itemRefs.current[idx] = el as HTMLAnchorElement | null;
                                    }}
                                    href={item.href}
                                    onClick={() => setPendingHref(item.href)}
                                    className={`relative z-10 flex items-center gap-3 pl-4 min-h-[46px] text-[14px] transition-colors duration-200 ${
                                        active
                                            ? 'rounded-l-full text-[#0b2e26] font-bold pr-5'
                                            : 'mr-4 pr-4 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-white/90 font-medium'
                                    }`}
                                >
                                    <Icon
                                        className={`w-[18px] h-[18px] shrink-0 transition-colors duration-200 ${
                                            active ? 'text-[#0a6e58]' : 'text-white/85'
                                        }`}
                                    />
                                    <span className="truncate">{item.label}</span>
                                    {item.showUnreadBadge && unreadCount > 0 && (
                                        <span
                                            className={`ml-auto inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 transition-colors duration-200 ${
                                                active
                                                    ? 'bg-[#0a6e58] text-white'
                                                    : 'bg-white text-[#0a6e58]'
                                            }`}
                                        >
                                            {unreadCount > 99 ? '99+' : unreadCount}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Desktop Footer Actions */}
                <div
                    className={`border-t border-white/10 py-4 space-y-1.5 ${
                        collapsed ? 'flex flex-col items-center px-2' : 'px-4'
                    }`}
                >
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        title="View Live Site"
                        aria-label="View Live Site"
                        className={`flex items-center rounded-full text-[14px] font-medium text-white/80 hover:text-white hover:bg-white/[0.1] transition ${
                            collapsed ? 'w-11 h-11 justify-center' : 'justify-between px-4 min-h-[42px]'
                        }`}
                    >
                        {collapsed ? (
                            <ExternalLink className="w-[18px] h-[18px]" />
                        ) : (
                            <>
                                <span>View Live Site</span>
                                <ExternalLink className="w-4 h-4 text-white/60" />
                            </>
                        )}
                    </a>
                    <Link
                        href="/admin/logout"
                        method="post"
                        as="button"
                        title="Logout"
                        aria-label="Logout"
                        className={`flex items-center rounded-full text-[14px] font-medium text-white/80 hover:text-rose-200 hover:bg-rose-500/20 transition cursor-pointer ${
                            collapsed ? 'w-11 h-11 justify-center' : 'w-full gap-2.5 px-4 min-h-[42px]'
                        }`}
                    >
                        <LogOut className="w-[18px] h-[18px] shrink-0" />
                        {!collapsed && <span>Logout</span>}
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 bg-[#f3f6f5]">
                <header
                    className="hidden lg:flex items-center justify-between px-8 h-[68px] bg-white/95 border-b border-slate-200/80 backdrop-blur-md sticky top-0 z-10 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                    <div className="flex items-center gap-2 text-sm min-w-0">
                        <Link
                            href="/admin/dashboard"
                            className="text-slate-500 hover:text-[#0a6e58] font-medium transition shrink-0"
                        >
                            Admin
                        </Link>
                        <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                        <h1
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-[15px] font-semibold text-slate-900 truncate"
                        >
                            {title}
                        </h1>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0a6e58]/[0.08] border border-[#0a6e58]/15 text-xs font-medium text-[#0a6e58]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#109675]" />
                            {theme?.pharmacy_name || 'Pharmacy Admin'}
                        </span>
                        <a
                            href="/"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 h-9 rounded-full border border-slate-200/90 bg-slate-50/80 text-slate-700 hover:bg-white hover:border-[#0a6e58]/30 hover:text-[#0a6e58] shadow-2xs transition"
                        >
                            <span>Open Public Portal</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                    </div>
                </header>

                <main className="flex-1 p-5 sm:p-8 lg:px-8 lg:py-7 max-w-[1360px] w-full mx-auto">
                    <h1 style={{ fontFamily: 'var(--font-display)' }} className="lg:hidden text-2xl font-bold text-slate-950 mb-6">
                        {title}
                    </h1>

                    {props.flash?.success && (
                        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-[15px] font-medium text-emerald-800 flex items-center gap-2.5">
                            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
                            <span>{props.flash.success}</span>
                        </div>
                    )}

                    {props.flash?.error && (
                        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-[15px] font-medium text-red-800 flex items-center gap-2.5">
                            <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
                            <span>{props.flash.error}</span>
                        </div>
                    )}

                    <div key={url.split('?')[0]} className="admin-tab-enter">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
