<?php

namespace App\Services;

use App\Exceptions\BusinessRuleViolationException;
use App\Exceptions\ServiceException;
use App\Models\License;
use App\Models\PharmacySetting;
use App\Models\SiteContent;
use App\Repositories\LicenseRepository;
use App\Repositories\MedicineRepository;
use App\Repositories\PharmacistRepository;
use App\Repositories\PharmacySettingRepository;
use App\Repositories\SiteContentRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PharmacyService
{
    public const DEFAULT_SECTION_TOGGLES = [
        'hero_search' => true,
        'trust_dock' => true,
        'home_license' => true,
        'home_pharmacists' => true,
        'home_stock' => true,
        'home_guarantees' => true,
        'home_how_it_works' => true,
        'home_faq' => true,
        'home_contact' => true,
        'contact_form' => true,
        'medicines_inquiry' => true,
        'footer_grievance' => true,
    ];

    public function __construct(
        protected PharmacySettingRepository $settings,
        protected SiteContentRepository $contents,
        protected LicenseRepository $licenses,
        protected PharmacistRepository $pharmacists,
        protected MedicineRepository $medicines,
    ) {}

    public function getSettings(): ?PharmacySetting
    {
        return $this->settings->current();
    }

    public function getSettingsOrFail(): PharmacySetting
    {
        return $this->settings->currentOrFail();
    }

    /**
     * @return array{pharmacyTheme: PharmacySetting|null, pharmacy_settings: PharmacySetting|null}
     */
    public function getLoginThemeData(): array
    {
        return [
            'pharmacyTheme' => $this->settings->getTheme(),
            'pharmacy_settings' => $this->settings->getPublicSummary(),
        ];
    }

    /**
     * @return array{
     *     settings: PharmacySetting|null,
     *     primaryLicense: License|null,
     *     activePharmacistsCount: int,
     *     totalMedicinesCount: int,
     *     expiringLicenses: Collection<int, License>,
     *     stockDaysOld: int|null
     * }
     */
    public function getDashboardSummary(): array
    {
        $settings = $this->settings->current();

        return [
            'settings' => $settings,
            'primaryLicense' => $this->licenses->primaryActive(),
            'activePharmacistsCount' => $this->pharmacists->countAppointed(),
            'totalMedicinesCount' => $this->medicines->count(),
            'expiringLicenses' => $this->licenses->expiringSoon(30),
            'stockDaysOld' => $settings?->stock_last_updated_at
                ? (int) $settings->stock_last_updated_at->diffInDays(now())
                : null,
        ];
    }

    public function togglePublish(): PharmacySetting
    {
        $settings = $this->settings->currentOrFail();

        if (! $settings->is_published) {
            $errors = [];

            if (empty($settings->pharmacy_name) || empty($settings->address_line_1) || empty($settings->phone)) {
                $errors[] = 'Complete Pharmacy Profile & Premises first.';
            }

            if ($this->licenses->countActive() < 1) {
                $errors[] = 'At least 1 active license is required to publish.';
            }

            if ($this->pharmacists->countAppointed() < 1) {
                $errors[] = 'At least 1 currently appointed pharmacist is required to publish.';
            }

            if ($errors !== []) {
                throw new BusinessRuleViolationException(implode(' ', $errors));
            }
        }

        try {
            $settings->update([
                'is_published' => ! $settings->is_published,
                'info_last_updated_at' => now(),
            ]);
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to update publish status.', 500, $e);
        }

        $this->invalidatePublicCache();

        return $settings;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateProfile(
        array $data,
        ?UploadedFile $logo = null,
        ?UploadedFile $favicon = null,
        bool $removeLogo = false,
        bool $removeFavicon = false,
        ?UploadedFile $ogImage = null,
        bool $removeOgImage = false,
    ): PharmacySetting {
        $settings = $this->settings->currentOrFail();
        $oldFilesToDelete = [];
        $newFilesToCleanup = [];

        if ($removeLogo && $settings->logo_path) {
            $oldFilesToDelete[] = $settings->logo_path;
            $data['logo_path'] = null;
        }

        if ($logo !== null) {
            if ($settings->logo_path) {
                $oldFilesToDelete[] = $settings->logo_path;
            }

            $storedLogo = $logo->store('branding', 'public');

            if ($storedLogo === false) {
                throw new ServiceException('Failed to upload logo.');
            }

            $newFilesToCleanup[] = $storedLogo;
            $data['logo_path'] = $storedLogo;
        }

        if ($removeFavicon && $settings->favicon_path) {
            $oldFilesToDelete[] = $settings->favicon_path;
            $data['favicon_path'] = null;
        }

        if ($favicon !== null) {
            if ($settings->favicon_path) {
                $oldFilesToDelete[] = $settings->favicon_path;
            }

            $storedFavicon = $favicon->store('branding', 'public');

            if ($storedFavicon === false) {
                if ($newFilesToCleanup !== []) {
                    Storage::disk('public')->delete($newFilesToCleanup);
                }

                throw new ServiceException('Failed to upload favicon.');
            }

            $newFilesToCleanup[] = $storedFavicon;
            $data['favicon_path'] = $storedFavicon;
        }

        if ($removeOgImage && $settings->seo_og_image_path) {
            $oldFilesToDelete[] = $settings->seo_og_image_path;
            $data['seo_og_image_path'] = null;
        }

        if ($ogImage !== null) {
            if ($settings->seo_og_image_path) {
                $oldFilesToDelete[] = $settings->seo_og_image_path;
            }

            $storedOgImage = $ogImage->store('branding', 'public');

            if ($storedOgImage === false) {
                if ($newFilesToCleanup !== []) {
                    Storage::disk('public')->delete($newFilesToCleanup);
                }

                throw new ServiceException('Failed to upload SEO share image.');
            }

            $newFilesToCleanup[] = $storedOgImage;
            $data['seo_og_image_path'] = $storedOgImage;
        }

        unset($data['logo'], $data['favicon'], $data['og_image'], $data['remove_logo'], $data['remove_favicon'], $data['remove_og_image']);
        $data['info_last_updated_at'] = now();

        try {
            $settings->update($data);
        } catch (\Throwable $e) {
            if ($newFilesToCleanup !== []) {
                Storage::disk('public')->delete($newFilesToCleanup);
            }

            report($e);
            throw new ServiceException('Failed to update pharmacy profile.', 500, $e);
        }

        if ($oldFilesToDelete !== []) {
            Storage::disk('public')->delete(array_values(array_unique($oldFilesToDelete)));
        }

        $this->invalidatePublicCache();

        return $settings;
    }

    /**
     * @return array{settings: PharmacySetting, contents: Collection<int, SiteContent>}
     */
    public function getAppearanceData(): array
    {
        $settings = $this->settings->currentOrFail();
        $settings->section_toggles = array_merge(
            self::DEFAULT_SECTION_TOGGLES,
            $settings->section_toggles ?? [],
        );

        return [
            'settings' => $settings,
            'contents' => $this->contents->ordered(),
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateTheme(array $data): PharmacySetting
    {
        $settings = $this->settings->currentOrFail();

        try {
            $settings->update($data + ['info_last_updated_at' => now()]);
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to update theme.', 500, $e);
        }

        $this->invalidatePublicCache();

        return $settings;
    }

    /**
     * @param  array<int, array{key: string, value: string|null}>  $items
     */
    public function updateContents(array $items): void
    {
        try {
            DB::transaction(function () use ($items): void {
                foreach ($items as $item) {
                    $this->contents->updateValueByKey($item['key'], (string) ($item['value'] ?? ''));
                }

                $this->settings->touchInfoUpdated();
            });
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to update website text.', 500, $e);
        }

        $this->invalidatePublicCache();
    }

    /**
     * @param  array<string, mixed>  $rawToggles
     */
    public function updateToggles(array $rawToggles): PharmacySetting
    {
        $toggles = array_merge(
            self::DEFAULT_SECTION_TOGGLES,
            array_map('boolval', $rawToggles),
        );

        $settings = $this->settings->currentOrFail();

        try {
            $settings->update([
                'section_toggles' => $toggles,
                'info_last_updated_at' => now(),
            ]);
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to update section toggles.', 500, $e);
        }

        $this->invalidatePublicCache();

        return $settings;
    }

    public function updateHeroBanner(?UploadedFile $banner = null, bool $removeBanner = false): PharmacySetting
    {
        $settings = $this->settings->currentOrFail();
        $oldBannerPath = $settings->hero_banner_path;
        $oldBannerToDelete = null;
        $storedBanner = null;

        if ($removeBanner && $oldBannerPath) {
            $oldBannerToDelete = $oldBannerPath;
            $settings->hero_banner_path = null;
        }

        if ($banner !== null) {
            if ($oldBannerPath) {
                $oldBannerToDelete = $oldBannerPath;
            }

            $storedBanner = $banner->store('branding', 'public');

            if ($storedBanner === false) {
                throw new ServiceException('Failed to upload hero banner.');
            }

            $settings->hero_banner_path = $storedBanner;
        }

        $settings->info_last_updated_at = now();

        try {
            $settings->save();
        } catch (\Throwable $e) {
            if ($storedBanner !== null) {
                Storage::disk('public')->delete($storedBanner);
            }

            report($e);
            throw new ServiceException('Failed to update hero banner.', 500, $e);
        }

        if ($oldBannerToDelete !== null) {
            Storage::disk('public')->delete($oldBannerToDelete);
        }

        $this->invalidatePublicCache();

        return $settings;
    }

    /**
     * @return array{
     *     settings: array<string, mixed>|null,
     *     contents: array<string, string>,
     *     primaryLicense: array<string, mixed>|null
     * }
     */
    public function getPublicSharedProps(): array
    {
        /** @var array{settings: array<string, mixed>|null, contents: array<string, string>, primaryLicense: array<string, mixed>|null} $props */
        $props = Cache::remember('public_shared_props', now()->addMinutes(5), function (): array {
            $settings = $this->settings->current();

            if ($settings !== null) {
                $settings->section_toggles = array_merge(
                    self::DEFAULT_SECTION_TOGGLES,
                    $settings->section_toggles ?? [],
                );
            }

            $primaryLicense = $this->licenses->primaryActive();

            return [
                'settings' => $settings?->toArray(),
                'contents' => $this->contents->map(),
                'primaryLicense' => $primaryLicense?->toArray(),
            ];
        });

        return $props;
    }

    public function invalidatePublicCache(): void
    {
        Cache::forget('public_shared_props');
    }
}
