import Avatar from '@/Components/Avatar';
import { AksiModerasi, Bar, HalamanAdmin, KotakKosong } from '@/Components/AdminUI';
import DetailModerasi, { CatatanSebelumnya, formatTanggal, Info, stripHtml } from '@/Components/DetailModerasi';
import { embedVideo } from '@/utils/embedVideo';
import { Head, router } from '@inertiajs/react';
import { CSSProperties, useState } from 'react';

interface BabItem {
    bab_id: number;
    nomor_bab: number;
    judul_bab: string;
    isi_bab: string;
    catatan_admin: string | null;
    created_at?: string | null;
    updated_at?: string | null;
    cerita?: { judul_cerita: string; cerita_id: number; penulis?: { nama_lengkap: string; foto_profil?: string | null } };
}

const warnaCerita = { '--c': 'var(--navy)' } as CSSProperties;

export default function Bab({ bab }: { bab: BabItem[] }) {
    const [detail, setDetail] = useState<BabItem | null>(null);

    const approve = (item: BabItem) => {
        if (confirm(`Publish bab "${item.judul_bab}"?`)) {
            router.put(route('admin.moderasi.bab.approve', item.bab_id), {}, { onSuccess: () => setDetail(null) });
        }
    };

    const reject = (item: BabItem) => {
        const catatan = prompt(`Alasan menolak bab "${item.judul_bab}" (opsional):`);
        if (catatan !== null) {
            router.put(route('admin.moderasi.bab.reject', item.bab_id), { catatan_admin: catatan }, { onSuccess: () => setDetail(null) });
        }
    };

    return (
        <HalamanAdmin judul="Moderasi Bab" sub="Tinjau bab cerita yang dikirim publisher sebelum tayang.">
            <Head title="Moderasi Bab" />

            <Bar kiri={`${bab.length} bab menunggu persetujuan`} />

            {bab.length === 0 && <KotakKosong teks="Tidak ada bab yang menunggu moderasi saat ini." />}

            <div className="pd-antrean">
                {bab.map((item) => (
                    <article key={item.bab_id} className="pd-item" style={warnaCerita}>
                        <div className="atas">
                            <div>
                                <p className="kicker">
                                    {item.cerita?.judul_cerita ?? '-'} · Bab {item.nomor_bab}
                                </p>
                                <button type="button" className="judul" onClick={() => setDetail(item)}>
                                    {item.judul_bab}
                                </button>
                            </div>
                            <AksiModerasi onDetail={() => setDetail(item)} onApprove={() => approve(item)} onReject={() => reject(item)} />
                        </div>
                        <p className="ringkas">{stripHtml(item.isi_bab)}</p>
                    </article>
                ))}
            </div>

            {detail && (
                <DetailModerasi
                    show
                    onClose={() => setDetail(null)}
                    jenis="bab"
                    judul={detail.judul_bab}
                    onApprove={() => approve(detail)}
                    onReject={() => reject(detail)}
                >
                    <div className="flex flex-col gap-4">
                        <CatatanSebelumnya catatan={detail.catatan_admin} />
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <Info label="Cerita">{detail.cerita?.judul_cerita ?? '-'}</Info>
                            <Info label="Bab ke">{detail.nomor_bab}</Info>
                            <Info label="Penulis">
                                <span className="flex items-center gap-2">
                                    <Avatar nama={detail.cerita?.penulis?.nama_lengkap ?? '?'} foto={detail.cerita?.penulis?.foto_profil} size={22} />
                                    {detail.cerita?.penulis?.nama_lengkap ?? '-'}
                                </span>
                            </Info>
                            <Info label="Terakhir diubah">{formatTanggal(detail.updated_at ?? detail.created_at)}</Info>
                            <Info label="Panjang isi">{stripHtml(detail.isi_bab).split(' ').filter(Boolean).length} kata</Info>
                        </div>
                        <div className="prose-pendigi pd-pisah" dangerouslySetInnerHTML={{ __html: embedVideo(detail.isi_bab) }} />
                    </div>
                </DetailModerasi>
            )}
        </HalamanAdmin>
    );
}
