<?php

namespace App\Http\Controllers;

use App\Models\ContactInquiry;
use App\Models\License;
use App\Models\Medicine;
use App\Models\PartnerBrand;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use App\Models\SiteContent;
use App\Services\DynamicMailService;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class PublicPharmacyController extends Controller
{
    public const DEFAULT_SECTION_TOGGLES = [
        'hero_search' => true,
        'trust_dock' => true,
        'home_license' => true,
        'home_pharmacists' => true,
        'home_stock' => true,
        'home_guarantees' => true,
        'home_how_it_works' => true,
        'home_faq' => true,
        'home_contact' => true,
        'contact_form' => true,
        'medicines_inquiry' => true,
        'footer_grievance' => true,
    ];

    private function generateQrSvg(string $url, int $size = 160): string
    {
        return Cache::remember("qr_svg_{$size}_" . md5($url), now()->addHours(24), function () use ($url, $size): string {
            $renderer = new ImageRenderer(
                new RendererStyle($size, 1),
                new SvgImageBackEnd()
            );

            return (new Writer($renderer))->writeString($url);
        });
    }

    private function sharedProps(): array
    {
        return Cache::remember('public_shared_props', now()->addMinutes(5), function (): array {
            $settings = PharmacySetting::first();
            if ($settings) {
                $settings->section_toggles = array_merge(
                    self::DEFAULT_SECTION_TOGGLES,
                    $settings->section_toggles ?? []
                );
            }

            $primaryLicense = License::where('is_active', true)->orderByDesc('is_primary')->first();

            return [
                'settings' => $settings?->toArray(),
                'contents' => SiteContent::map(),
                'primaryLicense' => $primaryLicense?->toArray(),
            ];
        });
    }

    public function home(): Response
    {
        $shared = $this->sharedProps();
        if (! ($shared['settings']['is_published'] ?? false)) {
            return Inertia::render('Public/Unpublished', $shared);
        }

        return Inertia::render('Public/Home', $shared + [
            'licenses' => License::where('is_active', true)->orderByDesc('is_primary')->orderBy('id')->get(),
            'totalLicensesCount' => License::where('is_active', true)->count(),
            'pharmacists' => Pharmacist::where('status', 'currently_appointed')->orderBy('id')->get(),
            'featuredMedicines' => Medicine::where('availability', '!=', 'out_of_stock')
                ->orderByDesc('quantity')
                ->take(6)
                ->get(),
            'totalMedicinesCount' => Medicine::count(),
            'partnerBrands' => PartnerBrand::where('is_active', true)->orderBy('sort_order')->orderBy('id')->get(),
            'qrSvg' => $this->generateQrSvg(url('/license-details')),
        ]);
    }

    public function licenses(): Response
    {
        $shared = $this->sharedProps();
        if (! ($shared['settings']['is_published'] ?? false)) {
            return Inertia::render('Public/Unpublished', $shared);
        }

        return Inertia::render('Public/Licenses', $shared + [
            'licenses' => License::where('is_active', true)->orderByDesc('is_primary')->orderBy('id')->get(),
            'qrSvg' => $this->generateQrSvg(url('/license-details')),
        ]);
    }

    public function pharmacists(): Response
    {
        $shared = $this->sharedProps();
        if (! ($shared['settings']['is_published'] ?? false)) {
            return Inertia::render('Public/Unpublished', $shared);
        }

        return Inertia::render('Public/Pharmacists', $shared + [
            'pharmacists' => Pharmacist::where('status', 'currently_appointed')->orderBy('id')->get(),
        ]);
    }

    public function medicines(Request $request): Response
    {
        $shared = $this->sharedProps();
        if (! ($shared['settings']['is_published'] ?? false)) {
            return Inertia::render('Public/Unpublished', $shared);
        }

        $query = Medicine::query();

        if ($search = $request->string('q')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('brand_name', 'like', "%{$search}%")
                    ->orWhere('generic_name', 'like', "%{$search}%")
                    ->orWhere('manufacturer', 'like', "%{$search}%");
            });
        }

        if ($availability = $request->string('availability')->toString()) {
            if (in_array($availability, ['in_stock', 'low_stock', 'out_of_stock'], true)) {
                $query->where('availability', $availability);
            }
        }

        if ($category = $request->string('category')->trim()->toString()) {
            $query->where('category', $category);
        }

        if ($schedule = $request->string('schedule')->trim()->toString()) {
            if (in_array($schedule, ['OTC', 'Schedule H', 'Schedule H1', 'Schedule X'], true)) {
                $query->where('schedule_type', $schedule);
            }
        }

        $sort = $request->string('sort')->toString() ?: 'name_asc';
        match ($sort) {
            'qty_desc' => $query->orderByDesc('quantity'),
            'qty_asc' => $query->orderBy('quantity'),
            'mrp_asc' => $query->orderBy('mrp'),
            'mrp_desc' => $query->orderByDesc('mrp'),
            default => $query->orderBy('name'),
        };

        $categories = Medicine::whereNotNull('category')
            ->where('category', '!=', '')
            ->distinct()
            ->orderBy('category')
            ->pluck('category');

        return Inertia::render('Public/Medicines', $shared + [
            'medicines' => $query->paginate(20)->withQueryString(),
            'categories' => $categories,
            'filters' => [
                'q' => $request->string('q')->toString(),
                'availability' => $request->string('availability')->toString(),
                'category' => $request->string('category')->toString(),
                'schedule' => $request->string('schedule')->toString(),
                'sort' => $sort,
            ],
        ]);
    }

    public function contact(): Response
    {
        $shared = $this->sharedProps();
        if (! ($shared['settings']['is_published'] ?? false)) {
            return Inertia::render('Public/Unpublished', $shared);
        }

        return Inertia::render('Public/Contact', $shared);
    }

    public function submitContact(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'contact_info' => ['required', 'string', 'max:120'],
            'subject' => ['required', 'string', 'max:120'],
            'medicine_name' => ['nullable', 'string', 'max:160'],
            'message' => ['required', 'string', 'max:1500'],
        ]);

        $inquiry = ContactInquiry::create($validated + ['status' => 'new']);
        DynamicMailService::sendInquiryNotification($inquiry);

        $msg = SiteContent::where('key', 'contact_form_success')->value('value')
            ?: 'Thank you. Your inquiry has been recorded for the duty pharmacist.';

        return back()->with('success', $msg);
    }

    public function privacy(): Response
    {
        return Inertia::render('Public/Legal', $this->sharedProps() + [
            'pageTitle' => 'Privacy Policy',
            'legalKey' => 'privacy_policy_content',
        ]);
    }

    public function terms(): Response
    {
        return Inertia::render('Public/Legal', $this->sharedProps() + [
            'pageTitle' => 'Terms & Conditions',
            'legalKey' => 'terms_content',
        ]);
    }

    public function sitemap(): HttpResponse
    {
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
            . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach ($urls as $u) {
            $xml .= '<url><loc>' . e($u) . '</loc><changefreq>daily</changefreq></url>';
        }
        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }
}
