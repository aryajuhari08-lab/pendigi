import { Medan, PanelForm } from '@/Components/Formulir';
import { useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, ReactNode } from 'react';

export interface PengajuanTerakhir {
    pengajuan_id: number;
    status: 'pending' | 'approved' | 'rejected';
    catatan_admin: string | null;
    created_at: string;
}

function formatTanggal(tanggal: string) {
    return new Date(tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function PengajuanPublisherForm({ pengajuan }: { pengajuan: PengajuanTerakhir | null }) {
    const user = usePage().props.auth.user;

    const { data, setData, post, processing, errors, reset } = useForm({
        portofolio_teks: '',
        portofolio_file: null as File | null,
    });

    // Admin tidak perlu mengajukan
    if (user.role === 'admin') return null;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('profile.pengajuan'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    let isi: ReactNode;

    if (user.role === 'publisher') {
        isi = (
            <div className="pd-kutip">
                Kamu sudah menjadi <strong>Publisher</strong>. Kamu bisa menulis artikel dan cerita dari Dashboard.
            </div>
        );
    } else if (pengajuan?.status === 'pending') {
        isi = (
            <div className="pd-kutip">
                Pengajuanmu dikirim pada {formatTanggal(pengajuan.created_at)} dan <strong>sedang menunggu ditinjau admin</strong>. Kamu akan menjadi Publisher begitu
                disetujui.
            </div>
        );
    } else {
        isi = (
            <form onSubmit={submit} className="pd-formkol">
                {pengajuan?.status === 'rejected' && (
                    <div className="pd-catatan">
                        <b>Pengajuan sebelumnya ditolak</b>
                        {pengajuan.catatan_admin && <p>Catatan admin: {pengajuan.catatan_admin}</p>}
                        <p>Kamu boleh mengajukan lagi dengan data yang diperbarui.</p>
                    </div>
                )}

                <Medan label="Bio dan pengalaman menulis" htmlFor="portofolio_teks" galat={errors.portofolio_teks}>
                    <textarea
                        id="portofolio_teks"
                        value={data.portofolio_teks}
                        onChange={(e) => setData('portofolio_teks', e.target.value)}
                        rows={5}
                        maxLength={2000}
                        placeholder="Ceritakan dirimu dan pengalaman menulismu: pernah menulis di mading, blog, lomba, dan sebagainya. Kamu juga bisa menempel link karyamu di sini."
                        className="pd-input"
                    />
                    <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>{data.portofolio_teks.length} / 2000 karakter</p>
                </Medan>

                <Medan label="File portofolio" htmlFor="portofolio_file" petunjuk="(opsional, PDF/DOC/DOCX, maks 2 MB)" galat={errors.portofolio_file}>
                    <input
                        id="portofolio_file"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setData('portofolio_file', e.target.files?.[0] ?? null)}
                        className="pd-input"
                    />
                </Medan>

                <div>
                    <button type="submit" disabled={processing} className="pd-btn solid" style={{ padding: '8px 20px' }}>
                        Kirim pengajuan
                    </button>
                </div>
            </form>
        );
    }

    return (
        <PanelForm judul="Daftar jadi Publisher" keterangan="Publisher bisa menulis artikel dan cerita di Pendigi. Pengajuanmu ditinjau admin terlebih dahulu.">
            {isi}
        </PanelForm>
    );
}
