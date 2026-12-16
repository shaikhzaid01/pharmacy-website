<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\License;
use App\Models\Medicine;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(): Response
    {
        $settings = PharmacySetting::first();
        $primaryLicense = License::where('is_active', true)->orderByDesc('is_primary')->first();
        $activePharmacistsCount = Pharmacist::where('status', 'currently_appointed')->count();
        $totalMedicinesCount = Medicine::count();
        $expiringLicenses = License::where('is_active', true)
            ->whereDate('expiry_date', '<=', now()->addDays(30))
            ->get();

        $stockDaysOld = $settings?->stock_last_updated_at
            ? (int) $settings->stock_last_updated_at->diffInDays(now())
            : null;

        return Inertia::render('Admin/Dashboard', [
            'settings' => $settings,
            'primaryLicense' => $primaryLicense,
            'activePharmacistsCount' => $activePharmacistsCount,
            'totalMedicinesCount' => $totalMedicinesCount,
            'expiringLicenses' => $expiringLicenses,
            'stockDaysOld' => $stockDaysOld,
        ]);
    }

    public function togglePublish(): RedirectResponse
    {
        $settings = PharmacySetting::firstOrFail();

        if (! $settings->is_published) {
            $errors = [];
            if (empty($settings->pharmacy_name) || empty($settings->address_line_1) || empty($settings->phone)) {
                $errors[] = 'Complete Pharmacy Profile & Premises first.';
            }
            if (License::where('is_active', true)->count() < 1) {
                $errors[] = 'At least 1 active license is required to publish.';
            }
            if (Pharmacist::where('status', 'currently_appointed')->count() < 1) {
                $errors[] = 'At least 1 currently appointed pharmacist is required to publish.';
            }

            if (! empty($errors)) {
                return back()->with('error', implode(' ', $errors));
            }
        }

        $settings->update([
            'is_published' => ! $settings->is_published,
            'info_last_updated_at' => now(),
        ]);

        return back()->with('success', $settings->is_published ? 'Website published successfully!' : 'Website unpublished.');
    }
}
