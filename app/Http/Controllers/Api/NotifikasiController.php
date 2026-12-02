<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotifikasiController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'belum_dibaca' => $user->unreadNotifications()->count(),
            'data' => $user->notifications()->latest()->limit(30)->get()->map(fn ($n) => [
                'id' => $n->id,
                'dibaca' => $n->read_at !== null,
                'waktu' => $n->created_at,
                'jenis' => $n->data['jenis'] ?? '',     // artikel | cerita | bab | komentar | pengajuan
                'disetujui' => (bool) ($n->data['disetujui'] ?? false),
                'judul' => $n->data['judul'] ?? '',
                'catatan' => $n->data['catatan'] ?? null,
                'url' => $n->data['url'] ?? null,        // alamat web; aplikasi memetakan ke layar sendiri
            ])->values(),
        ]);
    }

    public function baca(Request $request, string $id): JsonResponse
    {
        $request->user()->notifications()->findOrFail($id)->markAsRead();

        return response()->json(['pesan' => 'Ditandai dibaca.']);
    }

    public function bacaSemua(Request $request): JsonResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return response()->json(['pesan' => 'Semua ditandai dibaca.']);
    }
}
