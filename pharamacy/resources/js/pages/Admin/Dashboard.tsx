import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    ExternalLink,
    FileBadge,
    Globe,
    Inbox,
    Mail,
    Palette,
    Pill,
    QrCode,
    ShieldCheck,
    Sparkles,
    Users,
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';

interface DashboardProps {
    settings: {
        pharmacy_name: string;
        is_published: boolean;
        stock_last_updated_at: string | null;
    };
    primaryLicense: { license_number: string; expiry_date: string } | null;
    activePharmacistsCount: number;
    totalMedicinesCount: number;
    expiringLicenses: Array<{ id: number; title: string; license_number: string; expiry_date: string }>;
    stockDaysOld: number | null;
}

const SHORTCUTS = [
    {
        title: 'Medicines & Stock',
        desc: 'Add, edit, or import CSV inventory',
        href: '/admin/medicines',
        icon: Pill,
    },
    {
        title: 'Drug Licenses',
        desc: 'Manage Form 20/21 & certificates',
        href: '/admin/licenses',
        icon: FileBadge,
    },
    {
        title: 'Pharmacists',
        desc: 'Appointed team & certificates',
        href: '/admin/pharmacists',
        icon: Users,
    },
    {
        title: 'Inquiries Inbox',
        desc: 'View & reply to patient requests',
        href: '/admin/inquiries',
        icon: Inbox,
    },
    {
        title: 'Profile & SEO',
        desc: 'Address, logo, legal & Google SEO',
        href: '/admin/profile',
        icon: Building2,
    },
    {
        title: 'Appearance & CMS',
        desc: 'Theme colors, banner & page text',
        href: '/admin/appearance',
        icon: Palette,
    },
    {
        title: 'Brands & Who We Are',
        desc: 'Showcase section & partner logos',
        href: '/admin/brands',
        icon: Sparkles,
    },
    {
        title: 'Counter QR Sticker',
        desc: 'Print or download store standee',
        href: '/admin/qr-code',
        icon: QrCode,
    },
];

