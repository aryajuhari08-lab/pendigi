import EditorKonten from '@/Components/EditorKonten';
import { Medan } from '@/Components/Formulir';
import { BarSimpan, CatatanDitolak } from '@/Components/Penulis/HalamanPenulis';
import StatusTag from '@/Components/StatusTag';
import { useForm } from '@inertiajs/react';

export interface BabData {
    bab_id: number;
    nomor_bab: number;
    judul_bab: string;
    isi_bab: string;
    status: 'draft' | 'pending_review' | 'published' | 'rejected';
    catatan_admin: string | null;
}

// Formulir tulis dan edit bab. Kalau `bab` diberikan, mode edit; kalau tidak, bab baru bernomor `nomorBerikutnya`.
export default function FormBab({
    ceritaId,
    judulCerita,
    nomorBerikutnya,
    bab,
}: {
    ceritaId: number;
    judulCerita: string;
    nomorBerikutnya?: number;
    bab?: BabData;
}) {
    const edit = bab !== undefined;

    const { data, setData, post, put, transform, processing, errors } = useForm({
        judul_bab: bab?.judul_bab ?? '',
        isi_bab: bab?.isi_bab ?? '',
        aksi: 'draft' as 'draft' | 'submit',
    });

    const kirim = (aksi: 'draft' | 'submit') => {
        // `aksi` diisi lewat transform supaya ikut terkirim di request yang sama. Tidak ada upload file, jadi PUT biasa aman.
        transform((d) => ({ ...d, aksi }));
        if (edit) put(route('publisher.bab.update', bab.bab_id));
        else post(route('publisher.bab.store', ceritaId));
    };

    const panjangTeks = data.isi_bab.replace(/<[^>]*>/g, '').trim().length;
    const nomor = edit ? bab.nomor_bab : nomorBerikutnya;

    return (
        <>
            {bab?.status === 'rejected' && <CatatanDitolak jenis="Bab" catatan={bab.catatan_admin} />}

            <form className="pd-panel pd-formkol" style={{ gap: 20 }} onSubmit={(e) => e.preventDefault()}>
                <div className="pd-formkep">
                    <StatusTag status={bab?.status ?? 'draft'} />
                    <span>
                        {judulCerita} · Bab {nomor}
                    </span>
                </div>

                {edit && (
                    <div className="pd-kutip">
                        Bab yang sudah tayang pun, kalau diedit dan dikirim ulang, berstatus Ditinjau dan perlu ditinjau admin lagi sebelum tampil ke publik.
                    </div>
                )}

                <Medan label="Judul bab" htmlFor="judul_bab" galat={errors.judul_bab}>
                    <input
                        id="judul_bab"
                        type="text"
                        value={data.judul_bab}
                        onChange={(e) => setData('judul_bab', e.target.value)}
                        placeholder="Judul bab..."
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Isi bab" galat={errors.isi_bab}>
                    <div className="pd-editor">
                        <EditorKonten
                            value={data.isi_bab}
                            onChange={(html) => setData('isi_bab', html)}
                            placeholder="Tulis isi bab di sini... (minimal 20 karakter)"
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
