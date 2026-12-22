<?php

namespace App\Services;

use App\Exceptions\BusinessRuleViolationException;
use App\Exceptions\ServiceException;
use App\Models\License;
use App\Repositories\LicenseRepository;
use App\Repositories\PharmacySettingRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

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
    public function create(array $data): License
    {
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
            report($e);
            throw new ServiceException('Failed to create license.', 500, $e);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(License $license, array $data): License
    {
        try {
            return DB::transaction(function () use ($license, $data): License {
                if (! empty($data['is_primary'])) {
                    $this->repository->clearPrimary($license->id);
                }

                $updated = $this->repository->updateModel($license, $data);
                $this->settings->touchInfoUpdated();

                return $updated;
            });
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to update license.', 500, $e);
        }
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
