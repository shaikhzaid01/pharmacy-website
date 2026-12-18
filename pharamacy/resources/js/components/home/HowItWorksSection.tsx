import { RevealSection } from '@/components/MotionPrimitives';
import { Search, ClipboardCheck, Package, ArrowRight, Sparkles, CheckCircle } from 'lucide-react';

interface HowItWorksSectionProps {
    contents: any;
}

/**
 * Redesigned "How Counter Verification & Pickup Works" section.
 * Clean 3-step process matching the reference UI:
 * - Centered header with eyebrow
 * - 3 elegant cards with step numbers, icons, and copy
 * - Connecting visual flow between steps
 */
export default function HowItWorksSection({ contents }: HowItWorksSectionProps) {
    const verificationSteps = [
        {
            step: '01',
            icon: Search,
            title: contents.step_1_title || 'Check Availability',
            desc: contents.step_1_desc || 'Search real-time inventory by brand or generic before you visit.',
        },
        {
            step: '02',
            icon: ClipboardCheck,
            title: contents.step_2_title || 'Pharmacist Review',
            desc: contents.step_2_desc || 'Valid prescription verified for Schedule H/H1/X compliance.',
        },
        {
            step: '03',
            icon: Package,
            title: contents.step_3_title || 'Collect & Counsel',
            desc: contents.step_3_desc || 'Batch-verified meds dispensed with dosage guidance & GST invoice.',
        },
    ];

    return (
        <RevealSection>
            <section
                id="how-it-works"
                className="relative py-16 sm:py-24 bg-white"
            >
                {/* Subtle background connection line for desktop */}
                <div
                    aria-hidden="true"
                    className="hidden lg:block absolute top-1/2 left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-teal-200/60 to-transparent"
                    style={{ transform: 'translateY(-50%)' }}
                />

                <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                    {/* Centered Header */}
                    <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-100 rounded-full mb-6">
                            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-700">
                                {contents.steps_eyebrow || 'How It Works'}
                            </span>
                        </div>
                        <h2
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-3xl sm:text-[42px] font-extrabold text-slate-950 tracking-tight leading-[1.1] text-balance"
                        >
                            {contents.steps_title || 'How Counter Verification & Pickup Works'}
                        </h2>
                        <p className="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed max-w-lg">
                            {contents.steps_subtitle || 'A transparent three-step process for safe, compliant dispensing from search to hand-over.'}
                        </p>
                    </div>

                    {/* 3-Step Cards Grid */}
                    <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start">
                        {verificationSteps.map((s, idx) => {
                            const Icon = s.icon;
                            const isMiddle = idx === 1;
                            return (
                                <div
                                    key={s.step}
                                    className="relative flex flex-col items-center text-center group"
                                >
                                    {/* Connecting dot on cards (mobile only) */}
                                    <div className="lg:hidden w-1.5 h-1.5 rounded-full bg-teal-200 mb-4" />

                                    {/* Step Card */}
                                    <div className="w-full lg:w-[360px] rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-xl hover:border-teal-500/20 transition-all duration-300 flex flex-col items-center text-center gap-5">
                                        {/* Step Badge */}
                                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-50 border border-teal-100 text-teal-700 font-mono text-lg font-bold shrink-0">
                                            {s.step}
                                        </div>

                                        {/* Icon */}
                                        <div className="w-14 h-14 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-700 group-hover:scale-105 transition-transform duration-300 shrink-0">
                                            <Icon className="w-7 h-7" />
                                        </div>

                                        {/* Content */}
                                        <div className="space-y-2 w-full">
                                            <h3
                                                style={{ fontFamily: 'var(--font-display)' }}
                                                className="font-bold text-lg text-slate-950 leading-snug"
                                            >
                                                {s.title}
                                            </h3>
                                            <p className="text-sm text-slate-600 leading-relaxed">
                                                {s.desc}
                                            </p>
                                        </div>

                                        {/* Arrow/Forward indicator */}
                                        <div className="pt-2 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wide">
                                            <span>Proceed</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </div>
                                    </div>

                                    {/* Large connecting line dots (desktop only) */}
                                    <div className="hidden lg:flex lg:items-center lg:justify-center lg:w-12">
                                        <div className="relative w-2 h-2">
                                            <div className="absolute inset-0 rounded-full bg-teal-200/60" />
                                            <div className="relative w-full h-full rounded-full bg-white border-2 border-teal-300" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
