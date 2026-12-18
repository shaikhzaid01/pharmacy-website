import { motion } from 'framer-motion';

const FALLBACK_BRANDS = [
    { id: 1, name: 'Cipla', logo_path: null, website_url: null },
    { id: 2, name: 'Sun Pharma', logo_path: null, website_url: null },
    { id: 3, name: "Dr. Reddy's", logo_path: null, website_url: null },
    { id: 4, name: 'Lupin', logo_path: null, website_url: null },
    { id: 5, name: 'Alkem Labs', logo_path: null, website_url: null },
];

/**
 * Auto-scrolling partner/brand logo marquee.
 * - Desktop: seamless CSS marquee (content duplicated for a loop, -50% translate).
 * - Mobile: horizontal scroll with snap (single copy).
 *
 * Logos render inside a fixed 3:1 container with `object-contain`, so
 * uploaded images keep a uniform ratio regardless of their native size.
 */
export default function BrandLogoMarquee({ partnerBrands = [] }: { partnerBrands?: any[] }) {
    const brands = partnerBrands.length > 0 ? partnerBrands : FALLBACK_BRANDS;

    const logoContent = (brand: any) => {
        if (brand.logo_path) {
            return (
                <div className="relative w-[180px] h-[60px] flex items-center justify-center bg-slate-50/90 border border-slate-200/70 rounded-xl flex-shrink-0">
                    <img
                        src={`/storage/${brand.logo_path}`}
                        alt={brand.name}
                        className="max-w-full max-h-full object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                        loading="lazy"
                    />
                </div>
            );
        }
        return (
            <div className="w-[180px] h-[60px] flex items-center justify-center bg-slate-50/90 border border-slate-200/70 rounded-xl flex-shrink-0">
                <span className="text-sm sm:text-base font-bold tracking-tight text-slate-400 hover:text-teal-700 transition-colors whitespace-nowrap px-3">
                    {brand.name}
                </span>
            </div>
        );
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mt-8 pt-6"
        >
            {/* Desktop: seamless auto-scrolling marquee */}
            <div className="hidden sm:block overflow-hidden mask-[linear-gradient(to_right,transparent,black_20%,black_80%,transparent)] mask-x">
                <div className="marquee-content flex w-max whitespace-nowrap will-change-transform">
                    {/* Duplicate set for seamless loop - each brand appears twice */}
                    {[...brands, ...brands].map((brand: any, idx: number) =>
                        brand.website_url ? (
                            <a
                                key={`${brand.id}-${idx}`}
                                href={brand.website_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-shrink-0 mr-1 sm:mr-2"
                                aria-label={brand.name}
                            >
                                {logoContent(brand)}
                            </a>
                        ) : (
                            <span key={`${brand.id}-${idx}`} className="flex-shrink-0 mr-1 sm:mr-2">
                                {logoContent(brand)}
                            </span>
                        )
                    )}
                </div>
            </div>

            {/* Mobile fallback: horizontal scroll with snap */}
            <div className="sm:hidden mt-4 flex flex-nowrap overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 gap-1.5">
                {brands.map((brand: any) =>
                    brand.website_url ? (
                        <a
                            key={brand.id}
                            href={brand.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 snap-center"
                            aria-label={brand.name}
                        >
                            {logoContent(brand)}
                        </a>
                    ) : (
                        <div key={brand.id} className="flex-shrink-0 snap-center">
                            {logoContent(brand)}
                        </div>
                    )
                )}
            </div>
        </motion.div>
    );
}
