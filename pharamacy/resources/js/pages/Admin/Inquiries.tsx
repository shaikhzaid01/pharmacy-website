import { Head, router, useForm } from '@inertiajs/react';
import { Inbox, Mail, Phone, Pill, Save, Search, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import CustomSelect from '@/components/CustomSelect';
import AdminLayout from '@/layouts/AdminLayout';

const STATUS_UPDATE_OPTIONS = [
    { value: 'new', label: 'New' },
    { value: 'read', label: 'Read' },
    { value: 'replied', label: 'Replied' },
    { value: 'archived', label: 'Archived' },
];

const STATUS_BADGE_STYLES: Record<string, string> = {
    new: 'bg-[#0a6e58]/10 text-[#0a6e58]',
    read: 'bg-sky-50 text-sky-700',
    replied: 'bg-indigo-50 text-indigo-700',
    archived: 'bg-slate-100 text-slate-600',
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

    const selected = useMemo(() => items.find((i) => i.id === selectedId) || items[0] || null, [items, selectedId]);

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

    const handleStatusTab = (val: string) => {
        setStatusFilter(val);
        applyFilters(val, search);
    };

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilters(statusFilter, search);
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
                }
            },
        });
    };

    const contactAction = selected ? getContactHref(selected.contact_info) : null;

    const tabs = [
        { id: 'all', label: 'All Inquiries', count: computedCounts.all },
        { id: 'new', label: 'New', count: computedCounts.new },
        { id: 'read', label: 'Read', count: computedCounts.read },
        { id: 'replied', label: 'Replied', count: computedCounts.replied },
        { id: 'archived', label: 'Archived', count: computedCounts.archived },
    ];

    return (
        <AdminLayout title="Inquiries Inbox">
            <Head title="Inquiries Inbox" />

            {/* Page Heading */}
            <div className="mb-5">
                <h2
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-bold text-slate-900 tracking-tight"
                >
                    Inquiries Inbox
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                    Review patient messages, medicine availability requests, and internal follow-up notes.
                </p>
            </div>

            {/* Clean Underline Status Tabs */}
            <div className="border-b border-slate-200/90 mb-5">
                <div className="flex flex-wrap items-center gap-1">
                    {tabs.map((tab) => {
                        const active = statusFilter === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => handleStatusTab(tab.id)}
                                className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                                    active ? 'text-[#0a6e58] font-semibold' : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`text-[11px] px-2 py-0.5 rounded-full tabular-nums ${
                                        active ? 'bg-[#0a6e58]/10 text-[#0a6e58]' : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    {tab.count}
                                </span>
                                {active && (
                                    <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0a6e58]" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Clean Pill Search Bar */}
            <form onSubmit={handleSearchSubmit} className="mb-5 flex items-center gap-2.5">
                <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name, phone, email, or medicine..."
                        className="w-full h-10 pl-10 pr-4 rounded-full border border-slate-200/80 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 shadow-2xs text-sm transition"
                    />
                </div>
                <button
                    type="submit"
                    className="h-10 px-5 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-[#0a6e58] text-sm font-semibold shadow-2xs transition cursor-pointer"
                >
                    Search
                </button>
            </form>

            {/* Split-Pane Inbox */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Message List */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
                    {items.length === 0 ? (
                        <div className="p-12 text-center">
                            <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                            <p className="text-sm font-semibold text-slate-700">No inquiries found</p>
                            <p className="text-xs text-slate-500 mt-1">Try changing the status filter or search query.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
                            {items.map((item) => {
                                const isActive = selected?.id === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setSelectedId(item.id)}
                                        className={`w-full text-left p-4 transition cursor-pointer relative ${
                                            isActive
                                                ? 'bg-[#0a6e58]/[0.06]'
                                                : 'hover:bg-[#f4f6f5]/70'
                                        }`}
                                    >
                                        {isActive && (
                                            <span className="absolute left-0 top-0 bottom-0 w-1 bg-[#0a6e58] rounded-r-full" />
                                        )}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                                                <span
                                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize shrink-0 ${
                                                        STATUS_BADGE_STYLES[item.status] || STATUS_BADGE_STYLES.new
                                                    }`}
                                                >
                                                    {item.status}
                                                </span>
                                            </div>
                                            <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                                                {formatDate(item.created_at)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 mt-0.5 truncate">{item.contact_info}</p>
                                        {item.subject && (
                                            <p className="text-xs font-semibold text-slate-800 mt-1.5 truncate">
                                                {item.subject}
                                            </p>
                                        )}
                                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                                            {item.message}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Right Detail Reader */}
                <div className="lg:col-span-7">
                    {!selected ? (
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                            <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                            <p className="text-sm font-semibold text-slate-700">Select an inquiry to view details</p>
                        </div>
                    ) : (
                        <form
                            onSubmit={saveDetail}
                            className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden"
                        >
                            {/* Top Header */}
                            <div className="px-6 py-4 border-b border-slate-100 bg-[#f4f6f5]/60 flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <h3
                                            style={{ fontFamily: 'var(--font-display)' }}
                                            className="text-lg font-bold text-slate-900 truncate"
                                        >
                                            {selected.name}
                                        </h3>
                                        <span
                                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                                                STATUS_BADGE_STYLES[selected.status] || STATUS_BADGE_STYLES.new
                                            }`}
                                        >
                                            {selected.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Received {formatDate(selected.created_at)}
                                    </p>
                                </div>

                                {contactAction && (
                                    <a
                                        href={contactAction.href}
                                        className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#0a6e58]/40 hover:text-[#0a6e58] transition"
                                    >
                                        {contactAction.type === 'email' ? (
                                            <Mail className="w-3.5 h-3.5" />
                                        ) : (
                                            <Phone className="w-3.5 h-3.5" />
                                        )}
                                        <span>{contactAction.type === 'email' ? 'Email' : 'Call'}</span>
                                    </a>
                                )}
                            </div>

                            {/* Body */}
                            <div className="p-6 space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#f4f6f5] border border-slate-200/70">
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                            Contact
                                        </p>
                                        <p className="text-sm font-semibold text-slate-900 mt-0.5 break-all">
                                            {selected.contact_info}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                            Subject
                                        </p>
                                        <p className="text-sm font-semibold text-slate-900 mt-0.5">
                                            {selected.subject || 'General Inquiry'}
                                        </p>
                                    </div>
                                    {selected.medicine_name && (
                                        <div className="sm:col-span-2 pt-2 border-t border-slate-200/70 flex items-center gap-2 text-xs text-slate-700">
                                            <Pill className="w-3.5 h-3.5 text-[#0a6e58]" />
                                            <span className="font-semibold">{selected.medicine_name}</span>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                        Message
                                    </p>
                                    <div className="rounded-xl bg-[#f4f6f5] border border-slate-200/70 p-4 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                                        {selected.message}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                                    <div>
                                        <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                                            Inquiry Status
                                        </label>
                                        <CustomSelect
                                            value={detailForm.data.status}
                                            options={STATUS_UPDATE_OPTIONS}
                                            onChange={(val) => detailForm.setData('status', val)}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                                        Internal Admin Notes
                                    </label>
                                    <textarea
                                        rows={3}
                                        placeholder="Add follow-up notes, stock check remarks, or callback status..."
                                        value={detailForm.data.admin_notes}
                                        onChange={(e) => detailForm.setData('admin_notes', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200/80 bg-[#f4f6f5] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a6e58]/15 focus:border-[#0a6e58]/60 p-3.5 text-sm transition"
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => deleteInquiry(selected.id)}
                                        className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold transition cursor-pointer"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Delete</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={detailForm.processing}
                                        style={{ background: 'linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)' }}
                                        className="inline-flex items-center gap-1.5 h-10 px-6 rounded-full text-white text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                                    >
                                        <Save className="w-4 h-4" />
                                        <span>{detailForm.processing ? 'Saving...' : 'Save Update'}</span>
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
