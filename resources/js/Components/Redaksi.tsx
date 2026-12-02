import { Link } from '@inertiajs/react';
import { CSSProperties, ReactNode } from 'react';

// Warna bermakna: magenta = merek/artikel, navy = cerita, teal = pengguna dan status baik, oker = perlu tindakan.
export const WARNA = {
    accent: 'var(--pd-accent)',
    ochre: 'var(--pd-ochre)',
    navy: 'var(--pd-navy)',
    teal: 'var(--pd-teal)',
} as const;

const gayaWarna = (warna: string) => ({ '--c': warna }) as CSSProperties;

// Strip merah di atas halaman, ala penanda edisi surat kabar
export function Strip({ kiri, kanan }: { kiri: ReactNode; kanan?: ReactNode }) {
    return (
        <div className="pd-strip">
            <span>{kiri}</span>
            {kanan && <span>{kanan}</span>}
        </div>
    );
}

// Judul halaman dengan garis ganda di bawahnya
export function JudulHalaman({ judul, sub }: { judul: string; sub?: string }) {
    return (
        <header className="pd-top">
            <h1>{judul}</h1>
            {sub && <div className="pd-sub">{sub}</div>}
        </header>
    );
}

export function Angka({ label, nilai, ket, warna = WARNA.accent }: { label: string; nilai: number; ket: string; warna?: string }) {
    return (
        <div className="pd-fig" style={gayaWarna(warna)}>
            <div className="l">{label}</div>
            <div className="v">{nilai.toLocaleString('id-ID')}</div>
            <div className="d">{ket}</div>
        </div>
    );
}

export function Panel({ judul, hint, warna = WARNA.accent, children }: { judul: string; hint?: string; warna?: string; children: ReactNode }) {
    return (
        <div className="pd-panel" style={gayaWarna(warna)}>
            <div className="pd-kick" />
            <h2>{judul}</h2>
            {hint && <div className="pd-hint">{hint}</div>}
            {!hint && <div className="mb-3.5" />}
            {children}
        </div>
    );
}

export function Kosong({ teks = 'Belum ada data.' }: { teks?: string }) {
    return <p className="pd-kosong">{teks}</p>;
}

// Daftar peringkat dengan batang tipis di bawah tiap judul
export function DaftarPopuler({ item }: { item: { href: string; judul: string; views: number }[] }) {
    if (item.length === 0) return <Kosong />;
    const max = Math.max(...item.map((x) => x.views), 1);

    return (
        <div>
            {item.map((x, i) => (
                <div key={x.href} className="pd-pop">
                    <div className="pd-pt">
                        <Link href={x.href} title={x.judul}>
                            <span className="r">{i + 1}</span>
                            {x.judul}
                        </Link>
                        <b>{x.views.toLocaleString('id-ID')}</b>
                    </div>
                    <div className="pd-tr">
                        <i style={{ width: `${(x.views / max) * 100}%` }} />
                    </div>
                </div>
            ))}
        </div>
    );
}

// Kotak penanda "ada yang perlu dikerjakan" di sisi kanan
export function KotakAksi({ judul, isi, tautan }: { judul: string; isi: ReactNode; tautan?: { href: string; label: string } }) {
    return (
        <div className="pd-act">
            <b>{judul}</b>
            {isi}
            {tautan && (
                <>
                    <br />
                    <Link href={tautan.href}>{tautan.label}</Link>
                </>
            )}
        </div>
    );
}

export function GrupTautan({ judul, tautan }: { judul: string; tautan: { nama: string; href: string; jumlah?: number }[] }) {
    return (
        <div className="pd-grp">
            <h3>{judul}</h3>
            {tautan.map((t) => (
                <Link key={t.nama} href={t.href}>
                    {t.nama}
                    {t.jumlah ? <span>{t.jumlah}</span> : null}
                </Link>
            ))}
        </div>
    );
}
