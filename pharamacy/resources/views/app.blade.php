<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

        <title inertia>{{ config('app.name', 'Pharmacy Portal') }}</title>
        @php
            $faviconPath = null;
            try {
                $faviconPath = \App\Models\PharmacySetting::query()->value('favicon_path');
            } catch (\Throwable $e) {
                $faviconPath = null;
            }
        @endphp
        @if ($faviconPath)
            <link rel="icon" href="{{ asset('storage/' . $faviconPath) }}">
        @endif

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-slate-50 text-slate-900">
        @inertia
    </body>
</html>
