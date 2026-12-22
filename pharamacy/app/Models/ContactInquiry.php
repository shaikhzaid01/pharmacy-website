<?php

namespace App\Models;

use App\Enums\InquiryStatus;
use Illuminate\Database\Eloquent\Model;

class ContactInquiry extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'status' => InquiryStatus::class,
        'read_at' => 'datetime',
    ];
}
