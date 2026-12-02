const STATUS: Record<string, { label: string; kelas: string }> = {
    published: { label: 'Terbit', kelas: 'ok' },
    pending_review: { label: 'Ditinjau', kelas: 'tunggu' },
    draft: { label: 'Draf', kelas: '' },
    rejected: { label: 'Ditolak', kelas: 'no' },
};

// Tag status tulisan: Terbit, Ditinjau, Draf, atau Ditolak
export default function StatusTag({ status }: { status: string }) {
    const s = STATUS[status] ?? { label: status, kelas: '' };
    return <span className={`pd-tag ${s.kelas}`}>{s.label}</span>;
}
