import { JudulHalaman } from '@/Components/Redaksi';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

// Kerangka halaman penulis: judul besar, tautan kembali, lalu isi (kolom formulir atau selebar halaman)
export default function HalamanPenulis({
    judul,
    sub,
    kembali,
    lebar = 'form',
    children,
}: PropsWithChildren<{
    judul: string;
    sub?: string;
    kembali: { href: string; label: string };
    lebar?: 'form' | 'penuh';
}>) {
    return (
        <PendigiLayout>
            <JudulHalaman judul={judul} sub={sub} />
            <div className={`pd-tulis${lebar === 'penuh' ? ' penuh' : ''}`}>
                <Link href={kembali.href} className="pd-kembali">
                    Kembali Ke {kembali.label}
                </Link>
                {children}
            </div>
        </PendigiLayout>
    );
}

// Dua tombol simpan yang sama di semua formulir penulis
export function BarSimpan({ processing, onDraft, onKirim }: { processing: boolean; onDraft: () => void; onKirim: () => void }) {
    return (
        <div className="pd-simpanbar">
            <button type="button" disabled={processing} onClick={onDraft} className="pd-btn">
                Simpan sebagai draf
            </button>
            <button type="button" disabled={processing} onClick={onKirim} className="pd-btn solid">
                Kirim untuk ditinjau
            </button>
        </div>
    );
}

// Catatan penolakan dari admin di atas formulir
export function CatatanDitolak({ jenis, catatan }: { jenis: string; catatan: string | null }) {
    if (!catatan) return null;
    return (
        <div className="pd-catatan" style={{ marginBottom: 16 }}>
            <b>{jenis} ditolak admin</b>
            <p>{catatan}</p>
        </div>
    );
}
