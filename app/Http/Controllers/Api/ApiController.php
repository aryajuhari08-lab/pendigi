<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

/**
 * Dasar semua controller API: helper URL file dan penghitung views untuk klien mobile.
 */
abstract class ApiController extends Controller
{
    /** Ubah path di storage ("artikel/abc.jpg") menjadi URL penuh yang bisa dibuka aplikasi. */
    protected function fileUrl(?string $path): ?string
    {
        return $path ? url('/storage/'.ltrim($path, '/')) : null;
    }

    /** User dari token (boleh null), dipakai di endpoint publik. */
    protected function userOpsional(Request $request)
    {
        return $request->user('sanctum');
    }

    /**
     * Versi API dari HitungView: aplikasi tidak punya sesi/cookie, jadi 1 view per user (atau per IP
     * untuk tamu) per konten per jam, memakai cache.
     */
    protected function viewBaru(Request $request, string $jenis, int $id): bool
    {
        $pelaku = $this->userOpsional($request)?->user_id ?? 'ip-'.$request->ip();

        return Cache::add("view.{$jenis}.{$id}.{$pelaku}", 1, now()->addHour());
    }

    /** Pohon komentar yang sudah disetujui, siap dikirim sebagai JSON. */
    protected function bentukKomentar($daftar)
    {
        $penulis = fn ($u) => $u ? [
            'user_id' => $u->user_id,
            'nama_lengkap' => $u->nama_lengkap,
            'foto_profil' => $this->fileUrl($u->foto_profil),
        ] : null;

        return $daftar->map(fn ($k) => [
            'komentar_id' => $k->komentar_id,
            'komentar' => $k->komentar,
            'waktu' => $k->create_at,
            'penulis' => $penulis($k->penulis),
            'balasan' => $k->balasan->map(fn ($b) => [
                'komentar_id' => $b->komentar_id,
                'komentar' => $b->komentar,
                'waktu' => $b->create_at,
                'penulis' => $penulis($b->penulis),
            ])->values(),
        ])->values();
    }
}
