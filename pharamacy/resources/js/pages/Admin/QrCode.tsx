import { Head } from '@inertiajs/react';
import { Download, Globe, Phone, Printer, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';

type StickerTheme = 'dark' | 'emerald' | 'light';

const STICKER_STYLES: Record<
    StickerTheme,
    { label: string; card: string; text: string; muted: string; divider: string; badge: string }
> = {
    dark: {
        label: 'Dark Matte',
        card: 'bg-[#111315] text-white border border-white/10',
        text: 'text-white',
        muted: 'text-white/65',
        divider: 'border-white/15',
        badge: 'bg-white/10 text-white border-white/15',
    },
    emerald: {
        label: 'Emerald Brand',
        card: 'text-white border border-white/15',
        text: 'text-white',
        muted: 'text-white/75',
        divider: 'border-white/20',
        badge: 'bg-white/15 text-white border-white/20',
    },
    light: {
        label: 'Clean White',
        card: 'bg-white text-slate-900 border border-slate-200',
        text: 'text-slate-900',
        muted: 'text-slate-500',
        divider: 'border-slate-200',
        badge: 'bg-[#0a6e58]/10 text-[#0a6e58] border-[#0a6e58]/20',
    },
};

export default function AdminQrCode({
    settings,
    targetUrl,
    qrSvg,
}: {
    settings: any;
    targetUrl: string;
    qrSvg: string;
}) {
    const [theme, setTheme] = useState<StickerTheme>('dark');
    const style = STICKER_STYLES[theme];

    const pharmacyName = settings?.pharmacy_name || 'Pharmacy Portal';
    const logoUrl = settings?.logo_path ? `/storage/${settings.logo_path}` : null;
    const displayUrl = targetUrl.replace(/^https?:\/\//, '');

    const downloadPng = () => {
        const svgBlob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = 1024;
            canvas.height = 1024;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, 1024, 1024);
                ctx.drawImage(img, 0, 0, 1024, 1024);
                const pngUrl = canvas.toDataURL('image/png');
                const a = document.createElement('a');
                a.href = pngUrl;
                a.download = 'pharmacy-qr-code-1024.png';
                a.click();
            }
            URL.revokeObjectURL(url);
        };
        img.src = url;
    };

    return (
        <AdminLayout title="QR Code Management">
            <Head title="QR Code" />

            {/* Page Heading */}
            <div className="mb-6">
                <h2
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-bold text-slate-900 tracking-tight"
                >
                    Counter QR Sticker
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                    Print or download a branded countertop QR sticker so customers can scan to verify licenses and check live stock.
                </p>
            </div>

            {!settings?.is_published && (
                <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                    Your site is currently unpublished. Visitors scanning this QR code will see a setup notice.
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Vertical Sticker Standee Preview */}
                <div className="lg:col-span-7 flex justify-center bg-[#e9eeec] rounded-3xl p-6 sm:p-10 border border-slate-200/80">
                    <div
                        style={
                            theme === 'emerald'
                                ? { background: 'linear-gradient(165deg, #0f8e6e 0%, #064739 65%, #03221b 100%)' }
                                : undefined
                        }
                        className={`w-full max-w-[360px] rounded-[28px] shadow-[0_24px_60px_rgba(15,23,42,0.22)] px-7 py-8 flex flex-col items-center text-center transition-all duration-300 ${style.card}`}
                    >
                        {/* Script Heading like reference */}
                        <p
                            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                            className={`text-4xl italic font-medium tracking-tight leading-none ${style.text}`}
                        >
                            Thank you
                        </p>
                        <p className={`text-sm font-medium tracking-[0.14em] uppercase mt-3 mb-5 ${style.muted}`}>
                            Scan to Verify &amp; Check Stock
                        </p>

                        {/* Crisp QR Frame */}
                        <div className="bg-white p-3.5 rounded-2xl shadow-lg mb-5">
                            <div
                                className="w-[188px] h-[188px] [&>svg]:w-full [&>svg]:h-full"
                                dangerouslySetInnerHTML={{ __html: qrSvg }}
                            />
                        </div>

                        {/* Pharmacy Name & Logo */}
                        <div className="flex flex-col items-center gap-2.5 w-full">
                            {logoUrl ? (
                                <div className="bg-white rounded-xl px-3.5 py-1.5 shadow-sm max-w-[180px]">
                                    <img
                                        src={logoUrl}
                                        alt={pharmacyName}
                                        className="max-h-9 w-auto object-contain mx-auto"
                                    />
                                </div>
                            ) : (
                                <div
                                    className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold text-sm ${style.badge}`}
                                >
                                    Rx
                                </div>
                            )}
                            <p
                                style={{ fontFamily: 'var(--font-display)' }}
                                className={`text-lg font-bold tracking-tight ${style.text}`}
                            >
                                {pharmacyName}
                            </p>
                        </div>

                        {/* Bottom Info Strip */}
                        <div className={`w-full mt-5 pt-4 border-t ${style.divider} space-y-2`}>
                            <div className={`flex items-center justify-center gap-1.5 text-[11px] font-medium ${style.muted}`}>
                                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                <span>Verified Licenses • Live Medicine Stock</span>
                            </div>
                            <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] ${style.muted}`}>
                                <span className="inline-flex items-center gap-1">
                                    <Globe className="w-3 h-3 shrink-0" />
                                    {displayUrl}
                                </span>
                                {settings?.phone && (
                                    <span className="inline-flex items-center gap-1 tabular-nums">
                                        <Phone className="w-3 h-3 shrink-0" />
                                        {settings.phone}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Style Switcher & Download Controls */}
                <aside className="lg:col-span-5 lg:sticky lg:top-[88px] space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                        <div>
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[16px] font-bold text-slate-900"
                            >
                                Sticker Style
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Choose a finish that matches your pharmacy counter.
                            </p>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            {(['dark', 'emerald', 'light'] as StickerTheme[]).map((key) => {
                                const active = theme === key;
                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setTheme(key)}
                                        className={`h-10 px-3 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                            active
                                                ? 'bg-[#0a6e58] text-white border-[#0a6e58] shadow-xs'
                                                : 'bg-[#f4f6f5] text-slate-700 border-slate-200/80 hover:bg-white'
                                        }`}
                                    >
                                        {STICKER_STYLES[key].label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="pt-4 border-t border-slate-100 space-y-1.5">
                            <p className="text-xs font-medium text-slate-500">Target URL</p>
                            <p className="text-xs font-mono text-slate-800 bg-[#f4f6f5] rounded-xl px-3.5 py-2.5 border border-slate-200/80 break-all">
                                {targetUrl}
                            </p>
                        </div>

                        <div className="space-y-2.5 pt-2">
                            <button
                                type="button"
                                onClick={downloadPng}
                                style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                className="w-full h-11 rounded-full text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition cursor-pointer"
                            >
                                <Download className="w-4 h-4" />
                                <span>Download QR PNG (1024px)</span>
                            </button>
                            <div className="grid grid-cols-2 gap-2.5">
                                <a
                                    href="/admin/qr-code/svg"
                                    className="h-10 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Download SVG</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="h-10 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                    <Printer className="w-3.5 h-3.5" />
                                    <span>Print Sticker</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </AdminLayout>
    );
}
