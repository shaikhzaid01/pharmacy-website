<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pharmacy_settings', function (Blueprint $table) {
            $table->string('hero_banner_path')->nullable()->after('favicon_path');
        });
    }

    public function down(): void
    {
        Schema::table('pharmacy_settings', function (Blueprint $table) {
            if (Schema::hasColumn('pharmacy_settings', 'hero_banner_path')) {
                $table->dropColumn('hero_banner_path');
            }
        });
    }
};
