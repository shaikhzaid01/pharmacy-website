<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetTeamUrlDefaults;
use App\Models\PharmacySetting;
use App\Models\SiteContent;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Exceptions\PostTooLargeException;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            SetTeamUrlDefaults::class,
        ]);

        $middleware->redirectGuestsTo(fn () => route('admin.login'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Helper to get theme data for error pages
        $getThemeData = function () {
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
            
            // Merge theme colors into settings for PublicLayout compatibility
            $mergedSettings = $settings ? array_merge($settings->toArray(), [
                'color_primary' => $theme?->color_primary,
                'color_secondary' => $theme?->color_secondary,
                'color_accent' => $theme?->color_accent,
                'color_background' => $theme?->color_background,
                'color_surface' => $theme?->color_surface,
                'color_text' => $theme?->color_text,
            ]) : [
                'color_primary' => $theme?->color_primary ?? '#0F766E',
                'color_secondary' => $theme?->color_secondary ?? '#0B1324',
                'color_accent' => $theme?->color_accent ?? '#0D9488',
                'color_background' => $theme?->color_background ?? '#F7FAF9',
                'color_surface' => $theme?->color_surface ?? '#FFFFFF',
                'color_text' => $theme?->color_text ?? '#0B1324',
            ];
            
            $contents = SiteContent::pluck('value', 'key')->toArray();
            
            return [
                'pharmacyTheme' => $theme,
                'settings' => (object) $mergedSettings,
                'contents' => $contents,
            ];
        };

        // Handle file/request payloads exceeding PHP post_max_size across the whole project
        $exceptions->render(function (PostTooLargeException $e, Request $request) {
            $maxSize = ini_get('post_max_size') ?: 'server limit';
            $message = "The uploaded file is too large. Maximum allowed upload size is {$maxSize}. Please choose a smaller file.";

            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json(['message' => $message], 413);
            }

            return back()
                ->withInput($request->except(['password', 'password_confirmation']))
                ->with('error', $message)
                ->withErrors(['file' => $message, 'logo' => $message, 'image' => $message, 'hero_banner' => $message]);
        });

        // Custom error pages for Inertia
        $exceptions->render(function (NotFoundHttpException $e, Request $request) use ($getThemeData) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json(['message' => 'Not Found'], 404);
            }
            $themeData = $getThemeData();
            return Inertia::render('Errors/NotFound', [
                'status' => 404,
                ...$themeData,
            ])->toResponse($request)->setStatusCode(404);
        });

        $exceptions->render(function (HttpException $e, Request $request) use ($getThemeData) {
            $statusCode = $e->getStatusCode();
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json(['message' => $e->getMessage()], $statusCode);
            }
            
            $message = $e->getMessage();
            $themeData = $getThemeData();
            
            if ($statusCode === 500 || $statusCode >= 500) {
                return Inertia::render('Errors/ServerError', [
                    'status' => $statusCode,
                    'exception' => app()->environment('local') ? $message : null,
                    ...$themeData,
                ])->toResponse($request)->setStatusCode($statusCode);
            }
            
            return Inertia::render('Errors/ErrorPage', [
                'status' => $statusCode,
                'message' => $message,
                ...$themeData,
            ])->toResponse($request)->setStatusCode($statusCode);
        });

        $exceptions->render(function (Throwable $e, Request $request) use ($getThemeData) {
            // Let Laravel handle validation, auth, authorization, and HTTP response exceptions natively
            if (
                $e instanceof ValidationException ||
                $e instanceof AuthenticationException ||
                $e instanceof AuthorizationException ||
                $e instanceof HttpResponseException
            ) {
                return null;
            }

            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'message' => 'Internal Server Error',
                    'exception' => app()->environment('local') ? $e->getMessage() : null,
                ], 500);
            }
            
            $themeData = $getThemeData();
            
            if (app()->environment('local')) {
                return Inertia::render('Errors/ServerError', [
                    'status' => 500,
                    'exception' => $e->getMessage(),
                    ...$themeData,
                ])->toResponse($request)->setStatusCode(500);
            }
            
            return Inertia::render('Errors/ServerError', [
                'status' => 500,
                'exception' => null,
                ...$themeData,
            ])->toResponse($request)->setStatusCode(500);
        });
    })
    ->create();