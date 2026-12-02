import Avatar from '@/Components/Avatar';
import { AksiModerasi, Bar, HalamanAdmin, KotakKosong } from '@/Components/AdminUI';
import DetailModerasi, { formatTanggal, Info } from '@/Components/DetailModerasi';
import { Head, Link, router } from '@inertiajs/react';
import { CSSProperties, useState } from 'react';

interface KomentarItem {
    komentar_id: number;
    parent_id: number | null;
    komentar: string;
    create_at: string;
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
    artikel?: { artikel_id: number; judul_artikel: string } | null;
    bab?: { bab_id: number; cerita_id: number; nomor_bab: number; judul_bab: string; cerita?: { judul_cerita: string } } | null;
    induk?: { komentar: string; penulis?: { nama_lengkap: string } } | null;
}

const warnaKomentar = { '--c': 'var(--ochre)' } as CSSProperties;

const labelTarget = (item: KomentarItem) =>
    item.bab ? `${item.bab.cerita?.judul_cerita ?? '-'} · Bab ${item.bab.nomor_bab}` : (item.artikel?.judul_artikel ?? '-');

export default function Komentar({ komentar }: { komentar: KomentarItem[] }) {
    const [detail, setDetail] = useState<KomentarItem | null>(null);

    const handleApprove = (id: number) => {
        router.put(route('admin.moderasi.komentar.approve', id), {}, { onSuccess: () => setDetail(null) });
    };

    const handleReject = (id: number) => {
        if (confirm('Tolak dan sembunyikan komentar ini?')) {
            router.put(route('admin.moderasi.komentar.reject', id), {}, { onSuccess: () => setDetail(null) });
        }
    };

    return (
        <HalamanAdmin judul="Moderasi Komentar" sub="Komentar baru tampil di publik setelah disetujui.">
            <Head title="Moderasi Komentar" />

            <Bar
                kiri={`${komentar.length} komentar menunggu persetujuan`}
                kanan={<Link href={route('admin.moderasi.komentar.riwayat')}>Lihat riwayat</Link>}
            />

            {komentar.length === 0 && <KotakKosong teks="Tidak ada komentar yang menunggu moderasi saat ini." />}

            <div className="pd-antrean">
                {komentar.map((item) => (
                    <article key={item.komentar_id} className="pd-item" style={warnaKomentar}>
                        <div className="atas">
                            <div>
                                <p className="meta" style={{ marginTop: 0 }}>
                                    <Avatar nama={item.penulis?.nama_lengkap ?? '?'} foto={item.penulis?.foto_profil} size={22} className="mr-2 align-middle" />
                                    <b>{item.penulis?.nama_lengkap ?? '-'}</b> {item.bab ? 'pada bab' : 'pada artikel'} <b>{labelTarget(item)}</b>
                                    {item.parent_id && <span className="pd-tag" style={{ marginLeft: 8 }}>Balasan</span>}
                                </p>
                                <button type="button" className="judul" style={{ marginTop: 8, fontSize: 15, fontWeight: 600 }} onClick={() => setDetail(item)}>
                                    <span className="ringkas" style={{ margin: 0, color: 'inherit' }}>{item.komentar}</span>
                                </button>
                            </div>
                            <AksiModerasi
                                onDetail={() => setDetail(item)}
                                onApprove={() => handleApprove(item.komentar_id)}
                                onReject={() => handleReject(item.komentar_id)}
                            />
                        </div>
                    </article>
                ))}
            </div>

            {detail && (
                <DetailModerasi
                    show
                    onClose={() => setDetail(null)}
                    jenis="komentar"
                    judul={`Komentar dari ${detail.penulis?.nama_lengkap ?? '-'}`}
                    onApprove={() => handleApprove(detail.komentar_id)}
                    onReject={() => handleReject(detail.komentar_id)}
                >
                    <div className="flex flex-col gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Info label="Pengirim">
                                <span className="flex items-center gap-2">
                                    <Avatar nama={detail.penulis?.nama_lengkap ?? '?'} foto={detail.penulis?.foto_profil} size={22} />
                                    {detail.penulis?.nama_lengkap ?? '-'}
                                </span>
                            </Info>
                            <Info label="Dikirim">{formatTanggal(detail.create_at)}</Info>
                            <Info label={detail.bab ? 'Pada bab' : 'Pada artikel'}>{labelTarget(detail)}</Info>
                            <Info label="Halaman">
                                <a
                                    href={
                                        detail.bab
                                            ? route('cerita.baca', [detail.bab.cerita_id, detail.bab.bab_id])
                                            : detail.artikel
                                              ? route('artikel.show', detail.artikel.artikel_id)
                                              : '#'
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="pd-link"
                                >
                                    Buka di tab baru ↗
                                </a>
                            </Info>
                        </div>

                        {detail.induk && (
                            <div className="pd-kutip">
                                <div className="l">Membalas komentar {detail.induk.penulis?.nama_lengkap ?? '-'}</div>
                                <p>{detail.induk.komentar}</p>
                            </div>
                        )}

                        <div className="pd-pisah">
                            <Info label="Isi komentar lengkap">
                                <p style={{ whiteSpace: 'pre-wrap', margin: 0, fontSize: 15 }}>{detail.komentar}</p>
                            </Info>
                        </div>
                    </div>
                </DetailModerasi>
            )}
        </HalamanAdmin>
    );
}
