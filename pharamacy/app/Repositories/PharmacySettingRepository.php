<?php

namespace App\Repositories;

use App\Models\PharmacySetting;

/**
 * @extends BaseRepository<PharmacySetting>
 */
class PharmacySettingRepository extends BaseRepository
{
    protected function model(): string
    {
        return PharmacySetting::class;
    }

    public function current(): ?PharmacySetting
    {
        return $this->query()->first();
    }

    public function currentOrFail(): PharmacySetting
    {
        return $this->query()->firstOrFail();
    }

    public function getTheme(): ?PharmacySetting
    {
        return $this->query()->first([
            'pharmacy_name',
            'logo_path',
            'favicon_path',
            'theme_preset',
            'color_primary',
            'color_secondary',
            'color_accent',
            'color_background',
            'color_surface',
            'color_text',
        ]);
    }

    public function getPublicSummary(): ?PharmacySetting
    {
        return $this->query()->first([
            'pharmacy_name',
            'about',
            'whatsapp_number',
            'email',
        ]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function updateCurrent(array $attributes): ?PharmacySetting
    {
        $settings = $this->current();

        if ($settings === null) {
            return null;
        }

        $settings->update($attributes);

        return $settings;
    }

    public function touchStockUpdated(): void
    {
        $this->updateCurrent(['stock_last_updated_at' => now()]);
    }

    public function touchInfoUpdated(): void
    {
        $this->updateCurrent(['info_last_updated_at' => now()]);
    }
}
