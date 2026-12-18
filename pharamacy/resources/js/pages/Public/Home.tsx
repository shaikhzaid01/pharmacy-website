import { router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import ContactSection from '@/components/home/ContactSection';
import FaqSection from '@/components/home/FaqSection';
import GuaranteesSection from '@/components/home/GuaranteesSection';
import HeroSection from '@/components/home/HeroSection';
import HowItWorksSection from '@/components/home/HowItWorksSection';
import LicenseSection from '@/components/home/LicenseSection';
import PharmacistsSection from '@/components/home/PharmacistsSection';
import StockSection from '@/components/home/StockSection';
import WhoWeAreSection from '@/components/home/WhoWeAreSection';
import PublicLayout from '@/layouts/PublicLayout';

/**
 * Public Home — thin orchestrator.
 *
 * Every visual section lives in its own component under `@/components/home/`
 * so this file stays a readable table of contents. Shared badge/date
 * helpers are consolidated in `@/components/pharmacy-badges`.
 *
 * Section visibility is driven by `settings.section_toggles` (admin-managed).
 */
export default function PublicHome({
    settings,
    contents = {},
    primaryLicense,
    licenses = [],
    totalLicensesCount = 0,
    pharmacists = [],
    featuredMedicines = [],
    totalMedicinesCount = 0,
    partnerBrands = [],
    qrSvg,
}: any) {
    const [heroSearch, setHeroSearch] = useState('');

    const isEnabled = (key: string) => settings?.section_toggles?.[key] !== false;

    const handleHeroSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get('/medicines', { q: heroSearch });
    };

    return (
        <PublicLayout settings={settings} contents={contents} primaryLicense={primaryLicense}>
            {/* Hero + care cards + category strip */}
            <HeroSection
                settings={settings}
                contents={contents}
                primaryLicense={primaryLicense}
                totalMedicinesCount={totalMedicinesCount}
                pharmacists={pharmacists}
                heroSearch={heroSearch}
                setHeroSearch={setHeroSearch}
                handleHeroSearch={handleHeroSearch}
                isEnabled={isEnabled}
            />

            {/* Who we are + floating checklist + brand logo marquee */}
            <WhoWeAreSection
                contents={contents}
                settings={settings}
                primaryLicense={primaryLicense}
                partnerBrands={partnerBrands}
            />

            {/* Primary license dossier + verification QR */}
            {isEnabled('home_license') && primaryLicense && (
                <LicenseSection
                    contents={contents}
                    primaryLicense={primaryLicense}
                    licenses={licenses}
                    settings={settings}
                    totalLicensesCount={totalLicensesCount}
                    qrSvg={qrSvg}
                />
            )}

            {/* Clinical quality & safety pillars */}
            {isEnabled('home_guarantees') && (
                <GuaranteesSection
                    contents={contents}
                    settings={settings}
                    pharmacists={pharmacists}
                />
            )}

            {/* How counter verification & pickup works */}
            {isEnabled('home_how_it_works') && <HowItWorksSection contents={contents} />}

            {/* Registered pharmacists */}
            {isEnabled('home_pharmacists') && <PharmacistsSection contents={contents} pharmacists={pharmacists} />}

            {/* Live stock highlights */}
            {isEnabled('home_stock') && featuredMedicines.length > 0 && (
                <StockSection
                    contents={contents}
                    featuredMedicines={featuredMedicines}
                    totalMedicinesCount={totalMedicinesCount}
                    primaryLicense={primaryLicense}
                />
            )}

            {/* Patient & regulatory FAQ accordion */}
            {isEnabled('home_faq') && <FaqSection contents={contents} settings={settings} />}

            {/* Contact & premises */}
            {isEnabled('home_contact') && (
                <ContactSection
                    contents={contents}
                    settings={settings}
                    primaryLicense={primaryLicense}
                />
            )}
        </PublicLayout>
    );
}
