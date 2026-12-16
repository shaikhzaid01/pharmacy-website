import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export interface FaqItem {
    id: string | number;
    question: string;
    answer: string;
}

interface FaqAccordionProps {
    items: FaqItem[];
    defaultOpenIndex?: number | null;
}

export default function FaqAccordion({ items, defaultOpenIndex = 0 }: FaqAccordionProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

    if (items.length === 0) return null;

    return (
        <div className="space-y-3">
            {items.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                    <div
                        key={item.id}
                        style={{ backgroundColor: 'var(--p-surface)' }}
                        className="rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs transition-colors"
                    >
                        <button
                            type="button"
                            onClick={() => setOpenIndex(isOpen ? null : idx)}
                            aria-expanded={isOpen}
                            className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors theme-focus"
                        >
                            <span
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="font-semibold text-base sm:text-lg text-slate-950 text-pretty"
                            >
                                {item.question}
                            </span>
                            <span
                                style={
                                    isOpen
                                        ? { backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }
                                        : undefined
                                }
                                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                    isOpen ? '' : 'bg-slate-100 text-slate-500'
                                }`}
                            >
                                <ChevronDown
                                    className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                />
                            </span>
                        </button>

                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                    className="overflow-hidden"
                                >
                                    <div className="px-5 sm:px-6 pb-5 pt-1 text-[15px] text-slate-600 leading-relaxed border-t border-slate-100 text-pretty">
                                        {item.answer}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}
