import { Head, router, useForm } from '@inertiajs/react';
import {
    Eye,
    EyeOff,
    ImagePlus,
    Plus,
    Save,
    Sparkles,
    Trash2,
    UploadCloud,
    X,
} from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import NicEditor from '@/components/NicEditor';
import AdminLayout from '@/layouts/AdminLayout';

interface PartnerBrand {
    id: number;
    name: string;
    logo_path: string | null;
    website_url: string | null;
    sort_order: number;
    is_active: boolean;
}

const inputClass =
    'w-full h-11 rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 hover:border-slate-300/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 transition-all px-3.5 text-[14px]';

const labelClass = 'block text-[13px] font-medium text-slate-700 mb-1.5';

export default function AdminBrands({
    brands = [],
    contents = {},
}: {
    brands: PartnerBrand[];
    contents: Record<string, string>;
}) {
    const [activeTab, setActiveTab] = useState<'who' | 'brands'>('who');
    const [brandModalOpen, setBrandModalOpen] = useState(false);
    const photoInputRef = useRef<HTMLInputElement>(null);
    const brandLogoRef = useRef<HTMLInputElement>(null);

    const [whoWeArePreview, setWhoWeArePreview] = useState<string | null>(
        contents.who_we_are_image_path ? `/storage/${contents.who_we_are_image_path}` : null
    );

    const whoForm = useForm<{
        who_we_are_eyebrow: string;
        who_we_are_title: string;
        who_we_are_lead: string;
        who_we_are_body: string;
        who_we_are_cta_text: string;
        who_we_are_cta_href: string;
        who_we_are_check_1: string;
        who_we_are_check_2: string;
        who_we_are_check_3: string;
        who_we_are_check_4: string;
        who_we_are_image: File | null;
    }>({
        who_we_are_eyebrow: contents.who_we_are_eyebrow || 'WHO WE ARE',
        who_we_are_title: contents.who_we_are_title || 'We Are The Most Trusted Pharmacy In This Town',
        who_we_are_lead:
            contents.who_we_are_lead ||
            'Licensed retail pharmacy committed to authentic medicines, transparent regulatory records, and qualified pharmacist supervision.',
        who_we_are_body:
            contents.who_we_are_body ||
            'Every prescription and over-the-counter formulation is sourced directly from authorized pharmaceutical distributors, stored under temperature-monitored conditions, and dispensed with complete batch traceability.',
        who_we_are_cta_text: contents.who_we_are_cta_text || 'More About Us',
        who_we_are_cta_href: contents.who_we_are_cta_href || '/license-details',
        who_we_are_check_1: contents.who_we_are_check_1 || 'Genuine Medicines',
        who_we_are_check_2: contents.who_we_are_check_2 || 'Registered Pharmacists',
        who_we_are_check_3: contents.who_we_are_check_3 || '2°C–8°C Cold-Chain',
        who_we_are_check_4: contents.who_we_are_check_4 || 'Pharmacy Support',
        who_we_are_image: null,
    });

    const brandForm = useForm<{
        name: string;
        website_url: string;
        sort_order: number;
        is_active: boolean;
        logo: File | null;
    }>({
        name: '',
        website_url: '',
        sort_order: brands.length + 1,
        is_active: true,
        logo: null,
    });

    const submitWhoWeAre = (e: FormEvent) => {
        e.preventDefault();
        whoForm.post('/admin/who-we-are', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const submitBrand = (e: FormEvent) => {
        e.preventDefault();
        brandForm.post('/admin/brands', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                brandForm.reset('name', 'website_url', 'logo');
                brandForm.setData('sort_order', brands.length + 2);
                setBrandModalOpen(false);
                if (brandLogoRef.current) brandLogoRef.current.value = '';
            },
        });
    };

    const toggleBrandActive = (brand: PartnerBrand) => {
        router.post(
            `/admin/brands/${brand.id}`,
            {
                name: brand.name,
                website_url: brand.website_url || '',
                sort_order: brand.sort_order,
                is_active: !brand.is_active,
            },
            { preserveScroll: true }
        );
    };

    const deleteBrand = (brand: PartnerBrand) => {
        if (!confirm(`Remove "${brand.name}"?`)) return;
        router.delete(`/admin/brands/${brand.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Brands & Who We Are">
            <Head title="Brands & Who We Are | Admin" />

            {/* Page Heading */}
            <div className="mb-5">
                <h2
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-bold text-slate-900 tracking-tight"
                >
                    Brands &amp; Who We Are
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                    Manage the &ldquo;Who We Are&rdquo; showcase section and partner brand logos on your home page.
                </p>
            </div>

            {/* Clean Underline Tabs */}
            <div className="border-b border-slate-200/90 mb-6">
                <div className="flex flex-wrap items-center gap-1">
                    <button
                        type="button"
                        onClick={() => setActiveTab('who')}
                        className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                            activeTab === 'who' ? 'text-[#0a6e58] font-semibold' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <Sparkles className={`w-4 h-4 shrink-0 ${activeTab === 'who' ? 'text-[#0a6e58]' : 'text-slate-400'}`} />
                        <span>Who We Are Section</span>
                        {activeTab === 'who' && (
                            <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0a6e58]" />
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('brands')}
                        className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                            activeTab === 'brands' ? 'text-[#0a6e58] font-semibold' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <ImagePlus className={`w-4 h-4 shrink-0 ${activeTab === 'brands' ? 'text-[#0a6e58]' : 'text-slate-400'}`} />
                        <span>Partner &amp; Brand Logos</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 tabular-nums">
                            {brands.length}
                        </span>
                        {activeTab === 'brands' && (
                            <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0a6e58]" />
                        )}
                    </button>
                </div>
            </div>

            {/* Tab 1: Who We Are Editor */}
            {activeTab === 'who' && (
                <form
                    onSubmit={submitWhoWeAre}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]/60">
                        <div>
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[16px] font-bold text-slate-900"
                            >
                                Who We Are Section
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Left photo with floating checklist card + right editorial copy.
                            </p>
                        </div>
                        <button
                            type="submit"
                            disabled={whoForm.processing}
                            style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                            className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60 shrink-0"
                        >
                            <Save className="w-3.5 h-3.5" />
                            <span>{whoForm.processing ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                    </div>

                    <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        <div className="lg:col-span-7 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Eyebrow Label</label>
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_eyebrow}
                                        onChange={(e) => whoForm.setData('who_we_are_eyebrow', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Main Heading</label>
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_title}
                                        onChange={(e) => whoForm.setData('who_we_are_title', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Lead Paragraph</label>
                                <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-[#f4f6f5]">
                                    <NicEditor
                                        value={whoForm.data.who_we_are_lead}
                                        onChange={(val) => whoForm.setData('who_we_are_lead', val)}
                                        rows={3}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Body Paragraph</label>
                                <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-[#f4f6f5]">
                                    <NicEditor
                                        value={whoForm.data.who_we_are_body}
                                        onChange={(val) => whoForm.setData('who_we_are_body', val)}
                                        rows={3}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Button Text</label>
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_cta_text}
                                        onChange={(e) => whoForm.setData('who_we_are_cta_text', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Button Link</label>
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_cta_href}
                                        onChange={(e) => whoForm.setData('who_we_are_cta_href', e.target.value)}
                                        placeholder="/license-details"
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-5 space-y-5">
                            {/* Section Photo */}
                            <div className="rounded-xl border border-slate-200/80 bg-[#f4f6f5] p-4 space-y-3">
                                <label className="block text-[13px] font-semibold text-slate-800">Section Photo</label>
                                <div
                                    onClick={() => photoInputRef.current?.click()}
                                    className="relative group h-44 rounded-xl overflow-hidden border border-dashed border-slate-300 bg-white flex items-center justify-center cursor-pointer"
                                >
                                    {whoWeArePreview ? (
                                        <>
                                            <img
                                                src={whoWeArePreview}
                                                alt="Who We Are Preview"
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 text-white text-xs font-semibold">
                                                <UploadCloud className="w-4 h-4" />
                                                <span>Change Photo</span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center gap-1.5 text-slate-400">
                                            <ImagePlus className="w-7 h-7" />
                                            <span className="text-xs font-medium text-slate-600">Upload photo</span>
                                        </div>
                                    )}
                                </div>
                                <input
                                    ref={photoInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        whoForm.setData('who_we_are_image', file);
                                        if (file) setWhoWeArePreview(URL.createObjectURL(file));
                                    }}
                                />
                                <p className="text-[11px] text-slate-500 text-center">
                                    800 × 600 px (4:3) • JPG, PNG, WebP • Max 4 MB
                                </p>
                            </div>

                            {/* Floating Checklist Items */}
                            <div className="space-y-2.5">
                                <label className="block text-[13px] font-semibold text-slate-800">
                                    Floating Checklist (4 Items)
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_check_1}
                                        onChange={(e) => whoForm.setData('who_we_are_check_1', e.target.value)}
                                        placeholder="Item 1"
                                        className={inputClass}
                                    />
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_check_2}
                                        onChange={(e) => whoForm.setData('who_we_are_check_2', e.target.value)}
                                        placeholder="Item 2"
                                        className={inputClass}
                                    />
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_check_3}
                                        onChange={(e) => whoForm.setData('who_we_are_check_3', e.target.value)}
                                        placeholder="Item 3"
                                        className={inputClass}
                                    />
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_check_4}
                                        onChange={(e) => whoForm.setData('who_we_are_check_4', e.target.value)}
                                        placeholder="Item 4"
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            )}

            {/* Tab 2: Partner & Brand Logos */}
            {activeTab === 'brands' && (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]/60">
                        <div>
                            <h3
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-[16px] font-bold text-slate-900"
                            >
                                Partner &amp; Brand Logos
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Shown in the horizontal brand strip below &ldquo;Who We Are&rdquo;.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setBrandModalOpen(true)}
                            style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                            className="inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-95 transition cursor-pointer shrink-0"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Add Brand</span>
                        </button>
                    </div>

                    <div className="p-6">
                        {brands.length === 0 ? (
                            <div className="py-12 text-center">
                                <ImagePlus className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                                <p className="text-sm font-semibold text-slate-700">No partner brands added yet</p>
                                <p className="text-xs text-slate-500 mt-1">
                                    Click &ldquo;Add Brand&rdquo; to upload your first partner logo.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {brands.map((brand) => (
                                    <div
                                        key={brand.id}
                                        className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 bg-[#f4f6f5]/50 hover:bg-white transition"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            {brand.logo_path ? (
                                                <img
                                                    src={`/storage/${brand.logo_path}`}
                                                    alt={brand.name}
                                                    className="w-14 h-10 object-contain rounded-lg bg-white border border-slate-200 p-1 shrink-0"
                                                />
                                            ) : (
                                                <div className="w-14 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-400 shrink-0">
                                                    {brand.name.slice(0, 2).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-900 truncate">{brand.name}</p>
                                                <p className="text-[11px] text-slate-500">Order: {brand.sort_order}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => toggleBrandActive(brand)}
                                                className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition cursor-pointer ${
                                                    brand.is_active
                                                        ? 'bg-[#0a6e58]/10 text-[#0a6e58]'
                                                        : 'bg-slate-200/70 text-slate-500'
                                                }`}
                                                title={brand.is_active ? 'Visible' : 'Hidden'}
                                            >
                                                {brand.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => deleteBrand(brand)}
                                                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
                                                aria-label="Delete"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Add Brand Modal (Portaled to body) */}
            {brandModalOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
                        onClick={() => setBrandModalOpen(false)}
                    >
                        <div
                            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]">
                                <h3
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Add Partner Brand
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setBrandModalOpen(false)}
                                    className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                                    aria-label="Close"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <form onSubmit={submitBrand} className="p-6 space-y-4">
                                <div>
                                    <label className={labelClass}>Brand Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={brandForm.data.name}
                                        onChange={(e) => brandForm.setData('name', e.target.value)}
                                        placeholder="e.g. Cipla, Sun Pharma"
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Website URL (optional)</label>
                                    <input
                                        type="url"
                                        value={brandForm.data.website_url}
                                        onChange={(e) => brandForm.setData('website_url', e.target.value)}
                                        placeholder="https://..."
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Display Order</label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={brandForm.data.sort_order}
                                        onChange={(e) => brandForm.setData('sort_order', Number(e.target.value))}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Logo Image (180×60px, 3:1 • Max 2MB)</label>
                                    <input
                                        ref={brandLogoRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                                        onChange={(e) => brandForm.setData('logo', e.target.files?.[0] || null)}
                                        className="hidden"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => brandLogoRef.current?.click()}
                                        className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#f4f6f5] border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-white cursor-pointer"
                                    >
                                        <UploadCloud className="w-4 h-4 text-[#0a6e58]" />
                                        <span>{brandForm.data.logo ? brandForm.data.logo.name : 'Choose Logo'}</span>
                                    </button>
                                </div>
                                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setBrandModalOpen(false)}
                                        className="h-9 px-4 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={brandForm.processing}
                                        style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                        className="h-9 px-5 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer disabled:opacity-60"
                                    >
                                        {brandForm.processing ? 'Adding...' : 'Add Brand'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>,
                    document.body
                )}
        </AdminLayout>
    );
}
