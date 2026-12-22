<?php

use App\Enums\PharmacistStatus;
use App\Models\License;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function makeLicenseAdmin(): User
{
    return User::create([
        'name' => 'Admin',
        'email' => fake()->unique()->safeEmail(),
        'password' => bcrypt('password'),
        'email_verified_at' => now(),
    ]);
}

function makePharmacySettings(bool $published = false): PharmacySetting
{
    return PharmacySetting::create([
        'pharmacy_name' => 'Care Pharmacy',
        'pharmacy_type' => 'retail',
        'about' => 'Trusted neighborhood pharmacy providing genuine medicines.',
        'address_line_1' => '12 Main Market Road',
        'district_state' => 'Lucknow, UP',
        'pin_code' => '226001',
        'business_hours' => '9 AM - 9 PM',
        'phone' => '9876543210',
        'is_published' => $published,
    ]);
}

test('admin can create, update, promote primary, and delete non-last license', function () {
    $admin = makeLicenseAdmin();
    makePharmacySettings(published: true);

    $this->actingAs($admin)
        ->post(route('admin.licenses.store'), [
            'title' => 'Primary Form 20',
            'license_type' => 'Form 20',
            'license_number' => 'UP-20-001',
            'holder_name' => 'R. Kumar',
            'issuing_authority' => 'FSDA UP',
            'issue_date' => now()->subYear()->toDateString(),
            'expiry_date' => now()->addYears(4)->toDateString(),
            'is_primary' => true,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'License added successfully.');

    $first = License::where('license_number', 'UP-20-001')->firstOrFail();
    expect($first->is_primary)->toBeTrue();

    $this->actingAs($admin)
        ->post(route('admin.licenses.store'), [
            'title' => 'Secondary Form 21',
            'license_type' => 'Form 21',
            'license_number' => 'UP-21-002',
            'holder_name' => 'R. Kumar',
            'issuing_authority' => 'FSDA UP',
            'issue_date' => now()->subYear()->toDateString(),
            'expiry_date' => now()->addYears(4)->toDateString(),
            'is_primary' => true,
        ])
        ->assertRedirect();

    $second = License::where('license_number', 'UP-21-002')->firstOrFail();
    expect($first->fresh()->is_primary)->toBeFalse()
        ->and($second->is_primary)->toBeTrue();

    $this->actingAs($admin)
        ->put(route('admin.licenses.update', $first), [
            'title' => 'Updated Form 20',
            'license_type' => 'Form 20',
            'license_number' => 'UP-20-001',
            'holder_name' => 'R. Kumar',
            'issuing_authority' => 'FSDA UP',
            'issue_date' => now()->subYear()->toDateString(),
            'expiry_date' => now()->addYears(4)->toDateString(),
            'is_primary' => false,
            'is_active' => true,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'License updated successfully.');

    $this->actingAs($admin)
        ->delete(route('admin.licenses.destroy', $first))
        ->assertRedirect()
        ->assertSessionHas('success', 'License deleted.');

    $this->actingAs($admin)
        ->delete(route('admin.licenses.destroy', $second))
        ->assertRedirect()
        ->assertSessionHas('error', 'At least one active license is required for a published website.');

    expect(License::find($second->id))->not->toBeNull();

    $this->actingAs($admin)
        ->get(route('admin.licenses'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Licenses')
            ->has('licenses', 1),
        );
});

test('admin can manage pharmacists with photo upload and cannot delete last appointed pharmacist when published', function () {
    Storage::fake('public');
    $admin = makeLicenseAdmin();
    makePharmacySettings(published: true);

    $this->actingAs($admin)
        ->post(route('admin.pharmacists.store'), [
            'full_name' => 'Priya Sharma',
            'qualification' => 'B.Pharma',
            'registration_number' => 'UPPC/001',
            'registration_authority' => 'UP Pharmacy Council',
            'status' => PharmacistStatus::CurrentlyAppointed->value,
            'photo' => UploadedFile::fake()->image('priya.jpg'),
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Pharmacist added successfully.');

    $pharmacist = Pharmacist::where('registration_number', 'UPPC/001')->firstOrFail();
    $oldPhoto = $pharmacist->photo_path;

    expect($oldPhoto)->not->toBeNull();
    Storage::disk('public')->assertExists($oldPhoto);

    $this->actingAs($admin)
        ->post(route('admin.pharmacists.update', $pharmacist), [
            'full_name' => 'Priya Sharma Updated',
            'qualification' => 'M.Pharma',
            'registration_number' => 'UPPC/001',
            'registration_authority' => 'UP Pharmacy Council',
            'status' => PharmacistStatus::CurrentlyAppointed->value,
            'photo' => UploadedFile::fake()->image('priya-new.png'),
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Pharmacist updated successfully.');

    $pharmacist->refresh();
    Storage::disk('public')->assertMissing($oldPhoto);
    Storage::disk('public')->assertExists($pharmacist->photo_path);

    $this->actingAs($admin)
        ->delete(route('admin.pharmacists.destroy', $pharmacist))
        ->assertRedirect()
        ->assertSessionHas('error', 'At least one currently appointed pharmacist is required for a published website.');

    expect(Pharmacist::find($pharmacist->id))->not->toBeNull();
});
