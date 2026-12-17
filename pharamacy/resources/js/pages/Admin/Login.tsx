import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { Lock, Eye, EyeOff, MessageSquare, Mail, Loader2, CheckCircle } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { getThemeCssVars } from '@/lib/palettes';

export default function AdminLogin() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: 'admin@pharmacy.local',
        password: '',
        remember: true,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Access shared pharmacy settings
    const { pharmacyTheme, pharmacy_settings } = usePage().props as {
        pharmacyTheme?: {
            pharmacy_name?: string;
            logo_path?: string;
            favicon_path?: string;
            theme_preset?: string;
            color_primary?: string;
            color_secondary?: string;
            color_accent?: string;
            color_background?: string;
            color_surface?: string;
            color_text?: string;
        };
        pharmacy_settings?: {
            pharmacy_name?: string;
            about?: string;
            whatsapp_number?: string;
            email?: string;
        };
    };

    const siteName = pharmacy_settings?.pharmacy_name || pharmacyTheme?.pharmacy_name || 'Pharmacy Portal';
    const siteDescription = pharmacy_settings?.about || pharmacyTheme?.pharmacy_name || 'Professional Pharmacy Management System';
    const whatsappNumber = pharmacy_settings?.whatsapp_number || '919876543210';
    const supportEmail = pharmacy_settings?.email || 'support@pharmacy.local';

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hello, I need help logging into the admin portal.')}`;
    const emailUrl = `mailto:${supportEmail}`;

    const cssVars = getThemeCssVars(pharmacyTheme);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        post('/admin/login', {
            onSuccess: () => {
                reset('password');
                setIsSubmitting(false);
            },
            onError: () => {
                setIsSubmitting(false);
            },
            onFinish: () => {
                setIsSubmitting(false);
            },
        });
    };

    const togglePassword = () => {
        setShowPassword(!showPassword);
    };

    return (
        <>
            {/* SEO Metadata & Dynamic Title */}
            <Head title={`${siteName} - Admin Login`} />

            <div
                style={{
                    ...cssVars,
                    backgroundColor: 'var(--p-bg)',
                    color: 'var(--p-text)',
                }}
                className="min-h-dvh flex items-center justify-center p-4 font-sans antialiased"
            >
                {/* Background decorative elements */}
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full blur-3xl opacity-50" style={{ backgroundColor: 'var(--p-primary-soft)' }} />
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full blur-3xl opacity-50" style={{ backgroundColor: 'var(--p-accent)' }} />
                </div>

                {/* Main Login Card */}
                <div className="relative w-full max-w-md bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-100 p-8" style={{ backgroundColor: 'var(--p-surface)', borderColor: 'var(--p-primary-border)' }}>
                    
                    {/* Logo/Brand Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: 'var(--p-primary-soft)' }}>
                            <Lock className="w-8 h-8" style={{ color: 'var(--p-primary)' }} />
                        </div>
                        <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--p-text)' }}>
                            {siteName}
                        </h1>
                        <p className="text-sm" style={{ color: 'var(--p-text)' }}>Admin Dashboard Access</p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={submit} className="space-y-5">
                        {/* Email Field */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--p-text)' }}>
                                Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: 'var(--p-text)' }}>
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2.5 border rounded-lg shadow-sm transition-colors focus:ring-2 focus:ring-offset-2 bg-white text-gray-900 placeholder-gray-400"
                                    style={{
                                        borderColor: 'var(--p-primary-border)',
                                        color: 'var(--p-text)',
                                        backgroundColor: 'var(--p-surface)',
                                    }}
                                    placeholder="admin@pharmacy.local"
                                    required
                                    autoComplete="username"
                                    autoFocus
                                    disabled={isSubmitting || processing}
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                />
                            </div>
                            {errors.email && (
                                <p id="email-error" className="mt-1.5 text-sm flex items-center gap-1" role="alert" style={{ color: '#dc2626' }}>
                                    <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--p-text)' }}>
                                Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: 'var(--p-text)' }}>
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="block w-full pl-10 pr-12 py-2.5 border rounded-lg shadow-sm transition-colors focus:ring-2 focus:ring-offset-2 bg-white text-gray-900 placeholder-gray-400"
                                    style={{
                                        borderColor: 'var(--p-primary-border)',
                                        color: 'var(--p-text)',
                                        backgroundColor: 'var(--p-surface)',
                                    }}
                                    placeholder="••••••••"
                                    required
                                    autoComplete="current-password"
                                    disabled={isSubmitting || processing}
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                />
                                <button
                                    type="button"
                                    onClick={togglePassword}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center transition-colors"
                                    disabled={isSubmitting || processing}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    style={{ color: 'var(--p-text)' }}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p id="password-error" className="mt-1.5 text-sm flex items-center gap-1" role="alert" style={{ color: '#dc2626' }}>
                                    <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 rounded border text-emerald-600 focus:ring-2 focus:ring-emerald-500"
                                    style={{
                                        borderColor: 'var(--p-primary-border)',
                                    }}
                                />
                                <span className="text-sm" style={{ color: 'var(--p-text)' }}>Remember me</span>
                            </label>
                            
                            <Link
                                href="/admin/forgot-password"
                                className="text-sm font-medium transition-colors"
                                style={{ color: 'var(--p-primary)' }}
                            >
                                Forgot password?
                            </Link>
                        </div>

                        {/* Submit Button with Loading State */}
                        <button
                            type="submit"
                            disabled={isSubmitting || processing}
                            className="w-full py-3 px-4 text-white font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
                            style={{
                                backgroundColor: 'var(--p-primary)',
                                boxShadow: '0 4px 14px color-mix(in srgb, var(--p-primary) 30%, transparent)',
                            }}
                        >
                            {(isSubmitting || processing) && (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            )}
                            <span>
                                {isSubmitting || processing ? 'Signing in...' : 'Sign in to Admin'}
                            </span>
                            {!isSubmitting && !processing && (
                                <CheckCircle className="h-5 w-5 opacity-0 transition-opacity" />
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="mt-6 relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full" style={{ borderTopColor: 'var(--p-primary-border)' }} />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2" style={{ backgroundColor: 'var(--p-surface)', color: 'var(--p-text)' }}>Need Help?</span>
                        </div>
                    </div>

                    {/* WhatsApp Support & Contact Options */}
                    <div className="mt-6 space-y-3">
                        {/* WhatsApp Button */}
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 w-full rounded-lg px-4 py-3 text-white text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200"
                            style={{
                                backgroundColor: 'var(--p-primary)',
                                boxShadow: '0 2px 8px color-mix(in srgb, var(--p-primary) 30%, transparent)',
                            }}
                        >
                            <MessageSquare className="h-5 w-5 fill-current" />
                            <span>Chat on WhatsApp</span>
                            <svg className="w-4 h-4 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </a>

                        {/* Email Support */}
                        <a
                            href={emailUrl}
                            className="flex items-center justify-center gap-2 w-full rounded-lg border bg-white px-4 py-3 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200"
                            style={{
                                borderColor: 'var(--p-primary-border)',
                                backgroundColor: 'var(--p-surface)',
                                color: 'var(--p-text)',
                            }}
                        >
                            <Mail className="h-5 w-5" style={{ color: 'var(--p-primary)' }} />
                            <span>Email Support</span>
                        </a>

                        {/* Default Credentials Hint (Development Only) */}
                        {process.env.NODE_ENV === 'development' && (
                            <div className="text-center pt-2" style={{ borderTopColor: 'var(--p-primary-border)' }}>
                                <p className="text-xs" style={{ color: 'var(--p-text)' }}>
                                    <strong>Default Credentials:</strong><br />
                                    Email: <code className="px-1 rounded" style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}>admin@pharmacy.local</code><br />
                                    Password: <code className="px-1 rounded" style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}>Admin@1234</code>
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Version Info */}
                    <div className="mt-8 text-center">
                        <p className="text-xs" style={{ color: 'var(--p-text)' }}>
                            Version 1.0.0 · 
                            <a href="#" className="hover:underline" style={{ color: 'var(--p-primary)' }}>Privacy Policy</a> · 
                            <a href="#" className="hover:underline" style={{ color: 'var(--p-primary)' }}>Terms of Service</a>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}