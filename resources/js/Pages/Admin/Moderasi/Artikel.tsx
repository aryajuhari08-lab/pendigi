import Avatar from '@/Components/Avatar';
import { AksiModerasi, Bar, HalamanAdmin, KotakKosong } from '@/Components/AdminUI';
import DetailModerasi, { CatatanSebelumnya, formatTanggal, Info, stripHtml } from '@/Components/DetailModerasi';
import { embedVideo } from '@/utils/embedVideo';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface ArtikelItem {
    artikel_id: number;
    judul_artikel: string;
    isi_artikel: string;
    gambar: string | null;
    sumber: string | null;
    genre: string | null;
    catatan_admin: string | null;
    created_at?: string | null;
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
    kategori?: { nama_kategori: string };
}

export default function Artikel({ artikel }: { artikel: ArtikelItem[] }) {
    const [detail, setDetail] = useState<ArtikelItem | null>(null);

    const approve = (item: ArtikelItem) => {
        if (confirm(`Publish artikel "${item.judul_artikel}"?`)) {
            router.put(route('admin.moderasi.artikel.approve', item.artikel_id), {}, { onSuccess: () => setDetail(null) });
        }
    };

    const reject = (item: ArtikelItem) => {
        const catatan = prompt(`Alasan menolak artikel "${item.judul_artikel}" (opsional):`);
        if (catatan !== null) {
            router.put(route('admin.moderasi.artikel.reject', item.artikel_id), { catatan_admin: catatan }, { onSuccess: () => setDetail(null) });
        }
    };

    return (
        <HalamanAdmin judul="Moderasi Artikel" sub="Tinjau artikel yang dikirim publisher sebelum tayang.">
            <Head title="Moderasi Artikel" />

            <Bar kiri={`${artikel.length} artikel menunggu persetujuan`} />

            {artikel.length === 0 && <KotakKosong teks="Tidak ada artikel yang menunggu moderasi saat ini." />}

            <div className="pd-antrean">
                {artikel.map((item) => (
                    <article key={item.artikel_id} className="pd-item">
                        <div className="atas">
                            <div>
                                <button type="button" className="judul" onClick={() => setDetail(item)}>
                                    {item.judul_artikel}
                                </button>
                                <p className="meta">
                                    Oleh <b>{item.penulis?.nama_lengkap ?? '-'}</b> · {item.kategori?.nama_kategori ?? '-'}
                                </p>
                            </div>
                            <AksiModerasi onDetail={() => setDetail(item)} onApprove={() => approve(item)} onReject={() => reject(item)} />
                        </div>
                        <p className="ringkas">{stripHtml(item.isi_artikel)}</p>
                    </article>
                ))}
            </div>

            {detail && (
                <DetailModerasi
                    show
                    onClose={() => setDetail(null)}
                    jenis="artikel"
                    judul={detail.judul_artikel}
                    onApprove={() => approve(detail)}
                    onReject={() => reject(detail)}
                >
                    <div className="flex flex-col gap-4">
                        <CatatanSebelumnya catatan={detail.catatan_admin} />
                        {detail.gambar && <img src={`/storage/${detail.gambar}`} alt={detail.judul_artikel} className="max-h-60 w-full object-cover" />}
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <Info label="Penulis">
                                <span className="flex items-center gap-2">
                                    <Avatar nama={detail.penulis?.nama_lengkap ?? '?'} foto={detail.penulis?.foto_profil} size={22} />
                                    {detail.penulis?.nama_lengkap ?? '-'}
                                </span>
                            </Info>
                            <Info label="Kategori">{detail.kategori?.nama_kategori ?? '-'}</Info>
                            <Info label="Genre">{detail.genre || '-'}</Info>
                            <Info label="Sumber">{detail.sumber || '-'}</Info>
                            <Info label="Dikirim">{formatTanggal(detail.created_at)}</Info>
                        </div>
                        <div className="prose-pendigi pd-pisah" dangerouslySetInnerHTML={{ __html: embedVideo(detail.isi_artikel) }} />
                    </div>
                </DetailModerasi>
            )}
        </HalamanAdmin>
    );
}
