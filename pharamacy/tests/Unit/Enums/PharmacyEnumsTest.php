<?php

use App\Enums\Availability;
use App\Enums\InquiryStatus;
use App\Enums\LicenseState;
use App\Enums\MailEncryption;
use App\Enums\PharmacistStatus;
use App\Enums\PharmacyType;
use App\Enums\ScheduleType;

test('availability derives correctly from quantity', function (int $qty, Availability $expected) {
    expect(Availability::fromQuantity($qty))->toBe($expected);
})->with([
    'above threshold' => [11, Availability::InStock],
    'boundary low stock high' => [10, Availability::LowStock],
    'boundary low stock low' => [1, Availability::LowStock],
    'zero stock' => [0, Availability::OutOfStock],
    'negative stock' => [-3, Availability::OutOfStock],
]);

test('availability exposes sellable, label, badgeClass, and color helpers', function () {
    expect(Availability::InStock->isSellable())->toBeTrue()
        ->and(Availability::LowStock->isSellable())->toBeTrue()
        ->and(Availability::OutOfStock->isSellable())->toBeFalse()
        ->and(Availability::InStock->label())->toBe('In Stock')
        ->and(Availability::LowStock->badgeClass())->toBe('bg-warning')
        ->and(Availability::OutOfStock->color())->toBe('#ef4444')
        ->and(Availability::values())->toBe(['in_stock', 'low_stock', 'out_of_stock']);
});

test('schedule type identifies prescription requirements', function () {
    expect(ScheduleType::OTC->requiresPrescription())->toBeFalse()
        ->and(ScheduleType::ScheduleH->requiresPrescription())->toBeTrue()
        ->and(ScheduleType::ScheduleH1->requiresPrescription())->toBeTrue()
        ->and(ScheduleType::ScheduleX->requiresPrescription())->toBeTrue()
        ->and(ScheduleType::values())->toBe(['OTC', 'Schedule H', 'Schedule H1', 'Schedule X']);
});

test('pharmacist, inquiry, mail encryption, and pharmacy type enums expose expected values', function () {
    expect(PharmacistStatus::CurrentlyAppointed->isAppointed())->toBeTrue()
        ->and(PharmacistStatus::Inactive->isAppointed())->toBeFalse()
        ->and(PharmacistStatus::values())->toBe(['currently_appointed', 'inactive'])
        ->and(InquiryStatus::values())->toBe(['new', 'read', 'replied', 'archived'])
        ->and(InquiryStatus::Replied->badgeClass())->toBe('bg-success')
        ->and(MailEncryption::values())->toBe(['tls', 'ssl', 'none'])
        ->and(PharmacyType::values())->toBe(['retail', 'hospital']);
});

test('license state enum values match expected states', function () {
    expect(LicenseState::values())->toBe(['active', 'expiring_soon', 'expired', 'inactive'])
        ->and(LicenseState::ExpiringSoon->badgeClass())->toBe('bg-warning');
});
