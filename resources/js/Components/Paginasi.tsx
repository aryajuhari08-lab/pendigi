import { Link, usePage } from '@inertiajs/react';

// Bagian dari objek paginator Laravel yang dipakai di sini
export interface DataPaginasi {
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

// Nomor halaman (mulai dari 1) yang ditampilkan: semua kalau sedikit, kalau banyak diringkas dengan "…"
export function nomorTampil(aktif: number, total: number): (number | '…')[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const urut = Array.from(new Set([1, total, aktif - 1, aktif, aktif + 1]))
        .filter((n) => n >= 1 && n <= total)
        .sort((a, b) => a - b);

    const hasil: (number | '…')[] = [];
    urut.forEach((n, i) => {
        if (i > 0 && n - urut[i - 1] > 1) hasil.push('…');
        hasil.push(n);
    });
    return hasil;
}

export default function Paginasi({ paginasi, satuan }: { paginasi: DataPaginasi; satuan: string }) {
    const { url } = usePage();

    // Tautan halaman tetap membawa filter yang sedang aktif (pencarian, kategori, genre)
    const alamat = (halaman: number) => {
        const u = new URL(url, 'http://pendigi.local');
        if (halaman <= 1) u.searchParams.delete('page');
        else u.searchParams.set('page', String(halaman));
        return `${u.pathname}${u.search}`;
    };

    if (paginasi.total === 0) return null;

    const { current_page: aktif, last_page: terakhir } = paginasi;

    return (
        <nav aria-label={`Halaman ${satuan.toLowerCase()}`} className="pd-pagi">
            {terakhir > 1 && (
                <div className="no">
                    {aktif > 1 ? (
                        <Link href={alamat(aktif - 1)} className="pd-btn kecil" aria-label="Halaman sebelumnya">
                            ←
                        </Link>
                    ) : (
                        <span className="pd-btn kecil mati" aria-hidden="true">
                            ←
                        </span>
                    )}

                    {nomorTampil(aktif, terakhir).map((n, i) =>
                        n === '…' ? (
                            <span key={`titik-${i}`} className="titik">
                                …
                            </span>
                        ) : (
                            <Link
                                key={n}
                                href={alamat(n)}
                                aria-label={`Halaman ${n}`}
                                aria-current={n === aktif ? 'page' : undefined}
                                className={`pd-btn kecil${n === aktif ? ' solid' : ''}`}
                            >
                                {n}
                            </Link>
                        ),
                    )}

                    {aktif < terakhir ? (
                        <Link href={alamat(aktif + 1)} className="pd-btn kecil" aria-label="Halaman berikutnya">
                            →
                        </Link>
                    ) : (
                        <span className="pd-btn kecil mati" aria-hidden="true">
                            →
                        </span>
                    )}
                </div>
            )}

            <p>
                Menampilkan {paginasi.from}–{paginasi.to} dari {paginasi.total} {satuan.toLowerCase()}
            </p>
        </nav>
    );
}
