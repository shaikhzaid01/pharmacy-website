import { Head, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    Check,
    ChevronDown,
    FileText,
    Globe,
    Home,
    Mail,
    Palette,
    Pill,
    ShieldCheck,
    SlidersHorizontal,
    UploadCloud,
    Users,
} from 'lucide-react';
import { FormEvent, useMemo, useRef, useState } from 'react';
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

const inputClass =
    'w-full h-11 rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 hover:border-slate-300/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 transition-all px-3.5 text-[14px]';

function ToggleSwitch({
    checked,
    onChange,
    label,
}: {
    checked: boolean;
    onChange: () => void;
    label: string;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={onChange}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0a6e58]/40 focus-visible:ring-offset-2 ${
                checked ? 'bg-[#0a6e58]' : 'bg-slate-300'
            }`}
        >
            <span
                className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
                }`}
            />
        </button>
    );
}

export default function AdminAppearance({ settings, contents }: { settings: any; contents: ContentItem[] }) {
    const heroInputRef = useRef<HTMLInputElement>(null);
    const [activeTab, setActiveTab] = useState<'theme' | 'text' | 'toggles'>('theme');
    const [showCustomColors, setShowCustomColors] = useState(false);
    const [activePageId, setActivePageId] = useState<string>('home');

    const heroForm = useForm<{ hero_banner: File | null; remove_hero_banner: boolean }>({
        hero_banner: null,
        remove_hero_banner: false,
    });

    const submitHeroBanner = (e: FormEvent) => {
        e.preventDefault();
        heroForm.post('/admin/appearance/hero-banner', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                heroForm.reset('hero_banner', 'remove_hero_banner');
                if (heroInputRef.current) heroInputRef.current.value = '';
            },
        });
    };

    const removeHeroBanner = () => {
        heroForm.transform(() => ({ hero_banner: null, remove_hero_banner: true }));
        heroForm.post('/admin/appearance/hero-banner', {
            preserveScroll: true,
            onFinish: () => heroForm.transform((data) => data),
        });
    };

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
        themeForm.post('/admin/appearance/theme', { preserveScroll: true });
    };

    const submitContents = (e: FormEvent) => {
        e.preventDefault();
        contentForm.post('/admin/appearance/contents', { preserveScroll: true });
    };

    const submitToggles = (e: FormEvent) => {
        e.preventDefault();
        togglesForm.post('/admin/appearance/toggles', { preserveScroll: true });
    };

    const toggleSection = (key: ToggleKey) => {
        togglesForm.setData('section_toggles', {
            ...togglesForm.data.section_toggles,
            [key]: !togglesForm.data.section_toggles[key],
        });
    };

    const colorTokens = [
        { key: 'color_primary', label: 'Primary Color' },
        { key: 'color_secondary', label: 'Secondary Color' },
        { key: 'color_accent', label: 'Accent Color' },
        { key: 'color_background', label: 'Background' },
        { key: 'color_surface', label: 'Card Surface' },
        { key: 'color_text', label: 'Body Text' },
    ] as const;

    return (
        <AdminLayout title="Appearance & Page-by-Page CMS">
            <Head title="Appearance & Content" />

            {/* Page Heading */}
            <div className="mb-5">
                <h2
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-bold text-slate-900 tracking-tight"
                >
                    Appearance &amp; CMS
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                    Customize your hero banner, brand color palette, page copy, and visible website sections.
                </p>
            </div>

            {/* Clean Underline Tabs (No Scrollbar) */}
            <div className="border-b border-slate-200/90 mb-6">
                <div className="flex flex-wrap items-center gap-1">
                    {[
                        { id: 'theme', label: 'Color Palettes & Banner', icon: Palette },
                        { id: 'text', label: 'Website Text', icon: FileText },
                        { id: 'toggles', label: 'Section Toggles', icon: SlidersHorizontal },
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id as 'theme' | 'text' | 'toggles')}
                                className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                    active ? 'text-[#0a6e58] font-semibold' : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#0a6e58]' : 'text-slate-400'}`} />
                                <span>{tab.label}</span>
                                {active && (
                                    <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0a6e58]" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Tab 1: Hero Banner & Color Palettes */}
            {activeTab === 'theme' && (
                <div className="space-y-6">
                    {/* Hero Banner Card — Sleek Compact Overlay Layout */}
                    <form
                        onSubmit={submitHeroBanner}
                        className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center gap-5">
                            <div
                                onClick={() => heroInputRef.current?.click()}
                                className="relative group w-full lg:w-[420px] h-36 rounded-xl overflow-hidden border border-slate-200/80 bg-[#f4f6f5] shrink-0 cursor-pointer flex items-center justify-center"
                            >
                                {settings?.hero_banner_path ? (
                                    <>
                                        <img
                                            src={`/storage/${settings.hero_banner_path}`}
                                            alt="Current Hero Banner"
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 text-white text-xs font-semibold">
                                            <UploadCloud className="w-4 h-4" />
                                            <span>Replace Image</span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center gap-1.5 text-slate-400 group-hover:text-[#0a6e58] transition">
                                        <UploadCloud className="w-7 h-7" />
                                        <span className="text-xs font-medium text-slate-600">Click to upload banner</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 min-w-0 space-y-3">
                                <div>
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-[16px] font-bold text-slate-900"
                                    >
                                        Homepage Hero Banner
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                        Upload a wide, high-resolution pharmacy photo (JPG, PNG, WebP • Max 4MB). Click the preview to replace it anytime.
                                    </p>
                                </div>

                                <input
                                    ref={heroInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => heroForm.setData('hero_banner', e.target.files?.[0] ?? null)}
                                    className="hidden"
                                />

                                <div className="flex flex-wrap items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => heroInputRef.current?.click()}
                                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#f4f6f5] border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-white hover:border-slate-300 transition cursor-pointer"
                                    >
                                        <UploadCloud className="w-3.5 h-3.5 text-[#0a6e58]" />
                                        <span>{settings?.hero_banner_path ? 'Change Banner' : 'Upload Banner'}</span>
                                    </button>
                                    {heroForm.data.hero_banner && (
                                        <button
                                            type="submit"
                                            disabled={heroForm.processing}
                                            style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                            className="h-9 px-5 rounded-full text-xs font-semibold text-white shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                                        >
                                            {heroForm.processing ? 'Saving...' : 'Save Banner'}
                                        </button>
                                    )}
                                    {settings?.hero_banner_path && (
                                        <button
                                            type="button"
                                            onClick={removeHeroBanner}
                                            disabled={heroForm.processing}
                                            className="h-9 px-4 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>

                                {heroForm.data.hero_banner && (
                                    <p className="text-xs text-[#0a6e58] font-medium truncate">
                                        Selected: {heroForm.data.hero_banner.name}
                                    </p>
                                )}
                                {heroForm.errors.hero_banner && (
                                    <p className="text-xs text-rose-600">{heroForm.errors.hero_banner}</p>
                                )}
                            </div>
                        </div>
                    </form>

                    {/* Color Palettes Card */}
                    <form
                        onSubmit={submitTheme}
                        className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 space-y-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
                    >
                        <div>
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[16px] font-bold text-slate-900"
                            >
                                Curated Clinical &amp; Editorial Palettes
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Contrast-verified (WCAG AA) palettes applied across your public portal and browser theme color.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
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
                                                      backgroundColor: `color-mix(in srgb, ${p.color_primary} 4%, white)`,
                                                  }
                                                : undefined
                                        }
                                        className={`p-4 rounded-xl border text-left transition flex flex-col gap-3 cursor-pointer ${
                                            selected
                                                ? 'shadow-xs'
                                                : 'border-slate-200/80 bg-[#f4f6f5]/50 hover:bg-white hover:border-slate-300'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-[14px] font-bold text-slate-900 truncate">{p.name}</p>
                                                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                                                    {p.tagline}
                                                </p>
                                            </div>
                                            {selected && (
                                                <span
                                                    style={{ backgroundColor: p.color_primary }}
                                                    className="w-5 h-5 rounded-full text-white flex items-center justify-center shrink-0"
                                                >
                                                    <Check className="w-3 h-3" />
                                                </span>
                                            )}
                                        </div>

                                        {/* Sleek connected color swatch bar */}
                                        <div className="flex h-6 w-full overflow-hidden rounded-lg border border-slate-200/80">
                                            {[
                                                p.color_primary,
                                                p.color_accent,
                                                p.color_secondary,
                                                p.color_text,
                                                p.color_background,
                                            ].map((hex, i) => (
                                                <span key={i} style={{ backgroundColor: hex }} className="flex-1 h-full" />
                                            ))}
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Collapsible Custom Color Tokens */}
                        <div className="border-t border-slate-100 pt-4">
                            <button
                                type="button"
                                onClick={() => setShowCustomColors((s) => !s)}
                                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-[#0a6e58] cursor-pointer"
                            >
                                <ChevronDown
                                    className={`w-4 h-4 transition-transform ${showCustomColors ? 'rotate-180' : ''}`}
                                />
                                <span>Customize Individual Color Tokens (Optional)</span>
                            </button>

                            {showCustomColors && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                                    {colorTokens.map((tok) => (
                                        <div key={tok.key}>
                                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                                {tok.label}
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="color"
                                                    value={themeForm.data[tok.key]}
                                                    onChange={(e) => themeForm.setData(tok.key, e.target.value)}
                                                    className="w-10 h-10 rounded-xl border border-slate-200 bg-[#f4f6f5] p-1 cursor-pointer shrink-0"
                                                />
                                                <input
                                                    type="text"
                                                    value={themeForm.data[tok.key]}
                                                    onChange={(e) => themeForm.setData(tok.key, e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end pt-2 border-t border-slate-100">
                            <button
                                type="submit"
                                disabled={themeForm.processing}
                                style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                className="h-10 px-6 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                            >
                                {themeForm.processing ? 'Saving...' : 'Save Theme & Colors'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tab 2: Page-by-Page Website Text */}
            {activeTab === 'text' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Sticky Page Selector */}
                    <aside className="lg:col-span-3 lg:sticky lg:top-[88px] bg-white rounded-2xl border border-slate-200/80 p-3 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-1">
                        <p className="px-3 pt-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Website Pages
                        </p>
                        {CMS_PAGES.map((page) => {
                            const Icon = page.icon;
                            const active = page.id === activePageId;
                            const fieldCount = contentForm.data.contents.filter((c) =>
                                (page.groups as readonly string[]).includes(c.group),
                            ).length;
                            return (
                                <button
                                    key={page.id}
                                    type="button"
                                    onClick={() => setActivePageId(page.id)}
                                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-[13px] transition cursor-pointer ${
                                        active
                                            ? 'bg-[#0a6e58]/10 text-[#0a6e58] font-semibold'
                                            : 'text-slate-600 hover:bg-[#f4f6f5] hover:text-slate-900 font-medium'
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5 min-w-0">
                                        <Icon
                                            className={`w-4 h-4 shrink-0 ${active ? 'text-[#0a6e58]' : 'text-slate-400'}`}
                                        />
                                        <span className="truncate">{page.label}</span>
                                    </span>
                                    <span
                                        className={`text-[11px] px-1.5 py-0.5 rounded-full tabular-nums shrink-0 ${
                                            active
                                                ? 'bg-[#0a6e58]/15 text-[#0a6e58]'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        {fieldCount}
                                    </span>
                                </button>
                            );
                        })}
                    </aside>

                    {/* Right 2-Column Editor Card */}
                    <form
                        onSubmit={submitContents}
                        className="lg:col-span-9 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]/60">
                            <div className="min-w-0">
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[16px] font-bold text-slate-900"
                                >
                                    {activePage.label}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">{activePage.description}</p>
                            </div>
                            <button
                                type="submit"
                                disabled={contentForm.processing}
                                style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                className="h-9 px-5 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60 shrink-0"
                            >
                                {contentForm.processing ? 'Saving...' : 'Save Page Text'}
                            </button>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {pageItems.map((item) => {
                                const isRich = RICH_TEXT_KEYS.includes(item.key);
                                return (
                                    <div key={item.key} className={isRich ? 'md:col-span-2' : ''}>
                                        <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                                            {item.label}
                                        </label>
                                        {isRich ? (
                                            <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-[#f4f6f5]">
                                                <NicEditor
                                                    value={item.value}
                                                    onChange={(val) => {
                                                        const next = [...contentForm.data.contents];
                                                        next[item.index] = { ...next[item.index], value: val };
                                                        contentForm.setData('contents', next);
                                                    }}
                                                    rows={3}
                                                />
                                            </div>
                                        ) : (
                                            <input
                                                type="text"
                                                value={item.value}
                                                onChange={(e) => {
                                                    const next = [...contentForm.data.contents];
                                                    next[item.index] = { ...next[item.index], value: e.target.value };
                                                    contentForm.setData('contents', next);
                                                }}
                                                className={inputClass}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </form>
                </div>
            )}

            {/* Tab 3: Section & Feature Toggles */}
            {activeTab === 'toggles' && (
                <form
                    onSubmit={submitToggles}
                    className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5"
                >
                    <div>
                        <h3
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-[16px] font-bold text-slate-900"
                        >
                            Section &amp; Feature Toggles
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Enable or hide individual sections on your public pharmacy portal.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {SECTION_TOGGLES.map((item) => (
                            <div
                                key={item.key}
                                className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#f4f6f5] border border-slate-200/80 hover:border-[#0a6e58]/30 transition"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.description}</p>
                                </div>
                                <ToggleSwitch
                                    checked={Boolean(togglesForm.data.section_toggles[item.key])}
                                    onChange={() => toggleSection(item.key)}
                                    label={item.label}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end pt-3 border-t border-slate-100">
                        <button
                            type="submit"
                            disabled={togglesForm.processing}
                            style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                            className="h-10 px-6 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                        >
                            {togglesForm.processing ? 'Saving...' : 'Save Toggles'}
                        </button>
                    </div>
                </form>
            )}
        </AdminLayout>
    );
}
