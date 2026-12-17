import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, FileBadge, Palette, Pill, QrCode, Users } from 'lucide-react';
import { BentoCard } from '@/components/MotionPrimitives';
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

export default function AdminDashboard({
    settings,
    primaryLicense,
    activePharmacistsCount,
    totalMedicinesCount,
    expiringLicenses,
    stockDaysOld,
}: DashboardProps) {
    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard" />

            {/* Status & Publish Gate Banner */}
            <BentoCard hover={false} className="p-6 sm:p-7 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3.5">
                    <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                            settings.is_published ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                        }`}
                    >
                        <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <p className="text-base font-bold text-slate-950">
                                Website Status: {settings.is_published ? 'Published (Live)' : 'Draft (Unpublished)'}
                            </p>
                        </div>
                        <p className="text-sm text-slate-600">{settings.pharmacy_name}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => router.post('/admin/toggle-publish')}
                    style={!settings.is_published ? { backgroundColor: 'var(--p-primary)' } : undefined}
                    className={`h-11 px-5 rounded-xl text-sm font-semibold transition active:scale-[0.98] ${
                        settings.is_published
                            ? 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                            : 'text-white hover:opacity-95'
                    }`}
                >
                    {settings.is_published ? 'Unpublish Website' : 'Publish Website'}
                </button>
            </BentoCard>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <BentoCard hover={false} className="p-6">
                    <div className="flex items-center justify-between text-slate-600 text-sm font-medium mb-3">
                        <span>Primary License</span>
                        <FileBadge className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                    </div>
                    <p className="text-base font-mono font-bold text-slate-950 truncate">
                        {primaryLicense ? primaryLicense.license_number : 'Not Set'}
                    </p>
                </BentoCard>

                <BentoCard hover={false} className="p-6">
                    <div className="flex items-center justify-between text-slate-600 text-sm font-medium mb-3">
                        <span>Active Pharmacists</span>
                        <Users className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                    </div>
                    <p className="text-3xl font-bold text-slate-950 tabular-nums">{activePharmacistsCount}</p>
                </BentoCard>

                <BentoCard hover={false} className="p-6">
                    <div className="flex items-center justify-between text-slate-600 text-sm font-medium mb-3">
                        <span>Total Medicines</span>
                        <Pill className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                    </div>
                    <p className="text-3xl font-bold text-slate-950 tabular-nums">{totalMedicinesCount}</p>
                </BentoCard>

                <BentoCard hover={false} className="p-6">
                    <div className="flex items-center justify-between text-slate-600 text-sm font-medium mb-3">
                        <span>Stock Freshness</span>
                        <QrCode className="w-5 h-5" style={{ color: 'var(--p-primary)' }} />
                    </div>
                    <p className={`text-lg font-bold tabular-nums ${stockDaysOld !== null && stockDaysOld >= 7 ? 'text-amber-600' : 'text-slate-950'}`}>
                        {stockDaysOld === null ? 'Never Updated' : stockDaysOld === 0 ? 'Updated Today' : `${stockDaysOld} days ago`}
                    </p>
                </BentoCard>
            </div>

            {/* Alerts */}
            {(expiringLicenses.length > 0 || (stockDaysOld !== null && stockDaysOld >= 7)) && (
                <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 mb-8 space-y-2">
                    <div className="flex items-center gap-2 text-amber-900 font-semibold text-base">
                        <AlertTriangle className="w-5 h-5" />
                        <span>Compliance Alerts</span>
                    </div>
                    {expiringLicenses.map((lic) => (
                        <p key={lic.id} className="text-sm text-amber-800">
                            License <span className="font-mono font-semibold">{lic.license_number}</span> ({lic.title}) expires on {lic.expiry_date}.
                        </p>
                    ))}
                    {stockDaysOld !== null && stockDaysOld >= 7 && (
                        <p className="text-sm text-amber-800">
                            Medicine stock has not been updated in {stockDaysOld} days. FSDA recommends weekly updates.
                        </p>
                    )}
                </div>
            )}

            {/* Quick Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <Link href="/admin/medicines" className="bg-white rounded-3xl border border-slate-200 p-6 hover:border-slate-200/90 transition shadow-xs flex items-start justify-between gap-3">
                    <div>
                        <Pill className="w-5 h-5 mb-3" style={{ color: 'var(--p-primary)' }} />
                        <p className="font-semibold text-slate-950 text-base">Update Medicine Stock</p>
                        <p className="text-sm text-slate-600 mt-1">Add medicines or import CSV</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
                <Link href="/admin/appearance" className="bg-white rounded-3xl border border-slate-200 p-6 hover:border-slate-200/90 transition shadow-xs flex items-start justify-between gap-3">
                    <div>
                        <Palette className="w-5 h-5 mb-3" style={{ color: 'var(--p-primary)' }} />
                        <p className="font-semibold text-slate-950 text-base">Theme & Page-by-Page CMS</p>
                        <p className="text-sm text-slate-600 mt-1">Change palettes and edit every page</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
                <Link href="/admin/qr-code" className="bg-white rounded-3xl border border-slate-200 p-6 hover:border-slate-200/90 transition shadow-xs flex items-start justify-between gap-3">
                    <div>
                        <QrCode className="w-5 h-5 mb-3" style={{ color: 'var(--p-primary)' }} />
                        <p className="font-semibold text-slate-950 text-base">Download QR Code</p>
                        <p className="text-sm text-slate-600 mt-1">Get SVG/PNG QR for your store counter</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
            </div>
        </AdminLayout>
    );
}
