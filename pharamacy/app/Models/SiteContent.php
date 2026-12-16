<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteContent extends Model
{
    protected $guarded = ['id'];

    public static function map(): array
    {
        return static::query()->pluck('value', 'key')->toArray();
    }
}
