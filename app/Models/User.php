<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $primaryKey = 'user_id';

    protected $fillable = [
        'nama_lengkap',
        'email',
        'password',
        'role',
        'kode_id',
        'foto_profil',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'password' => 'hashed',
    ];

    // Admin dan Publisher masuk memakai ID (mis. PUB-0001) + password; Reader tetap memakai email.
    // Ubah ke false kalau Admin/Publisher juga boleh masuk memakai email.
    public const STAF_WAJIB_ID = false;

    private const AWALAN_ID = ['admin' => 'ADM', 'publisher' => 'PUB'];

    protected static function booted(): void
    {
        // Siapa pun yang menjadi Admin/Publisher otomatis mendapat ID kalau belum punya
        static::saving(function (User $user) {
            if (isset(self::AWALAN_ID[$user->role]) && blank($user->kode_id)) {
                $user->kode_id = self::buatKodeId($user->role);
            }
        });
    }

    // ID berikutnya untuk sebuah role: ADM-0001, ADM-0002, ... atau PUB-0001, PUB-0002, ...
    public static function buatKodeId(string $role): string
    {
        $awalan = self::AWALAN_ID[$role];

        $terbesar = static::where('kode_id', 'like', $awalan.'-%')
            ->pluck('kode_id')
            ->map(fn ($kode) => (int) substr($kode, strlen($awalan) + 1))
            ->max() ?? 0;

        return sprintf('%s-%04d', $awalan, $terbesar + 1);
    }

    // Cari akun dari isian kolom masuk: ada "@" berarti email, selain itu dianggap ID
    public static function temukanUntukLogin(string $masukan): ?self
    {
        $masukan = trim($masukan);

        return str_contains($masukan, '@')
            ? static::where('email', strtolower($masukan))->first()
            : static::where('kode_id', strtoupper($masukan))->first();
    }

    // Akun ini wajib masuk dengan ID (bukan email)? Hanya berlaku kalau akun sudah punya ID,
    // jadi Admin/Publisher yang belum kebagian ID tidak pernah terkunci.
    public function wajibMasukDenganId(): bool
    {
        return self::STAF_WAJIB_ID && isset(self::AWALAN_ID[$this->role]) && filled($this->kode_id);
    }

    // Relasi: satu user (publisher) bisa punya banyak artikel
    public function artikel()
    {
        return $this->hasMany(Artikel::class, 'user_id', 'user_id');
    }

    // Relasi: satu user bisa memberi banyak komentar
    public function komentar()
    {
        return $this->hasMany(Komentar::class, 'user_id', 'user_id');
    }

    // Relasi: satu user bisa memberi banyak like
    public function likes()
    {
        return $this->hasMany(Likes::class, 'user_id', 'user_id');
    }

    // Relasi: satu user bisa memberi banyak rating
    public function rating()
    {
        return $this->hasMany(Rating::class, 'user_id', 'user_id');
    }

    // Relasi: satu user (publisher) bisa punya banyak cerita
    public function cerita()
    {
        return $this->hasMany(Cerita::class, 'user_id', 'user_id');
    }

    // Relasi: satu user bisa memberi banyak rating cerita
    public function ratingCerita()
    {
        return $this->hasMany(RatingCerita::class, 'user_id', 'user_id');
    }

    // Relasi: satu user bisa punya beberapa pengajuan publisher (mis. ditolak lalu mengajukan lagi)
    public function pengajuanPublisher()
    {
        return $this->hasMany(PengajuanPublisher::class, 'user_id', 'user_id');
    }

    // Helper cek role
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isPublisher(): bool
    {
        return $this->role === 'publisher';
    }

    public function isReader(): bool
    {
        return $this->role === 'reader';
    }
}