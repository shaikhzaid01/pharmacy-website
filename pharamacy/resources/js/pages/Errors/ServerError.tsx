import { Head, Link, usePage } from '@inertiajs/react';
import { Home, RotateCcw, AlertCircle, LifeBuoy } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { getThemeCssVars } from '@/lib/palettes';

interface ServerErrorProps {
    status: number;
    exception?: string;
}

export default function ServerError({ status, exception }: ServerErrorProps) {
    const { pharmacyTheme, settings, contents } = usePage().props as any;
    const isDev = process.env.NODE_ENV === 'development';

    const cssVars = getThemeCssVars(pharmacyTheme);

    return (
        <PublicLayout
            settings={settings}
            contents={contents}
            title="Server Error"
        >
            <Head title={`500 - Server Error | ${settings?.pharmacy_name || 'Pharmacy Portal'}`} />

            <div
                style={cssVars}
                className="min-h-[60vh] flex items-center justify-center px-4 py-12">
                <div className="text-center max-w-md mx-auto">
                    <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-amber-50 mb-6">
                        <AlertCircle className="w-12 h-12 text-amber-500" />
                    </div>

                    <h1 className="text-2xl font-bold text-slate-900 mb-3" style={{ fontFamily: 'var(--font-display)' }}>
                        Something Went Wrong
                    </h1>

                    <p className="text-slate-600 mb-8 text-lg leading-relaxed">
                        We're sorry, but something unexpected happened on our end. Our team has been
                        notified and we're working to fix it.
                    </p>

                    <div className="space-y-3">
                        <button
                            onClick={() => window.location.reload()}
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-colors"
                        >
                            <RotateCcw className="w-5 h-5" />
                            <span>Refresh Page</span>
                        </button>

                        <Link
                            href="/"
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl border-2 border-slate-900 text-slate-900 font-semibold hover:bg-slate-50 transition-colors"
                        >
                            <Home className="w-5 h-5" />
                            <span>Go to Homepage</span>
                        </Link>

                        <Link
                            href="/contact"
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-50 border-2 border-amber-200 text-amber-800 font-semibold hover:bg-amber-100 transition-colors"
                        >
                            <LifeBuoy className="w-5 h-5" />
                            <span>Report Issue</span>
                        </Link>
                    </div>

                    {isDev && exception && (
                        <div className="mt-8 pt-6 border-t border-slate-200 text-left">
                            <p className="text-xs font-mono text-red-600 bg-red-50 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap">
                                {exception}
                            </p>
                        </div>
                    )}

                    <div className="mt-8 pt-6 border-t border-slate-200">
                        <p className="text-sm text-slate-500">
                            Need help? <Link href="/contact" className="text-slate-900 underline hover:text-slate-700">
                                Contact our support team
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}