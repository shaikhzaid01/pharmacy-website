import { BentoCard, RevealSection } from '@/components/MotionPrimitives';

interface HowItWorksSectionProps {
    contents: any;
}

/**
 * "How Counter Verification & Pickup Works" — three numbered steps.
 */
export default function HowItWorksSection({ contents }: HowItWorksSectionProps) {
    const verificationSteps = [
        {
            step: '01',
            title: contents.step_1_title || 'Check Live Availability',
            desc: contents.step_1_desc || 'Search our real-time inventory catalog by brand or generic molecule before visiting.',
        },
        {
            step: '02',
            title: contents.step_2_title || 'Pharmacist Verification',
            desc: contents.step_2_desc || 'Present a valid prescription at the counter for Schedule H/H1/X clinical review.',
        },
        {
            step: '03',
            title: contents.step_3_title || 'Dispense with GST Invoice',
            desc: contents.step_3_desc || 'Collect batch-verified medicines with dosage counseling and itemized tax invoice.',
        },
    ];

    return (
        <RevealSection>
            <section id="how-it-works" className="border-t border-slate-200/80 py-16 sm:py-20">
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                    <div className="max-w-2xl mb-10">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                            {contents.steps_title || 'How Counter Verification & Pickup Works'}
                        </h2>
                        <p className="text-base text-slate-600 mt-1.5 text-pretty">
                            {contents.steps_subtitle || 'A transparent three-step process for safe, compliant dispensing.'}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                        {verificationSteps.map((s) => (
                            <BentoCard key={s.step} hover={false} className="p-6 sm:p-7 space-y-3 relative">
                                <span
                                    style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                    className="inline-flex items-center justify-center font-mono text-sm font-bold px-3 py-1 rounded-xl border border-current/15"
                                >
                                    {s.step}
                                </span>
                                <h3 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-xl text-slate-950">
                                    {s.title}
                                </h3>
                                <p className="text-[15px] text-slate-600 leading-relaxed">{s.desc}</p>
                            </BentoCard>
                        ))}
                    </div>
                </div>
            </section>
        </RevealSection>
    );
}
