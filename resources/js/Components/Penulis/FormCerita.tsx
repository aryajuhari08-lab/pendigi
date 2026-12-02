import { Medan } from '@/Components/Formulir';
import { BarSimpan, CatatanDitolak } from '@/Components/Penulis/HalamanPenulis';
import StatusTag from '@/Components/StatusTag';
import { useForm } from '@inertiajs/react';
import { ChangeEvent, useState } from 'react';

const RATING_USIA_OPTIONS = [
    { value: 'semua_umur', label: 'Semua umur' },
    { value: 'remaja', label: 'Remaja' },
    { value: 'dewasa', label: 'Dewasa' },
];

export interface CeritaData {
    cerita_id: number;
    judul_cerita: string;
    sinopsis: string;
    genre: string;
    tag: string | null;
    sampul: string | null;
    rating_usia: 'semua_umur' | 'remaja' | 'dewasa';
    status: 'draft' | 'pending_review' | 'published' | 'rejected';
    catatan_admin: string | null;
}

// Formulir info cerita (judul, sinopsis, genre, rating, tag, sampul). Kalau `cerita` diberikan, mode edit.
export default function FormCerita({ genreOptions, cerita }: { genreOptions: string[]; cerita?: CeritaData }) {
    const edit = cerita !== undefined;
    const [preview, setPreview] = useState<string | null>(cerita?.sampul ? `/storage/${cerita.sampul}` : null);

    const { data, setData, post, transform, processing, errors } = useForm({
        judul_cerita: cerita?.judul_cerita ?? '',
        sinopsis: cerita?.sinopsis ?? '',
        genre: cerita?.genre ?? genreOptions[0] ?? '',
        tag: cerita?.tag ?? '',
        rating_usia: cerita?.rating_usia ?? 'semua_umur',
        sampul: null as File | null,
        aksi: 'draft' as 'draft' | 'submit',
    });

    const pilihSampul = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData('sampul', file);
        if (file) setPreview(URL.createObjectURL(file));
    };

    const kirim = (aksi: 'draft' | 'submit') => {
        // `aksi` diisi lewat transform supaya ikut terkirim di request yang sama (setData bersifat async).
        // Ada upload sampul: saat edit dikirim sebagai POST + _method=put.
        if (edit) {
            transform((d) => ({ ...d, aksi, _method: 'put' }));
            post(route('publisher.cerita.update', cerita.cerita_id), { forceFormData: true });
        } else {
            transform((d) => ({ ...d, aksi }));
            post(route('publisher.cerita.store'), { forceFormData: true });
        }
    };

    return (
        <>
            {cerita?.status === 'rejected' && <CatatanDitolak jenis="Cerita" catatan={cerita.catatan_admin} />}

            <form className="pd-panel pd-formkol" style={{ gap: 20 }} onSubmit={(e) => e.preventDefault()}>
                {edit && (
                    <div className="pd-formkep">
                        <StatusTag status={cerita.status} />
                        <span>Cerita #{cerita.cerita_id}</span>
                    </div>
                )}

                {cerita?.status === 'published' && (
                    <div className="pd-kutip">
                        Cerita ini sudah tayang. Kalau kamu simpan sebagai draf, cerita akan disembunyikan dari publik sampai dikirim ulang dan disetujui admin lagi.
                    </div>
                )}

                <Medan label="Judul cerita" htmlFor="judul_cerita" galat={errors.judul_cerita}>
                    <input
                        id="judul_cerita"
                        type="text"
                        value={data.judul_cerita}
                        onChange={(e) => setData('judul_cerita', e.target.value)}
                        placeholder="Judul cerita..."
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Sinopsis" htmlFor="sinopsis" galat={errors.sinopsis}>
                    <textarea
                        id="sinopsis"
                        value={data.sinopsis}
                        onChange={(e) => setData('sinopsis', e.target.value)}
                        rows={5}
                        placeholder="Ceritakan garis besar ceritamu..."
                        className="pd-input"
                    />
                    <p className="pd-hint" style={{ margin: '4px 0 0' }}>
                        {data.sinopsis.length} / 2000 karakter
                    </p>
                </Medan>

                <div className="pd-form">
                    <Medan label="Genre" htmlFor="genre" galat={errors.genre}>
                        <select id="genre" value={data.genre} onChange={(e) => setData('genre', e.target.value)} className="pd-input">
                            {genreOptions.map((g) => (
                                <option key={g} value={g}>
                                    {g}
                                </option>
                            ))}
                        </select>
                    </Medan>

                    <Medan label="Rating usia" htmlFor="rating_usia" galat={errors.rating_usia}>
                        <select id="rating_usia" value={data.rating_usia} onChange={(e) => setData('rating_usia', e.target.value as typeof data.rating_usia)} className="pd-input">
                            {RATING_USIA_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </Medan>
                </div>

                <Medan label="Tag" htmlFor="tag" petunjuk="(opsional, pisahkan dengan koma)" galat={errors.tag}>
                    <input id="tag" type="text" value={data.tag} onChange={(e) => setData('tag', e.target.value)} placeholder="mis: teen_drama, friendship" className="pd-input" />
                </Medan>

                <Medan label="Sampul" htmlFor="sampul" petunjuk="(opsional, maks 2 MB)" galat={errors.sampul}>
                    <div className="pd-unggah">
                        <div className="pratinjau potret">{preview ? <img src={preview} alt="Pratinjau sampul" /> : <span>Belum ada sampul</span>}</div>
                        <input id="sampul" type="file" accept="image/*" onChange={pilihSampul} className="pd-input" />
                    </div>
                </Medan>

                <BarSimpan processing={processing} onDraft={() => kirim('draft')} onKirim={() => kirim('submit')} />
            </form>
        </>
    );
}
