import { Head } from '@inertiajs/react';
import { Download, Globe, Loader2, Phone, Printer, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';

type StickerTheme = 'dark' | 'emerald' | 'light';

const STICKER_STYLES: Record<
    StickerTheme,
    {
        label: string;
        card: string;
        text: string;
        muted: string;
        divider: string;
        badge: string;
        svgBg: string;
        svgBorder: string;
        svgText: string;
        svgMuted: string;
        svgDivider: string;
        svgBadgeBg: string;
        svgBadgeText: string;
        svgBadgeBorder: string;
    }
> = {
    dark: {
        label: 'Dark Matte',
        card: 'bg-[#111315] text-white border border-white/10',
        text: 'text-white',
        muted: 'text-white/65',
        divider: 'border-white/15',
        badge: 'bg-white/10 text-white border-white/15',
        svgBg: '#111315',
        svgBorder: 'rgba(255,255,255,0.12)',
        svgText: '#ffffff',
        svgMuted: 'rgba(255,255,255,0.68)',
        svgDivider: 'rgba(255,255,255,0.16)',
        svgBadgeBg: 'rgba(255,255,255,0.10)',
        svgBadgeText: '#ffffff',
        svgBadgeBorder: 'rgba(255,255,255,0.18)',
    },
    emerald: {
        label: 'Emerald Brand',
        card: 'text-white border border-white/15',
        text: 'text-white',
        muted: 'text-white/75',
        divider: 'border-white/20',
        badge: 'bg-white/15 text-white border-white/20',
        svgBg: 'url(#emeraldGrad)',
        svgBorder: 'rgba(255,255,255,0.16)',
        svgText: '#ffffff',
        svgMuted: 'rgba(255,255,255,0.78)',
        svgDivider: 'rgba(255,255,255,0.22)',
        svgBadgeBg: 'rgba(255,255,255,0.15)',
        svgBadgeText: '#ffffff',
        svgBadgeBorder: 'rgba(255,255,255,0.22)',
    },
    light: {
        label: 'Clean White',
        card: 'bg-white text-slate-900 border border-slate-200',
        text: 'text-slate-900',
        muted: 'text-slate-500',
        divider: 'border-slate-200',
        badge: 'bg-[#0a6e58]/10 text-[#0a6e58] border-[#0a6e58]/20',
        svgBg: '#ffffff',
        svgBorder: '#e2e8f0',
        svgText: '#0f172a',
        svgMuted: '#64748b',
        svgDivider: '#e2e8f0',
        svgBadgeBg: 'rgba(10,110,88,0.10)',
        svgBadgeText: '#0a6e58',
        svgBadgeBorder: 'rgba(10,110,88,0.22)',
    },
};

function escapeXml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function extractInnerSvg(svgString: string): { viewBox: string; inner: string } {
    const viewBoxMatch = svgString.match(/viewBox=["']([^"']+)["']/i);
    const widthMatch = svgString.match(/\bwidth=["'](\d+(?:\.\d+)?)/i);
    const heightMatch = svgString.match(/\bheight=["'](\d+(?:\.\d+)?)/i);

    const viewBox =
        viewBoxMatch?.[1] ||
        `0 0 ${widthMatch?.[1] || '280'} ${heightMatch?.[1] || '280'}`;

    const innerMatch = svgString.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
    return {
        viewBox,
        inner: innerMatch ? innerMatch[1] : svgString,
    };
}

async function fetchLogoAsDataUrl(url: string): Promise<{ dataUrl: string; width: number; height: number } | null> {
    try {
        const res = await fetch(url);
        if (!res.ok) {
            return null;
        }
        const blob = await res.blob();
        const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(new Error('Failed to read logo'));
            reader.readAsDataURL(blob);
        });

        const dims = await new Promise<{ width: number; height: number }>((resolve) => {
            const img = new Image();
            img.onload = () => resolve({ width: img.naturalWidth || 200, height: img.naturalHeight || 72 });
            img.onerror = () => resolve({ width: 200, height: 72 });
            img.src = dataUrl;
        });

        return { dataUrl, ...dims };
    } catch {
        return null;
    }
}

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
    const [exporting, setExporting] = useState<'png' | 'svg' | 'print' | null>(null);
    const style = STICKER_STYLES[theme];

    const pharmacyName = settings?.pharmacy_name || 'Pharmacy Portal';
    const logoUrl = settings?.logo_path ? `/storage/${settings.logo_path}` : null;
    const displayUrl = targetUrl.replace(/^https?:\/\//, '');
    const phone = settings?.phone ? String(settings.phone).trim() : '';

    const buildStickerSvg = async (): Promise<string> => {
        const W = 720;
        const H = 1040;
        const { viewBox, inner } = extractInnerSvg(qrSvg);
        const logoData = logoUrl ? await fetchLogoAsDataUrl(logoUrl) : null;

        // Calculate logo pill geometry matching preview (white rounded pill above pharmacy name)
        let logoSectionSvg = '';
        if (logoData) {
            const maxImgW = 240;
            const maxImgH = 68;
            const ratio = Math.min(maxImgW / logoData.width, maxImgH / logoData.height);
            const imgW = Math.round(logoData.width * ratio);
            const imgH = Math.round(logoData.height * ratio);
            const pillW = Math.max(180, imgW + 48);
            const pillH = imgH + 26;
            const pillX = (W - pillW) / 2;
            const pillY = 678;

            logoSectionSvg = `
                <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="20" fill="#ffffff" filter="url(#softShadow)" />
                <image href="${logoData.dataUrl}" x="${(W - imgW) / 2}" y="${pillY + 13}" width="${imgW}" height="${imgH}" preserveAspectRatio="xMidYMid meet" />
            `;
        } else {
            logoSectionSvg = `
                <circle cx="${W / 2}" cy="726" r="46" fill="${style.svgBadgeBg}" stroke="${style.svgBadgeBorder}" stroke-width="3" />
                <text x="${W / 2}" y="736" text-anchor="middle" fill="${style.svgBadgeText}" font-family="Inter, system-ui, sans-serif" font-size="30" font-weight="700">Rx</text>
            `;
        }

        const phoneSvg = phone
            ? `
                <g transform="translate(${W / 2}, 970)">
                    <text text-anchor="middle" fill="${style.svgMuted}" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="500">☎  ${escapeXml(phone)}</text>
                </g>
            `
            : '';

        const urlY = phone ? 934 : 950;
        const safeName = escapeXml(pharmacyName);
        const safeUrl = escapeXml(displayUrl);
        const nameFontSize = pharmacyName.length > 26 ? 28 : pharmacyName.length > 18 ? 32 : 36;
        const urlFontSize = displayUrl.length > 38 ? 18 : 21;

        return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
        <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="30%" y2="100%">
            <stop offset="0%" stop-color="#0f8e6e" />
            <stop offset="65%" stop-color="#064739" />
            <stop offset="100%" stop-color="#03221b" />
        </linearGradient>
        <filter id="softShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000000" flood-opacity="0.24" />
        </filter>
    </defs>

    <!-- Main Rounded Sticker Card -->
    <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="56" fill="${style.svgBg}" stroke="${style.svgBorder}" stroke-width="4" />

    <!-- Heading -->
    <text x="${W / 2}" y="138" text-anchor="middle" fill="${style.svgText}" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="72" font-weight="500" letter-spacing="-1">Thank you</text>
    <text x="${W / 2}" y="198" text-anchor="middle" fill="${style.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="25" font-weight="500" letter-spacing="3.5">SCAN TO VERIFY &amp; CHECK STOCK</text>

    <!-- Crisp White QR Frame -->
    <rect x="148" y="236" width="424" height="424" rx="34" fill="#ffffff" filter="url(#softShadow)" />
    <svg x="176" y="264" width="368" height="368" viewBox="${escapeXml(viewBox)}">
        ${inner}
    </svg>

    <!-- Logo Pill / Rx Badge -->
    ${logoSectionSvg}

    <!-- Pharmacy Name -->
    <text x="${W / 2}" y="820" text-anchor="middle" fill="${style.svgText}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="${nameFontSize}" font-weight="800" letter-spacing="-0.5">${safeName}</text>

    <!-- Divider -->
    <line x1="68" y1="858" x2="${W - 68}" y2="858" stroke="${style.svgDivider}" stroke-width="2" />

    <!-- Bottom Info Strip -->
    <text x="${W / 2}" y="896" text-anchor="middle" fill="${style.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="21" font-weight="500">🛡  Verified Licenses • Live Medicine Stock</text>
    <text x="${W / 2}" y="${urlY}" text-anchor="middle" fill="${style.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="${urlFontSize}" font-weight="500">🌐  ${safeUrl}</text>
    ${phoneSvg}
</svg>`;
    };

    const downloadSvg = async () => {
        setExporting('svg');
        try {
            const stickerSvg = await buildStickerSvg();
            const blob = new Blob([stickerSvg], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `pharmacy-qr-sticker-${theme}.svg`;
            a.click();
            URL.revokeObjectURL(url);
        } finally {
            setExporting(null);
        }
    };

    const downloadPng = async () => {
        setExporting('png');
        try {
            const stickerSvg = await buildStickerSvg();
            const svgBlob = new Blob([stickerSvg], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(svgBlob);

            await new Promise<void>((resolve) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = 1080;
                    canvas.height = 1560;
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.clearRect(0, 0, canvas.width, canvas.height);
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        const pngUrl = canvas.toDataURL('image/png');
                        const a = document.createElement('a');
                        a.href = pngUrl;
                        a.download = `pharmacy-qr-sticker-${theme}.png`;
                        a.click();
                    }
                    URL.revokeObjectURL(url);
                    resolve();
                };
                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    resolve();
                };
                img.src = url;
            });
        } finally {
            setExporting(null);
        }
    };

    const printSticker = async () => {
        setExporting('print');
        try {
            const stickerSvg = await buildStickerSvg();

            // Render inside a clean isolated hidden iframe so print is ALWAYS exactly 1 centered page
            // with full colors, no admin page height, and no popup blocker issues.
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.right = '0';
            iframe.style.bottom = '0';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.border = '0';
            iframe.setAttribute('aria-hidden', 'true');
            document.body.appendChild(iframe);

            const doc = iframe.contentWindow?.document;
            if (!doc) {
                iframe.remove();
                window.print();
                return;
            }

            doc.open();
            doc.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeXml(pharmacyName)} - Counter QR Sticker</title>
<style>
    @page {
        size: portrait;
        margin: 0;
    }
    html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
    .sheet {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100vw;
        height: 100vh;
        box-sizing: border-box;
        padding: 12mm;
        page-break-inside: avoid;
        break-inside: avoid;
    }
    svg {
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        display: block;
    }
</style>
</head>
<body>
    <div class="sheet">${stickerSvg}</div>
</body>
</html>`);
            doc.close();

            await new Promise<void>((resolve) => setTimeout(resolve, 150));

            const win = iframe.contentWindow;
            if (win) {
                win.focus();
                win.print();
            }

            setTimeout(() => iframe.remove(), 2000);
        } finally {
            setExporting(null);
        }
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
                        id="printable-qr-sticker"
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
                                disabled={exporting !== null}
                                onClick={downloadPng}
                                style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                className="w-full h-11 rounded-full text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                            >
                                {exporting === 'png' ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Download className="w-4 h-4" />
                                )}
                                <span>{exporting === 'png' ? 'Generating PNG...' : 'Download Sticker PNG (HD)'}</span>
                            </button>
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    disabled={exporting !== null}
                                    onClick={downloadSvg}
                                    className="h-10 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                                >
                                    {exporting === 'svg' ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Download className="w-3.5 h-3.5" />
                                    )}
                                    <span>{exporting === 'svg' ? 'Generating...' : 'Download SVG'}</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={exporting !== null}
                                    onClick={printSticker}
                                    className="h-10 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                                >
                                    {exporting === 'print' ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Printer className="w-3.5 h-3.5" />
                                    )}
                                    <span>{exporting === 'print' ? 'Preparing...' : 'Print Sticker'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </AdminLayout>
    );
}
