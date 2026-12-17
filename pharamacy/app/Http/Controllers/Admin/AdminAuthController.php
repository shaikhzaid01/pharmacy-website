<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PharmacySetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminAuthController extends Controller
{
    public function showLogin(): Response|RedirectResponse
    {
        try {
            if (Auth::check()) {
                return redirect()->route('admin.dashboard');
            }
            
            $theme = PharmacySetting::first([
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
            ]);
            
            $settings = PharmacySetting::first([
                'pharmacy_name',
                'about',
                'whatsapp_number',
                'email',
            ]);
            
            return Inertia::render('Admin/Login', [
                'pharmacyTheme' => $theme,
                'pharmacy_settings' => $settings,
            ]);
        } catch (Throwable $e) {
            Log::error('AdminLogin Show Error: ' . $e->getMessage(), [
                'exception' => $e,
            ]);
            
            return redirect()->route('public.home')->with('error', 'Unable to load login page. Please try again later.');
        }
    }

    public function login(Request $request): RedirectResponse
    {
        try {
            $credentials = $request->validate([
                'email' => ['required', 'email'],
                'password' => ['required', 'string'],
            ]);

            if (Auth::attempt($credentials, $request->boolean('remember'))) {
                $request->session()->regenerate();

                return redirect()->intended(route('admin.dashboard'));
            }

            return back()->withErrors([
                'email' => 'Invalid email or password.',
            ])->onlyInput('email');
        } catch (Throwable $e) {
            Log::error('AdminLogin Submit Error: ' . $e->getMessage(), [
                'exception' => $e,
            ]);

            return back()->withErrors([
                'email' => 'An error occurred during login. Please try again.',
            ])->onlyInput('email');
        }
    }

    public function logout(Request $request): RedirectResponse
    {
        try {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('admin.login');
        } catch (Throwable $e) {
            Log::error('AdminLogout Error: ' . $e->getMessage(), [
                'exception' => $e,
            ]);

            return redirect()->route('admin.login');
        }
    }
}
