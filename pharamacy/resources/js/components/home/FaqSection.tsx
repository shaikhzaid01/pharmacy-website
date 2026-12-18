import { useState } from 'react';
import { ChevronDown, HelpCircle, Mail, MessageCircle, Phone } from 'lucide-react';
import { RevealSection } from '@/components/MotionPrimitives';

interface FaqItemData {
    id: string;
    question: string;
    answer: string;
    tag?: string;
}

interface FaqSectionProps {
    contents: any;
    settings?: any;
}

const FALLBACK_FAQS: FaqItemData[] = [
    {
        id: 'faq-1',
        question: 'Do you accept digital or WhatsApp prescriptions?',
        answer:
            'For Schedule H, H1, and X medicines, an original or valid signed medical prescription must be presented at the counter at the time of dispensing as per Drugs & Cosmetics Rules.',
        tag: 'Regulatory Compliance • Drugs & Cosmetics Rules, 1945',
    },
    {
        id: 'faq-2',
        question: 'How often is the live medicine stock updated?',
        answer:
            'Our inventory syncs automatically with our physical pharmacy counter stock levels and MRP so patients can confirm availability before visiting.',
        tag: 'Real-Time Counter Inventory Sync',
    },
    {
        id: 'faq-3',
        question: 'How can I verify your pharmacy drug licenses?',
        answer:
            'You can verify our active Form 20/21 license numbers directly on the License Details page, the official state FSDA portal, or by scanning our QR verification code.',
        tag: 'Official FSDA Verification Enabled',
    },
    {
        id: 'faq-4',
        question: 'Are cold-chain medicines like insulin stored safely?',
        answer:
            'Yes, all biologics, vaccines, and insulins are stored in calibrated medical-grade refrigerators continuously monitored at 2°C–8°C.',
        tag: '2°C–8°C Cold-Chain Monitored',
    },
];

const DEFAULT_TAGS = [
    'Regulatory Compliance • Drugs & Cosmetics Rules, 1945',
    'Official FSDA Verification Enabled',
    'Real-Time Counter Inventory Sync',
    '2°C–8°C Cold-Chain Monitored',
];

/**
 * Patient & Regulatory FAQ matching the exact reference UI:
 * - Left: eyebrow pill, bold heading, subtitle, and soft mint "Still have questions?"
 *   support card with live phone, WhatsApp, email & store timings.
 * - Right: interactive accordion cards (open item tinted mint with compliance pill;
 *   closed items show a subtle single-line answer preview).
 */
