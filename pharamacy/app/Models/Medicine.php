<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Medicine extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'quantity' => 'integer',
        'mrp' => 'decimal:2',
        'purchase_rate' => 'decimal:2',
    ];
}
