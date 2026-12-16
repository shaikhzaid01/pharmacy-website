<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PharmacySetting;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminQrCodeController extends Controller
{
    public function index(): Response
    {
        $settings = PharmacySetting::first();
        $targetUrl = url('/');

        $renderer = new ImageRenderer(
            new RendererStyle(280, 2),
            new SvgImageBackEnd()
        );
        $svg = (new Writer($renderer))->writeString($targetUrl);

        return Inertia::render('Admin/QrCode', [
            'settings' => $settings,
            'targetUrl' => $targetUrl,
            'qrSvg' => $svg,
        ]);
    }

    public function downloadSvg(): HttpResponse
    {
        $renderer = new ImageRenderer(
            new RendererStyle(1024, 4),
            new SvgImageBackEnd()
        );
        $svg = (new Writer($renderer))->writeString(url('/'));

        return response($svg, 200, [
            'Content-Type' => 'image/svg+xml',
            'Content-Disposition' => 'attachment; filename="pharmacy-qr-code.svg"',
        ]);
    }
}
