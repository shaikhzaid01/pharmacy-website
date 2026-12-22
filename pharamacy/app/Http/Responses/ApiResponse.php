<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;

/**
 * Standardized JSON API response factory.
 */
class ApiResponse
{
    public static function success(
        mixed $data = null,
        string $message = '',
        int $status = 200,
    ): JsonResponse {
        return response()->json([
            'success' => true,
            'data' => $data,
            'message' => $message,
            'timestamp' => now()->toIso8601String(),
        ], $status);
    }

    /**
     * @param  array<string, mixed>  $errors
     */
    public static function error(
        string $message,
        int $status = 400,
        ?\Throwable $exception = null,
        array $errors = [],
    ): JsonResponse {
        $payload = [
            'success' => false,
            'message' => $message,
            'timestamp' => now()->toIso8601String(),
        ];

        if ($errors !== []) {
            $payload['errors'] = $errors;
        }

        if (config('app.debug') && $exception !== null) {
            $payload['error'] = $exception->getMessage();
        }

        return response()->json($payload, $status);
    }
}
