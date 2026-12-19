import { Link, router, useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { TableRowsSkeleton } from '@/components/skeletons/PageSkeletons';
import {
    ArrowUpRight,
    Check,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    Download,
    Info,
    MessageCircle,
    Package,
    Pill,
    Search,
    Send,
    Snowflake,
    Sparkles,
    Tablets,
    User,
    Phone,
    X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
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
    { value: 'name_asc', label: 'Sort: Name (A–Z)' },
    { value: 'qty_desc', label: 'Sort: Qty (High)' },
    { value: 'qty_asc', label: 'Sort: Qty (Low)' },
    { value: 'mrp_asc', label: 'Sort: MRP (Low)' },
    { value: 'mrp_desc', label: 'Sort: MRP (High)' },
];

function medicineIcon(dosageForm?: string) {
    const form = (dosageForm || '').toLowerCase();
    if (form.includes('sachet') || form.includes('powder') || form.includes('pack')) return Package;
    if (form.includes('cap')) return Pill;
    return Tablets;
}

function quantityUnitLabel(dosageForm?: string, quantity?: number): string {
    const form = (dosageForm || '').toLowerCase();
    if (form.includes('sachet') || form.includes('pack') || form.includes('powder')) return 'Packs';
    if (form.includes('bottle') || form.includes('syrup') || form.includes('liquid')) return 'Bottles';
    if (form.includes('pen') || form.includes('vial') || form.includes('inj')) return 'Units';
    return quantity === 1 ? 'Strip' : 'Strips';
}

function formatMrp(mrp: any): string {
    const num = Number(mrp);
    if (Number.isNaN(num)) return `₹${mrp}`;
    return `₹${num.toFixed(2)}`;
}

function renderSchedulePill(scheduleType?: string) {
    const raw = (scheduleType || '').trim();
    const lower = raw.toLowerCase();

    if (!raw || lower === 'otc' || lower === 'none') {
        return (
            <span className="inline-flex items-center rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1 text-[11px] font-bold text-[var(--p-primary-deep)] whitespace-nowrap">
                OTC
            </span>
        );
    }

    if (lower.includes('h1')) {
        return (
            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-800 whitespace-nowrap">
                {raw}
            </span>
        );
    }

    if (lower.includes('x')) {
        return (
            <span className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-[11px] font-bold text-rose-800 whitespace-nowrap">
                {raw}
            </span>
        );
    }

    return (
        <span className="inline-flex items-center rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-[11px] font-bold text-sky-800 whitespace-nowrap">
            {lower.includes('schedule') ? raw : `Schedule ${raw}`}
        </span>
    );
}

function renderAvailabilityBadge(status: string) {
    if (status === 'in_stock') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-1 text-[11px] font-semibold text-[var(--p-primary-deep)] whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                <span>In Stock</span>
            </span>
        );
    }
    if (status === 'low_stock') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-800 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Low Stock</span>
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-[11px] font-semibold text-rose-800 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Out of Stock</span>
        </span>
    );
}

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
    const [reserveAction, setReserveAction] = useState<'check' | 'reserve'>('check');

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

    const openReserveModal = (med: any | null) => {
        clearErrors();
        setReserveAction('check');
        const details = med ? [med.brand_name, med.dosage_form, med.pack_size].filter(Boolean).join(', ') : '';
        setData({
            name: '',
            contact_info: '',
            subject: 'Medicine Availability',
            message: med
                ? `Please confirm counter availability / reserve: ${med.name}${details ? ` (${details})` : ''}.`
                : 'Please confirm counter availability / reserve a medicine.',
        });
        setReserveMed(med || { name: 'General Medicine Inquiry', pack_size: '' });
    };

    const handleActionSwitch = (mode: 'check' | 'reserve') => {
        setReserveAction(mode);
        if (!reserveMed) return;
        const details = [reserveMed.brand_name, reserveMed.dosage_form, reserveMed.pack_size].filter(Boolean).join(', ');
        const suffix = details ? ` (${details})` : '';
        setData((prev) => ({
            ...prev,
            subject: mode === 'reserve' ? 'Medicine Reservation' : 'Medicine Availability',
            message:
                mode === 'reserve'
                    ? `Please reserve for pickup at counter: ${reserveMed.name}${suffix}.`
                    : `Please confirm counter availability / reserve: ${reserveMed.name}${suffix}.`,
        }));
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

    const [isFiltering, setIsFiltering] = useState(false);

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
            {
                preserveState: true,
                onStart: () => setIsFiltering(true),
                onFinish: () => setIsFiltering(false),
            }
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

    const lastUpdatedLabel = settings?.stock_last_updated_at
        ? new Date(settings.stock_last_updated_at).toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
          })
        : null;

    const inStockOnPage = Array.isArray(medicines?.data)
        ? medicines.data.filter((m: any) => m.availability === 'in_stock').length
        : 0;

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense} title="Medicines & Stock">
            <div className="bg-[var(--p-bg)] min-h-[70vh] print:bg-white">
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-6 sm:py-12 print:py-4">
                    {/* Deep-Theme Hero Banner */}
                    <div
                        className="relative overflow-hidden rounded-2xl sm:rounded-3xl px-4 sm:px-9 py-5 sm:py-8 mb-4 sm:mb-6 shadow-[0_18px_40px_-18px_rgba(15,76,71,0.35)] print:bg-white print:text-slate-950 print:shadow-none print:border print:border-slate-200"
                        style={{
                            background:
                                'linear-gradient(115deg, var(--p-primary-deep) 0%, var(--p-primary) 62%, color-mix(in srgb, var(--p-primary) 75%, var(--p-accent)) 100%)',
                        }}
                    >
                        {/* Subtle molecular hexagon SVG pattern on right */}
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 420 220"
                            fill="none"
                            className="pointer-events-none hidden md:block absolute right-0 top-0 h-full w-[420px] opacity-[0.14] text-white print:hidden"
                        >
                            <g stroke="currentColor" strokeWidth="1.5">
                                <polygon points="260,20 295,40 295,80 260,100 225,80 225,40" />
                                <polygon points="330,20 365,40 365,80 330,100 295,80 295,40" />
                                <polygon points="295,80 330,100 330,140 295,160 260,140 260,100" />
                                <polygon points="365,80 400,100 400,140 365,160 330,140 330,100" />
                                <polygon points="225,80 260,100 260,140 225,160 190,140 190,100" />
                                <polygon points="260,140 295,160 295,200 260,220 225,200 225,160" />
                                <polygon points="330,140 365,160 365,200 330,220 295,200 295,160" />
                                <circle cx="295" cy="80" r="4" fill="currentColor" />
                                <circle cx="330" cy="100" r="4" fill="currentColor" />
                                <circle cx="260" cy="140" r="4" fill="currentColor" />
                                <circle cx="365" cy="160" r="3" fill="currentColor" />
                            </g>
                        </svg>

                        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
                            <div className="max-w-2xl space-y-2 sm:space-y-3">
                                <nav aria-label="Breadcrumb" className="text-[11px] sm:text-xs text-white/75 print:hidden">
                                    <Link href="/" className="hover:text-white transition-colors">
                                        {contents.nav_home || 'Home'}
                                    </Link>
                                    <span className="mx-2 text-white/40">/</span>
                                    <span className="text-white font-semibold">
                                        {contents.nav_medicines || 'Medicines'}
                                    </span>
                                </nav>

                                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-3 py-1 text-[10px] sm:text-[10.5px] font-semibold text-white/95 backdrop-blur-xs max-w-full">
                                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/85 shrink-0" />
                                    <span className="truncate">LIVE COUNTER INVENTORY • FSDA VERIFIED STOCK</span>
                                </div>

                                <h1
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="text-[22px] sm:text-[38px] font-extrabold text-white tracking-tight leading-tight text-balance print:text-slate-950"
                                >
                                    {contents.medicines_page_title || 'Medicines & Live Stock'}
                                </h1>
                                <p className="text-[12.5px] sm:text-[15px] text-white/80 leading-relaxed tabular-nums print:text-slate-600">
                                    Real-time counter availability, pricing, and drug schedules.
                                    {lastUpdatedLabel ? ` Stock last updated on ${lastUpdatedLabel}.` : ''}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 print:hidden shrink-0">
                                {showInquiry && (
                                    <button
                                        type="button"
                                        onClick={() => openReserveModal(null)}
                                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-4 rounded-xl bg-[#f5cf63] hover:bg-[#eebc3d] text-slate-950 text-[12px] sm:text-sm font-bold shadow-sm transition cursor-pointer whitespace-nowrap"
                                    >
                                        <ClipboardCheck className="w-4 h-4 shrink-0" />
                                        <span className="sm:hidden">Reserve Med</span>
                                        <span className="hidden sm:inline">Check / Reserve Medicine</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-[12px] sm:text-sm font-semibold backdrop-blur-xs transition cursor-pointer whitespace-nowrap"
                                >
                                    <Download className="w-4 h-4 shrink-0" />
                                    <span className="sm:hidden">Download PDF</span>
                                    <span className="hidden sm:inline">Download Full Inventory</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 4-Column Summary Stats Strip (2x2 on mobile) */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] flex items-center justify-center shrink-0">
                                <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[var(--p-primary)]" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight tabular-nums">
                                    {medicines.total} Total Medicines
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Live Counter Inventory</p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Check className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.5]" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight tabular-nums">
                                    {inStockOnPage} In Stock (Page)
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Frequently Requested</p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--p-primary-soft)] text-[var(--p-primary)] flex items-center justify-center shrink-0">
                                <Clock className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">
                                    Live Counter Sync
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">
                                    {lastUpdatedLabel || 'Real-time Stock Updates'}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                                <Snowflake className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[13px] sm:text-sm font-extrabold text-slate-950 leading-tight">
                                    Cold-Chain Monitored
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Insulins &amp; Biologics Safe</p>
                            </div>
                        </div>
                    </div>

                    {props.flash?.success && (
                        <div className="mb-6 rounded-2xl border border-[var(--p-primary-border)] bg-[var(--p-primary-soft)] px-5 py-4 text-sm font-medium text-[var(--p-primary-deep)] flex items-start gap-2.5">
                            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[var(--p-primary)]" />
                            <span>{props.flash.success}</span>
                        </div>
                    )}

                    {/* Unified White Filter Toolbar + Table Card */}
                    <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_12px_34px_-16px_rgba(15,23,42,0.1)] overflow-hidden">
                        {/* Filter Toolbar (compact 2x2 grid on mobile) */}
                        <form
                            onSubmit={applyFilters}
                            className="p-3.5 sm:p-5 border-b border-slate-100 grid grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3 items-center print:hidden"
                        >
                            <div className="col-span-2 md:col-span-4 relative">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="search"
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder={
                                        contents.medicines_search_placeholder ||
                                        'Search by medicine, brand, generic...'
                                    }
                                    className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200/90 bg-white text-xs sm:text-[13px] text-slate-800 placeholder:text-slate-400 theme-ring transition"
                                />
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <CustomSelect
                                    value={category}
                                    options={categoryOptions}
                                    onChange={(val) => {
                                        setCategory(val);
                                        navigateFilters({ category: val });
                                    }}
                                />
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <CustomSelect
                                    value={schedule}
                                    options={SCHEDULE_OPTIONS}
                                    onChange={(val) => {
                                        setSchedule(val);
                                        navigateFilters({ schedule: val });
                                    }}
                                />
                            </div>

                            <div className="col-span-1 md:col-span-1">
                                <CustomSelect
                                    value={availability}
                                    options={AVAILABILITY_OPTIONS}
                                    onChange={(val) => {
                                        setAvailability(val);
                                        navigateFilters({ availability: val });
                                    }}
                                />
                            </div>

                            <div className="col-span-1 md:col-span-1">
                                <CustomSelect
                                    value={sort}
                                    options={SORT_OPTIONS}
                                    onChange={(val) => {
                                        setSort(val);
                                        navigateFilters({ sort: val });
                                    }}
                                />
                            </div>

                            <div className="col-span-2 md:col-span-2 flex gap-2">
                                <motion.button
                                    whileTap={{ scale: 0.97 }}
                                    type="submit"
                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                    className="flex-1 h-10 rounded-xl text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition theme-focus cursor-pointer"
                                >
                                    {contents.medicines_search_button || 'Search'}
                                </motion.button>
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="h-10 px-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                                        aria-label="Clear filters"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </form>

                        {isFiltering ? (
                            <TableRowsSkeleton rows={8} />
                        ) : medicines.data.length === 0 ? (
                            <div className="p-12 text-center space-y-3">
                                <p className="text-sm sm:text-base text-slate-600">
                                    {contents.medicines_empty_text ||
                                        'No medicines found matching your search. Try a different term or clear filters.'}
                                </p>
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        style={{ color: 'var(--p-primary)' }}
                                        className="text-sm font-semibold hover:underline cursor-pointer"
                                    >
                                        Reset search &amp; filters
                                    </button>
                                )}
                            </div>
                        ) : (
                            <>
                                {/* Desktop Table */}
                                <div className="hidden md:block overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50/70 border-b border-slate-100 text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-500">
                                            <tr>
                                                <th className="px-6 py-3.5">Medicine &amp; Form</th>
                                                <th className="px-4 py-3.5">Brand / Generic</th>
                                                <th className="px-4 py-3.5">Schedule</th>
                                                <th className="px-4 py-3.5">Availability</th>
                                                <th className="px-4 py-3.5">Quantity</th>
                                                <th className="px-4 py-3.5 text-right">MRP (INR)</th>
                                                {settings?.show_purchase_rate && (
                                                    <th className="px-4 py-3.5 text-right">PTR</th>
                                                )}
                                                {showInquiry && (
                                                    <th className="px-6 py-3.5 text-right print:hidden">Action</th>
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {medicines.data.map((m: any) => {
                                                const Icon = medicineIcon(m.dosage_form);
                                                const meta = [m.dosage_form, m.pack_size, m.category]
                                                    .filter(Boolean)
                                                    .join(' • ');
                                                const brandLine = [m.brand_name, m.generic_name, m.manufacturer]
                                                    .filter(Boolean)
                                                    .join(' • ');

                                                return (
                                                    <tr key={m.id} className="hover:bg-[var(--p-bg)] transition-colors">
                                                        <td className="px-6 py-3.5">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-9 h-9 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                                                    <Icon className="w-4 h-4" />
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="text-[13.5px] font-bold text-slate-950 leading-tight">
                                                                        {m.name}
                                                                    </p>
                                                                    {meta && (
                                                                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                                                                            {meta}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3.5 text-xs sm:text-[13px] text-slate-600">
                                                            {brandLine || '—'}
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            {renderSchedulePill(m.schedule_type)}
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            {renderAvailabilityBadge(m.availability)}
                                                        </td>
                                                        <td className="px-4 py-3.5 text-xs sm:text-[13px] font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                                                            {m.quantity} {quantityUnitLabel(m.dosage_form, m.quantity)}
                                                        </td>
                                                        <td className="px-4 py-3.5 text-right text-[13.5px] font-bold font-mono tabular-nums text-slate-950 whitespace-nowrap">
                                                            {formatMrp(m.mrp)}
                                                        </td>
                                                        {settings?.show_purchase_rate && (
                                                            <td className="px-4 py-3.5 text-right text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
                                                                {m.purchase_rate ? formatMrp(m.purchase_rate) : '—'}
                                                            </td>
                                                        )}
                                                        {showInquiry && (
                                                            <td className="px-6 py-3.5 text-right print:hidden">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openReserveModal(m)}
                                                                    style={{ backgroundColor: 'var(--p-primary)' }}
                                                                    className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11.5px] font-semibold text-white hover:opacity-95 transition whitespace-nowrap cursor-pointer"
                                                                >
                                                                    <span>
                                                                        {contents.medicines_reserve_btn || 'Reserve / Inquire'}
                                                                    </span>
                                                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                                                </button>
                                                            </td>
                                                        )}
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile Cards */}
                                <div className="md:hidden divide-y divide-slate-100">
                                    {medicines.data.map((m: any) => {
                                        const Icon = medicineIcon(m.dosage_form);
                                        return (
                                            <div key={m.id} className="p-3.5 space-y-2.5">
                                                <div className="flex items-start justify-between gap-2.5">
                                                    <div className="flex items-start gap-2.5 min-w-0">
                                                        <div className="w-9 h-9 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                                            <Icon className="w-4 h-4" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-bold text-[13.5px] text-slate-950 leading-snug">{m.name}</p>
                                                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                                                {[m.brand_name, m.generic_name].filter(Boolean).join(' • ')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {renderAvailabilityBadge(m.availability)}
                                                </div>
                                                <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/80 border border-slate-100 px-2.5 py-2 text-xs">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        {renderSchedulePill(m.schedule_type)}
                                                        <span className="font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                                                            {m.quantity} {quantityUnitLabel(m.dosage_form, m.quantity)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <span className="font-mono font-bold text-slate-950">
                                                            {formatMrp(m.mrp)}
                                                        </span>
                                                        {showInquiry && (
                                                            <button
                                                                type="button"
                                                                onClick={() => openReserveModal(m)}
                                                                style={{ backgroundColor: 'var(--p-primary)' }}
                                                                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white shadow-xs hover:opacity-95 transition cursor-pointer whitespace-nowrap"
                                                            >
                                                                <span>Reserve</span>
                                                                <ArrowUpRight className="w-3 h-3" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Footer Strip: Pagination + Compliance Notice */}
                                <div className="px-4 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-4 w-full lg:w-auto">
                                        <p className="text-xs text-slate-600 tabular-nums text-center sm:text-left">
                                            Showing <strong className="text-slate-900">{medicines.from ?? 1}</strong>–
                                            <strong className="text-slate-900">{medicines.to ?? medicines.data.length}</strong>{' '}
                                            of <strong className="text-slate-900">{medicines.total}</strong> medicines (Page{' '}
                                            {medicines.current_page} of {medicines.last_page})
                                        </p>

                                        {medicines.links?.length > 3 && (
                                            <div className="flex flex-wrap items-center justify-center gap-1.5 print:hidden">
                                                {medicines.links.map((link: any, i: number) => (
                                                    <button
                                                        key={i}
                                                        type="button"
                                                        disabled={!link.url}
                                                        onClick={() =>
                                                            link.url && router.get(link.url, {}, { preserveScroll: false })
                                                        }
                                                        style={
                                                            link.active
                                                                ? {
                                                                      backgroundColor: 'var(--p-primary)',
                                                                      color: '#fff',
                                                                      borderColor: 'var(--p-primary)',
                                                                  }
                                                                : undefined
                                                        }
                                                        className={`px-3 h-8.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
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

                                    <div className="inline-flex items-center gap-2 rounded-xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] px-3 py-2 text-[11px] font-medium text-[var(--p-primary-deep)]">
                                        <Info className="w-3.5 h-3.5 text-[var(--p-primary)] shrink-0" />
                                        <span>
                                            {contents.medicines_disclaimer ||
                                                'Stock and prices are updated regularly. Prescription medicines require a valid medical prescription at the counter.'}
                                        </span>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Medicine Availability / Reservation Modal */}
            <AnimatePresence>
                {reserveMed && (
                    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2.5 sm:p-4 print:hidden">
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
                            className="relative z-10 w-full max-w-[560px] max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-200 p-4 sm:p-7 shadow-2xl space-y-4"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2.5">
                                    <Pill className="w-5 h-5 text-[var(--p-primary)] shrink-0" />
                                    <h2
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-lg sm:text-xl font-extrabold text-[var(--p-primary-deep)]"
                                    >
                                        {contents.medicines_reserve_modal_title || 'Check / Reserve Medicine'}
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setReserveMed(null)}
                                    aria-label="Close modal"
                                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/80 flex items-center justify-center text-slate-600 transition cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Selected Medicine Summary Card */}
                            <div className="rounded-2xl bg-[var(--p-primary-soft)] border border-[var(--p-primary-border)] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                    <div className="w-10 h-10 rounded-xl bg-white/80 border border-[var(--p-primary-border)] flex items-center justify-center text-[var(--p-primary)] shrink-0">
                                        {(() => {
                                            const MedIcon = medicineIcon(reserveMed.dosage_form);
                                            return <MedIcon className="w-5 h-5" />;
                                        })()}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm sm:text-[15px] font-extrabold text-slate-950 truncate">
                                            {reserveMed.name}
                                        </p>
                                        {(() => {
                                            const meta = [
                                                reserveMed.brand_name,
                                                reserveMed.generic_name,
                                                reserveMed.manufacturer,
                                                reserveMed.pack_size,
                                            ]
                                                .filter(Boolean)
                                                .join(' • ');
                                            return meta ? (
                                                <p className="text-[11.5px] text-slate-600 truncate mt-0.5">{meta}</p>
                                            ) : null;
                                        })()}
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    {reserveMed.availability && renderAvailabilityBadge(reserveMed.availability)}
                                    {reserveMed.mrp !== undefined && reserveMed.mrp !== null && (
                                        <div className="text-right">
                                            <p className="font-mono text-sm sm:text-[15px] font-extrabold text-slate-950 leading-none">
                                                {formatMrp(reserveMed.mrp)}
                                            </p>
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
                                                MRP
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <form onSubmit={submitReserve} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label htmlFor="reserve-name" className="block text-xs sm:text-[13px] font-bold text-slate-800">
                                        Your Name <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <input
                                            id="reserve-name"
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            placeholder="e.g. Rajesh Kumar"
                                            className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 theme-ring transition"
                                            required
                                        />
                                    </div>
                                    {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="reserve-contact" className="block text-xs sm:text-[13px] font-bold text-slate-800">
                                        Phone or Email <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <input
                                            id="reserve-contact"
                                            type="text"
                                            value={data.contact_info}
                                            onChange={(e) => setData('contact_info', e.target.value)}
                                            placeholder="e.g. +91 98765 43210 or name@email.com"
                                            className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 theme-ring transition"
                                            required
                                        />
                                    </div>
                                    {errors.contact_info && <p className="text-xs text-red-600">{errors.contact_info}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="reserve-message" className="block text-xs sm:text-[13px] font-bold text-slate-800">
                                        Reservation / Request Details <span className="text-rose-500">*</span>
                                    </label>
                                    <textarea
                                        id="reserve-message"
                                        rows={3}
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-800 theme-ring transition resize-y"
                                        required
                                    />
                                    {errors.message && <p className="text-xs text-red-600">{errors.message}</p>}
                                </div>

                                {/* Choose Action Toggle Pills */}
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="text-xs sm:text-[13px] font-bold text-slate-800">Choose Action:</span>
                                    <button
                                        type="button"
                                        onClick={() => handleActionSwitch('check')}
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                                            reserveAction === 'check'
                                                ? 'bg-[var(--p-primary-soft)] border-[var(--p-primary)] text-[var(--p-primary-deep)]'
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                        }`}
                                    >
                                        <span
                                            className={`w-2 h-2 rounded-full ${
                                                reserveAction === 'check' ? 'bg-[var(--p-primary)]' : 'border border-slate-400'
                                            }`}
                                        />
                                        <span>Check Availability</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleActionSwitch('reserve')}
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                                            reserveAction === 'reserve'
                                                ? 'bg-[var(--p-primary-soft)] border-[var(--p-primary)] text-[var(--p-primary-deep)]'
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                        }`}
                                    >
                                        <span
                                            className={`w-2 h-2 rounded-full ${
                                                reserveAction === 'reserve' ? 'bg-[var(--p-primary)]' : 'border border-slate-400'
                                            }`}
                                        />
                                        <span>Reserve for Pickup</span>
                                    </button>
                                </div>

                                {/* 24-Hour Counter Hold Notice */}
                                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center gap-2 text-[11.5px] text-slate-600">
                                    <Info className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                    <span>
                                        Reserved medicines are held at the counter for 24 hours. Valid prescription may be required upon pickup.
                                    </span>
                                </div>

                                {/* Footer Buttons */}
                                <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-end gap-2.5 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setReserveMed(null)}
                                        className="h-10 px-4 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    {(settings?.whatsapp_number || settings?.phone) && (
                                        <a
                                            href={`https://wa.me/${(settings.whatsapp_number || settings.phone).replace(/\D/g, '')}?text=${encodeURIComponent(
                                                `${data.name ? `Hi, I am ${data.name}. ` : ''}${data.message}`
                                            )}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-white text-sm font-semibold transition active:scale-[0.98]"
                                        >
                                            <span>WhatsApp Inquiry</span>
                                            <MessageCircle className="w-4 h-4" />
                                        </a>
                                    )}
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={processing}
                                        style={{ backgroundColor: 'var(--p-primary)' }}
                                        className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl text-white text-sm font-semibold hover:opacity-95 transition disabled:opacity-60 theme-focus cursor-pointer"
                                    >
                                        <span>{processing ? 'Sending...' : contents.contact_form_submit || 'Send Inquiry'}</span>
                                        <Send className="w-4 h-4" />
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
