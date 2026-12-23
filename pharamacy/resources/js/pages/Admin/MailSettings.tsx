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

const inputClass =
    'w-full h-11 rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 hover:border-slate-300/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 transition-all px-3.5 text-[14px]';

const labelClass = 'block text-[13px] font-medium text-slate-700 mb-1.5';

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

            {/* Page Heading */}
            <div className="mb-6">
                <h2
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-bold text-slate-900 tracking-tight"
                >
                    SMTP Mail Settings
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                    Configure real-time email alerts for patient inquiries and medicine requests.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Main Form */}
                <form onSubmit={submitSettings} className="lg:col-span-8 space-y-5 min-w-0">
                    {/* Enable Toggle Card */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0">
                            <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                    form.data.enabled ? 'bg-[#0a6e58]/10 text-[#0a6e58]' : 'bg-slate-100 text-slate-500'
                                }`}
                            >
                                <Mail className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-sm font-bold text-slate-900">Enable SMTP Email Notifications</p>
                                    <span
                                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                            form.data.enabled
                                                ? 'bg-[#0a6e58]/10 text-[#0a6e58]'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        {form.data.enabled ? 'Active' : 'Disabled'}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Receive instant email alerts when a visitor submits an inquiry or stock request.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={form.data.enabled}
                            aria-label="Enable SMTP Email Notifications"
                            onClick={() => form.setData('enabled', !form.data.enabled)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                                form.data.enabled ? 'bg-[#0a6e58]' : 'bg-slate-300'
                            }`}
                        >
                            <span
                                className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                    form.data.enabled ? 'translate-x-[22px]' : 'translate-x-[3px]'
                                }`}
                            />
                        </button>
                    </div>

                    {/* Card 1: Server & Credentials */}
                    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                        <div className="flex items-center gap-2">
                            <Server className="w-4 h-4 text-[#0a6e58]" />
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[16px] font-bold text-slate-900"
                            >
                                SMTP Server &amp; Credentials
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>SMTP Host *</label>
                                <input
                                    type="text"
                                    placeholder="smtp.gmail.com"
                                    value={form.data.host}
                                    onChange={(e) => form.setData('host', e.target.value)}
                                    className={inputClass}
                                />
                                {form.errors.host && <p className="text-xs text-red-600 mt-1">{form.errors.host}</p>}
                            </div>
                            <div>
                                <label className={labelClass}>SMTP Port *</label>
                                <input
                                    type="number"
                                    placeholder="587"
                                    value={form.data.port}
                                    onChange={(e) => form.setData('port', e.target.value)}
                                    className={`${inputClass} tabular-nums`}
                                />
                                {form.errors.port && <p className="text-xs text-red-600 mt-1">{form.errors.port}</p>}
                            </div>
                            <div>
                                <label className={labelClass}>Encryption *</label>
                                <CustomSelect
                                    value={form.data.encryption}
                                    options={ENCRYPTION_OPTIONS}
                                    onChange={(val) => form.setData('encryption', val)}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>SMTP Username</label>
                                <input
                                    type="text"
                                    placeholder="alerts@yourpharmacy.com"
                                    value={form.data.username}
                                    onChange={(e) => form.setData('username', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className={labelClass}>
                                    SMTP Password / App Password
                                    {hasPassword && (
                                        <span className="ml-2 text-xs font-normal text-[#0a6e58]">
                                            (Saved — leave blank to keep existing)
                                        </span>
                                    )}
                                </label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder={hasPassword ? '••••••••' : 'Enter SMTP password'}
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Card 2: Sender & Notification Routing */}
                    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-[#0a6e58]" />
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[16px] font-bold text-slate-900"
                            >
                                Sender &amp; Notification Routing
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>From Email Address *</label>
                                <input
                                    type="email"
                                    placeholder="noreply@yourpharmacy.com"
                                    value={form.data.from_address}
                                    onChange={(e) => form.setData('from_address', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>From Name *</label>
                                <input
                                    type="text"
                                    placeholder="AK Medical Store"
                                    value={form.data.from_name}
                                    onChange={(e) => form.setData('from_name', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Reply-To Email</label>
                                <input
                                    type="email"
                                    placeholder="support@yourpharmacy.com"
                                    value={form.data.reply_to}
                                    onChange={(e) => form.setData('reply_to', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Admin Notification Email *</label>
                                <input
                                    type="email"
                                    placeholder="admin@yourpharmacy.com"
                                    value={form.data.notify_email}
                                    onChange={(e) => form.setData('notify_email', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
                            <p className="text-xs text-slate-500">
                                Credentials are stored securely and used only for pharmacy alerts.
                            </p>
                            <button
                                type="submit"
                                disabled={form.processing}
                                style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                className="h-10 px-6 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60 shrink-0"
                            >
                                {form.processing ? 'Saving...' : 'Save Mail Settings'}
                            </button>
                        </div>
                    </section>
                </form>

                {/* Right Sticky Test Email Panel */}
                <aside className="lg:col-span-4 lg:sticky lg:top-[88px]">
                    <form
                        onSubmit={submitTest}
                        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4"
                    >
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-[#0a6e58]/10 text-[#0a6e58] flex items-center justify-center shrink-0">
                                <Send className="w-4 h-4" />
                            </div>
                            <div>
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[15px] font-bold text-slate-900"
                                >
                                    Send Test Email
                                </h3>
                                <p className="text-[11px] text-slate-500">Verify your SMTP credentials live</p>
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Recipient Email *</label>
                            <input
                                type="email"
                                required
                                placeholder="you@example.com"
                                value={testForm.data.test_email}
                                onChange={(e) => testForm.setData('test_email', e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={testForm.processing}
                            style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                            className="w-full h-10 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                            <Send className="w-3.5 h-3.5" />
                            <span>{testForm.processing ? 'Sending...' : 'Send Test Email'}</span>
                        </button>
                    </form>
                </aside>
            </div>
        </AdminLayout>
    );
}
