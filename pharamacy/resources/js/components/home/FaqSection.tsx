import { HelpCircle } from 'lucide-react';
import FaqAccordion, { FaqItem } from '@/components/FaqAccordion';
import { RevealSection } from '@/components/MotionPrimitives';

interface FaqSectionProps {
    contents: any;
}

const FALLBACK_FAQS: FaqItem[] = [
    {
        id: 'faq-1',
        question: 'Do I need a valid prescription for Schedule H or H1 medicines?',
        answer:
            'Yes. Under the Drugs & Cosmetics Rules, Schedule H, H1, and X medicines are dispensed only against a valid, dated prescription from a registered medical practitioner.',
    },
    {
        id: 'faq-2',
        question: 'How can I verify the authenticity of this pharmacy’s drug license?',
        answer:
            'You can inspect our active Form 20/21 license numbers, validity dates, and issuing authority on the License Details page or scan the verification QR code.',
    },
    {
        id: 'faq-3',
        question: 'Is the medicine stock status on this portal updated in real time?',
        answer:
            'Yes. Our counter inventory is synchronized regularly with store stock levels and MRP so patients can confirm availability prior to visiting.',
    },
    {
        id: 'faq-4',
        question: 'Can I reserve a medicine before coming to the counter?',
        answer:
            'Yes. Use the Check / Reserve option on the Medicines page or submit an inquiry on our Contact page for the duty pharmacist to confirm.',
    },
];

/**
 * Patient & regulatory FAQ accordion — uses admin content when present,
 * otherwise falls back to the built-in answers.
 */
export default function FaqSection({ contents }: FaqSectionProps) {
    const faqItems: FaqItem[] = [1, 2, 3, 4]
        .map((n) => ({
            id: `faq-${n}`,
            question: contents[`faq_${n}_q`] || '',
            answer: contents[`faq_${n}_a`] || '',
        }))
        .filter((item) => item.question && item.answer);

    const items = faqItems.length > 0 ? faqItems : FALLBACK_FAQS;

    return (
        <RevealSection>
            <section id="faq" className="max-w-[1380px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-4 space-y-3">
                        <div
                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                        >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>{contents.faq_eyebrow || 'Patient & Regulatory FAQ'}</span>
                        </div>
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                            {contents.faq_title || 'Frequently Asked Questions'}
                        </h2>
                        <p className="text-base text-slate-600 leading-relaxed">
                            {contents.faq_subtitle || 'Quick answers regarding prescription rules, license verification, and stock updates.'}
                        </p>
                    </div>
                    <div className="lg:col-span-8">
                        <FaqAccordion items={items} />
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
