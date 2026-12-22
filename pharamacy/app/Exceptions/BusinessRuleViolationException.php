<?php

namespace App\Exceptions;

/**
 * Thrown when a business rule is violated (e.g. deleting the last active
 * license on a published website). HTTP 422.
 *
 * The message is user-safe: it explains the rule, not internals.
 */
class BusinessRuleViolationException extends PharmacyException
{
    public function __construct(string $message, ?\Throwable $previous = null)
    {
        parent::__construct($message, 422, $previous);
    }
}
