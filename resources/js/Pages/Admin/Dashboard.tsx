import { BarChartHorizontal, BarChartVertical, DaftarPopuler, labelBulan } from '@/Components/Charts';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { Head, Link } from '@inertiajs/react';
import { CSSProperties, ReactNode } from 'react';

interface BulanStat {
    bulan: string;
    jumlah: number;
}

interface DashboardProps {
    ringkasan: {
        totalArtikel: number;
        menungguModerasiArtikel: number;
        menungguModerasiKomentar: number;
        menungguModerasiCerita?: number;
        menungguModerasiBab?: number;
        menungguPengajuan?: number;
        totalUser: number;
    };
    artikelPerKategori: { nama: string; jumlah: number }[];
    userPerRole: Record<string, number>;
    artikelPerBulan: BulanStat[];
    userBaruPerBulan: BulanStat[];
    komentarPerStatus: Record<string, number>;
    artikelTerpopuler: { artikel_id: number; judul_artikel: string; views: number }[];
    ceritaTerpopuler: { cerita_id: number; judul_cerita: string; views: number }[];
    ceritaPerGenre: { genre: string; jumlah: number }[];
}

const warna = (c: string) => ({ '--c': c }) as CSSProperties;

function Panel({
    judul,
    keterangan,
    c,
    children,
}: {
    judul: string;
    keterangan: string;
    c?: string;
    children: ReactNode;
}) {
    return (
        <div className="pd-panel" style={c ? warna(c) : undefined}>
            <div className="pd-kick" />
            <h2>{judul}</h2>
            <div className="pd-hint">{keterangan}</div>
            {children}
        </div>
    );
}

const Kosong = () => <p className="pd-kosong">Belum ada data untuk ditampilkan.</p>;

function Angka({ label, nilai, catatan }: { label: string; nilai: number; catatan: string }) {
    return (
        <div className="pd-fig">
            <div className="l">{label}</div>
            <div className="v">{nilai.toLocaleString('id-ID')}</div>
            <div className="d">{catatan}</div>
        </div>
    );
}

