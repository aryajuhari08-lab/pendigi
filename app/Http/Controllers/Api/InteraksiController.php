<?php

namespace App\Http\Controllers\Api;

use App\Models\Artikel;
use App\Models\Bab;
use App\Models\Cerita;
use App\Models\Komentar;
use App\Models\LikeCerita;
use App\Models\Likes;
use App\Models\Rating;
use App\Models\RatingCerita;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InteraksiController extends ApiController
{
    public function likeArtikel(Request $request, Artikel $artikel): JsonResponse
    {
        abort_unless($artikel->status === 'published', 404);
        $uid = $request->user()->user_id;

        $ada = Likes::where('artikel_id', $artikel->artikel_id)->where('user_id', $uid)->first();
        $ada ? $ada->delete() : Likes::create(['artikel_id' => $artikel->artikel_id, 'user_id' => $uid]);

        return response()->json(['sudah_like' => ! $ada, 'likes_count' => $artikel->likes()->count()]);
    }

    public function likeCerita(Request $request, Cerita $cerita): JsonResponse
    {
        abort_unless($cerita->status === 'published', 404);
        $uid = $request->user()->user_id;

        $ada = LikeCerita::where('cerita_id', $cerita->cerita_id)->where('user_id', $uid)->first();
        $ada ? $ada->delete() : LikeCerita::create(['cerita_id' => $cerita->cerita_id, 'user_id' => $uid]);

        return response()->json(['sudah_like' => ! $ada, 'likes_count' => $cerita->likeCerita()->count()]);
    }

    public function ratingArtikel(Request $request, Artikel $artikel): JsonResponse
    {
        abort_unless($artikel->status === 'published', 404);
        $request->validate(['skor' => ['required', 'integer', 'min:1', 'max:5']]);

        Rating::updateOrCreate(
            ['artikel_id' => $artikel->artikel_id, 'user_id' => $request->user()->user_id],
            ['skor' => $request->skor],
        );

        return response()->json([
            'rating_saya' => (int) $request->skor,
            'rating_avg' => round((float) $artikel->rating()->avg('skor'), 1),
            'rating_count' => $artikel->rating()->count(),
        ]);
    }

    public function ratingCerita(Request $request, Cerita $cerita): JsonResponse
    {
        abort_unless($cerita->status === 'published', 404);
        $request->validate(['skor' => ['required', 'integer', 'min:1', 'max:5']]);

        RatingCerita::updateOrCreate(
            ['cerita_id' => $cerita->cerita_id, 'user_id' => $request->user()->user_id],
            ['skor' => $request->skor],
        );

        return response()->json([
            'rating_saya' => (int) $request->skor,
            'rating_avg' => round((float) $cerita->rataRating(), 1),
            'rating_count' => $cerita->ratingCerita()->count(),
        ]);
    }

    public function komentarArtikel(Request $request, Artikel $artikel): JsonResponse
    {
        abort_unless($artikel->status === 'published', 404);
        $request->validate(['komentar' => ['required', 'string', 'max:1000']]);

        Komentar::create([
            'user_id' => $request->user()->user_id,
            'artikel_id' => $artikel->artikel_id,
            'komentar' => $request->komentar,
            'status' => 'pending',
        ]);

        return response()->json(['pesan' => 'Komentar terkirim, menunggu persetujuan admin.'], 201);
    }

    public function komentarBab(Request $request, Bab $bab): JsonResponse
    {
        abort_unless($bab->status === 'published' && $bab->cerita->status === 'published', 404);
        $request->validate(['komentar' => ['required', 'string', 'max:1000']]);

        Komentar::create([
            'user_id' => $request->user()->user_id,
            'bab_id' => $bab->bab_id,
            'komentar' => $request->komentar,
            'status' => 'pending',
        ]);

        return response()->json(['pesan' => 'Komentar terkirim, menunggu persetujuan admin.'], 201);
    }

    public function balas(Request $request, Komentar $komentar): JsonResponse
    {
        $request->validate(['komentar' => ['required', 'string', 'max:1000']]);
        $uid = $request->user()->user_id;

        // Hanya komentar yang sudah tampil (approved) yang bisa dibalas.
        abort_unless($komentar->status === 'approved', 404);

        if ($komentar->bab_id) {
            $penulisKonten = $komentar->bab->cerita->user_id === $uid;
            $tujuan = ['bab_id' => $komentar->bab_id];
        } else {
            $penulisKonten = $komentar->artikel->user_id === $uid;
            $tujuan = ['artikel_id' => $komentar->artikel_id];
        }

        Komentar::create([
            'user_id' => $uid,
            ...$tujuan,
            'parent_id' => $komentar->komentar_id,
            'komentar' => $request->komentar,
            'status' => $penulisKonten ? 'approved' : 'pending',
        ]);

        return response()->json([
            'pesan' => $penulisKonten ? 'Balasan berhasil dikirim.' : 'Balasan terkirim, menunggu persetujuan admin.',
        ], 201);
    }
}
