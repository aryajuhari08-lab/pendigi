<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends ApiController
{
    private function bentukUser(User $u): array
    {
        return [
            'user_id' => $u->user_id,
            'nama_lengkap' => $u->nama_lengkap,
            'email' => $u->email,
            'role' => $u->role,
            'kode_id' => $u->kode_id,
            'foto_profil' => $this->fileUrl($u->foto_profil),
        ];
    }

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nama_lengkap' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Password::defaults()],
            'device_name' => ['nullable', 'string', 'max:100'],
        ]);

        // Sama seperti web: akun baru selalu reader.
        $user = User::create([
            'nama_lengkap' => $data['nama_lengkap'],
            'email' => $data['email'],
            'password' => $data['password'], // di-hash otomatis oleh cast 'hashed' di model User
            'role' => 'reader',
        ]);

        return response()->json([
            'token' => $user->createToken($data['device_name'] ?? 'android')->plainTextToken,
            'user' => $this->bentukUser($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'max:255'], // email, atau ID untuk Admin/Publisher
            'password' => ['required', 'string'],
            'device_name' => ['nullable', 'string', 'max:100'],
        ]);

        $user = User::temukanUntukLogin($data['email']);

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'Email/ID atau password salah.']);
        }

        if (str_contains($data['email'], '@') && $user->wajibMasukDenganId()) {
            throw ValidationException::withMessages([
                'email' => 'Admin dan Publisher masuk memakai ID (misalnya PUB-0001), bukan email.',
            ]);
        }

        return response()->json([
            'token' => $user->createToken($data['device_name'] ?? 'android')->plainTextToken,
            'user' => $this->bentukUser($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $this->bentukUser($request->user())]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['pesan' => 'Berhasil keluar.']);
    }
}
