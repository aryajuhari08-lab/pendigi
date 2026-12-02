import Avatar from '@/Components/Avatar';
import { Bar, HalamanAdmin, KotakKosong } from '@/Components/AdminUI';
import { Head, Link } from '@inertiajs/react';
import { CSSProperties } from 'react';

interface RiwayatItem {
    komentar_id: number;
    parent_id: number | null;
    komentar: string;
    status: 'approved' | 'rejected';
    create_at: string;
    direview_pada: string | null;
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
    artikel?: { judul_artikel: string } | null;
    bab?: { nomor_bab: number; cerita?: { judul_cerita: string } } | null;
    peninjau?: { nama_lengkap: string } | null;
}

interface Paginasi<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

const FILTER: { nilai: string | null; label: string }[] = [
    { nilai: null, label: 'Semua' },
    { nilai: 'approved', label: 'Disetujui' },
    { nilai: 'rejected', label: 'Ditolak' },
];

function formatWaktu(waktu: string) {
    return new Date(waktu).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function RiwayatKomentar({ riwayat, filters }: { riwayat: Paginasi<RiwayatItem>; filters: { status: string | null } }) {
    return (
        <HalamanAdmin judul="Riwayat Komentar" sub="Keputusan moderasi komentar yang sudah diambil.">
            <Head title="Riwayat Komentar" />

            <Bar kiri={`${riwayat.total} keputusan moderasi`} kanan={<Link href={route('admin.moderasi.komentar')}>Kembali ke antrean</Link>} />

            <div className="pd-filter">
                {FILTER.map((f) => {
                    const aktif = (filters.status ?? null) === f.nilai;
                    return (
                        <Link
                            key={f.label}
                            href={route('admin.moderasi.komentar.riwayat', f.nilai ? { status: f.nilai } : {})}
                            className={`pd-btn${aktif ? ' solid' : ''}`}
                            aria-current={aktif ? 'true' : undefined}
                        >
                            {f.label}
                        </Link>
                    );
                })}
            </div>

            {riwayat.data.length === 0 && <KotakKosong teks="Belum ada komentar yang diputuskan." />}

            <div className="pd-antrean">
                {riwayat.data.map((item) => {
                    const disetujui = item.status === 'approved';
                    const target = item.bab ? `${item.bab.cerita?.judul_cerita ?? '-'} · Bab ${item.bab.nomor_bab}` : (item.artikel?.judul_artikel ?? '-');
                    const warna = { '--c': disetujui ? 'var(--teal)' : 'var(--accent)' } as CSSProperties;

                    return (
                        <article key={item.komentar_id} className="pd-item" style={warna}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                <span className={`pd-tag ${disetujui ? 'ok' : 'no'}`}>{disetujui ? 'Disetujui' : 'Ditolak'}</span>
                                {item.parent_id && <span className="pd-tag">Balasan</span>}
                                <span className="pd-tag">{item.bab ? 'Fiksi' : 'Artikel'}</span>
                            </div>

                            <p className="meta" style={{ marginTop: 10 }}>
                                <Avatar nama={item.penulis?.nama_lengkap ?? '?'} foto={item.penulis?.foto_profil} size={22} className="mr-2 align-middle" />
                                <b>{item.penulis?.nama_lengkap ?? '-'}</b> pada <b>{target}</b>
                            </p>
                            <p className="ringkas" style={{ WebkitLineClamp: 'unset', color: 'var(--ink)' }}>
                                {item.komentar}
                            </p>

                            <div className="kaki">
                                <span>Dikirim {formatWaktu(item.create_at)}</span>
                                {item.direview_pada ? (
                                    <span style={{ color: disetujui ? 'var(--teal)' : 'var(--accent)', fontWeight: 600 }}>
                                        {disetujui ? 'Disetujui' : 'Ditolak'} oleh {item.peninjau?.nama_lengkap ?? 'admin (akun dihapus)'} · {formatWaktu(item.direview_pada)}
                                    </span>
                                ) : (
                                    <span>Peninjau tidak tercatat</span>
                                )}
                            </div>
                        </article>
                    );
                })}
            </div>

            {riwayat.last_page > 1 && (
                <div className="pd-halaman">
                    {riwayat.prev_page_url ? (
                        <Link href={riwayat.prev_page_url} className="pd-btn">
                            Kembali Ke Sebelumnya
                        </Link>
                    ) : (
                        <span />
                    )}
                    <span>
                        Halaman {riwayat.current_page} dari {riwayat.last_page}
                    </span>
                    {riwayat.next_page_url ? (
                        <Link href={riwayat.next_page_url} className="pd-btn">
                            Berikutnya
                        </Link>
                    ) : (
                        <span />
                    )}
                </div>
            )}
        </HalamanAdmin>
    );
}
