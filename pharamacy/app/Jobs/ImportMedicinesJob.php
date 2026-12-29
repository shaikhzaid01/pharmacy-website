<?php

namespace App\Jobs;

use App\Services\MedicineService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Throwable;

class ImportMedicinesJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public int $timeout = 300;

    /**
     * @param  array<string, int|null>|null  $columnMapping
     */
    public function __construct(
        public string $storedPath,
        public string $originalName,
        public string $extension,
        public int $userId,
        public ?array $columnMapping = null,
        public string $mrpFallbackMode = 'zero',
        public float $mrpMarkupPercent = 0.0,
    ) {}

    public static function statusCacheKey(int $userId): string
    {
        return "medicine_import_job_status_{$userId}";
    }

    public function handle(MedicineService $medicineService): void
    {
        Cache::put(self::statusCacheKey($this->userId), [
            'status' => 'processing',
            'file_name' => $this->originalName,
            'progress' => 5,
            'processed' => 0,
            'total' => 0,
            'message' => "Importing '{$this->originalName}' in the background...",
            'updated_at' => now()->toIso8601String(),
        ], now()->addHours(2));

        try {
            $skipped = 0;
            $estimatedMrpCount = 0;
            $backupSkipped = false;

            $imported = $medicineService->importFromPath(
                path: $this->storedPath,
                originalName: $this->originalName,
                extension: $this->extension,
                skipped: $skipped,
                columnMapping: $this->columnMapping,
                mrpFallbackMode: $this->mrpFallbackMode,
                mrpMarkupPercent: $this->mrpMarkupPercent,
                backupUserId: $this->userId,
                estimatedMrpCount: $estimatedMrpCount,
                backupSkipped: $backupSkipped,
                onProgress: function (int $processed, int $total): void {
                    $percent = $total > 0 ? min(99, max(5, (int) round(($processed / $total) * 100))) : 5;
                    Cache::put(self::statusCacheKey($this->userId), [
                        'status' => 'processing',
                        'file_name' => $this->originalName,
                        'progress' => $percent,
                        'processed' => $processed,
                        'total' => $total,
                        'message' => "Importing '{$this->originalName}' — {$processed} of {$total} rows ({$percent}%)",
                        'updated_at' => now()->toIso8601String(),
                    ], now()->addHours(2));
                },
            );

            $message = "Imported/updated {$imported} medicines from '{$this->originalName}'.";
            if ($estimatedMrpCount > 0) {
                $pct = rtrim(rtrim(number_format($this->mrpMarkupPercent, 2, '.', ''), '0'), '.');
                $message .= " ({$estimatedMrpCount} missing MRP estimated at PTR +{$pct}%.)";
            }
            if ($skipped > 0) {
                $message .= " ({$skipped} row".($skipped === 1 ? '' : 's').' skipped.)';
            }
            if ($backupSkipped) {
                $message .= ' (Rollback snapshot skipped for >5,000 rows.)';
            }

            Cache::put(self::statusCacheKey($this->userId), [
                'status' => 'completed',
                'file_name' => $this->originalName,
                'progress' => 100,
                'processed' => $imported,
                'total' => $imported,
                'imported' => $imported,
                'skipped' => $skipped,
                'message' => $message,
                'updated_at' => now()->toIso8601String(),
            ], now()->addHours(2));
        } catch (Throwable $e) {
            Log::error('Queued medicine import failed.', [
                'action' => 'import_async_failed',
                'user_id' => $this->userId,
                'file_name' => $this->originalName,
                'error' => $e->getMessage(),
            ]);

            Cache::put(self::statusCacheKey($this->userId), [
                'status' => 'failed',
                'file_name' => $this->originalName,
                'message' => "Background import failed for '{$this->originalName}': {$e->getMessage()}",
                'updated_at' => now()->toIso8601String(),
            ], now()->addHours(2));
        } finally {
            if (is_file($this->storedPath)) {
                @unlink($this->storedPath);
            }
        }
    }
}
