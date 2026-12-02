<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // ID masuk untuk Admin (ADM-0001) dan Publisher (PUB-0001). Reader tidak memakainya.
            $table->string('kode_id', 20)->nullable()->unique()->after('email');
        });

        // Akun Admin/Publisher yang sudah ada langsung diberi ID, jadi tetap bisa masuk
        foreach (['admin' => 'ADM', 'publisher' => 'PUB'] as $role => $awalan) {
            $nomor = 0;
            $daftar = DB::table('users')->where('role', $role)->orderBy('user_id')->pluck('user_id');
            foreach ($daftar as $id) {
                DB::table('users')->where('user_id', $id)->update([
                    'kode_id' => sprintf('%s-%04d', $awalan, ++$nomor),
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['kode_id']);
            $table->dropColumn('kode_id');
        });
    }
};
