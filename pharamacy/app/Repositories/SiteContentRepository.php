<?php

namespace App\Repositories;

use App\Models\SiteContent;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Log;

/**
 * @extends BaseRepository<SiteContent>
 */
class SiteContentRepository extends BaseRepository
{
    protected function model(): string
    {
        return SiteContent::class;
    }

    /**
     * @return Collection<int, SiteContent>
     */
    public function ordered(): Collection
    {
        return $this->query()
            ->orderBy('group')
            ->orderBy('id')
            ->get();
    }

    /**
     * @return array<string, string>
     */
    public function map(): array
    {
        /** @var array<string, string> $mapped */
        $mapped = $this->query()->pluck('value', 'key')->toArray();

        return $mapped;
    }

    public function getValue(string $key): ?string
    {
        $value = $this->query()->where('key', $key)->value('value');

        return is_string($value) ? $value : null;
    }

    public function findByKey(string $key): ?SiteContent
    {
        return $this->query()->where('key', $key)->first();
    }

    public function updateValueByKey(string $key, string $value): int
    {
        $updated = $this->query()->where('key', $key)->update(['value' => $value]);

        if ($updated === 0 && ! $this->query()->where('key', $key)->exists()) {
            Log::warning('Attempted to update unknown site content key.', [
                'key' => $key,
            ]);
        }

        return $updated;
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function upsertByKey(string $key, array $attributes): SiteContent
    {
        return $this->query()->updateOrCreate(['key' => $key], $attributes);
    }
}
