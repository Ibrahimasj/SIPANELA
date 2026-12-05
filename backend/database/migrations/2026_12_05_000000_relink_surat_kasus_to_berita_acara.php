<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('surat_kasus', function (Blueprint $table) {
            $table->dropForeign(['id_laporan']);
            $table->dropIndex(['id_laporan', 'tanggal_surat']);
            $table->dropColumn('id_laporan');
        });

        Schema::table('surat_kasus', function (Blueprint $table) {
            $table->unsignedInteger('id_berita_acara')->after('id_surat');
            $table->foreign('id_berita_acara')
                ->references('id_berita_acara')
                ->on('berita_acara_sidak')
                ->restrictOnDelete();
            $table->index(['id_berita_acara', 'tanggal_surat']);
        });
    }

    public function down(): void
    {
        Schema::table('surat_kasus', function (Blueprint $table) {
            $table->dropForeign(['id_berita_acara']);
            $table->dropIndex(['id_berita_acara', 'tanggal_surat']);
            $table->dropColumn('id_berita_acara');
        });

        Schema::table('surat_kasus', function (Blueprint $table) {
            $table->unsignedInteger('id_laporan')->nullable();
            $table->foreign('id_laporan')
                ->references('id_laporan')
                ->on('laporan')
                ->nullOnDelete();
            $table->index(['id_laporan', 'tanggal_surat']);
        });
    }
};
