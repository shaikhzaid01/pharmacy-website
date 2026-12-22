import { Head, router, useForm } from '@inertiajs/react';
import { ImagePlus, Plus, Save, Trash2, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { FormEvent, useState } from 'react';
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

export default function AdminBrands({
    brands = [],
    contents = {},
}: {
    brands: PartnerBrand[];
    contents: Record<string, string>;
}) {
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

            <div className="max-w-5xl mx-auto space-y-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Brands & Who We Are</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage the "Who We Are" showcase section and partner/brand logos displayed on the home page.
                    </p>
                </div>

                {/* Who We Are Editor */}
                <form
                    onSubmit={submitWhoWeAre}
                    className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs"
                >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Who We Are Section</h2>
                            <p className="text-xs text-slate-500">
                                Left photo with floating teal checklist card + right editorial copy.
                            </p>
                        </div>
                        <button
                            type="submit"
                            disabled={whoForm.processing}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition disabled:opacity-50"
                        >
                            <Save className="w-4 h-4" />
                            {whoForm.processing ? 'Saving...' : 'Save Who We Are'}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Eyebrow Label</label>
                                <input
                                    type="text"
                                    value={whoForm.data.who_we_are_eyebrow}
                                    onChange={(e) => whoForm.setData('who_we_are_eyebrow', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Main Heading</label>
                                <input
                                    type="text"
                                    value={whoForm.data.who_we_are_title}
                                    onChange={(e) => whoForm.setData('who_we_are_title', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Lead Paragraph</label>
                                <NicEditor
                                    value={whoForm.data.who_we_are_lead}
                                    onChange={(val) => whoForm.setData('who_we_are_lead', val)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Body Paragraph</label>
                                <NicEditor
                                    value={whoForm.data.who_we_are_body}
                                    onChange={(val) => whoForm.setData('who_we_are_body', val)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Button Text</label>
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_cta_text}
                                        onChange={(e) => whoForm.setData('who_we_are_cta_text', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Button Link <span className="font-normal text-slate-400">(e.g. /license-details, /medicines, /contact)</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_cta_href}
                                        onChange={(e) => whoForm.setData('who_we_are_cta_href', e.target.value)}
                                        placeholder="/license-details"
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Section Photo</label>
                                <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center space-y-3">
                                    {whoWeArePreview && (
                                        <img
                                            src={whoWeArePreview}
                                            alt="Who We Are Preview"
                                            className="w-full h-40 object-cover rounded-lg"
                                        />
                                    )}
                                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer">
                                        <ImagePlus className="w-4 h-4" />
                                        <span>{whoWeArePreview ? 'Change Photo' : 'Upload Photo'}</span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] || null;
                                                whoForm.setData('who_we_are_image', file);
                                                if (file) {
                                                    setWhoWeArePreview(URL.createObjectURL(file));
                                                }
                                            }}
                                        />
                                    </label>
                                    <p className="text-[11px] text-slate-500">
                                        Recommended: <strong>800 × 600 px</strong> (4:3) • Format: JPG, PNG, WebP • Max: <strong>4 MB</strong>
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-xs font-semibold text-slate-700">
                                    Floating Teal Card Checklist (4 items)
                                </label>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_check_1}
                                        onChange={(e) => whoForm.setData('who_we_are_check_1', e.target.value)}
                                        placeholder="Item 1"
                                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                    />
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_check_2}
                                        onChange={(e) => whoForm.setData('who_we_are_check_2', e.target.value)}
                                        placeholder="Item 2"
                                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                    />
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_check_3}
                                        onChange={(e) => whoForm.setData('who_we_are_check_3', e.target.value)}
                                        placeholder="Item 3"
                                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                    />
                                    <input
                                        type="text"
                                        value={whoForm.data.who_we_are_check_4}
                                        onChange={(e) => whoForm.setData('who_we_are_check_4', e.target.value)}
                                        placeholder="Item 4"
                                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </form>

                {/* Partner Brands Manager */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
                    <div className="border-b border-slate-100 pb-4">
                        <h2 className="text-lg font-bold text-slate-900">Partner & Brand Logos</h2>
                        <p className="text-xs text-slate-500">
                            Add pharmaceutical brands or partners. Logos appear in the horizontal strip below "Who We Are".
                        </p>
                    </div>

                    <form onSubmit={submitBrand} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                        <div className="sm:col-span-3">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Name *</label>
                            <input
                                type="text"
                                required
                                value={brandForm.data.name}
                                onChange={(e) => brandForm.setData('name', e.target.value)}
                                placeholder="e.g. Cipla, Sun Pharma"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="sm:col-span-3">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Website URL (optional)</label>
                            <input
                                type="url"
                                value={brandForm.data.website_url}
                                onChange={(e) => brandForm.setData('website_url', e.target.value)}
                                placeholder="https://..."
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="sm:col-span-3">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Logo Image <span className="font-normal text-slate-400">(180×60px, 3:1 ratio, PNG/WebP/SVG, max 2MB — site auto-fits every logo into the same 3:1 box)</span>
                            </label>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                                onChange={(e) => brandForm.setData('logo', e.target.files?.[0] || null)}
                                className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-teal-50 file:text-teal-700 file:font-semibold"
                            />
                        </div>
                        <div className="sm:col-span-1">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Order</label>
                            <input
                                type="number"
                                min={0}
                                value={brandForm.data.sort_order}
                                onChange={(e) => brandForm.setData('sort_order', Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <button
                                type="submit"
                                disabled={brandForm.processing}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Add Brand</span>
                            </button>
                        </div>
                    </form>

                    {brands.length === 0 ? (
                        <p className="text-sm text-slate-500 text-center py-6">
                            No partner brands added yet. Add your first brand above!
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {brands.map((brand) => (
                                <div
                                    key={brand.id}
                                    className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 bg-white"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        {brand.logo_path ? (
                                            <img
                                                src={`/storage/${brand.logo_path}`}
                                                alt={brand.name}
                                                className="h-10 w-16 object-contain rounded bg-slate-50 p-1 border border-slate-100 shrink-0"
                                            />
                                        ) : (
                                            <div className="h-10 w-16 rounded bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                                                {brand.name.slice(0, 3).toUpperCase()}
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <p className="font-semibold text-sm text-slate-900 truncate">{brand.name}</p>
                                            <p className="text-xs text-slate-500">Order: {brand.sort_order}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => toggleBrandActive(brand)}
                                            title={brand.is_active ? 'Visible on Home' : 'Hidden'}
                                            className={`p-2 rounded-lg border transition ${
                                                brand.is_active
                                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                                            }`}
                                        >
                                            {brand.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteBrand(brand)}
                                            title="Delete"
                                            className="p-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
