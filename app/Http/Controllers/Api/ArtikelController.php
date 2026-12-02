<?php

namespace App\Http\Controllers\Api;

use App\Models\Artikel;
use App\Models\Banner;
use App\Models\Bookmark;
use App\Models\Kategori;
use App\Support\Pustaka;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ArtikelController extends ApiController
{
    /** Daftar kategori induk beserta sub-kategorinya (untuk tab filter). */
    public function kategori(): JsonResponse
    {
        return response()->json([
            'data' => Kategori::utama()
                ->with('children:kategori_id,parent_id,nama_kategori')
                ->orderBy('nama_kategori')
                ->get(['kategori_id', 'nama_kategori']),
        ]);
    }

    /** Banner aktif + "Lanjutkan membaca" (kalau login), dalam satu panggilan untuk layar beranda. */
    public function beranda(Request $request): JsonResponse
    {
        $user = $this->userOpsional($request);

        return response()->json([
            'banner' => Banner::aktif()->get(['banner_id', 'judul', 'deskripsi', 'gambar', 'link_url'])
                ->map(fn ($b) => [
                    'banner_id' => $b->banner_id,
                    'judul' => $b->judul,
                    'deskripsi' => $b->deskripsi,
                    'gambar' => $this->fileUrl($b->gambar),
                    'link_url' => $b->link_url,
                ])->values(),
            'lanjut_baca' => $user ? $this->petaPustaka(Pustaka::riwayat($user->user_id, 4)) : [],
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $p = Artikel::published()
            ->with(['kategori:kategori_id,nama_kategori', 'penulis:user_id,nama_lengkap,foto_profil'])
            ->withCount(['likes', 'rating'])
            ->when($request->query('search'), fn ($q, $s) => $q->where(function ($w) use ($s) {
                $w->where('judul_artikel', 'like', "%{$s}%")->orWhere('isi_artikel', 'like', "%{$s}%");
            }))
            ->when($request->query('kategori'), function ($q, $id) {
                // Kategori induk ikut menyertakan artikel di sub-kategorinya.
                $ids = Kategori::where('kategori_id', $id)->orWhere('parent_id', $id)->pluck('kategori_id');
                $q->whereIn('kategori_id', $ids);
            })
            ->latest('tanggal_publikasi')
            ->orderByDesc('artikel_id')
            ->paginate(12)
            ->withQueryString();

        $p->through(fn ($a) => [
            'artikel_id' => $a->artikel_id,
            'judul_artikel' => $a->judul_artikel,
            'gambar' => $this->fileUrl($a->gambar),
            'tanggal_publikasi' => $a->tanggal_publikasi,
            'kategori' => $a->kategori?->nama_kategori,
            'penulis' => $a->penulis?->nama_lengkap,
            'likes_count' => $a->likes_count,
            'rating_count' => $a->rating_count,
        ]);

        return response()->json($p);
    }

    public function show(Request $request, Artikel $artikel): JsonResponse
    {
        abort_unless($artikel->status === 'published', 404);

        if ($this->viewBaru($request, 'artikel', (int) $artikel->artikel_id)) {
            $artikel->increment('views');
        }

        $artikel->load(['penulis:user_id,nama_lengkap,foto_profil', 'kategori:kategori_id,nama_kategori']);
        $user = $this->userOpsional($request);
        $uid = $user?->user_id;

        if ($uid) {
            Pustaka::catatArtikel($uid, $artikel);
        }

        $komentar = $artikel->komentar()
            ->approved()
            ->whereNull('parent_id')
            ->with([
                'penulis:user_id,nama_lengkap,foto_profil',
                'balasan' => fn ($q) => $q->approved()->orderBy('create_at')->with('penulis:user_id,nama_lengkap,foto_profil'),
            ])
            ->latest('create_at')
            ->get();

        return response()->json([
            'artikel' => [
                'artikel_id' => $artikel->artikel_id,
                'judul_artikel' => $artikel->judul_artikel,
                'isi_artikel' => $artikel->isi_artikel, // HTML yang sudah dibersihkan server (KontenBersih)
                'sumber' => $artikel->sumber,
                'genre' => $artikel->genre,
                'gambar' => $this->fileUrl($artikel->gambar),
                'tanggal_publikasi' => $artikel->tanggal_publikasi,
                'views' => $artikel->views,
                'kategori' => $artikel->kategori?->nama_kategori,
                'penulis' => [
                    'nama_lengkap' => $artikel->penulis?->nama_lengkap,
                    'foto_profil' => $this->fileUrl($artikel->penulis?->foto_profil),
                ],
            ],
            'likes_count' => $artikel->likes()->count(),
            'rating_avg' => round((float) $artikel->rating()->avg('skor'), 1),
            'rating_count' => $artikel->rating()->count(),
            'sudah_like' => $uid ? $artikel->likes()->where('user_id', $uid)->exists() : false,
            'rating_saya' => $uid ? $artikel->rating()->where('user_id', $uid)->value('skor') : null,
            'sudah_bookmark' => $uid ? Bookmark::where('user_id', $uid)->where('artikel_id', $artikel->artikel_id)->exists() : false,
            'komentar' => $this->bentukKomentar($komentar),
            'terkait' => Artikel::published()
                ->where('kategori_id', $artikel->kategori_id)
                ->where('artikel_id', '!=', $artikel->artikel_id)
                ->latest('tanggal_publikasi')->limit(5)
                ->get(['artikel_id', 'judul_artikel', 'gambar'])
                ->map(fn ($a) => [
                    'artikel_id' => $a->artikel_id,
                    'judul_artikel' => $a->judul_artikel,
                    'gambar' => $this->fileUrl($a->gambar),
                ])->values(),
        ]);
    }

    /** Samakan bentuk item pustaka: gambar jadi URL penuh. */
    protected function petaPustaka($daftar)
    {
        return $daftar->map(fn ($i) => [...$i, 'gambar' => $this->fileUrl($i['gambar'])])->values();
    }
}
