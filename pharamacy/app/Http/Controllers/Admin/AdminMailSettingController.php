<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MailEncryption;
use App\Exceptions\PharmacyException;
use App\Http\Controllers\Controller;
use App\Models\MailSetting;
use App\Services\MailSettingService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminMailSettingController extends Controller
{
    public function __construct(
        protected MailSettingService $mailSettingService,
    ) {}

    public function edit(Request $request): Response|RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('viewAny', MailSetting::class);

            $setting = $this->mailSettingService->getOrCreateDefault();

            return Inertia::render('Admin/MailSettings', [
                'mailSetting' => $setting->makeHidden('password'),
                'hasPassword' => ! empty($setting->password),
            ]);
        } catch (AuthorizationException $e) {
            throw $e;
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to load mail settings.', $e, 'admin.dashboard');
        }
    }

    public function update(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('update', MailSetting::class);

            $validated = $request->validate([
                'enabled' => ['boolean'],
                'host' => ['nullable', 'string', 'max:255'],
                'port' => ['required', 'integer', 'min:1', 'max:65535'],
                'username' => ['nullable', 'string', 'max:255'],
                'password' => ['nullable', 'string', 'max:255'],
                'encryption' => ['required', Rule::enum(MailEncryption::class)],
                'from_address' => ['nullable', 'email', 'max:255'],
                'from_name' => ['nullable', 'string', 'max:255'],
                'reply_to' => ['nullable', 'email', 'max:255'],
                'notify_email' => ['nullable', 'email', 'max:255'],
            ]);

            $this->mailSettingService->update($validated);

            return back()->with('success', 'SMTP mail settings saved successfully.');
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'Failed to save mail settings.', $e);
        }
    }

    public function sendTest(Request $request): RedirectResponse|JsonResponse
    {
        try {
            $this->authorize('sendTest', MailSetting::class);

            $validated = $request->validate([
                'test_email' => ['nullable', 'email', 'max:255'],
            ]);

            $recipient = $this->mailSettingService->sendTest($validated['test_email'] ?? null);

            return back()->with('success', "Test email sent successfully to {$recipient}.");
        } catch (ValidationException|AuthorizationException $e) {
            throw $e;
        } catch (PharmacyException $e) {
            return $this->domainErrorResponse($request, $e);
        } catch (Throwable $e) {
            return $this->unexpectedErrorResponse($request, 'SMTP test failed.', $e);
        }
    }
}
