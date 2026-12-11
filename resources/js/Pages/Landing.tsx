import Avatar from '@/Components/Avatar';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Head, Link } from '@inertiajs/react';
import { CSSProperties, useEffect, useRef, useState } from 'react';

interface Penulis {
    nama_lengkap: string;
    foto_profil: string | null;
}
interface ArtikelItem {
    artikel_id: number;
    judul_artikel: string;
    gambar: string | null;
    tanggal_publikasi: string;
    kategori: { nama_kategori: string } | null;
    penulis: Penulis | null;
}
interface CeritaItem {
    cerita_id: number;
    judul_cerita: string;
    genre: string;
    sampul: string | null;
    status_progres: 'berlangsung' | 'tamat';
    jumlah_bab: number;
    views: number;
    penulis: Penulis | null;
}
interface PageProps {
    artikel: ArtikelItem[];
    cerita: CeritaItem[];
    statistik: { artikel: number; cerita: number; penulis: number };
}

const warnaCerita = { '--c': 'var(--navy)' } as CSSProperties;

const FITUR = [
    { judul: 'Artikel pilihan', isi: 'Jelajahi artikel per kategori atau cari topik yang kamu butuhkan.', warna: 'var(--accent)' },
    { judul: 'Cerita bersambung', isi: 'Ikuti fiksi bab demi bab. Bab yang panjang dipecah per halaman supaya nyaman dibaca.', warna: 'var(--navy)' },
    { judul: 'Pustaka pribadi', isi: 'Simpan bacaan favorit, beri suka dan nilai, lalu lanjutkan dari riwayat bacamu.', warna: 'var(--teal)' },
];

const LANGKAH = [
    { judul: 'Buat akun', isi: 'Daftar sebagai pembaca dengan email dan password.' },
    { judul: 'Ajukan menjadi Publisher', isi: 'Kirim portofolio singkat dari halaman profil. Admin akan meninjau pengajuanmu.' },
    { judul: 'Tulis dan kirim', isi: 'Susun artikel atau cerita bersambung, simpan sebagai draf, lalu kirim untuk ditinjau.' },
    { judul: 'Terbit', isi: 'Setelah disetujui, tulisanmu tampil untuk semua pembaca di web dan aplikasi.' },
];

// Angka yang menghitung naik dari 0 saat pertama kali terlihat. Tanpa gerakan bila pengguna memintanya.
function AngkaNaik({ nilai }: { nilai: number }) {
    const ref = useRef<HTMLElement>(null);
    const [tampil, setTampil] = useState(() =>
        typeof window !== 'undefined' && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : nilai,
    );

    useEffect(() => {
        const el = ref.current;
        if (!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let raf = 0;
        const io = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                io.disconnect();
                const mulai = performance.now();
                const durasi = 1100;
                const langkah = (t: number) => {
                    const p = Math.min(1, (t - mulai) / durasi);
                    setTampil(Math.round(nilai * (1 - Math.pow(1 - p, 3))));
                    if (p < 1) raf = requestAnimationFrame(langkah);
                };
                raf = requestAnimationFrame(langkah);
            },
            { threshold: 0.6 },
        );
        io.observe(el);
        return () => {
            io.disconnect();
            cancelAnimationFrame(raf);
        };
    }, [nilai]);

    return <b ref={ref}>{tampil.toLocaleString('id-ID')}</b>;
}

