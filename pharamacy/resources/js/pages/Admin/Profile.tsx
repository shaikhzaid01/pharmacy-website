import { Head, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
import NicEditor from '@/components/NicEditor';
import AdminLayout from '@/layouts/AdminLayout';

const PHARMACY_TYPES = [
    { value: 'retail', label: 'Retail Medical Store' },
    { value: 'hospital', label: 'Hospital-Attached Pharmacy' },
];

export default function AdminProfile({ settings }: { settings: any }) {
    const [activeTab, setActiveTab] = useState<'store' | 'branding' | 'legal' | 'seo'>('store');

    const { data, setData, post, processing, errors } = useForm({
        pharmacy_name: settings.pharmacy_name || '',
        pharmacy_type: settings.pharmacy_type || 'retail',
        about: settings.about || '',
        address_line_1: settings.address_line_1 || '',
        address_line_2: settings.address_line_2 || '',
        district_state: settings.district_state || '',
        pin_code: settings.pin_code || '',
        business_hours: settings.business_hours || '',
        phone: settings.phone || '',
        whatsapp_number: settings.whatsapp_number || '',
        email: settings.email || '',
        map_url: settings.map_url || '',
        emergency_notice: settings.emergency_notice || '',
        cold_chain_certified: Boolean(settings.cold_chain_certified),
        show_purchase_rate: Boolean(settings.show_purchase_rate),
        grievance_officer_name: settings.grievance_officer_name || '',
        grievance_officer_email: settings.grievance_officer_email || '',
        grievance_officer_phone: settings.grievance_officer_phone || '',
        grievance_officer_address: settings.grievance_officer_address || '',
        privacy_policy_content: settings.privacy_policy_content || '',
        terms_content: settings.terms_content || '',
        seo_title: settings.seo_title || '',
        seo_description: settings.seo_description || '',
        seo_keywords: settings.seo_keywords || '',
        logo: null as File | null,
        favicon: null as File | null,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/profile', { forceFormData: true });
    };

    const tabs = [
        { id: 'store', label: 'Store & Address' },
        { id: 'branding', label: 'Logo & Stock Display' },
        { id: 'legal', label: 'Legal & Privacy' },
        { id: 'seo', label: 'Google SEO' },
    ] as const;

    return (
        <AdminLayout title="Profile, Premises & Settings">
            <Head title="Profile & Premises" />

            {/* Clean Category Tabs */}
            <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white border border-slate-200 mb-6 w-full sm:w-fit shadow-2xs">
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        style={activeTab === t.id ? { backgroundColor: 'var(--p-primary)', color: '#fff' } : undefined}
                        className={`h-10 px-4 rounded-xl text-sm font-semibold transition theme-focus ${
                            activeTab === t.id ? '' : 'text-slate-600 hover:text-slate-950'
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            <form onSubmit={submit} className="space-y-6">
                {activeTab === 'store' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">Store & Address</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Pharmacy Name *</label>
                                <input type="text" value={data.pharmacy_name} onChange={(e) => setData('pharmacy_name', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                                {errors.pharmacy_name && <p className="text-xs text-red-600 mt-1">{errors.pharmacy_name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Pharmacy Type *</label>
                                <CustomSelect value={data.pharmacy_type} options={PHARMACY_TYPES} onChange={(val) => setData('pharmacy_type', val)} />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">About Your Pharmacy *</label>
                            <NicEditor value={data.about} onChange={(val) => setData('about', val)} rows={3} />
                            {errors.about && <p className="text-xs text-red-600 mt-1">{errors.about}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Address Line 1 *</label>
                                <input type="text" value={data.address_line_1} onChange={(e) => setData('address_line_1', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Address Line 2 / Khasra</label>
                                <input type="text" value={data.address_line_2} onChange={(e) => setData('address_line_2', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">District & State *</label>
                                <input type="text" value={data.district_state} onChange={(e) => setData('district_state', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">PIN Code *</label>
                                <input type="text" value={data.pin_code} onChange={(e) => setData('pin_code', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                                {errors.pin_code && <p className="text-xs text-red-600 mt-1">{errors.pin_code}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Business Hours *</label>
                                <input type="text" value={data.business_hours} onChange={(e) => setData('business_hours', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone *</label>
                                <input type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">WhatsApp Number</label>
                                <input type="text" placeholder="+91 98765 43210" value={data.whatsapp_number} onChange={(e) => setData('whatsapp_number', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                                {errors.whatsapp_number && <p className="text-xs text-red-600 mt-1">{errors.whatsapp_number}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                                <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Google Map URL</label>
                                <input type="url" value={data.map_url} onChange={(e) => setData('map_url', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Emergency / After-Hours Notice</label>
                                <input type="text" placeholder="e.g. 24x7 emergency dispensing available on call after 10 PM" value={data.emergency_notice} onChange={(e) => setData('emergency_notice', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px] theme-ring transition" />
                                {errors.emergency_notice && <p className="text-xs text-red-600 mt-1">{errors.emergency_notice}</p>}
                            </div>
                        </div>

                        <label className="flex items-center gap-3 text-[15px] font-medium text-slate-800 cursor-pointer p-4 rounded-2xl bg-slate-50 border border-slate-200">
                            <input
                                type="checkbox"
                                checked={data.cold_chain_certified}
                                onChange={(e) => setData('cold_chain_certified', e.target.checked)}
                                style={{ accentColor: 'var(--p-primary)' }}
                                className="w-4 h-4 rounded border-slate-200/90 shrink-0"
                            />
                            <span>Cold-Chain Storage Certified (2°C–8°C insulin &amp; biologics refrigeration)</span>
                        </label>
                    </div>
                )}

                {activeTab === 'branding' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">Logo & Stock Display</h2>
                        <label className="flex items-center gap-3 text-[15px] font-medium text-slate-800 cursor-pointer p-4 rounded-2xl bg-slate-50 border border-slate-200">
                            <input
                                type="checkbox"
                                checked={data.show_purchase_rate}
                                onChange={(e) => setData('show_purchase_rate', e.target.checked)}
                                className="w-4 h-4 rounded border-slate-200/90"
                            />
                            Show Purchase Rate (PTR) on Public Medicines Page
                        </label>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Store Logo (PNG/JPG/SVG, max 2MB)</label>
                                <input type="file" accept="image/*" onChange={(e) => setData('logo', e.target.files?.[0] || null)} className="text-sm w-full max-w-full" />
                            </div>
                            <div className="min-w-0">
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Browser Favicon (PNG/SVG/ICO, max 512KB)</label>
                                <input type="file" accept="image/*" onChange={(e) => setData('favicon', e.target.files?.[0] || null)} className="text-sm w-full max-w-full" />
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'legal' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">Legal & Grievance Officer</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" placeholder="Grievance Officer Name" value={data.grievance_officer_name} onChange={(e) => setData('grievance_officer_name', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                            <input type="email" placeholder="Grievance Officer Email" value={data.grievance_officer_email} onChange={(e) => setData('grievance_officer_email', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                            <input type="text" placeholder="Grievance Officer Phone" value={data.grievance_officer_phone} onChange={(e) => setData('grievance_officer_phone', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                            <input type="text" placeholder="Grievance Officer Address" value={data.grievance_officer_address} onChange={(e) => setData('grievance_officer_address', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Privacy Policy</label>
                            <NicEditor value={data.privacy_policy_content} onChange={(val) => setData('privacy_policy_content', val)} rows={4} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Terms & Conditions</label>
                            <NicEditor value={data.terms_content} onChange={(val) => setData('terms_content', val)} rows={4} />
                        </div>
                    </div>
                )}

                {activeTab === 'seo' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950">Google Search (SEO)</h2>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Page Title</label>
                            <input type="text" value={data.seo_title} onChange={(e) => setData('seo_title', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Search Description</label>
                            <textarea rows={3} value={data.seo_description} onChange={(e) => setData('seo_description', e.target.value)} className="w-full rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 py-2.5 text-[15px]" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Keywords</label>
                            <input type="text" value={data.seo_keywords} onChange={(e) => setData('seo_keywords', e.target.value)} className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 text-[15px]" />
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={processing}
                    style={{ backgroundColor: 'var(--p-primary)' }}
                    className="h-11 px-7 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98]"
                >
                    {processing ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </AdminLayout>
    );
}
