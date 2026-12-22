<?php

namespace App\Exceptions;

/**
 * Thrown when an unexpected service or persistence failure occurs.
 */
class ServiceException extends PharmacyException
{
    public function __construct(
        string $message = 'An unexpected service error occurred.',
        int $statusCode = 500,
        ?\Throwable $previous = null,
    ) {
        parent::__construct($message, $statusCode, $previous);
    }
}
