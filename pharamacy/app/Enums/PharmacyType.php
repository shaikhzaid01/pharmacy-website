<?php

namespace App\Enums;

/**
 * Pharmacy classification types.
 */
enum PharmacyType: string
{
    case Retail = 'retail';
    case Hospital = 'hospital';

    public function label(): string
    {
        return match ($this) {
            self::Retail => 'Retail Pharmacy',
            self::Hospital => 'Hospital Pharmacy',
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
