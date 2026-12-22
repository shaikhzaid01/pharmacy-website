<?php

use App\Exceptions\PharmacyException;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetTeamUrlDefaults;
use App\Http\Responses\ApiResponse;
use App\Repositories\PharmacySettingRepository;
use App\Repositories\SiteContentRepository;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Exceptions\PostTooLargeException;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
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
        $wantsApiJson = fn (Request $request): bool => ($request->expectsJson() && ! $request->header('X-Inertia')) || $request->is('api/*');

        $exceptions->shouldRenderJsonWhen($wantsApiJson);

        // Helper to get theme data for error pages
        $getThemeData = function () {
            $theme = null;
            $settings = null;
            $contents = [];

            try {
                $settingRepo = app(PharmacySettingRepository::class);
                $contentRepo = app(SiteContentRepository::class);

                $theme = $settingRepo->getTheme();
                $settings = $settingRepo->getPublicSummary();
                $contents = $contentRepo->map();
            } catch (Throwable $e) {
                Log::warning('Failed to load error page theme', ['error' => $e->getMessage()]);
            }

            // Merge theme colors into settings for PublicLayout compatibility
            $mergedSettings = $settings ? array_merge($settings->toArray(), [
                'color_primary' => $theme?->color_primary,
                'color_secondary' => $theme?->color_secondary,
                'color_accent' => $theme?->color_accent,
                'color_background' => $theme?->color_background,
                'color_surface' => $theme?->color_surface,
                'color_text' => $theme?->color_text,
            ]) : [
                'color_primary' => $theme->color_primary ?? '#0F766E',
                'color_secondary' => $theme->color_secondary ?? '#0B1324',
                'color_accent' => $theme->color_accent ?? '#0D9488',
                'color_background' => $theme->color_background ?? '#F7FAF9',
                'color_surface' => $theme->color_surface ?? '#FFFFFF',
                'color_text' => $theme->color_text ?? '#0B1324',
            ];

            return [
                'pharmacyTheme' => $theme,
                'settings' => (object) $mergedSettings,
                'contents' => $contents,
            ];
        };

        // Handle domain exceptions consistently across JSON and Inertia/web routes
        $exceptions->render(function (PharmacyException $e, Request $request) use ($wantsApiJson) {
            if ($wantsApiJson($request)) {
                return ApiResponse::error($e->userMessage(), $e->statusCode, $e);
            }

            return back()->with('error', $e->userMessage());
        });

        // Handle file/request payloads exceeding PHP post_max_size across the whole project
        $exceptions->render(function (PostTooLargeException $e, Request $request) use ($wantsApiJson) {
            $maxSize = ini_get('post_max_size') ?: 'server limit';
            $message = "The uploaded file is too large. Maximum allowed upload size is {$maxSize}. Please choose a smaller file.";

            if ($wantsApiJson($request)) {
                return response()->json(['message' => $message], 413);
            }

            return back()
                ->withInput($request->except(['password', 'password_confirmation']))
                ->with('error', $message)
                ->withErrors(['file' => $message, 'logo' => $message, 'image' => $message, 'hero_banner' => $message]);
        });

        // Custom error pages for Inertia
        $exceptions->render(function (NotFoundHttpException $e, Request $request) use ($getThemeData, $wantsApiJson) {
            if ($wantsApiJson($request)) {
                return response()->json(['message' => 'Not Found'], 404);
            }
            $themeData = $getThemeData();

            return Inertia::render('Errors/NotFound', [
                'status' => 404,
                ...$themeData,
            ])->toResponse($request)->setStatusCode(404);
        });

        $exceptions->render(function (HttpException $e, Request $request) use ($getThemeData, $wantsApiJson) {
            $statusCode = $e->getStatusCode();
            if ($wantsApiJson($request)) {
                return response()->json(['message' => $e->getMessage()], $statusCode);
            }

            $message = $e->getMessage();
            $themeData = $getThemeData();

            if ($statusCode >= 500) {
                return Inertia::render('Errors/ServerError', [
                    'status' => $statusCode,
                    'exception' => config('app.debug') ? $message : null,
                    ...$themeData,
                ])->toResponse($request)->setStatusCode($statusCode);
            }

            return Inertia::render('Errors/ErrorPage', [
                'status' => $statusCode,
                'message' => $message,
                ...$themeData,
            ])->toResponse($request)->setStatusCode($statusCode);
        });

        $exceptions->render(function (Throwable $e, Request $request) use ($getThemeData, $wantsApiJson) {
            // Let Laravel handle validation, auth, authorization, and HTTP response exceptions natively
            if (
                $e instanceof ValidationException ||
                $e instanceof AuthenticationException ||
                $e instanceof AuthorizationException ||
                $e instanceof HttpResponseException
            ) {
                return null;
            }

            if ($wantsApiJson($request)) {
                return response()->json([
                    'message' => 'Internal Server Error',
                    'exception' => config('app.debug') ? $e->getMessage() : null,
                ], 500);
            }

            $themeData = $getThemeData();

            return Inertia::render('Errors/ServerError', [
                'status' => 500,
                'exception' => config('app.debug') ? $e->getMessage() : null,
                ...$themeData,
            ])->toResponse($request)->setStatusCode(500);
        });
    })
    ->create();
