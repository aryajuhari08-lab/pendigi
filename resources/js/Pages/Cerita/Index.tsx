import Avatar from '@/Components/Avatar';
import Paginasi, { DataPaginasi } from '@/Components/Paginasi';
import { JudulHalaman } from '@/Components/Redaksi';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Head, Link, router } from '@inertiajs/react';
import { CSSProperties, FormEvent, useEffect, useRef, useState } from 'react';

const GENRE_LIST = [
    'Romance',
    'Horror',
    'Thriller',
    'Mystery',
    'Science Fiction',
    'Comedy',
    'Adventure',
    'Drama',
    'Fantasy',
    'Historical',
    'Action',
    'Slice of Life',
    'Supernatural',
    'Crime',
    'Magic Realism',
    'Philosophical',
];

const RATING_LABEL: Record<string, string> = {
    semua_umur: 'Semua umur',
    remaja: 'Remaja',
    dewasa: 'Dewasa',
};

interface CeritaItem {
    cerita_id: number;
    judul_cerita: string;
    sinopsis: string;
    genre: string;
    sampul: string | null;
    rating_usia: 'semua_umur' | 'remaja' | 'dewasa';
    status_progres: 'berlangsung' | 'tamat';
    views: number;
    jumlah_bab: number;
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
}

interface PageProps {
    cerita: DataPaginasi & { data: CeritaItem[] };
    filters: { search?: string; genre?: string };
}

const warnaCerita = { '--c': 'var(--navy)' } as CSSProperties;

export default function Index({ cerita, filters }: PageProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isFirstRender = useRef(true);

    const jalankanPencarian = (kata: string) => {
        router.get(route('cerita.index'), { search: kata, genre: filters.genre }, { preserveState: true, replace: true });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => jalankanPencarian(search), 400);
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        if (timerRef.current) clearTimeout(timerRef.current);
        jalankanPencarian(search);
    };

    const filterGenre = (genre: string | null) => {
        router.get(route('cerita.index'), { search, genre }, { preserveState: true, replace: true });
    };

    return (
        <PendigiLayout>
            <Head title="Fiksi - Pendigi" />

            <JudulHalaman judul="Fiksi" sub="Cerita berbab dari para penulis Pendigi. Pilih genre atau cari judul." />

            <form onSubmit={submitSearch} className="pd-cari" role="search">
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari cerita..."
                    aria-label="Cari cerita"
                    className="pd-input"
                />
                <button type="submit" className="pd-btn solid" style={{ padding: '8px 20px' }}>
                    Cari
                </button>
            </form>

            <div className="pd-tabs" role="group" aria-label="Filter genre">
                <button type="button" onClick={() => filterGenre(null)} className={!filters.genre ? 'on' : ''} aria-pressed={!filters.genre}>
                    Semua genre
                </button>
                {GENRE_LIST.map((g) => (
                    <button key={g} type="button" onClick={() => filterGenre(g)} className={filters.genre === g ? 'on' : ''} aria-pressed={filters.genre === g}>
                        {g}
                    </button>
                ))}
            </div>

            <div className="pd-sec">
                <h2>{filters.genre || filters.search ? 'Hasil penyaringan' : 'Cerita terbaru'}</h2>
                <span>{cerita.total.toLocaleString('id-ID')} cerita</span>
            </div>

            {cerita.data.length === 0 ? (
                <div className="pd-panel pd-kosong-box">Tidak ada cerita yang cocok.</div>
            ) : (
                <div className="pd-grid empat" style={warnaCerita}>
                    {cerita.data.map((item) => (
                        <Link key={item.cerita_id} href={route('cerita.show', item.cerita_id)} className="pd-kartu cerita">
                            <div className="gbr">
                                <span className="lbl">{item.genre}</span>
                                {item.sampul ? <img src={`/storage/${item.sampul}`} alt="" /> : <span>Tanpa sampul</span>}
                            </div>
                            <div className="isi">
                                <h3>{item.judul_cerita}</h3>
                                <div className="penulis">
                                    <Avatar nama={item.penulis?.nama_lengkap ?? '?'} foto={item.penulis?.foto_profil} size={22} />
                                    <span>{item.penulis?.nama_lengkap ?? '-'}</span>
                                </div>
                                <div className="tagbaris">
                                    <span className="pd-tag">{RATING_LABEL[item.rating_usia]}</span>
                                    {item.status_progres === 'tamat' && <span className="pd-tag ok">Tamat</span>}
                                </div>
                                <div className="info">
                                    <span>{item.jumlah_bab} bab</span>
                                    <span>{item.views.toLocaleString('id-ID')} views</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            <Paginasi paginasi={cerita} satuan="cerita" />
        </PendigiLayout>
    );
}
