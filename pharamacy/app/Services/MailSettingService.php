<?php

namespace App\Services;

use App\Exceptions\BusinessRuleViolationException;
use App\Exceptions\ServiceException;
use App\Models\MailSetting;
use App\Repositories\MailSettingRepository;
use Illuminate\Support\Facades\Log;

class MailSettingService
{
    public function __construct(
        protected MailSettingRepository $repository,
        protected DynamicMailService $mailService,
    ) {}

    public function getOrCreateDefault(): MailSetting
    {
        return $this->repository->firstOrCreateDefault();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(array $data): MailSetting
    {
        try {
            $setting = $this->repository->firstOrCreateDefault();

            if (empty($data['password'])) {
                unset($data['password']);
            }

            return $this->repository->updateModel($setting, $data);
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to save mail settings.', 500, $e);
        }
    }

    public function sendTest(?string $testEmail = null): string
    {
        $setting = $this->repository->current();

        if (! $setting || ! $setting->host) {
            throw new BusinessRuleViolationException('Please save SMTP host settings before sending a test email.');
        }

        $recipient = ($testEmail !== null && $testEmail !== '') ? $testEmail : $setting->notify_email;

        if (! $recipient) {
            throw new BusinessRuleViolationException('Please provide a test email address or configure a notification email.');
        }

        try {
            $this->mailService->sendTestEmail($setting, $recipient);
        } catch (\Throwable $e) {
            report($e);
            Log::error('SMTP test email failed.', [
                'host' => $setting->host,
                'port' => $setting->port ?: 587,
                'exception' => $e::class,
            ]);

            $message = config('app.debug')
                ? 'SMTP test failed: '.$e->getMessage()
                : 'SMTP test failed. Please verify your SMTP configuration and try again.';

            throw new ServiceException($message, 500, $e);
        }

        return $recipient;
    }
}
