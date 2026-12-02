<?php

namespace App\Http\Controllers\Api;

use App\Models\Artikel;
use App\Models\Bookmark;
use App\Models\Cerita;
use App\Models\RiwayatBaca;
use App\Support\Pustaka;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PustakaController extends ApiController
{
    private function peta($daftar)
    {
        return $daftar->map(fn ($i) => [...$i, 'gambar' => $this->fileUrl($i['gambar'])])->values();
    }

    public function index(Request $request): JsonResponse
    {
        $uid = $request->user()->user_id;

        return response()->json([
            'riwayat' => $this->peta(Pustaka::riwayat($uid)),
            'bookmark' => $this->peta(Pustaka::bookmark($uid)),
        ]);
    }

    public function bookmarkArtikel(Request $request, Artikel $artikel): JsonResponse
    {
        abort_unless($artikel->status === 'published', 404);

        return $this->toggle($request->user()->user_id, 'artikel_id', $artikel->artikel_id);
    }

    public function bookmarkCerita(Request $request, Cerita $cerita): JsonResponse
    {
        abort_unless($cerita->status === 'published', 404);

        return $this->toggle($request->user()->user_id, 'cerita_id', $cerita->cerita_id);
    }

    private function toggle(int $uid, string $kolom, int $id): JsonResponse
    {
        $ada = Bookmark::where('user_id', $uid)->where($kolom, $id)->first();
        $ada ? $ada->delete() : Bookmark::create(['user_id' => $uid, $kolom => $id]);

        return response()->json(['sudah_bookmark' => ! $ada]);
    }

    public function kosongkanRiwayat(Request $request): JsonResponse
    {
        RiwayatBaca::where('user_id', $request->user()->user_id)->delete();

        return response()->json(['pesan' => 'Riwayat dikosongkan.']);
    }

    public function hapusRiwayat(Request $request, int $riwayat): JsonResponse
    {
        RiwayatBaca::where('user_id', $request->user()->user_id)->where('riwayat_id', $riwayat)->delete();

        return response()->json(['pesan' => 'Riwayat dihapus.']);
    }
}
