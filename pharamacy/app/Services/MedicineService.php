<?php

namespace App\Services;

use App\Enums\Availability;
use App\Enums\ScheduleType;
use App\Exceptions\BusinessRuleViolationException;
use App\Exceptions\PharmacyException;
use App\Exceptions\ServiceException;
use App\Models\Medicine;
use App\Repositories\MedicineRepository;
use App\Repositories\PharmacySettingRepository;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MedicineService
{
    private const IMPORT_BACKUP_TTL_HOURS = 24;

    private const MAX_BACKUP_ROWS = 5000;

    private const BATCH_SIZE = 250;

    private const MAX_DECIMAL_PRICE = 99999999.99;

    private const IMPORT_LOCK_KEY = 'medicine_import_lock';

    private const IMPORT_LOCK_SECONDS = 120;

    /**
     * Supported target fields for universal CSV/Excel stock import with
     * common header aliases from Marg ERP, Tally, Busy, Vyapar, and Excel exports.
     *
     * @var array<string, array{label: string, required: bool, hint: string, aliases: list<string>}>
     */
    public const IMPORT_FIELDS = [
        'name' => [
            'label' => 'Medicine / Item Name',
            'required' => true,
            'hint' => 'e.g. Item Name, Particulars, Product',
            'aliases' => ['name', 'item name', 'medicine', 'medicine name', 'product name', 'product', 'particulars', 'item', 'drug name', 'description', 'stock item'],
        ],
        'quantity' => [
            'label' => 'Stock Quantity',
            'required' => false,
            'hint' => 'e.g. Closing Stock, Qty, Balance',
            'aliases' => ['quantity', 'qty', 'stock', 'current stock', 'closing stock', 'cl stock', 'closing qty', 'bal qty', 'balance', 'available qty', 'avl qty', 'total stock', 'closing balance'],
        ],
        'mrp' => [
            'label' => 'MRP (₹)',
            'required' => false,
            'hint' => 'e.g. MRP, M.R.P., Sale Rate',
            'aliases' => ['mrp', 'm.r.p.', 'm.r.p', 'max retail price', 'selling price', 'sale rate', 'rate', 'price', 'std rate', 'retail rate'],
        ],
        'purchase_rate' => [
            'label' => 'Purchase Rate / PTR (₹)',
            'required' => false,
            'hint' => 'e.g. PTR, P.Rate, Cost Price',
            'aliases' => ['purchase_rate', 'purchase rate', 'ptr', 'p.t.r', 'p rate', 'pur rate', 'rate pur', 'cost', 'cost price', 'buying price', 'landing rate'],
        ],
        'stock_value' => [
            'label' => 'Total Stock Value (auto ÷ Qty → PTR)',
            'required' => false,
            'hint' => 'For reports with Qty & Value instead of PTR',
            'aliases' => ['stock_value', 'stock value', 'value', 'total value', 'closing value', 'amount', 'net value'],
        ],
        'brand_name' => [
            'label' => 'Brand Name',
            'required' => false,
            'hint' => 'e.g. Brand, Brand Name',
            'aliases' => ['brand_name', 'brand name', 'brand'],
        ],
        'generic_name' => [
            'label' => 'Generic / Salt Name',
            'required' => false,
            'hint' => 'e.g. Generic, Salt, Composition',
            'aliases' => ['generic_name', 'generic name', 'generic', 'salt', 'composition', 'formula', 'content'],
        ],
        'manufacturer' => [
            'label' => 'Company / Manufacturer',
            'required' => false,
            'hint' => 'e.g. Company, Mfg, Mkt, Group',
            'aliases' => ['manufacturer', 'company', 'company name', 'mkt', 'mfg', 'mfg by', 'brand company', 'group'],
        ],
        'category' => [
            'label' => 'Category',
            'required' => false,
            'hint' => 'e.g. Category, Class, Department',
            'aliases' => ['category', 'cat', 'department', 'class', 'therapeutic'],
        ],
        'dosage_form' => [
            'label' => 'Dosage Form / Unit',
            'required' => false,
            'hint' => 'e.g. Form, Tablet, Unit',
            'aliases' => ['dosage_form', 'dosage form', 'form', 'type', 'packing type', 'unit'],
        ],
        'pack_size' => [
            'label' => 'Pack Size',
            'required' => false,
            'hint' => 'e.g. Packing, Pack, UOM',
            'aliases' => ['pack_size', 'pack size', 'pack', 'packing', 'uom', 'strip size'],
        ],
        'schedule_type' => [
            'label' => 'Schedule Type (OTC / H / H1 / X)',
            'required' => false,
            'hint' => 'e.g. Schedule, Rx Type',
            'aliases' => ['schedule_type', 'schedule type', 'schedule', 'rx', 'drug schedule'],
        ],
        'availability' => [
            'label' => 'Availability Status',
            'required' => false,
            'hint' => 'Auto-calculated from qty if skipped',
            'aliases' => ['availability', 'status', 'stock status'],
        ],
    ];

    public function __construct(
        protected MedicineRepository $repository,
        protected PharmacySettingRepository $settings,
        protected SpreadsheetReader $spreadsheetReader,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Medicine>
     */
    public function listForAdmin(?string $search = null, ?string $availability = null, int $perPage = 20): LengthAwarePaginator
    {
        $availabilityEnum = $availability !== null ? Availability::tryFrom($availability) : null;

        return $this->repository->searchPaginated(
            search: $search !== null ? trim($search) : null,
            availability: $availabilityEnum,
            perPage: $perPage,
        );
    }

    /**
     * @return LengthAwarePaginator<int, Medicine>
     */
    public function listForPublic(
        ?string $search = null,
        ?string $availability = null,
        ?string $category = null,
        ?string $schedule = null,
        string $sort = 'name_asc',
        int $perPage = 20,
    ): LengthAwarePaginator {
        return $this->repository->publicPaginate(
            search: $search !== null ? trim($search) : null,
            availability: $availability !== null ? Availability::tryFrom($availability) : null,
            category: $category !== null ? trim($category) : null,
            schedule: $schedule !== null ? ScheduleType::tryFrom($schedule) : null,
            sort: $sort !== '' ? $sort : 'name_asc',
            perPage: $perPage,
        );
    }

    /**
     * @return Collection<int, Medicine>
     */
    public function featuredForPublic(int $limit = 6): Collection
    {
        return $this->repository->featuredAvailable($limit);
    }

    /**
     * @return \Illuminate\Support\Collection<int, string>
     */
    public function categories(): \Illuminate\Support\Collection
    {
        return $this->repository->distinctCategories();
    }

    public function totalCount(): int
    {
        return $this->repository->count();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Medicine
    {
        $data['schedule_type'] = ! empty($data['schedule_type'])
            ? $data['schedule_type']
            : ScheduleType::OTC->value;

        try {
            return DB::transaction(function () use ($data): Medicine {
                $medicine = $this->repository->create($data);
                $this->settings->touchStockUpdated();

                return $medicine;
            });
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to create medicine.', 500, $e);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Medicine $medicine, array $data): Medicine
    {
        $data['schedule_type'] = ! empty($data['schedule_type'])
            ? $data['schedule_type']
            : ScheduleType::OTC->value;

        try {
            return DB::transaction(function () use ($medicine, $data): Medicine {
                $updated = $this->repository->updateModel($medicine, $data);
                $this->settings->touchStockUpdated();

                return $updated;
            });
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to update medicine.', 500, $e);
        }
    }

    public function delete(Medicine $medicine): void
    {
        try {
            DB::transaction(function () use ($medicine): void {
                $this->repository->deleteModel($medicine);
                $this->settings->touchStockUpdated();
            });
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to delete medicine.', 500, $e);
        }
    }

    /**
     * Read the uploaded CSV/Excel file and return headers, sample rows, and
     * an auto-detected column mapping for the universal import UI.
     *
     * @return array{
     *     headers: list<string>,
     *     sample_rows: list<list<string>>,
     *     total_rows: int,
     *     suggested_mapping: array<string, int|null>,
     *     fields: list<array{key: string, label: string, required: bool, hint: string}>,
     * }
     */
    public function previewImport(UploadedFile $file): array
    {
        $parsed = $this->spreadsheetReader->read($file, limitRows: 5);

        $fields = [];
        foreach (self::IMPORT_FIELDS as $key => $meta) {
            $fields[] = [
                'key' => $key,
                'label' => $meta['label'],
                'required' => $meta['required'],
                'hint' => $meta['hint'],
            ];
        }

        return [
            'headers' => $parsed['headers'],
            'sample_rows' => $parsed['rows'],
            'total_rows' => $parsed['total_rows'],
            'suggested_mapping' => $this->suggestColumnMapping($parsed['headers']),
            'fields' => $fields,
        ];
    }

    /**
     * Import medicines from an uploaded CSV, Excel (.xlsx), or fixed-width TXT report.
     *
     * @param  array<string, int|null>|null  $columnMapping
     */
    public function importCsv(
        UploadedFile $file,
        int &$skipped = 0,
        ?array $columnMapping = null,
        string $mrpFallbackMode = 'zero',
        float $mrpMarkupPercent = 0.0,
        ?int $backupUserId = null,
        ?int &$estimatedMrpCount = null,
        bool &$backupSkipped = false,
    ): int {
        $path = $file->getRealPath();
        if ($path === false || ! is_readable($path)) {
            throw new BusinessRuleViolationException('Unable to locate uploaded file.');
        }

        return $this->importFromPath(
            path: $path,
            originalName: $file->getClientOriginalName(),
            extension: strtolower($file->getClientOriginalExtension()),
            skipped: $skipped,
            columnMapping: $columnMapping,
            mrpFallbackMode: $mrpFallbackMode,
            mrpMarkupPercent: $mrpMarkupPercent,
            backupUserId: $backupUserId,
            estimatedMrpCount: $estimatedMrpCount,
            backupSkipped: $backupSkipped,
        );
    }

    /**
     * Import medicines from a local file path (shared by sync uploads and async queued jobs).
     * Includes concurrency lock, batch DB writes, column-length clamping, decimal overflow guard,
     * formula-injection neutralization, compressed 24h undo snapshot, and structured audit logs.
     *
     * @param  array<string, int|null>|null  $columnMapping
     * @param  (callable(int, int): void)|null  $onProgress
     */
    public function importFromPath(
        string $path,
        string $originalName,
        string $extension,
        int &$skipped = 0,
        ?array $columnMapping = null,
        string $mrpFallbackMode = 'zero',
        float $mrpMarkupPercent = 0.0,
        ?int $backupUserId = null,
        ?int &$estimatedMrpCount = null,
        bool &$backupSkipped = false,
        ?callable $onProgress = null,
    ): int {
        $startedAt = microtime(true);
        $skipped = 0;
        $estimatedMrpCount = 0;
        $backupSkipped = false;
        $mrpFallbackMode = $mrpFallbackMode === 'markup' ? 'markup' : 'zero';
        $mrpMarkupPercent = max(0.0, min(500.0, $mrpMarkupPercent));

        try {
            $parsed = $this->spreadsheetReader->readFromPath($path, $extension);
            $headers = $parsed['headers'];
            $rows = $parsed['rows'];

            $mapping = $this->resolveEffectiveMapping($headers, $columnMapping);

            if (! isset($mapping['name']) || $mapping['name'] === null) {
                throw new BusinessRuleViolationException('Please map a column to Medicine / Item Name before importing.');
            }

            // Prepare & deduplicate rows in memory (last occurrence per medicine name wins within a file).
            $preparedByName = [];
            $skippedEmptyName = 0;

            foreach ($rows as $row) {
                $name = $this->clampedText($row, $mapping['name'] ?? null, 255);

                if ($name === '') {
                    $skippedEmptyName++;
                    $skipped++;

                    continue;
                }

                $rawQty = $this->cellValue($row, $mapping['quantity'] ?? null);
                $quantity = $this->parseIntValue($rawQty);

                $rawAvailability = strtolower($this->cellValue($row, $mapping['availability'] ?? null));
                $availability = Availability::tryFrom($rawAvailability) ?? Availability::fromQuantity($quantity);

                $rawSchedule = $this->cellValue($row, $mapping['schedule_type'] ?? null);
                $schedule = $this->parseScheduleType($rawSchedule);

                $rawPurchaseRate = $this->cellValue($row, $mapping['purchase_rate'] ?? null);
                $purchaseRate = $rawPurchaseRate !== '' ? $this->parseDecimalPrice($rawPurchaseRate) : null;

                // Smart fallback: when a report only provides Total Stock Value (e.g. TXT closing stock reports),
                // derive per-unit Purchase Rate (PTR) as round(stock_value / quantity, 2).
                if ($purchaseRate === null) {
                    $rawStockValue = $this->cellValue($row, $mapping['stock_value'] ?? null);
                    if ($rawStockValue !== '' && $quantity > 0) {
                        $stockValue = $this->parseFloatValue($rawStockValue);
                        $purchaseRate = min(self::MAX_DECIMAL_PRICE, round($stockValue / $quantity, 2));
                    }
                }

                // Missing MRP fallback: applies ONLY to rows where MRP is missing or 0.
                $rawMrp = $this->cellValue($row, $mapping['mrp'] ?? null);
                $parsedMrp = $rawMrp !== '' ? $this->parseDecimalPrice($rawMrp) : 0.0;

                if ($parsedMrp > 0) {
                    $mrp = $parsedMrp;
                } elseif ($mrpFallbackMode === 'markup' && $purchaseRate !== null && $purchaseRate > 0 && $mrpMarkupPercent > 0) {
                    $mrp = min(self::MAX_DECIMAL_PRICE, round($purchaseRate * (1 + ($mrpMarkupPercent / 100)), 2));
                    $estimatedMrpCount++;
                } else {
                    $mrp = 0.0;
                }

                $preparedByName[$name] = [
                    'name' => $name,
                    'brand_name' => $this->nullableClampedText($row, $mapping['brand_name'] ?? null, 255),
                    'generic_name' => $this->nullableClampedText($row, $mapping['generic_name'] ?? null, 255),
                    'manufacturer' => $this->nullableClampedText($row, $mapping['manufacturer'] ?? null, 255),
                    'category' => $this->nullableClampedText($row, $mapping['category'] ?? null, 120),
                    'dosage_form' => $this->nullableClampedText($row, $mapping['dosage_form'] ?? null, 100),
                    'pack_size' => $this->nullableClampedText($row, $mapping['pack_size'] ?? null, 100),
                    'schedule_type' => $schedule->value,
                    'availability' => $availability->value,
                    'quantity' => $quantity,
                    'mrp' => $mrp,
                    'purchase_rate' => $purchaseRate,
                ];
            }

            $imported = count($preparedByName);
            $createdCount = 0;
            $updatedCount = 0;
            $createdIds = [];
            $updatedRows = [];
            $previousStockUpdatedAt = null;

            Cache::lock(self::IMPORT_LOCK_KEY, self::IMPORT_LOCK_SECONDS)->block(10, function () use (
                $preparedByName,
                $backupUserId,
                $onProgress,
                $imported,
                &$createdCount,
                &$updatedCount,
                &$createdIds,
                &$updatedRows,
                &$previousStockUpdatedAt,
            ): void {
                $previousStockUpdatedAt = $this->settings->current()?->stock_last_updated_at?->toIso8601String();
                $canBackup = $backupUserId !== null && count($preparedByName) <= self::MAX_BACKUP_ROWS;

                DB::transaction(function () use (
                    $preparedByName,
                    $canBackup,
                    $onProgress,
                    $imported,
                    &$createdCount,
                    &$updatedCount,
                    &$createdIds,
                    &$updatedRows,
                ): void {
                    $now = now();
                    $allNames = array_keys($preparedByName);

                    /** @var array<string, Medicine> $existingByName */
                    $existingByName = [];
                    foreach (array_chunk($allNames, 500) as $nameChunk) {
                        $found = Medicine::query()->whereIn('name', $nameChunk)->get();
                        foreach ($found as $model) {
                            $existingByName[$model->name] = $model;
                        }
                    }

                    $toInsert = [];
                    $newNames = [];
                    $toUpdate = [];

                    foreach ($preparedByName as $name => $attributes) {
                        if (isset($existingByName[$name])) {
                            $existing = $existingByName[$name];
                            if ($canBackup) {
                                $updatedRows[$existing->id] = $existing->getRawOriginal();
                            }
                            $attributes['id'] = $existing->id;
                            $attributes['updated_at'] = $now;
                            $toUpdate[] = $attributes;
                        } else {
                            $attributes['created_at'] = $now;
                            $attributes['updated_at'] = $now;
                            $toInsert[] = $attributes;
                            $newNames[] = $name;
                        }
                    }

                    $createdCount = count($toInsert);
                    $updatedCount = count($toUpdate);
                    $processed = 0;

                    if ($onProgress !== null) {
                        $onProgress(0, $imported);
                    }

                    foreach (array_chunk($toInsert, self::BATCH_SIZE) as $chunk) {
                        Medicine::query()->insert($chunk);
                        $processed += count($chunk);
                        if ($onProgress !== null) {
                            $onProgress($processed, $imported);
                        }
                    }

                    foreach (array_chunk($toUpdate, self::BATCH_SIZE) as $chunk) {
                        Medicine::query()->upsert(
                            $chunk,
                            ['id'],
                            [
                                'brand_name',
                                'generic_name',
                                'manufacturer',
                                'category',
                                'dosage_form',
                                'pack_size',
                                'schedule_type',
                                'availability',
                                'quantity',
                                'mrp',
                                'purchase_rate',
                                'updated_at',
                            ],
                        );
                        $processed += count($chunk);
                        if ($onProgress !== null) {
                            $onProgress($processed, $imported);
                        }
                    }

                    if ($canBackup && $newNames !== []) {
                        foreach (array_chunk($newNames, 500) as $nameChunk) {
                            $ids = Medicine::query()->whereIn('name', $nameChunk)->pluck('id')->all();
                            foreach ($ids as $id) {
                                $createdIds[] = (int) $id;
                            }
                        }
                    }

                    $this->settings->touchStockUpdated();
                });
            });

            if ($backupUserId !== null && $imported > 0) {
                if ($imported <= self::MAX_BACKUP_ROWS) {
                    $this->storeBackupSnapshot($backupUserId, [
                        'file_name' => $originalName,
                        'imported_count' => $imported,
                        'created_ids' => array_values(array_unique($createdIds)),
                        'updated_rows' => $updatedRows,
                        'previous_stock_updated_at' => $previousStockUpdatedAt,
                        'created_at' => now()->toIso8601String(),
                    ]);
                } else {
                    $backupSkipped = true;
                    Log::warning('Medicine import rollback snapshot skipped due to row limit.', [
                        'user_id' => $backupUserId,
                        'file_name' => $originalName,
                        'imported' => $imported,
                        'max_backup_rows' => self::MAX_BACKUP_ROWS,
                    ]);
                }
            }

            Log::info('Medicine stock import completed.', [
                'action' => 'import',
                'user_id' => $backupUserId,
                'file_name' => $originalName,
                'imported' => $imported,
                'created' => $createdCount,
                'updated' => $updatedCount,
                'skipped' => $skipped,
                'skipped_empty_name' => $skippedEmptyName,
                'estimated_mrp_count' => $estimatedMrpCount,
                'mrp_fallback_mode' => $mrpFallbackMode,
                'mrp_markup_percent' => $mrpMarkupPercent,
                'backup_skipped' => $backupSkipped,
                'duration_ms' => (int) round((microtime(true) - $startedAt) * 1000),
            ]);

            return $imported;
        } catch (LockTimeoutException $e) {
            throw new BusinessRuleViolationException('Another stock import or rollback is currently running. Please wait a moment and try again.');
        } catch (PharmacyException $e) {
            throw $e;
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to import medicines file. No changes were saved.', 500, $e);
        }
    }

    /**
     * Lightweight metadata for the admin's undo/rollback banner.
     *
     * @return array{file_name: string, imported_count: int, created_count: int, updated_count: int, created_at: string}|null
     */
    public function getLastImportBackupSummary(int $userId): ?array
    {
        $backup = $this->loadBackupSnapshot($userId);

        if ($backup === null) {
            return null;
        }

        return [
            'file_name' => (string) ($backup['file_name'] ?? 'Stock import'),
            'imported_count' => (int) ($backup['imported_count'] ?? 0),
            'created_count' => count(is_array($backup['created_ids'] ?? null) ? $backup['created_ids'] : []),
            'updated_count' => count(is_array($backup['updated_rows'] ?? null) ? $backup['updated_rows'] : []),
            'created_at' => (string) ($backup['created_at'] ?? ''),
        ];
    }

    /**
     * Undo the most recent import for this admin user atomically.
     *
     * @return array{deleted_count: int, restored_count: int, file_name: string}
     */
    public function rollbackLastImport(int $userId): array
    {
        $backup = $this->loadBackupSnapshot($userId);

        if ($backup === null) {
            throw new BusinessRuleViolationException('No recent import backup is available to roll back.');
        }

        /** @var list<int> $createdIds */
        $createdIds = is_array($backup['created_ids'] ?? null) ? $backup['created_ids'] : [];
        /** @var array<int|string, array<string, mixed>> $updatedRows */
        $updatedRows = is_array($backup['updated_rows'] ?? null) ? $backup['updated_rows'] : [];
        $previousStockUpdatedAt = $backup['previous_stock_updated_at'] ?? null;
        $fileName = (string) ($backup['file_name'] ?? 'Stock import');

        try {
            $deletedCount = 0;
            $restoredCount = 0;

            Cache::lock(self::IMPORT_LOCK_KEY, self::IMPORT_LOCK_SECONDS)->block(10, function () use (
                $createdIds,
                $updatedRows,
                $previousStockUpdatedAt,
                &$deletedCount,
                &$restoredCount,
            ): void {
                DB::transaction(function () use ($createdIds, $updatedRows, $previousStockUpdatedAt, &$deletedCount, &$restoredCount): void {
                    if ($createdIds !== []) {
                        foreach (array_chunk($createdIds, 500) as $idChunk) {
                            $deletedCount += Medicine::query()->whereIn('id', $idChunk)->delete();
                        }
                    }

                    foreach ($updatedRows as $rawRow) {
                        $id = $rawRow['id'] ?? null;
                        if ($id === null) {
                            continue;
                        }

                        unset($rawRow['id'], $rawRow['created_at'], $rawRow['updated_at']);
                        Medicine::query()->updateOrCreate(['id' => $id], $rawRow);
                        $restoredCount++;
                    }

                    $this->settings->updateCurrent([
                        'stock_last_updated_at' => is_string($previousStockUpdatedAt) && $previousStockUpdatedAt !== ''
                            ? $previousStockUpdatedAt
                            : null,
                    ]);
                });
            });

            Cache::forget($this->backupCacheKey($userId));

            Log::info('Medicine stock import rolled back.', [
                'action' => 'rollback',
                'user_id' => $userId,
                'file_name' => $fileName,
                'deleted_count' => $deletedCount,
                'restored_count' => $restoredCount,
            ]);

            return [
                'deleted_count' => $deletedCount,
                'restored_count' => $restoredCount,
                'file_name' => $fileName,
            ];
        } catch (LockTimeoutException $e) {
            throw new BusinessRuleViolationException('Another stock import or rollback is currently running. Please wait a moment and try again.');
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to roll back the last import. Database was left unchanged.', 500, $e);
        }
    }

    /**
     * @param  array<string, mixed>  $snapshot
     */
    private function storeBackupSnapshot(int $userId, array $snapshot): void
    {
        $json = json_encode($snapshot);

        if (is_string($json) && function_exists('gzcompress')) {
            $compressed = gzcompress($json, 6);
            if ($compressed !== false) {
                Cache::put(
                    $this->backupCacheKey($userId),
                    ['__gz' => base64_encode($compressed)],
                    now()->addHours(self::IMPORT_BACKUP_TTL_HOURS),
                );

                return;
            }
        }

        Cache::put(
            $this->backupCacheKey($userId),
            $snapshot,
            now()->addHours(self::IMPORT_BACKUP_TTL_HOURS),
        );
    }

    /**
     * @return array<string, mixed>|null
     */
    private function loadBackupSnapshot(int $userId): ?array
    {
        $stored = Cache::get($this->backupCacheKey($userId));

        if (! is_array($stored)) {
            return null;
        }

        if (isset($stored['__gz']) && is_string($stored['__gz']) && function_exists('gzuncompress')) {
            $binary = base64_decode($stored['__gz'], true);
            if ($binary === false) {
                return null;
            }
            $json = gzuncompress($binary);
            if ($json === false) {
                return null;
            }
            $decoded = json_decode($json, true);

            return is_array($decoded) ? $decoded : null;
        }

        return $stored;
    }

    private function backupCacheKey(int $userId): string
    {
        return "medicine_import_backup_{$userId}";
    }

    /**
     * Auto-match uploaded column headers to app fields using exact matches first,
     * then normalized aliases (Marg ERP, Tally, Busy, etc.).
     *
     * @param  list<string>  $headers
     * @return array<string, int|null>
     */
    private function suggestColumnMapping(array $headers): array
    {
        $normalizedHeaders = array_map(
            fn (string $header): string => $this->normalizeHeader($header),
            $headers,
        );

        $mapping = array_fill_keys(array_keys(self::IMPORT_FIELDS), null);
        $usedIndices = [];

        // Pass 1: exact matches across all fields first so fuzzy matching never steals an exact column.
        foreach (self::IMPORT_FIELDS as $field => $meta) {
            foreach ($meta['aliases'] as $alias) {
                $normAlias = $this->normalizeHeader($alias);
                foreach ($normalizedHeaders as $idx => $header) {
                    if (isset($usedIndices[$idx]) || $header === '') {
                        continue;
                    }

                    if ($header === $normAlias) {
                        $mapping[$field] = $idx;
                        $usedIndices[$idx] = true;
                        break 2;
                    }
                }
            }
        }

        // Pass 2: fallback partial match only for still-unmapped fields and unused headers.
        foreach (self::IMPORT_FIELDS as $field => $meta) {
            if ($mapping[$field] !== null) {
                continue;
            }

            foreach ($meta['aliases'] as $alias) {
                $normAlias = $this->normalizeHeader($alias);
                if (strlen($normAlias) < 3) {
                    continue;
                }

                foreach ($normalizedHeaders as $idx => $header) {
                    if (isset($usedIndices[$idx]) || $header === '') {
                        continue;
                    }

                    if (str_contains($header, $normAlias)) {
                        $mapping[$field] = $idx;
                        $usedIndices[$idx] = true;
                        break 2;
                    }
                }
            }
        }

        return $mapping;
    }

    /**
     * @param  list<string>  $headers
     * @param  array<string, int|null>|null  $columnMapping
     * @return array<string, int|null>
     */
    private function resolveEffectiveMapping(array $headers, ?array $columnMapping): array
    {
        if ($columnMapping === null) {
            return $this->suggestColumnMapping($headers);
        }

        $maxIndex = count($headers) - 1;
        $sanitized = [];

        foreach (array_keys(self::IMPORT_FIELDS) as $field) {
            $idx = $columnMapping[$field] ?? null;

            if (is_int($idx) && $idx >= 0 && $idx <= $maxIndex) {
                $sanitized[$field] = $idx;
            } else {
                $sanitized[$field] = null;
            }
        }

        return $sanitized;
    }

    private function normalizeHeader(string $header): string
    {
        $clean = strtolower(trim($header));
        $clean = (string) preg_replace('/[^a-z0-9]+/', ' ', $clean);

        return trim($clean);
    }

    /**
     * @param  list<string>  $row
     */
    private function cellValue(array $row, ?int $index): string
    {
        if ($index === null || ! array_key_exists($index, $row)) {
            return '';
        }

        return trim($row[$index]);
    }

    /**
     * @param  list<string>  $row
     */
    private function clampedText(array $row, ?int $index, int $maxLength): string
    {
        $clean = $this->sanitizeSpreadsheetText($this->cellValue($row, $index));

        return mb_substr($clean, 0, $maxLength);
    }

    /**
     * @param  list<string>  $row
     */
    private function nullableClampedText(array $row, ?int $index, int $maxLength): ?string
    {
        $value = $this->clampedText($row, $index, $maxLength);

        return $value !== '' ? $value : null;
    }

    /**
     * Neutralize spreadsheet formula-injection prefixes (=, +, @, or non-numeric leading -)
     * while leaving normal text and medicine names intact.
     */
    private function sanitizeSpreadsheetText(string $value): string
    {
        $value = trim((string) preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $value));

        if ($value === '') {
            return '';
        }

        $first = $value[0];
        if ($first === '=' || $first === '+' || $first === '@' || $first === "\t" || $first === "\r") {
            return ltrim($value, "=+\t\r@ ");
        }

        return $value;
    }

    private function parseDecimalPrice(string $raw): float
    {
        return min(self::MAX_DECIMAL_PRICE, $this->parseFloatValue($raw));
    }

    /**
     * Parse integer quantities safely from strings like "50", "50.00", "1,200", or "40 Nos".
     */
    private function parseIntValue(string $raw): int
    {
        if ($raw === '') {
            return 0;
        }

        $cleaned = str_replace(',', '', $raw);
        if (preg_match('/-?\d+(?:\.\d+)?/', $cleaned, $matches) !== 1) {
            return 0;
        }

        return max(0, (int) floor((float) $matches[0]));
    }

    /**
     * Parse decimal prices safely from strings like "₹ 125.50", "Rs. 45", or "1,200.00".
     */
    private function parseFloatValue(string $raw): float
    {
        if ($raw === '') {
            return 0.0;
        }

        $cleaned = str_replace(',', '', $raw);
        if (preg_match('/-?\d+(?:\.\d+)?/', $cleaned, $matches) !== 1) {
            return 0.0;
        }

        return max(0.0, (float) $matches[0]);
    }

    private function parseScheduleType(string $raw): ScheduleType
    {
        if ($raw === '') {
            return ScheduleType::OTC;
        }

        $exact = ScheduleType::tryFrom($raw);
        if ($exact !== null) {
            return $exact;
        }

        foreach (ScheduleType::cases() as $case) {
            if (strcasecmp($case->value, $raw) === 0) {
                return $case;
            }
        }

        return ScheduleType::OTC;
    }

    public function generateSampleCsv(): string
    {
        return "name,brand_name,generic_name,manufacturer,category,dosage_form,pack_size,schedule_type,availability,quantity,mrp,purchase_rate\n"
            ."Paracetamol 500mg Tab,Calpol 500,Paracetamol,GSK,Pain Relief,Tablet,15 Tablets,OTC,in_stock,100,30.50,21.00\n"
            ."Cetirizine 10mg Tab,Okacet,Cetirizine,Cipla,Allergy,Tablet,10 Tablets,OTC,low_stock,10,22.00,14.00\n";
    }
}
