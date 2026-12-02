import { Angka, JudulHalaman, KotakAksi, Strip, WARNA } from '@/Components/Redaksi';
import StatusTag from '@/Components/StatusTag';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Head, Link, router } from '@inertiajs/react';

interface ArtikelItem {
    artikel_id: number;
    judul_artikel: string;
    status: string;
    views: number;
    catatan_admin?: string | null;
    kategori?: { nama_kategori: string };
}

interface CeritaItem {
    cerita_id: number;
    judul_cerita: string;
    status: string;
    status_progres: 'berlangsung' | 'tamat';
    views: number;
    jumlah_bab: number;
    catatan_admin?: string | null;
}

const bisaDiedit = (status: string) => status === 'draft' || status === 'rejected';

export default function Dashboard({ artikel = [], cerita = [] }: { artikel?: ArtikelItem[]; cerita?: CeritaItem[] }) {
    const hapusArtikel = (id: number, judul: string) => {
        if (confirm(`Hapus artikel "${judul}"? Komentar, like, dan rating yang sudah ada juga ikut terhapus. Tindakan ini tidak bisa dibatalkan.`)) {
            router.delete(route('publisher.artikel.destroy', id));
        }
    };

    const jumlah = (daftar: { status: string }[], status: string) => daftar.filter((x) => x.status === status).length;

    const artikelTerbit = jumlah(artikel, 'published');
    const ceritaTerbit = jumlah(cerita, 'published');
    const ditinjau = jumlah(artikel, 'pending_review') + jumlah(cerita, 'pending_review');
    const ditolak = jumlah(artikel, 'rejected') + jumlah(cerita, 'rejected');
    const draf = jumlah(artikel, 'draft') + jumlah(cerita, 'draft');
    const totalViews = artikel.reduce((n, a) => n + a.views, 0) + cerita.reduce((n, c) => n + c.views, 0);
    const totalBab = cerita.reduce((n, c) => n + c.jumlah_bab, 0);

    // Tulisan yang perlu dikerjakan: yang ditolak lebih dulu, lalu draf
    const ditolakPertama = artikel.find((a) => a.status === 'rejected');
    const perhatian =
        ditolak > 0
            ? {
                  judul: `${ditolak} tulisan ditolak`,
                  isi: 'Baca catatan admin di tabel, perbaiki, lalu kirim ulang.',
                  tautan: ditolakPertama
                      ? { href: route('publisher.artikel.edit', ditolakPertama.artikel_id), label: 'Perbaiki artikel pertama' }
                      : undefined,
              }
            : draf > 0
              ? { judul: `${draf} draf belum dikirim`, isi: 'Draf baru ditinjau admin setelah kamu mengirimnya.', tautan: undefined }
              : { judul: 'Semua beres', isi: ditinjau > 0 ? `${ditinjau} tulisan sedang ditinjau admin.` : 'Tidak ada tulisan yang menunggu tindakanmu.', tautan: undefined };

    const tanggal = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    return (
        <PendigiLayout>
            <Head title="Dashboard Publisher - Pendigi" />

            <Strip kiri={`Edisi ${tanggal}`} kanan={ditinjau > 0 ? `${ditinjau} tulisan sedang ditinjau` : 'Tidak ada tulisan yang ditinjau'} />
            <JudulHalaman judul="Dashboard Publisher" sub="Kelola artikel dan cerita yang kamu tulis, dan pantau statusnya." />

            <section className="pd-figs" aria-label="Angka utama">
                <Angka label="Artikel terbit" nilai={artikelTerbit} ket={`${artikel.length} artikel seluruhnya`} warna={WARNA.accent} />
                <Angka label="Cerita terbit" nilai={ceritaTerbit} ket={`${cerita.length} cerita, ${totalBab} bab`} warna={WARNA.navy} />
                <Angka label="Sedang ditinjau" nilai={ditinjau} ket={ditinjau > 0 ? 'Menunggu keputusan admin' : 'Antrean kosong'} warna={WARNA.ochre} />
                <Angka label="Total views" nilai={totalViews} ket="Artikel dan cerita" warna={WARNA.teal} />
            </section>

            <div className="pd-cols">
                <section style={{ minWidth: 0 }}>
                    {/* Artikel saya */}
                    <div className="pd-panel rapat" style={{ marginBottom: 24 }}>
                        <div className="pd-ph">
                            <div>
                                <div className="pd-kick" />
                                <h2>Artikel saya</h2>
                                <div className="pd-hint">Hanya draf dan artikel yang ditolak yang bisa diedit.</div>
                            </div>
                            <Link href={route('publisher.artikel.create')} className="pd-btn solid">
                                Tulis artikel
                            </Link>
                        </div>
                        <div className="pd-tabel-bungkus">
                            <table className="pd-tabel">
                                <thead>
                                    <tr>
                                        <th>Judul</th>
                                        <th>Kategori</th>
                                        <th>Status</th>
                                        <th className="angka">Views</th>
                                        <th className="kanan">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {artikel.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="redup" style={{ textAlign: 'center', padding: 28 }}>
                                                Belum ada artikel. Mulai tulis artikel pertamamu.
                                            </td>
                                        </tr>
                                    )}
                                    {artikel.map((item) => (
                                        <tr key={item.artikel_id}>
                                            <td>
                                                <div className="judul-tabel">{item.judul_artikel}</div>
                                                {item.status === 'rejected' && item.catatan_admin && (
                                                    <p className="catatan-tabel">Catatan admin: {item.catatan_admin}</p>
                                                )}
                                            </td>
                                            <td className="redup">{item.kategori?.nama_kategori ?? '-'}</td>
                                            <td>
                                                <StatusTag status={item.status} />
                                            </td>
                                            <td className="angka">{item.views.toLocaleString('id-ID')}</td>
                                            <td>
                                                <div className="sel-aksi">
                                                    {bisaDiedit(item.status) && (
                                                        <Link href={route('publisher.artikel.edit', item.artikel_id)} className="pd-btn kecil">
                                                            Edit
                                                        </Link>
                                                    )}
                                                    <button type="button" className="pd-btn kecil no" onClick={() => hapusArtikel(item.artikel_id, item.judul_artikel)}>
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

                    {/* Cerita saya */}
                    <div className="pd-panel rapat">
                        <div className="pd-ph">
                            <div>
                                <div className="pd-kick" />
                                <h2>Cerita saya</h2>
                                <div className="pd-hint">Bab ditambahkan dari halaman Kelola tiap cerita.</div>
                            </div>
                            <Link href={route('publisher.cerita.create')} className="pd-btn solid">
                                Tulis cerita
                            </Link>
                        </div>
                        <div className="pd-tabel-bungkus">
                            <table className="pd-tabel">
                                <thead>
                                    <tr>
                                        <th>Judul</th>
                                        <th>Status</th>
                                        <th>Progres</th>
                                        <th className="angka">Bab</th>
                                        <th className="angka">Views</th>
                                        <th className="kanan">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cerita.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="redup" style={{ textAlign: 'center', padding: 28 }}>
                                                Belum ada cerita. Mulai tulis cerita pertamamu.
                                            </td>
                                        </tr>
                                    )}
                                    {cerita.map((item) => (
                                        <tr key={item.cerita_id}>
                                            <td>
                                                <div className="judul-tabel">{item.judul_cerita}</div>
                                                {item.status === 'rejected' && item.catatan_admin && (
                                                    <p className="catatan-tabel">Catatan admin: {item.catatan_admin}</p>
                                                )}
                                            </td>
                                            <td>
                                                <StatusTag status={item.status} />
                                            </td>
                                            <td className="redup">{item.status_progres === 'berlangsung' ? 'Berlangsung' : 'Tamat'}</td>
                                            <td className="angka">{item.jumlah_bab}</td>
                                            <td className="angka">{item.views.toLocaleString('id-ID')}</td>
                                            <td>
                                                <div className="sel-aksi">
                                                    <Link href={route('publisher.cerita.kelola', item.cerita_id)} className="pd-btn kecil">
                                                        Kelola
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <aside>
                    <KotakAksi judul={perhatian.judul} isi={perhatian.isi} tautan={perhatian.tautan} />

                    <div className="pd-grp">
                        <h3>Mulai menulis</h3>
                        <Link href={route('publisher.artikel.create')}>Artikel baru</Link>
                        <Link href={route('publisher.cerita.create')}>Cerita baru</Link>
                    </div>

                    <div className="pd-grp">
                        <h3>Akun</h3>
                        <Link href={route('profile.edit')}>Profil saya</Link>
                    </div>
                </aside>
            </div>
        </PendigiLayout>
    );
}
