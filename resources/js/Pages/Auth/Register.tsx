import { Medan } from '@/Components/Formulir';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        nama_lengkap: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    return (
        <GuestLayout judul="Buat akun Pendigi" sub="Gratis. Baca, simpan, dan beri komentar di artikel dan cerita.">
            <Head title="Daftar" />

            <form onSubmit={submit} className="pd-formkol">
                <Medan label="Nama lengkap" htmlFor="nama_lengkap" galat={errors.nama_lengkap}>
                    <input
                        id="nama_lengkap"
                        value={data.nama_lengkap}
                        autoComplete="name"
                        autoFocus
                        onChange={(e) => setData('nama_lengkap', e.target.value)}
                        required
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Email" htmlFor="email" galat={errors.email}>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        autoComplete="username"
                        placeholder="nama@gmail.com"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Password" htmlFor="password" galat={errors.password}>
                    <input
                        id="password"
                        type="password"
                        value={data.password}
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Konfirmasi password" htmlFor="password_confirmation" galat={errors.password_confirmation}>
                    <input
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        autoComplete="new-password"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                        className="pd-input"
                    />
                </Medan>

                <p className="pd-auth-info" style={{ margin: 0 }}>
                    Akun baru otomatis menjadi Reader. Ingin menulis? Ajukan diri sebagai Publisher dari halaman profil setelah masuk.
                </p>

                <div className="pd-auth-aksi">
                    <Link href={route('login')} className="pd-tautan">
                        Sudah punya akun?
                    </Link>
                    <button type="submit" disabled={processing} className="pd-btn solid">
                        Daftar
                    </button>
                </div>
            </form>
        </GuestLayout>
    );
}
