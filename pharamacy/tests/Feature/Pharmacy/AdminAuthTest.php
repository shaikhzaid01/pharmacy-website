<?php

use App\Models\PharmacySetting;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('admin login page renders for guests and redirects authenticated users to dashboard', function () {
    PharmacySetting::create([
        'pharmacy_name' => 'Auth Pharmacy',
        'pharmacy_type' => 'retail',
        'about' => 'Trusted neighborhood pharmacy.',
        'address_line_1' => '10 Road',
        'district_state' => 'Lucknow',
        'pin_code' => '226001',
        'business_hours' => '9-9',
        'phone' => '9876543210',
    ]);

    $this->get(route('admin.login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Login')
            ->has('pharmacyTheme'),
        );

    $admin = User::create([
        'name' => 'Admin',
        'email' => 'admin@example.com',
        'password' => bcrypt('Secret@123'),
        'email_verified_at' => now(),
    ]);

    $this->actingAs($admin)
        ->get(route('admin.login'))
        ->assertRedirect(route('admin.dashboard'));
});

test('admin can log in with valid credentials, fails with invalid password, and can log out', function () {
    $admin = User::create([
        'name' => 'Admin',
        'email' => 'admin@example.com',
        'password' => bcrypt('Secret@123'),
        'email_verified_at' => now(),
    ]);

    $this->post(route('admin.login.submit'), [
        'email' => 'admin@example.com',
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();

    $this->post(route('admin.login.submit'), [
        'email' => 'admin@example.com',
        'password' => 'Secret@123',
    ])->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticatedAs($admin);

    $this->post(route('admin.logout'))
        ->assertRedirect(route('admin.login'));

    $this->assertGuest();
});
