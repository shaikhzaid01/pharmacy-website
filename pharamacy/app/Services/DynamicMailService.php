<?php

namespace App\Services;

use App\Models\ContactInquiry;
use App\Models\MailSetting;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class DynamicMailService
{
    public static function apply(?MailSetting $setting): void
    {
        if (! $setting) {
            return;
        }

        Config::set('mail.default', 'smtp');
        Config::set('mail.mailers.smtp.host', $setting->host);
        Config::set('mail.mailers.smtp.port', $setting->port ?: 587);
        Config::set('mail.mailers.smtp.username', $setting->username);
        Config::set('mail.mailers.smtp.password', $setting->password);
        Config::set('mail.mailers.smtp.encryption', $setting->encryption === 'none' ? null : $setting->encryption);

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
        $setting = MailSetting::first();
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
            $lines[] = 'Submitted at: ' . ($inquiry->created_at?->toDateTimeString() ?? now()->toDateTimeString());

            $body = implode("\n", $lines);
            $subject = "[Pharmacy Inquiry] {$inquiry->subject}";

            Mail::raw($body, function ($message) use ($setting, $subject) {
                $message->to($setting->notify_email)
                    ->subject($subject);

                if ($setting->reply_to) {
                    $message->replyTo($setting->reply_to);
                }
            });
        } catch (\Throwable $e) {
            Log::warning('SMTP inquiry notification failed: ' . $e->getMessage());
        }
    }
}
