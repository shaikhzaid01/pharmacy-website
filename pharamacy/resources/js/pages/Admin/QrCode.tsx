import { Head } from '@inertiajs/react';
import { Download } from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';

export default function AdminQrCode({ settings, targetUrl, qrSvg }: { settings: any; targetUrl: string; qrSvg: string }) {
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

            <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-xl shadow-xs">
                {!settings?.is_published && (
                    <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                        Your site is currently unpublished. Visitors scanning this QR code will see a setup notice.
                    </div>
                )}

                <div className="flex flex-col items-center text-center">
                    <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs mb-5" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                    <p className="text-sm font-mono text-slate-600 break-all mb-6">{targetUrl}</p>

                    <div className="flex flex-wrap justify-center gap-3">
                        <button
                            type="button"
                            onClick={downloadPng}
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="inline-flex items-center gap-2 h-11 px-5 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98]"
                        >
                            <Download className="w-4 h-4" />
                            Download PNG (1024px)
                        </button>
                        <a
                            href="/admin/qr-code/svg"
                            className="inline-flex items-center gap-2 h-11 px-5 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all hover:bg-slate-50 text-slate-800 text-[15px] font-semibold"
                        >
                            <Download className="w-4 h-4" />
                            Download SVG
                        </a>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
