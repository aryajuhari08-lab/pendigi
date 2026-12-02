import Avatar from '@/Components/Avatar';
import Interaksi from '@/Components/Interaksi';
import KomentarSection, { KomentarItem } from '@/Components/KomentarSection';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { embedVideo } from '@/utils/embedVideo';
import { Head, Link, usePage } from '@inertiajs/react';

interface ArtikelData {
    artikel_id: number;
    user_id: number;
    judul_artikel: string;
    isi_artikel: string;
    gambar: string | null;
    tanggal_publikasi: string;
    views: number;
    sumber: string;
    genre: string | null;
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
    kategori?: { nama_kategori: string };
}

interface ArtikelTerkaitItem {
    artikel_id: number;
    judul_artikel: string;
    gambar: string | null;
}

interface PageProps {
    artikel: ArtikelData;
    komentar: KomentarItem[];
    likesCount: number;
    ratingAvg: number;
    ratingCount: number;
    sudahLike: boolean;
    sudahBookmark: boolean;
    ratingSaya: number | null;
    isPenulis: boolean;
    artikelTerkait: ArtikelTerkaitItem[];
}

export default function Show({ artikel, komentar, likesCount, ratingAvg, ratingCount, sudahLike, sudahBookmark, ratingSaya, artikelTerkait }: PageProps) {
    const isLoggedIn = !!usePage().props.auth.user;

    return (
        <PendigiLayout>
            <Head title={artikel.judul_artikel} />

            <Link href={route('home')} className="pd-kembali">
                Kembali ke artikel
            </Link>

            <div className="pd-cols">
                <section style={{ minWidth: 0 }}>
                    <article className="pd-artikel">
                        {artikel.gambar && <img src={`/storage/${artikel.gambar}`} alt={artikel.judul_artikel} className="gambar" />}

                        <div className="badan">
                            <div className="meta-atas">
                                {artikel.kategori?.nama_kategori && <span className="pd-tag no">{artikel.kategori.nama_kategori}</span>}
                                {artikel.genre && <span className="pd-tag">{artikel.genre}</span>}
                                <span>{new Date(artikel.tanggal_publikasi).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                <span>· {artikel.views.toLocaleString('id-ID')} views</span>
                            </div>

                            <h1>{artikel.judul_artikel}</h1>

                            <div className="oleh">
                                <Avatar nama={artikel.penulis?.nama_lengkap ?? '?'} foto={artikel.penulis?.foto_profil} size={26} />
                                <span>
                                    Oleh <b>{artikel.penulis?.nama_lengkap}</b>
                                </span>
                                <span>· Sumber: {artikel.sumber}</span>
                            </div>

                            <div
                                className="teks prose max-w-none pd-teks prose-headings:text-[#1d1a1c] prose-strong:text-[#1d1a1c]"
                                dangerouslySetInnerHTML={{ __html: embedVideo(artikel.isi_artikel) }}
                            />

                            <div style={{ marginTop: 28, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
                                <Interaksi
                                    jenis="artikel"
                                    id={artikel.artikel_id}
                                    likesCount={likesCount}
                                    sudahLike={sudahLike}
                                    sudahBookmark={sudahBookmark}
                                    ratingAvg={ratingAvg}
                                    ratingCount={ratingCount}
                                    ratingSaya={ratingSaya}
                                    isLoggedIn={isLoggedIn}
                                />
                            </div>
                        </div>
                    </article>

                    <div style={{ marginTop: 24 }}>
                        <KomentarSection
                            komentar={komentar}
                            storeUrl={route('artikel.komentar', artikel.artikel_id)}
                            isLoggedIn={isLoggedIn}
                            bolehBalas={isLoggedIn}
                            penulisId={artikel.user_id}
                            placeholder="Tulis komentar..."
                        />
                    </div>
                </section>

                <aside>
                    <div className="pd-iklan" style={{ marginBottom: 24 }}>
                        Iklan 300 x 250
                    </div>

                    {artikelTerkait.length > 0 && (
                        <div className="pd-grp pd-terkait">
                            <h3>Artikel serupa</h3>
                            {artikelTerkait.map((item) => (
                                <Link key={item.artikel_id} href={route('artikel.show', item.artikel_id)}>
                                    <div className="thumb">{item.gambar && <img src={`/storage/${item.gambar}`} alt="" />}</div>
                                    <span className="jdl">{item.judul_artikel}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </aside>
            </div>
        </PendigiLayout>
    );
}
