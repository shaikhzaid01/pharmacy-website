<?php

namespace App\Repositories;

use App\Models\PartnerBrand;
use Illuminate\Database\Eloquent\Collection;

/**
 * @extends BaseRepository<PartnerBrand>
 */
class PartnerBrandRepository extends BaseRepository
{
    protected function model(): string
    {
        return PartnerBrand::class;
    }

    /**
     * @return Collection<int, PartnerBrand>
     */
    public function ordered(): Collection
    {
        return $this->query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();
    }

    /**
     * @return Collection<int, PartnerBrand>
     */
    public function activeOrdered(): Collection
    {
        return $this->query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();
    }
}
