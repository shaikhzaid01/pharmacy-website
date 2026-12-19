import { router } from '@inertiajs/react';
import { FormEvent, lazy, Suspense, useState } from 'react';
import HeroSection from '@/components/home/HeroSection';
import { SectionSkeleton } from '@/components/skeletons/PageSkeletons';
import PublicLayout from '@/layouts/PublicLayout';

// Below-the-fold sections lazy-load as separate chunks so Hero renders immediately
const WhoWeAreSection = lazy(() => import('@/components/home/WhoWeAreSection'));
const LicenseSection = lazy(() => import('@/components/home/LicenseSection'));
const GuaranteesSection = lazy(() => import('@/components/home/GuaranteesSection'));
const HowItWorksSection = lazy(() => import('@/components/home/HowItWorksSection'));
const PharmacistsSection = lazy(() => import('@/components/home/PharmacistsSection'));
const StockSection = lazy(() => import('@/components/home/StockSection'));
const FaqSection = lazy(() => import('@/components/home/FaqSection'));
const ContactSection = lazy(() => import('@/components/home/ContactSection'));

/**
 * Public Home — progressive orchestrator.
 * HeroSection renders eagerly for optimal LCP; below-the-fold sections
 * code-split with React.lazy + Suspense + theme-aware shimmer skeletons.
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
            {/* Hero + care cards + category strip (eagerly loaded for best LCP) */}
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
            <Suspense fallback={<SectionSkeleton />}>
                <WhoWeAreSection
                    contents={contents}
                    settings={settings}
                    primaryLicense={primaryLicense}
                    partnerBrands={partnerBrands}
                />
            </Suspense>

            {/* Primary license dossier + verification QR */}
            {isEnabled('home_license') && primaryLicense && (
                <Suspense fallback={<SectionSkeleton />}>
                    <LicenseSection
                        contents={contents}
                        primaryLicense={primaryLicense}
                        licenses={licenses}
                        settings={settings}
                        totalLicensesCount={totalLicensesCount}
                        qrSvg={qrSvg}
                    />
                </Suspense>
            )}

            {/* Clinical quality & safety pillars */}
            {isEnabled('home_guarantees') && (
                <Suspense fallback={<SectionSkeleton />}>
                    <GuaranteesSection
                        contents={contents}
                        settings={settings}
                        pharmacists={pharmacists}
                    />
                </Suspense>
            )}

            {/* How counter verification & pickup works */}
            {isEnabled('home_how_it_works') && (
                <Suspense fallback={null}>
                    <HowItWorksSection contents={contents} />
                </Suspense>
            )}

            {/* Registered pharmacists */}
            {isEnabled('home_pharmacists') && (
                <Suspense fallback={<SectionSkeleton />}>
                    <PharmacistsSection contents={contents} pharmacists={pharmacists} />
                </Suspense>
            )}

            {/* Live stock highlights */}
            {isEnabled('home_stock') && featuredMedicines.length > 0 && (
                <Suspense fallback={<SectionSkeleton />}>
                    <StockSection
                        contents={contents}
                        featuredMedicines={featuredMedicines}
                        totalMedicinesCount={totalMedicinesCount}
                        primaryLicense={primaryLicense}
                    />
                </Suspense>
            )}

            {/* FAQ */}
            {isEnabled('home_faq') && (
                <Suspense fallback={<SectionSkeleton />}>
                    <FaqSection contents={contents} />
                </Suspense>
            )}

            {/* Contact & store inquiry callout */}
            {isEnabled('home_contact') && (
                <Suspense fallback={<SectionSkeleton />}>
                    <ContactSection contents={contents} settings={settings} primaryLicense={primaryLicense} />
                </Suspense>
            )}
        </PublicLayout>
    );
}
