<?php

namespace App\Http\Controllers\Admin;

use App\Enums\InquiryStatus;
use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Models\ContactInquiry;
use App\Services\InquiryService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminInquiryController extends Controller
{
    public function __construct(
        protected InquiryService $inquiryService,
    ) {}

    public function index(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', ContactInquiry::class);

            $status = $request->string('status')->toString();
            $search = $request->string('q')->trim()->toString();

            $result = $this->inquiryService->listForAdmin($status, $search);

            return Inertia::render('Admin/Inquiries', [
                'inquiries' => $result['inquiries'],
                'filters' => $request->only(['status', 'q']),
                'counts' => $result['counts'],
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load inquiries.', $e, 'admin.dashboard');
        }
    }

    public function update(Request $request, ContactInquiry $inquiry): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', $inquiry);

            $validated = $request->validate([
                'status' => ['required', Rule::enum(InquiryStatus::class)],
                'admin_notes' => ['nullable', 'string', 'max:2000'],
            ]);

            $this->inquiryService->update($inquiry, $validated);

            return back()->with('success', 'Inquiry updated.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update inquiry.', $e);
        }
    }

    public function destroy(Request $request, ContactInquiry $inquiry): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('delete', $inquiry);

            $this->inquiryService->delete($inquiry);

            return back()->with('success', 'Inquiry deleted.');
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to delete inquiry.', $e);
        }
    }
}
