<?php

namespace App\Enums;

use App\Models\License;

/**
 * Derived state of a license, computed from its dates and flags.
 *
 * This enum is NOT persisted - it is derived at read time.
 * The persisted fields remain `is_active` (bool) and `expiry_date` (date);
 * no migration is required.
 */
enum LicenseState: string
{
    case Active = 'active';
    case ExpiringSoon = 'expiring_soon';
    case Expired = 'expired';
    case Inactive = 'inactive';

    /**
     * Compute the state of a license.
     *
     * @param  int  $expiringSoonWindowDays  Licenses expiring within this many days are flagged as "soon".
     */
    public static function of(License $license, int $expiringSoonWindowDays = 30): self
    {
        if (! $license->is_active) {
            return self::Inactive;
        }

        if ($license->expiry_date->isPast()) {
            return self::Expired;
        }

        if ($license->expiry_date->lessThan(now()->addDays($expiringSoonWindowDays))) {
            return self::ExpiringSoon;
        }

        return self::Active;
    }

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Active',
            self::ExpiringSoon => 'Expiring Soon',
            self::Expired => 'Expired',
            self::Inactive => 'Inactive',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::Active => 'success',
            self::ExpiringSoon => 'warning',
            self::Expired => 'danger',
            self::Inactive => 'secondary',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::Active => 'bg-success',
            self::ExpiringSoon => 'bg-warning',
            self::Expired => 'bg-danger',
            self::Inactive => 'bg-secondary',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
