<?php

use App\Http\Controllers\Api\ArtikelController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CeritaController;
use App\Http\Controllers\Api\InteraksiController;
use App\Http\Controllers\Api\NotifikasiController;
use App\Http\Controllers\Api\ProfilController;
use App\Http\Controllers\Api\PustakaController;
use Illuminate\Support\Facades\Route;

// Semua alamat di sini otomatis berawalan /api (lihat bootstrap/app.php).
Route::prefix('v1')->group(function () {
    // ---- Publik (kalau header Authorization dikirim, field "sudah_like" dst ikut terisi) ----
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    Route::get('/beranda', [ArtikelController::class, 'beranda']);
    Route::get('/kategori', [ArtikelController::class, 'kategori']);
    Route::get('/artikel', [ArtikelController::class, 'index']);
    Route::get('/artikel/{artikel}', [ArtikelController::class, 'show']);

    Route::get('/cerita', [CeritaController::class, 'index']);
    Route::get('/cerita/{cerita}', [CeritaController::class, 'show']);
    Route::get('/cerita/{cerita}/bab/{bab}', [CeritaController::class, 'baca']);

    // ---- Harus login (token Sanctum) ----
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::patch('/profil', [ProfilController::class, 'update']);
        Route::post('/profil/foto', [ProfilController::class, 'simpanFoto']);
        Route::delete('/profil/foto', [ProfilController::class, 'hapusFoto']);
        Route::put('/profil/password', [ProfilController::class, 'ubahPassword']);

        Route::post('/artikel/{artikel}/like', [InteraksiController::class, 'likeArtikel']);
        Route::post('/artikel/{artikel}/rating', [InteraksiController::class, 'ratingArtikel']);
        Route::post('/artikel/{artikel}/komentar', [InteraksiController::class, 'komentarArtikel']);
        Route::post('/cerita/{cerita}/like', [InteraksiController::class, 'likeCerita']);
        Route::post('/cerita/{cerita}/rating', [InteraksiController::class, 'ratingCerita']);
        Route::post('/bab/{bab}/komentar', [InteraksiController::class, 'komentarBab']);
        Route::post('/komentar/{komentar}/balas', [InteraksiController::class, 'balas']);

        Route::get('/pustaka', [PustakaController::class, 'index']);
        Route::post('/artikel/{artikel}/bookmark', [PustakaController::class, 'bookmarkArtikel']);
        Route::post('/cerita/{cerita}/bookmark', [PustakaController::class, 'bookmarkCerita']);
        Route::delete('/pustaka/riwayat', [PustakaController::class, 'kosongkanRiwayat']);
        Route::delete('/pustaka/riwayat/{riwayat}', [PustakaController::class, 'hapusRiwayat']);

        Route::get('/notifikasi', [NotifikasiController::class, 'index']);
        Route::post('/notifikasi/baca-semua', [NotifikasiController::class, 'bacaSemua']);
        Route::post('/notifikasi/{id}/baca', [NotifikasiController::class, 'baca']);
    });
});
