import { Medan } from '@/Components/Formulir';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout judul="Lupa password?" sub="Masukkan email akunmu. Kami kirim tautan untuk membuat password baru.">
            <Head title="Lupa Password" />

            {status && (
                <div className="pd-flash" role="status">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="pd-formkol">
                <Medan label="Email" htmlFor="email" galat={errors.email}>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoFocus
                        onChange={(e) => setData('email', e.target.value)}
                        className="pd-input"
                    />
                </Medan>

                <div className="pd-auth-aksi">
                    <Link href={route('login')} className="pd-tautan">
                        Kembali ke halaman masuk
                    </Link>
                    <button type="submit" disabled={processing} className="pd-btn solid">
                        Kirim tautan reset
                    </button>
                </div>
            </form>
        </GuestLayout>
    );
}
