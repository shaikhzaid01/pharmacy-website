/**
 * Shared badge + date helpers for Public pages (Home, Medicines, Licenses).
 * Consolidates the previously duplicated scheduleBadge / stockBadge / fmtDate
 * copies so a change in one place updates every page.
 */

export const fmtDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

/**
 * Colour-coded pill for a medicine's regulatory schedule (OTC / H / H1 / X).
 * Returns `null` when no schedule is set.
 */
export const scheduleBadge = (schedule?: string) => {
    if (!schedule) return null;
    const normalized = schedule.trim().toUpperCase();
    if (normalized === 'OTC') {
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--p-primary-soft)] text-[var(--p-primary-deep)] border border-[var(--p-primary-border)] whitespace-nowrap">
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

/**
 * Colour-coded stock status pill (in_stock / low_stock / anything else = out of stock).
 */
export const stockBadge = (status: string) => {
    if (status === 'in_stock') {
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--p-primary-soft)] text-[var(--p-primary-deep)] border border-[var(--p-primary-border)] whitespace-nowrap">In Stock</span>;
    }
    if (status === 'low_stock') {
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">Low Stock</span>;
    }
    return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-200 whitespace-nowrap">Out of Stock</span>;
};

/**
 * Name -> two-letter initial fallback for avatars.
 */
export const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
};

export interface LicenseValidity {
    label: string;
    countdown: string;
    /** Light-theme pill classes (default surfaces). */
    cls: string;
    countdownCls: string;
    /** Dark/glassmorphic pill classes used on coloured hero surfaces. */
    lightCls: string;
}

/**
 * Single source of truth for license-validity state (valid / expiring / expired).
 * Used by both the Home license dossier and the Licenses page.
 */
export const getValidityBadge = (expiryDate: string): LicenseValidity => {
    const diffDays = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (diffDays > 30) {
        return {
            label: `Valid until ${fmtDate(expiryDate)}`,
            countdown: `${diffDays} days remaining`,
            cls: 'bg-[var(--p-primary-soft)] text-[var(--p-primary-deep)] border-[var(--p-primary-border)]',
            countdownCls: 'text-[var(--p-primary)]',
            lightCls: 'bg-[var(--p-primary)]/15 text-[var(--p-primary)] border-[var(--p-primary-border)]',
        };
    }
    if (diffDays > 0) {
        return {
            label: `Expiring Soon (${fmtDate(expiryDate)})`,
            countdown: `${diffDays} ${diffDays === 1 ? 'day' : 'days'} remaining`,
            cls: 'bg-amber-50 text-amber-800 border-amber-200',
            countdownCls: 'text-amber-700',
            lightCls: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
        };
    }
    const daysAgo = Math.abs(diffDays);
    return {
        label: `Expired on ${fmtDate(expiryDate)}`,
        countdown: daysAgo === 0 ? 'Expires today' : `Expired ${daysAgo} ${daysAgo === 1 ? 'day' : 'days'} ago`,
        cls: 'bg-red-50 text-red-800 border-red-200',
        countdownCls: 'text-red-700',
        lightCls: 'bg-red-500/15 text-red-300 border-red-400/30',
    };
};
