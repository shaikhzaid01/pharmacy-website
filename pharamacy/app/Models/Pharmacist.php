<?php

namespace App\Models;

use App\Enums\PharmacistStatus;
use Illuminate\Database\Eloquent\Model;

class Pharmacist extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'status' => PharmacistStatus::class,
        'experience_years' => 'integer',
    ];
}
