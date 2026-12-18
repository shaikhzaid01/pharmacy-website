import { Head, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Check, ChevronDown, FileText, Globe, Home, Mail, Palette, Pill, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import NicEditor from '@/components/NicEditor';
import AdminLayout from '@/layouts/AdminLayout';
import { CURATED_PALETTES, ThemePalette } from '@/lib/palettes';

interface ContentItem {
    key: string;
    label: string;
    group: string;
    value: string;
}

const CMS_PAGES = [
    {
        id: 'home',
        label: 'Home Page',
        description: 'Hero headlines, quick stock search, verified trust dock, and live stock highlights.',
        groups: ['hero'],
        icon: Home,
    },
    {
        id: 'licenses',
        label: 'License Details',
        description: 'Section heading, subtitle, and empty-state copy for drug licenses.',
        groups: ['license'],
        icon: ShieldCheck,
    },
    {
        id: 'pharmacists',
        label: 'Registered Pharmacists',
        description: 'Team section heading, appointment badge label, and empty-state copy.',
        groups: ['pharmacist'],
        icon: Users,
    },
    {
        id: 'medicines',
        label: 'Medicines',
        description: 'Live stock page title, search placeholder, button label, and regulatory disclaimer.',
        groups: ['medicines'],
        icon: Pill,
    },
    {
        id: 'contact',
        label: 'Contact Us',
        description: 'Premises & hours headings, inquiry form copy, and confirmation message.',
        groups: ['contact'],
        icon: Mail,
    },
    {
        id: 'header_footer',
        label: 'Header & Footer',
        description: 'Top navigation labels, quick lookup button, footer headings, and disclaimer.',
        groups: ['nav', 'footer'],
        icon: Globe,
    },
    {
        id: 'legal',
        label: 'Privacy & Terms',
        description: 'Page titles and grievance officer card heading for legal pages.',
        groups: ['legal'],
        icon: FileText,
    },
] as const;

const RICH_TEXT_KEYS = ['hero_lead', 'medicines_disclaimer', 'footer_disclaimer'];

const SECTION_TOGGLES = [
    { key: 'hero_search', label: 'Hero Quick Stock Search', description: 'Show the instant medicine search bar inside the home hero section.' },
    { key: 'trust_dock', label: 'Verified Trust Dock', description: 'Display the regulatory compliance & verification strip below the hero.' },
    { key: 'home_license', label: 'Home License Summary', description: 'Show primary drug license details card on the home page.' },
    { key: 'home_pharmacists', label: 'Home Registered Pharmacists', description: 'Showcase currently appointed pharmacists on the home page.' },
    { key: 'home_stock', label: 'Home Live Stock Highlights', description: 'Display featured medicines and live stock status on the home page.' },
    { key: 'home_guarantees', label: 'Home Pharmacy Guarantees', description: 'Show cold-chain, genuine sourcing, and billing assurance cards.' },
    { key: 'home_how_it_works', label: 'Home How It Works', description: 'Display the step-by-step patient lookup & pickup guide.' },
    { key: 'home_faq', label: 'Home FAQ Accordion', description: 'Show frequently asked questions on the home page.' },
    { key: 'home_contact', label: 'Home Contact & Hours', description: 'Display premises address, map link, and opening hours on the home page.' },
    { key: 'contact_form', label: 'Public Contact Inquiry Form', description: 'Allow visitors to submit inquiries from the Contact Us page.' },
    { key: 'medicines_inquiry', label: 'Medicines Availability Inquiry', description: 'Show quick inquiry trigger for medicines on the live stock page.' },
    { key: 'footer_grievance', label: 'Footer Grievance Officer', description: 'Display grievance officer contact details in the public footer.' },
] as const;

type ToggleKey = (typeof SECTION_TOGGLES)[number]['key'];

export default function AdminAppearance({ settings, contents }: { settings: any; contents: ContentItem[] }) {
    const heroForm = useForm<{ hero_banner: File | null; remove_hero_banner: boolean }>({
        hero_banner: null,
        remove_hero_banner: false,
    });

    const submitHeroBanner = (e: FormEvent) => {
        e.preventDefault();
        heroForm.post('/admin/appearance/hero-banner', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => heroForm.reset('hero_banner', 'remove_hero_banner'),
        });
    };

    const removeHeroBanner = () => {
        heroForm.transform(() => ({ hero_banner: null, remove_hero_banner: true }));
        heroForm.post('/admin/appearance/hero-banner', {
            preserveScroll: true,
            onFinish: () => heroForm.transform((data) => data),
        });
    };
    const [activeTab, setActiveTab] = useState<'theme' | 'text' | 'toggles'>('theme');
    const [showCustomColors, setShowCustomColors] = useState(false);
    const [activePageId, setActivePageId] = useState<string>('home');

    const defaultToggles = SECTION_TOGGLES.reduce(
        (acc, item) => {
            acc[item.key] = settings?.section_toggles?.[item.key] ?? true;
            return acc;
        },
        {} as Record<ToggleKey, boolean>,
    );

    const togglesForm = useForm<{ section_toggles: Record<ToggleKey, boolean> }>({
        section_toggles: defaultToggles,
    });

    const themeForm = useForm({
        theme_preset: settings.theme_preset || 'clinical-jade',
        color_primary: settings.color_primary || '#0F766E',
        color_secondary: settings.color_secondary || '#0B1324',
        color_accent: settings.color_accent || '#0D9488',
        color_background: settings.color_background || '#F7FAF9',
        color_surface: settings.color_surface || '#FFFFFF',
        color_text: settings.color_text || '#0B1324',
    });

    const contentForm = useForm({
        contents: contents.map((c) => ({ key: c.key, label: c.label, group: c.group, value: c.value })),
    });

    const activePage = useMemo(() => CMS_PAGES.find((p) => p.id === activePageId) || CMS_PAGES[0], [activePageId]);

    const pageItems = useMemo(
        () =>
            contentForm.data.contents
                .map((item, index) => ({ ...item, index }))
                .filter((item) => (activePage.groups as readonly string[]).includes(item.group)),
        [contentForm.data.contents, activePage],
    );

    const applyPreset = (preset: ThemePalette) => {
        themeForm.setData({
            theme_preset: preset.id,
            color_primary: preset.color_primary,
            color_secondary: preset.color_secondary,
            color_accent: preset.color_accent,
            color_background: preset.color_background,
            color_surface: preset.color_surface,
            color_text: preset.color_text,
        });
    };

    const submitTheme = (e: FormEvent) => {
        e.preventDefault();
        themeForm.post('/admin/appearance/theme');
    };

    const submitContents = (e: FormEvent) => {
        e.preventDefault();
        contentForm.post('/admin/appearance/contents');
    };

    const submitToggles = (e: FormEvent) => {
        e.preventDefault();
        togglesForm.post('/admin/appearance/toggles');
    };

    const toggleSection = (key: ToggleKey) => {
        togglesForm.setData('section_toggles', {
            ...togglesForm.data.section_toggles,
            [key]: !togglesForm.data.section_toggles[key],
        });
    };

    return (
        <AdminLayout title="Appearance & Page-by-Page CMS">
            <Head title="Appearance & Content" />

            {/* Top Mode Switcher */}
            <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200 mb-6 w-full sm:w-fit shadow-2xs">
                <button
                    type="button"
                    onClick={() => setActiveTab('theme')}
                    style={activeTab === 'theme' ? { backgroundColor: 'var(--p-primary)', color: '#fff' } : undefined}
                    className={`inline-flex items-center gap-2 h-10 px-4 sm:px-5 rounded-xl text-sm font-semibold transition theme-focus ${
                        activeTab === 'theme' ? '' : 'text-slate-600 hover:text-slate-950'
                    }`}
                >
                    <Palette className="w-4 h-4 shrink-0" />
                    <span>1. Curated Color Palettes</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('text')}
                    style={activeTab === 'text' ? { backgroundColor: 'var(--p-primary)', color: '#fff' } : undefined}
                    className={`inline-flex items-center gap-2 h-10 px-4 sm:px-5 rounded-xl text-sm font-semibold transition theme-focus ${
                        activeTab === 'text' ? '' : 'text-slate-600 hover:text-slate-950'
                    }`}
                >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>2. Page-by-Page Website Text</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('toggles')}
                    style={activeTab === 'toggles' ? { backgroundColor: 'var(--p-primary)', color: '#fff' } : undefined}
                    className={`inline-flex items-center gap-2 h-10 px-4 sm:px-5 rounded-xl text-sm font-semibold transition theme-focus ${
                        activeTab === 'toggles' ? '' : 'text-slate-600 hover:text-slate-950'
                    }`}
                >
                    <SlidersHorizontal className="w-4 h-4 shrink-0" />
                    <span>3. Section & Feature Toggles</span>
                </button>
            </div>

            {activeTab === 'theme' && (
                    <form onSubmit={submitHeroBanner} className="mb-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">Hero Banner Image</h2>
                                <p className="text-xs text-slate-500 mt-0.5">Upload a wide, high-resolution pharmacy photo (JPG, PNG, WebP, max 4MB) for the homepage hero background.</p>
                            </div>
                            {settings?.hero_banner_path && (
                                <button
                                    type="button"
                                    onClick={removeHeroBanner}
                                    disabled={heroForm.processing}
                                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition shrink-0"
                                >
                                    Remove Banner
                                </button>
                            )}
                        </div>
                        {settings?.hero_banner_path && (
                            <div className="mb-4 rounded-xl overflow-hidden border border-slate-200 h-40 bg-slate-100">
                                <img
                                    src={`/storage/${settings.hero_banner_path}`}
                                    alt="Current Hero Banner"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) => heroForm.setData('hero_banner', e.target.files?.[0] ?? null)}
                                className="block w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                            />
                            <button
                                type="submit"
                                disabled={heroForm.processing || !heroForm.data.hero_banner}
                                style={{ backgroundColor: 'var(--p-primary)' }}
                                className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white shadow-xs disabled:opacity-50 shrink-0"
                            >
                                {heroForm.processing ? 'Uploading...' : 'Save Banner'}
                            </button>
                        </div>
                        {heroForm.errors.hero_banner && (
                            <p className="text-xs text-rose-600 mt-2">{heroForm.errors.hero_banner}</p>
                        )}
                    </form>
            )}

            {activeTab === 'theme' && (
                <form onSubmit={submitTheme} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
                    <div>
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-bold text-slate-950">
                            Curated Clinical & Editorial Palettes
                        </h2>
                        <p className="text-sm text-slate-600 mt-1">
                            Contrast-verified (WCAG AA) palettes that apply cohesively across both the public portal and admin dashboard.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {CURATED_PALETTES.map((p) => {
                            const selected = themeForm.data.theme_preset === p.id;
                            return (
                                <motion.button
                                    key={p.id}
                                    type="button"
                                    whileTap={{ scale: 0.99 }}
                                    onClick={() => applyPreset(p)}
                                    style={
                                        selected
                                            ? {
                                                  borderColor: p.color_primary,
                                                  backgroundColor: `color-mix(in srgb, ${p.color_primary} 6%, white)`,
                                                  boxShadow: `0 0 0 2px ${p.color_primary}`,
                                              }
                                            : undefined
                                    }
                                    className={`p-5 rounded-2xl border text-left transition flex flex-col justify-between gap-4 ${
                                        selected ? '' : 'border-slate-200 hover:border-slate-200/90 bg-white'
                                    }`}
                                >
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-[15px] font-bold text-slate-950">{p.name}</p>
                                            {selected && (
                                                <span
                                                    style={{ backgroundColor: p.color_primary }}
                                                    className="w-5 h-5 rounded-full text-white flex items-center justify-center shrink-0"
                                                >
                                                    <Check className="w-3 h-3" />
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-600 leading-relaxed">{p.tagline}</p>
                                    </div>

                                    {/* Mini Live Surface Preview */}
                                    <div
                                        style={{ backgroundColor: p.color_background, borderColor: 'rgba(15,23,42,0.08)' }}
                                        className="rounded-xl border p-2.5 space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color_primary }} />
                                                <span className="h-2 w-14 rounded-full" style={{ backgroundColor: p.color_text, opacity: 0.75 }} />
                                            </div>
                                            <span className="h-4 px-2 rounded-md text-[10px] font-semibold text-white flex items-center" style={{ backgroundColor: p.color_primary }}>
                                                CTA
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 pt-1">
                                            {[p.color_primary, p.color_secondary, p.color_accent, p.color_background, p.color_text].map((hex, i) => (
                                                <span key={i} className="w-5 h-5 rounded-full border border-slate-200/90 shadow-2xs" style={{ backgroundColor: hex }} />
                                            ))}
                                        </div>
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Collapsible Advanced Custom Colors */}
                    <div className="pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={() => setShowCustomColors(!showCustomColors)}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-950"
                        >
                            <ChevronDown className={`w-4 h-4 transition-transform ${showCustomColors ? 'rotate-180' : ''}`} />
                            Customize Individual Color Tokens (Optional)
                        </button>

                        {showCustomColors && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                                {[
                                    ['color_primary', 'Primary Brand'],
                                    ['color_secondary', 'Secondary / Footer'],
                                    ['color_accent', 'Accent Highlight'],
                                    ['color_background', 'Page Canvas'],
                                    ['color_surface', 'Card Surface'],
                                    ['color_text', 'Body / Heading Ink'],
                                ].map(([field, label]) => (
                                    <div key={field} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60">
                                        <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="color"
                                                value={(themeForm.data as any)[field]}
                                                onChange={(e) => {
                                                    themeForm.setData({
                                                        ...themeForm.data,
                                                        theme_preset: 'custom',
                                                        [field]: e.target.value,
                                                    });
                                                }}
                                                className="w-10 h-10 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all cursor-pointer shrink-0 bg-white p-0.5"
                                            />
                                            <input
                                                type="text"
                                                value={(themeForm.data as any)[field]}
                                                onChange={(e) => {
                                                    themeForm.setData({
                                                        ...themeForm.data,
                                                        theme_preset: 'custom',
                                                        [field]: e.target.value,
                                                    });
                                                }}
                                                className="w-full h-10 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all bg-white px-3 text-sm font-mono uppercase theme-ring"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={themeForm.processing}
                        style={{ backgroundColor: 'var(--p-primary)' }}
                        className="h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98]"
                    >
                        {themeForm.processing ? 'Saving...' : 'Save Theme & Colors'}
                    </button>
                </form>
            )}

            {activeTab === 'text' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Page Selector Sidebar */}
                    <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-4 space-y-1.5 shadow-xs">
                        <p className="px-3 pt-1 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Select Website Page
                        </p>
                        {CMS_PAGES.map((page) => {
                            const Icon = page.icon;
                            const active = activePageId === page.id;
                            const count = contentForm.data.contents.filter((c) =>
                                (page.groups as readonly string[]).includes(c.group),
                            ).length;
                            return (
                                <button
                                    key={page.id}
                                    type="button"
                                    onClick={() => setActivePageId(page.id)}
                                    style={
                                        active
                                            ? { backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }
                                            : undefined
                                    }
                                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl text-left transition ${
                                        active ? 'font-semibold' : 'text-slate-700 hover:bg-slate-50 font-medium'
                                    }`}
                                >
                                    <span className="flex items-center gap-3 min-w-0">
                                        <Icon className="w-4 h-4 shrink-0" />
                                        <span className="truncate text-[15px]">{page.label}</span>
                                    </span>
                                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500 shrink-0 tabular-nums">
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Selected Page Fields Form */}
                    <form
                        onSubmit={submitContents}
                        className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs"
                    >
                        <div className="pb-4 border-b border-slate-100">
                            <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-bold text-slate-950">
                                {activePage.label}
                            </h2>
                            <p className="text-sm text-slate-600 mt-1">{activePage.description}</p>
                        </div>

                        <div className="space-y-5">
                            {pageItems.map((item) => {
                                const isRich = RICH_TEXT_KEYS.includes(item.key);
                                return (
                                    <div key={item.key} className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <label className="block text-sm font-medium text-slate-800">{item.label}</label>
                                            <span className="text-[11px] font-mono text-slate-400">{item.key}</span>
                                        </div>
                                        {isRich ? (
                                            <NicEditor
                                                value={item.value}
                                                rows={3}
                                                onChange={(val) => {
                                                    const next = [...contentForm.data.contents];
                                                    next[item.index] = { ...next[item.index], value: val };
                                                    contentForm.setData('contents', next);
                                                }}
                                            />
                                        ) : (
                                            <input
                                                type="text"
                                                value={item.value}
                                                onChange={(e) => {
                                                    const next = [...contentForm.data.contents];
                                                    next[item.index] = { ...next[item.index], value: e.target.value };
                                                    contentForm.setData('contents', next);
                                                }}
                                                className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all bg-white px-3.5 text-[15px] theme-ring transition"
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="pt-2 flex items-center justify-between gap-4 border-t border-slate-100">
                            <p className="text-xs text-slate-500">Changes apply immediately to the live public portal.</p>
                            <button
                                type="submit"
                                disabled={contentForm.processing}
                                style={{ backgroundColor: 'var(--p-primary)' }}
                                className="h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98]"
                            >
                                {contentForm.processing ? 'Saving...' : `Save ${activePage.label}`}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {activeTab === 'toggles' && (
                <form onSubmit={submitToggles} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                        <div>
                            <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-bold text-slate-950">
                                Section & Feature Visibility
                            </h2>
                            <p className="text-sm text-slate-600 mt-1">
                                Turn public portal sections and interactive features ON or OFF without touching code.
                            </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => {
                                    const allOn = SECTION_TOGGLES.reduce((acc, t) => ({ ...acc, [t.key]: true }), {} as Record<ToggleKey, boolean>);
                                    togglesForm.setData('section_toggles', allOn);
                                }}
                                className="h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 theme-focus transition"
                            >
                                Enable All
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {SECTION_TOGGLES.map((item) => {
                            const enabled = Boolean(togglesForm.data.section_toggles[item.key]);
                            return (
                                <div
                                    key={item.key}
                                    style={
                                        enabled
                                            ? {
                                                  borderColor: 'var(--p-primary-border)',
                                                  backgroundColor: 'color-mix(in srgb, var(--p-primary) 4%, white)',
                                              }
                                            : undefined
                                    }
                                    className={`rounded-2xl border p-4 sm:p-5 flex items-start justify-between gap-4 transition ${
                                        enabled ? '' : 'border-slate-200 bg-slate-50/60'
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="text-[15px] font-semibold text-slate-950">{item.label}</p>
                                            <span
                                                style={enabled ? { backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' } : undefined}
                                                className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                                    enabled ? '' : 'bg-slate-200 text-slate-600'
                                                }`}
                                            >
                                                {enabled ? 'ON' : 'OFF'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.description}</p>
                                    </div>

                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={enabled}
                                        aria-label={item.label}
                                        onClick={() => toggleSection(item.key)}
                                        style={enabled ? { backgroundColor: 'var(--p-primary)' } : undefined}
                                        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors theme-focus ${
                                            enabled ? '' : 'bg-slate-300'
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                                                enabled ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                        <p className="text-xs text-slate-500">Disabled sections are hidden immediately from the public pharmacy portal.</p>
                        <button
                            type="submit"
                            disabled={togglesForm.processing}
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98] theme-focus"
                        >
                            {togglesForm.processing ? 'Saving...' : 'Save Section Toggles'}
                        </button>
                    </div>
                </form>
            )}
        </AdminLayout>
    );
}
