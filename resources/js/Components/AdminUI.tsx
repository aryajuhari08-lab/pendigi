import { JudulHalaman } from '@/Components/Redaksi';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Link } from '@inertiajs/react';
import { PropsWithChildren, ReactNode } from 'react';

const MENU: { judul: string; tautan: { nama: string; rute: string; pola: string }[] }[] = [
    {
        judul: 'Moderasi',
        tautan: [
            { nama: 'Artikel', rute: 'admin.moderasi.artikel', pola: 'admin.moderasi.artikel*' },
            { nama: 'Komentar', rute: 'admin.moderasi.komentar', pola: 'admin.moderasi.komentar*' },
            { nama: 'Cerita', rute: 'admin.moderasi.cerita', pola: 'admin.moderasi.cerita*' },
            { nama: 'Bab', rute: 'admin.moderasi.bab', pola: 'admin.moderasi.bab*' },
        ],
    },
    {
        judul: 'Kelola',
        tautan: [
            { nama: 'Kategori', rute: 'admin.kategori.index', pola: 'admin.kategori.*' },
            { nama: 'User', rute: 'admin.users.index', pola: 'admin.users.*' },
            { nama: 'Banner', rute: 'admin.banner.index', pola: 'admin.banner.*' },
        ],
    },
    {
        judul: 'Tinjau',
        tautan: [{ nama: 'Pengajuan Publisher', rute: 'admin.pengajuan.index', pola: 'admin.pengajuan.*' }],
    },
];

// Menu samping antar halaman admin (menu atas hanya punya Dashboard, Lihat Pendigi, dan Pustaka)
function MenuAdmin() {
    return (
        <aside aria-label="Menu admin">
            {MENU.map((grup) => (
                <div key={grup.judul} className="pd-grp">
                    <h3>{grup.judul}</h3>
                    {grup.tautan.map((t) => {
                        const aktif = route().current(t.pola);
                        return (
                            <Link key={t.nama} href={route(t.rute)} className={aktif ? 'on' : ''} aria-current={aktif ? 'page' : undefined}>
                                {t.nama}
                            </Link>
                        );
                    })}
                </div>
            ))}
        </aside>
    );
}

// Kerangka halaman admin: judul besar, isi di kiri, menu admin di kanan
export function HalamanAdmin({ judul, sub, children }: PropsWithChildren<{ judul: string; sub?: string }>) {
    return (
        <PendigiLayout>
            <JudulHalaman judul={judul} sub={sub} />
            <div className="pd-cols">
                <section style={{ minWidth: 0 }}>{children}</section>
                <MenuAdmin />
            </div>
        </PendigiLayout>
    );
}

// Baris di atas daftar: keterangan jumlah di kiri, tautan opsional di kanan
export function Bar({ kiri, kanan }: { kiri: ReactNode; kanan?: ReactNode }) {
    return (
        <div className="pd-bar">
            <span>{kiri}</span>
            {kanan}
        </div>
    );
}

export function KotakKosong({ teks }: { teks: string }) {
    return (
        <div className="pd-panel pd-kosong-box">
            {teks}
        </div>
    );
}

export function AksiModerasi({
    onDetail,
    onApprove,
    onReject,
}: {
    onDetail: () => void;
    onApprove: () => void;
    onReject: () => void;
}) {
    return (
        <div className="pd-aksi">
            <button type="button" className="pd-btn" onClick={onDetail}>
                Detail
            </button>
            <button type="button" className="pd-btn ok" onClick={onApprove}>
                Setujui
            </button>
            <button type="button" className="pd-btn no" onClick={onReject}>
                Tolak
            </button>
        </div>
    );
}

// Pesan galat di bawah isian formulir (definisinya ada di Formulir.tsx)
export { Galat } from '@/Components/Formulir';

// Aksi untuk pengajuan publisher (tanpa tombol detail, isinya sudah tampil di kartu)
export function AksiPengajuan({ onApprove, onReject }: { onApprove: () => void; onReject: () => void }) {
    return (
        <div className="pd-aksi">
            <button type="button" className="pd-btn ok" onClick={onApprove}>
                Setujui
            </button>
            <button type="button" className="pd-btn no" onClick={onReject}>
                Tolak
            </button>
        </div>
    );
}
