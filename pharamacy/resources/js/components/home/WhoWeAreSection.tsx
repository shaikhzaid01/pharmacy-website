import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import BrandLogoMarquee from '@/components/home/BrandLogoMarquee';

const CHECK_ITEMS_FALLBACK = [
    'who_we_are_check_1',
    'who_we_are_check_2',
    'who_we_are_check_3',
    'who_we_are_check_4',
];

interface WhoWeAreSectionProps {
    contents: any;
    settings?: any;
    partnerBrands?: any[];
}

/**
 * "Who We Are" editorial section: rounded pharmacy image with a floating
 * teal checklist card, plus the auto-scrolling brand-logo marquee below.
 */
export default function WhoWeAreSection({ contents, settings, partnerBrands = [] }: WhoWeAreSectionProps) {
    const checkItems = CHECK_ITEMS_FALLBACK.map((k, i) =>
        contents[k] || ['Genuine Medicines', 'Registered Pharmacists', '2°C–8°C Cold-Chain', 'Pharmacy Support'][i]
    );

    return (
        <section className="bg-white py-10 sm:py-12 overflow-hidden">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
                    {/* Left: Rounded Pharmacy Image + Overlapping Floating Teal Checklist Card */}
                    <motion.div
                        initial={{ opacity: 0, x: -24 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-6 relative pb-8 sm:pb-10"
                    >
                        <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200/80 bg-slate-100 aspect-[4/3]">
                            <img
                                src={
                                    contents.who_we_are_image_path
                                        ? `/storage/${contents.who_we_are_image_path}`
                                        : settings?.hero_banner_path
                                          ? `/storage/${settings.hero_banner_path}`
                                          : '/images/pharmacy-placeholder.jpg'
                                }
                                alt={contents.who_we_are_title || 'Our Pharmacy'}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        {/* Floating Teal Checklist Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                            style={{ backgroundColor: 'var(--p-primary)' }}
                            className="relative sm:absolute sm:bottom-0 sm:left-6 mt-4 sm:mt-0 rounded-2xl p-5 sm:p-6 text-white shadow-xl border border-white/15 w-full sm:w-64"
                        >
                            <ul className="space-y-3 text-sm font-medium">
                                {checkItems.map((item) => (
                                    <li key={item} className="flex items-center gap-2.5">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    </motion.div>

                    {/* Right: Editorial Copy */}
                    <motion.div
                        initial={{ opacity: 0, x: 24 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-6 space-y-5"
                    >
                        <p
                            className="text-xs uppercase tracking-[0.18em] font-bold"
                            style={{ color: 'var(--p-primary)' }}
                        >
                            {contents.who_we_are_eyebrow || 'WHO WE ARE'}
                        </p>
                        <h2
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight leading-[1.15] text-balance"
                        >
                            {contents.who_we_are_title || 'We Are The Most Trusted Pharmacy In This Town'}
                        </h2>
                        <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-medium">
                            {contents.who_we_are_lead ||
                                'Licensed retail pharmacy committed to authentic medicines, transparent regulatory records, and qualified pharmacist supervision.'}
                        </p>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                            {contents.who_we_are_body ||
                                'Every prescription and over-the-counter formulation is sourced directly from authorized pharmaceutical distributors, stored under temperature-monitored conditions, and dispensed with complete batch traceability.'}
                        </p>
                        <div className="pt-2">
                            <Link
                                href={contents.who_we_are_cta_href || '/license-details'}
                                style={{ backgroundColor: 'var(--p-primary)' }}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-sm shadow-sm hover:opacity-95 transition"
                            >
                                <span>{contents.who_we_are_cta_text || 'More About Us'}</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </motion.div>
                </div>

                <BrandLogoMarquee partnerBrands={partnerBrands} />
            </div>
        </section>
    );
}
