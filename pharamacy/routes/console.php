<?php

use App\Models\TeamInvitation;
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    TeamInvitation::query()
        ->whereNotNull('expires_at')
        ->where('expires_at', '<', now())
        ->delete();
})->daily()->description('Delete expired team invitations');

Schedule::command('queue:work --stop-when-empty --max-time=55 --tries=1 --timeout=300')
    ->everyMinute()
    ->withoutOverlapping()
    ->description('Process queued jobs on shared hosting');
