import { Head, router, useForm } from '@inertiajs/react';
import { Inbox, Mail, Phone, Pill, Search, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
import AdminLayout from '@/layouts/AdminLayout';

const STATUS_FILTER_OPTIONS = [
    { value: 'all', label: 'All Inquiries' },
    { value: 'new', label: 'New' },
    { value: 'read', label: 'Read' },
    { value: 'replied', label: 'Replied' },
    { value: 'archived', label: 'Archived' },
];

const STATUS_UPDATE_OPTIONS = [
    { value: 'new', label: 'New' },
    { value: 'read', label: 'Read' },
    { value: 'replied', label: 'Replied' },
    { value: 'archived', label: 'Archived' },
];

const STATUS_BADGE_STYLES: Record<string, string> = {
    new: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    read: 'bg-sky-50 text-sky-700 border-sky-200',
    replied: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    archived: 'bg-slate-100 text-slate-600 border-slate-200',
};

interface InquiryItem {
    id: number;
    name: string;
    contact_info: string;
    subject?: string | null;
    medicine_name?: string | null;
    message: string;
    status: string;
    admin_notes?: string | null;
    created_at: string;
}

interface InquiriesProps {
    inquiries: InquiryItem[] | { data: InquiryItem[]; links?: any[]; total?: number };
    filters?: { status?: string; q?: string };
    counts?: Partial<Record<'all' | 'new' | 'read' | 'replied' | 'archived', number>>;
}

function formatDate(dateStr?: string) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr.slice(0, 10);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getContactHref(contactInfo: string): { href: string; type: 'email' | 'phone' } | null {
    const trimmed = contactInfo.trim();
    if (!trimmed) return null;
    if (trimmed.includes('@')) {
        return { href: `mailto:${trimmed}`, type: 'email' };
    }
    const digits = trimmed.replace(/[^\d+]/g, '');
    if (digits.length >= 7) {
        return { href: `tel:${digits}`, type: 'phone' };
    }
    return null;
}

export default function AdminInquiries({ inquiries, filters, counts }: InquiriesProps) {
    const items: InquiryItem[] = useMemo(
        () => (Array.isArray(inquiries) ? inquiries : inquiries?.data || []),
        [inquiries],
    );

    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
    const [search, setSearch] = useState(filters?.q || '');
    const [selectedId, setSelectedId] = useState<number | null>(items[0]?.id ?? null);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

    const selected = useMemo(() => items.find((i) => i.id === selectedId) || null, [items, selectedId]);

    const detailForm = useForm({
        status: selected?.status || 'read',
        admin_notes: selected?.admin_notes || '',
    });

    useEffect(() => {
        if (selected) {
            detailForm.setData({
                status: selected.status || 'new',
                admin_notes: selected.admin_notes || '',
            });
        }
    }, [selected?.id, selected?.status, selected?.admin_notes]);

    const computedCounts = useMemo(() => {
        if (counts) {
            return {
                all: counts.all ?? items.length,
                new: counts.new ?? 0,
                read: counts.read ?? 0,
                replied: counts.replied ?? 0,
                archived: counts.archived ?? 0,
            };
        }
        return {
            all: items.length,
            new: items.filter((i) => i.status === 'new').length,
            read: items.filter((i) => i.status === 'read').length,
            replied: items.filter((i) => i.status === 'replied').length,
            archived: items.filter((i) => i.status === 'archived').length,
        };
    }, [counts, items]);

    const applyFilters = (nextStatus: string, nextSearch: string) => {
        router.get(
            '/admin/inquiries',
            {
                status: nextStatus === 'all' ? undefined : nextStatus,
                q: nextSearch.trim() || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleStatusPill = (val: string) => {
        setStatusFilter(val);
        applyFilters(val, search);
    };

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilters(statusFilter, search);
    };

    const selectInquiry = (item: InquiryItem) => {
        setSelectedId(item.id);
        setMobileDrawerOpen(true);
    };

    const saveDetail = (e: FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        detailForm.patch(`/admin/inquiries/${selected.id}`, {
            preserveScroll: true,
        });
    };

    const deleteInquiry = (id: number) => {
        router.delete(`/admin/inquiries/${id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (selectedId === id) {
                    setSelectedId(null);
                    setMobileDrawerOpen(false);
                }
            },
        });
    };

    const contactAction = selected ? getContactHref(selected.contact_info) : null;

    const DetailPanel = selected ? (
        <form onSubmit={saveDetail} className="space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-lg font-bold text-slate-950 truncate">
                            {selected.name}
                        </h2>
                        <span
                            className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full border ${
                                STATUS_BADGE_STYLES[selected.status] || STATUS_BADGE_STYLES.read
                            }`}
                        >
                            {selected.status}
                        </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Received {formatDate(selected.created_at)}</p>
                </div>
                <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="lg:hidden min-w-[36px] min-h-[36px] rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                    aria-label="Close detail"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Contact & Medicine Metadata */}
            <div className="space-y-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 p-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Contact</p>
                        <p className="text-sm font-semibold text-slate-900 break-all">{selected.contact_info}</p>
                    </div>
                    {contactAction && (
                        <a
                            href={contactAction.href}
                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold hover:opacity-90 transition shrink-0"
                        >
                            {contactAction.type === 'email' ? <Mail className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
                            <span>{contactAction.type === 'email' ? 'Reply via Email' : 'Call Patient'}</span>
                        </a>
                    )}
                </div>

                {selected.medicine_name && (
                    <div className="pt-2 border-t border-slate-200/70 flex items-center gap-2 text-sm">
                        <Pill className="w-4 h-4 shrink-0" style={{ color: 'var(--p-primary)' }} />
                        <span className="text-slate-600">Medicine:</span>
                        <span className="font-semibold text-slate-950">{selected.medicine_name}</span>
                    </div>
                )}

                {selected.subject && (
                    <div className="pt-2 border-t border-slate-200/70">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Subject</p>
                        <p className="text-sm font-medium text-slate-900 mt-0.5">{selected.subject}</p>
                    </div>
                )}
            </div>

            {/* Full Message */}
            <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Message</p>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 text-[15px] text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {selected.message}
                </div>
            </div>

            {/* Status & Admin Notes */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Inquiry Status</label>
                    <CustomSelect
                        value={detailForm.data.status}
                        options={STATUS_UPDATE_OPTIONS}
                        onChange={(val) => detailForm.setData('status', val)}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Internal Admin Notes</label>
                    <textarea
                        rows={3}
                        placeholder="Add follow-up notes, stock check remarks, or callback status..."
                        value={detailForm.data.admin_notes}
                        onChange={(e) => detailForm.setData('admin_notes', e.target.value)}
                        className="w-full rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all px-3.5 py-2.5 text-[15px] theme-ring transition"
                    />
                </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => deleteInquiry(selected.id)}
                    className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition theme-focus"
                >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                </button>
                <button
                    type="submit"
                    disabled={detailForm.processing}
                    style={{ backgroundColor: 'var(--p-primary)' }}
                    className="h-11 px-6 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition active:scale-[0.98] theme-focus"
                >
                    {detailForm.processing ? 'Saving...' : 'Save Update'}
                </button>
            </div>
        </form>
    ) : (
        <div className="py-16 text-center text-slate-500">
            <Inbox className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-medium text-slate-700">Select an inquiry to inspect details</p>
            <p className="text-xs text-slate-500 mt-1">Read full messages, update status, or log internal notes.</p>
        </div>
    );

    return (
        <AdminLayout title="Inquiries Inbox">
            <Head title="Inquiries Inbox" />

            {/* Status Count Pills */}
            <div className="flex flex-wrap gap-2 mb-5">
                {STATUS_FILTER_OPTIONS.map((opt) => {
                    const active = statusFilter === opt.value;
                    const count = computedCounts[opt.value as keyof typeof computedCounts] ?? 0;
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleStatusPill(opt.value)}
                            style={
                                active
                                    ? { backgroundColor: 'var(--p-primary)', color: '#fff', borderColor: 'var(--p-primary)' }
                                    : undefined
                            }
                            className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-full border text-sm font-semibold transition theme-focus ${
                                active ? '' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            <span>{opt.label}</span>
                            <span
                                className={`text-xs font-mono px-1.5 py-0.2 rounded-full tabular-nums ${
                                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                                }`}
                            >
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Search & Filter Bar */}
            <form
                onSubmit={handleSearchSubmit}
                className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 mb-6 flex flex-col sm:flex-row gap-3 shadow-xs"
            >
                <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by patient name, phone, email, subject, or medicine..."
                        className="w-full h-11 rounded-xl border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 shadow-2xs hover:border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--p-primary)]/20 focus:border-[var(--p-primary)] transition-all bg-white pl-10 pr-3.5 text-[15px] theme-ring transition"
                    />
                </div>
                <CustomSelect
                    value={statusFilter}
                    options={STATUS_FILTER_OPTIONS}
                    onChange={handleStatusPill}
                    className="w-full sm:w-48 shrink-0"
                />
                <button
                    type="submit"
                    style={{ backgroundColor: 'var(--p-primary)' }}
                    className="h-11 px-5 rounded-xl text-white text-[15px] font-semibold hover:opacity-95 transition theme-focus shrink-0"
                >
                    Filter
                </button>
            </form>

            {/* Master-Detail Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Inquiry List */}
                <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs min-w-0">
                    {items.length === 0 ? (
                        <div className="p-12 text-center">
                            <Inbox className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                            <p className="text-base font-semibold text-slate-900">No inquiries found</p>
                            <p className="text-sm text-slate-500 mt-1">
                                Patient inquiries from the Contact Us and Medicines pages will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {items.map((item) => {
                                const isSelected = item.id === selectedId;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => selectInquiry(item)}
                                        style={
                                            isSelected
                                                ? {
                                                      backgroundColor: 'color-mix(in srgb, var(--p-primary) 6%, white)',
                                                      borderLeftColor: 'var(--p-primary)',
                                                  }
                                                : undefined
                                        }
                                        className={`w-full text-left p-4 sm:p-5 transition flex flex-col gap-2 border-l-4 theme-focus ${
                                            isSelected ? '' : 'border-l-transparent hover:bg-slate-50/80'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-semibold text-slate-950 text-[15px] truncate">
                                                        {item.name}
                                                    </span>
                                                    <span
                                                        className={`text-[11px] font-semibold capitalize px-2 py-0.5 rounded-full border ${
                                                            STATUS_BADGE_STYLES[item.status] || STATUS_BADGE_STYLES.read
                                                        }`}
                                                    >
                                                        {item.status}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500 mt-0.5 truncate">{item.contact_info}</p>
                                            </div>
                                            <span className="text-xs text-slate-400 shrink-0 tabular-nums">
                                                {formatDate(item.created_at)}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 flex-wrap">
                                            {item.medicine_name && (
                                                <span
                                                    style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                                                >
                                                    <Pill className="w-3 h-3" />
                                                    <span>{item.medicine_name}</span>
                                                </span>
                                            )}
                                            {item.subject && (
                                                <p className="text-sm font-medium text-slate-800 truncate">{item.subject}</p>
                                            )}
                                        </div>

                                        <p className="text-sm text-slate-600 line-clamp-2">{item.message}</p>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Desktop Detail Panel */}
                <div className="hidden lg:block lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs sticky top-24 min-w-0">
                    {DetailPanel}
                </div>
            </div>

            {/* Mobile Detail Drawer */}
            {mobileDrawerOpen && selected && (
                <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
                    <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto shadow-xl">
                        {DetailPanel}
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
