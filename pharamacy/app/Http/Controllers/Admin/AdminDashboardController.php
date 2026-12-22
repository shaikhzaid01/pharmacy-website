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
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminDashboardController extends Controller
{
    public function __construct(
        protected PharmacyService $pharmacyService,
    ) {}

    public function index(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', PharmacySetting::class);

            return Inertia::render('Admin/Dashboard', $this->pharmacyService->getDashboardSummary());
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load admin dashboard.', $e, 'public.home');
        }
    }

    public function togglePublish(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('publish', PharmacySetting::class);

            $settings = $this->pharmacyService->togglePublish();

            return back()->with(
                'success',
                $settings->is_published ? 'Website published successfully!' : 'Website unpublished.',
            );
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to update publish status.', $e);
        }
    }
}
