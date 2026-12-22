<?php

use App\Enums\Availability;
use App\Http\Responses\ApiResponse;
use Illuminate\Http\JsonResponse;

if (! function_exists('apiResponse')) {
    function apiResponse(mixed $data = null, string $message = '', int $status = 200): JsonResponse
    {
        return ApiResponse::success($data, $message, $status);
    }
}

if (! function_exists('apiErrorResponse')) {
    /**
     * @param  array<string, mixed>  $errors
     */
    function apiErrorResponse(
        string $message,
        int $status = 400,
        ?Throwable $exception = null,
        array $errors = [],
    ): JsonResponse {
        return ApiResponse::error($message, $status, $exception, $errors);
    }
}

if (! function_exists('formatMedicineStatus')) {
    function formatMedicineStatus(Availability|string $status): string
    {
        if ($status instanceof Availability) {
            return $status->label();
        }

        return Availability::tryFrom($status)?->label() ?? $status;
    }
}

if (! function_exists('medicineStatusBadgeClass')) {
    function medicineStatusBadgeClass(Availability|string $status): string
    {
        if ($status instanceof Availability) {
            return $status->badgeClass();
        }

        return Availability::tryFrom($status)?->badgeClass() ?? 'bg-secondary';
    }
}

if (! function_exists('isMedicineSellable')) {
    function isMedicineSellable(Availability|string $status): bool
    {
        if ($status instanceof Availability) {
            return $status->isSellable();
        }

        return Availability::tryFrom($status)?->isSellable() ?? false;
    }
}

if (! function_exists('medicineStatusColor')) {
    function medicineStatusColor(Availability|string $status): string
    {
        if ($status instanceof Availability) {
            return $status->color();
        }

        return Availability::tryFrom($status)?->color() ?? '#6b7280';
    }
}
