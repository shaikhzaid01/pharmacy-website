<?php

use App\Enums\Availability;

test('medicine status helpers format labels, badge classes, colors, and sellable flags', function () {
    expect(formatMedicineStatus('in_stock'))->toBe('In Stock')
        ->and(formatMedicineStatus(Availability::LowStock))->toBe('Low Stock')
        ->and(formatMedicineStatus('unknown_status'))->toBe('unknown_status')
        ->and(medicineStatusBadgeClass('in_stock'))->toBe('bg-success')
        ->and(medicineStatusBadgeClass(Availability::OutOfStock))->toBe('bg-danger')
        ->and(medicineStatusBadgeClass('unknown'))->toBe('bg-secondary')
        ->and(isMedicineSellable('in_stock'))->toBeTrue()
        ->and(isMedicineSellable(Availability::LowStock))->toBeTrue()
        ->and(isMedicineSellable('out_of_stock'))->toBeFalse()
        ->and(isMedicineSellable('unknown'))->toBeFalse()
        ->and(medicineStatusColor('in_stock'))->toBe('#22c55e')
        ->and(medicineStatusColor(Availability::LowStock))->toBe('#f59e0b')
        ->and(medicineStatusColor('unknown'))->toBe('#6b7280');
});
