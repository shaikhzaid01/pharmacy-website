<?php

namespace App\Providers;

use App\Models\ContactInquiry;
use App\Models\License;
use App\Models\MailSetting;
use App\Models\Medicine;
use App\Models\PartnerBrand;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use App\Policies\ContactInquiryPolicy;
use App\Policies\LicensePolicy;
use App\Policies\MailSettingPolicy;
use App\Policies\MedicinePolicy;
use App\Policies\PartnerBrandPolicy;
use App\Policies\PharmacistPolicy;
use App\Policies\PharmacySettingPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->registerPolicies();
    }

    protected function registerPolicies(): void
    {
        Gate::policy(Medicine::class, MedicinePolicy::class);
        Gate::policy(License::class, LicensePolicy::class);
        Gate::policy(Pharmacist::class, PharmacistPolicy::class);
        Gate::policy(PharmacySetting::class, PharmacySettingPolicy::class);
        Gate::policy(PartnerBrand::class, PartnerBrandPolicy::class);
        Gate::policy(ContactInquiry::class, ContactInquiryPolicy::class);
        Gate::policy(MailSetting::class, MailSettingPolicy::class);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
