<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Availability;
use App\Enums\ScheduleType;
use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Models\Medicine;
use App\Services\MedicineService;
use App\Services\PharmacyService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminMedicineController extends Controller
{
    public function __construct(
        protected MedicineService $medicineService,
        protected PharmacyService $pharmacyService,
    ) {}

    public function index(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', Medicine::class);

            $search = $request->string('q')->trim()->toString();
            $availability = $request->string('availability')->toString();

            return Inertia::render('Admin/Medicines', [
                'medicines' => $this->medicineService->listForAdmin($search, $availability),
                'filters' => $request->only(['q', 'availability']),
                'settings' => $this->pharmacyService->getSettings(),
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load medicines.', $e, 'admin.dashboard');
        }
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('create', Medicine::class);

            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'brand_name' => ['nullable', 'string', 'max:255'],
                'generic_name' => ['nullable', 'string', 'max:255'],
                'manufacturer' => ['nullable', 'string', 'max:255'],
                'category' => ['nullable', 'string', 'max:120'],
                'dosage_form' => ['nullable', 'string', 'max:100'],
                'pack_size' => ['nullable', 'string', 'max:100'],
                'schedule_type' => ['nullable', Rule::enum(ScheduleType::class)],
                'availability' => ['required', Rule::enum(Availability::class)],
                'quantity' => ['required', 'integer', 'min:0'],
                'mrp' => ['required', 'numeric', 'min:0'],
                'purchase_rate' => ['nullable', 'numeric', 'min:0'],
            ]);

            $this->medicineService->create($validated);

            return back()->with('success', 'Medicine added successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to add medicine.', $e);
        }
    }

    public function update(Request $request, Medicine $medicine): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', $medicine);

            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'brand_name' => ['nullable', 'string', 'max:255'],
                'generic_name' => ['nullable', 'string', 'max:255'],
                'manufacturer' => ['nullable', 'string', 'max:255'],
                'category' => ['nullable', 'string', 'max:120'],
                'dosage_form' => ['nullable', 'string', 'max:100'],
                'pack_size' => ['nullable', 'string', 'max:100'],
                'schedule_type' => ['nullable', Rule::enum(ScheduleType::class)],
                'availability' => ['required', Rule::enum(Availability::class)],
                'quantity' => ['required', 'integer', 'min:0'],
                'mrp' => ['required', 'numeric', 'min:0'],
                'purchase_rate' => ['nullable', 'numeric', 'min:0'],
            ]);

            $this->medicineService->update($medicine, $validated);

            return back()->with('success', 'Medicine updated successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update medicine.', $e);
        }
    }

    public function destroy(Request $request, Medicine $medicine): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('delete', $medicine);

            $this->medicineService->delete($medicine);

            return back()->with('success', 'Medicine deleted.');
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to delete medicine.', $e);
        }
    }

    public function importCsv(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('import', Medicine::class);

            $request->validate([
                'csv_file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
            ]);

            $file = $request->file('csv_file');

            if ($file === null) {
                return back()->with('error', 'CSV file is required.');
            }

            $imported = $this->medicineService->importCsv($file);

            return back()->with('success', "Imported/updated {$imported} medicines successfully.");
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to import CSV.', $e);
        }
    }

    public function sampleCsv(Request $request): HttpResponse|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', Medicine::class);

            return response($this->medicineService->generateSampleCsv(), 200, [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="medicines-sample.csv"',
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to generate sample CSV.', $e, 'admin.medicines');
        }
    }
}
