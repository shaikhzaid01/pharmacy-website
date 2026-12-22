<?php

use App\Enums\Availability;
use App\Enums\MailEncryption;
use App\Enums\PharmacistStatus;
use App\Enums\ScheduleType;
use App\Exceptions\BusinessRuleViolationException;
use App\Models\ContactInquiry;
use App\Models\MailSetting;
use App\Models\Medicine;
use App\Models\PharmacySetting;
use App\Services\DynamicMailService;
use App\Services\InquiryService;
use App\Services\LicenseService;
use App\Services\MailSettingService;
use App\Services\MedicineService;
use App\Services\PartnerBrandService;
use App\Services\PharmacistService;
use App\Services\PharmacyService;
use App\Services\QrCodeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

function makeServiceBaseSettings(bool $published = true): PharmacySetting
{
    return PharmacySetting::create([
        'pharmacy_name' => 'Service Test Pharmacy',
        'pharmacy_type' => 'retail',
        'about' => 'Trusted retail pharmacy for service layer tests.',
        'address_line_1' => '12 Main Market',
        'district_state' => 'Lucknow, UP',
        'pin_code' => '226001',
        'business_hours' => '9 AM - 9 PM',
        'phone' => '9876543210',
        'is_published' => $published,
    ]);
}

test('medicine service imports utf-8 bom csv and derives schedule and availability', function () {
    makeServiceBaseSettings();
    $service = app(MedicineService::class);

    $bomCsv = "\xEF\xBB\xBFname,brand_name,schedule_type,availability,quantity,mrp,purchase_rate\n"
        ."Azithromycin 500mg,Azithral,schedule h1,,15,120.00,80.00\n"
        ."Cetirizine 10mg,Okacet,,,5,22.00,\n";

    $file = UploadedFile::fake()->createWithContent('bom.csv', $bomCsv);
    $count = $service->importCsv($file);

    $azithro = Medicine::where('name', 'Azithromycin 500mg')->firstOrFail();
    $cetirizine = Medicine::where('name', 'Cetirizine 10mg')->firstOrFail();

    expect($count)->toBe(2)
        ->and($azithro->schedule_type)->toBe(ScheduleType::ScheduleH1)
        ->and($azithro->availability)->toBe(Availability::InStock)
        ->and($cetirizine->schedule_type)->toBe(ScheduleType::OTC)
        ->and($cetirizine->availability)->toBe(Availability::LowStock)
        ->and($cetirizine->purchase_rate)->toBeNull();
});

test('partner brand service invalidates public shared props without wiping unrelated cache keys', function () {
    makeServiceBaseSettings();
    $pharmacyService = app(PharmacyService::class);
    $brandService = app(PartnerBrandService::class);

    $pharmacyService->getPublicSharedProps();
    Cache::put('unrelated_qr_cache_key', '<svg/>', 300);

    expect(Cache::has('public_shared_props'))->toBeTrue()
        ->and(Cache::has('unrelated_qr_cache_key'))->toBeTrue();

    $brand = $brandService->create(['name' => 'Cipla', 'is_active' => true]);

    expect(Cache::has('public_shared_props'))->toBeFalse()
        ->and(Cache::has('unrelated_qr_cache_key'))->toBeTrue();

    $brandService->delete($brand);
});

test('pharmacist service preserves photo if deletion fails due to business rule', function () {
    Storage::fake('public');
    makeServiceBaseSettings(published: true);
    $service = app(PharmacistService::class);

    $pharmacist = $service->create([
        'full_name' => 'Dr. Meera',
        'qualification' => 'B.Pharma',
        'registration_number' => 'REG-SAFE-1',
        'registration_authority' => 'UPPC',
        'status' => PharmacistStatus::CurrentlyAppointed->value,
    ], UploadedFile::fake()->image('meera.jpg'));

    expect(fn () => $service->delete($pharmacist))
        ->toThrow(BusinessRuleViolationException::class);

    Storage::disk('public')->assertExists($pharmacist->photo_path);
});

test('license service enforces primary switching and last active license guard', function () {
    makeServiceBaseSettings(published: true);
    $service = app(LicenseService::class);

    $l1 = $service->create([
        'title' => 'Form 20',
        'license_type' => 'Form 20',
        'license_number' => 'L-100',
        'holder_name' => 'Owner',
        'issuing_authority' => 'FSDA',
        'issue_date' => now()->subYear(),
        'expiry_date' => now()->addYears(2),
        'is_primary' => true,
    ]);

    expect($l1->is_primary)->toBeTrue();
    expect(fn () => $service->delete($l1))->toThrow(BusinessRuleViolationException::class);

    $l2 = $service->create([
        'title' => 'Form 21',
        'license_type' => 'Form 21',
        'license_number' => 'L-200',
        'holder_name' => 'Owner',
        'issuing_authority' => 'FSDA',
        'issue_date' => now()->subYear(),
        'expiry_date' => now()->addYears(2),
        'is_primary' => true,
    ]);

    expect($l1->fresh()->is_primary)->toBeFalse()
        ->and($l2->is_primary)->toBeTrue();
});

test('dynamic mail service applies settings safely even when encryption is null and sends test and inquiry emails', function () {
    Mail::fake();
    $mailSettingService = app(MailSettingService::class);
    $inquiryService = app(InquiryService::class);

    $unsavedWithNullEncryption = new MailSetting([
        'enabled' => true,
        'host' => 'smtp.example.com',
        'port' => 587,
        'notify_email' => 'alerts@example.com',
    ]);
    DynamicMailService::apply($unsavedWithNullEncryption);
    expect(config('mail.mailers.smtp.encryption'))->toBeNull();

    $mailSettingService->update([
        'enabled' => true,
        'host' => 'smtp.example.com',
        'port' => 465,
        'encryption' => MailEncryption::Ssl->value,
        'from_address' => 'noreply@example.com',
        'from_name' => 'Care Pharmacy',
        'reply_to' => 'reply@example.com',
        'notify_email' => 'alerts@example.com',
    ]);

    $recipient = $mailSettingService->sendTest();
    expect($recipient)->toBe('alerts@example.com');

    $result = $inquiryService->submitPublicInquiry([
        'name' => 'Neha',
        'contact_info' => '9876543210',
        'subject' => 'Medicine Query',
        'message' => 'Do you stock Crocin?',
    ]);

    expect($result['inquiry'])->toBeInstanceOf(ContactInquiry::class)
        ->and(config('mail.mailers.smtp.encryption'))->toBe('ssl')
        ->and(config('mail.from.address'))->toBe('noreply@example.com');
});

test('qr code service generates valid svg and caches when requested', function () {
    Cache::flush();
    $qr = app(QrCodeService::class);

    $svg = $qr->generateSvg('https://pharmacy.test', 160, 1, true);
    expect($svg)->toContain('<svg')
        ->and(Cache::has('qr_svg_160_'.md5('https://pharmacy.test')))->toBeTrue();
});
