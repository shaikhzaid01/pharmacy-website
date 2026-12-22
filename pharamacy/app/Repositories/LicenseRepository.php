<?php

namespace App\Repositories;

use App\Models\License;
use Illuminate\Database\Eloquent\Collection;

/**
 * @extends BaseRepository<License>
 */
class LicenseRepository extends BaseRepository
{
    protected function model(): string
    {
        return License::class;
    }

    /**
     * @return Collection<int, License>
     */
    public function ordered(): Collection
    {
        return $this->query()
            ->orderByDesc('is_primary')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * @return Collection<int, License>
     */
    public function activeOrdered(): Collection
    {
        return $this->query()
            ->where('is_active', true)
            ->orderByDesc('is_primary')
            ->orderBy('id')
            ->get();
    }

    public function primaryActive(): ?License
    {
        return $this->query()
            ->where('is_active', true)
            ->orderByDesc('is_primary')
            ->first();
    }

    /**
     * @return Collection<int, License>
     */
    public function expiringSoon(int $days = 30): Collection
    {
        return $this->query()
            ->where('is_active', true)
            ->whereDate('expiry_date', '<=', now()->addDays($days))
            ->get();
    }

    public function countActive(): int
    {
        return $this->query()
            ->where('is_active', true)
            ->count();
    }

    public function clearPrimary(?int $exceptId = null): int
    {
        return $this->query()
            ->when($exceptId !== null, fn ($q) => $q->where('id', '!=', $exceptId))
            ->update(['is_primary' => false]);
    }
}
