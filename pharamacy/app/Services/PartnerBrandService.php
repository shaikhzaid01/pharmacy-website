<?php

namespace App\Services;

use App\Exceptions\ServiceException;
use App\Models\PartnerBrand;
use App\Repositories\PartnerBrandRepository;
use App\Repositories\SiteContentRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PartnerBrandService
{
    private const WHO_WE_ARE_KEYS = [
        'who_we_are_eyebrow',
        'who_we_are_title',
        'who_we_are_lead',
        'who_we_are_body',
        'who_we_are_cta_text',
        'who_we_are_cta_href',
        'who_we_are_check_1',
        'who_we_are_check_2',
        'who_we_are_check_3',
        'who_we_are_check_4',
    ];

    public function __construct(
        protected PartnerBrandRepository $repository,
        protected SiteContentRepository $contents,
        protected PharmacyService $pharmacyService,
    ) {}

    /**
     * @return array{brands: Collection<int, PartnerBrand>, contents: array<string, string>}
     */
    public function getAdminIndexData(): array
    {
        return [
            'brands' => $this->repository->ordered(),
            'contents' => $this->contents->map(),
        ];
    }

    /**
     * @return Collection<int, PartnerBrand>
     */
    public function activeOrdered(): Collection
    {
        return $this->repository->activeOrdered();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?UploadedFile $logo = null): PartnerBrand
    {
        $logoPath = null;

        if ($logo !== null) {
            $storedPath = $logo->store('brands', 'public');

            if ($storedPath === false) {
                throw new ServiceException('Failed to store partner brand logo.');
            }

            $logoPath = $storedPath;
        }

        try {
            $brand = $this->repository->create([
                'name' => $data['name'],
                'website_url' => $data['website_url'] ?? null,
                'sort_order' => $data['sort_order'] ?? 0,
                'is_active' => $data['is_active'] ?? true,
                'logo_path' => $logoPath,
            ]);
        } catch (\Throwable $e) {
            if ($logoPath !== null) {
                Storage::disk('public')->delete($logoPath);
            }

            report($e);
            throw new ServiceException('Failed to create partner brand.', 500, $e);
        }

        $this->pharmacyService->invalidatePublicCache();

        return $brand;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(PartnerBrand $brand, array $data, ?UploadedFile $logo = null): PartnerBrand
    {
        $oldLogoPath = $brand->logo_path;
        $storedPath = null;
        $attributes = [
            'name' => (string) $data['name'],
            'website_url' => isset($data['website_url']) ? (string) $data['website_url'] : null,
            'sort_order' => (int) ($data['sort_order'] ?? $brand->sort_order),
            'is_active' => (bool) ($data['is_active'] ?? $brand->is_active),
        ];

        if ($logo !== null) {
            $storedPath = $logo->store('brands', 'public');

            if ($storedPath === false) {
                throw new ServiceException('Failed to store partner brand logo.');
            }

            $attributes['logo_path'] = $storedPath;
        }

        try {
            $brand = $this->repository->updateModel($brand, $attributes);
        } catch (\Throwable $e) {
            if ($storedPath !== null) {
                Storage::disk('public')->delete($storedPath);
            }

            report($e);
            throw new ServiceException('Failed to update partner brand.', 500, $e);
        }

        if ($storedPath !== null && $oldLogoPath) {
            Storage::disk('public')->delete($oldLogoPath);
        }

        $this->pharmacyService->invalidatePublicCache();

        return $brand;
    }

    public function delete(PartnerBrand $brand): void
    {
        $logoPath = $brand->logo_path;

        try {
            $this->repository->deleteModel($brand);
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to delete partner brand.', 500, $e);
        }

        if ($logoPath) {
            Storage::disk('public')->delete($logoPath);
        }

        $this->pharmacyService->invalidatePublicCache();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateWhoWeAre(array $data, ?UploadedFile $image = null): void
    {
        $existingImage = $image !== null ? $this->contents->findByKey('who_we_are_image_path') : null;
        $oldImagePath = $existingImage?->value;
        $newImagePath = null;

        if ($image !== null) {
            $storedPath = $image->store('who-we-are', 'public');

            if ($storedPath === false) {
                throw new ServiceException('Failed to upload Who We Are image.');
            }

            $newImagePath = $storedPath;
        }

        try {
            DB::transaction(function () use ($data, $newImagePath): void {
                foreach (self::WHO_WE_ARE_KEYS as $key) {
                    if (array_key_exists($key, $data)) {
                        $this->contents->upsertByKey($key, [
                            'group' => 'who_we_are',
                            'label' => ucwords(str_replace('_', ' ', $key)),
                            'value' => $data[$key] ?? '',
                        ]);
                    }
                }

                if ($newImagePath !== null) {
                    $this->contents->upsertByKey('who_we_are_image_path', [
                        'group' => 'who_we_are',
                        'label' => 'Who We Are Image',
                        'value' => $newImagePath,
                    ]);
                }
            });
        } catch (\Throwable $e) {
            if ($newImagePath !== null) {
                Storage::disk('public')->delete($newImagePath);
            }

            report($e);
            throw new ServiceException('Failed to update Who We Are section.', 500, $e);
        }

        if ($newImagePath !== null && $oldImagePath) {
            Storage::disk('public')->delete($oldImagePath);
        }

        $this->pharmacyService->invalidatePublicCache();
    }
}
