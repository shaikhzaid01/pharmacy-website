import { FileCheck2, ShieldCheck, ThermometerSnowflake, UserCheck } from 'lucide-react';
import { BentoCard, RevealSection, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';

interface GuaranteesSectionProps {
    contents: any;
}

/**
 * "Clinical Quality & Safety Pillars" — four bento cards with fallback copy.
 */
export default function GuaranteesSection({ contents }: GuaranteesSectionProps) {
    const guaranteePillars = [
        {
            icon: ShieldCheck,
            title: contents.guarantee_1_title || '100% Authentic Sourced Stock',
            desc: contents.guarantee_1_desc || 'Procured exclusively from authorized pharmaceutical distributors with verifiable batch records.',
        },
        {
            icon: ThermometerSnowflake,
            title: contents.guarantee_2_title || 'Cold-Chain Monitored Storage',
            desc: contents.guarantee_2_desc || 'Temperature-controlled refrigeration for insulin, vaccines, and heat-sensitive biologics.',
        },
        {
            icon: UserCheck,
            title: contents.guarantee_3_title || 'Registered Pharmacist Supervision',
            desc: contents.guarantee_3_desc || 'Every prescription is reviewed and dispensed under a state-registered pharmacist on duty.',
        },
        {
            icon: FileCheck2,
            title: contents.guarantee_4_title || 'FSDA & Schedule Compliance',
            desc: contents.guarantee_4_desc || 'Strict adherence to Drugs & Cosmetics Rules for Schedule H, H1, and X medications.',
        },
    ];

    return (
        <RevealSection>
            <section id="guarantees" className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
                <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                    <div className="max-w-2xl mb-10">
                        <h2 style={{ fontFamily: 'var(--font-display)' }} className="text-2xl sm:text-3xl font-bold text-slate-950 text-balance">
                            {contents.guarantees_title || 'Clinical Quality & Safety Pillars'}
                        </h2>
                        <p className="text-base text-slate-600 mt-1.5 text-pretty">
                            {contents.guarantees_subtitle || 'Every medicine dispensed follows strict storage, sourcing, and regulatory protocols.'}
                        </p>
                    </div>

                    <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                        {guaranteePillars.map((pillar, idx) => {
                            const Icon = pillar.icon;
                            return (
                                <StaggerItem key={idx}>
                                    <BentoCard className="p-6 h-full flex flex-col gap-4">
                                        <div
                                            style={{ backgroundColor: 'var(--p-primary-soft)', color: 'var(--p-primary)' }}
                                            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                                        >
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <h3 style={{ fontFamily: 'var(--font-display)' }} className="font-bold text-lg text-slate-950 text-pretty">
                                                {pillar.title}
                                            </h3>
                                            <p className="text-sm text-slate-600 leading-relaxed text-pretty">{pillar.desc}</p>
                                        </div>
                                    </BentoCard>
                                </StaggerItem>
                            );
                        })}
                    </StaggerGrid>
                </div>
            </section>
        </RevealSection>
    );
}
