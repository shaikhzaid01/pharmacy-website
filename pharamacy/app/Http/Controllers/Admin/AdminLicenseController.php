<?php

namespace App\Http\Controllers\Admin;

use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Models\License;
use App\Services\LicenseService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminLicenseController extends Controller
{
    public function __construct(
        protected LicenseService $licenseService,
    ) {}

    public function index(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', License::class);

            return Inertia::render('Admin/Licenses', [
                'licenses' => $this->licenseService->allOrdered(),
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load licenses.', $e, 'admin.dashboard');
        }
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('create', License::class);

            $validated = $request->validate([
                'title' => ['required', 'string', 'max:120'],
                'license_type' => ['required', 'string', 'max:50'],
                'license_number' => ['required', 'string', 'max:100', 'unique:licenses,license_number'],
                'holder_name' => ['required', 'string', 'max:120'],
                'issuing_authority' => ['required', 'string', 'max:255'],
                'issue_date' => ['required', 'date', 'before_or_equal:today'],
                'expiry_date' => ['required', 'date', 'after:issue_date'],
                'is_primary' => ['boolean'],
                'certificate' => ['nullable', 'file', 'mimes:pdf,png,jpg,jpeg,webp', 'max:5120'],
            ]);

            $this->licenseService->create($validated, $request->file('certificate'));

            return back()->with('success', 'License added successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to add license.', $e);
        }
    }

    public function update(Request $request, License $license): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', $license);

            $validated = $request->validate([
                'title' => ['required', 'string', 'max:120'],
                'license_type' => ['required', 'string', 'max:50'],
                'license_number' => ['required', 'string', 'max:100', 'unique:licenses,license_number,'.$license->id],
                'holder_name' => ['required', 'string', 'max:120'],
                'issuing_authority' => ['required', 'string', 'max:255'],
                'issue_date' => ['required', 'date', 'before_or_equal:today'],
                'expiry_date' => ['required', 'date', 'after:issue_date'],
                'is_primary' => ['boolean'],
                'is_active' => ['boolean'],
                'certificate' => ['nullable', 'file', 'mimes:pdf,png,jpg,jpeg,webp', 'max:5120'],
                'remove_certificate' => ['nullable', 'boolean'],
            ]);

            $this->licenseService->update(
                $license,
                $validated,
                $request->file('certificate'),
                $request->boolean('remove_certificate'),
            );

            return back()->with('success', 'License updated successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update license.', $e);
        }
    }

    public function destroy(Request $request, License $license): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('delete', $license);

            $this->licenseService->delete($license);

            return back()->with('success', 'License deleted.');
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to delete license.', $e);
        }
    }
}
