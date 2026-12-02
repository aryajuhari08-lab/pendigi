import HalamanPenulis, { CatatanDitolak } from '@/Components/Penulis/HalamanPenulis';
import StatusTag from '@/Components/StatusTag';
import { Head, Link, router } from '@inertiajs/react';

interface CeritaData {
    cerita_id: number;
    judul_cerita: string;
    sinopsis: string;
    genre: string;
    tag: string | null;
    sampul: string | null;
    rating_usia: 'semua_umur' | 'remaja' | 'dewasa';
    status_progres: 'berlangsung' | 'tamat';
    status: 'draft' | 'pending_review' | 'published' | 'rejected';
    catatan_admin: string | null;
    views: number;
}

interface BabItem {
    bab_id: number;
    nomor_bab: number;
    judul_bab: string;
    views: number;
    status: 'draft' | 'pending_review' | 'published' | 'rejected';
    catatan_admin: string | null;
    created_at: string;
}

const RATING_LABEL: Record<string, string> = {
    semua_umur: 'Semua umur',
    remaja: 'Remaja',
    dewasa: 'Dewasa',
};

export default function Kelola({ cerita, bab }: { cerita: CeritaData; bab: BabItem[] }) {
    const tags = cerita.tag ? cerita.tag.split(',').map((t) => t.trim()).filter(Boolean) : [];

    const toggleProgres = () => {
        router.put(route('publisher.cerita.toggleProgres', cerita.cerita_id), {}, { preserveScroll: true });
    };

    const hapusCerita = () => {
        if (confirm(`Hapus cerita "${cerita.judul_cerita}" beserta semua babnya? Tindakan ini tidak bisa dibatalkan.`)) {
            router.delete(route('publisher.cerita.destroy', cerita.cerita_id));
        }
    };

    const hapusBab = (babId: number, judul: string) => {
        if (confirm(`Hapus bab "${judul}"?`)) {
            router.delete(route('publisher.bab.destroy', babId));
        }
    };

    return (
        <HalamanPenulis
            judul="Kelola Cerita"
            sub="Atur info cerita dan bab-babnya."
            kembali={{ href: route('dashboard'), label: 'Kembali ke dashboard' }}
            lebar="penuh"
        >
            <Head title={`Kelola - ${cerita.judul_cerita}`} />

            {cerita.status === 'rejected' && <CatatanDitolak jenis="Cerita" catatan={cerita.catatan_admin} />}

            {/* Info cerita */}
            <div className="pd-cerita-kepala pd-kepala-kelola">
                <div className="sampul">
                    {cerita.sampul ? <img src={`/storage/${cerita.sampul}`} alt={cerita.judul_cerita} /> : <span>Tanpa sampul</span>}
                </div>

                <div className="info">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                        <StatusTag status={cerita.status} />
                        <span className={`pd-tag ${cerita.status_progres === 'tamat' ? 'ok' : 'biru'}`}>
                            {cerita.status_progres === 'berlangsung' ? 'Sedang berlangsung' : 'Tamat'}
                        </span>
                    </div>

                    <h1>{cerita.judul_cerita}</h1>
                    <div className="pd-statistik">
                        <span>{cerita.genre}</span>
                        <span>{RATING_LABEL[cerita.rating_usia]}</span>
                        <span>{cerita.views.toLocaleString('id-ID')} views</span>
                    </div>

                    {tags.length > 0 && (
                        <div className="pd-tag-baris">
                            {tags.map((t) => (
                                <span key={t} className="pd-tag">
                                    {t}
                                </span>
                            ))}
                        </div>
                    )}

                    <p className="sinopsis-ringkas">{cerita.sinopsis}</p>

                    <div className="aksi">
                        <Link href={route('publisher.cerita.edit', cerita.cerita_id)} className="pd-btn">
                            Edit info
                        </Link>
                        {cerita.status === 'published' && (
                            <button type="button" onClick={toggleProgres} className="pd-btn">
                                {cerita.status_progres === 'berlangsung' ? 'Tandai tamat' : 'Tandai berlangsung lagi'}
                            </button>
                        )}
                        <button type="button" onClick={hapusCerita} className="pd-btn no">
                            Hapus cerita
                        </button>
                    </div>
                </div>
            </div>

            {/* Daftar bab */}
            <div className="pd-panel rapat" style={{ marginTop: 24 }}>
                <div className="pd-ph">
                    <div>
                        <div className="pd-kick" />
                        <h2>Daftar bab ({bab.length})</h2>
                        <div className="pd-hint">Bab baru ditinjau admin dulu sebelum tampil ke pembaca.</div>
                    </div>
                    <Link href={route('publisher.bab.create', cerita.cerita_id)} className="pd-btn solid">
                        Tulis bab baru
                    </Link>
                </div>

                <div className="pd-tabel-bungkus">
                    <table className="pd-tabel">
                        <thead>
                            <tr>
                                <th>Bab</th>
                                <th>Judul</th>
                                <th>Status</th>
                                <th className="angka">Views</th>
                                <th className="kanan">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bab.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="redup" style={{ textAlign: 'center', padding: 28 }}>
                                        Belum ada bab. Mulai tulis bab pertama.
                                    </td>
                                </tr>
                            )}
                            {bab.map((item) => (
                                <tr key={item.bab_id}>
                                    <td className="redup">{item.nomor_bab}</td>
                                    <td>
                                        <div className="judul-tabel">{item.judul_bab}</div>
                                        {item.status === 'rejected' && item.catatan_admin && <p className="catatan-tabel">Catatan admin: {item.catatan_admin}</p>}
                                    </td>
                                    <td>
                                        <StatusTag status={item.status} />
                                    </td>
                                    <td className="angka">{item.views.toLocaleString('id-ID')}</td>
                                    <td>
                                        <div className="sel-aksi">
                                            <Link href={route('publisher.bab.edit', item.bab_id)} className="pd-btn kecil">
                                                Edit
                                            </Link>
                                            <button type="button" className="pd-btn kecil no" onClick={() => hapusBab(item.bab_id, item.judul_bab)}>
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </HalamanPenulis>
    );
}
