import { Bar, Galat, HalamanAdmin } from '@/Components/AdminUI';
import Modal from '@/Components/Modal';
import { Head, router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface BannerData {
    banner_id: number;
    judul: string;
    deskripsi: string | null;
    gambar: string;
    link_url: string | null;
    urutan: number;
    aktif: boolean;
}

export default function Index({ banners }: { banners: BannerData[] }) {
    const [editingBanner, setEditingBanner] = useState<BannerData | null>(null);
    const [galatEdit, setGalatEdit] = useState<Record<string, string>>({});
    const [sedangSimpan, setSedangSimpan] = useState(false);

    // Form tambah
    const createForm = useForm({
        judul: '',
        deskripsi: '',
        gambar: null as File | null,
        link_url: '',
        urutan: 0,
        aktif: true,
    });

    // Form edit (state saja; pengiriman lewat router.post dengan _method: put)
    const editForm = useForm({
        judul: '',
        deskripsi: '',
        gambar: null as File | null,
        link_url: '',
        urutan: 0,
        aktif: true,
    });

    const handleCreate = (e: FormEvent) => {
        e.preventDefault();
        createForm.post(route('admin.banner.store'), {
            forceFormData: true,
            onSuccess: () => createForm.reset(),
        });
    };

    const openEditModal = (banner: BannerData) => {
        setEditingBanner(banner);
        setGalatEdit({});
        editForm.setData({
            judul: banner.judul,
            deskripsi: banner.deskripsi ?? '',
            gambar: null,
            link_url: banner.link_url ?? '',
            urutan: banner.urutan,
            aktif: banner.aktif,
        });
    };

    const handleUpdate = (e: FormEvent) => {
        e.preventDefault();
        if (!editingBanner) return;

        router.post(
            route('admin.banner.update', editingBanner.banner_id),
            {
                _method: 'put',
                judul: editForm.data.judul,
                deskripsi: editForm.data.deskripsi,
                gambar: editForm.data.gambar,
                link_url: editForm.data.link_url,
                urutan: editForm.data.urutan,
                aktif: editForm.data.aktif ? 1 : 0,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setSedangSimpan(true),
                onFinish: () => setSedangSimpan(false),
                onError: (errors) => setGalatEdit(errors),
                onSuccess: () => setEditingBanner(null),
            },
        );
    };

    const handleDelete = (bannerId: number) => {
        if (confirm('Apakah kamu yakin ingin menghapus banner ini?')) {
            router.delete(route('admin.banner.destroy', bannerId));
        }
    };

    return (
        <HalamanAdmin judul="Manajemen Banner" sub="Atur banner yang tampil di halaman depan Pendigi.">
            <Head title="Manajemen Banner" />

            {/* Tambah banner */}
            <form onSubmit={handleCreate} className="pd-panel" style={{ marginBottom: 24 }}>
                <div className="pd-kick" />
                <h2>Tambah banner baru</h2>
                <div className="pd-hint">Isian bertanda bintang wajib diisi.</div>

                <div className="pd-form">
                    <div>
                        <label className="pd-label" htmlFor="banner-judul">
                            Judul banner *
                        </label>
                        <input
                            id="banner-judul"
                            type="text"
                            value={createForm.data.judul}
                            onChange={(e) => createForm.setData('judul', e.target.value)}
                            className="pd-input"
                            required
                        />
                        <Galat pesan={createForm.errors.judul} />
                    </div>

                    <div>
                        <label className="pd-label" htmlFor="banner-link">
                            Link URL (opsional)
                        </label>
                        <input
                            id="banner-link"
                            type="url"
                            value={createForm.data.link_url}
                            onChange={(e) => createForm.setData('link_url', e.target.value)}
                            placeholder="https://..."
                            className="pd-input"
                        />
                        <Galat pesan={createForm.errors.link_url} />
                    </div>

                    <div className="penuh">
                        <label className="pd-label" htmlFor="banner-deskripsi">
                            Deskripsi banner (opsional)
                        </label>
                        <textarea
                            id="banner-deskripsi"
                            rows={2}
                            value={createForm.data.deskripsi}
                            onChange={(e) => createForm.setData('deskripsi', e.target.value)}
                            className="pd-input"
                        />
                        <Galat pesan={createForm.errors.deskripsi} />
                    </div>

                    <div>
                        <label className="pd-label" htmlFor="banner-gambar">
                            Gambar banner *
                        </label>
                        <input
                            id="banner-gambar"
                            type="file"
                            accept="image/*"
                            onChange={(e) => createForm.setData('gambar', e.target.files?.[0] ?? null)}
                            className="pd-input"
                            required
                        />
                        <Galat pesan={createForm.errors.gambar} />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
                        <div>
                            <label className="pd-label" htmlFor="banner-urutan">
                                Urutan
                            </label>
                            <input
                                id="banner-urutan"
                                type="number"
                                value={createForm.data.urutan}
                                onChange={(e) => createForm.setData('urutan', parseInt(e.target.value) || 0)}
                                className="pd-input"
                                style={{ width: 96 }}
                            />
                        </div>
                        <label className="pd-check" style={{ paddingBottom: 9 }}>
                            <input
                                type="checkbox"
                                checked={createForm.data.aktif}
                                onChange={(e) => createForm.setData('aktif', e.target.checked)}
                            />
                            Aktifkan banner
                        </label>
                    </div>

                    <div className="penuh" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" disabled={createForm.processing} className="pd-btn solid" style={{ padding: '9px 22px' }}>
                            Simpan banner
                        </button>
                    </div>
                </div>
            </form>

            <Bar kiri={`${banners.length} banner`} />

            {/* Daftar banner */}
            <div className="pd-panel rapat">
                <div className="pd-tabel-bungkus">
                    <table className="pd-tabel">
                        <thead>
                            <tr>
                                <th>Gambar</th>
                                <th>Judul dan deskripsi</th>
                                <th>Link</th>
                                <th>Urutan</th>
                                <th>Status</th>
                                <th className="kanan">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {banners.map((b) => (
                                <tr key={b.banner_id}>
                                    <td>
                                        <img src={`/storage/${b.gambar}`} alt={b.judul} className="pd-thumb" />
                                    </td>
                                    <td style={{ maxWidth: 260 }}>
                                        <div style={{ fontWeight: 700 }}>{b.judul}</div>
                                        <div className="redup potong" style={{ fontSize: 13 }}>
                                            {b.deskripsi || '-'}
                                        </div>
                                    </td>
                                    <td className="redup potong">{b.link_url || '-'}</td>
                                    <td>{b.urutan}</td>
                                    <td>
                                        <span className={`pd-tag ${b.aktif ? 'ok' : ''}`}>{b.aktif ? 'Aktif' : 'Nonaktif'}</span>
                                    </td>
                                    <td>
                                        <div className="sel-aksi">
                                            <button type="button" className="pd-btn kecil" onClick={() => openEditModal(b)}>
                                                Edit
                                            </button>
                                            <button type="button" className="pd-btn kecil no" onClick={() => handleDelete(b.banner_id)}>
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {banners.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="redup" style={{ textAlign: 'center', padding: 28 }}>
                                        Belum ada banner.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Dialog edit banner */}
            <Modal show={!!editingBanner} onClose={() => setEditingBanner(null)} maxWidth="lg" redaksi>
                <form onSubmit={handleUpdate} className="pd-dm">
                    <div className="kep">
                        <div style={{ minWidth: 0 }}>
                            <p className="jenis">Edit banner</p>
                            <h3>{editingBanner?.judul}</h3>
                        </div>
                        <button type="button" className="tutup" onClick={() => setEditingBanner(null)} aria-label="Tutup">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                        </button>
                    </div>

                    <div className="badan">
                        <div className="flex flex-col gap-4">
                            <div>
                                <label className="pd-label" htmlFor="edit-judul">
                                    Judul banner *
                                </label>
                                <input
                                    id="edit-judul"
                                    type="text"
                                    value={editForm.data.judul}
                                    onChange={(e) => editForm.setData('judul', e.target.value)}
                                    className="pd-input"
                                    required
                                />
                                <Galat pesan={galatEdit.judul} />
                            </div>

                            <div>
                                <label className="pd-label" htmlFor="edit-deskripsi">
                                    Deskripsi banner
                                </label>
                                <textarea
                                    id="edit-deskripsi"
                                    rows={2}
                                    value={editForm.data.deskripsi}
                                    onChange={(e) => editForm.setData('deskripsi', e.target.value)}
                                    className="pd-input"
                                />
                                <Galat pesan={galatEdit.deskripsi} />
                            </div>

                            <div>
                                <label className="pd-label" htmlFor="edit-link">
                                    Link URL
                                </label>
                                <input
                                    id="edit-link"
                                    type="url"
                                    value={editForm.data.link_url}
                                    onChange={(e) => editForm.setData('link_url', e.target.value)}
                                    className="pd-input"
                                />
                                <Galat pesan={galatEdit.link_url} />
                            </div>

                            <div>
                                <label className="pd-label" htmlFor="edit-gambar">
                                    Ganti gambar (kosongkan jika tidak diubah)
                                </label>
                                <input
                                    id="edit-gambar"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => editForm.setData('gambar', e.target.files?.[0] ?? null)}
                                    className="pd-input"
                                />
                                <Galat pesan={galatEdit.gambar} />
                            </div>

                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
                                <div>
                                    <label className="pd-label" htmlFor="edit-urutan">
                                        Urutan
                                    </label>
                                    <input
                                        id="edit-urutan"
                                        type="number"
                                        value={editForm.data.urutan}
                                        onChange={(e) => editForm.setData('urutan', parseInt(e.target.value) || 0)}
                                        className="pd-input"
                                        style={{ width: 96 }}
                                    />
                                </div>
                                <label className="pd-check" style={{ paddingBottom: 9 }}>
                                    <input
                                        type="checkbox"
                                        checked={editForm.data.aktif}
                                        onChange={(e) => editForm.setData('aktif', e.target.checked)}
                                    />
                                    Aktifkan banner
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="kaki">
                        <button type="button" className="pd-btn" onClick={() => setEditingBanner(null)}>
                            Batal
                        </button>
                        <button type="submit" disabled={sedangSimpan} className="pd-btn solid">
                            Simpan perubahan
                        </button>
                    </div>
                </form>
            </Modal>
        </HalamanAdmin>
    );
}
