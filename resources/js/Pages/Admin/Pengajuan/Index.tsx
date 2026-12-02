import { AksiPengajuan, Bar, HalamanAdmin, KotakKosong } from '@/Components/AdminUI';
import { Head, router } from '@inertiajs/react';
import { CSSProperties } from 'react';

interface PengajuanItem {
    pengajuan_id: number;
    portofolio_teks: string;
    portofolio_file: string | null;
    user?: { nama_lengkap: string; email: string };
}

const warnaPengajuan = { '--c': 'var(--teal)' } as CSSProperties;

// Ubah alamat http(s) di dalam teks menjadi tautan. split() dengan grup penangkap membuat
// potongan indeks ganjil selalu berupa alamat.
function linkifyTeks(teks: string) {
    return teks.split(/(https?:\/\/[^\s]+)/g).map((bagian, i) =>
        i % 2 === 1 ? (
            <a key={i} href={bagian} target="_blank" rel="noreferrer" className="pd-link">
                {bagian}
            </a>
        ) : (
            bagian
        ),
    );
}

export default function Index({ pengajuan }: { pengajuan: PengajuanItem[] }) {
    const handleApprove = (id: number, nama: string) => {
        if (confirm(`Setujui "${nama}" jadi Publisher?`)) {
            router.put(route('admin.pengajuan.approve', id));
        }
    };

    const handleReject = (id: number) => {
        const catatan = prompt('Alasan menolak (opsional):');
        if (catatan !== null) {
            router.put(route('admin.pengajuan.reject', id), { catatan_admin: catatan });
        }
    };

    return (
        <HalamanAdmin judul="Pengajuan Publisher" sub="Reader yang ingin menulis di Pendigi mengajukan diri di sini.">
            <Head title="Pengajuan Publisher" />

            <Bar kiri={`${pengajuan.length} pengajuan menunggu persetujuan`} />

            {pengajuan.length === 0 && <KotakKosong teks="Tidak ada pengajuan yang menunggu saat ini." />}

            <div className="pd-antrean">
                {pengajuan.map((item) => (
                    <article key={item.pengajuan_id} className="pd-item" style={warnaPengajuan}>
                        <div className="atas">
                            <div>
                                <p className="judul" style={{ cursor: 'default' }}>
                                    {item.user?.nama_lengkap}
                                </p>
                                <p className="meta">{item.user?.email}</p>
                            </div>
                            <AksiPengajuan
                                onApprove={() => handleApprove(item.pengajuan_id, item.user?.nama_lengkap ?? '')}
                                onReject={() => handleReject(item.pengajuan_id)}
                            />
                        </div>

                        <p className="pd-label" style={{ marginTop: 14 }}>
                            Bio dan pengalaman
                        </p>
                        <p style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: 14, color: '#4a4447' }}>
                            {linkifyTeks(item.portofolio_teks)}
                        </p>

                        {item.portofolio_file && (
                            <p style={{ margin: '10px 0 0', fontSize: 13 }}>
                                <a href={`/storage/${item.portofolio_file}`} target="_blank" rel="noreferrer" className="pd-link">
                                    Lihat file lampiran ↗
                                </a>
                            </p>
                        )}
                    </article>
                ))}
            </div>
        </HalamanAdmin>
    );
}
