<?php

namespace App\Services;

use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class QrCodeService
{
    public function generateSvg(string $url, int $size = 280, int $margin = 2, bool $cached = false): string
    {
        $render = function () use ($url, $size, $margin): string {
            $renderer = new ImageRenderer(
                new RendererStyle($size, $margin),
                new SvgImageBackEnd,
            );

            return (new Writer($renderer))->writeString($url);
        };

        try {
            if (! $cached) {
                return $render();
            }

            return Cache::remember("qr_svg_{$size}_".md5($url), now()->addHours(24), $render);
        } catch (\Throwable $e) {
            Log::warning('QR code SVG generation failed.', [
                'url' => $url,
                'size' => $size,
                'cached' => $cached,
                'exception' => $e::class,
            ]);

            return '';
        }
    }
}
