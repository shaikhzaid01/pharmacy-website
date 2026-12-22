<?php

use App\Enums\TeamRole;
use App\Models\ContactInquiry;
use App\Models\License;
use App\Models\MailSetting;
use App\Models\Medicine;
use App\Models\PartnerBrand;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

function createUserWithTeamRole(?TeamRole $role): User
{
    if ($role === null) {
        return User::create([
            'name' => 'Standalone Admin',
            'email' => fake()->unique()->safeEmail(),
            'password' => bcrypt('password'),
            'email_verified_at' => now(),
        ]);
    }

    $user = User::factory()->create();
    $team = Team::factory()->create();
    $team->members()->attach($user, ['role' => $role->value]);
    $user->switchTeam($team);

    return $user->fresh();
}

test('standalone admin and team owners/admins can manage all pharmacy domains', function (?TeamRole $role) {
    $user = createUserWithTeamRole($role);
    $medicine = Medicine::create(['name' => 'Paracetamol', 'availability' => 'in_stock', 'quantity' => 10, 'mrp' => 10]);
    $license = License::create([
        'title' => 'L1',
        'license_type' => 'Form 20',
        'license_number' => 'NUM-'.uniqid(),
        'holder_name' => 'Owner',
        'issuing_authority' => 'FSDA',
        'issue_date' => now()->subMonth(),
        'expiry_date' => now()->addYear(),
        'is_active' => true,
    ]);
    $pharmacist = Pharmacist::create([
        'full_name' => 'Dr. Test',
        'qualification' => 'B.Pharma',
        'registration_number' => 'REG-'.uniqid(),
        'registration_authority' => 'Council',
        'status' => 'currently_appointed',
    ]);
    $brand = PartnerBrand::create(['name' => 'Brand A', 'sort_order' => 1, 'is_active' => true]);
    $inquiry = ContactInquiry::create([
        'name' => 'Patient',
        'contact_info' => '9999999999',
        'subject' => 'Question',
        'message' => 'Hello',
        'status' => 'new',
    ]);

    expect(Gate::forUser($user)->allows('viewAny', Medicine::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('create', Medicine::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('update', $medicine))->toBeTrue()
        ->and(Gate::forUser($user)->allows('delete', $medicine))->toBeTrue()
        ->and(Gate::forUser($user)->allows('import', Medicine::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('create', License::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('update', $license))->toBeTrue()
        ->and(Gate::forUser($user)->allows('delete', $license))->toBeTrue()
        ->and(Gate::forUser($user)->allows('create', Pharmacist::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('update', $pharmacist))->toBeTrue()
        ->and(Gate::forUser($user)->allows('delete', $pharmacist))->toBeTrue()
        ->and(Gate::forUser($user)->allows('update', PharmacySetting::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('publish', PharmacySetting::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('create', PartnerBrand::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('update', $brand))->toBeTrue()
        ->and(Gate::forUser($user)->allows('delete', $brand))->toBeTrue()
        ->and(Gate::forUser($user)->allows('update', $inquiry))->toBeTrue()
        ->and(Gate::forUser($user)->allows('delete', $inquiry))->toBeTrue()
        ->and(Gate::forUser($user)->allows('update', MailSetting::class))->toBeTrue()
        ->and(Gate::forUser($user)->allows('sendTest', MailSetting::class))->toBeTrue();
})->with([
    'standalone admin' => [null],
    'team owner' => [TeamRole::Owner],
    'team admin' => [TeamRole::Admin],
]);

test('team members can view pharmacy resources but cannot mutate them', function () {
    $member = createUserWithTeamRole(TeamRole::Member);
    $medicine = Medicine::create(['name' => 'Cetirizine', 'availability' => 'in_stock', 'quantity' => 5, 'mrp' => 15]);
    $license = License::create([
        'title' => 'L2',
        'license_type' => 'Form 20',
        'license_number' => 'NUM-'.uniqid(),
        'holder_name' => 'Owner',
        'issuing_authority' => 'FSDA',
        'issue_date' => now()->subMonth(),
        'expiry_date' => now()->addYear(),
        'is_active' => true,
    ]);

    expect(Gate::forUser($member)->allows('viewAny', Medicine::class))->toBeTrue()
        ->and(Gate::forUser($member)->allows('view', $medicine))->toBeTrue()
        ->and(Gate::forUser($member)->denies('create', Medicine::class))->toBeTrue()
        ->and(Gate::forUser($member)->denies('update', $medicine))->toBeTrue()
        ->and(Gate::forUser($member)->denies('delete', $medicine))->toBeTrue()
        ->and(Gate::forUser($member)->denies('import', Medicine::class))->toBeTrue()
        ->and(Gate::forUser($member)->denies('create', License::class))->toBeTrue()
        ->and(Gate::forUser($member)->denies('update', $license))->toBeTrue()
        ->and(Gate::forUser($member)->denies('delete', $license))->toBeTrue()
        ->and(Gate::forUser($member)->denies('create', Pharmacist::class))->toBeTrue()
        ->and(Gate::forUser($member)->denies('update', PharmacySetting::class))->toBeTrue()
        ->and(Gate::forUser($member)->denies('publish', PharmacySetting::class))->toBeTrue()
        ->and(Gate::forUser($member)->denies('create', PartnerBrand::class))->toBeTrue()
        ->and(Gate::forUser($member)->denies('update', MailSetting::class))->toBeTrue()
        ->and(Gate::forUser($member)->denies('sendTest', MailSetting::class))->toBeTrue();
});

test('team members can view admin read endpoints but receive 403 on all admin mutations', function () {
    $member = createTeamMemberUser();

    PharmacySetting::create([
        'pharmacy_name' => 'Policy Pharmacy',
        'pharmacy_type' => 'retail',
        'about' => 'Trusted pharmacy policy enforcement test.',
        'address_line_1' => '12 Main Market',
        'district_state' => 'Lucknow, UP',
        'pin_code' => '226001',
        'business_hours' => '9 AM - 9 PM',
        'phone' => '9876543210',
    ]);

    $license = License::create([
        'title' => 'L3',
        'license_type' => 'Form 20',
        'license_number' => 'NUM-'.uniqid(),
        'holder_name' => 'Owner',
        'issuing_authority' => 'FSDA',
        'issue_date' => now()->subMonth(),
        'expiry_date' => now()->addYear(),
        'is_active' => true,
    ]);
    $pharmacist = Pharmacist::create([
        'full_name' => 'Dr. Member Test',
        'qualification' => 'B.Pharma',
        'registration_number' => 'REG-'.uniqid(),
        'registration_authority' => 'Council',
        'status' => 'currently_appointed',
    ]);
    $brand = PartnerBrand::create(['name' => 'Brand Z', 'sort_order' => 1, 'is_active' => true]);
    $inquiry = ContactInquiry::create([
        'name' => 'Caller',
        'contact_info' => '9999999999',
        'subject' => 'Help',
        'message' => 'Hello',
        'status' => 'new',
    ]);

    $this->actingAs($member)->get(route('admin.dashboard'))->assertOk();
    $this->actingAs($member)->get(route('admin.medicines'))->assertOk();
    $this->actingAs($member)->get(route('admin.medicines.sample'))->assertOk();
    $this->actingAs($member)->get(route('admin.licenses'))->assertOk();
    $this->actingAs($member)->get(route('admin.pharmacists'))->assertOk();
    $this->actingAs($member)->get(route('admin.profile'))->assertOk();
    $this->actingAs($member)->get(route('admin.appearance'))->assertOk();
    $this->actingAs($member)->get(route('admin.brands'))->assertOk();
    $this->actingAs($member)->get(route('admin.inquiries'))->assertOk();
    $this->actingAs($member)->get(route('admin.mail-settings'))->assertOk();
    $this->actingAs($member)->get(route('admin.qr-code'))->assertOk();
    $this->actingAs($member)->get(route('admin.qr-code.svg'))->assertOk();

    $this->actingAs($member)->post(route('admin.toggle-publish'))->assertForbidden();
    $this->actingAs($member)->post(route('admin.profile.update'), [])->assertForbidden();
    $this->actingAs($member)->post(route('admin.licenses.store'), [])->assertForbidden();
    $this->actingAs($member)->put(route('admin.licenses.update', $license), [])->assertForbidden();
    $this->actingAs($member)->delete(route('admin.licenses.destroy', $license))->assertForbidden();
    $this->actingAs($member)->post(route('admin.pharmacists.store'), [])->assertForbidden();
    $this->actingAs($member)->post(route('admin.pharmacists.update', $pharmacist), [])->assertForbidden();
    $this->actingAs($member)->delete(route('admin.pharmacists.destroy', $pharmacist))->assertForbidden();
    $this->actingAs($member)->post(route('admin.appearance.theme'), [])->assertForbidden();
    $this->actingAs($member)->post(route('admin.appearance.contents'), [])->assertForbidden();
    $this->actingAs($member)->post(route('admin.appearance.toggles'), [])->assertForbidden();
    $this->actingAs($member)->post(route('admin.appearance.hero-banner'), [])->assertForbidden();
    $this->actingAs($member)->post(route('admin.brands.store'), [])->assertForbidden();
    $this->actingAs($member)->post(route('admin.brands.update', $brand), [])->assertForbidden();
    $this->actingAs($member)->delete(route('admin.brands.destroy', $brand))->assertForbidden();
    $this->actingAs($member)->post(route('admin.who-we-are.update'), [])->assertForbidden();
    $this->actingAs($member)->patch(route('admin.inquiries.update', $inquiry), [])->assertForbidden();
    $this->actingAs($member)->delete(route('admin.inquiries.destroy', $inquiry))->assertForbidden();
    $this->actingAs($member)->post(route('admin.mail-settings.update'), [])->assertForbidden();
    $this->actingAs($member)->post(route('admin.mail-settings.test'), [])->assertForbidden();
});
