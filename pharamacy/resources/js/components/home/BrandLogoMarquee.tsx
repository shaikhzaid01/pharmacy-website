import { motion } from 'framer-motion';

interface PartnerBrand {
    id: number | string;
    name: string;
    logo_path?: string | null;
    website_url?: string | null;
}

const FALLBACK_BRANDS: PartnerBrand[] = [
    { id: 1, name: 'Cipla', logo_path: null, website_url: null },
    { id: 2, name: 'Sun Pharma', logo_path: null, website_url: null },
    { id: 3, name: "Dr. Reddy's", logo_path: null, website_url: null },
    { id: 4, name: 'Lupin', logo_path: null, website_url: null },
    { id: 5, name: 'Alkem Labs', logo_path: null, website_url: null },
    { id: 6, name: 'Abbott', logo_path: null, website_url: null },
];

/**
 * Clean inline SVG wordmarks for fallback pharma brands (no box/card wrapper).
 */
function FallbackBrandLogo({ name }: { name: string }) {
    const normalized = name.trim().toLowerCase();

    if (normalized === 'cipla') {
        return (
            <svg viewBox="0 0 112 36" className="h-8 sm:h-9 w-auto" role="img" aria-label="Cipla">
                <text
                    x="2"
                    y="27"
                    fill="#005BAA"
                    fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
                    fontSize="28"
                    fontWeight="800"
                    letterSpacing="-0.5"
                >
                    Cipla
                </text>
                <circle cx="94" cy="10" r="3.5" fill="#E31837" />
            </svg>
        );
    }

    if (normalized === 'sun pharma') {
        return (
            <svg viewBox="0 0 162 38" className="h-8 sm:h-9 w-auto" role="img" aria-label="Sun Pharma">
                <g transform="translate(18, 19)">
                    <circle r="8" fill="#F26522" />
                    <path
                        d="M0 -13 L2 -9 L-2 -9 Z M0 13 L2 9 L-2 9 Z M-13 0 L-9 2 L-9 -2 Z M13 0 L9 2 L9 -2 Z M-9 -9 L-5 -7 L-7 -5 Z M9 -9 L5 -7 L7 -5 Z M-9 9 L-5 7 L-7 5 Z M9 9 L5 7 L7 5 Z"
                        fill="#F26522"
                    />
                    <circle r="4" fill="#FFFFFF" opacity="0.25" />
                </g>
                <text
                    x="38"
                    y="17"
                    fill="#1E3A5F"
                    fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
                    fontSize="13"
                    fontWeight="800"
                    letterSpacing="1.6"
                >
                    SUN
                </text>
                <text
                    x="38"
                    y="31"
                    fill="#475569"
                    fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
                    fontSize="12"
                    fontWeight="700"
                    letterSpacing="1.2"
                >
                    PHARMA
                </text>
            </svg>
        );
    }

    if (normalized === "dr. reddy's" || normalized === 'dr reddys') {
        return (
            <svg viewBox="0 0 156 36" className="h-8 sm:h-9 w-auto" role="img" aria-label="Dr. Reddy's">
                <g transform="translate(0, 6)">
                    <path
                        d="M4 12 C4 5 11 2 18 6 C22 8.5 22 15.5 18 18 C11 22 4 19 4 12 Z"
                        fill="#5C2D91"
                    />
                    <circle cx="14" cy="12" r="3.5" fill="#FFFFFF" />
                    <circle cx="14" cy="12" r="1.6" fill="#00A9E0" />
                </g>
                <text
                    x="28"
                    y="24"
                    fill="#5C2D91"
                    fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
                    fontSize="20"
                    fontWeight="800"
                    letterSpacing="-0.3"
                >
                    Dr.Reddy&apos;s
                </text>
            </svg>
        );
    }

    if (normalized === 'lupin') {
        return (
            <svg viewBox="0 0 124 36" className="h-8 sm:h-9 w-auto" role="img" aria-label="Lupin">
                <g transform="translate(4, 7)">
                    <path d="M10 0 L20 11 L10 22 L0 11 Z" fill="#00843D" />
                    <path d="M10 5 L15 11 L10 17 L5 11 Z" fill="#FFFFFF" />
                </g>
                <text
                    x="32"
                    y="25"
                    fill="#00843D"
                    fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
                    fontSize="22"
                    fontWeight="800"
                    letterSpacing="1.2"
                >
                    LUPIN
                </text>
            </svg>
        );
    }

    if (normalized === 'alkem labs' || normalized === 'alkem') {
        return (
            <svg viewBox="0 0 138 36" className="h-8 sm:h-9 w-auto" role="img" aria-label="Alkem Labs">
                <g transform="translate(2, 6)">
                    <path d="M12 1 L23 22 L17.5 22 L12 11 L6.5 22 L1 22 Z" fill="#0A3B75" />
                    <circle cx="12" cy="18.5" r="2.6" fill="#009FE3" />
                </g>
                <text
                    x="32"
                    y="20"
                    fill="#0A3B75"
                    fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
                    fontSize="17"
                    fontWeight="800"
                    letterSpacing="1.2"
                >
                    ALKEM
                </text>
                <text
                    x="33"
                    y="30"
                    fill="#009FE3"
                    fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
                    fontSize="8.5"
                    fontWeight="700"
                    letterSpacing="2.2"
                >
                    LABS
                </text>
            </svg>
        );
    }

    if (normalized === 'abbott') {
        return (
            <svg viewBox="0 0 136 36" className="h-8 sm:h-9 w-auto" role="img" aria-label="Abbott">
                <g transform="translate(2, 6)">
                    <path
                        d="M4 6 H24 V20 H14 V14 H20 V10 H8 V16 H14 V20 H4 Z"
                        fill="none"
                        stroke="#0096D6"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                    />
                </g>
                <text
                    x="34"
                    y="24"
                    fill="#0F3D5E"
                    fontFamily="'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif"
                    fontSize="21"
                    fontWeight="800"
                    letterSpacing="-0.2"
                >
                    Abbott
                </text>
            </svg>
        );
    }

    return (
        <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-600 whitespace-nowrap">
            {name}
        </span>
    );
}

