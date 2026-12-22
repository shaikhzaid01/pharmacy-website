<?php

namespace App\Repositories;

use App\Enums\MailEncryption;
use App\Models\MailSetting;

/**
 * @extends BaseRepository<MailSetting>
 */
class MailSettingRepository extends BaseRepository
{
    protected function model(): string
    {
        return MailSetting::class;
    }

    public function current(): ?MailSetting
    {
        return $this->query()->first();
    }

    public function firstOrCreateDefault(): MailSetting
    {
        return $this->query()->firstOrCreate(
            ['id' => 1],
            [
                'enabled' => false,
                'port' => 587,
                'encryption' => MailEncryption::Tls->value,
            ],
        );
    }
}
