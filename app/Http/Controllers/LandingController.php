<?php

namespace App\Http\Controllers;

use App\Models\Artikel;
use App\Models\Cerita;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    // Halaman awal: tamu melihat pengenalan Pendigi, sedangkan yang sudah masuk langsung ke beranda.
    public function __invoke(Request $request): Response|RedirectResponse
    {
        if ($request->user()) {
            return redirect()->route('home');
        }

        return Inertia::render('Landing', [
            'artikel' => Artikel::published()
                ->with(['kategori:kategori_id,nama_kategori', 'penulis:user_id,nama_lengkap,foto_profil'])
                ->latest('tanggal_publikasi')
                ->orderByDesc('artikel_id')
                ->take(3)
                ->get(['artikel_id', 'judul_artikel', 'gambar', 'tanggal_publikasi', 'kategori_id', 'user_id']),
            'cerita' => Cerita::published()
                ->with('penulis:user_id,nama_lengkap,foto_profil')
                ->withCount(['babPublished as jumlah_bab'])
                ->latest()
                ->orderByDesc('cerita_id')
                ->take(4)
                ->get(['cerita_id', 'judul_cerita', 'genre', 'sampul', 'status_progres', 'views', 'user_id']),
            'statistik' => [
                'artikel' => Artikel::published()->count(),
                'cerita' => Cerita::published()->count(),
                'penulis' => User::where('role', 'publisher')->count(),
            ],
        ]);
    }
}