export default function Dashboard({
    ringkasan,
    artikelPerKategori,
    userPerRole,
    artikelPerBulan,
    userBaruPerBulan,
    komentarPerStatus,
    artikelTerpopuler,
    ceritaTerpopuler,
    ceritaPerGenre,
}: DashboardProps) {
    const roleLabel: Record<string, string> = { admin: 'Admin', publisher: 'Publisher', reader: 'Reader' };

    // Bulan pertama dan setiap Januari diberi tahun supaya pergantian tahun tidak membingungkan.
    const perBulan = (data: BulanStat[]) =>
        data.map((d, i) => ({
            label: labelBulan(d.bulan, i === 0 || d.bulan.endsWith('-01')),
            value: d.jumlah,
        }));
    const adaData = (data: BulanStat[]) => data.some((d) => d.jumlah > 0);

    // Antrean moderasi: semua yang menunggu keputusan admin
    const antrean = [
        { satuan: 'artikel', jumlah: ringkasan.menungguModerasiArtikel ?? 0, href: route('admin.moderasi.artikel') },
        { satuan: 'komentar', jumlah: ringkasan.menungguModerasiKomentar ?? 0, href: route('admin.moderasi.komentar') },
        { satuan: 'cerita', jumlah: ringkasan.menungguModerasiCerita ?? 0, href: route('admin.moderasi.cerita') },
        { satuan: 'bab', jumlah: ringkasan.menungguModerasiBab ?? 0, href: route('admin.moderasi.bab') },
        { satuan: 'pengajuan publisher', jumlah: ringkasan.menungguPengajuan ?? 0, href: route('admin.pengajuan.index') },
    ];
    const jumlahDi = (satuan: string) => antrean.find((a) => a.satuan === satuan)?.jumlah ?? 0;
    const menunggu = antrean.filter((a) => a.jumlah > 0);
    const totalMenunggu = menunggu.reduce((n, a) => n + a.jumlah, 0);
    const pertama = menunggu[0];

    const tanggal = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    const statusKomentar = [
        { label: 'Disetujui', kunci: 'approved', warna: 'var(--teal)' },
        { label: 'Menunggu', kunci: 'pending', warna: 'var(--ochre)' },
        { label: 'Ditolak', kunci: 'rejected', warna: undefined },
    ];

    return (
        <PendigiLayout>
            <Head title="Dashboard Admin - Pendigi" />

            <div className="pd-strip">
                <span>Edisi {tanggal}</span>
                <span>{totalMenunggu > 0 ? `${totalMenunggu} item menunggu tinjauan` : 'Tidak ada antrean'}</span>
            </div>

            <header className="pd-top">
                <h1>Dashboard Admin</h1>
                <div className="pd-sub">Ringkasan konten, pengguna, dan antrean moderasi Pendigi.</div>
            </header>

            <section className="pd-figs" aria-label="Angka utama">
                <Angka label="Total artikel" nilai={ringkasan.totalArtikel} catatan="Sudah terbit" />
                <Angka
                    label="Menunggu artikel"
                    nilai={jumlahDi('artikel')}
                    catatan={jumlahDi('artikel') > 0 ? 'Perlu ditinjau' : 'Antrean kosong'}
                />
                <Angka
                    label="Menunggu komentar"
                    nilai={jumlahDi('komentar')}
                    catatan={jumlahDi('komentar') > 0 ? 'Perlu ditinjau' : 'Antrean kosong'}
                />
                <Angka label="Total user" nilai={ringkasan.totalUser} catatan="Semua peran" />
            </section>

            <div className="pd-cols">
                <section className="pd-g2">
                    <Panel judul="Artikel terbit per bulan" keterangan="6 bulan terakhir">
                        {adaData(artikelPerBulan) ? <BarChartVertical data={perBulan(artikelPerBulan)} /> : <Kosong />}
                    </Panel>

                    <Panel judul="Pendaftar baru per bulan" keterangan="6 bulan terakhir" c="var(--teal)">
                        {adaData(userBaruPerBulan) ? <BarChartVertical data={perBulan(userBaruPerBulan)} /> : <Kosong />}
                    </Panel>

                    <Panel judul="Artikel terpopuler" keterangan="Berdasarkan jumlah views">
                        {artikelTerpopuler.length > 0 ? (
                            <DaftarPopuler
                                data={artikelTerpopuler.map((a) => ({
                                    judul: a.judul_artikel,
                                    views: a.views,
                                    href: route('artikel.show', a.artikel_id),
                                }))}
                            />
                        ) : (
                            <Kosong />
                        )}
                    </Panel>

                    <Panel judul="Cerita terpopuler" keterangan="Berdasarkan jumlah views" c="var(--navy)">
                        {ceritaTerpopuler.length > 0 ? (
                            <DaftarPopuler
                                data={ceritaTerpopuler.map((c) => ({
                                    judul: c.judul_cerita,
                                    views: c.views,
                                    href: route('cerita.show', c.cerita_id),
                                }))}
                            />
                        ) : (
                            <Kosong />
                        )}
                    </Panel>

                    <Panel judul="Komentar per status" keterangan="Seluruh komentar">
                        {Object.keys(komentarPerStatus).length > 0 ? (
                            <BarChartHorizontal
                                data={statusKomentar.map((s) => ({
                                    label: s.label,
                                    value: komentarPerStatus[s.kunci] ?? 0,
                                    warna: s.warna,
                                }))}
                            />
                        ) : (
                            <Kosong />
                        )}
                    </Panel>

                    <Panel judul="Artikel terbit per kategori" keterangan="Jumlah artikel">
                        {artikelPerKategori.length > 0 ? (
                            <BarChartHorizontal data={artikelPerKategori.map((k) => ({ label: k.nama, value: k.jumlah }))} />
                        ) : (
                            <Kosong />
                        )}
                    </Panel>

                    <Panel judul="Cerita terbit per genre" keterangan="Jumlah cerita" c="var(--navy)">
                        {ceritaPerGenre.length > 0 ? (
                            <BarChartHorizontal data={ceritaPerGenre.map((g) => ({ label: g.genre, value: g.jumlah }))} />
                        ) : (
                            <Kosong />
                        )}
                    </Panel>

                    <Panel judul="User per role" keterangan="Semua akun terdaftar" c="var(--navy)">
                        {Object.keys(userPerRole).length > 0 ? (
                            <BarChartHorizontal
                                data={Object.entries(userPerRole)
                                    .sort((a, b) => b[1] - a[1])
                                    .map(([role, jumlah]) => ({ label: roleLabel[role] ?? role, value: jumlah }))}
                            />
                        ) : (
                            <Kosong />
                        )}
                    </Panel>
                </section>

                <aside>
                    <div className="pd-act">
                        <b>{totalMenunggu > 0 ? `${totalMenunggu} item menunggu tinjauan` : 'Antrean kosong'}</b>
                        {totalMenunggu > 0
                            ? menunggu.map((a) => `${a.jumlah} ${a.satuan}`).join(', ')
                            : 'Tidak ada yang perlu ditinjau saat ini.'}
                        {pertama && (
                            <>
                                <br />
                                <Link href={pertama.href}>Tinjau {pertama.satuan}</Link>
                            </>
                        )}
                    </div>

                    <div className="pd-grp">
                        <h3>Moderasi</h3>
                        <Link href={route('admin.moderasi.artikel')}>
                            Artikel{jumlahDi('artikel') > 0 && <span>{jumlahDi('artikel')}</span>}
                        </Link>
                        <Link href={route('admin.moderasi.komentar')}>
                            Komentar{jumlahDi('komentar') > 0 && <span>{jumlahDi('komentar')}</span>}
                        </Link>
                        <Link href={route('admin.moderasi.cerita')}>
                            Cerita{jumlahDi('cerita') > 0 && <span>{jumlahDi('cerita')}</span>}
                        </Link>
                        <Link href={route('admin.moderasi.bab')}>
                            Bab{jumlahDi('bab') > 0 && <span>{jumlahDi('bab')}</span>}
                        </Link>
                    </div>

                    <div className="pd-grp">
                        <h3>Kelola</h3>
                        <Link href={route('admin.kategori.index')}>Kategori</Link>
                        <Link href={route('admin.users.index')}>User</Link>
                        <Link href={route('admin.banner.index')}>Banner</Link>
                    </div>

                    <div className="pd-grp">
                        <h3>Tinjau</h3>
                        <Link href={route('admin.pengajuan.index')}>
                            Pengajuan Publisher
                            {jumlahDi('pengajuan publisher') > 0 && <span>{jumlahDi('pengajuan publisher')}</span>}
                        </Link>
                    </div>
                </aside>
            </div>
        </PendigiLayout>
    );
}
