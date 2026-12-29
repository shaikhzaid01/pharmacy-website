<?php

use App\Enums\Availability;
use App\Enums\ScheduleType;
use App\Enums\TeamRole;
use App\Jobs\ImportMedicinesJob;
use App\Models\Medicine;
use App\Models\PharmacySetting;
use App\Models\Team;
use App\Models\User;
use App\Services\MedicineService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

function createPharmacyAdmin(): User
{
    return User::create([
        'name' => 'Pharmacy Admin',
        'email' => fake()->unique()->safeEmail(),
        'password' => bcrypt('password'),
        'email_verified_at' => now(),
    ]);
}

function createTeamMemberUser(): User
{
    $user = User::factory()->create();
    $team = Team::factory()->create();
    $team->members()->attach($user, ['role' => TeamRole::Member->value]);
    $user->switchTeam($team);

    return $user->fresh();
}

function seedBaseSettings(bool $published = false): PharmacySetting
{
    return PharmacySetting::create([
        'pharmacy_name' => 'Care Pharmacy',
        'pharmacy_type' => 'retail',
        'about' => 'Trusted neighborhood pharmacy providing genuine medicines.',
        'address_line_1' => '12 Main Market Road',
        'district_state' => 'Lucknow, UP',
        'pin_code' => '226001',
        'business_hours' => '9 AM - 9 PM',
        'phone' => '9876543210',
        'is_published' => $published,
    ]);
}

test('guests are redirected to admin login from medicines index', function () {
    $this->get(route('admin.medicines'))
        ->assertRedirect(route('admin.login'));
});

test('admin can view and filter medicines', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    Medicine::create([
        'name' => 'Paracetamol 500mg',
        'brand_name' => 'Calpol',
        'availability' => Availability::InStock->value,
        'quantity' => 50,
        'mrp' => 30.00,
    ]);
    Medicine::create([
        'name' => 'Cetirizine 10mg',
        'brand_name' => 'Okacet',
        'availability' => Availability::LowStock->value,
        'quantity' => 4,
        'mrp' => 20.00,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.medicines', ['q' => 'Calpol', 'availability' => 'in_stock']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Medicines')
            ->has('medicines.data', 1)
            ->where('medicines.data.0.name', 'Paracetamol 500mg'),
        );
});

test('admin can create, update, and delete a medicine and updates stock timestamp', function () {
    $admin = createPharmacyAdmin();
    $settings = seedBaseSettings();

    $this->actingAs($admin)
        ->post(route('admin.medicines.store'), [
            'name' => 'Amoxicillin 500mg',
            'brand_name' => 'Mox',
            'schedule_type' => ScheduleType::ScheduleH1->value,
            'availability' => Availability::InStock->value,
            'quantity' => 35,
            'mrp' => 110.50,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Medicine added successfully.');

    $medicine = Medicine::where('name', 'Amoxicillin 500mg')->firstOrFail();

    expect($medicine->availability)->toBe(Availability::InStock)
        ->and($medicine->schedule_type)->toBe(ScheduleType::ScheduleH1)
        ->and($settings->fresh()->stock_last_updated_at)->not->toBeNull();

    $this->actingAs($admin)
        ->put(route('admin.medicines.update', $medicine), [
            'name' => 'Amoxicillin 500mg Cap',
            'availability' => Availability::LowStock->value,
            'quantity' => 5,
            'mrp' => 115.00,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Medicine updated successfully.');

    expect($medicine->fresh()->name)->toBe('Amoxicillin 500mg Cap')
        ->and($medicine->fresh()->availability)->toBe(Availability::LowStock);

    $this->actingAs($admin)
        ->delete(route('admin.medicines.destroy', $medicine))
        ->assertRedirect()
        ->assertSessionHas('success', 'Medicine deleted.');

    expect(Medicine::find($medicine->id))->toBeNull();
});

test('store medicine validates required fields and invalid enum values', function () {
    $admin = createPharmacyAdmin();

    $this->actingAs($admin)
        ->post(route('admin.medicines.store'), [
            'name' => '',
            'availability' => 'invalid_state',
            'quantity' => -1,
            'mrp' => -5,
        ])
        ->assertSessionHasErrors(['name', 'availability', 'quantity', 'mrp']);
});

test('team member is forbidden from mutating medicines', function () {
    $member = createTeamMemberUser();

    $this->actingAs($member)
        ->post(route('admin.medicines.store'), [
            'name' => 'Blocked Drug',
            'availability' => 'in_stock',
            'quantity' => 10,
            'mrp' => 10,
        ])
        ->assertForbidden();
});

test('admin can import medicines from csv and rejects empty csv', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $csv = "name,brand_name,generic_name,manufacturer,availability,quantity,mrp,purchase_rate\n"
        ."Ibuprofen 400mg,Brufen,Ibuprofen,Abbott,,25,28.00,19.00\n"
        ."ORS Sachet,Electral,ORS,FDC,,0,22.00,\n";

    $file = UploadedFile::fake()->createWithContent('medicines.csv', $csv);

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), ['csv_file' => $file])
        ->assertRedirect()
        ->assertSessionHas('success', 'Imported/updated 2 medicines successfully.');

    expect(Medicine::where('name', 'Ibuprofen 400mg')->firstOrFail()->availability)->toBe(Availability::InStock)
        ->and(Medicine::where('name', 'ORS Sachet')->firstOrFail()->availability)->toBe(Availability::OutOfStock);

    $emptyFile = UploadedFile::fake()->createWithContent('empty.csv', '');

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), ['csv_file' => $emptyFile])
        ->assertRedirect()
        ->assertSessionHas('error', 'CSV file is empty.');

    $this->actingAs($admin)
        ->postJson(route('admin.medicines.import'), ['csv_file' => $emptyFile])
        ->assertStatus(422)
        ->assertJson([
            'success' => false,
            'message' => 'CSV file is empty.',
        ]);
});

