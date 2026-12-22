<?php

use App\Enums\Availability;
use App\Enums\ScheduleType;
use App\Enums\TeamRole;
use App\Models\Medicine;
use App\Models\PharmacySetting;
use App\Models\Team;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;

function createPharmacyAdmin(): User
{
    return User::create([
        'name' => 'Pharmacy Admin',
        'email' => fake()->unique()->safeEmail(),
        'password' => bcrypt('password'),
        'email_verified_at' => now(),
    ]);
}

function createTeamMemberUser(): User
{
    $user = User::factory()->create();
    $team = Team::factory()->create();
    $team->members()->attach($user, ['role' => TeamRole::Member->value]);
    $user->switchTeam($team);

    return $user->fresh();
}

function seedBaseSettings(bool $published = false): PharmacySetting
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

test('guests are redirected to admin login from medicines index', function () {
    $this->get(route('admin.medicines'))
        ->assertRedirect(route('admin.login'));
});

test('admin can view and filter medicines', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    Medicine::create([
        'name' => 'Paracetamol 500mg',
        'brand_name' => 'Calpol',
        'availability' => Availability::InStock->value,
        'quantity' => 50,
        'mrp' => 30.00,
    ]);
    Medicine::create([
        'name' => 'Cetirizine 10mg',
        'brand_name' => 'Okacet',
        'availability' => Availability::LowStock->value,
        'quantity' => 4,
        'mrp' => 20.00,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.medicines', ['q' => 'Calpol', 'availability' => 'in_stock']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Medicines')
            ->has('medicines.data', 1)
            ->where('medicines.data.0.name', 'Paracetamol 500mg'),
        );
});

test('admin can create, update, and delete a medicine and updates stock timestamp', function () {
    $admin = createPharmacyAdmin();
    $settings = seedBaseSettings();

    $this->actingAs($admin)
        ->post(route('admin.medicines.store'), [
            'name' => 'Amoxicillin 500mg',
            'brand_name' => 'Mox',
            'schedule_type' => ScheduleType::ScheduleH1->value,
            'availability' => Availability::InStock->value,
            'quantity' => 35,
            'mrp' => 110.50,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Medicine added successfully.');

    $medicine = Medicine::where('name', 'Amoxicillin 500mg')->firstOrFail();

    expect($medicine->availability)->toBe(Availability::InStock)
        ->and($medicine->schedule_type)->toBe(ScheduleType::ScheduleH1)
        ->and($settings->fresh()->stock_last_updated_at)->not->toBeNull();

    $this->actingAs($admin)
        ->put(route('admin.medicines.update', $medicine), [
            'name' => 'Amoxicillin 500mg Cap',
            'availability' => Availability::LowStock->value,
            'quantity' => 5,
            'mrp' => 115.00,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Medicine updated successfully.');

    expect($medicine->fresh()->name)->toBe('Amoxicillin 500mg Cap')
        ->and($medicine->fresh()->availability)->toBe(Availability::LowStock);

    $this->actingAs($admin)
        ->delete(route('admin.medicines.destroy', $medicine))
        ->assertRedirect()
        ->assertSessionHas('success', 'Medicine deleted.');

    expect(Medicine::find($medicine->id))->toBeNull();
});

test('store medicine validates required fields and invalid enum values', function () {
    $admin = createPharmacyAdmin();

    $this->actingAs($admin)
        ->post(route('admin.medicines.store'), [
            'name' => '',
            'availability' => 'invalid_state',
            'quantity' => -1,
            'mrp' => -5,
        ])
        ->assertSessionHasErrors(['name', 'availability', 'quantity', 'mrp']);
});

test('team member is forbidden from mutating medicines', function () {
    $member = createTeamMemberUser();

    $this->actingAs($member)
        ->post(route('admin.medicines.store'), [
            'name' => 'Blocked Drug',
            'availability' => 'in_stock',
            'quantity' => 10,
            'mrp' => 10,
        ])
        ->assertForbidden();
});

test('admin can import medicines from csv and rejects empty csv', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $csv = "name,brand_name,generic_name,manufacturer,availability,quantity,mrp,purchase_rate\n"
        ."Ibuprofen 400mg,Brufen,Ibuprofen,Abbott,,25,28.00,19.00\n"
        ."ORS Sachet,Electral,ORS,FDC,,0,22.00,\n";

    $file = UploadedFile::fake()->createWithContent('medicines.csv', $csv);

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), ['csv_file' => $file])
        ->assertRedirect()
        ->assertSessionHas('success', 'Imported/updated 2 medicines successfully.');

    expect(Medicine::where('name', 'Ibuprofen 400mg')->firstOrFail()->availability)->toBe(Availability::InStock)
        ->and(Medicine::where('name', 'ORS Sachet')->firstOrFail()->availability)->toBe(Availability::OutOfStock);

    $emptyFile = UploadedFile::fake()->createWithContent('empty.csv', '');

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), ['csv_file' => $emptyFile])
        ->assertRedirect()
        ->assertSessionHas('error', 'CSV file is empty.');

    $this->actingAs($admin)
        ->postJson(route('admin.medicines.import'), ['csv_file' => $emptyFile])
        ->assertStatus(422)
        ->assertJson([
            'success' => false,
            'message' => 'CSV file is empty.',
        ]);
});

test('admin can download sample csv', function () {
    $admin = createPharmacyAdmin();

    $response = $this->actingAs($admin)->get(route('admin.medicines.sample'));

    $response->assertOk()
        ->assertHeader('content-type', 'text/csv; charset=UTF-8');

    expect($response->getContent())->toContain('Paracetamol 500mg Tab');
});
