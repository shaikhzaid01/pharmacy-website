<?php

use App\Enums\InquiryStatus;
use App\Enums\MailEncryption;
use App\Enums\PharmacyType;
use App\Models\ContactInquiry;
use App\Models\License;
use App\Models\MailSetting;
use App\Models\PartnerBrand;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use App\Models\SiteContent;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function createDashboardAdmin(): User
{
    return User::create([
        'name' => 'Dashboard Admin',
        'email' => fake()->unique()->safeEmail(),
        'password' => bcrypt('password'),
        'email_verified_at' => now(),
    ]);
}

function createBaseSettings(bool $published = false): PharmacySetting
{
    return PharmacySetting::create([
        'pharmacy_name' => 'Sample Care Pharmacy',
        'pharmacy_type' => PharmacyType::Retail->value,
        'about' => 'Trusted retail pharmacy with complete regulatory transparency.',
        'address_line_1' => 'Shop 12, Market Road',
        'district_state' => 'Lucknow, UP',
        'pin_code' => '226001',
        'business_hours' => '9 AM - 9 PM',
        'phone' => '9876543210',
        'is_published' => $published,
    ]);
}

test('admin dashboard renders summary and enforces publish prerequisites', function () {
    $admin = createDashboardAdmin();
    $settings = createBaseSettings(published: false);

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard')
            ->where('activePharmacistsCount', 0)
            ->where('totalMedicinesCount', 0),
        );

    $this->actingAs($admin)
        ->post(route('admin.toggle-publish'))
        ->assertRedirect()
        ->assertSessionHas('error', 'At least 1 active license is required to publish. At least 1 currently appointed pharmacist is required to publish.');

    expect($settings->fresh()->is_published)->toBeFalse();

    License::create([
        'title' => 'Primary Form 20',
        'license_type' => 'Form 20',
        'license_number' => 'UP-20-900',
        'holder_name' => 'Owner',
        'issuing_authority' => 'FSDA UP',
        'issue_date' => now()->subMonth(),
        'expiry_date' => now()->addYear(),
        'is_primary' => true,
        'is_active' => true,
    ]);

    Pharmacist::create([
        'full_name' => 'Dr. Pharmacist',
        'qualification' => 'B.Pharma',
        'registration_number' => 'REG-900',
        'registration_authority' => 'Council',
        'status' => 'currently_appointed',
    ]);

    $this->actingAs($admin)
        ->post(route('admin.toggle-publish'))
        ->assertRedirect()
        ->assertSessionHas('success', 'Website published successfully!');

    expect($settings->fresh()->is_published)->toBeTrue();
});

