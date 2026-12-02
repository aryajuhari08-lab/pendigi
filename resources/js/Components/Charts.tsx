import { Link } from '@inertiajs/react';
import { CSSProperties } from 'react';

export interface ChartItem {
    label: string;
    value: number;
    /** Warna batang (opsional), mis. 'var(--teal)'. Bawaan: warna aksen panel. */
    warna?: string;
}

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// "2026-08" -> "Agu". Tahun ("Agu 26") ditampilkan hanya kalau diminta.
export function labelBulan(bulan: string, denganTahun = false) {
    const [tahun, bln] = bulan.split('-');
    const nama = NAMA_BULAN[parseInt(bln, 10) - 1];
    return denganTahun ? `${nama} ${tahun.slice(2)}` : nama;
}

const TINGGI_MAKS = 110; // px, tinggi batang tertinggi

const pakaiWarna = (warna?: string) => (warna ? ({ '--c': warna } as CSSProperties) : undefined);
const ringkas = (data: ChartItem[]) => data.map((d) => `${d.label}: ${d.value}`).join(', ');

// Batang vertikal (tren per bulan). Batang bernilai 0 tampil sebagai garis tipis.
export function BarChartVertical({ data, warna }: { data: ChartItem[]; warna?: string }) {
    const max = Math.max(...data.map((d) => d.value), 1);

    return (
        <div style={pakaiWarna(warna)} role="img" aria-label={ringkas(data)}>
            <div className="pd-vc" aria-hidden="true">
                {data.map((d) => (
                    <div key={d.label}>
                        <b>{d.value}</b>
                        <i style={d.value > 0 ? { height: Math.max(4, Math.round((d.value / max) * TINGGI_MAKS)) } : undefined} />
                    </div>
                ))}
            </div>
            <div className="pd-mo" aria-hidden="true">
                {data.map((d) => (
                    <span key={d.label}>{d.label}</span>
                ))}
            </div>
        </div>
    );
}

// Batang horizontal (label di kiri, angka di kanan). Baris bernilai 0 diredupkan.
export function BarChartHorizontal({ data, warna }: { data: ChartItem[]; warna?: string }) {
    const max = Math.max(...data.map((d) => d.value), 1);

    return (
        <div style={pakaiWarna(warna)}>
            {data.map((d) => (
                <div key={d.label} className={`pd-hb${d.value === 0 ? ' nol' : ''}`} style={pakaiWarna(d.warna)}>
                    <span className="l" title={d.label}>
                        {d.label}
                    </span>
                    <div className="pd-tr">
                        <i style={{ width: `${(d.value / max) * 100}%` }} />
                    </div>
                    <b>{d.value}</b>
                </div>
            ))}
        </div>
    );
}

// Daftar peringkat (judul menjadi tautan) dengan batang views di bawahnya.
export function DaftarPopuler({
    data,
    warna,
}: {
    data: { judul: string; views: number; href: string }[];
    warna?: string;
}) {
    const max = Math.max(...data.map((d) => d.views), 1);

    return (
        <div style={pakaiWarna(warna)}>
            {data.map((d, i) => (
                <div key={d.href} className="pd-pop">
                    <div className="pt">
                        <Link href={d.href} title={d.judul}>
                            <span className="no">{i + 1}</span>
                            {d.judul}
                        </Link>
                        <b>{d.views.toLocaleString('id-ID')}</b>
                    </div>
                    <div className="pd-tr">
                        <i style={{ width: `${(d.views / max) * 100}%` }} />
                    </div>
                </div>
            ))}
        </div>
    );
}