const tanggal = (t: string) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Landing({ artikel, cerita, statistik }: PageProps) {
    return (
        <PendigiLayout>
            <Head title="Pendigi: portal artikel dan fiksi" />

            <section className="pd-land-hero">
                <div>
                    <p className="pd-land-kicker">Portal artikel dan fiksi</p>
                    <h1>Tempat tulisan menemukan pembacanya.</h1>
                    <p className="pd-land-lead">
                        Pendigi (Pena Digital) adalah ruang untuk membaca artikel pilihan dan cerita bersambung, sekaligus menerbitkan tulisanmu sendiri.
                    </p>
                    <div className="pd-land-aksi">
                        <Link href={route('home')} className="pd-btn solid">
                            Mulai membaca
                        </Link>
                        <Link href={route('register')} className="pd-btn">
                            Buat akun
                        </Link>
                        <Link href={route('login')} className="pd-land-masuk">
                            Sudah punya akun? Masuk
                        </Link>
                    </div>
                </div>

                <aside className="pd-land-terbaru" aria-label="Terbaru di Pendigi">
                    <h2>Terbaru di Pendigi</h2>
                    {artikel.length === 0 ? (
                        <p className="kosong">Belum ada artikel yang terbit.</p>
                    ) : (
                        <ol>
                            {artikel.map((a, i) => (
                                <li key={a.artikel_id}>
                                    <Link href={route('artikel.show', a.artikel_id)}>
                                        <span className="no">{String(i + 1).padStart(2, '0')}</span>
                                        <span>
                                            <b>{a.judul_artikel}</b>
                                            <small>
                                                {a.kategori?.nama_kategori ? `${a.kategori.nama_kategori} · ` : ''}
                                                {tanggal(a.tanggal_publikasi)}
                                            </small>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    )}
                </aside>
            </section>

            <ul className="pd-land-angka" aria-label="Pendigi dalam angka">
                <li>
                    <AngkaNaik nilai={statistik.artikel} />
                    <span>artikel terbit</span>
                </li>
                <li>
                    <AngkaNaik nilai={statistik.cerita} />
                    <span>cerita bersambung</span>
                </li>
                <li>
                    <AngkaNaik nilai={statistik.penulis} />
                    <span>penulis</span>
                </li>
            </ul>

            <div className="pd-sec">
                <h2>Yang bisa kamu lakukan</h2>
            </div>
            <div className="pd-land-fitur">
                {FITUR.map((f) => (
                    <div key={f.judul} style={{ '--c': f.warna } as CSSProperties}>
                        <h3>{f.judul}</h3>
                        <p>{f.isi}</p>
                    </div>
                ))}
            </div>

            {artikel.length > 0 && (
                <>
                    <div className="pd-sec">
                        <h2>Artikel terbaru</h2>
                        <Link href={route('home')}>Lihat semua artikel</Link>
                    </div>
                    <div className="pd-grid">
                        {artikel.map((item) => (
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
                                        <span>{tanggal(item.tanggal_publikasi)}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </>
            )}

            {cerita.length > 0 && (
                <>
                    <div className="pd-sec">
                        <h2>Cerita terbaru</h2>
                        <Link href={route('cerita.index')}>Lihat semua cerita</Link>
                    </div>
                    <div className="pd-grid empat" style={warnaCerita}>
                        {cerita.map((item) => (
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
                                    <div className="tagbaris">{item.status_progres === 'tamat' && <span className="pd-tag ok">Tamat</span>}</div>
                                    <div className="info">
                                        <span>{item.jumlah_bab} bab</span>
                                        <span>{item.views.toLocaleString('id-ID')} views</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </>
            )}

            <div className="pd-sec">
                <h2>Dari draf sampai terbit</h2>
            </div>
            <ol className="pd-land-langkah">
                {LANGKAH.map((l, i) => (
                    <li key={l.judul}>
                        <span className="no">{String(i + 1).padStart(2, '0')}</span>
                        <h3>{l.judul}</h3>
                        <p>{l.isi}</p>
                    </li>
                ))}
            </ol>

            <section className="pd-land-cta">
                <div>
                    <h2>Mulai dari satu bacaan.</h2>
                    <p>Jelajahi tulisan yang sudah terbit, atau buat akun untuk menyimpan, menilai, dan berkomentar.</p>
                </div>
                <div className="pd-land-aksi">
                    <Link href={route('home')} className="pd-btn solid">
                        Mulai membaca
                    </Link>
                    <Link href={route('register')} className="pd-btn">
                        Buat akun
                    </Link>
                </div>
            </section>
        </PendigiLayout>
    );
}
