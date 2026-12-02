import Avatar from '@/Components/Avatar';
import { IkonMata } from '@/Components/Ikon';
import Interaksi from '@/Components/Interaksi';
import IsiBabBerhalaman from '@/Components/IsiBabBerhalaman';
import KomentarSection, { KomentarItem } from '@/Components/KomentarSection';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Head, Link, usePage } from '@inertiajs/react';

interface CeritaRingkas {
    cerita_id: number;
    judul_cerita: string;
    sampul: string | null;
}

interface BabData {
    bab_id: number;
    nomor_bab: number;
    judul_bab: string;
    isi_bab: string;
    views: number;
}

interface BabTautan {
    bab_id: number;
    nomor_bab: number;
}

interface PageProps {
    cerita: CeritaRingkas;
    penulis: { nama_lengkap: string; foto_profil?: string | null };
    bab: BabData;
    babSebelum: BabTautan | null;
    babSesudah: BabTautan | null;
    komentar: KomentarItem[];
    likesCount: number;
    sudahLike: boolean;
    sudahBookmark: boolean;
    ratingAvg: number;
    ratingCount: number;
    ratingSaya: number | null;
    isPenulis: boolean;
}

export default function Baca({
    cerita,
    penulis,
    bab,
    babSebelum,
    babSesudah,
    komentar,
    likesCount,
    sudahLike,
    sudahBookmark,
    ratingAvg,
    ratingCount,
    ratingSaya,
    isPenulis,
}: PageProps) {
    const isLoggedIn = !!usePage().props.auth.user;

    return (
        <PendigiLayout>
            <Head title={`${cerita.judul_cerita} - Bab ${bab.nomor_bab}`} />

            <div className="pd-baca">
                <Link href={route('cerita.show', cerita.cerita_id)} className="pd-kembali">
                    Kembali ke {cerita.judul_cerita}
                </Link>

                <IsiBabBerhalaman
                    key={bab.bab_id}
                    html={bab.isi_bab}
                    kepala={
                        <>
                            <p className="kicker">Bab {bab.nomor_bab}</p>
                            <h1>{bab.judul_bab}</h1>
                            <div className="oleh">
                                <span>
                                    <Avatar nama={penulis.nama_lengkap} foto={penulis.foto_profil} size={22} />
                                    Oleh {penulis.nama_lengkap}
                                </span>
                                <span>
                                    <IkonMata />
                                    {bab.views.toLocaleString('id-ID')} views
                                </span>
                            </div>
                        </>
                    }
                >
                    <div className="pd-panel sempit" style={{ marginTop: 16 }}>
                        <Interaksi
                            jenis="cerita"
                            id={cerita.cerita_id}
                            likesCount={likesCount}
                            sudahLike={sudahLike}
                            sudahBookmark={sudahBookmark}
                            ratingAvg={ratingAvg}
                            ratingCount={ratingCount}
                            ratingSaya={ratingSaya}
                            isLoggedIn={isLoggedIn}
                        />
                    </div>

                    {/* Navigasi antar bab */}
                    <div className="pd-nav-bab">
                        {babSebelum ? (
                            <Link href={route('cerita.baca', [cerita.cerita_id, babSebelum.bab_id])} className="pd-btn">
                                Kembali Ke Bab {babSebelum.nomor_bab}
                            </Link>
                        ) : (
                            <span />
                        )}

                        <Link href={route('cerita.show', cerita.cerita_id)} className="pd-btn">
                            Daftar bab
                        </Link>

                        {babSesudah ? (
                            <Link href={route('cerita.baca', [cerita.cerita_id, babSesudah.bab_id])} className="pd-btn solid">
                                Bab {babSesudah.nomor_bab} →
                            </Link>
                        ) : (
                            <span />
                        )}
                    </div>

                    <div style={{ marginTop: 24, paddingBottom: 40 }}>
                        <KomentarSection
                            komentar={komentar}
                            storeUrl={route('bab.komentar', bab.bab_id)}
                            isLoggedIn={isLoggedIn}
                            bolehBalas={isPenulis}
                            placeholder="Tulis komentarmu tentang bab ini..."
                        />
                    </div>
                </IsiBabBerhalaman>
            </div>
        </PendigiLayout>
    );
}
