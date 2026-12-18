<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PartnerBrand;
use App\Models\SiteContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class PartnerBrandController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Brands', [
            'brands' => PartnerBrand::orderBy('sort_order')->orderBy('id')->get(),
            'contents' => SiteContent::map(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
            'logo' => ['nullable', 'image', 'max:2048'],
        ]);

        $logoPath = null;
        if ($request->hasFile('logo')) {
            $logoPath = $request->file('logo')->store('brands', 'public');
        }

        PartnerBrand::create([
            'name' => $data['name'],
            'website_url' => $data['website_url'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $data['is_active'] ?? true,
            'logo_path' => $logoPath,
        ]);

        Cache::flush();

        return back()->with('success', 'Partner brand added successfully.');
    }

    public function update(Request $request, PartnerBrand $brand): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
            'logo' => ['nullable', 'image', 'max:2048'],
        ]);

        if ($request->hasFile('logo')) {
            if ($brand->logo_path) {
                Storage::disk('public')->delete($brand->logo_path);
            }
            $brand->logo_path = $request->file('logo')->store('brands', 'public');
        }

        $brand->name = $data['name'];
        $brand->website_url = $data['website_url'] ?? null;
        $brand->sort_order = $data['sort_order'] ?? $brand->sort_order;
        $brand->is_active = $data['is_active'] ?? $brand->is_active;
        $brand->save();

        Cache::flush();

        return back()->with('success', 'Partner brand updated.');
    }

    public function destroy(PartnerBrand $brand): RedirectResponse
    {
        if ($brand->logo_path) {
            Storage::disk('public')->delete($brand->logo_path);
        }
        $brand->delete();

        Cache::flush();

        return back()->with('success', 'Partner brand removed.');
    }

    public function updateWhoWeAre(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'who_we_are_eyebrow' => ['nullable', 'string', 'max:80'],
            'who_we_are_title' => ['nullable', 'string', 'max:160'],
            'who_we_are_lead' => ['nullable', 'string', 'max:500'],
            'who_we_are_body' => ['nullable', 'string', 'max:1500'],
            'who_we_are_cta_text' => ['nullable', 'string', 'max:60'],
            'who_we_are_cta_href' => ['nullable', 'string', 'max:255'],
            'who_we_are_check_1' => ['nullable', 'string', 'max:80'],
            'who_we_are_check_2' => ['nullable', 'string', 'max:80'],
            'who_we_are_check_3' => ['nullable', 'string', 'max:80'],
            'who_we_are_check_4' => ['nullable', 'string', 'max:80'],
            'who_we_are_image' => ['nullable', 'image', 'max:4096'],
        ]);

        $textKeys = [
            'who_we_are_eyebrow',
            'who_we_are_title',
            'who_we_are_lead',
            'who_we_are_body',
            'who_we_are_cta_text',
            'who_we_are_cta_href',
            'who_we_are_check_1',
            'who_we_are_check_2',
            'who_we_are_check_3',
            'who_we_are_check_4',
        ];

        foreach ($textKeys as $key) {
            if (array_key_exists($key, $data)) {
                SiteContent::updateOrCreate(
                    ['key' => $key],
                    [
                        'group' => 'who_we_are',
                        'label' => ucwords(str_replace('_', ' ', $key)),
                        'value' => $data[$key] ?? '',
                    ]
                );
            }
        }

        if ($request->hasFile('who_we_are_image')) {
            $existing = SiteContent::where('key', 'who_we_are_image_path')->first();
            if ($existing?->value) {
                Storage::disk('public')->delete($existing->value);
            }
            $path = $request->file('who_we_are_image')->store('who-we-are', 'public');
            SiteContent::updateOrCreate(
                ['key' => 'who_we_are_image_path'],
                [
                    'group' => 'who_we_are',
                    'label' => 'Who We Are Image',
                    'value' => $path,
                ]
            );
        }

        Cache::flush();

        return back()->with('success', 'Who We Are section updated.');
    }
}
