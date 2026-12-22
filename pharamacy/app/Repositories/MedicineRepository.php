<?php

namespace App\Repositories;

use App\Enums\Availability;
use App\Enums\ScheduleType;
use App\Models\Medicine;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

/**
 * Data access layer for the Medicine model.
 *
 * @extends BaseRepository<Medicine>
 */
class MedicineRepository extends BaseRepository
{
    protected function model(): string
    {
        return Medicine::class;
    }

    /**
     * Paginated admin listing with optional search and availability filter.
     *
     * @return LengthAwarePaginator<int, Medicine>
     */
    public function searchPaginated(
        ?string $search = null,
        ?Availability $availability = null,
        int $perPage = 25,
    ): LengthAwarePaginator {
        return $this->query()
            ->when($search !== null && $search !== '', function ($query) use ($search): void {
                $escaped = $this->escapeLike($search);
                $query->where(function ($q) use ($escaped): void {
                    $q->where('name', 'like', "%{$escaped}%")
                        ->orWhere('brand_name', 'like', "%{$escaped}%")
                        ->orWhere('generic_name', 'like', "%{$escaped}%")
                        ->orWhere('manufacturer', 'like', "%{$escaped}%");
                });
            })
            ->when($availability !== null, fn ($query) => $query->where('availability', $availability->value))
            ->orderBy('name')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Paginated public catalog listing with search, filters, and sort.
     *
     * @return LengthAwarePaginator<int, Medicine>
     */
    public function publicPaginate(
        ?string $search = null,
        ?Availability $availability = null,
        ?string $category = null,
        ?ScheduleType $schedule = null,
        string $sort = 'name_asc',
        int $perPage = 20,
    ): LengthAwarePaginator {
        $query = $this->query()
            ->when($search !== null && $search !== '', function ($q) use ($search): void {
                $escaped = $this->escapeLike($search);
                $q->where(function ($sub) use ($escaped): void {
                    $sub->where('name', 'like', "%{$escaped}%")
                        ->orWhere('brand_name', 'like', "%{$escaped}%")
                        ->orWhere('generic_name', 'like', "%{$escaped}%")
                        ->orWhere('manufacturer', 'like', "%{$escaped}%");
                });
            })
            ->when($availability !== null, fn ($q) => $q->where('availability', $availability->value))
            ->when($category !== null && $category !== '', fn ($q) => $q->where('category', $category))
            ->when($schedule !== null, fn ($q) => $q->where('schedule_type', $schedule->value));

        match ($sort) {
            'qty_desc' => $query->orderByDesc('quantity'),
            'qty_asc' => $query->orderBy('quantity'),
            'mrp_asc' => $query->orderBy('mrp'),
            'mrp_desc' => $query->orderByDesc('mrp'),
            default => $query->orderBy('name'),
        };

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * @return Collection<int, Medicine>
     */
    public function featuredAvailable(int $limit = 6): Collection
    {
        return $this->query()
            ->where('availability', '!=', Availability::OutOfStock->value)
            ->orderByDesc('quantity')
            ->take($limit)
            ->get();
    }

    /**
     * @return \Illuminate\Support\Collection<int, string>
     */
    public function distinctCategories(): \Illuminate\Support\Collection
    {
        /** @var \Illuminate\Support\Collection<int, string> $categories */
        $categories = $this->query()
            ->whereNotNull('category')
            ->where('category', '!=', '')
            ->distinct()
            ->orderBy('category')
            ->pluck('category');

        return $categories;
    }

    /**
     * Find-or-create/update by name - used by the CSV importer.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function upsertByName(string $name, array $attributes): Medicine
    {
        return $this->query()->updateOrCreate(['name' => $name], $attributes);
    }

    public function countByAvailability(Availability $availability): int
    {
        return $this->query()
            ->where('availability', $availability->value)
            ->count();
    }
}