test('admin can download sample csv', function () {
    $admin = createPharmacyAdmin();

    $response = $this->actingAs($admin)->get(route('admin.medicines.sample'));

    $response->assertOk()
        ->assertHeader('content-type', 'text/csv; charset=UTF-8');

    expect($response->getContent())->toContain('Paracetamol 500mg Tab');
});

test('admin can preview marg and tally style csv with auto-detected column mapping', function () {
    $admin = createPharmacyAdmin();

    $csv = "Item Name,Company,Closing Stock,M.R.P.,P.Rate\n"
        ."Dolo 650 Tab,Micro Labs,120,34.50,24.00\n"
        ."Pan D Cap,Alkem,8,199.00,140.00\n";

    $file = UploadedFile::fake()->createWithContent('marg-stock.csv', $csv);

    $response = $this->actingAs($admin)
        ->postJson(route('admin.medicines.import.preview'), ['csv_file' => $file]);

    $response->assertOk()
        ->assertJson([
            'success' => true,
            'data' => [
                'headers' => ['Item Name', 'Company', 'Closing Stock', 'M.R.P.', 'P.Rate'],
                'total_rows' => 2,
                'suggested_mapping' => [
                    'name' => 0,
                    'manufacturer' => 1,
                    'quantity' => 2,
                    'mrp' => 3,
                    'purchase_rate' => 4,
                ],
            ],
        ]);
});

test('admin can import medicines using custom column mapping and cleans currency or unit strings', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $csv = "Col A,Col B,Col C,Col D\n"
        ."Azithral 500,Alembic,40 Nos,₹ 132.50\n"
        .",Ignored,10,50\n";

    $file = UploadedFile::fake()->createWithContent('custom-export.csv', $csv);

    $mapping = json_encode([
        'name' => 0,
        'manufacturer' => 1,
        'quantity' => 2,
        'mrp' => 3,
    ]);

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), [
            'csv_file' => $file,
            'mapping' => $mapping,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Imported/updated 1 medicines successfully. (1 row skipped.)');

    $med = Medicine::where('name', 'Azithral 500')->firstOrFail();

    expect($med->manufacturer)->toBe('Alembic')
        ->and($med->quantity)->toBe(40)
        ->and((float) $med->mrp)->toBe(132.5)
        ->and($med->availability)->toBe(Availability::InStock);
});

test('import fails cleanly when medicine name column is not mapped', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $csv = "Col A,Col B\n10,25.00\n";
    $file = UploadedFile::fake()->createWithContent('no-name.csv', $csv);

    $this->actingAs($admin)
        ->postJson(route('admin.medicines.import'), [
            'csv_file' => $file,
            'mapping' => json_encode(['quantity' => 0, 'mrp' => 1]),
        ])
        ->assertStatus(422)
        ->assertJson([
            'success' => false,
            'message' => 'Please map a column to Medicine / Item Name before importing.',
        ]);
});

