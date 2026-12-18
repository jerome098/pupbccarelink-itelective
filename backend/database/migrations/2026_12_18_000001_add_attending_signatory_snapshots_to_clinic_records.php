<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private array $snapshotColumns = [
        'attending_nurse_role',
        'attending_nurse_license_number',
        'attending_nurse_esignature_type',
        'attending_nurse_esignature_data',
    ];

    public function up(): void
    {
        foreach (['consultations', 'emergency_encounters'] as $tableName) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                if (!Schema::hasColumn($tableName, 'attending_nurse_name')) {
                    $table->string('attending_nurse_name', 150)->nullable();
                }
                if (!Schema::hasColumn($tableName, 'attending_nurse_role')) {
                    $table->string('attending_nurse_role', 100)->nullable();
                }
                if (!Schema::hasColumn($tableName, 'attending_nurse_license_number')) {
                    $table->string('attending_nurse_license_number', 64)->nullable();
                }
                if (!Schema::hasColumn($tableName, 'attending_nurse_esignature_type')) {
                    $table->string('attending_nurse_esignature_type', 20)->nullable();
                }
                if (!Schema::hasColumn($tableName, 'attending_nurse_esignature_data')) {
                    $table->longText('attending_nurse_esignature_data')->nullable();
                }
            });
        }
    }

    public function down(): void
    {
        foreach (['consultations', 'emergency_encounters'] as $tableName) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            $columns = array_values(array_filter(
                array_merge(
                    $tableName === 'emergency_encounters' ? ['attending_nurse_name'] : [],
                    $this->snapshotColumns
                ),
                fn ($column) => Schema::hasColumn($tableName, $column)
            ));

            if ($columns) {
                Schema::table($tableName, fn (Blueprint $table) => $table->dropColumn($columns));
            }
        }
    }
};
