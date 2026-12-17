import { Head, useForm } from '@inertiajs/react';
import { Mail, Send, Server, ShieldCheck } from 'lucide-react';
import { FormEvent } from 'react';
import CustomSelect from '@/components/CustomSelect';
import AdminLayout from '@/layouts/AdminLayout';

const ENCRYPTION_OPTIONS = [
    { value: 'tls', label: 'TLS (Recommended — Port 587)' },
    { value: 'ssl', label: 'SSL (Port 465)' },
    { value: 'none', label: 'None (Unencrypted)' },
];

interface MailSettingsProps {
    mailSettings?: {
        enabled?: boolean;
        host?: string;
        port?: number | string;
        username?: string;
        has_password?: boolean;
        password_set?: boolean;
        encryption?: string;
        from_address?: string;
        from_name?: string;
        reply_to?: string;
        notify_email?: string;
    };
    settings?: any;
}

export default function AdminMailSettings({ mailSettings, settings }: MailSettingsProps) {
    const cfg = mailSettings ?? settings ?? {};
    const hasPassword = Boolean(cfg.has_password ?? cfg.password_set ?? cfg.password);

    const form = useForm({
        enabled: Boolean(cfg.enabled ?? false),
        host: cfg.host || '',
        port: cfg.port ? String(cfg.port) : '587',
        username: cfg.username || '',
        password: '',
        encryption: cfg.encryption || 'tls',
        from_address: cfg.from_address || '',
        from_name: cfg.from_name || '',
        reply_to: cfg.reply_to || '',
        notify_email: cfg.notify_email || '',
    });

    const testForm = useForm({
        test_email: cfg.notify_email || cfg.from_address || '',
    });

    const submitSettings = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/mail-settings', {
            preserveScroll: true,
            onSuccess: () => {
                if (form.data.password) {
                    form.setData('password', '');
                }
            },
        });
    };

    const submitTest = (e: FormEvent) => {
        e.preventDefault();
        testForm.post('/admin/mail-settings/test', { preserveScroll: true });
    };

    return (
        <AdminLayout title="SMTP Mail Settings">
            <Head title="SMTP Mail Settings" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Main SMTP Configuration Form */}
                <form
                    onSubmit={submitSettings}
                    className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs min-w-0"
                >
                    {/* Enable / Disable Banner */}
                    <div
                        style={
                            form.data.enabled
                                ? {
                                      borderColor: 'var(--p-primary-border)',
                                      backgroundColor: 'color-mix(in srgb, var(--p-primary) 5%, white)',
                                  }
                                : undefined
                        }
                        className={`rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-4 transition ${
                            form.data.enabled ? '' : 'border-slate-200 bg-slate-50/70'
                        }`}
                    >
                        <div className="flex items-start gap-3 min-w-0">
                            <div
                                style={
                                    form.data.enabled
                                        ? { backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }
                                        : undefined
                                }
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                    form.data.enabled ? '' : 'bg-slate-200 text-slate-600'
                                }`}
                            >
                                <Mail className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-[15px] font-bold text-slate-950">Enable SMTP Email Notifications</p>
                                    <span
                                        style={
                                            form.data.enabled
                                                ? { backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }
                                                : undefined
                                        }
                                        className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                            form.data.enabled ? '' : 'bg-slate-200 text-slate-600'
                                        }`}
                                    >
                                        {form.data.enabled ? 'Active' : 'Disabled'}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-600 mt-1">
                                    Send real-time email alerts whenever a patient submits an inquiry or medicine request.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={form.data.enabled}
                            aria-label="Enable SMTP Email Notifications"
                            onClick={() => form.setData('enabled', !form.data.enabled)}
                            style={form.data.enabled ? { backgroundColor: 'var(--p-primary)' } : undefined}
                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors theme-focus ${
                                form.data.enabled ? '' : 'bg-slate-300'
                            }`}
                        >
                            <span
                                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                                    form.data.enabled ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                        </button>
                    </div>

                    {/* Server Connection */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                            <Server className="w-4 h-4" style={{ color: 'var(--p-primary)' }} />
                            <span>SMTP Server & Credentials</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">SMTP Host *</label>
                                <input
                                    type="text"
                                    placeholder="smtp.gmail.com"
                                    value={form.data.host}
                                    onChange={(e) => form.setData('host', e.target.value)}
                                    className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition"
                                />
                                {form.errors.host && <p className="text-xs text-red-600 mt-1">{form.errors.host}</p>}
                            </div>

                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">SMTP Port *</label>
                                <input
                                    type="number"
                                    placeholder="587"
                                    value={form.data.port}
                                    onChange={(e) => form.setData('port', e.target.value)}
                                    className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] tabular-nums theme-ring transition"
                                />
                                {form.errors.port && <p className="text-xs text-red-600 mt-1">{form.errors.port}</p>}
                            </div>

                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Encryption *</label>
                                <CustomSelect
                                    value={form.data.encryption}
                                    options={ENCRYPTION_OPTIONS}
                                    onChange={(val) => form.setData('encryption', val)}
                                />
                                {form.errors.encryption && <p className="text-xs text-red-600 mt-1">{form.errors.encryption}</p>}
                            </div>

                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">SMTP Username</label>
                                <input
                                    type="text"
                                    placeholder="alerts@yourpharmacy.com"
                                    value={form.data.username}
                                    onChange={(e) => form.setData('username', e.target.value)}
                                    className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition"
                                />
                                {form.errors.username && <p className="text-xs text-red-600 mt-1">{form.errors.username}</p>}
                            </div>

                            <div className="sm:col-span-2 min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    SMTP Password / App Password
                                    {hasPassword && (
                                        <span className="ml-2 text-xs font-normal text-emerald-700">(Saved — leave blank to keep existing)</span>
                                    )}
                                </label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder={hasPassword ? '••••••••' : 'Enter SMTP password'}
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition"
                                />
                                {form.errors.password && <p className="text-xs text-red-600 mt-1">{form.errors.password}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Sender & Notification Routing */}
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--p-primary)' }} />
                            <span>Sender & Notification Routing</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">From Email Address *</label>
                                <input
                                    type="email"
                                    placeholder="noreply@yourpharmacy.com"
                                    value={form.data.from_address}
                                    onChange={(e) => form.setData('from_address', e.target.value)}
                                    className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition"
                                />
                                {form.errors.from_address && <p className="text-xs text-red-600 mt-1">{form.errors.from_address}</p>}
                            </div>

                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">From Name *</label>
                                <input
                                    type="text"
                                    placeholder="CarePlus Pharmacy"
                                    value={form.data.from_name}
                                    onChange={(e) => form.setData('from_name', e.target.value)}
                                    className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition"
                                />
                                {form.errors.from_name && <p className="text-xs text-red-600 mt-1">{form.errors.from_name}</p>}
                            </div>

                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Reply-To Email</label>
                                <input
                                    type="email"
                                    placeholder="pharmacist@yourpharmacy.com"
                                    value={form.data.reply_to}
                                    onChange={(e) => form.setData('reply_to', e.target.value)}
                                    className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition"
                                />
                                {form.errors.reply_to && <p className="text-xs text-red-600 mt-1">{form.errors.reply_to}</p>}
                            </div>

                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Admin Notification Email *</label>
                                <input
                                    type="email"
                                    placeholder="owner@yourpharmacy.com"
                                    value={form.data.notify_email}
                                    onChange={(e) => form.setData('notify_email', e.target.value)}
                                    className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition"
                                />
                                {form.errors.notify_email && <p className="text-xs text-red-600 mt-1">{form.errors.notify_email}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-4 border-t border-slate-100">
                        <p className="text-xs text-slate-500">Credentials are stored securely and used only for pharmacy alerts.</p>
                        <button
                            type="submit"
                            disabled={form.processing}
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98] theme-focus shrink-0"
                        >
                            {form.processing ? 'Saving...' : 'Save Mail Settings'}
                        </button>
                    </div>
                </form>

                {/* Send Test Email Card */}
                <form
                    onSubmit={submitTest}
                    className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-xs min-w-0"
                >
                    <div>
                        <div
                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                            className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                        >
                            <Send className="w-5 h-5" />
                        </div>
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">
                            Send Test Email
                        </h2>
                        <p className="text-sm text-slate-600 mt-1">
                            Verify your SMTP host, port, and credentials by sending a live test message.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Recipient Email *</label>
                        <input
                            type="email"
                            required
                            placeholder="you@example.com"
                            value={testForm.data.test_email}
                            onChange={(e) => testForm.setData('test_email', e.target.value)}
                            className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition"
                        />
                        {testForm.errors.test_email && <p className="text-xs text-red-600 mt-1">{testForm.errors.test_email}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={testForm.processing}
                        style={{ backgroundColor: 'var(--p-primary)' }}
                        className="w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98] theme-focus"
                    >
                        <Send className="w-4 h-4" />
                        <span>{testForm.processing ? 'Sending Test...' : 'Send Test Email'}</span>
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
