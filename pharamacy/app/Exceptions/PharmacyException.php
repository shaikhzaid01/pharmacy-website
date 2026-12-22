<?php

namespace App\Exceptions;

/**
 * Base class for all domain exceptions in the pharmacy application.
 *
 * A domain exception carries:
 * - a user-safe message (never contains internal details)
 * - an HTTP status code for API/JSON consumers
 *
 * Controllers catch these (or the global handler translates them) and
 * always respond with the standard envelope:
 *   { "success": false, "error": "...", "errors": {...} }
 */
class PharmacyException extends \Exception
{
    public function __construct(
        string $message = 'Something went wrong.',
        int $statusCode = 500,
        ?\Throwable $previous = null,
    ) {
        parent::__construct($message, 0, $previous);

        $this->statusCode = $statusCode;
    }

    public int $statusCode = 500;

    public function userMessage(): string
    {
        return $this->getMessage();
    }
}
