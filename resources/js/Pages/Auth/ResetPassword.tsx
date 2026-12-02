import { Medan } from '@/Components/Formulir';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    return (
        <GuestLayout judul="Buat password baru" sub="Pilih password yang panjang dan sulit ditebak.">
            <Head title="Reset Password" />

            <form onSubmit={submit} className="pd-formkol">
                <Medan label="Email" htmlFor="email" galat={errors.email}>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Password baru" htmlFor="password" galat={errors.password}>
                    <input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="new-password"
                        autoFocus
                        onChange={(e) => setData('password', e.target.value)}
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Konfirmasi password baru" htmlFor="password_confirmation" galat={errors.password_confirmation}>
                    <input
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        autoComplete="new-password"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        className="pd-input"
                    />
                </Medan>

                <div className="pd-auth-aksi" style={{ justifyContent: 'flex-end' }}>
                    <button type="submit" disabled={processing} className="pd-btn solid">
                        Simpan password baru
                    </button>
                </div>
            </form>
        </GuestLayout>
    );
}
