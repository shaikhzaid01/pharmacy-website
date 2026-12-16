import { Link, router, useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, MessageCircle, Search, Send, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
import { BentoCard } from '@/components/MotionPrimitives';
import PublicLayout from '@/layouts/PublicLayout';

const AVAILABILITY_OPTIONS = [
    { value: '', label: 'All Availability' },
    { value: 'in_stock', label: 'In Stock' },
    { value: 'low_stock', label: 'Low Stock' },
    { value: 'out_of_stock', label: 'Out of Stock' },
];

const SCHEDULE_OPTIONS = [
    { value: '', label: 'All Schedules' },
    { value: 'OTC', label: 'OTC' },
    { value: 'Schedule H', label: 'Schedule H' },
    { value: 'Schedule H1', label: 'Schedule H1' },
    { value: 'Schedule X', label: 'Schedule X' },
];

const SORT_OPTIONS = [
    { value: 'name_asc', label: 'Name (A–Z)' },
    { value: 'qty_desc', label: 'Qty (High)' },
    { value: 'qty_asc', label: 'Qty (Low)' },
    { value: 'mrp_asc', label: 'MRP (Low)' },
    { value: 'mrp_desc', label: 'MRP (High)' },
];

const scheduleBadge = (schedule?: string) => {
    if (!schedule) return null;
    const normalized = schedule.trim().toUpperCase();
    if (normalized === 'OTC') {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                {schedule}
            </span>
        );
    }
    if (normalized.includes('X')) {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 whitespace-nowrap">
                {schedule}
            </span>
        );
    }
    if (normalized.includes('H1')) {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                {schedule}
            </span>
        );
    }
    return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200 whitespace-nowrap">
            {schedule}
        </span>
    );
};

