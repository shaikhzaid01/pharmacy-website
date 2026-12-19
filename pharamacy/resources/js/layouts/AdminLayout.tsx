import { Head, Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    ExternalLink,
    FileBadge,
    Inbox,
    LayoutDashboard,
    LogOut,
    Menu,
    Palette,
    Pill,
    QrCode,
    Users,
    X,
} from 'lucide-react';
import { PropsWithChildren, useState } from 'react';
import { PageTransition } from '@/components/MotionPrimitives';
import { getThemeCssVars } from '@/lib/palettes';

interface AdminLayoutProps extends PropsWithChildren {
    title: string;
}

const navItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Inquiries Inbox', href: '/admin/inquiries', icon: Inbox, showUnreadBadge: true },
    { label: 'Profile & Premises', href: '/admin/profile', icon: Building2 },
    { label: 'Licenses', href: '/admin/licenses', icon: FileBadge },
    { label: 'Pharmacists', href: '/admin/pharmacists', icon: Users },
    { label: 'Medicines & Stock', href: '/admin/medicines', icon: Pill },
    { label: 'Appearance & CMS', href: '/admin/appearance', icon: Palette },
    { label: 'Brands & Who We Are', href: '/admin/brands', icon: Palette },
    { label: 'QR Code', href: '/admin/qr-code', icon: QrCode },
];

export default function AdminLayout({ title, children }: AdminLayoutProps) {
    const { url, props } = usePage<{
        flash?: { success?: string; error?: string };
        pharmacyTheme?: any;
        unreadInquiriesCount?: number;
    }>();
    const [open, setOpen] = useState(false);
    const theme = props.pharmacyTheme;
    const unreadCount = Number(props.unreadInquiriesCount || 0);

    const cssVars = getThemeCssVars(theme);

    const SidebarContent = (
        <div className="flex flex-col justify-between h-full">
            <div className="p-5">
                <div className="hidden lg:flex items-center gap-3 px-2 py-3 mb-5 border-b border-slate-100">
                    {theme?.logo_path ? (
                        <img
                            src={`/storage/${theme.logo_path}`}
                            alt={theme.pharmacy_name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                    ) : (
                        <div
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs"
                        >
                            Rx
                        </div>
                    )}
                    <div className="min-w-0">
                        <p style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-base text-slate-950 truncate">
                            {theme?.pharmacy_name || 'Pharmacy Admin'}
                        </p>
                        <p className="text-xs text-slate-500">Pharmacist Admin Portal</p>
                    </div>
                </div>

                <nav aria-label="Admin navigation" className="space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = url === item.href || (item.href !== '/admin' && url.startsWith(item.href));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setOpen(false)}
                                style={active ? { color: 'var(--p-primary)' } : undefined}
                                className={`relative flex items-center gap-3 px-3.5 min-h-[44px] rounded-xl text-[15px] transition-colors theme-focus ${
                                    active ? 'font-semibold' : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
                                }`}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="admin-nav-active"
                                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                        style={{ backgroundColor: 'var(--p-primary-soft)' }}
                                        className="absolute inset-0 rounded-xl -z-10"
                                    />
                                )}
                                <Icon className="w-4 h-4 shrink-0" />
                                <span className="truncate">{item.label}</span>
                                {item.showUnreadBadge && unreadCount > 0 && (
                                    <span
                                        style={{ backgroundColor: 'var(--p-primary)' }}
                                        className="ml-auto inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-bold text-white tabular-nums shrink-0"
                                    >
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="p-5 border-t border-slate-100 space-y-1.5">
                <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between px-3.5 min-h-[44px] rounded-xl text-[15px] font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                    <span>View Live Site</span>
                    <ExternalLink className="w-4 h-4 text-slate-400" />
                </a>
                <Link
                    href="/admin/logout"
                    method="post"
                    as="button"
                    className="w-full flex items-center gap-2.5 px-3.5 min-h-[44px] rounded-xl text-[15px] font-medium text-red-600 hover:bg-red-50 transition"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                </Link>
            </div>
        </div>
    );

    return (
        <div
            style={{ ...cssVars, backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
            className="min-h-dvh font-sans text-[15px] flex flex-col lg:flex-row antialiased"
        >
            <Head title={title ? `${title} | ${theme?.pharmacy_name || 'Pharmacy Admin'}` : theme?.pharmacy_name || 'Pharmacy Admin'}>
                {theme?.favicon_path && <link rel="icon" href={`/storage/${theme.favicon_path}`} />}
            </Head>

            {/* Mobile Topbar */}
            <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-white/95 backdrop-blur-md border-b border-slate-200 px-5 py-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div
                        style={{ backgroundColor: 'var(--p-primary)' }}
                        className="w-8 h-8 rounded-lg text-white flex items-center justify-center font-bold text-sm shrink-0"
                    >
                        Rx
                    </div>
                    <span style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-base text-slate-950 truncate">
                        {theme?.pharmacy_name || 'Pharmacy Admin'}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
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
                        transition={{ duration: 0.2 }}
                        style={{ backgroundColor: 'var(--p-surface)' }}
                        className="lg:hidden overflow-hidden border-b border-slate-200 shadow-md"
                    >
                        {SidebarContent}
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Desktop Sidebar */}
            <aside
                style={{ backgroundColor: 'var(--p-surface)' }}
                className="hidden lg:flex w-72 shrink-0 border-r border-slate-200/80 min-h-dvh flex-col justify-between sticky top-0 h-dvh"
            >
                {SidebarContent}
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="hidden lg:flex items-center justify-between px-10 h-18 border-b border-slate-200/70 bg-white/75 backdrop-blur-md sticky top-0 z-20">
                    <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-bold text-slate-950">
                        {title}
                    </h1>
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold px-3.5 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
                    >
                        <span>Open Public Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                </header>

                <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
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

                    <PageTransition pageKey={url.split('?')[0]}>{children}</PageTransition>
                </main>
            </div>
        </div>
    );
}
