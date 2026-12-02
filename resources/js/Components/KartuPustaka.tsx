import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';

export interface ItemPustaka {
    riwayat_id?: number;
    bookmark_id?: number;
    jenis: 'artikel' | 'cerita';
    id: number;
    judul: string;
    gambar: string | null;
    bab?: { bab_id: number; nomor_bab: number; judul_bab: string } | null;
    waktu: string;
}

// Tujuan klik: artikel -> halaman artikel; cerita -> bab terakhir (kalau ada), selain itu halaman cerita.
export function tujuan(item: ItemPustaka): string {
    if (item.jenis === 'artikel') return route('artikel.show', item.id);
    if (item.bab) return route('cerita.baca', [item.id, item.bab.bab_id]);
    return route('cerita.show', item.id);
}

export function waktuRelatif(waktu: string): string {
    const selisih = Math.floor((Date.now() - new Date(waktu).getTime()) / 1000);
    if (selisih < 60) return 'baru saja';
    if (selisih < 3600) return `${Math.floor(selisih / 60)} menit lalu`;
    if (selisih < 86400) return `${Math.floor(selisih / 3600)} jam lalu`;
    if (selisih < 7 * 86400) return `${Math.floor(selisih / 86400)} hari lalu`;
    return new Date(waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function KartuPustaka({
    item,
    ringkas = false,
    children,
}: {
    item: ItemPustaka;
    ringkas?: boolean;
    children?: ReactNode;
}) {
    return (
        <div className={`pd-kp ${item.jenis}${ringkas ? ' ringkas' : ''}`}>
            <Link href={tujuan(item)} className="tuju">
                <div className="cov">{item.gambar ? <img src={`/storage/${item.gambar}`} alt="" /> : <span>Tanpa gambar</span>}</div>
                <div style={{ minWidth: 0 }}>
                    <p className="jenis">{item.jenis === 'cerita' ? (item.bab ? `Lanjut · Bab ${item.bab.nomor_bab}` : 'Fiksi') : 'Artikel'}</p>
                    <p className="jdl">{item.judul}</p>
                    {!ringkas && item.jenis === 'cerita' && item.bab && <p className="sub">{item.bab.judul_bab}</p>}
                    <p className="wkt">{waktuRelatif(item.waktu)}</p>
                </div>
            </Link>
            {children}
        </div>
    );
}
