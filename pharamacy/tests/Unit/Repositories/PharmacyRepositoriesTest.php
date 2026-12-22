<?php

use App\Enums\Availability;
use App\Enums\InquiryStatus;
use App\Enums\MailEncryption;
use App\Enums\PharmacistStatus;
use App\Enums\ScheduleType;
use App\Models\Medicine;
use App\Models\PharmacySetting;
use App\Repositories\InquiryRepository;
use App\Repositories\LicenseRepository;
use App\Repositories\MailSettingRepository;
use App\Repositories\MedicineRepository;
use App\Repositories\PartnerBrandRepository;
use App\Repositories\PharmacistRepository;
use App\Repositories\PharmacySettingRepository;
use App\Repositories\SiteContentRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('medicine repository supports base CRUD, filtering, categories, featured, and upsert', function () {
    $repo = app(MedicineRepository::class);

    $paracetamol = $repo->create([
        'name' => 'Paracetamol 500mg',
        'brand_name' => 'Calpol',
        'generic_name' => 'Paracetamol',
        'manufacturer' => 'GSK',
        'category' => 'Analgesic',
        'schedule_type' => ScheduleType::OTC->value,
        'availability' => Availability::InStock->value,
        'quantity' => 100,
        'mrp' => 30.00,
    ]);

    $insulin = $repo->create([
        'name' => 'Insulin Glargine',
        'brand_name' => 'Lantus',
        'category' => 'Diabetes',
        'schedule_type' => ScheduleType::ScheduleH->value,
        'availability' => Availability::OutOfStock->value,
        'quantity' => 0,
        'mrp' => 645.00,
    ]);

    expect($repo->count())->toBe(2)
        ->and($repo->find($paracetamol->id)?->name)->toBe('Paracetamol 500mg')
        ->and($repo->countByAvailability(Availability::InStock))->toBe(1)
        ->and($repo->featuredAvailable()->pluck('id')->all())->toBe([$paracetamol->id])
        ->and($repo->distinctCategories()->all())->toBe(['Analgesic', 'Diabetes']);

    $publicResults = $repo->publicPaginate(
        search: 'Lantus',
        availability: Availability::OutOfStock,
        category: 'Diabetes',
        schedule: ScheduleType::ScheduleH,
        sort: 'mrp_desc',
    );

    expect($publicResults->total())->toBe(1)
        ->and($publicResults->items()[0]->id)->toBe($insulin->id);

    $upserted = $repo->upsertByName('Paracetamol 500mg', [
        'brand_name' => 'Calpol 500',
        'availability' => Availability::LowStock->value,
        'quantity' => 8,
        'mrp' => 32.00,
    ]);

    expect($upserted->id)->toBe($paracetamol->id)
        ->and($upserted->brand_name)->toBe('Calpol 500')
        ->and(Medicine::count())->toBe(2);

    expect($repo->delete($insulin->id))->toBeTrue()
        ->and($repo->delete($insulin->id))->toBeFalse();
});