export default function AdminDashboard({
    settings,
    primaryLicense,
    activePharmacistsCount,
    totalMedicinesCount,
    expiringLicenses,
    stockDaysOld,
}: DashboardProps) {
    const isFresh = stockDaysOld !== null && stockDaysOld < 7;
    const readinessItems = [
        { label: 'Public website published', ok: settings.is_published },
        { label: 'Primary drug license set', ok: Boolean(primaryLicense) },
        { label: 'Active pharmacist appointed', ok: activePharmacistsCount > 0 },
        { label: 'Stock synced this week', ok: isFresh },
    ];
    const readyCount = readinessItems.filter((r) => r.ok).length;

    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard" />

            {/* Top Welcome & Publish Status Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 mb-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                            settings.is_published
                                ? 'bg-[#0a6e58]/10 text-[#0a6e58]'
                                : 'bg-amber-50 text-amber-600'
                        }`}
                    >
                        <Globe className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-xl font-bold text-slate-900 truncate"
                            >
                                {settings.pharmacy_name}
                            </h2>
                            <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    settings.is_published
                                        ? 'bg-[#0a6e58]/10 text-[#0a6e58]'
                                        : 'bg-amber-50 text-amber-700'
                                }`}
                            >
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        settings.is_published ? 'bg-[#109675]' : 'bg-amber-500'
                                    }`}
                                />
                                {settings.is_published ? 'Published (Live)' : 'Draft'}
                            </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5">
                            Manage your pharmacy transparency portal, live medicine stock, and patient inquiries.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold transition"
                    >
                        <span>View Live Site</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                        type="button"
                        onClick={() => router.post('/admin/toggle-publish')}
                        style={
                            !settings.is_published
                                ? { background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }
                                : undefined
                        }
                        className={`h-10 px-5 rounded-full text-xs font-semibold transition cursor-pointer ${
                            settings.is_published
                                ? 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                                : 'text-white shadow-sm hover:opacity-95'
                        }`}
                    >
                        {settings.is_published ? 'Unpublish Website' : 'Publish Website'}
                    </button>
                </div>
            </div>

            {/* 4 KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Link
                    href="/admin/licenses"
                    className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-[#0a6e58]/40 transition"
                >
                    <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">
                        <span>Primary License</span>
                        <span className="w-8 h-8 rounded-xl bg-[#0a6e58]/10 text-[#0a6e58] flex items-center justify-center">
                            <FileBadge className="w-4 h-4" />
                        </span>
                    </div>
                    <p className="text-[15px] font-mono font-bold text-slate-900 truncate">
                        {primaryLicense ? primaryLicense.license_number : 'Not Set'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 group-hover:text-[#0a6e58] transition inline-flex items-center gap-1">
                        Manage licenses <ArrowUpRight className="w-3 h-3" />
                    </p>
                </Link>

                <Link
                    href="/admin/pharmacists"
                    className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-[#0a6e58]/40 transition"
                >
                    <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">
                        <span>Active Pharmacists</span>
                        <span className="w-8 h-8 rounded-xl bg-[#0a6e58]/10 text-[#0a6e58] flex items-center justify-center">
                            <Users className="w-4 h-4" />
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 tabular-nums leading-none">
                        {activePharmacistsCount}
                    </p>
                    <p className="text-xs text-slate-500 mt-2 group-hover:text-[#0a6e58] transition inline-flex items-center gap-1">
                        View roster <ArrowUpRight className="w-3 h-3" />
                    </p>
                </Link>

                <Link
                    href="/admin/medicines"
                    className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-[#0a6e58]/40 transition"
                >
                    <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">
                        <span>Total Medicines</span>
                        <span className="w-8 h-8 rounded-xl bg-[#0a6e58]/10 text-[#0a6e58] flex items-center justify-center">
                            <Pill className="w-4 h-4" />
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 tabular-nums leading-none">
                        {totalMedicinesCount}
                    </p>
                    <p className="text-xs text-slate-500 mt-2 group-hover:text-[#0a6e58] transition inline-flex items-center gap-1">
                        Open inventory <ArrowUpRight className="w-3 h-3" />
                    </p>
                </Link>

                <Link
                    href="/admin/medicines"
                    className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-[#0a6e58]/40 transition"
                >
                    <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">
                        <span>Stock Freshness</span>
                        <span
                            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                stockDaysOld !== null && stockDaysOld >= 7
                                    ? 'bg-amber-50 text-amber-600'
                                    : 'bg-[#0a6e58]/10 text-[#0a6e58]'
                            }`}
                        >
                            <ShieldCheck className="w-4 h-4" />
                        </span>
                    </div>
                    <p
                        className={`text-lg font-bold tabular-nums ${
                            stockDaysOld !== null && stockDaysOld >= 7 ? 'text-amber-600' : 'text-slate-900'
                        }`}
                    >
                        {stockDaysOld === null
                            ? 'Never Updated'
                            : stockDaysOld === 0
                              ? 'Updated Today'
                              : `${stockDaysOld} days ago`}
                    </p>
                    <p className="text-xs text-slate-500 mt-1.5 group-hover:text-[#0a6e58] transition inline-flex items-center gap-1">
                        Update stock <ArrowUpRight className="w-3 h-3" />
                    </p>
                </Link>
            </div>

            {/* Compliance Alerts */}
            {(expiringLicenses.length > 0 || (stockDaysOld !== null && stockDaysOld >= 7)) && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-6 space-y-2">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Compliance Alerts</span>
                    </div>
                    {expiringLicenses.map((lic) => (
                        <p key={lic.id} className="text-xs text-amber-800">
                            License <span className="font-mono font-semibold">{lic.license_number}</span> ({lic.title}) expires on {lic.expiry_date}.
                        </p>
                    ))}
                    {stockDaysOld !== null && stockDaysOld >= 7 && (
                        <p className="text-xs text-amber-800">
                            Medicine stock has not been updated in {stockDaysOld} days. FSDA recommends weekly updates.
                        </p>
                    )}
                </div>
            )}

            {/* Main 2-Column Widgets: Shortcuts + Portal Readiness */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Quick Shortcuts Grid */}
                <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[16px] font-bold text-slate-900"
                            >
                                Quick Shortcuts
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">Jump straight to any section of your admin panel.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {SHORTCUTS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="group flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#f4f6f5]/70 border border-slate-200/70 hover:bg-white hover:border-[#0a6e58]/40 transition"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 text-[#0a6e58] flex items-center justify-center shrink-0 group-hover:bg-[#0a6e58]/10 transition">
                                            <Icon className="w-4 h-4" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                                            <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                                        </div>
                                    </div>
                                    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#0a6e58] shrink-0 transition" />
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Right Widgets: Readiness Checklist + Mail Shortcut */}
                <aside className="lg:col-span-4 space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4">
                        <div className="flex items-center justify-between">
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[15px] font-bold text-slate-900"
                            >
                                Portal Readiness
                            </h3>
                            <span className="text-xs font-bold text-[#0a6e58] bg-[#0a6e58]/10 px-2.5 py-0.5 rounded-full tabular-nums">
                                {readyCount}/{readinessItems.length}
                            </span>
                        </div>

                        <div className="w-full h-2 rounded-full bg-[#f4f6f5] overflow-hidden">
                            <div
                                className="h-full rounded-full bg-[#0a6e58] transition-all"
                                style={{ width: `${(readyCount / readinessItems.length) * 100}%` }}
                            />
                        </div>

                        <div className="space-y-2.5 pt-1">
                            {readinessItems.map((item) => (
                                <div key={item.label} className="flex items-center gap-2.5 text-xs">
                                    <CheckCircle2
                                        className={`w-4 h-4 shrink-0 ${item.ok ? 'text-[#0a6e58]' : 'text-slate-300'}`}
                                    />
                                    <span className={item.ok ? 'text-slate-800 font-medium' : 'text-slate-400'}>
                                        {item.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Link
                        href="/admin/mail-settings"
                        className="block bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-[#0a6e58]/40 transition"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="w-9 h-9 rounded-xl bg-[#0a6e58]/10 text-[#0a6e58] flex items-center justify-center shrink-0">
                                    <Mail className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-slate-900 truncate">SMTP Email Alerts</p>
                                    <p className="text-[11px] text-slate-500 truncate">Configure real-time notifications</p>
                                </div>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                    </Link>
                </aside>
            </div>
        </AdminLayout>
    );
}
