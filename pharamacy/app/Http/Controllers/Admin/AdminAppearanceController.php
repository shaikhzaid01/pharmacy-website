<?php

namespace App\Http\Controllers\Admin;

use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Models\PharmacySetting;
use App\Services\PharmacyService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminAppearanceController extends Controller
{
    public function __construct(
        protected PharmacyService $pharmacyService,
    ) {}

    public function edit(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', PharmacySetting::class);

            return Inertia::render('Admin/Appearance', $this->pharmacyService->getAppearanceData());
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load appearance settings.', $e, 'admin.dashboard');
        }
    }

    public function updateTheme(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', PharmacySetting::class);

            $validated = $request->validate([
                'theme_preset' => ['required', 'string', 'max:50'],
                'color_primary' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
                'color_secondary' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
                'color_accent' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
                'color_background' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
                'color_surface' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
                'color_text' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            ]);

            $this->pharmacyService->updateTheme($validated);

            return back()->with('success', 'Theme & color palette updated.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update theme.', $e);
        }
    }

    public function updateContents(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', PharmacySetting::class);

            $validated = $request->validate([
                'contents' => ['required', 'array'],
                'contents.*.key' => ['required', 'string'],
                'contents.*.value' => ['nullable', 'string'],
            ]);

            $this->pharmacyService->updateContents($validated['contents']);

            return back()->with('success', 'All website text & labels updated.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update website text.', $e);
        }
    }

    public function updateToggles(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', PharmacySetting::class);

            $validated = $request->validate([
                'section_toggles' => ['required', 'array'],
                'section_toggles.*' => ['boolean'],
            ]);

            $this->pharmacyService->updateToggles($validated['section_toggles']);

            return back()->with('success', 'Section visibility toggles updated.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update section toggles.', $e);
        }
    }

    public function updateHeroBanner(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', PharmacySetting::class);

            $request->validate([
                'hero_banner' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
                'remove_hero_banner' => ['nullable', 'boolean'],
            ]);

            $this->pharmacyService->updateHeroBanner(
                banner: $request->file('hero_banner'),
                removeBanner: $request->boolean('remove_hero_banner'),
            );

            return back()->with('success', 'Hero banner updated.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update hero banner.', $e);
        }
    }
}
