<?php

use App\Http\Controllers\Admin\AdminAppearanceController;
use App\Http\Controllers\Admin\AdminAuthController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminInquiryController;
use App\Http\Controllers\Admin\AdminLicenseController;
use App\Http\Controllers\Admin\AdminMailSettingController;
use App\Http\Controllers\Admin\AdminMedicineController;
use App\Http\Controllers\Admin\AdminPharmacistController;
use App\Http\Controllers\Admin\AdminProfileController;
use App\Http\Controllers\Admin\AdminQrCodeController;
use App\Http\Controllers\Admin\PartnerBrandController;
use App\Http\Controllers\PublicPharmacyController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Public Pharmacy Website
Route::get('/', [PublicPharmacyController::class, 'home'])->name('public.home');
Route::get('/license-details', [PublicPharmacyController::class, 'licenses'])->name('public.licenses');
Route::get('/registered-pharmacists', [PublicPharmacyController::class, 'pharmacists'])->name('public.pharmacists');
Route::get('/medicines', [PublicPharmacyController::class, 'medicines'])->name('public.medicines');
Route::get('/contact', [PublicPharmacyController::class, 'contact'])->name('public.contact');
Route::post('/contact', [PublicPharmacyController::class, 'submitContact'])
    ->middleware('throttle:10,1')
    ->name('public.contact.submit');
Route::get('/privacy-policy', [PublicPharmacyController::class, 'privacy'])->name('public.privacy');
Route::get('/terms', [PublicPharmacyController::class, 'terms'])->name('public.terms');
Route::get('/sitemap.xml', [PublicPharmacyController::class, 'sitemap'])->name('public.sitemap');

// Admin Authentication (/admin/login)
Route::get('/admin/login', [AdminAuthController::class, 'showLogin'])->name('admin.login');
Route::post('/admin/login', [AdminAuthController::class, 'login'])
    ->middleware('throttle:5,1')
    ->name('admin.login.submit');
Route::post('/admin/logout', [AdminAuthController::class, 'logout'])->name('admin.logout');

// Handle /admin root: redirect guests to login, authenticated admins to dashboard
Route::get('/admin', function () {
    return Auth::check() ? redirect()->route('admin.dashboard') : redirect()->route('admin.login');
});

// Protected Pharmacist Admin Panel (/admin/...)
Route::prefix('admin')->middleware('auth')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::post('/toggle-publish', [AdminDashboardController::class, 'togglePublish'])->name('toggle-publish');

    Route::get('/profile', [AdminProfileController::class, 'edit'])->name('profile');
    Route::post('/profile', [AdminProfileController::class, 'update'])->name('profile.update');

    Route::get('/licenses', [AdminLicenseController::class, 'index'])->name('licenses');
    Route::post('/licenses', [AdminLicenseController::class, 'store'])->name('licenses.store');
    Route::put('/licenses/{license}', [AdminLicenseController::class, 'update'])->name('licenses.update');
    Route::delete('/licenses/{license}', [AdminLicenseController::class, 'destroy'])->name('licenses.destroy');

    Route::get('/pharmacists', [AdminPharmacistController::class, 'index'])->name('pharmacists');
    Route::post('/pharmacists', [AdminPharmacistController::class, 'store'])->name('pharmacists.store');
    Route::post('/pharmacists/{pharmacist}', [AdminPharmacistController::class, 'update'])->name('pharmacists.update');
    Route::delete('/pharmacists/{pharmacist}', [AdminPharmacistController::class, 'destroy'])->name('pharmacists.destroy');

    Route::get('/medicines', [AdminMedicineController::class, 'index'])->name('medicines');
    Route::post('/medicines', [AdminMedicineController::class, 'store'])->name('medicines.store');
    Route::put('/medicines/{medicine}', [AdminMedicineController::class, 'update'])->name('medicines.update');
    Route::delete('/medicines/{medicine}', [AdminMedicineController::class, 'destroy'])->name('medicines.destroy');
    Route::post('/medicines/import/preview', [AdminMedicineController::class, 'previewImport'])
        ->middleware('throttle:10,1')
        ->name('medicines.import.preview');
    Route::post('/medicines/import/rollback', [AdminMedicineController::class, 'rollbackImport'])
        ->middleware('throttle:10,1')
        ->name('medicines.import.rollback');
    Route::get('/medicines/import/status', [AdminMedicineController::class, 'importStatus'])
        ->middleware('throttle:30,1')
        ->name('medicines.import.status');
    Route::post('/medicines/import', [AdminMedicineController::class, 'importCsv'])
        ->middleware('throttle:10,1')
        ->name('medicines.import');
    Route::get('/medicines/sample-csv', [AdminMedicineController::class, 'sampleCsv'])->name('medicines.sample');

    Route::get('/appearance', [AdminAppearanceController::class, 'edit'])->name('appearance');
    Route::post('/appearance/theme', [AdminAppearanceController::class, 'updateTheme'])->name('appearance.theme');
    Route::post('/appearance/contents', [AdminAppearanceController::class, 'updateContents'])->name('appearance.contents');
    Route::post('/appearance/toggles', [AdminAppearanceController::class, 'updateToggles'])->name('appearance.toggles');
    Route::post('/appearance/hero-banner', [AdminAppearanceController::class, 'updateHeroBanner'])->name('appearance.hero-banner');

    // Brands & Who We Are Management
    Route::get('/brands', [PartnerBrandController::class, 'index'])->name('brands');
    Route::post('/brands', [PartnerBrandController::class, 'store'])->name('brands.store');
    Route::post('/brands/{brand}', [PartnerBrandController::class, 'update'])->name('brands.update');
    Route::delete('/brands/{brand}', [PartnerBrandController::class, 'destroy'])->name('brands.destroy');
    Route::post('/who-we-are', [PartnerBrandController::class, 'updateWhoWeAre'])->name('who-we-are.update');

    Route::get('/mail-settings', [AdminMailSettingController::class, 'edit'])->name('mail-settings');
    Route::post('/mail-settings', [AdminMailSettingController::class, 'update'])->name('mail-settings.update');
    Route::post('/mail-settings/test', [AdminMailSettingController::class, 'sendTest'])->name('mail-settings.test');

    Route::get('/inquiries', [AdminInquiryController::class, 'index'])->name('inquiries');
    Route::match(['put', 'patch'], '/inquiries/{inquiry}', [AdminInquiryController::class, 'update'])->name('inquiries.update');
    Route::delete('/inquiries/{inquiry}', [AdminInquiryController::class, 'destroy'])->name('inquiries.destroy');

    Route::get('/qr-code', [AdminQrCodeController::class, 'index'])->name('qr-code');
    Route::get('/qr-code/svg', [AdminQrCodeController::class, 'downloadSvg'])->name('qr-code.svg');
});

// Fallback route - catches all undefined routes and returns 404
Route::fallback(function () {
    abort(404);
});
