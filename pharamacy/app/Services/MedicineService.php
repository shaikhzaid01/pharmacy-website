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
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MedicineService
{
    public function __construct(
        protected MedicineRepository $repository,
        protected PharmacySettingRepository $settings,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Medicine>
     */
    public function listForAdmin(?string $search = null, ?string $availability = null, int $perPage = 25): LengthAwarePaginator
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

    public function importCsv(UploadedFile $file, int &$skipped = 0): int
    {
        $skipped = 0;
        $path = $file->getRealPath();

        if ($path === false) {
            throw new BusinessRuleViolationException('Unable to locate uploaded CSV file.');
        }

        $handle = fopen($path, 'r');

        if ($handle === false) {
            throw new BusinessRuleViolationException('Unable to open uploaded CSV file.');
        }

        try {
            $header = fgetcsv($handle);

            if ($header === false || $header === [null]) {
                throw new BusinessRuleViolationException('CSV file is empty.');
            }

            $normalizedHeader = array_map(
                static fn (?string $column): string => strtolower(trim((string) preg_replace('/^\xEF\xBB\xBF/', '', (string) $column))),
                $header,
            );

            $imported = 0;
            $skippedMalformed = 0;
            $skippedEmptyName = 0;

            DB::transaction(function () use ($handle, $normalizedHeader, &$imported, &$skipped, &$skippedMalformed, &$skippedEmptyName): void {
                while (($row = fgetcsv($handle)) !== false) {
                    if ($row === [null]) {
                        continue;
                    }

                    if (count($row) !== count($normalizedHeader)) {
                        $skippedMalformed++;
                        $skipped++;

                        continue;
                    }

                    $data = array_combine($normalizedHeader, $row);
                    $name = trim((string) ($data['name'] ?? ''));

                    if ($name === '') {
                        $skippedEmptyName++;
                        $skipped++;

                        continue;
                    }

                    $quantity = max(0, (int) ($data['quantity'] ?? 0));
                    $rawAvailability = strtolower(trim((string) ($data['availability'] ?? '')));
                    $availability = Availability::tryFrom($rawAvailability) ?? Availability::fromQuantity($quantity);

                    $rawSchedule = trim((string) ($data['schedule_type'] ?? ''));
                    $schedule = $this->parseScheduleType($rawSchedule);

                    $purchaseRate = isset($data['purchase_rate']) && trim((string) $data['purchase_rate']) !== ''
                        ? max(0.0, (float) $data['purchase_rate'])
                        : null;

                    $this->repository->upsertByName($name, [
                        'brand_name' => $data['brand_name'] ?? null,
                        'generic_name' => $data['generic_name'] ?? null,
                        'manufacturer' => $data['manufacturer'] ?? null,
                        'category' => $data['category'] ?? null,
                        'dosage_form' => $data['dosage_form'] ?? null,
                        'pack_size' => $data['pack_size'] ?? null,
                        'schedule_type' => $schedule->value,
                        'availability' => $availability->value,
                        'quantity' => $quantity,
                        'mrp' => max(0.0, (float) ($data['mrp'] ?? 0)),
                        'purchase_rate' => $purchaseRate,
                    ]);

                    $imported++;
                }

                $this->settings->touchStockUpdated();
            });

            if ($skipped > 0) {
                Log::warning('Medicine CSV import skipped rows.', [
                    'file' => $file->getClientOriginalName(),
                    'imported' => $imported,
                    'skipped' => $skipped,
                    'skipped_malformed' => $skippedMalformed,
                    'skipped_empty_name' => $skippedEmptyName,
                ]);
            }

            return $imported;
        } catch (PharmacyException $e) {
            throw $e;
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to import medicines CSV.', 500, $e);
        } finally {
            fclose($handle);
        }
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
