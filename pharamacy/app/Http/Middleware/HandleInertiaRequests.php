<?php

namespace App\Http\Middleware;

use App\Models\ContactInquiry;
use App\Models\PharmacySetting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
            ],
            'pharmacyTheme' => fn () => PharmacySetting::first([
                'pharmacy_name',
                'logo_path',
                'favicon_path',
                'theme_preset',
                'color_primary',
                'color_secondary',
                'color_accent',
                'color_background',
                'color_surface',
                'color_text',
            ]),
            'pharmacy_settings' => fn () => PharmacySetting::first([
                'pharmacy_name',
                'about',
                'whatsapp_number',
                'email',
            ]),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'unreadInquiriesCount' => fn () => $user ? ContactInquiry::where('status', 'new')->count() : 0,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'currentTeam' => fn () => $user?->currentTeam ? $user->toUserTeam($user->currentTeam) : null,
            'teams' => fn () => $user?->toUserTeams(includeCurrent: true) ?? [],
        ];
    }
}