test('admin can preview and import medicines from an xlsx excel file', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $tmpPath = tempnam(sys_get_temp_dir(), 'med_xlsx_');
    $xlsxPath = $tmpPath.'.xlsx';
    @unlink($tmpPath);

    $zip = new ZipArchive;
    expect($zip->open($xlsxPath, ZipArchive::CREATE | ZipArchive::OVERWRITE))->toBeTrue();

    $sharedStrings = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        .'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="5" uniqueCount="5">'
        .'<si><t>Particulars</t></si>'
        .'<si><t>Closing Stock</t></si>'
        .'<si><t>MRP</t></si>'
        .'<si><t>Crocin Advance</t></si>'
        .'<si><t>GSK</t></si>'
        .'</sst>';

    $sheet1 = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        .'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'
        .'<row r="1">'
        .'<c r="A1" t="s"><v>0</v></c>'
        .'<c r="B1" t="s"><v>1</v></c>'
        .'<c r="C1" t="s"><v>2</v></c>'
        .'<c r="D1" t="inlineStr"><is><t>Company</t></is></c>'
        .'</row>'
        .'<row r="2">'
        .'<c r="A2" t="s"><v>3</v></c>'
        .'<c r="B2"><v>60</v></c>'
        .'<c r="C2"><v>25.75</v></c>'
        .'<c r="D2" t="s"><v>4</v></c>'
        .'</row>'
        .'</sheetData></worksheet>';

    $zip->addFromString('xl/sharedStrings.xml', $sharedStrings);
    $zip->addFromString('xl/worksheets/sheet1.xml', $sheet1);
    $zip->close();

    try {
        $file = new UploadedFile(
            $xlsxPath,
            'tally-stock.xlsx',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            null,
            true,
        );

        $this->actingAs($admin)
            ->postJson(route('admin.medicines.import.preview'), ['csv_file' => $file])
            ->assertOk()
            ->assertJson([
                'success' => true,
                'data' => [
                    'headers' => ['Particulars', 'Closing Stock', 'MRP', 'Company'],
                    'total_rows' => 1,
                    'suggested_mapping' => [
                        'name' => 0,
                        'quantity' => 1,
                        'mrp' => 2,
                        'manufacturer' => 3,
                    ],
                ],
            ]);

        $this->actingAs($admin)
            ->post(route('admin.medicines.import'), ['csv_file' => $file])
            ->assertRedirect()
            ->assertSessionHas('success', 'Imported/updated 1 medicines successfully.');

        $med = Medicine::where('name', 'Crocin Advance')->firstOrFail();

        expect($med->quantity)->toBe(60)
            ->and((float) $med->mrp)->toBe(25.75)
            ->and($med->manufacturer)->toBe('GSK')
            ->and($med->availability)->toBe(Availability::InStock);
    } finally {
        @unlink($xlsxPath);
    }
});

test('team member is forbidden from previewing stock imports', function () {
    $member = createTeamMemberUser();
    $file = UploadedFile::fake()->createWithContent('stock.csv', "name,qty\nTest,5\n");

    $this->actingAs($member)
        ->postJson(route('admin.medicines.import.preview'), ['csv_file' => $file])
        ->assertForbidden();
});

test('admin can preview and import fixed-width txt closing stock report with auto PTR from value divided by qty', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $txtReport = <<<'TXT'
                           MEENAZ CHEMIST
                     SURVE NO.MEM/95/L/5, GOVANDI
Current Closing Stock                                Sat, 27th Mar 2027
                                                                       Page No. 1
--------------------------------------------------------------------------------
 Product                         Unit        Company         Qty            Value
--------------------------------------------------------------------------------
  ECLAIRS PLUS                   686 GM      3M IN             5           369.47
 1 AL 10                         10 TAB      FDC               4           304.44
--------------------------------------------------------------------------------
                                                         Page Total:       673.91
                                                      Running Total:       673.91
================================================================================
                                                                     Continued...
 MEENAZ CHEMIST                                                       Page No. 2
 Current Closing Stock : Sat, 27th Mar 2027
--------------------------------------------------------------------------------
 Product                         Unit        Company         Qty            Value
--------------------------------------------------------------------------------
 ZYLORIC 100                     10 TAB      GSK               7           108.07
 ZYTEE GEL                       10 ML       RAP               1           100.64
 ZERO STOCK ITEM                 10 TAB      CIPLA             0             0.00
--------------------------------------------------------------------------------
                                                         Page Total:       208.71
                                                                           882.62
================================================================================
TXT;

    $file = UploadedFile::fake()->createWithContent('closing-stock.txt', $txtReport);

    $this->actingAs($admin)
        ->postJson(route('admin.medicines.import.preview'), ['csv_file' => $file])
        ->assertOk()
        ->assertJson([
            'success' => true,
            'data' => [
                'headers' => ['Product', 'Unit', 'Company', 'Qty', 'Value'],
                'total_rows' => 5,
                'suggested_mapping' => [
                    'name' => 0,
                    'dosage_form' => 1,
                    'manufacturer' => 2,
                    'quantity' => 3,
                    'stock_value' => 4,
                ],
            ],
        ]);

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), ['csv_file' => $file])
        ->assertRedirect()
        ->assertSessionHas('success', 'Imported/updated 5 medicines successfully.');

    $zyloric = Medicine::where('name', 'ZYLORIC 100')->firstOrFail();
    $zeroItem = Medicine::where('name', 'ZERO STOCK ITEM')->firstOrFail();

    expect($zyloric->manufacturer)->toBe('GSK')
        ->and($zyloric->quantity)->toBe(7)
        ->and((float) $zyloric->purchase_rate)->toBe(15.44)
        ->and($zyloric->availability)->toBe(Availability::LowStock)
        ->and($zeroItem->purchase_rate)->toBeNull()
        ->and($zeroItem->availability)->toBe(Availability::OutOfStock);
});

