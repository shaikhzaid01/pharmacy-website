<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteContent extends Model
{
    protected $guarded = ['id'];

    /**
     * @return array<string, string>
     */
    public static function map(): array
    {
        /** @var array<string, string> $mapped */
        $mapped = static::query()->pluck('value', 'key')->toArray();

        return $mapped;
    }
}
