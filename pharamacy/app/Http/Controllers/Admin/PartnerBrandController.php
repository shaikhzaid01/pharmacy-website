<?php

namespace App\Http\Controllers\Admin;

use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Models\PartnerBrand;
use App\Models\PharmacySetting;
use App\Services\PartnerBrandService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class PartnerBrandController extends Controller
{
    public function __construct(
        protected PartnerBrandService $brandService,
    ) {}

    public function index(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', PartnerBrand::class);

            return Inertia::render('Admin/Brands', $this->brandService->getAdminIndexData());
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load partner brands.', $e, 'admin.dashboard');
        }
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('create', PartnerBrand::class);

            $data = $request->validate([
                'name' => ['required', 'string', 'max:120'],
                'website_url' => ['nullable', 'url', 'max:255'],
                'sort_order' => ['nullable', 'integer', 'min:0'],
                'is_active' => ['nullable', 'boolean'],
                'logo' => ['nullable', 'image', 'max:2048'],
            ]);

            $this->brandService->create($data, $request->file('logo'));

            return back()->with('success', 'Partner brand added successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to add partner brand.', $e);
        }
    }

    public function update(Request $request, PartnerBrand $brand): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', $brand);

            $data = $request->validate([
                'name' => ['required', 'string', 'max:120'],
                'website_url' => ['nullable', 'url', 'max:255'],
                'sort_order' => ['nullable', 'integer', 'min:0'],
                'is_active' => ['nullable', 'boolean'],
                'logo' => ['nullable', 'image', 'max:2048'],
            ]);

            $this->brandService->update($brand, $data, $request->file('logo'));

            return back()->with('success', 'Partner brand updated.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update partner brand.', $e);
        }
    }

    public function destroy(Request $request, PartnerBrand $brand): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('delete', $brand);

            $this->brandService->delete($brand);

            return back()->with('success', 'Partner brand removed.');
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to remove partner brand.', $e);
        }
    }

    public function updateWhoWeAre(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', PharmacySetting::class);

            $data = $request->validate([
                'who_we_are_eyebrow' => ['nullable', 'string', 'max:80'],
                'who_we_are_title' => ['nullable', 'string', 'max:160'],
                'who_we_are_lead' => ['nullable', 'string', 'max:500'],
                'who_we_are_body' => ['nullable', 'string', 'max:1500'],
                'who_we_are_cta_text' => ['nullable', 'string', 'max:60'],
                'who_we_are_cta_href' => ['nullable', 'string', 'max:255'],
                'who_we_are_check_1' => ['nullable', 'string', 'max:80'],
                'who_we_are_check_2' => ['nullable', 'string', 'max:80'],
                'who_we_are_check_3' => ['nullable', 'string', 'max:80'],
                'who_we_are_check_4' => ['nullable', 'string', 'max:80'],
                'who_we_are_image' => ['nullable', 'image', 'max:4096'],
            ]);

            $this->brandService->updateWhoWeAre($data, $request->file('who_we_are_image'));

            return back()->with('success', 'Who We Are section updated.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update Who We Are section.', $e);
        }
    }
}