test('missing MRP fallback markup applies only to rows where MRP is missing or zero', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $csv = "name,quantity,mrp,purchase_rate\n"
        ."Has Real MRP,10,120.00,80.00\n"
        ."Missing MRP,10,,80.00\n"
        ."Zero MRP,10,0,40.00\n"
        ."No MRP No PTR,5,,\n";

    $file = UploadedFile::fake()->createWithContent('mrp-fallback.csv', $csv);

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), [
            'csv_file' => $file,
            'mrp_fallback_mode' => 'markup',
            'mrp_markup_percent' => 25,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Imported/updated 4 medicines successfully. (2 missing MRP estimated at PTR +25%.)');

    expect((float) Medicine::where('name', 'Has Real MRP')->firstOrFail()->mrp)->toBe(120.0)
        ->and((float) Medicine::where('name', 'Missing MRP')->firstOrFail()->mrp)->toBe(100.0)
        ->and((float) Medicine::where('name', 'Zero MRP')->firstOrFail()->mrp)->toBe(50.0)
        ->and((float) Medicine::where('name', 'No MRP No PTR')->firstOrFail()->mrp)->toBe(0.0);
});

test('admin can roll back the last import restoring updated rows and removing newly created ones', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $existing = Medicine::create([
        'name' => 'Existing Med',
        'availability' => Availability::LowStock->value,
        'quantity' => 5,
        'mrp' => 50.00,
        'purchase_rate' => 35.00,
    ]);

    $csv = "name,quantity,mrp,purchase_rate\n"
        ."Existing Med,99,99.00,70.00\n"
        ."Brand New Med,20,40.00,25.00\n";

    $file = UploadedFile::fake()->createWithContent('rollback-test.csv', $csv);

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), ['csv_file' => $file])
        ->assertRedirect();

    expect($existing->fresh()->quantity)->toBe(99)
        ->and(Medicine::where('name', 'Brand New Med')->exists())->toBeTrue();

    $this->actingAs($admin)
        ->get(route('admin.medicines'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('lastImportBackup.file_name', 'rollback-test.csv')
            ->where('lastImportBackup.created_count', 1)
            ->where('lastImportBackup.updated_count', 1),
        );

    $this->actingAs($admin)
        ->post(route('admin.medicines.import.rollback'))
        ->assertRedirect()
        ->assertSessionHas('success', "Rolled back 'rollback-test.csv': removed 1 added and restored 1 updated medicines.");

    expect($existing->fresh()->quantity)->toBe(5)
        ->and((float) $existing->fresh()->mrp)->toBe(50.0)
        ->and((float) $existing->fresh()->purchase_rate)->toBe(35.0)
        ->and($existing->fresh()->availability)->toBe(Availability::LowStock)
        ->and(Medicine::where('name', 'Brand New Med')->exists())->toBeFalse();

    $this->actingAs($admin)
        ->postJson(route('admin.medicines.import.rollback'))
        ->assertStatus(422)
        ->assertJson([
            'success' => false,
            'message' => 'No recent import backup is available to roll back.',
        ]);
});

test('team member is forbidden from rolling back stock imports', function () {
    $member = createTeamMemberUser();

    $this->actingAs($member)
        ->postJson(route('admin.medicines.import.rollback'))
        ->assertForbidden();
});

