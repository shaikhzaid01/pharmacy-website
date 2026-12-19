<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PharmacySetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AdminProfileController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('Admin/Profile', [
            'settings' => PharmacySetting::firstOrFail(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $settings = PharmacySetting::firstOrFail();

        $validated = $request->validate([
            'pharmacy_name' => ['required', 'string', 'min:3', 'max:120'],
            'pharmacy_type' => ['required', 'in:retail,hospital'],
            'about' => ['required', 'string', 'min:20', 'max:1000'],
            'address_line_1' => ['required', 'string', 'max:255'],
            'address_line_2' => ['nullable', 'string', 'max:255'],
            'district_state' => ['required', 'string', 'max:120'],
            'pin_code' => ['required', 'regex:/^[1-9][0-9]{5}$/'],
            'business_hours' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20'],
            'whatsapp_number' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'map_url' => ['nullable', 'url', 'max:500'],
            'emergency_notice' => ['nullable', 'string', 'max:255'],
            'show_purchase_rate' => ['boolean'],
            'cold_chain_certified' => ['boolean'],
            'grievance_officer_name' => ['nullable', 'string', 'max:120'],
            'grievance_officer_email' => ['nullable', 'email', 'max:255'],
            'grievance_officer_phone' => ['nullable', 'string', 'max:20'],
            'grievance_officer_address' => ['nullable', 'string', 'max:255'],
            'privacy_policy_content' => ['nullable', 'string'],
            'terms_content' => ['nullable', 'string'],
            'seo_title' => ['nullable', 'string', 'max:160'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'seo_keywords' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
            'favicon' => ['nullable', 'file', 'mimes:png,svg,ico', 'max:512'],
            'remove_logo' => ['nullable', 'boolean'],
            'remove_favicon' => ['nullable', 'boolean'],
        ]);

        if ($request->boolean('remove_logo') && $settings->logo_path) {
            Storage::disk('public')->delete($settings->logo_path);
            $validated['logo_path'] = null;
        }

        if ($request->hasFile('logo')) {
            if ($settings->logo_path) {
                Storage::disk('public')->delete($settings->logo_path);
            }
            $validated['logo_path'] = $request->file('logo')->store('branding', 'public');
        }

        if ($request->boolean('remove_favicon') && $settings->favicon_path) {
            Storage::disk('public')->delete($settings->favicon_path);
            $validated['favicon_path'] = null;
        }

        if ($request->hasFile('favicon')) {
            if ($settings->favicon_path) {
                Storage::disk('public')->delete($settings->favicon_path);
            }
            $validated['favicon_path'] = $request->file('favicon')->store('branding', 'public');
        }

        unset($validated['logo'], $validated['favicon'], $validated['remove_logo'], $validated['remove_favicon']);
        $validated['info_last_updated_at'] = now();

        $settings->update($validated);
        Cache::forget('public_shared_props');

        return back()->with('success', 'Pharmacy profile & settings updated successfully.');
    }
}
