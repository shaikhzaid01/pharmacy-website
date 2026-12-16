<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Medicine;
use App\Models\PharmacySetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminMedicineController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Medicine::query();

        if ($search = $request->string('q')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('brand_name', 'like', "%{$search}%")
                    ->orWhere('generic_name', 'like', "%{$search}%")
                    ->orWhere('manufacturer', 'like', "%{$search}%");
            });
        }

        if ($availability = $request->string('availability')->toString()) {
            if (in_array($availability, ['in_stock', 'low_stock', 'out_of_stock'], true)) {
                $query->where('availability', $availability);
            }
        }

        return Inertia::render('Admin/Medicines', [
            'medicines' => $query->orderBy('name')->paginate(25)->withQueryString(),
            'filters' => $request->only(['q', 'availability']),
            'settings' => PharmacySetting::first(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'brand_name' => ['nullable', 'string', 'max:255'],
            'generic_name' => ['nullable', 'string', 'max:255'],
            'manufacturer' => ['nullable', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:120'],
            'dosage_form' => ['nullable', 'string', 'max:100'],
            'pack_size' => ['nullable', 'string', 'max:100'],
            'schedule_type' => ['nullable', 'in:OTC,Schedule H,Schedule H1,Schedule X'],
            'availability' => ['required', 'in:in_stock,low_stock,out_of_stock'],
            'quantity' => ['required', 'integer', 'min:0'],
            'mrp' => ['required', 'numeric', 'min:0'],
            'purchase_rate' => ['nullable', 'numeric', 'min:0'],
        ]);

        $validated['schedule_type'] = $validated['schedule_type'] ?: 'OTC';

        Medicine::create($validated);
        PharmacySetting::first()?->update(['stock_last_updated_at' => now()]);

        return back()->with('success', 'Medicine added successfully.');
    }

    public function update(Request $request, Medicine $medicine): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'brand_name' => ['nullable', 'string', 'max:255'],
            'generic_name' => ['nullable', 'string', 'max:255'],
            'manufacturer' => ['nullable', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:120'],
            'dosage_form' => ['nullable', 'string', 'max:100'],
            'pack_size' => ['nullable', 'string', 'max:100'],
            'schedule_type' => ['nullable', 'in:OTC,Schedule H,Schedule H1,Schedule X'],
            'availability' => ['required', 'in:in_stock,low_stock,out_of_stock'],
            'quantity' => ['required', 'integer', 'min:0'],
            'mrp' => ['required', 'numeric', 'min:0'],
            'purchase_rate' => ['nullable', 'numeric', 'min:0'],
        ]);

        $validated['schedule_type'] = $validated['schedule_type'] ?: 'OTC';

        $medicine->update($validated);
        PharmacySetting::first()?->update(['stock_last_updated_at' => now()]);

        return back()->with('success', 'Medicine updated successfully.');
    }

    public function destroy(Medicine $medicine): RedirectResponse
    {
        $medicine->delete();
        PharmacySetting::first()?->update(['stock_last_updated_at' => now()]);

        return back()->with('success', 'Medicine deleted.');
    }

    public function importCsv(Request $request): RedirectResponse
    {
        $request->validate([
            'csv_file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
        ]);

        $handle = fopen($request->file('csv_file')->getRealPath(), 'r');
        $header = fgetcsv($handle);
        if (! $header) {
            fclose($handle);
            return back()->with('error', 'CSV file is empty.');
        }

        $header = array_map(fn ($h) => strtolower(trim($h)), $header);
        $imported = 0;

        while (($row = fgetcsv($handle)) !== false) {
            if (count($row) !== count($header)) {
                continue;
            }
            $data = array_combine($header, $row);
            if (empty($data['name'])) {
                continue;
            }

            $availability = in_array($data['availability'] ?? '', ['in_stock', 'low_stock', 'out_of_stock'], true)
                ? $data['availability']
                : ((int) ($data['quantity'] ?? 0) > 10 ? 'in_stock' : ((int) ($data['quantity'] ?? 0) > 0 ? 'low_stock' : 'out_of_stock'));

            Medicine::updateOrCreate(
                ['name' => trim($data['name'])],
                [
                    'brand_name' => $data['brand_name'] ?? null,
                    'generic_name' => $data['generic_name'] ?? null,
                    'manufacturer' => $data['manufacturer'] ?? null,
                    'availability' => $availability,
                    'quantity' => max(0, (int) ($data['quantity'] ?? 0)),
                    'mrp' => max(0, (float) ($data['mrp'] ?? 0)),
                    'purchase_rate' => isset($data['purchase_rate']) && $data['purchase_rate'] !== '' ? max(0, (float) $data['purchase_rate']) : null,
                ]
            );
            $imported++;
        }

        fclose($handle);
        PharmacySetting::first()?->update(['stock_last_updated_at' => now()]);

        return back()->with('success', "Imported/updated {$imported} medicines successfully.");
    }

    public function sampleCsv(): HttpResponse
    {
        $csv = "name,brand_name,generic_name,manufacturer,availability,quantity,mrp,purchase_rate\n"
            . "Paracetamol 500mg Tab,Calpol 500,Paracetamol,GSK,in_stock,100,30.50,21.00\n"
            . "Cetirizine 10mg Tab,Okacet,Cetirizine,Cipla,low_stock,10,22.00,14.00\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="medicines-sample.csv"',
        ]);
    }
}