test('import clamps oversized strings, caps decimal overflow, sanitizes formula prefixes, and deduplicates names', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $longName = str_repeat('A', 300);
    $csv = "name,manufacturer,quantity,mrp,purchase_rate\n"
        ."=SUM(1+1),@EvilCo,5,999999999999.99,12.50\n"
        ."{$longName},FirstCo,2,10.00,5.00\n"
        ."{$longName},SecondCo,8,20.00,15.00\n";

    $file = UploadedFile::fake()->createWithContent('hardening.csv', $csv);

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), ['csv_file' => $file])
        ->assertRedirect()
        ->assertSessionHas('success', 'Imported/updated 2 medicines successfully.');

    $formulaMed = Medicine::where('name', 'SUM(1+1)')->firstOrFail();
    $clampedName = str_repeat('A', 255);
    $dedupedMed = Medicine::where('name', $clampedName)->firstOrFail();

    expect($formulaMed->manufacturer)->toBe('EvilCo')
        ->and((float) $formulaMed->mrp)->toBe(99999999.99)
        ->and(Medicine::where('name', $clampedName)->count())->toBe(1)
        ->and($dedupedMed->manufacturer)->toBe('SecondCo')
        ->and($dedupedMed->quantity)->toBe(8);
});

test('import routes have rate limiting middleware enabled', function () {
    foreach (['admin.medicines.import', 'admin.medicines.import.preview', 'admin.medicines.import.rollback'] as $name) {
        $route = Route::getRoutes()->getByName($name);
        expect($route)->not->toBeNull();
        expect(implode(',', $route->gatherMiddleware()))->toContain('throttle:10,1');
    }
});

test('admin can queue a background stock import and job cleans up temp file', function () {
    Queue::fake();
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $csv = "name,quantity,mrp\nQueued Drug,25,99.00\n";
    $file = UploadedFile::fake()->createWithContent('large.csv', $csv);

    $this->actingAs($admin)
        ->post(route('admin.medicines.import'), [
            'csv_file' => $file,
            'run_in_background' => true,
        ])
        ->assertRedirect();

    Queue::assertPushed(ImportMedicinesJob::class, function (ImportMedicinesJob $job) use ($admin): bool {
        expect($job->userId)->toBe($admin->id)
            ->and(is_file($job->storedPath))->toBeTrue();

        $job->handle(app(MedicineService::class));

        expect(is_file($job->storedPath))->toBeFalse();

        return true;
    });

    expect(Medicine::where('name', 'Queued Drug')->firstOrFail()->quantity)->toBe(25);

    $this->actingAs($admin)
        ->getJson(route('admin.medicines.import.status'))
        ->assertOk()
        ->assertJsonPath('data.status', 'completed')
        ->assertJsonPath('data.progress', 100)
        ->assertJsonPath('data.processed', 1)
        ->assertJsonPath('data.total', 1);
});

test('dot-matrix PrintFile.txt with ESC control bytes is accepted despite octet-stream mime type', function () {
    $admin = createPharmacyAdmin();
    seedBaseSettings();

    $dotMatrixContent = "\x1B\x45MEENAZ CHEMIST\x1B\x46\n"
        ."\x1B\x45Current Closing Stock\x1B\x46\n"
        ."--------------------------------------------------------------------------------\n"
        ." Product                         Unit        Company         Qty            Value\n"
        ."--------------------------------------------------------------------------------\n"
        ."  ECLAIRS PLUS                   686 GM      3M IN             5           369.47\n"
        ." ZYLORIC 100                     10 TAB      GSK               7           108.07\n"
        ."--------------------------------------------------------------------------------\n"
        ."                                                         Page Total:       477.54\n";

    $tmpPath = tempnam(sys_get_temp_dir(), 'print_');
    $txtPath = $tmpPath.'.txt';
    @unlink($tmpPath);
    file_put_contents($txtPath, $dotMatrixContent);

    try {
        $file = new UploadedFile($txtPath, 'PrintFile.txt', 'application/octet-stream', null, true);

        $this->actingAs($admin)
            ->postJson(route('admin.medicines.import.preview'), ['csv_file' => $file])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total_rows', 2);

        $this->actingAs($admin)
            ->post(route('admin.medicines.import'), ['csv_file' => $file])
            ->assertRedirect()
            ->assertSessionHas('success', 'Imported/updated 2 medicines successfully.');

        expect((float) Medicine::where('name', 'ZYLORIC 100')->firstOrFail()->purchase_rate)->toBe(15.44);
    } finally {
        @unlink($txtPath);
    }
});
