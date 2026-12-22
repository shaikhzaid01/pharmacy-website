import { Head, useForm, Link, usePage } from '@inertiajs/react';
import {
    Lock,
    Eye,
    EyeOff,
    MessageSquare,
    Mail,
    Loader2,
    ShieldCheck,
    ArrowRight,
    AlertCircle,
} from 'lucide-react';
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

    const siteName =
        pharmacy_settings?.pharmacy_name ||
        pharmacyTheme?.pharmacy_name ||
        'Pharmacy Portal';
    const whatsappNumber = pharmacy_settings?.whatsapp_number || '919876543210';
    const supportEmail = pharmacy_settings?.email || 'support@pharmacy.local';

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hello, I need help logging into the admin portal.')}`;
    const emailUrl = `mailto:${supportEmail}`;

    const cssVars = getThemeCssVars(pharmacyTheme);
    const isBusy = isSubmitting || processing;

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

    return (
        <>
            <Head title={`${siteName} — Admin Login`} />

            <div
                style={{
                    ...cssVars,
                    backgroundColor: 'var(--p-bg)',
                    color: 'var(--p-text)',
                }}
                className="relative min-h-dvh flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans antialiased overflow-hidden"
            >
                {/* Subtle clinical grid & ambient glow */}
                <div
                    className="fixed inset-0 pointer-events-none opacity-[0.035]"
                    style={{
                        backgroundImage:
                            'radial-gradient(var(--p-primary) 1px, transparent 1px)',
                        backgroundSize: '24px 24px',
                    }}
                />
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                    <div
                        className="absolute -top-48 -right-48 w-96 h-96 rounded-full blur-3xl opacity-35"
                        style={{ backgroundColor: 'var(--p-primary-soft)' }}
                    />
                    <div
                        className="absolute -bottom-48 -left-48 w-96 h-96 rounded-full blur-3xl opacity-25"
                        style={{ backgroundColor: 'var(--p-primary-soft)' }}
                    />
                </div>

                {/* Main Split Container */}
                <div
                    className="relative w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden shadow-xl border"
                    style={{
                        backgroundColor: 'var(--p-surface)',
                        borderColor: 'var(--p-primary-border)',
                    }}
                >
                    {/* Left Editorial / Clinical Assurance Panel (Desktop) */}
                    <div
                        className="hidden lg:flex lg:col-span-5 flex-col justify-between p-8 text-white relative overflow-hidden"
                        style={{
                            backgroundColor: 'var(--p-secondary)',
                        }}
                    >
                        <div
                            className="absolute inset-0 opacity-20 pointer-events-none"
                            style={{
                                background:
                                    'radial-gradient(circle at 20% 20%, var(--p-primary), transparent 70%)',
                            }}
                        />

                        <div className="relative z-10">
                            <div
                                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium tracking-wide uppercase mb-6"
                                style={{
                                    backgroundColor:
                                        'color-mix(in srgb, var(--p-primary) 28%, transparent)',
                                    color: '#ffffff',
                                    border: '1px solid color-mix(in srgb, var(--p-primary) 50%, transparent)',
                                }}
                            >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Admin Portal</span>
                            </div>

                            <h2 className="text-2xl font-bold tracking-tight leading-snug text-white">
                                {siteName}
                            </h2>
                            <p className="mt-3 text-sm text-white/75 leading-relaxed">
                                Manage inventory, prescriptions, inquiries, and
                                storefront appearance from one unified clinical
                                workspace.
                            </p>
                        </div>

                        <div className="relative z-10 space-y-3 pt-8 border-t border-white/15">
                            <div className="flex items-center gap-2.5 text-xs text-white/80">
                                <span
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: 'var(--p-accent)' }}
                                />
                                <span>Encrypted session & role-gated access</span>
                            </div>
                            <p className="text-[11px] text-white/50">
                                Version 1.0.0 · Pharmacy Management Suite
                            </p>
                        </div>
                    </div>

                    {/* Right Login Form Panel */}
                    <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
                        {/* Mobile / Compact Header */}
                        <div className="mb-7">
                            <div className="flex items-center gap-3 mb-3 lg:hidden">
                                <div
                                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl"
                                    style={{
                                        backgroundColor: 'var(--p-primary-soft)',
                                    }}
                                >
                                    <Lock
                                        className="w-5 h-5"
                                        style={{ color: 'var(--p-primary)' }}
                                    />
                                </div>
                                <span className="text-lg font-bold tracking-tight">
                                    {siteName}
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight">
                                Sign in to Admin
                            </h1>
                            <p className="mt-1 text-sm opacity-70">
                                Enter your credentials to access the dashboard.
                            </p>
                        </div>

                        {/* Login Form */}
                        <form onSubmit={submit} className="space-y-5">
                            {/* Email Field */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium mb-1.5"
                                >
                                    Email Address
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none opacity-50">
                                        <Mail className="h-4 w-4" />
                                    </div>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                        className="block w-full pl-10 pr-3.5 py-2.5 text-sm border rounded-xl transition-all outline-none focus:ring-2"
                                        style={{
                                            borderColor: errors.email
                                                ? '#dc2626'
                                                : 'var(--p-primary-border)',
                                            color: 'var(--p-text)',
                                            backgroundColor: 'var(--p-surface)',
                                            // @ts-expect-error CSS custom property for focus ring
                                            '--tw-ring-color':
                                                'var(--p-primary-soft)',
                                        }}
                                        placeholder="admin@pharmacy.local"
                                        required
                                        autoComplete="username"
                                        autoFocus
                                        disabled={isBusy}
                                        aria-invalid={Boolean(errors.email)}
                                        aria-describedby={
                                            errors.email
                                                ? 'email-error'
                                                : undefined
                                        }
                                    />
                                </div>
                                {errors.email && (
                                    <p
                                        id="email-error"
                                        className="mt-1.5 text-xs flex items-center gap-1.5 text-red-600"
                                        role="alert"
                                    >
                                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {/* Password Field */}
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label
                                        htmlFor="password"
                                        className="block text-sm font-medium"
                                    >
                                        Password
                                    </label>
                                    <a
                                        href={`${emailUrl}?subject=${encodeURIComponent('Admin Password Reset Request')}`}
                                        className="text-xs font-medium hover:underline transition-colors"
                                        style={{ color: 'var(--p-primary)' }}
                                    >
                                        Need password help?
                                    </a>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none opacity-50">
                                        <Lock className="h-4 w-4" />
                                    </div>
                                    <input
                                        id="password"
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        value={data.password}
                                        onChange={(e) =>
                                            setData('password', e.target.value)
                                        }
                                        className="block w-full pl-10 pr-11 py-2.5 text-sm border rounded-xl transition-all outline-none focus:ring-2"
                                        style={{
                                            borderColor: errors.password
                                                ? '#dc2626'
                                                : 'var(--p-primary-border)',
                                            color: 'var(--p-text)',
                                            backgroundColor: 'var(--p-surface)',
                                            // @ts-expect-error CSS custom property for focus ring
                                            '--tw-ring-color':
                                                'var(--p-primary-soft)',
                                        }}
                                        placeholder="••••••••"
                                        required
                                        autoComplete="current-password"
                                        disabled={isBusy}
                                        aria-invalid={Boolean(errors.password)}
                                        aria-describedby={
                                            errors.password
                                                ? 'password-error'
                                                : undefined
                                        }
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center opacity-55 hover:opacity-100 transition-opacity cursor-pointer"
                                        disabled={isBusy}
                                        aria-label={
                                            showPassword
                                                ? 'Hide password'
                                                : 'Show password'
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p
                                        id="password-error"
                                        className="mt-1.5 text-xs flex items-center gap-1.5 text-red-600"
                                        role="alert"
                                    >
                                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Remember Me */}
                            <div className="flex items-center">
                                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) =>
                                            setData(
                                                'remember',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 rounded border cursor-pointer"
                                        style={{
                                            accentColor: 'var(--p-primary)',
                                            borderColor:
                                                'var(--p-primary-border)',
                                        }}
                                    />
                                    <span className="text-sm opacity-80">
                                        Keep me signed in
                                    </span>
                                </label>
                            </div>

                            {/* Primary Submit Button */}
                            <button
                                type="submit"
                                disabled={isBusy}
                                className="w-full py-2.5 px-4 text-white text-sm font-semibold rounded-xl shadow-sm hover:opacity-95 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                                style={{
                                    backgroundColor: 'var(--p-primary)',
                                    boxShadow:
                                        '0 4px 14px color-mix(in srgb, var(--p-primary) 28%, transparent)',
                                }}
                            >
                                {isBusy ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Signing in...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Sign in to Admin</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="mt-7 relative">
                            <div className="absolute inset-0 flex items-center">
                                <div
                                    className="w-full border-t"
                                    style={{
                                        borderColor: 'var(--p-primary-border)',
                                    }}
                                />
                            </div>
                            <div className="relative flex justify-center text-xs">
                                <span
                                    className="px-3 opacity-60"
                                    style={{
                                        backgroundColor: 'var(--p-surface)',
                                    }}
                                >
                                    Need Help?
                                </span>
                            </div>
                        </div>

                        {/* Secondary Support Actions (Side-by-side) */}
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium hover:opacity-85 transition-opacity"
                                style={{
                                    borderColor: 'var(--p-primary-border)',
                                    backgroundColor: 'var(--p-primary-soft)',
                                    color: 'var(--p-primary)',
                                }}
                            >
                                <MessageSquare className="h-4 w-4 shrink-0" />
                                <span>WhatsApp</span>
                            </a>

                            <a
                                href={emailUrl}
                                className="flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium hover:opacity-85 transition-opacity"
                                style={{
                                    borderColor: 'var(--p-primary-border)',
                                    backgroundColor: 'var(--p-surface)',
                                    color: 'var(--p-text)',
                                }}
                            >
                                <Mail
                                    className="h-4 w-4 shrink-0"
                                    style={{ color: 'var(--p-primary)' }}
                                />
                                <span>Email Support</span>
                            </a>
                        </div>

                        {/* Development Credentials Hint */}
                        {import.meta.env.DEV && (
                            <div
                                className="mt-5 rounded-xl border px-3.5 py-2.5 text-center text-xs"
                                style={{
                                    borderColor: 'var(--p-primary-border)',
                                    backgroundColor: 'var(--p-bg)',
                                }}
                            >
                                <span className="opacity-70">Dev login: </span>
                                <code
                                    className="px-1.5 py-0.5 rounded font-mono text-[11px]"
                                    style={{
                                        backgroundColor: 'var(--p-primary-soft)',
                                        color: 'var(--p-primary)',
                                    }}
                                >
                                    admin@pharmacy.local
                                </code>{' '}
                                <span className="opacity-50">/</span>{' '}
                                <code
                                    className="px-1.5 py-0.5 rounded font-mono text-[11px]"
                                    style={{
                                        backgroundColor: 'var(--p-primary-soft)',
                                        color: 'var(--p-primary)',
                                    }}
                                >
                                    Admin@1234
                                </code>
                            </div>
                        )}

                        {/* Footer */}
                        <div className="mt-6 text-center text-[11px] opacity-60">
                            Version 1.0.0 ·{' '}
                            <Link
                                href="/privacy-policy"
                                className="hover:underline"
                                style={{ color: 'var(--p-primary)' }}
                            >
                                Privacy Policy
                            </Link>{' '}
                            ·{' '}
                            <Link
                                href="/terms"
                                className="hover:underline"
                                style={{ color: 'var(--p-primary)' }}
                            >
                                Terms of Service
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
