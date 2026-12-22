<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\PharmacyService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminAuthController extends Controller
{
    public function __construct(
        protected PharmacyService $pharmacyService,
    ) {}

    public function showLogin(Request $request): Response|RedirectResponse
    {
        try {
            if (Auth::check()) {
                return redirect()->route('admin.dashboard');
            }

            return Inertia::render('Admin/Login', $this->pharmacyService->getLoginThemeData());
        } catch (Throwable $e) {
            Log::error('AdminLogin Show Error: '.$e->getMessage(), [
                'action' => 'admin.login.show',
                'ip' => $request->ip(),
                'user_id' => $request->user()?->id,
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
        } catch (ValidationException $e) {
            throw $e;
        } catch (Throwable $e) {
            Log::error('AdminLogin Submit Error: '.$e->getMessage(), [
                'action' => 'admin.login.submit',
                'ip' => $request->ip(),
                'email' => $request->input('email'),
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
            Log::error('AdminLogout Error: '.$e->getMessage(), [
                'action' => 'admin.logout',
                'ip' => $request->ip(),
                'user_id' => $request->user()?->id,
                'exception' => $e,
            ]);

            return redirect()->route('admin.login')->with('error', 'Unable to complete logout cleanly. Please try again.');
        }
    }
}
