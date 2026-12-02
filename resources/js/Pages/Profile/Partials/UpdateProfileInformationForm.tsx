import { Medan, PanelForm, Tersimpan } from '@/Components/Formulir';
import { Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function UpdateProfileInformation({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        nama_lengkap: user.nama_lengkap,
        email: user.email,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'), { preserveScroll: true });
    };

    return (
        <PanelForm judul="Informasi profil" keterangan="Perbarui nama dan alamat email akunmu.">
            <form onSubmit={submit} className="pd-formkol">
                <Medan label="Nama lengkap" htmlFor="nama_lengkap" galat={errors.nama_lengkap}>
                    <input
                        id="nama_lengkap"
                        value={data.nama_lengkap}
                        onChange={(e) => setData('nama_lengkap', e.target.value)}
                        required
                        autoComplete="name"
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Email" htmlFor="email" galat={errors.email}>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoComplete="username"
                        className="pd-input"
                    />
                </Medan>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="pd-kutip">
                        Alamat email kamu belum terverifikasi.{' '}
                        <Link href={route('verification.send')} method="post" as="button" className="pd-tautan">
                            Kirim ulang email verifikasi.
                        </Link>
                        {status === 'verification-link-sent' && (
                            <p style={{ fontWeight: 700, color: 'var(--teal)' }}>Tautan verifikasi baru sudah dikirim ke emailmu.</p>
                        )}
                    </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <button type="submit" disabled={processing} className="pd-btn solid" style={{ padding: '8px 20px' }}>
                        Simpan
                    </button>
                    <Tersimpan tampil={recentlySuccessful} />
                </div>
            </form>
        </PanelForm>
    );
}
