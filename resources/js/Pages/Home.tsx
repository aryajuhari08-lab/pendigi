import Avatar from '@/Components/Avatar';
import KartuPustaka, { ItemPustaka } from '@/Components/KartuPustaka';
import Paginasi, { DataPaginasi } from '@/Components/Paginasi';
import { Strip } from '@/Components/Redaksi';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useEffect, useRef, useState } from 'react';

interface KategoriOption {
    kategori_id: number;
    nama_kategori: string;
    children?: { kategori_id: number; nama_kategori: string }[];
}

interface ArtikelItem {
    artikel_id: number;
    judul_artikel: string;
    gambar: string | null;
    tanggal_publikasi: string;
    kategori?: { nama_kategori: string };
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
    likes_count: number;
    rating_count: number;
}

interface BannerItem {
    banner_id: number;
    judul: string;
    deskripsi: string | null;
    gambar: string;
    link_url: string | null;
}

interface PageProps {
    artikel: DataPaginasi & { data: ArtikelItem[] };
    kategori: KategoriOption[];
    banner: BannerItem[];
    filters: { search?: string; kategori?: string };
    lanjutBaca: ItemPustaka[];
}

function BannerCarousel({ banner }: { banner: BannerItem[] }) {
    const [active, setActive] = useState(0);

    useEffect(() => {
        if (banner.length <= 1) return;
        const timer = setInterval(() => setActive((prev) => (prev + 1) % banner.length), 5000);
        return () => clearInterval(timer);
    }, [banner.length]);

    if (banner.length === 0) return null;

    const current = banner[active % banner.length];
    const isi = (
        <>
            <img src={`/storage/${current.gambar}`} alt={current.judul} />
            <div className="cap">
                <b>{current.judul}</b>
                {current.deskripsi && <span>{current.deskripsi}</span>}
            </div>
        </>
    );

    return (
        <div style={{ marginTop: 18 }}>
            {current.link_url ? (
                <a href={current.link_url} target="_blank" rel="noreferrer" className="pd-banner">
                    {isi}
                </a>
            ) : (
                <div className="pd-banner">{isi}</div>
            )}
            {banner.length > 1 && (
                <div className="pd-dots">
                    {banner.map((_, i) => (
                        <button key={i} type="button" onClick={() => setActive(i)} aria-label={`Banner ${i + 1}`} className={i === active ? 'on' : ''} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function Home({ artikel, kategori, banner, filters, lanjutBaca }: PageProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isFirstRender = useRef(true);

    const jalankanPencarian = (kata: string) => {
        router.get(route('home'), { search: kata, kategori: filters.kategori }, { preserveState: true, replace: true });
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

    const filterKategori = (kategoriId: string | null) => {
        router.get(route('home'), { search, kategori: kategoriId }, { preserveState: true, replace: true });
    };

    // Kategori induk yang sedang aktif, entah lewat tab induknya atau lewat salah satu sub-kategorinya.
    const parentAktif = kategori.find(
        (k) => String(k.kategori_id) === filters.kategori || k.children?.some((c) => String(c.kategori_id) === filters.kategori),
    );

    const tanggal = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const sedangMenyaring = Boolean(filters.search || filters.kategori);

    return (
        <PendigiLayout>
            <Head title="Pendigi - Portal Informasi" />

            <Strip kiri={`Edisi ${tanggal}`} kanan={`${artikel.total.toLocaleString('id-ID')} artikel`} />

            <BannerCarousel banner={banner} />

            <form onSubmit={submitSearch} className="pd-cari" role="search">
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari artikel..."
                    aria-label="Cari artikel"
                    className="pd-input"
                />
                <button type="submit" className="pd-btn solid" style={{ padding: '8px 20px' }}>
                    Cari
                </button>
            </form>

            <div className="pd-tabs" role="group" aria-label="Filter kategori">
                <button type="button" onClick={() => filterKategori(null)} className={!filters.kategori ? 'on' : ''} aria-pressed={!filters.kategori}>
                    Semua
                </button>
                {kategori.map((k) => {
                    const aktif = filters.kategori === String(k.kategori_id) || Boolean(k.children?.some((c) => String(c.kategori_id) === filters.kategori));
                    return (
                        <button key={k.kategori_id} type="button" onClick={() => filterKategori(String(k.kategori_id))} className={aktif ? 'on' : ''} aria-pressed={aktif}>
                            {k.nama_kategori}
                        </button>
                    );
                })}
            </div>

            {parentAktif && parentAktif.children && parentAktif.children.length > 0 && (
                <div className="pd-baris" style={{ marginTop: 12, alignItems: 'center' }}>
                    <label className="pd-label" htmlFor="sub-kategori" style={{ margin: 0 }}>
                        Sub-kategori
                    </label>
                    <select id="sub-kategori" value={filters.kategori ?? ''} onChange={(e) => filterKategori(e.target.value)} className="pd-input kecil">
                        <option value={String(parentAktif.kategori_id)}>Semua {parentAktif.nama_kategori}</option>
                        {parentAktif.children.map((c) => (
                            <option key={c.kategori_id} value={String(c.kategori_id)}>
                                {c.nama_kategori}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Lanjutkan membaca: hanya untuk user yang login dan punya riwayat, disembunyikan saat mencari/memfilter */}
            {lanjutBaca.length > 0 && !sedangMenyaring && artikel.current_page === 1 && (
                <>
                    <div className="pd-sec">
                        <h2>Lanjutkan membaca</h2>
                        <Link href={route('pustaka.index')}>Pustaka saya</Link>
                    </div>
                    <div className="pd-grid empat">
                        {lanjutBaca.map((item) => (
                            <KartuPustaka key={`${item.jenis}-${item.id}`} item={item} ringkas />
                        ))}
                    </div>
                </>
            )}

            <div className="pd-sec">
                <h2>{sedangMenyaring ? 'Hasil penyaringan' : 'Artikel terbaru'}</h2>
                <span>
                    {artikel.total.toLocaleString('id-ID')} artikel
                </span>
            </div>

            {artikel.data.length === 0 ? (
                <div className="pd-panel pd-kosong-box">Tidak ada artikel yang cocok.</div>
            ) : (
                <div className="pd-grid">
                    {artikel.data.map((item) => (
                        <Link key={item.artikel_id} href={route('artikel.show', item.artikel_id)} className="pd-kartu">
                            <div className="gbr">
                                {item.kategori?.nama_kategori && <span className="lbl">{item.kategori.nama_kategori}</span>}
                                {item.gambar ? <img src={`/storage/${item.gambar}`} alt="" /> : <span>Tanpa gambar</span>}
                            </div>
                            <div className="isi">
                                <h3>{item.judul_artikel}</h3>
                                <div className="penulis">
                                    <Avatar nama={item.penulis?.nama_lengkap ?? '?'} foto={item.penulis?.foto_profil} size={22} />
                                    <span>{item.penulis?.nama_lengkap ?? '-'}</span>
                                </div>
                                <div className="info">
                                    <span>{new Date(item.tanggal_publikasi).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                    <span>{item.likes_count} suka</span>
                                    <span>{item.rating_count} rating</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            <Paginasi paginasi={artikel} satuan="artikel" />
        </PendigiLayout>
    );
}
