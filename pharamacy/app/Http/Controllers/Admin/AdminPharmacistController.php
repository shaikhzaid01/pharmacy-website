<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PharmacistStatus;
use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Models\Pharmacist;
use App\Services\PharmacistService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminPharmacistController extends Controller
{
    public function __construct(
        protected PharmacistService $pharmacistService,
    ) {}

    public function index(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', Pharmacist::class);

            return Inertia::render('Admin/Pharmacists', [
                'pharmacists' => $this->pharmacistService->allOrdered(),
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load pharmacists.', $e, 'admin.dashboard');
        }
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('create', Pharmacist::class);

            $validated = $request->validate([
                'full_name' => ['required', 'string', 'max:120'],
                'qualification' => ['required', 'string', 'max:100'],
                'specialization' => ['nullable', 'string', 'max:255'],
                'experience_years' => ['nullable', 'integer', 'min:0', 'max:80'],
                'duty_schedule' => ['nullable', 'string', 'max:255'],
                'registration_number' => ['required', 'string', 'max:100', 'unique:pharmacists,registration_number'],
                'registration_authority' => ['required', 'string', 'max:255'],
                'status' => ['required', Rule::enum(PharmacistStatus::class)],
                'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
                'certificate' => ['nullable', 'file', 'mimes:pdf,png,jpg,jpeg,webp', 'max:5120'],
            ]);

            $this->pharmacistService->create(
                $validated,
                $request->file('photo'),
                $request->file('certificate'),
            );

            return back()->with('success', 'Pharmacist added successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to add pharmacist.', $e);
        }
    }

    public function update(Request $request, Pharmacist $pharmacist): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', $pharmacist);

            $validated = $request->validate([
                'full_name' => ['required', 'string', 'max:120'],
                'qualification' => ['required', 'string', 'max:100'],
                'specialization' => ['nullable', 'string', 'max:255'],
                'experience_years' => ['nullable', 'integer', 'min:0', 'max:80'],
                'duty_schedule' => ['nullable', 'string', 'max:255'],
                'registration_number' => ['required', 'string', 'max:100', 'unique:pharmacists,registration_number,'.$pharmacist->id],
                'registration_authority' => ['required', 'string', 'max:255'],
                'status' => ['required', Rule::enum(PharmacistStatus::class)],
                'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
                'certificate' => ['nullable', 'file', 'mimes:pdf,png,jpg,jpeg,webp', 'max:5120'],
                'remove_certificate' => ['nullable', 'boolean'],
            ]);

            $this->pharmacistService->update(
                $pharmacist,
                $validated,
                $request->file('photo'),
                $request->file('certificate'),
                $request->boolean('remove_certificate'),
            );

            return back()->with('success', 'Pharmacist updated successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update pharmacist.', $e);
        }
    }

    public function destroy(Request $request, Pharmacist $pharmacist): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('delete', $pharmacist);

            $this->pharmacistService->delete($pharmacist);

            return back()->with('success', 'Pharmacist deleted.');
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to delete pharmacist.', $e);
        }
    }
}
