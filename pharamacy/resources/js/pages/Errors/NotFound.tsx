import { Head, Link, usePage } from '@inertiajs/react';
import { Home, RotateCcw, Search } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';
import { getThemeCssVars } from '@/lib/palettes';

interface NotFoundProps {
    status: number;
}

export default function NotFound({ status }: NotFoundProps) {
    const { pharmacyTheme, settings, contents } = usePage().props as any;

    const cssVars = getThemeCssVars(pharmacyTheme);

    return (
        <PublicLayout
            settings={settings}
            contents={contents}
            title="Page Not Found"
        >
            <Head title={`404 - Page Not Found | ${settings?.pharmacy_name || 'Pharmacy Portal'}`} />

            <div
                style={cssVars}
                className="min-h-[60vh] flex items-center justify-center px-4 py-12">
                <div className="text-center max-w-md mx-auto">
                    <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-red-50 mb-6">
                        <span className="text-4xl font-bold text-red-500" style={{ fontFamily: 'var(--font-display)' }}>
                            404
                        </span>
                    </div>

                    <h1 className="text-2xl font-bold text-slate-900 mb-3" style={{ fontFamily: 'var(--font-display)' }}>
                        Page Not Found
                    </h1>

                    <p className="text-slate-600 mb-8 text-lg leading-relaxed">
                        Sorry, we couldn't find the page you're looking for. It might have been moved,
                        doesn't exist, or the URL was typed incorrectly.
                    </p>

                    <div className="space-y-3">
                        <Link
                            href="/"
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-colors"
                        >
                            <Home className="w-5 h-5" />
                            <span>Go to Homepage</span>
                        </Link>

                        <Link
                            href="/medicines"
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl border-2 border-slate-900 text-slate-900 font-semibold hover:bg-slate-50 transition-colors"
                        >
                            <Search className="w-5 h-5" />
                            <span>Search Medicines</span>
                        </Link>

                        <button
                            onClick={() => window.history.back()}
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-colors"
                        >
                            <RotateCcw className="w-5 h-5" />
                            <span>Go Back</span>
                        </button>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-200">
                        <p className="text-sm text-slate-500">
                            If you think this is a mistake, please{' '}
                            <Link href="/contact" className="text-slate-900 underline hover:text-slate-700">
                                contact us
                            </Link>
                            {' '}and we'll help you find what you need.
                        </p>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}