<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        @php
            $seoSettings = null;
            try {
                $seoSettings = \App\Models\PharmacySetting::query()->first();
            } catch (\Throwable $e) {
                $seoSettings = null;
            }

            $isAdminRoute = request()->is('admin*');
            $siteName = $seoSettings?->pharmacy_name ?: config('app.name', 'Pharmacy Portal');
            $seoTitle = $seoSettings?->seo_title ?: ($siteName . ' | Licensed Pharmacy & Live Medicine Stock');
            $seoDescription = $seoSettings?->seo_description
                ?: \Illuminate\Support\Str::limit(strip_tags((string) ($seoSettings?->about ?? '')), 155, '...')
                ?: 'Official regulatory transparency portal. Verify drug licenses, registered pharmacists, and live medicine stock availability.';
            $seoKeywords = $seoSettings?->seo_keywords;
            $seoRobots = $isAdminRoute ? 'noindex, nofollow' : 'index, follow';
            $canonicalUrl = url()->current();
            $paletteColors = [
                'emerald' => '#0a6e58',
                'teal' => '#0f766e',
                'blue' => '#1d4ed8',
                'indigo' => '#4338ca',
                'slate' => '#334155',
                'rose' => '#be123c',
                'amber' => '#b45309',
            ];
            $selectedPalette = $seoSettings?->theme_palette ?? 'emerald';
            $themeColor = $seoSettings?->custom_primary_color
                ?: ($paletteColors[$selectedPalette] ?? ($seoSettings?->seo_theme_color ?: '#0a6e58'));
            $faviconPath = $seoSettings?->favicon_path;
            $ogImagePath = $seoSettings?->seo_og_image_path ?: $seoSettings?->logo_path;
            $ogImageUrl = $ogImagePath ? asset('storage/' . $ogImagePath) : null;
            $twitterSite = $seoSettings?->twitter_handle;

            $jsonLdPharmacy = [
                '@context' => 'https://schema.org',
                '@type' => 'Pharmacy',
                'name' => $siteName,
                'url' => url('/'),
                'description' => $seoDescription,
            ];
            if ($ogImageUrl) {
                $jsonLdPharmacy['image'] = $ogImageUrl;
            }
            if ($seoSettings?->phone) {
                $jsonLdPharmacy['telephone'] = $seoSettings->phone;
            }
            if ($seoSettings?->email) {
                $jsonLdPharmacy['email'] = $seoSettings->email;
            }
            if ($seoSettings?->business_hours) {
                $jsonLdPharmacy['openingHours'] = $seoSettings->business_hours;
            }
            if ($seoSettings?->address_line_1) {
                $jsonLdPharmacy['address'] = array_filter([
                    '@type' => 'PostalAddress',
                    'streetAddress' => trim($seoSettings->address_line_1 . ' ' . ($seoSettings->address_line_2 ?? '')),
                    'addressLocality' => $seoSettings->district_state,
                    'postalCode' => $seoSettings->pin_code,
                    'addressCountry' => 'IN',
                ]);
            }

            $jsonLdWebSite = [
                '@context' => 'https://schema.org',
                '@type' => 'WebSite',
                'name' => $siteName,
                'url' => url('/'),
            ];
        @endphp

        {{-- Essential Meta Tags --}}
        <title inertia>{{ $seoTitle }}</title>
        <meta name="description" content="{{ $seoDescription }}">
        <meta name="robots" content="{{ $seoRobots }}">
        <link rel="canonical" href="{{ $canonicalUrl }}">
        <meta name="theme-color" content="{{ $themeColor }}">
        @if ($seoKeywords)
            <meta name="keywords" content="{{ $seoKeywords }}">
        @endif

        {{-- Open Graph Meta Tags (Facebook, LinkedIn, WhatsApp) --}}
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ $siteName }}">
        <meta property="og:locale" content="en_IN">
        <meta property="og:url" content="{{ $canonicalUrl }}">
        <meta property="og:title" content="{{ $seoTitle }}">
        <meta property="og:description" content="{{ $seoDescription }}">
        @if ($ogImageUrl)
            <meta property="og:image" content="{{ $ogImageUrl }}">
            <meta property="og:image:alt" content="{{ $siteName }}">
        @endif

        {{-- Twitter / X Card Meta Tags --}}
        <meta name="twitter:card" content="{{ $ogImageUrl ? 'summary_large_image' : 'summary' }}">
        <meta name="twitter:title" content="{{ $seoTitle }}">
        <meta name="twitter:description" content="{{ $seoDescription }}">
        @if ($ogImageUrl)
            <meta name="twitter:image" content="{{ $ogImageUrl }}">
        @endif
        @if ($twitterSite)
            <meta name="twitter:site" content="{{ $twitterSite }}">
        @endif

        {{-- Favicon & Apple Touch Icon --}}
        @if ($faviconPath)
            <link rel="icon" href="{{ asset('storage/' . $faviconPath) }}">
            <link rel="apple-touch-icon" href="{{ asset('storage/' . $faviconPath) }}">
        @endif

        {{-- Structured Data (JSON-LD) --}}
        <script type="application/ld+json">{!! json_encode($jsonLdPharmacy, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        <script type="application/ld+json">{!! json_encode($jsonLdWebSite, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-slate-50 text-slate-900">
        @inertia
    </body>
</html>
