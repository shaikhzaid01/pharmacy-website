import { Skeleton } from '@/components/ui/skeleton';

/** Generic below-the-fold Home section skeleton */
export function SectionSkeleton() {
    return (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-6" aria-busy="true">
            <div className="space-y-2.5 max-w-md">
                <Skeleton className="h-6 w-40 rounded-full" />
                <Skeleton className="h-9 w-72 sm:w-96 rounded-xl" />
                <Skeleton className="h-4 w-full max-w-sm rounded-lg" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 space-y-3">
                        <Skeleton className="h-36 w-full rounded-xl" />
                        <Skeleton className="h-5 w-3/4 rounded-lg" />
                        <Skeleton className="h-3.5 w-1/2 rounded-lg" />
                        <div className="flex gap-2 pt-1">
                            <Skeleton className="h-6 w-16 rounded-full" />
                            <Skeleton className="h-6 w-20 rounded-full" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function HeroBannerSkeleton() {
    return (
        <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-9 mb-4 sm:mb-6 space-y-3.5 shadow-xs">
            <Skeleton className="h-3.5 w-28 rounded-md" />
            <Skeleton className="h-6 w-48 rounded-full" />
            <Skeleton className="h-8 sm:h-10 w-3/4 max-w-lg rounded-xl" />
            <Skeleton className="h-4 w-full max-w-md rounded-lg" />
            <div className="grid grid-cols-2 sm:flex gap-2.5 pt-2">
                <Skeleton className="h-10 sm:w-44 rounded-xl" />
                <Skeleton className="h-10 sm:w-40 rounded-xl" />
            </div>
        </div>
    );
}

function StatsStripSkeleton() {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
            {[0, 1, 2, 3].map((i) => (
                <div
                    key={i}
                    className="rounded-2xl bg-white border border-slate-200/80 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5"
                >
                    <Skeleton className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1 min-w-0">
                        <Skeleton className="h-4 w-24 rounded-md" />
                        <Skeleton className="h-3 w-16 rounded-md" />
                    </div>
                </div>
            ))}
        </div>
    );
}

/** In-place table/card rows skeleton for Medicines search/filter/pagination */
export function TableRowsSkeleton({ rows = 6 }: { rows?: number }) {
    return (
        <div aria-busy="true" aria-label="Loading medicines">
            {/* Desktop rows */}
            <div className="hidden md:block divide-y divide-slate-100">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="px-6 py-4 flex items-center gap-4">
                        <Skeleton className="w-9 h-9 rounded-xl shrink-0" />
                        <div className="flex-1 space-y-1.5">
                            <Skeleton className="h-4 w-48 rounded-md" />
                            <Skeleton className="h-3 w-32 rounded-md" />
                        </div>
                        <Skeleton className="h-6 w-20 rounded-full shrink-0" />
                        <Skeleton className="h-6 w-16 rounded-full shrink-0" />
                        <Skeleton className="h-4 w-16 rounded-md shrink-0" />
                        <Skeleton className="h-8 w-20 rounded-full shrink-0" />
                    </div>
                ))}
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-slate-100">
                {Array.from({ length: Math.min(rows, 5) }).map((_, i) => (
                    <div key={i} className="p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-start gap-2.5 flex-1">
                                <Skeleton className="w-9 h-9 rounded-xl shrink-0" />
                                <div className="space-y-1.5 flex-1">
                                    <Skeleton className="h-4 w-40 rounded-md" />
                                    <Skeleton className="h-3 w-28 rounded-md" />
                                </div>
                            </div>
                            <Skeleton className="h-6 w-16 rounded-full shrink-0" />
                        </div>
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/80 border border-slate-100 px-2.5 py-2">
                            <Skeleton className="h-5 w-24 rounded-full" />
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-4 w-12 rounded-md" />
                                <Skeleton className="h-7 w-18 rounded-full" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function MedicinesPageSkeleton() {
    return (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-6 sm:py-12" aria-busy="true">
            <HeroBannerSkeleton />
            <StatsStripSkeleton />
            <div className="rounded-2xl bg-white border border-slate-200/85 overflow-hidden">
                <div className="p-3.5 sm:p-5 border-b border-slate-100 grid grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3">
                    <Skeleton className="col-span-2 md:col-span-4 h-10 rounded-xl" />
                    <Skeleton className="col-span-1 md:col-span-2 h-10 rounded-xl" />
                    <Skeleton className="col-span-1 md:col-span-2 h-10 rounded-xl" />
                    <Skeleton className="col-span-1 md:col-span-1 h-10 rounded-xl" />
                    <Skeleton className="col-span-1 md:col-span-1 h-10 rounded-xl" />
                    <Skeleton className="col-span-2 md:col-span-2 h-10 rounded-xl" />
                </div>
                <TableRowsSkeleton rows={7} />
            </div>
        </div>
    );
}

export function LicensesPageSkeleton() {
    return (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-6 sm:py-12" aria-busy="true">
            <HeroBannerSkeleton />
            <StatsStripSkeleton />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[0, 1].map((i) => (
                    <div key={i} className="rounded-2xl bg-white border border-slate-200/85 overflow-hidden">
                        <Skeleton className="h-11 w-full rounded-none" />
                        <div className="p-5 sm:p-6 space-y-4">
                            <Skeleton className="h-6 w-3/4 rounded-lg" />
                            <div className="grid grid-cols-2 gap-3">
                                <Skeleton className="h-10 w-full rounded-xl" />
                                <Skeleton className="h-10 w-full rounded-xl" />
                            </div>
                            <Skeleton className="h-4 w-full rounded-md" />
                            <Skeleton className="h-4 w-2/3 rounded-md" />
                            <div className="flex justify-end gap-2 pt-2">
                                <Skeleton className="h-9 w-24 rounded-xl" />
                                <Skeleton className="h-9 w-24 rounded-xl" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function PharmacistsPageSkeleton() {
    return (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-6 sm:py-12" aria-busy="true">
            <HeroBannerSkeleton />
            <StatsStripSkeleton />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="rounded-2xl bg-white border border-slate-200/85 overflow-hidden">
                        <Skeleton className="h-10 w-full rounded-none" />
                        <div className="p-5 space-y-3.5">
                            <div className="flex items-center gap-3.5">
                                <Skeleton className="w-16 h-16 rounded-2xl shrink-0" />
                                <div className="space-y-2 flex-1">
                                    <Skeleton className="h-5 w-36 rounded-md" />
                                    <Skeleton className="h-3.5 w-24 rounded-md" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3 pt-1">
                                <Skeleton className="h-9 rounded-lg" />
                                <Skeleton className="h-9 rounded-lg" />
                            </div>
                            <div className="flex justify-between pt-2">
                                <Skeleton className="h-8 w-24 rounded-xl" />
                                <Skeleton className="h-8 w-20 rounded-xl" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function ContactPageSkeleton() {
    return (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-6 sm:py-12" aria-busy="true">
            <HeroBannerSkeleton />
            <StatsStripSkeleton />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 space-y-5">
                    <div className="rounded-2xl bg-white border border-slate-200/85 p-5 sm:p-6 space-y-3">
                        <Skeleton className="h-5 w-40 rounded-md" />
                        <Skeleton className="h-4 w-full rounded-md" />
                        <Skeleton className="h-32 w-full rounded-xl" />
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200/85 p-5 sm:p-6 space-y-3">
                        <Skeleton className="h-5 w-36 rounded-md" />
                        <div className="flex gap-2.5">
                            <Skeleton className="h-10 flex-1 rounded-xl" />
                            <Skeleton className="h-10 flex-1 rounded-xl" />
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200/85 p-5 sm:p-6 space-y-4">
                    <Skeleton className="h-6 w-48 rounded-lg" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <Skeleton className="h-11 rounded-xl" />
                        <Skeleton className="h-11 rounded-xl" />
                    </div>
                    <Skeleton className="h-11 w-full rounded-xl" />
                    <Skeleton className="h-28 w-full rounded-xl" />
                    <Skeleton className="h-11 w-36 rounded-xl" />
                </div>
            </div>
        </div>
    );
}

/** Pick the exact skeleton layout for the target Inertia URL */
export function RouteSkeleton({ targetUrl }: { targetUrl: string }) {
    const path = targetUrl.split('?')[0];
    if (path.startsWith('/medicines')) return <MedicinesPageSkeleton />;
    if (path.startsWith('/license-details')) return <LicensesPageSkeleton />;
    if (path.startsWith('/registered-pharmacists')) return <PharmacistsPageSkeleton />;
    if (path.startsWith('/contact')) return <ContactPageSkeleton />;
    return <SectionSkeleton />;
}
