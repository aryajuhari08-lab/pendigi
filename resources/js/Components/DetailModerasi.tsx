import Modal from '@/Components/Modal';
import { ReactNode } from 'react';

// Cuplikan teks polos dari HTML (isi artikel/bab dari CKEditor berupa HTML)
export const stripHtml = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export function Info({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="pd-info">
            <div className="l">{label}</div>
            <div className="v">{children}</div>
        </div>
    );
}

export function CatatanSebelumnya({ catatan }: { catatan?: string | null }) {
    if (!catatan) return null;
    return (
        <div className="pd-catatan">
            <b>Catatan penolakan sebelumnya</b>
            <p>{catatan}</p>
        </div>
    );
}

export function formatTanggal(waktu?: string | null) {
    if (!waktu) return '-';
    return new Date(waktu).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function DetailModerasi({
    show,
    onClose,
    jenis,
    judul,
    onApprove,
    onReject,
    children,
}: {
    show: boolean;
    onClose: () => void;
    jenis: string;
    judul: string;
    onApprove: () => void;
    onReject: () => void;
    children: ReactNode;
}) {
    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl" redaksi>
            <div className="pd-dm">
                <div className="kep">
                    <div style={{ minWidth: 0 }}>
                        <p className="jenis">Detail {jenis}</p>
                        <h3>{judul}</h3>
                    </div>
                    <button type="button" className="tutup" onClick={onClose} aria-label="Tutup">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                </div>

                <div className="badan">{children}</div>

                <div className="kaki">
                    <button type="button" className="pd-btn" onClick={onClose}>
                        Tutup
                    </button>
                    <button type="button" className="pd-btn no" onClick={onReject}>
                        Tolak
                    </button>
                    <button type="button" className="pd-btn ok" onClick={onApprove}>
                        Setujui
                    </button>
                </div>
            </div>
        </Modal>
    );
}
