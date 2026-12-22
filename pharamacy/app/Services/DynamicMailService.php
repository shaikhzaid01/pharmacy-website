<?php

namespace App\Services;

use App\Enums\MailEncryption;
use App\Models\ContactInquiry;
use App\Models\MailSetting;
use App\Repositories\MailSettingRepository;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class DynamicMailService
{
    public function __construct(
        protected ?MailSettingRepository $mailSettings = null,
    ) {}

    public static function apply(?MailSetting $setting): void
    {
        if (! $setting) {
            return;
        }

        $encryption = $setting->encryption;

        Config::set('mail.default', 'smtp');
        Config::set('mail.mailers.smtp.host', $setting->host);
        Config::set('mail.mailers.smtp.port', $setting->port ?: 587);
        Config::set('mail.mailers.smtp.username', $setting->username);
        Config::set('mail.mailers.smtp.password', $setting->password);
        Config::set(
            'mail.mailers.smtp.encryption',
            $encryption === null || $encryption === MailEncryption::None ? null : $encryption->value,
        );

        if ($setting->from_address) {
            Config::set('mail.from.address', $setting->from_address);
        }

        if ($setting->from_name) {
            Config::set('mail.from.name', $setting->from_name);
        }

        Mail::purge('smtp');
    }

    public static function sendInquiryNotification(ContactInquiry $inquiry): void
    {
        app(self::class)->notifyForInquiry($inquiry);
    }

    public function notifyForInquiry(ContactInquiry $inquiry): void
    {
        $setting = ($this->mailSettings ?? app(MailSettingRepository::class))->current();

        if (! $setting || ! $setting->enabled || ! $setting->host || ! $setting->notify_email) {
            return;
        }

        try {
            self::apply($setting);

            $lines = [
                'New Pharmacy Portal Inquiry',
                '---------------------------',
                "Name: {$inquiry->name}",
                "Contact: {$inquiry->contact_info}",
                "Subject: {$inquiry->subject}",
            ];

            if ($inquiry->medicine_name) {
                $lines[] = "Medicine: {$inquiry->medicine_name}";
            }

            $lines[] = '';
            $lines[] = 'Message:';
            $lines[] = $inquiry->message;
            $lines[] = '';
            $lines[] = 'Submitted at: '.($inquiry->created_at?->toDateTimeString() ?? now()->toDateTimeString());

            $body = implode("\n", $lines);
            $subject = "[Pharmacy Inquiry] {$inquiry->subject}";

            Mail::raw($body, function ($message) use ($setting, $subject): void {
                $message->to((string) $setting->notify_email)
                    ->subject($subject);

                if ($setting->reply_to) {
                    $message->replyTo($setting->reply_to);
                }
            });
        } catch (\Throwable $e) {
            Log::warning('SMTP inquiry notification failed.', [
                'inquiry_id' => $inquiry->id,
                'host' => $setting->host,
                'port' => $setting->port ?: 587,
                'exception' => $e::class,
            ]);
        }
    }

    public function sendTestEmail(MailSetting $setting, string $recipient): void
    {
        self::apply($setting);

        Mail::raw(
            "This is a test email from your Pharmacy Portal SMTP configuration.\n\nSent at: ".now()->toDateTimeString(),
            function ($message) use ($recipient, $setting): void {
                $message->to($recipient)
                    ->subject('Pharmacy Portal - SMTP Test Email');

                if ($setting->reply_to) {
                    $message->replyTo($setting->reply_to);
                }
            }
        );
    }
}
