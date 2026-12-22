<?php

namespace App\Models;

use App\Enums\MailEncryption;
use Illuminate\Database\Eloquent\Model;

/**
 * @property MailEncryption|null $encryption
 */
class MailSetting extends Model
{
    protected $guarded = ['id'];

    protected $hidden = ['password'];

    protected $casts = [
        'enabled' => 'boolean',
        'port' => 'integer',
        'encryption' => MailEncryption::class,
        'password' => 'encrypted',
    ];
}
