<?php

namespace App\Repositories;

use App\Enums\PharmacistStatus;
use App\Models\Pharmacist;
use Illuminate\Database\Eloquent\Collection;

/**
 * @extends BaseRepository<Pharmacist>
 */
class PharmacistRepository extends BaseRepository
{
    protected function model(): string
    {
        return Pharmacist::class;
    }

    /**
     * @return Collection<int, Pharmacist>
     */
    public function ordered(): Collection
    {
        return $this->query()
            ->orderByDesc('id')
            ->get();
    }

    /**
     * @return Collection<int, Pharmacist>
     */
    public function appointedOrdered(): Collection
    {
        return $this->query()
            ->where('status', PharmacistStatus::CurrentlyAppointed->value)
            ->orderBy('id')
            ->get();
    }

    public function countAppointed(): int
    {
        return $this->query()
            ->where('status', PharmacistStatus::CurrentlyAppointed->value)
            ->count();
    }
}
