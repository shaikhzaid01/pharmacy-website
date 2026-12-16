import { Head } from '@inertiajs/react';

export default function PublicUnpublished({ settings }: { settings: any }) {
    return (
        <div className="min-h-dvh bg-slate-50 flex items-center justify-center p-4 text-center">
            <Head title={settings?.pharmacy_name || 'Pharmacy Portal'} />
            <div className="max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <h1 className="text-xl font-bold text-slate-900 mb-2">{settings?.pharmacy_name || 'Pharmacy Portal'}</h1>
                <p className="text-sm text-slate-600">
                    This pharmacy website is currently being set up and will be live shortly.
                </p>
            </div>
        </div>
    );
}