/**
 * Seamless infinite partner/brand logo marquee (no boxes/borders).
 * Uses two identical flex tracks side-by-side with equal gap & trailing padding
 * so the -50% loop reset is completely invisible on desktop and mobile.
 */
export default function BrandLogoMarquee({ partnerBrands = [] }: { partnerBrands?: PartnerBrand[] }) {
    const brands = partnerBrands.length > 0 ? partnerBrands : FALLBACK_BRANDS;

    // Ensure a single track always spans wider than large desktop viewports
    const repeatPerTrack = Math.max(2, Math.ceil(12 / brands.length));
    const singleTrackBrands: PartnerBrand[] = [];
    for (let i = 0; i < repeatPerTrack; i++) {
        singleTrackBrands.push(...brands);
    }

    const renderLogo = (brand: PartnerBrand) => {
        if (brand.logo_path) {
            return (
                <img
                    src={`/storage/${brand.logo_path}`}
                    alt={brand.name}
                    className="h-7 sm:h-10 w-auto max-w-[130px] sm:max-w-[160px] object-contain opacity-65 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300 select-none"
                    loading="lazy"
                    draggable={false}
                />
            );
        }

        return (
            <div className="opacity-65 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300 select-none flex items-center">
                <FallbackBrandLogo name={brand.name} />
            </div>
        );
    };

    const renderItem = (brand: PartnerBrand, key: string) => {
        const content = renderLogo(brand);

        if (brand.website_url) {
            return (
                <a
                    key={key}
                    href={brand.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 inline-flex items-center justify-center p-1"
                    aria-label={brand.name}
                >
                    {content}
                </a>
            );
        }

        return (
            <div key={key} className="flex-shrink-0 inline-flex items-center justify-center p-1">
                {content}
            </div>
        );
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            className="pt-6 pb-2"
        >
            <div
                className="marquee-wrapper relative overflow-hidden w-full"
                style={{
                    maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
                    WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
                }}
            >
                <div className="marquee-content flex w-max items-center">
                    {/* Track A */}
                    <div className="flex shrink-0 items-center gap-14 sm:gap-20 pr-14 sm:pr-20">
                        {singleTrackBrands.map((brand, idx) =>
                            renderItem(brand, `a-${brand.id}-${idx}`)
                        )}
                    </div>

                    {/* Track B (exact clone for seamless -50% infinite loop) */}
                    <div className="flex shrink-0 items-center gap-14 sm:gap-20 pr-14 sm:pr-20" aria-hidden="true">
                        {singleTrackBrands.map((brand, idx) =>
                            renderItem(brand, `b-${brand.id}-${idx}`)
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
