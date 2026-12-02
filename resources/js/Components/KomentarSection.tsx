import Avatar from '@/Components/Avatar';
import { Galat, PanelForm } from '@/Components/Formulir';
import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

export interface KomentarItem {
    komentar_id: number;
    komentar: string;
    create_at: string;
    user_id?: number;
    penulis?: { nama_lengkap: string; foto_profil?: string | null };
    balasan?: KomentarItem[];
}

function formatWaktu(waktu: string) {
    return new Date(waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function Pembuat({ item, ukuran, penulisId }: { item: KomentarItem; ukuran: number; penulisId?: number }) {
    return (
        <div className="siapa">
            <Avatar nama={item.penulis?.nama_lengkap ?? '?'} foto={item.penulis?.foto_profil} size={ukuran} />
            <b>{item.penulis?.nama_lengkap ?? '-'}</b>
            {penulisId !== undefined && item.user_id === penulisId && <span className="pd-tag no">Penulis</span>}
            <span>{formatWaktu(item.create_at)}</span>
        </div>
    );
}

function FormBalas({ komentarId, onSelesai }: { komentarId: number; onSelesai: () => void }) {
    const { data, setData, post, processing, errors, reset } = useForm({ komentar: '' });

    const kirim: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('komentar.balas', komentarId), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onSelesai();
            },
        });
    };

    return (
        <form onSubmit={kirim} className="pd-formkol" style={{ marginTop: 12, gap: 8 }}>
            <textarea
                value={data.komentar}
                onChange={(e) => setData('komentar', e.target.value)}
                rows={2}
                maxLength={1000}
                placeholder="Tulis balasan..."
                aria-label="Tulis balasan"
                className="pd-input"
                autoFocus
            />
            <Galat pesan={errors.komentar} />
            <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" disabled={processing || !data.komentar.trim()} className="pd-btn solid kecil">
                    Kirim balasan
                </button>
                <button type="button" className="pd-btn kecil" onClick={onSelesai}>
                    Batal
                </button>
            </div>
        </form>
    );
}

export default function KomentarSection({
    komentar,
    storeUrl,
    isLoggedIn,
    bolehBalas,
    penulisId,
    placeholder = 'Tulis komentarmu...',
}: {
    komentar: KomentarItem[];
    storeUrl: string;
    isLoggedIn: boolean;
    bolehBalas: boolean;
    /** user_id penulis konten; balasan dari penulis diberi tanda "Penulis" */
    penulisId?: number;
    placeholder?: string;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({ komentar: '' });
    const [pesan, setPesan] = useState<string | null>(null);
    const [balasId, setBalasId] = useState<number | null>(null);

    const total = komentar.reduce((n, k) => n + 1 + (k.balasan?.length ?? 0), 0);

    const kirim: FormEventHandler = (e) => {
        e.preventDefault();
        post(storeUrl, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setPesan('Komentar terkirim, menunggu persetujuan admin.');
            },
        });
    };

    return (
        <PanelForm judul={`Komentar (${total})`} keterangan="Komentar tampil setelah disetujui admin.">
            {isLoggedIn ? (
                <form onSubmit={kirim} className="pd-formkol" style={{ gap: 8 }}>
                    <textarea
                        value={data.komentar}
                        onChange={(e) => {
                            setData('komentar', e.target.value);
                            setPesan(null);
                        }}
                        rows={3}
                        maxLength={1000}
                        placeholder={placeholder}
                        aria-label="Tulis komentar"
                        className="pd-input"
                    />
                    <Galat pesan={errors.komentar} />
                    {pesan && (
                        <div className="pd-flash" role="status" style={{ margin: 0 }}>
                            {pesan}
                        </div>
                    )}
                    <div>
                        <button type="submit" disabled={processing || !data.komentar.trim()} className="pd-btn solid">
                            Kirim komentar
                        </button>
                    </div>
                </form>
            ) : (
                <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                    <Link href={route('login')} className="pd-link">
                        Masuk
                    </Link>{' '}
                    dulu untuk ikut berkomentar.
                </p>
            )}

            <div style={{ marginTop: 20 }}>
                {komentar.length === 0 && <p className="pd-kosong" style={{ padding: '8px 0 0' }}>Belum ada komentar.</p>}

                {komentar.map((item) => (
                    <div key={item.komentar_id} className="pd-kom">
                        <Pembuat item={item} ukuran={30} penulisId={penulisId} />
                        <p className="isi">{item.komentar}</p>

                        {bolehBalas && balasId !== item.komentar_id && (
                            <button type="button" onClick={() => setBalasId(item.komentar_id)} className="pd-tautan balas" style={{ color: 'var(--accent)' }}>
                                Balas
                            </button>
                        )}

                        {balasId === item.komentar_id && <FormBalas komentarId={item.komentar_id} onSelesai={() => setBalasId(null)} />}

                        {item.balasan && item.balasan.length > 0 && (
                            <div className="pd-balasan">
                                {item.balasan.map((balasan) => (
                                    <div key={balasan.komentar_id}>
                                        <Pembuat item={balasan} ukuran={24} penulisId={penulisId} />
                                        <p className="isi">{balasan.komentar}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </PanelForm>
    );
}
