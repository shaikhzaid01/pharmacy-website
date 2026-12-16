import { Head, useForm } from '@inertiajs/react';
import { Lock } from 'lucide-react';
import { FormEvent } from 'react';

export default function AdminLogin() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/login');
    };

    return (
        <div className="min-h-dvh bg-[#F7FAF9] flex items-center justify-center p-4 font-sans antialiased">
            <Head title="Admin Login" />
            <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-sm p-7 sm:p-8">
                <div className="flex items-center gap-3.5 mb-7">
                    <div className="w-11 h-11 rounded-2xl bg-[#0F766E] text-white flex items-center justify-center shadow-2xs shrink-0">
                        <Lock className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-bold text-slate-950">
                            Pharmacist Admin
                        </h1>
                        <p className="text-sm text-slate-600">Sign in to manage your pharmacy portal</p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-[15px] theme-ring transition"
                            placeholder="admin@pharmacy.local"
                            required
                        />
                        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-[15px] theme-ring transition"
                            required
                        />
                    </div>

                    <label className="flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer pt-1">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="w-4 h-4 rounded border-slate-300 accent-[#0F766E]"
                        />
                        Remember me
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-11 rounded-xl bg-[#0F766E] hover:opacity-95 text-white font-semibold text-[15px] transition active:scale-[0.98] disabled:opacity-50"
                    >
                        {processing ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>
            </div>
        </div>
    );
}