export default function PublicMedicines({
    settings,
    contents = {},
    primaryLicense,
    medicines,
    filters = {},
    categories = [],
}: any) {
    const { props } = usePage<{ flash?: { success?: string } }>();
    const [q, setQ] = useState(filters.q || '');
    const [availability, setAvailability] = useState(filters.availability || '');
    const [category, setCategory] = useState(filters.category || '');
    const [schedule, setSchedule] = useState(filters.schedule || '');
    const [sort, setSort] = useState(filters.sort || 'name_asc');
    const [reserveMed, setReserveMed] = useState<any | null>(null);

    const isEnabled = (key: string) => settings?.section_toggles?.[key] !== false;
    const showInquiry = isEnabled('medicines_inquiry');

    const categoryOptions = useMemo(
        () => [
            { value: '', label: contents.medicines_all_categories || 'All Categories' },
            ...(Array.isArray(categories) ? categories : []).map((c: string) => ({ value: c, label: c })),
        ],
        [categories, contents.medicines_all_categories]
    );

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        name: '',
        contact_info: '',
        subject: 'Medicine Availability',
        message: '',
    });

    const openReserveModal = (med: any) => {
        clearErrors();
        const details = [med.brand_name, med.dosage_form, med.pack_size].filter(Boolean).join(', ');
        setData({
            name: '',
            contact_info: '',
            subject: 'Medicine Availability',
            message: `Please confirm counter availability / reserve: ${med.name}${details ? ` (${details})` : ''}.`,
        });
        setReserveMed(med);
    };

    const submitReserve = (e: FormEvent) => {
        e.preventDefault();
        post('/contact', {
            preserveScroll: true,
            onSuccess: () => {
                reset('name', 'contact_info', 'message');
                setReserveMed(null);
            },
        });
    };

    const navigateFilters = (overrides: Record<string, string> = {}) => {
        router.get(
            '/medicines',
            {
                q,
                availability,
                category,
                schedule,
                sort,
                ...overrides,
            },
            { preserveState: true }
        );
    };

    const applyFilters = (e?: FormEvent) => {
        e?.preventDefault();
        navigateFilters();
    };

    const clearFilters = () => {
        setQ('');
        setAvailability('');
        setCategory('');
        setSchedule('');
        setSort('name_asc');
        router.get('/medicines');
    };

    const hasActiveFilters = Boolean(q || availability || category || schedule);

    const badge = (status: string) => {
        if (status === 'in_stock') {
            return (
                <span className="px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                    In Stock
                </span>
            );
        }
        if (status === 'low_stock') {
            return (
                <span className="px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                    Low Stock
                </span>
            );
        }
        return (
            <span className="px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-red-50 text-red-800 border border-red-200 whitespace-nowrap">
                Out of Stock
            </span>
        );
    };

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title="Medicines & Stock">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
                <nav aria-label="Breadcrumb" className="text-sm text-slate-600 mb-3">
                    <Link href="/" className="hover:underline">
                        {contents.nav_home || 'Home'}
                    </Link>{' '}
                    / <span className="text-slate-900 font-medium">{contents.nav_medicines || 'Medicines'}</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-display)' }} className="text-3xl sm:text-4xl font-bold text-slate-950 text-balance">
                            {contents.medicines_page_title || 'Medicines & Live Stock'}
                        </h1>
                        {settings?.stock_last_updated_at && (
                            <p className="text-sm text-slate-600 mt-1.5 tabular-nums">
                                Stock last updated on:{' '}
                                {new Date(settings.stock_last_updated_at).toLocaleString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </p>
                        )}
                    </div>
                    <p className="text-sm font-semibold text-slate-700 tabular-nums">{medicines.total} medicines listed</p>
                </div>

                {props.flash?.success && (
                    <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800 flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
                        <span>{props.flash.success}</span>
                    </div>
                )}

                {/* Custom-Dropdown Filter Bar */}
                <form
                    onSubmit={applyFilters}
                    style={{ backgroundColor: 'var(--p-surface)' }}
                    className="rounded-3xl border border-slate-200/90 p-4 sm:p-5 mb-8 grid grid-cols-1 md:grid-cols-12 gap-3 items-center shadow-xs"
                >
                    <div className="md:col-span-3 relative">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder={contents.medicines_search_placeholder || 'Search medicine, brand, or generic...'}
                            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-[15px] theme-ring transition"
                        />
                    </div>

                    <div className="md:col-span-2">
                        <CustomSelect
                            value={category}
                            options={categoryOptions}
                            onChange={(val) => {
                                setCategory(val);
                                navigateFilters({ category: val });
                            }}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <CustomSelect
                            value={schedule}
                            options={SCHEDULE_OPTIONS}
                            onChange={(val) => {
                                setSchedule(val);
                                navigateFilters({ schedule: val });
                            }}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <CustomSelect
                            value={availability}
                            options={AVAILABILITY_OPTIONS}
                            onChange={(val) => {
                                setAvailability(val);
                                navigateFilters({ availability: val });
                            }}
                        />
                    </div>

                    <div className="md:col-span-1">
                        <CustomSelect
                            value={sort}
                            options={SORT_OPTIONS}
                            onChange={(val) => {
                                setSort(val);
                                navigateFilters({ sort: val });
                            }}
                        />
                    </div>

                    <div className="md:col-span-2 flex gap-2">
                        <motion.button
                            whileTap={{ scale: 0.97 }}
                            type="submit"
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="flex-1 h-11 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition theme-focus"
                        >
                            {contents.medicines_search_button || 'Search'}
                        </motion.button>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="h-11 px-3.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                                aria-label="Clear filters"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </form>

                {medicines.data.length === 0 ? (
                    <BentoCard hover={false} className="p-12 text-center space-y-4">
                        <p className="text-base text-slate-600">
                            {contents.medicines_empty_text || 'No medicines found matching your search. Try a different term or clear filters.'}
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                style={{ color: 'var(--p-primary)' }}
                                className="text-sm font-semibold hover:underline"
                            >
                                Reset search & filters
                            </button>
                        )}
                    </BentoCard>
                ) : (
                    <>
                        {/* Desktop & Tablet Table */}
                        <div
                            style={{ backgroundColor: 'var(--p-surface)' }}
                            className="hidden md:block rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs"
                        >
                            <table className="w-full text-left text-[15px]">
                                <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-700 text-sm font-semibold">
                                    <tr>
                                        <th className="px-6 py-4">Medicine</th>
                                        <th className="px-6 py-4">Schedule</th>
                                        <th className="px-6 py-4">Availability</th>
                                        <th className="px-6 py-4 text-right">Quantity</th>
                                        <th className="px-6 py-4 text-right">MRP</th>
                                        {settings?.show_purchase_rate && <th className="px-6 py-4 text-right">Purchase Rate</th>}
                                        {showInquiry && <th className="px-6 py-4 text-right">Action</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {medicines.data.map((m: any) => (
                                        <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-semibold text-base text-slate-950">{m.name}</p>
                                                {(m.brand_name || m.generic_name || m.manufacturer) && (
                                                    <p className="text-sm text-slate-600 mt-0.5">
                                                        {[m.brand_name, m.generic_name, m.manufacturer].filter(Boolean).join(' • ')}
                                                    </p>
                                                )}
                                                {(m.dosage_form || m.pack_size || m.category) && (
                                                    <p className="text-xs text-slate-500 mt-0.5">
                                                        {[m.category, m.dosage_form, m.pack_size].filter(Boolean).join(' • ')}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">{scheduleBadge(m.schedule_type) || <span className="text-xs text-slate-400">—</span>}</td>
                                            <td className="px-6 py-4">{badge(m.availability)}</td>
                                            <td className="px-6 py-4 tabular-nums font-medium text-right text-slate-900">{m.quantity}</td>
                                            <td className="px-6 py-4 tabular-nums font-semibold text-right text-slate-950">₹{m.mrp}</td>
                                            {settings?.show_purchase_rate && (
                                                <td className="px-6 py-4 tabular-nums text-slate-700 text-right">
                                                    {m.purchase_rate ? `₹${m.purchase_rate}` : '—'}
                                                </td>
                                            )}
                                            {showInquiry && (
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => openReserveModal(m)}
                                                        style={{ color: 'var(--p-primary)', borderColor: 'color-mix(in srgb, var(--p-primary) 30%, transparent)' }}
                                                        className="inline-flex items-center justify-center h-9 px-3.5 rounded-xl border text-xs font-semibold hover:bg-slate-50 transition whitespace-nowrap theme-focus"
                                                    >
                                                        {contents.medicines_reserve_btn || 'Check / Reserve'}
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Stacked Cards */}
                        <div className="md:hidden space-y-3.5">
                            {medicines.data.map((m: any) => (
                                <BentoCard key={m.id} hover={false} className="p-5 space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="font-semibold text-base text-slate-950">{m.name}</p>
                                                {scheduleBadge(m.schedule_type)}
                                            </div>
                                            {(m.brand_name || m.generic_name) && (
                                                <p className="text-sm text-slate-600 mt-0.5">
                                                    {[m.brand_name, m.generic_name].filter(Boolean).join(' • ')}
                                                </p>
                                            )}
                                            {(m.dosage_form || m.pack_size || m.category) && (
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    {[m.category, m.dosage_form, m.pack_size].filter(Boolean).join(' • ')}
                                                </p>
                                            )}
                                        </div>
                                        {badge(m.availability)}
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                                        <div className="flex flex-wrap gap-4 text-sm text-slate-700 tabular-nums">
                                            <span>
                                                Qty: <strong className="text-slate-950">{m.quantity}</strong>
                                            </span>
                                            <span>
                                                MRP: <strong className="text-slate-950">₹{m.mrp}</strong>
                                            </span>
                                            {settings?.show_purchase_rate && m.purchase_rate && (
                                                <span>
                                                    PTR: <strong className="text-slate-950">₹{m.purchase_rate}</strong>
                                                </span>
                                            )}
                                        </div>
                                        {showInquiry && (
                                            <button
                                                type="button"
                                                onClick={() => openReserveModal(m)}
                                                style={{ color: 'var(--p-primary)', borderColor: 'color-mix(in srgb, var(--p-primary) 30%, transparent)' }}
                                                className="inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold hover:bg-slate-50 transition theme-focus"
                                            >
                                                {contents.medicines_reserve_btn || 'Check / Reserve'}
                                            </button>
                                        )}
                                    </div>
                                </BentoCard>
                            ))}
                        </div>

                        {/* Pagination */}
                        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <p className="text-sm text-slate-600 tabular-nums">
                                Showing <strong className="text-slate-900">{medicines.from ?? 1}</strong>–
                                <strong className="text-slate-900">{medicines.to ?? medicines.data.length}</strong> of{' '}
                                <strong className="text-slate-900">{medicines.total}</strong> medicines (Page {medicines.current_page} of{' '}
                                {medicines.last_page})
                            </p>
                            {medicines.links?.length > 3 && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {medicines.links.map((link: any, i: number) => (
                                        <button
                                            key={i}
                                            type="button"
                                            disabled={!link.url}
                                            onClick={() => link.url && router.get(link.url, {}, { preserveScroll: false })}
                                            style={
                                                link.active
                                                    ? { backgroundColor: 'var(--p-primary)', color: '#fff', borderColor: 'var(--p-primary)' }
                                                    : undefined
                                            }
                                            className={`px-3.5 min-h-[40px] rounded-xl text-sm font-medium border transition ${
                                                link.active
                                                    ? ''
                                                    : link.url
                                                      ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                                      : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}

                {contents.medicines_disclaimer && (
                    <div className="mt-8 rounded-2xl border border-slate-200 bg-white/80 px-5 py-4 text-sm text-slate-600 flex items-start gap-3">
                        <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--p-primary)' }} />
                        <p className="leading-relaxed">{contents.medicines_disclaimer}</p>
                    </div>
                )}
            </div>

            {/* Medicine Availability / Reservation Modal */}
            <AnimatePresence>
                {reserveMed && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setReserveMed(null)}
                            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            style={{ backgroundColor: 'var(--p-surface)' }}
                            className="relative z-10 w-full max-w-lg rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xl"
                        >
                            <div className="flex items-start justify-between gap-4 mb-5">
                                <div>
                                    <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-xl font-bold text-slate-950">
                                        {contents.medicines_reserve_modal_title || 'Check / Reserve Medicine'}
                                    </h2>
                                    <p className="text-sm text-slate-600 mt-1">
                                        {reserveMed.name}
                                        {reserveMed.pack_size ? ` • ${reserveMed.pack_size}` : ''}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setReserveMed(null)}
                                    aria-label="Close modal"
                                    className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <form onSubmit={submitReserve} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label htmlFor="reserve-name" className="block text-sm font-medium text-slate-700">
                                        Your Name *
                                    </label>
                                    <input
                                        id="reserve-name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] theme-ring transition"
                                        required
                                    />
                                    {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="reserve-contact" className="block text-sm font-medium text-slate-700">
                                        Phone or Email *
                                    </label>
                                    <input
                                        id="reserve-contact"
                                        type="text"
                                        value={data.contact_info}
                                        onChange={(e) => setData('contact_info', e.target.value)}
                                        className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] theme-ring transition"
                                        required
                                    />
                                    {errors.contact_info && <p className="text-xs text-red-600">{errors.contact_info}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="reserve-message" className="block text-sm font-medium text-slate-700">
                                        Request Details *
                                    </label>
                                    <textarea
                                        id="reserve-message"
                                        rows={3}
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-[15px] theme-ring transition resize-y"
                                        required
                                    />
                                    {errors.message && <p className="text-xs text-red-600">{errors.message}</p>}
                                </div>

                                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setReserveMed(null)}
                                        className="h-11 px-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                                    >
                                        Cancel
                                    </button>
                                    {(settings?.whatsapp_number || settings?.phone) && (
                                        <a
                                            href={`https://wa.me/${(settings.whatsapp_number || settings.phone).replace(/\D/g, '')}?text=${encodeURIComponent(
                                                `${data.name ? `Hi, I am ${data.name}. ` : ''}${data.message}`,
                                            )}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition active:scale-[0.98]"
                                        >
                                            <MessageCircle className="w-4 h-4" />
                                            <span>WhatsApp</span>
                                        </a>
                                    )}
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={processing}
                                        style={{ backgroundColor: 'var(--p-primary)' }}
                                        className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-white text-sm font-semibold hover:opacity-95 transition disabled:opacity-60 theme-focus"
                                    >
                                        <Send className="w-4 h-4" />
                                        <span>{processing ? 'Sending...' : contents.contact_form_submit || 'Send Inquiry'}</span>
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </PublicLayout>
    );
}
