import Avatar from '@/Components/Avatar';
import { JudulHalaman } from '@/Components/Redaksi';
import PendigiLayout from '@/Layouts/PendigiLayout';
import { PageProps } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { ChangeEvent, useRef, useState } from 'react';
import CropFotoModal from './Partials/CropFotoModal';
import DeleteUserForm from './Partials/DeleteUserForm';
import PengajuanPublisherForm, { PengajuanTerakhir } from './Partials/PengajuanPublisherForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

const ROLE_TAG: Record<string, { kelas: string; label: string }> = {
    admin: { kelas: 'no', label: 'Admin' },
    publisher: { kelas: 'biru', label: 'Publisher' },
    reader: { kelas: '', label: 'Reader' },
};

export default function Edit({
    mustVerifyEmail,
    status,
    pengajuan,
}: PageProps<{
    mustVerifyEmail: boolean;
    status?: string;
    pengajuan: PengajuanTerakhir | null;
}>) {
    const user = usePage().props.auth.user;
    const tag = ROLE_TAG[user.role] ?? ROLE_TAG.reader;

    const inputFoto = useRef<HTMLInputElement>(null);
    const [fileFoto, setFileFoto] = useState<File | null>(null);
    const [mengunggah, setMengunggah] = useState(false);
    const [fotoError, setFotoError] = useState<string | undefined>();

    const pilihFoto = (e: ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        e.target.value = ''; // supaya memilih file yang sama dua kali tetap memicu event
        if (!f) return;
        if (!f.type.startsWith('image/')) {
            setFotoError('File harus berupa gambar.');
            return;
        }
        if (f.size > 10 * 1024 * 1024) {
            setFotoError('Ukuran foto terlalu besar (maks 10 MB).');
            return;
        }
        setFotoError(undefined);
        setFileFoto(f);
    };

    const simpanFoto = (blob: Blob) => {
        const berkas = new File([blob], 'foto-profil.jpg', { type: 'image/jpeg' });
        router.post(
            route('profile.foto'),
            { foto: berkas },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setMengunggah(true),
                onFinish: () => setMengunggah(false),
                onSuccess: () => {
                    setFileFoto(null);
                    setFotoError(undefined);
                },
                onError: (errs) => setFotoError(errs.foto ?? 'Gagal mengunggah foto.'),
            },
        );
    };

    const hapusFoto = () => {
        if (confirm('Hapus foto profil?')) {
            router.delete(route('profile.foto.destroy'), { preserveScroll: true });
        }
    };

    return (
        <PendigiLayout>
            <Head title="Profil" />

            <JudulHalaman judul="Profil Akun" sub="Atur identitas, foto, dan keamanan akunmu." />

            <div className="pd-cols aside-dulu">
                <section style={{ minWidth: 0 }}>
                    <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} />
                    <PengajuanPublisherForm pengajuan={pengajuan} />
                    <UpdatePasswordForm />
                    <DeleteUserForm />
                </section>

                <aside>
                    {/* Ringkasan akun dan foto profil */}
                    <div className="pd-profil">
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <Avatar nama={user.nama_lengkap} foto={user.foto_profil} size={96} />
                        </div>
                        <p className="nama">{user.nama_lengkap}</p>
                        <p className="surel">{user.email}</p>
                        <span className={`pd-tag ${tag.kelas}`}>{tag.label}</span>
                        {user.kode_id && (
                            <p className="surel" style={{ marginTop: 12 }}>
                                ID {tag.label}:{' '}
                                <strong style={{ color: 'var(--ink, #1d1a1c)', letterSpacing: '0.04em', userSelect: 'all' }}>{user.kode_id}</strong>
                                <br />
                                <small>Login bisa memakai ID atau email</small>
                            </p>
                        )}

                        <div className="tombol">
                            <button type="button" className="pd-btn" onClick={() => inputFoto.current?.click()}>
                                {user.foto_profil ? 'Ganti foto' : 'Tambah foto'}
                            </button>
                            {user.foto_profil && (
                                <button type="button" className="pd-btn no" onClick={hapusFoto}>
                                    Hapus foto
                                </button>
                            )}
                        </div>

                        {!fileFoto && fotoError && (
                            <p className="pd-galat" style={{ marginTop: 10 }}>
                                {fotoError}
                            </p>
                        )}
                        <input ref={inputFoto} type="file" accept="image/jpeg,image/png,image/webp" onChange={pilihFoto} className="hidden" />
                    </div>
                </aside>
            </div>

            <CropFotoModal
                file={fileFoto}
                onClose={() => {
                    setFileFoto(null);
                    setFotoError(undefined);
                }}
                onSave={simpanFoto}
                processing={mengunggah}
                error={fotoError}
            />
        </PendigiLayout>
    );
}
