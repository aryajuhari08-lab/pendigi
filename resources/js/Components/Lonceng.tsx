import { waktuRelatif } from '@/Components/KartuPustaka';
import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface ItemNotifikasi {
    id: string;
    dibaca: boolean;
    waktu: string;
    jenis: string;
    disetujui: boolean;
    judul: string;
    catatan: string | null;
}

interface DataNotifikasi {
    belumDibaca: number;
    terbaru: ItemNotifikasi[];
}

const NAMA_JENIS: Record<string, string> = { artikel: 'Artikel', cerita: 'Cerita', bab: 'Bab' };

function kalimat(n: ItemNotifikasi): string {
    if (n.jenis === 'pengajuan') {
        return n.disetujui
            ? 'Pengajuanmu menjadi Publisher disetujui. Selamat bergabung!'
            : 'Pengajuanmu menjadi Publisher ditolak.';
    }
    if (n.jenis === 'komentar') {
        return n.disetujui
            ? `Komentarmu di "${n.judul}" disetujui dan sudah tampil.`
            : `Komentarmu di "${n.judul}" tidak disetujui.`;
    }
    const jenis = NAMA_JENIS[n.jenis] ?? 'Tulisan';
    return n.disetujui
        ? `${jenis} "${n.judul}" disetujui dan sudah terbit.`
        : `${jenis} "${n.judul}" ditolak. Buka untuk merevisinya.`;
}

// Ikon lonceng + daftar pemberitahuan. Panel dirender lewat portal ke <body> dengan posisi tetap,
// karena bar atas beberapa halaman memakai clip-path yang akan memotong dropdown biasa.
export default function Lonceng() {
    const data = (usePage().props as unknown as { notifikasi?: DataNotifikasi | null }).notifikasi;

    const [buka, setBuka] = useState(false);
    const [posisi, setPosisi] = useState({ top: 0, left: 8, lebar: 340 });
    const tombolRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!buka) return;

        const tutup = () => setBuka(false);
        const klikLuar = (e: MouseEvent) => {
            const t = e.target as Node;
            if (!panelRef.current?.contains(t) && !tombolRef.current?.contains(t)) tutup();
        };
        const gulir = (e: Event) => {
            if (!panelRef.current?.contains(e.target as Node)) tutup();
        };
        const tekan = (e: KeyboardEvent) => {
            if (e.key === 'Escape') tutup();
        };

        document.addEventListener('mousedown', klikLuar);
        document.addEventListener('keydown', tekan);
        window.addEventListener('scroll', gulir, true);
        window.addEventListener('resize', tutup);
        return () => {
            document.removeEventListener('mousedown', klikLuar);
            document.removeEventListener('keydown', tekan);
            window.removeEventListener('scroll', gulir, true);
            window.removeEventListener('resize', tutup);
        };
    }, [buka]);

    if (!data) return null;

    const toggle = () => {
        if (!buka && tombolRef.current) {
            const r = tombolRef.current.getBoundingClientRect();
            // Tepi kanan panel disejajarkan dengan lonceng, tetapi dijaga agar tidak keluar layar,
            // baik di kiri maupun di kanan (di ponsel lonceng tidak menempel di tepi kanan layar)
            const margin = 8;
            const lebar = Math.min(340, window.innerWidth - margin * 2);
            const left = Math.min(Math.max(margin, r.right - lebar), window.innerWidth - lebar - margin);
            setPosisi({ top: r.bottom + 8, left, lebar });
        }
        setBuka(!buka);
    };

    const bacaSemua = () => router.post(route('notifikasi.baca-semua'), {}, { preserveScroll: true });

    return (
        <>
            <button
                ref={tombolRef}
                type="button"
                onClick={toggle}
                aria-label={`Notifikasi${data.belumDibaca > 0 ? `, ${data.belumDibaca} belum dibaca` : ''}`}
                aria-expanded={buka}
                className="pd-bell"
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
                    <path d="M10.3 20a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                {data.belumDibaca > 0 && <span className="jml">{data.belumDibaca > 9 ? '9+' : data.belumDibaca}</span>}
            </button>

            {buka &&
                createPortal(
                    <div
                        ref={panelRef}
                        role="dialog"
                        aria-label="Daftar notifikasi"
                        className="pd-notif"
                        style={{ top: posisi.top, left: posisi.left, width: posisi.lebar }}
                    >
                        <div className="kep">
                            <h2>Notifikasi</h2>
                            {data.belumDibaca > 0 && (
                                <button type="button" onClick={bacaSemua}>
                                    Tandai semua dibaca
                                </button>
                            )}
                        </div>

                        <div className="isi">
                            {data.terbaru.length === 0 ? (
                                <p className="kosong">Belum ada notifikasi.</p>
                            ) : (
                                data.terbaru.map((n) => (
                                    <Link
                                        key={n.id}
                                        href={route('notifikasi.buka', n.id)}
                                        onClick={() => setBuka(false)}
                                        className={`item${n.dibaca ? '' : ' baru'}`}
                                    >
                                        <span className={`status${n.disetujui ? ' ok' : ''}`}>{n.disetujui ? 'Disetujui' : 'Ditolak'}</span>
                                        <p className="teks">{kalimat(n)}</p>
                                        {n.catatan && !n.disetujui && <p className="catatan">Catatan admin: {n.catatan}</p>}
                                        {/* Persetujuan pengajuan Publisher membawa ID masuk si pemohon */}
                                        {n.catatan && n.disetujui && n.jenis === 'pengajuan' && <p className="catatan">{n.catatan}</p>}
                                        <p className="waktu">{waktuRelatif(n.waktu)}</p>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>,
                    document.body,
                )}
        </>
    );
}