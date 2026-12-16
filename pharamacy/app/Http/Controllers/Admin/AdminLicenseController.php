<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\License;
use App\Models\PharmacySetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminLicenseController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Licenses', [
            'licenses' => License::orderByDesc('is_primary')->orderByDesc('id')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'license_type' => ['required', 'string', 'max:50'],
            'license_number' => ['required', 'string', 'max:100', 'unique:licenses,license_number'],
            'holder_name' => ['required', 'string', 'max:120'],
            'issuing_authority' => ['required', 'string', 'max:255'],
            'issue_date' => ['required', 'date', 'before_or_equal:today'],
            'expiry_date' => ['required', 'date', 'after:issue_date'],
            'is_primary' => ['boolean'],
        ]);

        if (! empty($validated['is_primary'])) {
            License::query()->update(['is_primary' => false]);
        }

        License::create($validated + ['is_active' => true]);
        PharmacySetting::first()?->update(['info_last_updated_at' => now()]);

        return back()->with('success', 'License added successfully.');
    }

    public function update(Request $request, License $license): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'license_type' => ['required', 'string', 'max:50'],
            'license_number' => ['required', 'string', 'max:100', 'unique:licenses,license_number,' . $license->id],
            'holder_name' => ['required', 'string', 'max:120'],
            'issuing_authority' => ['required', 'string', 'max:255'],
            'issue_date' => ['required', 'date', 'before_or_equal:today'],
            'expiry_date' => ['required', 'date', 'after:issue_date'],
            'is_primary' => ['boolean'],
            'is_active' => ['boolean'],
        ]);

        if (! empty($validated['is_primary'])) {
            License::where('id', '!=', $license->id)->update(['is_primary' => false]);
        }

        $license->update($validated);
        PharmacySetting::first()?->update(['info_last_updated_at' => now()]);

        return back()->with('success', 'License updated successfully.');
    }

    public function destroy(License $license): RedirectResponse
    {
        $settings = PharmacySetting::first();
        if ($settings?->is_published && License::where('is_active', true)->count() <= 1 && $license->is_active) {
            return back()->with('error', 'At least one active license is required for a published website.');
        }

        $license->delete();
        $settings?->update(['info_last_updated_at' => now()]);

        return back()->with('success', 'License deleted.');
    }
}
