<?php

namespace App\Http\Controllers\Api;

use App\Models\Bab;
use App\Models\Bookmark;
use App\Models\Cerita;
use App\Models\RiwayatBaca;
use App\Support\Pustaka;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CeritaController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $p = Cerita::published()
            ->with('penulis:user_id,nama_lengkap,foto_profil')
            ->withCount(['babPublished as jumlah_bab'])
            ->when($request->query('search'), fn ($q, $s) => $q->where('judul_cerita', 'like', "%{$s}%"))
            ->when($request->query('genre'), fn ($q, $g) => $q->where('genre', $g))
            ->latest()
            ->orderByDesc('cerita_id')
            ->paginate(12)
            ->withQueryString();

        $p->through(fn ($c) => [
            'cerita_id' => $c->cerita_id,
            'judul_cerita' => $c->judul_cerita,
            'genre' => $c->genre,
            'sampul' => $this->fileUrl($c->sampul),
            'rating_usia' => $c->rating_usia,
            'status_progres' => $c->status_progres,
            'jumlah_bab' => $c->jumlah_bab,
            'penulis' => $c->penulis?->nama_lengkap,
        ]);

        return response()->json($p);
    }

    public function show(Request $request, Cerita $cerita): JsonResponse
    {
        abort_unless($cerita->status === 'published', 404);

        if ($this->viewBaru($request, 'cerita', (int) $cerita->cerita_id)) {
            $cerita->increment('views');
        }

        $uid = $this->userOpsional($request)?->user_id;

        $babTerakhir = null;
        if ($uid) {
            $r = RiwayatBaca::with('bab:bab_id,cerita_id,nomor_bab,status')
                ->where('user_id', $uid)->where('cerita_id', $cerita->cerita_id)->first();
            if ($r?->bab && $r->bab->status === 'published') {
                $babTerakhir = ['bab_id' => $r->bab->bab_id, 'nomor_bab' => $r->bab->nomor_bab];
            }
        }

        $cerita->load('penulis:user_id,nama_lengkap,foto_profil');

        return response()->json([
            'cerita' => [
                'cerita_id' => $cerita->cerita_id,
                'judul_cerita' => $cerita->judul_cerita,
                'sinopsis' => $cerita->sinopsis,
                'genre' => $cerita->genre,
                'tag' => $cerita->tag_array,
                'sampul' => $this->fileUrl($cerita->sampul),
                'rating_usia' => $cerita->rating_usia,
                'status_progres' => $cerita->status_progres,
                'views' => $cerita->views,
                'penulis' => [
                    'nama_lengkap' => $cerita->penulis?->nama_lengkap,
                    'foto_profil' => $this->fileUrl($cerita->penulis?->foto_profil),
                ],
            ],
            'bab' => $cerita->babPublished()->get(['bab_id', 'nomor_bab', 'judul_bab', 'views', 'created_at']),
            'rating_avg' => round((float) $cerita->rataRating(), 1),
            'rating_count' => $cerita->ratingCerita()->count(),
            'likes_count' => $cerita->likeCerita()->count(),
            'sudah_like' => $uid ? $cerita->likeCerita()->where('user_id', $uid)->exists() : false,
            'rating_saya' => $uid ? $cerita->ratingCerita()->where('user_id', $uid)->value('skor') : null,
            'sudah_bookmark' => $uid ? Bookmark::where('user_id', $uid)->where('cerita_id', $cerita->cerita_id)->exists() : false,
            'bab_terakhir' => $babTerakhir,
        ]);
    }

    public function baca(Request $request, Cerita $cerita, Bab $bab): JsonResponse
    {
        abort_unless($cerita->status === 'published', 404);
        abort_unless($bab->status === 'published', 404);
        abort_unless($bab->cerita_id === $cerita->cerita_id, 404);

        if ($this->viewBaru($request, 'bab', (int) $bab->bab_id)) {
            $bab->increment('views');
        }

        $uid = $this->userOpsional($request)?->user_id;
        if ($uid) {
            Pustaka::catatBab($uid, $cerita, $bab);
        }

        $komentar = $bab->komentar()
            ->approved()
            ->whereNull('parent_id')
            ->with([
                'penulis:user_id,nama_lengkap,foto_profil',
                'balasan' => fn ($q) => $q->approved()->orderBy('create_at')->with('penulis:user_id,nama_lengkap,foto_profil'),
            ])
            ->latest('create_at')
            ->get();

        return response()->json([
            'cerita' => [
                'cerita_id' => $cerita->cerita_id,
                'judul_cerita' => $cerita->judul_cerita,
            ],
            'bab' => [
                'bab_id' => $bab->bab_id,
                'nomor_bab' => $bab->nomor_bab,
                'judul_bab' => $bab->judul_bab,
                'isi_bab' => $bab->isi_bab, // HTML bersih; pemecahan halaman dilakukan di aplikasi
                'views' => $bab->views,
            ],
            'bab_sebelum' => $cerita->babPublished()->where('nomor_bab', '<', $bab->nomor_bab)->orderByDesc('nomor_bab')->first(['bab_id', 'nomor_bab']),
            'bab_sesudah' => $cerita->babPublished()->where('nomor_bab', '>', $bab->nomor_bab)->orderBy('nomor_bab')->first(['bab_id', 'nomor_bab']),
            'komentar' => $this->bentukKomentar($komentar),
            'likes_count' => $cerita->likeCerita()->count(),
            'sudah_like' => $uid ? $cerita->likeCerita()->where('user_id', $uid)->exists() : false,
            'sudah_bookmark' => $uid ? Bookmark::where('user_id', $uid)->where('cerita_id', $cerita->cerita_id)->exists() : false,
        ]);
    }
}
