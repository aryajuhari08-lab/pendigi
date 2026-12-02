import { IkonBintang, IkonHati } from '@/Components/Ikon';
import TombolSimpan from '@/Components/TombolSimpan';
import { router } from '@inertiajs/react';

const RUTE = {
    artikel: { like: 'artikel.like', rating: 'artikel.rating', bookmark: 'artikel.bookmark' },
    cerita: { like: 'cerita.like', rating: 'cerita.rating', bookmark: 'cerita.bookmark' },
} as const;

// Suka, simpan, dan rating untuk artikel maupun cerita. Tamu yang menekannya diarahkan ke halaman masuk.
export default function Interaksi({
    jenis,
    id,
    likesCount,
    sudahLike,
    sudahBookmark,
    ratingAvg,
    ratingCount,
    ratingSaya,
    isLoggedIn,
}: {
    jenis: 'artikel' | 'cerita';
    id: number;
    likesCount: number;
    sudahLike: boolean;
    sudahBookmark: boolean;
    ratingAvg: number;
    ratingCount: number;
    ratingSaya: number | null;
    isLoggedIn: boolean;
}) {
    const rute = RUTE[jenis];
    const butuhMasuk = () => router.visit(route('login'));

    const toggleLike = () => {
        if (!isLoggedIn) return butuhMasuk();
        router.post(route(rute.like, id), {}, { preserveScroll: true });
    };

    const beriRating = (skor: number) => {
        if (!isLoggedIn) return butuhMasuk();
        router.post(route(rute.rating, id), { skor }, { preserveScroll: true });
    };

    return (
        <div className="pd-interaksi">
            <div className="kiri">
                <button
                    type="button"
                    onClick={toggleLike}
                    aria-pressed={sudahLike}
                    title={!isLoggedIn ? 'Masuk untuk memberi suka' : sudahLike ? 'Batal suka' : 'Suka'}
                    className={`pd-btn${sudahLike ? ' solid' : ''}`}
                >
                    <IkonHati terisi={sudahLike} />
                    {sudahLike ? 'Disukai' : 'Suka'} · {likesCount}
                </button>
                <TombolSimpan rute={rute.bookmark} id={id} sudahBookmark={sudahBookmark} isLoggedIn={isLoggedIn} />
            </div>

            <div className="pd-bintang" role="group" aria-label="Rating">
                <span className="lbl">{isLoggedIn ? 'Rating kamu' : 'Rating'}</span>
                {[1, 2, 3, 4, 5].map((n) => {
                    const aktif = n <= (ratingSaya ?? 0);
                    return (
                        <button
                            key={n}
                            type="button"
                            onClick={() => beriRating(n)}
                            aria-label={`Beri rating ${n}`}
                            aria-pressed={aktif}
                            title={isLoggedIn ? `Beri rating ${n}` : 'Masuk untuk memberi rating'}
                            className={aktif ? 'on' : ''}
                        >
                            <IkonBintang terisi={aktif} />
                        </button>
                    );
                })}
                <span className="rata">
                    {ratingAvg} ({ratingCount})
                </span>
            </div>
        </div>
    );
}
