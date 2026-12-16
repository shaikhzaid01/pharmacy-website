<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MailSetting;
use App\Services\DynamicMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class AdminMailSettingController extends Controller
{
    public function edit(): Response
    {
        $setting = MailSetting::firstOrCreate(
            ['id' => 1],
            [
                'enabled' => false,
                'port' => 587,
                'encryption' => 'tls',
            ]
        );

        return Inertia::render('Admin/MailSettings', [
            'mailSetting' => $setting->makeHidden('password'),
            'hasPassword' => ! empty($setting->password),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $setting = MailSetting::firstOrCreate(['id' => 1]);

        $validated = $request->validate([
            'enabled' => ['boolean'],
            'host' => ['nullable', 'string', 'max:255'],
            'port' => ['required', 'integer', 'min:1', 'max:65535'],
            'username' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'max:255'],
            'encryption' => ['required', 'in:tls,ssl,none'],
            'from_address' => ['nullable', 'email', 'max:255'],
            'from_name' => ['nullable', 'string', 'max:255'],
            'reply_to' => ['nullable', 'email', 'max:255'],
            'notify_email' => ['nullable', 'email', 'max:255'],
        ]);

        if (empty($validated['password'])) {
            unset($validated['password']);
        }

        $setting->update($validated);

        return back()->with('success', 'SMTP mail settings saved successfully.');
    }

    public function sendTest(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'test_email' => ['nullable', 'email', 'max:255'],
        ]);

        $setting = MailSetting::first();
        if (! $setting || ! $setting->host) {
            return back()->with('error', 'Please save SMTP host settings before sending a test email.');
        }

        $recipient = $validated['test_email'] ?: $setting->notify_email;
        if (! $recipient) {
            return back()->with('error', 'Please provide a test email address or configure a notification email.');
        }

        try {
            DynamicMailService::apply($setting);

            Mail::raw(
                "This is a test email from your Pharmacy Portal SMTP configuration.\n\nSent at: " . now()->toDateTimeString(),
                function ($message) use ($recipient, $setting) {
                    $message->to($recipient)
                        ->subject('Pharmacy Portal - SMTP Test Email');

                    if ($setting->reply_to) {
                        $message->replyTo($setting->reply_to);
                    }
                }
            );

            return back()->with('success', "Test email sent successfully to {$recipient}.");
        } catch (\Throwable $e) {
            return back()->with('error', 'SMTP test failed: ' . $e->getMessage());
        }
    }
}
