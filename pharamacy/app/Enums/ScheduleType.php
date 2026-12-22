<?php

namespace App\Enums;

/**
 * Drug schedule classification (D&DB / drug licensing schedules).
 *
 * Backed string enum - values match the existing `medicines.schedule_type`
 * column values exactly, so the model can cast to it without a data
 * migration.
 */
enum ScheduleType: string
{
    case OTC = 'OTC';
    case ScheduleH = 'Schedule H';
    case ScheduleH1 = 'Schedule H1';
    case ScheduleX = 'Schedule X';

    public function label(): string
    {
        return match ($this) {
            self::OTC => 'Over The Counter',
            self::ScheduleH => 'Schedule H (Prescription)',
            self::ScheduleH1 => 'Schedule H1 (Special Prescription)',
            self::ScheduleX => 'Schedule X (Habit Forming)',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::OTC => 'bg-success',
            self::ScheduleH => 'bg-warning',
            self::ScheduleH1 => 'bg-danger',
            self::ScheduleX => 'bg-dark',
        };
    }

    /**
     * Schedules that require a prescription to dispense.
     */
    public function requiresPrescription(): bool
    {
        return $this !== self::OTC;
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
