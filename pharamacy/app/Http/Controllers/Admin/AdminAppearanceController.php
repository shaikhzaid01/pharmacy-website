<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\PublicPharmacyController;
use App\Models\PharmacySetting;
use App\Models\SiteContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AdminAppearanceController extends Controller
{
    public function edit(): Response
    {
        $settings = PharmacySetting::firstOrFail();
        $settings->section_toggles = array_merge(
            PublicPharmacyController::DEFAULT_SECTION_TOGGLES,
            $settings->section_toggles ?? []
        );

        return Inertia::render('Admin/Appearance', [
            'settings' => $settings,
            'contents' => SiteContent::orderBy('group')->orderBy('id')->get(),
        ]);
    }

    public function updateTheme(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'theme_preset' => ['required', 'string', 'max:50'],
            'color_primary' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'color_secondary' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'color_accent' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'color_background' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'color_surface' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'color_text' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        PharmacySetting::firstOrFail()->update($validated + ['info_last_updated_at' => now()]);

        Cache::forget('public_shared_props');

        return back()->with('success', 'Theme & color palette updated.');
    }

    public function updateContents(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'contents' => ['required', 'array'],
            'contents.*.key' => ['required', 'string'],
            'contents.*.value' => ['nullable', 'string'],
        ]);

        foreach ($validated['contents'] as $item) {
            SiteContent::where('key', $item['key'])->update(['value' => $item['value'] ?? '']);
        }

        PharmacySetting::first()?->update(['info_last_updated_at' => now()]);

        Cache::forget('public_shared_props');

        return back()->with('success', 'All website text & labels updated.');
    }

    public function updateToggles(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'section_toggles' => ['required', 'array'],
            'section_toggles.*' => ['boolean'],
        ]);

        $toggles = array_merge(
            PublicPharmacyController::DEFAULT_SECTION_TOGGLES,
            array_map('boolval', $validated['section_toggles'])
        );

        PharmacySetting::firstOrFail()->update([
            'section_toggles' => $toggles,
            'info_last_updated_at' => now(),
        ]);

        Cache::forget('public_shared_props');

        return back()->with('success', 'Section visibility toggles updated.');
    }

    public function updateHeroBanner(Request $request): RedirectResponse
    {
        $request->validate([
            'hero_banner' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_hero_banner' => ['nullable', 'boolean'],
        ]);

        $settings = PharmacySetting::firstOrFail();

        if ($request->boolean('remove_hero_banner') && $settings->hero_banner_path) {
            Storage::disk('public')->delete($settings->hero_banner_path);
            $settings->hero_banner_path = null;
        }

        if ($request->hasFile('hero_banner')) {
            if ($settings->hero_banner_path) {
                Storage::disk('public')->delete($settings->hero_banner_path);
            }
            $settings->hero_banner_path = $request->file('hero_banner')->store('branding', 'public');
        }

        $settings->info_last_updated_at = now();
        $settings->save();

        Cache::forget('public_shared_props');

        return back()->with('success', 'Hero banner updated.');
    }
}
