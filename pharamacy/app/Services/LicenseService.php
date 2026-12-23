<?php

namespace App\Services;

use App\Exceptions\BusinessRuleViolationException;
use App\Exceptions\ServiceException;
use App\Models\License;
use App\Repositories\LicenseRepository;
use App\Repositories\PharmacySettingRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class LicenseService
{
    public function __construct(
        protected LicenseRepository $repository,
        protected PharmacySettingRepository $settings,
    ) {}

    /**
     * @return Collection<int, License>
     */
    public function allOrdered(): Collection
    {
        return $this->repository->ordered();
    }

    /**
     * @return Collection<int, License>
     */
    public function activeOrdered(): Collection
    {
        return $this->repository->activeOrdered();
    }

    public function primaryActive(): ?License
    {
        return $this->repository->primaryActive();
    }

    /**
     * @return Collection<int, License>
     */
    public function expiringSoon(int $days = 30): Collection
    {
        return $this->repository->expiringSoon($days);
    }

    public function countActive(): int
    {
        return $this->repository->countActive();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?UploadedFile $certificate = null): License
    {
        $storedPath = null;
        if ($certificate !== null) {
            $storedPath = $certificate->store('licenses', 'public');
            if ($storedPath === false) {
                throw new ServiceException('Failed to upload certificate.');
            }
            $data['certificate_path'] = $storedPath;
        }
        unset($data['certificate'], $data['remove_certificate']);

        try {
            return DB::transaction(function () use ($data): License {
                if (! empty($data['is_primary'])) {
                    $this->repository->clearPrimary();
                }

                $license = $this->repository->create($data + ['is_active' => true]);
                $this->settings->touchInfoUpdated();

                return $license;
            });
        } catch (\Throwable $e) {
            if ($storedPath) {
                Storage::disk('public')->delete($storedPath);
            }
            report($e);
            throw new ServiceException('Failed to create license.', 500, $e);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(
        License $license,
        array $data,
        ?UploadedFile $certificate = null,
        bool $removeCertificate = false,
    ): License {
        $oldPath = $license->certificate_path;
        $newPath = null;
        $shouldDeleteOld = false;

        if ($removeCertificate && $oldPath) {
            $data['certificate_path'] = null;
            $shouldDeleteOld = true;
        }

        if ($certificate !== null) {
            $newPath = $certificate->store('licenses', 'public');
            if ($newPath === false) {
                throw new ServiceException('Failed to upload certificate.');
            }
            $data['certificate_path'] = $newPath;
            if ($oldPath) {
                $shouldDeleteOld = true;
            }
        }

        unset($data['certificate'], $data['remove_certificate']);

        try {
            $updated = DB::transaction(function () use ($license, $data): License {
                if (! empty($data['is_primary'])) {
                    $this->repository->clearPrimary($license->id);
                }

                $updated = $this->repository->updateModel($license, $data);
                $this->settings->touchInfoUpdated();

                return $updated;
            });
        } catch (\Throwable $e) {
            if ($newPath) {
                Storage::disk('public')->delete($newPath);
            }
            report($e);
            throw new ServiceException('Failed to update license.', 500, $e);
        }

        if ($shouldDeleteOld && $oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return $updated;
    }

    public function delete(License $license): void
    {
        $settings = $this->settings->current();

        if ($settings?->is_published && $license->is_active && $this->repository->countActive() <= 1) {
            throw new BusinessRuleViolationException('At least one active license is required for a published website.');
        }

        try {
            DB::transaction(function () use ($license): void {
                $this->repository->deleteModel($license);
                $this->settings->touchInfoUpdated();
            });
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to delete license.', 500, $e);
        }
    }
}
