<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Availability;
use App\Enums\ScheduleType;
use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Jobs\ImportMedicinesJob;
use App\Models\Medicine;
use App\Services\MedicineService;
use App\Services\PharmacyService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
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
                'lastImportBackup' => $request->user() !== null
                    ? $this->medicineService->getLastImportBackupSummary((int) $request->user()->id)
                    : null,
                'activeImportJob' => $request->user() !== null
                    ? Cache::get(ImportMedicinesJob::statusCacheKey((int) $request->user()->id))
                    : null,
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

    public function previewImport(Request $request): JsonResponse|RedirectResponse
    {
        try {
            $this->authorize('import', Medicine::class);

            $request->validate([
                'csv_file' => ['required', 'file', 'extensions:csv,txt,xlsx', 'max:10240'],
            ]);

            $file = $request->file('csv_file');

            if ($file === null) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please select a CSV or Excel (.xlsx) file.',
                ], 422);
            }

            return response()->json([
                'success' => true,
                'data' => $this->medicineService->previewImport($file),
            ]);
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to read uploaded file.', $e);
        }
    }

    public function importCsv(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('import', Medicine::class);

            $request->validate([
                'csv_file' => ['required', 'file', 'extensions:csv,txt,xlsx', 'max:10240'],
                'mapping' => ['nullable'],
                'mrp_fallback_mode' => ['nullable', 'in:zero,markup'],
                'mrp_markup_percent' => ['nullable', 'numeric', 'min:0', 'max:500'],
                'run_in_background' => ['nullable', 'boolean'],
            ]);

            $file = $request->file('csv_file');

            if ($file === null) {
                return back()->with('error', 'CSV file is required.');
            }

            $columnMapping = null;
            $rawMapping = $request->input('mapping');

            if (is_string($rawMapping) && trim($rawMapping) !== '') {
                $decoded = json_decode($rawMapping, true);
                if (is_array($decoded)) {
                    $columnMapping = [];
                    foreach ($decoded as $key => $value) {
                        $columnMapping[(string) $key] = is_numeric($value) ? (int) $value : null;
                    }
                }
            } elseif (is_array($rawMapping)) {
                $columnMapping = [];
                foreach ($rawMapping as $key => $value) {
                    $columnMapping[(string) $key] = is_numeric($value) ? (int) $value : null;
                }
            }

            $mrpFallbackMode = $request->string('mrp_fallback_mode')->toString() ?: 'zero';
            $mrpMarkupPercent = (float) $request->input('mrp_markup_percent', 0);
            $backupUserId = $request->user() !== null ? (int) $request->user()->id : null;

            if ($request->boolean('run_in_background') && $backupUserId !== null) {
                $extension = strtolower($file->getClientOriginalExtension());
                $relativePath = 'imports/'.Str::uuid()->toString().'.'.$extension;
                Storage::disk('local')->put($relativePath, (string) file_get_contents((string) $file->getRealPath()));
                $fullPath = Storage::disk('local')->path($relativePath);

                Cache::put(ImportMedicinesJob::statusCacheKey($backupUserId), [
                    'status' => 'queued',
                    'file_name' => $file->getClientOriginalName(),
                    'progress' => 0,
                    'processed' => 0,
                    'total' => 0,
                    'message' => "Queued '{$file->getClientOriginalName()}' for background import (starts within ~1 min)...",
                    'updated_at' => now()->toIso8601String(),
                ], now()->addHours(2));

                ImportMedicinesJob::dispatch(
                    storedPath: $fullPath,
                    originalName: $file->getClientOriginalName(),
                    extension: $extension,
                    userId: $backupUserId,
                    columnMapping: $columnMapping,
                    mrpFallbackMode: $mrpFallbackMode,
                    mrpMarkupPercent: $mrpMarkupPercent,
                );

                return back()->with('success', "Queued '{$file->getClientOriginalName()}' for background import. You can continue working while it runs.");
            }

            $skipped = 0;
            $estimatedMrpCount = 0;
            $backupSkipped = false;
            $imported = $this->medicineService->importCsv(
                file: $file,
                skipped: $skipped,
                columnMapping: $columnMapping,
                mrpFallbackMode: $mrpFallbackMode,
                mrpMarkupPercent: $mrpMarkupPercent,
                backupUserId: $backupUserId,
                estimatedMrpCount: $estimatedMrpCount,
                backupSkipped: $backupSkipped,
            );

            $message = "Imported/updated {$imported} medicines successfully.";
            if ($estimatedMrpCount > 0) {
                $pct = rtrim(rtrim(number_format($mrpMarkupPercent, 2, '.', ''), '0'), '.');
                $message .= " ({$estimatedMrpCount} missing MRP estimated at PTR +{$pct}%.)";
            }
            if ($skipped > 0) {
                $message .= " ({$skipped} row".($skipped === 1 ? '' : 's').' skipped.)';
            }
            if ($backupSkipped) {
                $message .= ' (Rollback snapshot skipped for >5,000 rows.)';
            }

            return back()->with('success', $message);
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to import CSV. No changes were saved.', $e);
        }
    }

    public function importStatus(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Medicine::class);

        $user = $request->user();
        $status = $user !== null ? Cache::get(ImportMedicinesJob::statusCacheKey((int) $user->id)) : null;

        return response()->json([
            'success' => true,
            'data' => is_array($status) ? $status : null,
        ]);
    }

    public function rollbackImport(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('import', Medicine::class);

            $user = $request->user();
            if ($user === null) {
                throw new AuthorizationException('Authentication required.');
            }

            $result = $this->medicineService->rollbackLastImport((int) $user->id);

            return back()->with(
                'success',
                "Rolled back '{$result['file_name']}': removed {$result['deleted_count']} added and restored {$result['restored_count']} updated medicines.",
            );
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to roll back last import.', $e);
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
