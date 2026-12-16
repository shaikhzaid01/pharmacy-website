<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pharmacy_settings', function (Blueprint $table) {
            $table->json('section_toggles')->nullable()->after('seo_keywords');
            $table->string('emergency_notice')->nullable()->after('section_toggles');
            $table->string('whatsapp_number', 20)->nullable()->after('phone');
            $table->boolean('cold_chain_certified')->default(true)->after('show_purchase_rate');
        });

        Schema::table('pharmacists', function (Blueprint $table) {
            $table->string('specialization')->nullable()->after('qualification');
            $table->unsignedTinyInteger('experience_years')->nullable()->after('specialization');
            $table->string('duty_schedule')->nullable()->after('experience_years');
        });

        Schema::table('medicines', function (Blueprint $table) {
            $table->string('category')->nullable()->index()->after('manufacturer');
            $table->string('dosage_form')->nullable()->after('category');
            $table->string('pack_size')->nullable()->after('dosage_form');
            $table->enum('schedule_type', ['OTC', 'Schedule H', 'Schedule H1', 'Schedule X'])
                ->default('OTC')
                ->index()
                ->after('pack_size');
        });

        Schema::create('mail_settings', function (Blueprint $table) {
            $table->id();
            $table->boolean('enabled')->default(false);
            $table->string('host')->nullable();
            $table->unsignedInteger('port')->default(587);
            $table->string('username')->nullable();
            $table->text('password')->nullable();
            $table->enum('encryption', ['tls', 'ssl', 'none'])->default('tls');
            $table->string('from_address')->nullable();
            $table->string('from_name')->nullable();
            $table->string('reply_to')->nullable();
            $table->string('notify_email')->nullable();
            $table->timestamps();
        });

        Schema::create('contact_inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('contact_info', 120);
            $table->string('subject', 120);
            $table->string('medicine_name', 160)->nullable();
            $table->text('message');
            $table->enum('status', ['new', 'read', 'replied', 'archived'])->default('new')->index();
            $table->text('admin_notes')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_inquiries');
        Schema::dropIfExists('mail_settings');

        Schema::table('medicines', function (Blueprint $table) {
            $table->dropIndex(['category']);
            $table->dropIndex(['schedule_type']);
            $table->dropColumn(['category', 'dosage_form', 'pack_size', 'schedule_type']);
        });

        Schema::table('pharmacists', function (Blueprint $table) {
            $table->dropColumn(['specialization', 'experience_years', 'duty_schedule']);
        });

        Schema::table('pharmacy_settings', function (Blueprint $table) {
            $table->dropColumn(['section_toggles', 'emergency_notice', 'whatsapp_number', 'cold_chain_certified']);
        });
    }
};
