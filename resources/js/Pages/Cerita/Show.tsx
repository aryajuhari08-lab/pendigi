import Avatar from '@/Components/Avatar';
import { IkonDaftar, IkonMata } from '@/Components/Ikon';
import Interaksi from '@/Components/Interaksi';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

const RATING_LABEL: Record<string, string> = {
    semua_umur: 'Semua umur',
    remaja: 'Remaja',
    dewasa: 'Dewasa',
};

interface CeritaData {
    cerita_id: number;
    judul_cerita: string;
    sinopsis: string;
    genre: string;
    tag: string | null;
    sampul: string | null;
    rating_usia: 'semua_umur' | 'remaja' | 'dewasa';
    status_progres: 'berlangsung' | 'tamat';
    views: number;
    updated_at: string;
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
}

interface BabItem {
    bab_id: number;
    nomor_bab: number;
    judul_bab: string;
    views: number;
    created_at: string;
}

interface PageProps {
    cerita: CeritaData;
    bab: BabItem[];
    ratingAvg: number;
    ratingCount: number;
    ratingSaya: number | null;
    likesCount: number;
    sudahLike: boolean;
    sudahBookmark: boolean;
    babTerakhir: { bab_id: number; nomor_bab: number } | null;
}

function formatTanggal(tanggal: string) {
    return new Date(tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Show({ cerita, bab, ratingAvg, ratingCount, ratingSaya, likesCount, sudahLike, sudahBookmark, babTerakhir }: PageProps) {
    const isLoggedIn = !!usePage().props.auth.user;
    const [tab, setTab] = useState<'ringkasan' | 'bab'>('ringkasan');
    const tags = cerita.tag ? cerita.tag.split(',').map((t) => t.trim()).filter(Boolean) : [];

    return (
        <PendigiLayout>
            <Head title={cerita.judul_cerita} />

            <Link href={route('cerita.index')} className="pd-kembali">
                Kembali ke fiksi
            </Link>

            <div className="pd-cerita-kepala">
                <div className="sampul">
                    {cerita.sampul ? <img src={`/storage/${cerita.sampul}`} alt={cerita.judul_cerita} /> : <span>Tanpa sampul</span>}
                </div>

                <div className="info">
                    <h1>{cerita.judul_cerita}</h1>
                    <div className="penulis">
                        <Avatar nama={cerita.penulis?.nama_lengkap ?? '?'} foto={cerita.penulis?.foto_profil} size={26} />
                        {cerita.penulis?.nama_lengkap}
                    </div>

                    <div className="pd-statistik">
                        <span>
                            <IkonMata />
                            {cerita.views.toLocaleString('id-ID')} views
                        </span>
                        <span>
                            <IkonDaftar />
                            {bab.length} bab
                        </span>
                    </div>

                    {bab.length > 0 && (
                        <div className="mulai">
                            <Link
                                href={route('cerita.baca', [cerita.cerita_id, babTerakhir?.bab_id ?? bab[0].bab_id])}
                                className="pd-btn solid"
                                style={{ padding: '9px 22px' }}
                            >
                                {babTerakhir ? `Lanjut membaca · Bab ${babTerakhir.nomor_bab}` : 'Mulai membaca'}
                            </Link>
                            {babTerakhir && (
                                <Link href={route('cerita.baca', [cerita.cerita_id, bab[0].bab_id])} className="pd-tautan">
                                    Dari awal
                                </Link>
                            )}
                        </div>
                    )}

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
            </div>

            <div className="pd-tabs" role="tablist" aria-label="Isi halaman cerita">
                <button type="button" role="tab" aria-selected={tab === 'ringkasan'} className={tab === 'ringkasan' ? 'on' : ''} onClick={() => setTab('ringkasan')}>
                    Ringkasan
                </button>
                <button type="button" role="tab" aria-selected={tab === 'bab'} className={tab === 'bab' ? 'on' : ''} onClick={() => setTab('bab')}>
                    Bab ({bab.length})
                </button>
            </div>

            {tab === 'ringkasan' ? (
                <div className="pd-panel" style={{ marginTop: 18 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                        <span className="pd-tag biru">{cerita.genre}</span>
                        <span className="pd-tag no">{RATING_LABEL[cerita.rating_usia]}</span>
                        <span className={`pd-tag ${cerita.status_progres === 'tamat' ? 'ok' : 'tunggu'}`}>
                            {cerita.status_progres === 'berlangsung' ? 'Sedang berlangsung' : 'Tamat'}
                        </span>
                        <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>Diperbarui {formatTanggal(cerita.updated_at)}</span>
                    </div>

                    {tags.length > 0 && (
                        <div className="pd-tag-baris">
                            {tags.map((t) => (
                                <span key={t} className="pd-tag">
                                    {t}
                                </span>
                            ))}
                        </div>
                    )}

                    <p className="pd-sinopsis">{cerita.sinopsis}</p>
                </div>
            ) : (
                <div className="pd-panel rapat" style={{ marginTop: 18 }}>
                    {bab.length === 0 ? (
                        <div className="pd-kosong-box">Belum ada bab yang tayang.</div>
                    ) : (
                        <div className="pd-tabel-bungkus">
                            <table className="pd-tabel">
                                <thead>
                                    <tr>
                                        <th>Bab</th>
                                        <th>Judul</th>
                                        <th>Tanggal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bab.map((item) => (
                                        <tr key={item.bab_id}>
                                            <td className="redup">{item.nomor_bab}</td>
                                            <td>
                                                <Link href={route('cerita.baca', [cerita.cerita_id, item.bab_id])} className="judul-tabel pd-link" style={{ textDecoration: 'none' }}>
                                                    {item.judul_bab}
                                                </Link>
                                            </td>
                                            <td className="redup" style={{ whiteSpace: 'nowrap' }}>
                                                {formatTanggal(item.created_at)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </PendigiLayout>
    );
}
