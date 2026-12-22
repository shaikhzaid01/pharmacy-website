<?php

namespace App\Models;

use App\Enums\Availability;
use App\Enums\ScheduleType;
use Illuminate\Database\Eloquent\Model;

class Medicine extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'availability' => Availability::class,
        'schedule_type' => ScheduleType::class,
        'quantity' => 'integer',
        'mrp' => 'decimal:2',
        'purchase_rate' => 'decimal:2',
    ];
}
