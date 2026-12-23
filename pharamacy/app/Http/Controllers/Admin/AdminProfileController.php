<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PharmacyType;
use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Models\PharmacySetting;
use App\Services\PharmacyService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminProfileController extends Controller
{
    public function __construct(
        protected PharmacyService $pharmacyService,
    ) {}

    public function edit(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', PharmacySetting::class);

            return Inertia::render('Admin/Profile', [
                'settings' => $this->pharmacyService->getSettingsOrFail(),
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load pharmacy profile.', $e, 'admin.dashboard');
        }
    }

    public function update(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', PharmacySetting::class);

            $validated = $request->validate([
                'pharmacy_name' => ['required', 'string', 'min:3', 'max:120'],
                'pharmacy_type' => ['required', Rule::enum(PharmacyType::class)],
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
                'seo_robots' => ['nullable', 'string', 'max:50'],
                'seo_canonical_url' => ['nullable', 'url', 'max:500'],
                'seo_theme_color' => ['nullable', 'string', 'max:20'],
                'twitter_handle' => ['nullable', 'string', 'max:80'],
                'logo' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
                'favicon' => ['nullable', 'file', 'mimes:png,ico', 'max:512'],
                'og_image' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
                'remove_logo' => ['nullable', 'boolean'],
                'remove_favicon' => ['nullable', 'boolean'],
                'remove_og_image' => ['nullable', 'boolean'],
            ]);

            $this->pharmacyService->updateProfile(
                data: $validated,
                logo: $request->file('logo'),
                favicon: $request->file('favicon'),
                removeLogo: $request->boolean('remove_logo'),
                removeFavicon: $request->boolean('remove_favicon'),
                ogImage: $request->file('og_image'),
                removeOgImage: $request->boolean('remove_og_image'),
            );

            return back()->with('success', 'Pharmacy profile & settings updated successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update pharmacy profile.', $e);
        }
    }
}
