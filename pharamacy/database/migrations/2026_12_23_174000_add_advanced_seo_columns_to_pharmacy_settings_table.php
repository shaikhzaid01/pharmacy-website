<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pharmacy_settings', function (Blueprint $table) {
            if (! Schema::hasColumn('pharmacy_settings', 'seo_og_image_path')) {
                $table->string('seo_og_image_path')->nullable()->after('seo_keywords');
            }
            if (! Schema::hasColumn('pharmacy_settings', 'seo_robots')) {
                $table->string('seo_robots', 50)->nullable()->default('index, follow')->after('seo_og_image_path');
            }
            if (! Schema::hasColumn('pharmacy_settings', 'seo_canonical_url')) {
                $table->string('seo_canonical_url', 500)->nullable()->after('seo_robots');
            }
            if (! Schema::hasColumn('pharmacy_settings', 'seo_theme_color')) {
                $table->string('seo_theme_color', 20)->nullable()->default('#0a6e58')->after('seo_canonical_url');
            }
            if (! Schema::hasColumn('pharmacy_settings', 'twitter_handle')) {
                $table->string('twitter_handle', 80)->nullable()->after('seo_theme_color');
            }
        });
    }

    public function down(): void
    {
        Schema::table('pharmacy_settings', function (Blueprint $table) {
            $columns = array_filter([
                Schema::hasColumn('pharmacy_settings', 'seo_og_image_path') ? 'seo_og_image_path' : null,
                Schema::hasColumn('pharmacy_settings', 'seo_robots') ? 'seo_robots' : null,
                Schema::hasColumn('pharmacy_settings', 'seo_canonical_url') ? 'seo_canonical_url' : null,
                Schema::hasColumn('pharmacy_settings', 'seo_theme_color') ? 'seo_theme_color' : null,
                Schema::hasColumn('pharmacy_settings', 'twitter_handle') ? 'twitter_handle' : null,
            ]);

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
