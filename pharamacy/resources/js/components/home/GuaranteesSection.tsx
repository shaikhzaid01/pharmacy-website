import { RevealSection } from '@/components/MotionPrimitives';
import { ShieldCheck, Thermometer, UserCheck, FileCheck2, Sparkles, CheckCircle } from 'lucide-react';

interface GuaranteesSectionProps {
    contents: any;
}

/**
 * Redesigned "Clinical Quality & Safety Pillars" section.
 * Aligned with the high-trust reference UI: 
 * - Section header with eyebrow pill
 * - Clean white cards with subtle shadow & teal accents
 * - Modern, balanced typography
 */
export default function GuaranteesSection({ contents }: GuaranteesSectionProps) {
    const guaranteePillars = [
        {
            icon: ShieldCheck,
            title: contents.guarantee_1_title || '100% Authentic Stock',
            desc: contents.guarantee_1_desc || 'Procured exclusively from authorized distributors with verifiable batch records.',
        },
        {
            icon: Thermometer,
            title: contents.guarantee_2_title || '2°C–8°C Cold-Chain',
            desc: contents.guarantee_2_desc || 'Temperature-controlled storage ensuring insulin & biologics remain effective.',
        },
        {
            icon: UserCheck,
            title: contents.guarantee_3_title || 'Expert Consultation',
            desc: contents.guarantee_3_desc || 'Prescriptions are verified and dispensed by state-registered pharmacists.',
        },
        {
            icon: FileCheck2,
            title: contents.guarantee_4_title || 'Regulatory Compliance',
            desc: contents.guarantee_4_desc || 'Strict adherence to FSDA standards for Schedule H, H1 & X medications.',
        },
    ];

    return (
        <RevealSection>
            <section
                id="guarantees"
                className="relative py-16 sm:py-24 bg-white"
            >
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                    {/* Header with Eyebrow */}
                    <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-100 rounded-full mb-6">
                            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-700">
                                {contents.guarantees_eyebrow || 'Our Quality Promise'}
                            </span>
                        </div>
                        <h2
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-3xl sm:text-[42px] font-extrabold text-slate-950 tracking-tight leading-[1.1] text-balance"
                        >
                            {contents.guarantees_title || 'Clinical Quality & Safety Pillars'}
                        </h2>
                        <p className="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed max-w-lg">
                            {contents.guarantees_subtitle || 'Every medicine dispensed follows strict storage, sourcing, and regulatory protocols to ensure patient safety.'}
                        </p>
                    </div>

                    {/* Bento Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                        {guaranteePillars.map((pillar, idx) => {
                            const Icon = pillar.icon;
                            return (
                                <div
                                    key={idx}
                                    className="group rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-xl hover:border-teal-500/20 transition-all duration-300 flex flex-col gap-5"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-700 group-hover:scale-105 transition-transform duration-300 shrink-0">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3
                                            style={{ fontFamily: 'var(--font-display)' }}
                                            className="font-bold text-lg text-slate-950 leading-snug"
                                        >
                                            {pillar.title}
                                        </h3>
                                        <p className="text-sm text-slate-600 leading-relaxed">
                                            {pillar.desc}
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-4 flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wide">
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        <span>Verified</span>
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
