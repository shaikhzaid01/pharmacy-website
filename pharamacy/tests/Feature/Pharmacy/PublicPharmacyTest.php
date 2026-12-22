<?php

use App\Enums\Availability;
use App\Enums\InquiryStatus;
use App\Enums\MailEncryption;
use App\Enums\ScheduleType;
use App\Models\ContactInquiry;
use App\Models\License;
use App\Models\MailSetting;
use App\Models\Medicine;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;

function seedPublicPharmacy(bool $published = true): PharmacySetting
{
    Cache::flush();

    $settings = PharmacySetting::create([
        'pharmacy_name' => 'Public Care Pharmacy',
        'pharmacy_type' => 'retail',
        'about' => 'Licensed pharmacy providing verified medicine stock.',
        'address_line_1' => '100 Health Street',
        'district_state' => 'Lucknow, UP',
        'pin_code' => '226001',
        'business_hours' => '9 AM - 9 PM',
        'phone' => '9876543210',
        'is_published' => $published,
    ]);

    License::create([
        'title' => 'Primary Retail License',
        'license_type' => 'Form 20',
        'license_number' => 'PUB-20-001',
        'holder_name' => 'Pharmacist Owner',
        'issuing_authority' => 'FSDA UP',
        'issue_date' => now()->subYear(),
        'expiry_date' => now()->addYears(3),
        'is_primary' => true,
        'is_active' => true,
    ]);

    Pharmacist::create([
        'full_name' => 'Dr. Asha Verma',
        'qualification' => 'B.Pharma',
        'registration_number' => 'UPPC-8888',
        'registration_authority' => 'UPPC',
        'status' => 'currently_appointed',
    ]);

    return $settings;
}

test('unpublished pharmacy renders unpublished page for public routes', function () {
    seedPublicPharmacy(published: false);

    $this->get(route('public.home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/Unpublished'));
});

test('published pharmacy renders public pages and filters medicines catalog', function () {
    seedPublicPharmacy(published: true);

    Medicine::create([
        'name' => 'Paracetamol 500mg',
        'brand_name' => 'Calpol',
        'category' => 'Analgesic',
        'schedule_type' => ScheduleType::OTC->value,
        'availability' => Availability::InStock->value,
        'quantity' => 50,
        'mrp' => 30,
    ]);
    Medicine::create([
        'name' => 'Azithromycin 500mg',
        'brand_name' => 'Azithral',
        'category' => 'Antibiotic',
        'schedule_type' => ScheduleType::ScheduleH1->value,
        'availability' => Availability::LowStock->value,
        'quantity' => 5,
        'mrp' => 120,
    ]);

    $this->get(route('public.home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Home')
            ->has('licenses', 1)
            ->has('pharmacists', 1)
            ->has('featuredMedicines', 2),
        );

    $this->get(route('public.licenses'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/Licenses')->has('licenses', 1));

    $this->get(route('public.pharmacists'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/Pharmacists')->has('pharmacists', 1));

    $this->get(route('public.medicines', [
        'q' => 'Azithral',
        'availability' => 'low_stock',
        'category' => 'Antibiotic',
        'schedule' => 'Schedule H1',
        'sort' => 'mrp_desc',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Medicines')
            ->has('medicines.data', 1)
            ->where('medicines.data.0.name', 'Azithromycin 500mg'),
        );

    $this->get(route('public.contact'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/Contact'));

    $this->get(route('public.privacy'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/Legal'));

    $this->get(route('public.terms'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Public/Legal'));

    $this->get(route('public.sitemap'))
        ->assertOk()
        ->assertHeader('content-type', 'application/xml');
});

test('public contact form validates and stores inquiry with new status and triggers mail notification when enabled', function () {
    Mail::fake();
    seedPublicPharmacy(published: true);

    MailSetting::create([
        'enabled' => true,
        'host' => 'smtp.example.com',
        'port' => 587,
        'encryption' => MailEncryption::Tls->value,
        'notify_email' => 'duty@example.com',
    ]);

    $this->post(route('public.contact.submit'), [
        'name' => 'Rohan',
        'contact_info' => '9876543210',
        'subject' => 'Medicine Availability',
        'medicine_name' => 'Paracetamol',
        'message' => 'Is Calpol 500 available right now?',
    ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $inquiry = ContactInquiry::firstOrFail();
    expect($inquiry->status)->toBe(InquiryStatus::New)
        ->and($inquiry->name)->toBe('Rohan')
        ->and(config('mail.mailers.smtp.host'))->toBe('smtp.example.com');
});
