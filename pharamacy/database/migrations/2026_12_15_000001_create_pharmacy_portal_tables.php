<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pharmacy_settings', function (Blueprint $table) {
            $table->id();
            $table->string('pharmacy_name', 120);
            $table->enum('pharmacy_type', ['retail', 'hospital'])->default('retail');
            $table->text('about');
            $table->string('address_line_1');
            $table->string('address_line_2')->nullable();
            $table->string('district_state');
            $table->string('pin_code', 10);
            $table->string('business_hours');
            $table->string('phone', 20);
            $table->string('email')->nullable();
            $table->string('map_url')->nullable();
            $table->string('logo_path')->nullable();
            $table->string('favicon_path')->nullable();
            $table->boolean('show_purchase_rate')->default(false);
            $table->boolean('is_published')->default(false);
            $table->timestamp('stock_last_updated_at')->nullable();
            $table->timestamp('info_last_updated_at')->nullable();

            // Theme & Colors
            $table->string('theme_preset', 50)->default('clinical-teal');
            $table->string('color_primary', 20)->default('#0D9488');
            $table->string('color_secondary', 20)->default('#0F172A');
            $table->string('color_accent', 20)->default('#14B8A6');
            $table->string('color_background', 20)->default('#F8FAFC');
            $table->string('color_surface', 20)->default('#FFFFFF');
            $table->string('color_text', 20)->default('#0F172A');

            // Legal & Grievance
            $table->string('grievance_officer_name')->nullable();
            $table->string('grievance_officer_email')->nullable();
            $table->string('grievance_officer_phone', 20)->nullable();
            $table->string('grievance_officer_address')->nullable();
            $table->longText('privacy_policy_content')->nullable();
            $table->longText('terms_content')->nullable();

            // SEO
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('seo_keywords')->nullable();
            $table->timestamps();
        });

        Schema::create('site_contents', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('group', 50)->index();
            $table->string('label');
            $table->text('value');
            $table->timestamps();
        });

        Schema::create('licenses', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('license_type', 50);
            $table->string('license_number')->unique();
            $table->string('holder_name');
            $table->string('issuing_authority');
            $table->date('issue_date');
            $table->date('expiry_date');
            $table->boolean('is_primary')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('pharmacists', function (Blueprint $table) {
            $table->id();
            $table->string('full_name');
            $table->string('qualification', 100);
            $table->string('registration_number')->unique();
            $table->string('registration_authority');
            $table->string('photo_path')->nullable();
            $table->enum('status', ['currently_appointed', 'inactive'])->default('currently_appointed');
            $table->timestamps();
        });

        Schema::create('medicines', function (Blueprint $table) {
            $table->id();
            $table->string('name')->index();
            $table->string('brand_name')->nullable()->index();
            $table->string('generic_name')->nullable()->index();
            $table->string('manufacturer')->nullable()->index();
            $table->enum('availability', ['in_stock', 'low_stock', 'out_of_stock'])->default('in_stock')->index();
            $table->unsignedInteger('quantity')->default(0);
            $table->decimal('mrp', 10, 2)->default(0);
            $table->decimal('purchase_rate', 10, 2)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medicines');
        Schema::dropIfExists('pharmacists');
        Schema::dropIfExists('licenses');
        Schema::dropIfExists('site_contents');
        Schema::dropIfExists('pharmacy_settings');
    }
};