test('license, pharmacist, brand, site content, inquiry, and mail setting repositories operate via data layer', function () {
    $licenseRepo = app(LicenseRepository::class);
    $pharmacistRepo = app(PharmacistRepository::class);
    $settingRepo = app(PharmacySettingRepository::class);
    $contentRepo = app(SiteContentRepository::class);
    $brandRepo = app(PartnerBrandRepository::class);
    $inquiryRepo = app(InquiryRepository::class);
    $mailRepo = app(MailSettingRepository::class);

    $primary = $licenseRepo->create([
        'title' => 'Form 20',
        'license_type' => 'Form 20',
        'license_number' => 'LIC-1',
        'holder_name' => 'Holder',
        'issuing_authority' => 'FSDA',
        'issue_date' => now()->subYear(),
        'expiry_date' => now()->addDays(15),
        'is_primary' => true,
        'is_active' => true,
    ]);

    $inactive = $licenseRepo->create([
        'title' => 'Form 21',
        'license_type' => 'Form 21',
        'license_number' => 'LIC-2',
        'holder_name' => 'Holder',
        'issuing_authority' => 'FSDA',
        'issue_date' => now()->subYear(),
        'expiry_date' => now()->addYears(2),
        'is_primary' => false,
        'is_active' => false,
    ]);

    expect($licenseRepo->primaryActive()?->id)->toBe($primary->id)
        ->and($licenseRepo->countActive())->toBe(1)
        ->and($licenseRepo->expiringSoon(30)->pluck('id')->all())->toBe([$primary->id]);

    $licenseRepo->clearPrimary($primary->id);
    expect($primary->fresh()->is_primary)->toBeTrue();
    $licenseRepo->clearPrimary();
    expect($primary->fresh()->is_primary)->toBeFalse();
    expect($licenseRepo->ordered())->toHaveCount(2);
    expect($licenseRepo->activeOrdered())->toHaveCount(1);
    expect($inactive->id)->not->toBeNull();

    $pharmacistRepo->create([
        'full_name' => 'Active Pharm',
        'qualification' => 'B.Pharma',
        'registration_number' => 'REG-1',
        'registration_authority' => 'Council',
        'status' => PharmacistStatus::CurrentlyAppointed->value,
    ]);
    $pharmacistRepo->create([
        'full_name' => 'Inactive Pharm',
        'qualification' => 'D.Pharma',
        'registration_number' => 'REG-2',
        'registration_authority' => 'Council',
        'status' => PharmacistStatus::Inactive->value,
    ]);

    expect($pharmacistRepo->countAppointed())->toBe(1)
        ->and($pharmacistRepo->appointedOrdered())->toHaveCount(1)
        ->and($pharmacistRepo->ordered())->toHaveCount(2);

    PharmacySetting::create([
        'pharmacy_name' => 'Repo Pharmacy',
        'pharmacy_type' => 'retail',
        'about' => 'Licensed pharmacy repository test.',
        'address_line_1' => '12 Road',
        'district_state' => 'Lucknow',
        'pin_code' => '226001',
        'business_hours' => '9-9',
        'phone' => '9876543210',
    ]);

    $settingRepo->touchStockUpdated();
    $settingRepo->touchInfoUpdated();
    expect($settingRepo->current()?->stock_last_updated_at)->not->toBeNull()
        ->and($settingRepo->getTheme()?->pharmacy_name)->toBe('Repo Pharmacy')
        ->and($settingRepo->getPublicSummary()?->pharmacy_name)->toBe('Repo Pharmacy');

    $contentRepo->upsertByKey('hero_title', [
        'group' => 'hero',
        'label' => 'Hero Title',
        'value' => 'Trusted Care',
    ]);
    expect($contentRepo->getValue('hero_title'))->toBe('Trusted Care');
    $contentRepo->updateValueByKey('hero_title', 'Verified Care');
    expect($contentRepo->map())->toBe(['hero_title' => 'Verified Care']);

    $brandRepo->create(['name' => 'Active Brand', 'sort_order' => 1, 'is_active' => true]);
    $brandRepo->create(['name' => 'Hidden Brand', 'sort_order' => 2, 'is_active' => false]);
    expect($brandRepo->ordered())->toHaveCount(2)
        ->and($brandRepo->activeOrdered())->toHaveCount(1);

    $inquiryRepo->create([
        'name' => 'Asha',
        'contact_info' => '9999999999',
        'subject' => 'Stock',
        'message' => 'Available?',
        'status' => InquiryStatus::New->value,
    ]);
    $inquiryRepo->create([
        'name' => 'Vikram',
        'contact_info' => '8888888888',
        'subject' => 'Hours',
        'message' => 'Open Sunday?',
        'status' => InquiryStatus::Replied->value,
    ]);

    expect($inquiryRepo->statusCounts())->toBe([
        'all' => 2,
        'new' => 1,
        'read' => 0,
        'replied' => 1,
        'archived' => 0,
    ])
        ->and($inquiryRepo->paginateFiltered(InquiryStatus::New, 'Asha')->total())->toBe(1);

    $mail = $mailRepo->firstOrCreateDefault();
    expect($mail->encryption)->toBe(MailEncryption::Tls)
        ->and($mail->port)->toBe(587);
});
