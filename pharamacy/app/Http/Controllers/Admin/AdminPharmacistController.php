<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AdminPharmacistController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Pharmacists', [
            'pharmacists' => Pharmacist::orderByDesc('id')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'qualification' => ['required', 'string', 'max:100'],
            'specialization' => ['nullable', 'string', 'max:255'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:80'],
            'duty_schedule' => ['nullable', 'string', 'max:255'],
            'registration_number' => ['required', 'string', 'max:100', 'unique:pharmacists,registration_number'],
            'registration_authority' => ['required', 'string', 'max:255'],
            'status' => ['required', 'in:currently_appointed,inactive'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('photo')) {
            $validated['photo_path'] = $request->file('photo')->store('pharmacists', 'public');
        }

        unset($validated['photo']);
        Pharmacist::create($validated);
        PharmacySetting::first()?->update(['info_last_updated_at' => now()]);

        return back()->with('success', 'Pharmacist added successfully.');
    }

    public function update(Request $request, Pharmacist $pharmacist): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'qualification' => ['required', 'string', 'max:100'],
            'specialization' => ['nullable', 'string', 'max:255'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:80'],
            'duty_schedule' => ['nullable', 'string', 'max:255'],
            'registration_number' => ['required', 'string', 'max:100', 'unique:pharmacists,registration_number,' . $pharmacist->id],
            'registration_authority' => ['required', 'string', 'max:255'],
            'status' => ['required', 'in:currently_appointed,inactive'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('photo')) {
            if ($pharmacist->photo_path) {
                Storage::disk('public')->delete($pharmacist->photo_path);
            }
            $validated['photo_path'] = $request->file('photo')->store('pharmacists', 'public');
        }

        unset($validated['photo']);
        $pharmacist->update($validated);
        PharmacySetting::first()?->update(['info_last_updated_at' => now()]);

        return back()->with('success', 'Pharmacist updated successfully.');
    }

    public function destroy(Pharmacist $pharmacist): RedirectResponse
    {
        $settings = PharmacySetting::first();
        if ($settings?->is_published && Pharmacist::where('status', 'currently_appointed')->count() <= 1 && $pharmacist->status === 'currently_appointed') {
            return back()->with('error', 'At least one currently appointed pharmacist is required for a published website.');
        }

        if ($pharmacist->photo_path) {
            Storage::disk('public')->delete($pharmacist->photo_path);
        }

        $pharmacist->delete();
        $settings?->update(['info_last_updated_at' => now()]);

        return back()->with('success', 'Pharmacist deleted.');
    }
}
