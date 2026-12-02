import { Bar, Galat, HalamanAdmin, KotakKosong } from '@/Components/AdminUI';
import { Head, router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface SubKategoriItem {
    kategori_id: number;
    nama_kategori: string;
    artikel_count: number;
}

interface KategoriItem {
    kategori_id: number;
    nama_kategori: string;
    deskripsi: string | null;
    artikel_count: number;
    children: SubKategoriItem[];
}

export default function Index({ kategori }: { kategori: KategoriItem[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingSubId, setEditingSubId] = useState<number | null>(null);
    const [showSubForm, setShowSubForm] = useState<number | null>(null);

    const { data, setData, post, put, reset, processing, errors } = useForm({
        nama_kategori: '',
        deskripsi: '',
        parent_id: '' as string | number,
    });

    // Submit kategori utama baru
    const submitCreate = (e: FormEvent) => {
        e.preventDefault();
        post(route('admin.kategori.store'), {
            onSuccess: () => {
                reset();
                setShowSubForm(null);
            },
        });
    };

    // Submit sub-kategori baru (router.post langsung agar parent_id tidak hilang dari state form)
    const submitSub = (e: FormEvent, parentId: number) => {
        e.preventDefault();
        router.post(
            route('admin.kategori.store'),
            {
                nama_kategori: data.nama_kategori,
                deskripsi: '',
                parent_id: parentId,
            },
            {
                onSuccess: () => {
                    reset();
                    setShowSubForm(null);
                },
            },
        );
    };

    // Buka mode edit kategori utama
    const startEdit = (item: { kategori_id: number; nama_kategori: string; deskripsi?: string | null }) => {
        setEditingId(item.kategori_id);
        setEditingSubId(null);
        setData({ nama_kategori: item.nama_kategori, deskripsi: item.deskripsi ?? '', parent_id: '' });
    };

    // Buka mode edit sub-kategori
    const startEditSub = (sub: SubKategoriItem) => {
        setEditingSubId(sub.kategori_id);
        setEditingId(null);
        setData({ nama_kategori: sub.nama_kategori, deskripsi: '', parent_id: '' });
    };

    const submitEdit = (e: FormEvent, id: number) => {
        e.preventDefault();
        put(route('admin.kategori.update', id), {
            onSuccess: () => {
                setEditingId(null);
                setEditingSubId(null);
                reset();
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Hapus kategori ini beserta seluruh artikel terkait?')) {
            router.delete(route('admin.kategori.destroy', id));
        }
    };

    return (
        <HalamanAdmin judul="Kelola Kategori" sub="Atur kategori utama dan sub-kategori untuk artikel.">
            <Head title="Kelola Kategori" />

            {/* Tambah kategori utama */}
            <form onSubmit={submitCreate} className="pd-panel" style={{ marginBottom: 24 }}>
                <div className="pd-kick" />
                <h2>Tambah kategori utama</h2>
                <div className="pd-hint">Sub-kategori ditambahkan lewat tombol Sub-kategori pada daftar di bawah.</div>
                <div className="pd-baris">
                    <div className="pd-field">
                        <input
                            type="text"
                            aria-label="Nama kategori utama"
                            placeholder="Nama kategori utama"
                            value={data.nama_kategori}
                            onChange={(e) => setData('nama_kategori', e.target.value)}
                            className="pd-input"
                            required
                        />
                        <Galat pesan={errors.nama_kategori} />
                    </div>
                    <div className="pd-field">
                        <input
                            type="text"
                            aria-label="Deskripsi kategori"
                            placeholder="Deskripsi (opsional)"
                            value={data.deskripsi}
                            onChange={(e) => setData('deskripsi', e.target.value)}
                            className="pd-input"
                        />
                    </div>
                    <button type="submit" disabled={processing} className="pd-btn solid" style={{ padding: '9px 20px' }}>
                        Tambah
                    </button>
                </div>
            </form>

            <Bar kiri={`${kategori.length} kategori utama`} />

            {kategori.length === 0 && <KotakKosong teks="Belum ada kategori yang ditambahkan." />}

            <div className="pd-antrean">
                {kategori.map((item) => (
                    <div key={item.kategori_id} className="pd-panel rapat pd-kat">
                        {/* Kategori utama */}
                        {editingId === item.kategori_id ? (
                            <form onSubmit={(e) => submitEdit(e, item.kategori_id)} className="sisip pd-baris" style={{ borderTop: 0 }}>
                                <div className="pd-field">
                                    <input
                                        type="text"
                                        aria-label="Nama kategori"
                                        value={data.nama_kategori}
                                        onChange={(e) => setData('nama_kategori', e.target.value)}
                                        className="pd-input"
                                        required
                                    />
                                    <Galat pesan={errors.nama_kategori} />
                                </div>
                                <div className="pd-field">
                                    <input
                                        type="text"
                                        aria-label="Deskripsi kategori"
                                        placeholder="Deskripsi"
                                        value={data.deskripsi}
                                        onChange={(e) => setData('deskripsi', e.target.value)}
                                        className="pd-input"
                                    />
                                </div>
                                <button type="submit" className="pd-btn ok" style={{ padding: '9px 16px' }}>
                                    Simpan
                                </button>
                                <button type="button" className="pd-btn" style={{ padding: '9px 16px' }} onClick={() => setEditingId(null)}>
                                    Batal
                                </button>
                            </form>
                        ) : (
                            <div className="kepala">
                                <div style={{ minWidth: 0 }}>
                                    <div className="nama">
                                        {item.nama_kategori}
                                        <span className="pd-tag no">{item.artikel_count} artikel</span>
                                    </div>
                                    <p className="desk">{item.deskripsi || '-'}</p>
                                </div>
                                <div className="aksi">
                                    <button
                                        type="button"
                                        className="pd-btn kecil"
                                        onClick={() => {
                                            reset();
                                            setShowSubForm(showSubForm === item.kategori_id ? null : item.kategori_id);
                                        }}
                                    >
                                        Sub-kategori
                                    </button>
                                    <button type="button" className="pd-btn kecil" onClick={() => startEdit(item)}>
                                        Edit
                                    </button>
                                    <button type="button" className="pd-btn kecil no" onClick={() => handleDelete(item.kategori_id)}>
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Form sub-kategori baru */}
                        {showSubForm === item.kategori_id && (
                            <form onSubmit={(e) => submitSub(e, item.kategori_id)} className="sisip pd-baris">
                                <div className="pd-field">
                                    <input
                                        type="text"
                                        aria-label={`Nama sub-kategori baru di bawah ${item.nama_kategori}`}
                                        placeholder={`Nama sub-kategori baru di bawah ${item.nama_kategori}`}
                                        value={data.nama_kategori}
                                        onChange={(e) => setData('nama_kategori', e.target.value)}
                                        className="pd-input"
                                        required
                                    />
                                </div>
                                <button type="submit" className="pd-btn solid" style={{ padding: '9px 16px' }}>
                                    Tambah sub
                                </button>
                            </form>
                        )}

                        {/* Daftar sub-kategori */}
                        {item.children.map((sub) =>
                            editingSubId === sub.kategori_id ? (
                                <form key={sub.kategori_id} onSubmit={(e) => submitEdit(e, sub.kategori_id)} className="sisip pd-baris">
                                    <div className="pd-field">
                                        <input
                                            type="text"
                                            aria-label="Nama sub-kategori"
                                            value={data.nama_kategori}
                                            onChange={(e) => setData('nama_kategori', e.target.value)}
                                            className="pd-input"
                                            required
                                        />
                                        <Galat pesan={errors.nama_kategori} />
                                    </div>
                                    <button type="submit" className="pd-btn ok" style={{ padding: '9px 16px' }}>
                                        Simpan
                                    </button>
                                    <button type="button" className="pd-btn" style={{ padding: '9px 16px' }} onClick={() => setEditingSubId(null)}>
                                        Batal
                                    </button>
                                </form>
                            ) : (
                                <div key={sub.kategori_id} className="sub">
                                    <span className="nama-sub">↳ {sub.nama_kategori}</span>
                                    <div className="aksi" style={{ alignItems: 'center' }}>
                                        <span className="jml">{sub.artikel_count} artikel</span>
                                        <button type="button" className="pd-btn kecil" onClick={() => startEditSub(sub)}>
                                            Edit
                                        </button>
                                        <button type="button" className="pd-btn kecil no" onClick={() => handleDelete(sub.kategori_id)}>
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            ),
                        )}
                    </div>
                ))}
            </div>
        </HalamanAdmin>
    );
}
