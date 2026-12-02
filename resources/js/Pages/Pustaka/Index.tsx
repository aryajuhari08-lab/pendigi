import KartuPustaka, { ItemPustaka } from '@/Components/KartuPustaka';
import { JudulHalaman } from '@/Components/Redaksi';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

type Tab = 'lanjut' | 'tersimpan';
type Saringan = 'semua' | 'artikel' | 'cerita';

function Kosong({ teks, tautan }: { teks: string; tautan: { href: string; label: string }[] }) {
    return (
        <div className="pd-panel pd-kosong-box">
            <p style={{ margin: 0 }}>{teks}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 14 }}>
                {tautan.map((t) => (
                    <Link key={t.href} href={t.href} className="pd-link">
                        {t.label} →
                    </Link>
                ))}
            </div>
        </div>
    );
}

export default function Index({ riwayat, bookmark }: { riwayat: ItemPustaka[]; bookmark: ItemPustaka[] }) {
    const [tab, setTab] = useState<Tab>('lanjut');
    const [saringan, setSaringan] = useState<Saringan>('semua');

    const hapusRiwayat = (id: number) => router.delete(route('pustaka.riwayat.hapus', id), { preserveScroll: true });

    const kosongkan = () => {
        if (confirm('Hapus seluruh riwayat baca? Bookmark tidak ikut terhapus.')) {
            router.delete(route('pustaka.riwayat.kosongkan'), { preserveScroll: true });
        }
    };

    const lepas = (item: ItemPustaka) =>
        router.post(item.jenis === 'artikel' ? route('artikel.bookmark', item.id) : route('cerita.bookmark', item.id), {}, { preserveScroll: true });

    const tersaring = bookmark.filter((b) => saringan === 'semua' || b.jenis === saringan);

    const tautanJelajah = [
        { href: route('home'), label: 'Jelajahi artikel' },
        { href: route('cerita.index'), label: 'Jelajahi fiksi' },
    ];

    return (
        <PendigiLayout>
            <Head title="Pustaka Saya" />

            <JudulHalaman judul="Pustaka Saya" sub="Lanjutkan bacaanmu dan lihat tulisan yang kamu simpan." />

            <div className="pd-tabs" role="tablist" aria-label="Isi pustaka">
                <button type="button" role="tab" aria-selected={tab === 'lanjut'} className={tab === 'lanjut' ? 'on' : ''} onClick={() => setTab('lanjut')}>
                    Lanjut baca ({riwayat.length})
                </button>
                <button type="button" role="tab" aria-selected={tab === 'tersimpan'} className={tab === 'tersimpan' ? 'on' : ''} onClick={() => setTab('tersimpan')}>
                    Tersimpan ({bookmark.length})
                </button>
            </div>

            {tab === 'lanjut' && (
                <>
                    <div className="pd-bar" style={{ marginTop: 18 }}>
                        <span>Bacaan terakhirmu (maksimal 30)</span>
                        {riwayat.length > 0 && (
                            <button type="button" className="pd-btn kecil no" onClick={kosongkan}>
                                Kosongkan riwayat
                            </button>
                        )}
                    </div>

                    {riwayat.length === 0 ? (
                        <Kosong teks="Belum ada riwayat. Artikel dan bab yang kamu buka akan tercatat di sini." tautan={tautanJelajah} />
                    ) : (
                        <div className="pd-grid dua">
                            {riwayat.map((item) => (
                                <KartuPustaka key={item.riwayat_id} item={item}>
                                    <button type="button" className="pd-btn kecil" onClick={() => hapusRiwayat(item.riwayat_id as number)} aria-label={`Hapus ${item.judul} dari riwayat`}>
                                        Hapus
                                    </button>
                                </KartuPustaka>
                            ))}
                        </div>
                    )}
                </>
            )}

            {tab === 'tersimpan' && (
                <>
                    <div className="pd-filter" style={{ marginTop: 18 }}>
                        {(['semua', 'artikel', 'cerita'] as Saringan[]).map((s) => (
                            <button key={s} type="button" className={`pd-btn kecil${saringan === s ? ' solid' : ''}`} aria-pressed={saringan === s} onClick={() => setSaringan(s)}>
                                {s === 'semua' ? 'Semua' : s === 'artikel' ? 'Artikel' : 'Fiksi'}
                            </button>
                        ))}
                    </div>

                    {tersaring.length === 0 ? (
                        <Kosong
                            teks={
                                bookmark.length === 0
                                    ? 'Belum ada yang disimpan. Tekan "Simpan" di halaman artikel atau cerita.'
                                    : 'Tidak ada yang cocok dengan saringan ini.'
                            }
                            tautan={tautanJelajah}
                        />
                    ) : (
                        <div className="pd-grid dua">
                            {tersaring.map((item) => (
                                <KartuPustaka key={item.bookmark_id} item={item}>
                                    <button type="button" className="pd-btn kecil no" onClick={() => lepas(item)} aria-label={`Lepas ${item.judul} dari tersimpan`}>
                                        Lepas
                                    </button>
                                </KartuPustaka>
                            ))}
                        </div>
                    )}
                </>
            )}
        </PendigiLayout>
    );
}
