import Avatar from '@/Components/Avatar';
import { AksiModerasi, Bar, HalamanAdmin, KotakKosong } from '@/Components/AdminUI';
import DetailModerasi, { CatatanSebelumnya, formatTanggal, Info } from '@/Components/DetailModerasi';
import { Head, router } from '@inertiajs/react';
import { CSSProperties, useState } from 'react';

interface CeritaItem {
    cerita_id: number;
    judul_cerita: string;
    sinopsis: string;
    genre: string;
    tag: string | null;
    rating_usia: 'semua_umur' | 'remaja' | 'dewasa';
    status_progres: string | null;
    sampul: string | null;
    catatan_admin: string | null;
    jumlah_bab?: number;
    created_at?: string | null;
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
}

const RATING_LABEL: Record<string, string> = {
    semua_umur: 'Semua umur',
    remaja: 'Remaja',
    dewasa: 'Dewasa',
};

const warnaCerita = { '--c': 'var(--navy)' } as CSSProperties;

function Sampul({ item, besar = false }: { item: CeritaItem; besar?: boolean }) {
    return (
        <div className={`pd-sampul${besar ? ' besar' : ''}`}>
            {item.sampul ? <img src={`/storage/${item.sampul}`} alt={item.judul_cerita} /> : <span>Tanpa sampul</span>}
        </div>
    );
}

export default function Cerita({ cerita }: { cerita: CeritaItem[] }) {
    const [detail, setDetail] = useState<CeritaItem | null>(null);

    const approve = (item: CeritaItem) => {
        if (confirm(`Publish cerita "${item.judul_cerita}"?`)) {
            router.put(route('admin.moderasi.cerita.approve', item.cerita_id), {}, { onSuccess: () => setDetail(null) });
        }
    };

    const reject = (item: CeritaItem) => {
        const catatan = prompt(`Alasan menolak cerita "${item.judul_cerita}" (opsional):`);
        if (catatan !== null) {
            router.put(route('admin.moderasi.cerita.reject', item.cerita_id), { catatan_admin: catatan }, { onSuccess: () => setDetail(null) });
        }
    };

    return (
        <HalamanAdmin judul="Moderasi Cerita" sub="Tinjau cerita baru yang dikirim publisher sebelum tayang.">
            <Head title="Moderasi Cerita" />

            <Bar kiri={`${cerita.length} cerita menunggu persetujuan`} />

            {cerita.length === 0 && <KotakKosong teks="Tidak ada cerita yang menunggu moderasi saat ini." />}

            <div className="pd-antrean">
                {cerita.map((item) => (
                    <article key={item.cerita_id} className="pd-item bersampul" style={warnaCerita}>
                        <Sampul item={item} />
                        <div className="isi">
                            <div className="atas">
                                <div>
                                    <button type="button" className="judul" onClick={() => setDetail(item)}>
                                        {item.judul_cerita}
                                    </button>
                                    <p className="meta">
                                        Oleh <b>{item.penulis?.nama_lengkap ?? '-'}</b> · {item.genre} · {RATING_LABEL[item.rating_usia] ?? item.rating_usia}
                                    </p>
                                </div>
                                <AksiModerasi onDetail={() => setDetail(item)} onApprove={() => approve(item)} onReject={() => reject(item)} />
                            </div>
                            <p className="ringkas">{item.sinopsis}</p>
                        </div>
                    </article>
                ))}
            </div>

            {detail && (
                <DetailModerasi
                    show
                    onClose={() => setDetail(null)}
                    jenis="cerita"
                    judul={detail.judul_cerita}
                    onApprove={() => approve(detail)}
                    onReject={() => reject(detail)}
                >
                    <div className="flex flex-col gap-4">
                        <CatatanSebelumnya catatan={detail.catatan_admin} />
                        <div className="flex gap-4">
                            <Sampul item={detail} besar />
                            <div className="grid flex-1 grid-cols-2 content-start gap-4">
                                <Info label="Penulis">
                                    <span className="flex items-center gap-2">
                                        <Avatar nama={detail.penulis?.nama_lengkap ?? '?'} foto={detail.penulis?.foto_profil} size={22} />
                                        {detail.penulis?.nama_lengkap ?? '-'}
                                    </span>
                                </Info>
                                <Info label="Genre">{detail.genre}</Info>
                                <Info label="Rating usia">{RATING_LABEL[detail.rating_usia] ?? detail.rating_usia}</Info>
                                <Info label="Progres">{detail.status_progres ?? '-'}</Info>
                                <Info label="Jumlah bab">{detail.jumlah_bab ?? 0}</Info>
                                <Info label="Dikirim">{formatTanggal(detail.created_at)}</Info>
                            </div>
                        </div>
                        {detail.tag && <Info label="Tag">{detail.tag}</Info>}
                        <div className="pd-pisah">
                            <Info label="Sinopsis lengkap">
                                <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{detail.sinopsis}</p>
                            </Info>
                        </div>
                    </div>
                </DetailModerasi>
            )}
        </HalamanAdmin>
    );
}
