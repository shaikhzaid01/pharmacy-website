<?php

use App\Models\TeamInvitation;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    TeamInvitation::query()
        ->whereNotNull('expires_at')
        ->where('expires_at', '<', now())
        ->delete();
})->daily()->description('Delete expired team invitations');

Schedule::call(function () {
    Artisan::call('queue:work', [
        '--stop-when-empty' => true,
        '--max-time' => 55,
        '--tries' => 1,
        '--timeout' => 300,
    ]);
})
    ->everyMinute()
    ->name('queue-work-shared-hosting')
    ->withoutOverlapping()
    ->description('Process queued jobs in-process without proc_open on shared hosting');
