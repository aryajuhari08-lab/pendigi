import EditorKonten from '@/Components/EditorKonten';
import { Medan } from '@/Components/Formulir';
import { BarSimpan, CatatanDitolak } from '@/Components/Penulis/HalamanPenulis';
import StatusTag from '@/Components/StatusTag';
import { useForm } from '@inertiajs/react';
import { ChangeEvent, useState } from 'react';

export interface KategoriOption {
    kategori_id: number;
    nama_kategori: string;
    children?: { kategori_id: number; nama_kategori: string }[];
}

export interface ArtikelData {
    artikel_id: number;
    judul_artikel: string;
    isi_artikel: string;
    sumber: string | null;
    genre: string | null;
    kategori_id: number;
    gambar: string | null;
    status: string;
    catatan_admin: string | null;
}

// Formulir tulis dan edit artikel. Kalau `artikel` diberikan, formulir berjalan dalam mode edit.
export default function FormArtikel({ kategori, artikel }: { kategori: KategoriOption[]; artikel?: ArtikelData }) {
    const edit = artikel !== undefined;
    const [preview, setPreview] = useState<string | null>(artikel?.gambar ? `/storage/${artikel.gambar}` : null);

    const { data, setData, post, transform, processing, errors } = useForm({
        judul_artikel: artikel?.judul_artikel ?? '',
        kategori_id: artikel ? String(artikel.kategori_id) : '',
        isi_artikel: artikel?.isi_artikel ?? '',
        sumber: artikel?.sumber ?? '',
        genre: artikel?.genre ?? '',
        gambar: null as File | null,
        aksi: 'draft' as 'draft' | 'submit',
    });

    const pilihGambar = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData('gambar', file);
        if (file) setPreview(URL.createObjectURL(file));
        else if (!edit) setPreview(null);
    };

    // Kategori terpilih bisa berupa kategori induk atau sub-kategorinya; keduanya dikenali
    // supaya isian "Genre" dan label "Sumber" tetap sesuai untuk artikel di sub-kategori.
    let namaKategori = '';
    let namaInduk = '';
    for (const k of kategori) {
        if (String(k.kategori_id) === data.kategori_id) {
            namaKategori = k.nama_kategori;
            break;
        }
        const sub = k.children?.find((c) => String(c.kategori_id) === data.kategori_id);
        if (sub) {
            namaKategori = sub.nama_kategori;
            namaInduk = k.nama_kategori;
            break;
        }
    }
    const isFiksi = namaKategori === 'Fiksi' || namaInduk === 'Fiksi';
    const isNonFiksi = namaKategori === 'Non Fiksi' || namaInduk === 'Non Fiksi';
    const labelSumber = isNonFiksi ? 'Judul buku / sumber referensi' : 'Sumber';

    const kirim = (aksi: 'draft' | 'submit') => {
        // Ada upload gambar: saat edit dikirim sebagai POST + _method=put (PHP tidak membaca multipart lewat PUT asli).
        // `aksi` diisi lewat transform supaya ikut terkirim di request yang sama (setData bersifat async).
        if (edit) {
            transform((d) => ({ ...d, aksi, _method: 'put' }));
            post(route('publisher.artikel.update', artikel.artikel_id), { forceFormData: true });
        } else {
            transform((d) => ({ ...d, aksi }));
            post(route('publisher.artikel.store'), { forceFormData: true });
        }
    };

    const panjangTeks = data.isi_artikel.replace(/<[^>]*>/g, '').trim().length;

    return (
        <>
            {artikel?.status === 'rejected' && <CatatanDitolak jenis="Artikel" catatan={artikel.catatan_admin} />}

            <form className="pd-panel pd-formkol" style={{ gap: 20 }} onSubmit={(e) => e.preventDefault()}>
                <div className="pd-formkep">
                    <StatusTag status={artikel?.status ?? 'draft'} />
                    <span>{edit ? `Artikel #${artikel.artikel_id}` : 'Artikel baru'}</span>
                </div>

                <Medan label="Judul artikel" htmlFor="judul_artikel" galat={errors.judul_artikel}>
                    <input
                        id="judul_artikel"
                        type="text"
                        value={data.judul_artikel}
                        onChange={(e) => setData('judul_artikel', e.target.value)}
                        placeholder="Masukkan judul artikel..."
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Kategori" htmlFor="kategori_id" galat={errors.kategori_id}>
                    <select id="kategori_id" value={data.kategori_id} onChange={(e) => setData('kategori_id', e.target.value)} className="pd-input">
                        <option value="">Pilih kategori</option>
                        {kategori.flatMap((k) => [
                            <option key={k.kategori_id} value={k.kategori_id}>
                                {k.nama_kategori}
                            </option>,
                            ...(k.children ?? []).map((sub) => (
                                <option key={sub.kategori_id} value={sub.kategori_id}>
                                    &nbsp;&nbsp;↳ {sub.nama_kategori}
                                </option>
                            )),
                        ])}
                    </select>
                </Medan>

                {isFiksi && (
                    <Medan label="Genre" htmlFor="genre" galat={errors.genre}>
                        <select id="genre" value={data.genre} onChange={(e) => setData('genre', e.target.value)} className="pd-input">
                            <option value="">Pilih genre</option>
                            <option value="Horror">Horror</option>
                            <option value="Romantis">Romantis</option>
                            <option value="Fantasi">Fantasi</option>
                            <option value="Komedi">Komedi</option>
                            <option value="Lainnya">Lainnya</option>
                        </select>
                    </Medan>
                )}

                <Medan label={labelSumber} htmlFor="sumber" galat={errors.sumber}>
                    <input
                        id="sumber"
                        type="text"
                        value={data.sumber}
                        onChange={(e) => setData('sumber', e.target.value)}
                        placeholder={isNonFiksi ? 'Contoh: buku "Sapiens" oleh Yuval Noah Harari' : 'Contoh: hasil wawancara, pengamatan langsung, dll'}
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Gambar sampul" htmlFor="gambar" petunjuk="(opsional, maks 2 MB)" galat={errors.gambar}>
                    <div className="pd-unggah">
                        <div className="pratinjau">{preview ? <img src={preview} alt="Pratinjau gambar" /> : <span>Belum ada gambar</span>}</div>
                        <input id="gambar" type="file" accept="image/*" onChange={pilihGambar} className="pd-input" />
                    </div>
                </Medan>

                <Medan label="Isi artikel" galat={errors.isi_artikel}>
                    <div className="pd-editor">
                        <EditorKonten
                            value={data.isi_artikel}
                            onChange={(html) => setData('isi_artikel', html)}
                            placeholder="Tulis isi artikelmu di sini... (minimal 50 karakter)"
                        />
                    </div>
                    <p className="pd-hint" style={{ margin: '6px 0 0' }}>
                        {panjangTeks.toLocaleString('id-ID')} karakter
                    </p>
                </Medan>

                <BarSimpan processing={processing} onDraft={() => kirim('draft')} onKirim={() => kirim('submit')} />
            </form>
        </>
    );
}
