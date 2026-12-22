<?php

namespace App\Http\Controllers;

use App\Services\InquiryService;
use App\Services\LicenseService;
use App\Services\MedicineService;
use App\Services\PartnerBrandService;
use App\Services\PharmacistService;
use App\Services\PharmacyService;
use App\Services\QrCodeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class PublicPharmacyController extends Controller
{
    public const DEFAULT_SECTION_TOGGLES = PharmacyService::DEFAULT_SECTION_TOGGLES;

    public function __construct(
        protected PharmacyService $pharmacyService,
        protected LicenseService $licenseService,
        protected PharmacistService $pharmacistService,
        protected MedicineService $medicineService,
        protected PartnerBrandService $partnerBrandService,
        protected InquiryService $inquiryService,
        protected QrCodeService $qrCodeService,
    ) {}

    /**
     * @return array{
     *     settings: array<string, mixed>|null,
     *     contents: array<string, string>,
     *     primaryLicense: array<string, mixed>|null
     * }
     */
    private function sharedProps(): array
    {
        return $this->pharmacyService->getPublicSharedProps();
    }

    public function home(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $shared = $this->sharedProps();

            if (! ($shared['settings']['is_published'] ?? false)) {
                return Inertia::render('Public/Unpublished', $shared);
            }

            $activeLicenses = $this->licenseService->activeOrdered();

            return Inertia::render('Public/Home', $shared + [
                'licenses' => $activeLicenses,
                'totalLicensesCount' => $activeLicenses->count(),
                'pharmacists' => $this->pharmacistService->appointedOrdered(),
                'featuredMedicines' => $this->medicineService->featuredForPublic(6),
                'totalMedicinesCount' => $this->medicineService->totalCount(),
                'partnerBrands' => $this->partnerBrandService->activeOrdered(),
                'qrSvg' => $this->qrCodeService->generateSvg(url('/license-details'), 160, 1, true),
            ]);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to load pharmacy home page.', $e);
        }
    }

    public function licenses(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $shared = $this->sharedProps();

            if (! ($shared['settings']['is_published'] ?? false)) {
                return Inertia::render('Public/Unpublished', $shared);
            }

            return Inertia::render('Public/Licenses', $shared + [
                'licenses' => $this->licenseService->activeOrdered(),
                'qrSvg' => $this->qrCodeService->generateSvg(url('/license-details'), 160, 1, true),
            ]);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to load license details.', $e, 'public.home');
        }
    }

    public function pharmacists(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $shared = $this->sharedProps();

            if (! ($shared['settings']['is_published'] ?? false)) {
                return Inertia::render('Public/Unpublished', $shared);
            }

            return Inertia::render('Public/Pharmacists', $shared + [
                'pharmacists' => $this->pharmacistService->appointedOrdered(),
            ]);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to load registered pharmacists.', $e, 'public.home');
        }
    }

    public function medicines(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $shared = $this->sharedProps();

            if (! ($shared['settings']['is_published'] ?? false)) {
                return Inertia::render('Public/Unpublished', $shared);
            }

            $search = $request->string('q')->toString();
            $availability = $request->string('availability')->toString();
            $category = $request->string('category')->toString();
            $schedule = $request->string('schedule')->toString();
            $sort = $request->string('sort')->toString() ?: 'name_asc';

            return Inertia::render('Public/Medicines', $shared + [
                'medicines' => $this->medicineService->listForPublic(
                    search: $search,
                    availability: $availability,
                    category: $category,
                    schedule: $schedule,
                    sort: $sort,
                    perPage: 20,
                ),
                'categories' => $this->medicineService->categories(),
                'filters' => [
                    'q' => $search,
                    'availability' => $availability,
                    'category' => $category,
                    'schedule' => $schedule,
                    'sort' => $sort,
                ],
            ]);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to load medicines catalog.', $e, 'public.home');
        }
    }

    public function contact(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $shared = $this->sharedProps();

            if (! ($shared['settings']['is_published'] ?? false)) {
                return Inertia::render('Public/Unpublished', $shared);
            }

            return Inertia::render('Public/Contact', $shared);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to load contact page.', $e, 'public.home');
        }
    }

    public function submitContact(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $validated = $request->validate([
                'name' => ['required', 'string', 'max:120'],
                'contact_info' => ['required', 'string', 'max:120'],
                'subject' => ['required', 'string', 'max:120'],
                'medicine_name' => ['nullable', 'string', 'max:160'],
                'message' => ['required', 'string', 'max:1500'],
            ]);

            $result = $this->inquiryService->submitPublicInquiry($validated);

            return back()->with('success', $result['message']);
        } catch (ValidationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to submit inquiry at the moment. Please try again.', $e);
        }
    }

    public function privacy(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            return Inertia::render('Public/Legal', $this->sharedProps() + [
                'pageTitle' => 'Privacy Policy',
                'legalKey' => 'privacy_policy_content',
            ]);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to load privacy policy.', $e, 'public.home');
        }
    }

    public function terms(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            return Inertia::render('Public/Legal', $this->sharedProps() + [
                'pageTitle' => 'Terms & Conditions',
                'legalKey' => 'terms_content',
            ]);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to load terms and conditions.', $e, 'public.home');
        }
    }

    public function sitemap(Request $request): HttpResponse|RedirectResponse|JsonResponse
    {
        try {
            $urls = [
                url('/'),
                url('/license-details'),
                url('/registered-pharmacists'),
                url('/medicines'),
                url('/contact'),
                url('/privacy-policy'),
                url('/terms'),
            ];

            $xml = '<?xml version="1.0" encoding="UTF-8"?>'
                .'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

            foreach ($urls as $u) {
                $xml .= '<url><loc>'.e($u).'</loc><changefreq>daily</changefreq></url>';
            }

            $xml .= '</urlset>';

            return response($xml, 200, ['Content-Type' => 'application/xml']);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Unable to generate sitemap.', $e, 'public.home');
        }
    }
}
