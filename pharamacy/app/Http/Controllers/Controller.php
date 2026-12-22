<?php

namespace App\Http\Controllers;

use App\Exceptions\PharmacyException;
use App\Http\Responses\ApiResponse;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Throwable;

abstract class Controller
{
    use AuthorizesRequests;

    protected function wantsApiJson(Request $request): bool
    {
        return $request->expectsJson() && ! $request->header('X-Inertia');
    }

    protected function domainErrorResponse(Request $request, PharmacyException $e): RedirectResponse|JsonResponse
    {
        if ($this->wantsApiJson($request)) {
            return ApiResponse::error($e->userMessage(), $e->statusCode, $e);
        }

        return back()->with('error', $e->userMessage());
    }

    protected function unexpectedErrorResponse(
        Request $request,
        string $message,
        Throwable $e,
        ?string $redirectRoute = null,
    ): RedirectResponse|JsonResponse {
        report($e);

        if ($this->wantsApiJson($request)) {
            return ApiResponse::error($message, 500, $e);
        }

        return $redirectRoute !== null
            ? redirect()->route($redirectRoute)->with('error', $message)
            : back()->with('error', $message);
    }
}
