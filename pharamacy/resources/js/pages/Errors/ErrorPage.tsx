import { Head, Link, usePage } from '@inertiajs/react';
import { Home, Lock, RotateCcw } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';
import { getThemeCssVars } from '@/lib/palettes';

interface ErrorPageProps {
    status: number;
    message?: string;
}

export default function ErrorPage({ status, message }: ErrorPageProps) {
    const { pharmacyTheme, settings, contents } = usePage().props as any;

    const cssVars = getThemeCssVars(pharmacyTheme);

    const getErrorInfo = (code: number) => {
        switch (code) {
            case 403:
                return {
                    title: 'Access Denied',
                    description: "You don't have permission to access this page. Please log in with appropriate credentials or contact the administrator.",
                    icon: Lock,
                    iconColor: 'text-red-500',
                    bgColor: 'bg-red-50',
                    primaryAction: { label: 'Go to Login', href: '/admin/login' },
                };
            case 419:
                return {
                    title: 'Session Expired',
                    description: 'Your session has expired for security reasons. Please refresh the page and try again.',
                    icon: RotateCcw,
                    iconColor: 'text-amber-500',
                    bgColor: 'bg-amber-50',
                    primaryAction: { label: 'Refresh Page', onClick: () => window.location.reload() },
                };
            case 422:
                return {
                    title: 'Validation Error',
                    description: 'The data you submitted could not be validated. Please check your input and try again.',
                    icon: RotateCcw,
                    iconColor: 'text-amber-500',
                    bgColor: 'bg-amber-50',
                    primaryAction: { label: 'Go Back', onClick: () => window.history.back() },
                };
            case 429:
                return {
                    title: 'Too Many Requests',
                    description: 'You have made too many requests. Please wait a moment and try again.',
                    icon: RotateCcw,
                    iconColor: 'text-amber-500',
                    bgColor: 'bg-amber-50',
                    primaryAction: { label: 'Wait & Retry', onClick: () => window.location.reload() },
                };
            default:
                return {
                    title: 'Error',
                    description: message || 'An unexpected error occurred. Please try again or contact support.',
                    icon: Home,
                    iconColor: 'text-slate-500',
                    bgColor: 'bg-slate-100',
                    primaryAction: { label: 'Go to Homepage', href: '/' },
                };
        }
    };

    const errorInfo = getErrorInfo(status);
    const Icon = errorInfo.icon;

    return (
        <PublicLayout
            settings={settings}
            contents={contents}
            title={`${status} - ${errorInfo.title}`}
        >
            <Head title={`${status} - ${errorInfo.title} | ${settings?.pharmacy_name || 'Pharmacy Portal'}`} />

            <div
                style={cssVars}
                className="min-h-[60vh] flex items-center justify-center px-4 py-12">
                <div className="text-center max-w-md mx-auto">
                    <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${errorInfo.bgColor} mb-6`}>
                        <Icon className={`w-12 h-12 ${errorInfo.iconColor}`} />
                    </div>

                    <h1 className="text-2xl font-bold text-slate-900 mb-3" style={{ fontFamily: 'var(--font-display)' }}>
                        {status} - {errorInfo.title}
                    </h1>

                    <p className="text-slate-600 mb-8 text-lg leading-relaxed">
                        {errorInfo.description}
                    </p>

                    <div className="space-y-3">
                        {errorInfo.primaryAction.onClick ? (
                            <button
                                onClick={errorInfo.primaryAction.onClick}
                                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-colors"
                            >
                                <RotateCcw className="w-5 h-5" />
                                <span>{errorInfo.primaryAction.label}</span>
                            </button>
                        ) : (
                            <Link
                                href={errorInfo.primaryAction.href}
                                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-colors"
                            >
                                <Home className="w-5 h-5" />
                                <span>{errorInfo.primaryAction.label}</span>
                            </Link>
                        )}

                        <Link
                            href="/"
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl border-2 border-slate-900 text-slate-900 font-semibold hover:bg-slate-50 transition-colors"
                        >
                            <Home className="w-5 h-5" />
                            <span>Go to Homepage</span>
                        </Link>

                        {status === 403 && (
                            <Link
                                href="/contact"
                                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-red-50 border-2 border-red-200 text-red-800 font-semibold hover:bg-red-100 transition-colors"
                            >
                                <Home className="w-5 h-5" />
                                <span>Contact Support</span>
                            </Link>
                        )}
                    </div>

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