test('admin can update profile, branding files, appearance, brands, inquiries, mail settings, and qr code', function () {
    Storage::fake('public');
    Mail::fake();
    $admin = createDashboardAdmin();
    $settings = createBaseSettings(published: true);
    SiteContent::create([
        'key' => 'nav_home',
        'group' => 'nav',
        'label' => 'Nav Home',
        'value' => 'Home',
    ]);

    // Profile update with logo + favicon upload
    $this->actingAs($admin)
        ->post(route('admin.profile.update'), [
            'pharmacy_name' => 'Updated Care Pharmacy',
            'pharmacy_type' => PharmacyType::Hospital->value,
            'about' => 'Updated regulatory transparency portal description over 20 chars.',
            'address_line_1' => 'New Market Road',
            'district_state' => 'Lucknow, UP',
            'pin_code' => '226002',
            'business_hours' => '24 Hours',
            'phone' => '9876500000',
            'logo' => UploadedFile::fake()->image('logo.png'),
            'favicon' => UploadedFile::fake()->image('favicon.png'),
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Pharmacy profile & settings updated successfully.');

    $settings->refresh();
    expect($settings->pharmacy_name)->toBe('Updated Care Pharmacy')
        ->and($settings->pharmacy_type)->toBe(PharmacyType::Hospital);
    Storage::disk('public')->assertExists($settings->logo_path);
    Storage::disk('public')->assertExists($settings->favicon_path);

    // Appearance theme, contents, toggles, hero banner
    $this->actingAs($admin)
        ->post(route('admin.appearance.theme'), [
            'theme_preset' => 'emerald-care',
            'color_primary' => '#059669',
            'color_secondary' => '#0F172A',
            'color_accent' => '#10B981',
            'color_background' => '#F8FAFC',
            'color_surface' => '#FFFFFF',
            'color_text' => '#0F172A',
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Theme & color palette updated.');

    $this->actingAs($admin)
        ->post(route('admin.appearance.contents'), [
            'contents' => [['key' => 'nav_home', 'value' => 'Main']],
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'All website text & labels updated.');

    expect(SiteContent::where('key', 'nav_home')->value('value'))->toBe('Main');

    $this->actingAs($admin)
        ->post(route('admin.appearance.toggles'), [
            'section_toggles' => ['hero_search' => false],
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Section visibility toggles updated.');

    $this->actingAs($admin)
        ->post(route('admin.appearance.hero-banner'), [
            'hero_banner' => UploadedFile::fake()->image('hero.jpg'),
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Hero banner updated.');

    // Partner brands & Who We Are
    $this->actingAs($admin)
        ->post(route('admin.brands.store'), [
            'name' => 'Cipla',
            'website_url' => 'https://cipla.example.com',
            'sort_order' => 1,
            'is_active' => true,
            'logo' => UploadedFile::fake()->image('cipla.png'),
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Partner brand added successfully.');

    $brand = PartnerBrand::where('name', 'Cipla')->firstOrFail();

    $this->actingAs($admin)
        ->post(route('admin.who-we-are.update'), [
            'who_we_are_title' => 'Serving Lucknow Since 2010',
            'who_we_are_image' => UploadedFile::fake()->image('store.jpg'),
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Who We Are section updated.');

    $this->actingAs($admin)
        ->delete(route('admin.brands.destroy', $brand))
        ->assertRedirect()
        ->assertSessionHas('success', 'Partner brand removed.');

    // Inquiries update + delete
    $inquiry = ContactInquiry::create([
        'name' => 'Visitor',
        'contact_info' => '9988776655',
        'subject' => 'Stock check',
        'message' => 'Do you have insulin?',
        'status' => InquiryStatus::New->value,
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.inquiries.update', $inquiry), [
            'status' => InquiryStatus::Replied->value,
            'admin_notes' => 'Confirmed stock.',
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Inquiry updated.');

    expect($inquiry->fresh()->status)->toBe(InquiryStatus::Replied)
        ->and($inquiry->fresh()->read_at)->not->toBeNull();

    $this->actingAs($admin)
        ->delete(route('admin.inquiries.destroy', $inquiry))
        ->assertRedirect()
        ->assertSessionHas('success', 'Inquiry deleted.');

    // Mail settings + test email error & success
    $this->actingAs($admin)
        ->post(route('admin.mail-settings.test'), ['test_email' => 'test@example.com'])
        ->assertRedirect()
        ->assertSessionHas('error', 'Please save SMTP host settings before sending a test email.');

    $this->actingAs($admin)
        ->post(route('admin.mail-settings.update'), [
            'enabled' => true,
            'host' => 'smtp.example.com',
            'port' => 587,
            'encryption' => MailEncryption::Tls->value,
            'notify_email' => 'notify@example.com',
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'SMTP mail settings saved successfully.');

    expect(MailSetting::firstOrFail()->encryption)->toBe(MailEncryption::Tls);

    $this->actingAs($admin)
        ->post(route('admin.mail-settings.test'), ['test_email' => 'custom-test@example.com'])
        ->assertRedirect()
        ->assertSessionHas('success', 'Test email sent successfully to custom-test@example.com.');

    $this->actingAs($admin)
        ->post(route('admin.mail-settings.test'), [])
        ->assertRedirect()
        ->assertSessionHas('success', 'Test email sent successfully to notify@example.com.');

    // QR Code page & download
    $this->actingAs($admin)
        ->get(route('admin.qr-code'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/QrCode')->has('qrSvg'));

    $this->actingAs($admin)
        ->get(route('admin.qr-code.svg'))
        ->assertOk()
        ->assertHeader('content-type', 'image/svg+xml');
});
