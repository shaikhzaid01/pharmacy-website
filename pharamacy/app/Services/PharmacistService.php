<?php

namespace App\Services;

use App\Enums\PharmacistStatus;
use App\Exceptions\BusinessRuleViolationException;
use App\Exceptions\ServiceException;
use App\Models\Pharmacist;
use App\Repositories\PharmacistRepository;
use App\Repositories\PharmacySettingRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PharmacistService
{
    public function __construct(
        protected PharmacistRepository $repository,
        protected PharmacySettingRepository $settings,
    ) {}

    /**
     * @return Collection<int, Pharmacist>
     */
    public function allOrdered(): Collection
    {
        return $this->repository->ordered();
    }

    /**
     * @return Collection<int, Pharmacist>
     */
    public function appointedOrdered(): Collection
    {
        return $this->repository->appointedOrdered();
    }

    public function countAppointed(): int
    {
        return $this->repository->countAppointed();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?UploadedFile $photo = null): Pharmacist
    {
        unset($data['photo']);
        $storedPath = null;

        if ($photo !== null) {
            $storedPath = $photo->store('pharmacists', 'public');

            if ($storedPath === false) {
                throw new ServiceException('Failed to store pharmacist photo.');
            }

            $data['photo_path'] = $storedPath;
        }

        try {
            return DB::transaction(function () use ($data): Pharmacist {
                $pharmacist = $this->repository->create($data);
                $this->settings->touchInfoUpdated();

                return $pharmacist;
            });
        } catch (\Throwable $e) {
            if ($storedPath !== null) {
                Storage::disk('public')->delete($storedPath);
            }

            report($e);
            throw new ServiceException('Failed to add pharmacist.', 500, $e);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Pharmacist $pharmacist, array $data, ?UploadedFile $photo = null): Pharmacist
    {
        unset($data['photo']);
        $oldPhotoPath = $pharmacist->photo_path;
        $storedPath = null;

        if ($photo !== null) {
            $storedPath = $photo->store('pharmacists', 'public');

            if ($storedPath === false) {
                throw new ServiceException('Failed to store pharmacist photo.');
            }

            $data['photo_path'] = $storedPath;
        }

        try {
            $updated = DB::transaction(function () use ($pharmacist, $data): Pharmacist {
                $updated = $this->repository->updateModel($pharmacist, $data);
                $this->settings->touchInfoUpdated();

                return $updated;
            });
        } catch (\Throwable $e) {
            if ($storedPath !== null) {
                Storage::disk('public')->delete($storedPath);
            }

            report($e);
            throw new ServiceException('Failed to update pharmacist.', 500, $e);
        }

        if ($storedPath !== null && $oldPhotoPath) {
            Storage::disk('public')->delete($oldPhotoPath);
        }

        return $updated;
    }

    public function delete(Pharmacist $pharmacist): void
    {
        $settings = $this->settings->current();

        if ($settings?->is_published
            && $pharmacist->status === PharmacistStatus::CurrentlyAppointed
            && $this->repository->countAppointed() <= 1
        ) {
            throw new BusinessRuleViolationException('At least one currently appointed pharmacist is required for a published website.');
        }

        $photoPath = $pharmacist->photo_path;

        try {
            DB::transaction(function () use ($pharmacist): void {
                $this->repository->deleteModel($pharmacist);
                $this->settings->touchInfoUpdated();
            });
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to delete pharmacist.', 500, $e);
        }

        if ($photoPath) {
            Storage::disk('public')->delete($photoPath);
        }
    }
}
