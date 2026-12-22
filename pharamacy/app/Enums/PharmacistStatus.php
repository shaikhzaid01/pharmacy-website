<?php

namespace App\Enums;

/**
 * Employment/appointment status of a pharmacist.
 *
 * Backed string enum - values match the existing
 * `pharmacists.status` column values exactly.
 */
enum PharmacistStatus: string
{
    case CurrentlyAppointed = 'currently_appointed';
    case Inactive = 'inactive';

    public function label(): string
    {
        return match ($this) {
            self::CurrentlyAppointed => 'Currently Appointed',
            self::Inactive => 'Inactive',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::CurrentlyAppointed => 'success',
            self::Inactive => 'secondary',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::CurrentlyAppointed => 'bg-success',
            self::Inactive => 'bg-secondary',
        };
    }

    /**
     * Count of active pharmacists is used as a guard before deleting
     * the last appointed pharmacist on a published site.
     */
    public function isAppointed(): bool
    {
        return $this === self::CurrentlyAppointed;
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
