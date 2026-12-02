<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Fitur NIS tidak dipakai lagi: buang tabel daftar_nis dan kolom users.nis.
return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('daftar_nis');

        if (Schema::hasColumn('users', 'nis')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropUnique(['nis']); // SQLite tidak bisa drop kolom yang masih punya index
            });
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('nis');
            });
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('nis')->nullable()->unique()->after('email');
        });

        Schema::create('daftar_nis', function (Blueprint $table) {
            $table->id('nis_id');
            $table->string('nis')->unique();
            $table->string('nama_siswa');
            $table->foreignId('user_id')->nullable()->constrained('users', 'user_id')->onDelete('set null');
            $table->timestamps();
        });
    }
};
