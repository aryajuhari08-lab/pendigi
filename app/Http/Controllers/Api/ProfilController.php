<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

/**
 * Profil milik pengguna yang sedang login (via token). Padanan ProfileController di versi web.
 */
class ProfilController extends ApiController
{
    private function bentukUser(User $u): array
    {
        return [
            'user_id' => $u->user_id,
            'nama_lengkap' => $u->nama_lengkap,
            'email' => $u->email,
            'role' => $u->role,
            'foto_profil' => $this->fileUrl($u->foto_profil),
        ];
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'nama_lengkap' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique(User::class, 'email')->ignore($user->user_id, 'user_id')],
        ], [
            'email.unique' => 'Email ini sudah dipakai akun lain.',
        ]);

        $user->update($data);

        return response()->json(['user' => $this->bentukUser($user->fresh()), 'pesan' => 'Profil diperbarui.']);
    }

    public function simpanFoto(Request $request): JsonResponse
    {
        $request->validate([
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'foto.required' => 'Pilih foto dulu.',
            'foto.image' => 'File harus berupa gambar.',
            'foto.mimes' => 'Format foto harus JPG, PNG, atau WEBP.',
            'foto.max' => 'Ukuran foto maksimal 2 MB.',
            'foto.uploaded' => 'Foto gagal diunggah. Ukurannya mungkin melebihi batas server.',
        ]);

        $user = $request->user();
        $path = $request->file('foto')->store('avatar', 'public');

        if ($user->foto_profil) {
            Storage::disk('public')->delete($user->foto_profil);
        }
        $user->update(['foto_profil' => $path]);

        return response()->json(['user' => $this->bentukUser($user->fresh()), 'pesan' => 'Foto profil diperbarui.']);
    }

    public function hapusFoto(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->foto_profil) {
            Storage::disk('public')->delete($user->foto_profil);
            $user->update(['foto_profil' => null]);
        }

        return response()->json(['user' => $this->bentukUser($user->fresh()), 'pesan' => 'Foto profil dihapus.']);
    }

    public function ubahPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ], [
            'current_password.required' => 'Isi password saat ini.',
        ]);

        $user = $request->user();

        // Rule bawaan "current_password" memakai guard web (sesi), jadi tidak cocok untuk token: cek manual.
        if (! Hash::check($data['current_password'], $user->password)) {
            throw ValidationException::withMessages(['current_password' => 'Password saat ini salah.']);
        }

        $user->update(['password' => $data['password']]); // di-hash otomatis oleh cast di model User

        // Perangkat lain yang masih login dengan password lama dikeluarkan; perangkat ini tetap masuk.
        $user->tokens()->where('id', '!=', $request->user()->currentAccessToken()->id)->delete();

        return response()->json(['pesan' => 'Password berhasil diganti.']);
    }
}
