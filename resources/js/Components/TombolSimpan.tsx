import { IkonBookmark } from '@/Components/Ikon';
import { router } from '@inertiajs/react';

// Tombol simpan/lepas bookmark. Tamu yang menekannya diarahkan ke halaman login.
export default function TombolSimpan({
    rute,
    id,
    sudahBookmark,
    isLoggedIn,
}: {
    rute: 'artikel.bookmark' | 'cerita.bookmark';
    id: number;
    sudahBookmark: boolean;
    isLoggedIn: boolean;
}) {
    const klik = () => {
        if (!isLoggedIn) return router.visit(route('login'));
        router.post(route(rute, id), {}, { preserveScroll: true });
    };

    return (
        <button
            type="button"
            onClick={klik}
            aria-pressed={sudahBookmark}
            title={!isLoggedIn ? 'Masuk untuk menyimpan' : sudahBookmark ? 'Lepas dari Tersimpan' : 'Simpan ke Pustaka Saya'}
            className={`pd-btn${sudahBookmark ? ' solid' : ''}`}
        >
            <IkonBookmark terisi={sudahBookmark} />
            {sudahBookmark ? 'Tersimpan' : 'Simpan'}
        </button>
    );
}
