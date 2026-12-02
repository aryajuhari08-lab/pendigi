<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PengajuanPublisher;
use App\Notifications\KeputusanModerasi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PengajuanController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Pengajuan/Index', [
            'pengajuan' => PengajuanPublisher::with('user')
                ->where('status', 'pending')
                ->latest()
                ->get(),
        ]);
    }

    public function approve(PengajuanPublisher $pengajuan): RedirectResponse
    {
        if ($pengajuan->status !== 'pending') {
            return back()->with('error', 'Pengajuan ini sudah diputuskan sebelumnya.');
        }

        $pengajuan->update(['status' => 'approved']);

        // Lewat model (bukan query langsung) supaya ID Publisher dibuat otomatis
        $user = $pengajuan->user;
        $user->update(['role' => 'publisher']);

        $user->notify(KeputusanModerasi::pengajuan($pengajuan, true));

        return back()->with('success', "{$user->nama_lengkap} sekarang jadi Publisher dengan ID {$user->kode_id}.");
    }

    public function reject(Request $request, PengajuanPublisher $pengajuan): RedirectResponse
    {
        $request->validate([
            'catatan_admin' => ['nullable', 'string', 'max:500'],
        ]);

        if ($pengajuan->status !== 'pending') {
            return back()->with('error', 'Pengajuan ini sudah diputuskan sebelumnya.');
        }

        $pengajuan->update([
            'status' => 'rejected',
            'catatan_admin' => $request->catatan_admin,
        ]);

        $pengajuan->user->notify(KeputusanModerasi::pengajuan($pengajuan, false));

        return back()->with('success', 'Pengajuan ditolak.');
    }
}