export default function FaqSection({ contents, settings }: FaqSectionProps) {
    const dynamicFaqs: FaqItemData[] = [1, 2, 3, 4]
        .map((n, idx) => ({
            id: `faq-${n}`,
            question: contents[`faq_${n}_q`] || '',
            answer: contents[`faq_${n}_a`] || '',
            tag: contents[`faq_${n}_tag`] || DEFAULT_TAGS[idx],
        }))
        .filter((item) => item.question && item.answer);

    const items = dynamicFaqs.length > 0 ? dynamicFaqs : FALLBACK_FAQS;
    const [openId, setOpenId] = useState<string | null>(items[0]?.id || null);

    const phone = settings?.phone || '+91 9876543210';
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    const waDigits = (settings?.whatsapp_number || cleanPhone).replace(/\D/g, '');
    const email = settings?.email || 'contact@pharmacy.in';
    const hours = settings?.opening_hours || 'Mon–Sat: 8:00 AM – 10:00 PM | Sun: 9:00 AM – 2:00 PM';

    return (
        <RevealSection>
            <section id="faq" className="bg-[var(--p-bg)] py-10 sm:py-12">
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                        {/* Left Column: Header + "Still have questions?" Support Card */}
                        <div className="lg:col-span-4 space-y-4">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--p-primary-soft)] border border-teal-800/10 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--p-primary)]">
                                <HelpCircle className="w-3.5 h-3.5" />
                                <span>{contents.faq_eyebrow || 'Patient & Regulatory FAQ'}</span>
                            </div>

                            <h2
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="text-2xl sm:text-[32px] font-extrabold text-slate-950 tracking-tight leading-tight text-balance"
                            >
                                {contents.faq_title || 'Frequently Asked Questions'}
                            </h2>

                            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                                {contents.faq_subtitle ||
                                    'Find clear answers about prescriptions, regulatory drug licenses, counter stock, and cold-chain storage.'}
                            </p>

                            {/* Still Have Questions Card */}
                            <div className="rounded-2xl bg-[var(--p-primary-soft)] border border-teal-800/10 p-5 sm:p-6 space-y-3.5 mt-6">
                                <div>
                                    <h3
                                        style={{ fontFamily: 'var(--font-display)' }}
                                        className="text-base font-extrabold text-slate-950"
                                    >
                                        Still have questions?
                                    </h3>
                                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                                        Our registered pharmacists are available on duty for direct consultations and stock inquiries.
                                    </p>
                                </div>

                                <div className="space-y-2.5 text-xs sm:text-[13px] font-medium text-slate-800 pt-1">
                                    <a
                                        href={`tel:${cleanPhone}`}
                                        className="flex items-center gap-2.5 hover:text-[var(--p-primary)] transition-colors"
                                    >
                                        <Phone className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                        <span className="truncate">Call Pharmacist: {phone}</span>
                                    </a>
                                    <a
                                        href={waDigits ? `https://wa.me/${waDigits}` : '/contact'}
                                        target={waDigits ? '_blank' : undefined}
                                        rel={waDigits ? 'noopener noreferrer' : undefined}
                                        className="flex items-center gap-2.5 hover:text-[var(--p-primary)] transition-colors"
                                    >
                                        <MessageCircle className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                        <span className="truncate">Chat on WhatsApp: Live Stock Inquiry</span>
                                    </a>
                                    <a
                                        href={`mailto:${email}`}
                                        className="flex items-center gap-2.5 hover:text-[var(--p-primary)] transition-colors"
                                    >
                                        <Mail className="w-4 h-4 text-[var(--p-primary)] shrink-0" />
                                        <span className="truncate">Email: {email}</span>
                                    </a>
                                </div>

                                <p className="text-[11px] text-slate-500 pt-1 border-t border-teal-800/10">
                                    {hours}
                                </p>
                            </div>
                        </div>

                        {/* Right Column: Interactive Accordion Cards */}
                        <div className="lg:col-span-8 space-y-3.5">
                            {items.map((item) => {
                                const isOpen = openId === item.id;
                                return (
                                    <div
                                        key={item.id}
                                        className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                                            isOpen
                                                ? 'bg-[var(--p-primary-soft)] border-[var(--p-primary)]/35 shadow-[0_8px_24px_-12px_rgba(15,100,92,0.14)]'
                                                : 'bg-white border-slate-200/85 hover:border-teal-700/25 shadow-[0_2px_10px_rgba(15,23,42,0.03)]'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenId(isOpen ? null : item.id)}
                                            aria-expanded={isOpen}
                                            className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-start justify-between gap-4 text-left cursor-pointer"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <h3
                                                    style={{ fontFamily: 'var(--font-display)' }}
                                                    className="text-[15px] sm:text-base font-bold text-slate-950 leading-snug"
                                                >
                                                    {item.question}
                                                </h3>
                                                {!isOpen && (
                                                    <p className="text-xs sm:text-[13px] text-slate-500 truncate mt-1.5">
                                                        {item.answer}
                                                    </p>
                                                )}
                                            </div>
                                            <span
                                                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                                                    isOpen
                                                        ? 'bg-[#cdeae4] text-[var(--p-primary)] rotate-180'
                                                        : 'bg-[var(--p-primary-soft)] text-[var(--p-primary)]'
                                                }`}
                                            >
                                                <ChevronDown className="w-4 h-4" />
                                            </span>
                                        </button>

                                        {isOpen && (
                                            <div className="px-5 sm:px-6 pb-5 pt-0 space-y-3 border-t border-[var(--p-primary)]/10">
                                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-3.5">
                                                    {item.answer}
                                                </p>
                                                {item.tag && (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff1ed] border border-[var(--p-primary)]/15 px-3 py-1 text-[11px] font-semibold text-[var(--p-primary)]">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--p-primary)]" />
                                                        <span>{item.tag}</span>
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
