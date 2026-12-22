<?php

use App\Enums\LicenseState;
use App\Exceptions\BusinessRuleViolationException;
use App\Http\Responses\ApiResponse;
use App\Models\License;
use Illuminate\Contracts\Debug\ExceptionHandler;
use Illuminate\Http\Request;

test('apiResponse helper returns standardized success json envelope', function () {
    $response = apiResponse(['count' => 3], 'Loaded', 201);
    $payload = $response->getData(true);

    expect($response->getStatusCode())->toBe(201)
        ->and($payload['success'])->toBeTrue()
        ->and($payload['data'])->toBe(['count' => 3])
        ->and($payload['message'])->toBe('Loaded')
        ->and($payload)->toHaveKey('timestamp');
});

test('apiErrorResponse helper returns standardized error json envelope and hides internals when debug is false', function () {
    config()->set('app.debug', false);

    $response = ApiResponse::error('Failed to process', 422, new RuntimeException('secret detail'), [
        'name' => ['Required'],
    ]);
    $payload = $response->getData(true);

    expect($response->getStatusCode())->toBe(422)
        ->and($payload['success'])->toBeFalse()
        ->and($payload['message'])->toBe('Failed to process')
        ->and($payload['errors'])->toBe(['name' => ['Required']])
        ->and($payload)->not->toHaveKey('error');

    config()->set('app.debug', true);
    $debugPayload = apiErrorResponse('Boom', 500, new RuntimeException('secret detail'))->getData(true);
    expect($debugPayload['error'])->toBe('secret detail');
});

test('business rule exception renders standardized json for api requests', function () {
    $exception = new BusinessRuleViolationException('Cannot remove last active license.');
    $request = Request::create('/api/test', 'DELETE');
    $request->headers->set('Accept', 'application/json');

    $handler = app(ExceptionHandler::class);
    $response = $handler->render($request, $exception);
    $payload = json_decode($response->getContent(), true);

    expect($response->getStatusCode())->toBe(422)
        ->and($payload['success'])->toBeFalse()
        ->and($payload['message'])->toBe('Cannot remove last active license.');
});

test('license state derives active, expiring soon, expired, and inactive accurately', function () {
    $active = new License([
        'is_active' => true,
        'expiry_date' => now()->addMonths(6),
    ]);
    $expiringSoon = new License([
        'is_active' => true,
        'expiry_date' => now()->addDays(10),
    ]);
    $expired = new License([
        'is_active' => true,
        'expiry_date' => now()->subDay(),
    ]);
    $inactive = new License([
        'is_active' => false,
        'expiry_date' => now()->addYear(),
    ]);

    expect(LicenseState::of($active))->toBe(LicenseState::Active)
        ->and(LicenseState::of($expiringSoon))->toBe(LicenseState::ExpiringSoon)
        ->and(LicenseState::of($expired))->toBe(LicenseState::Expired)
        ->and(LicenseState::of($inactive))->toBe(LicenseState::Inactive);
});

test('missing route renders custom 404 page safely even when pharmacy settings table is empty', function () {
    $this->get('/does-not-exist-pharmacy-route')
        ->assertNotFound();
});
