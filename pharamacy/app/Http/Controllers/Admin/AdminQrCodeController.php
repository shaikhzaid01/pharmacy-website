<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PharmacySetting;
use App\Services\PharmacyService;
use App\Services\QrCodeService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminQrCodeController extends Controller
{
    public function __construct(
        protected PharmacyService $pharmacyService,
        protected QrCodeService $qrCodeService,
    ) {}

    public function index(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', PharmacySetting::class);

            $targetUrl = url('/');

            return Inertia::render('Admin/QrCode', [
                'settings' => $this->pharmacyService->getSettings(),
                'targetUrl' => $targetUrl,
                'qrSvg' => $this->qrCodeService->generateSvg($targetUrl, 280, 2),
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to generate QR code.', $e, 'admin.dashboard');
        }
    }

    public function downloadSvg(Request $request): HttpResponse|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', PharmacySetting::class);

            $svg = $this->qrCodeService->generateSvg(url('/'), 1024, 4);

            return response($svg, 200, [
                'Content-Type' => 'image/svg+xml',
                'Content-Disposition' => 'attachment; filename="pharmacy-qr-code.svg"',
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to download QR code.', $e, 'admin.qr-code');
        }
    }
}
