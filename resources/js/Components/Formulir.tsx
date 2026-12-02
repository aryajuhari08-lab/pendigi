import { ReactNode } from 'react';

// Panel formulir bergaya redaksi: garis aksen pendek, judul, dan keterangan di atas isi.
export function PanelForm({
    judul,
    keterangan,
    bahaya = false,
    children,
}: {
    judul: string;
    keterangan?: string;
    bahaya?: boolean;
    children: ReactNode;
}) {
    return (
        <section className={`pd-panel${bahaya ? ' bahaya' : ''}`}>
            <div className="pd-kick" />
            <h2>{judul}</h2>
            {keterangan && <div className="pd-hint">{keterangan}</div>}
            <div style={{ marginTop: keterangan ? 0 : 14 }}>{children}</div>
        </section>
    );
}

export function Galat({ pesan }: { pesan?: string }) {
    return pesan ? <p className="pd-galat">{pesan}</p> : null;
}

// Satu isian: label di atas, kolom isian, lalu pesan galat
export function Medan({
    label,
    htmlFor,
    petunjuk,
    galat,
    children,
}: {
    label: string;
    htmlFor?: string;
    petunjuk?: string;
    galat?: string;
    children: ReactNode;
}) {
    return (
        <div>
            <label className="pd-label" htmlFor={htmlFor}>
                {label}
                {petunjuk && <span className="pet">{petunjuk}</span>}
            </label>
            {children}
            <Galat pesan={galat} />
        </div>
    );
}

// Penanda "Tersimpan" yang muncul sebentar setelah formulir berhasil disimpan
export function Tersimpan({ tampil }: { tampil: boolean }) {
    return (
        <span className={`pd-tersimpan${tampil ? ' on' : ''}`} aria-live="polite">
            Tersimpan
        </span>
    );
}
