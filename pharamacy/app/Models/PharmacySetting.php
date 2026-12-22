<?php

namespace App\Models;

use App\Enums\PharmacyType;
use Illuminate\Database\Eloquent\Model;

class PharmacySetting extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'pharmacy_type' => PharmacyType::class,
        'show_purchase_rate' => 'boolean',
        'cold_chain_certified' => 'boolean',
        'is_published' => 'boolean',
        'section_toggles' => 'array',
        'stock_last_updated_at' => 'datetime',
        'info_last_updated_at' => 'datetime',
    ];
}
