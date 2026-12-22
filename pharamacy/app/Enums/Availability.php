<?php

namespace App\Enums;

/**
 * Stock availability states for medicines.
 *
 * Backed string enum - values match the existing `medicines.availability`
 * column values exactly, so the model can cast to it WITHOUT a data
 * migration (old rows keep working; new code must use the enum).
 */
enum Availability: string
{
    case InStock = 'in_stock';
    case LowStock = 'low_stock';
    case OutOfStock = 'out_of_stock';

    /**
     * Derive availability from a raw quantity (used by CSV import so
     * the importer does not duplicate the threshold logic).
     * Thresholds mirror the pre-conversion import logic:
     * qty > 10 -> in_stock, qty > 0 -> low_stock, else out_of_stock.
     */
    public static function fromQuantity(int $quantity): self
    {
        return match (true) {
            $quantity > 10 => self::InStock,
            $quantity > 0 => self::LowStock,
            default => self::OutOfStock,
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::InStock => 'In Stock',
            self::LowStock => 'Low Stock',
            self::OutOfStock => 'Out of Stock',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::InStock => 'success',
            self::LowStock => 'warning',
            self::OutOfStock => 'danger',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::InStock => 'bg-success',
            self::LowStock => 'bg-warning',
            self::OutOfStock => 'bg-danger',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::InStock => '#22c55e',
            self::LowStock => '#f59e0b',
            self::OutOfStock => '#ef4444',
        };
    }

    public function isSellable(): bool
    {
        return $this === self::InStock || $this === self::LowStock;
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
