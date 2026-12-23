<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pharmacists', function (Blueprint $table) {
            if (! Schema::hasColumn('pharmacists', 'certificate_path')) {
                $table->string('certificate_path')->nullable()->after('photo_path');
            }
        });
    }

    public function down(): void
    {
        Schema::table('pharmacists', function (Blueprint $table) {
            if (Schema::hasColumn('pharmacists', 'certificate_path')) {
                $table->dropColumn('certificate_path');
            }
        });
    }
};
