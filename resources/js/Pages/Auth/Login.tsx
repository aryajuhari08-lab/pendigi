import { Medan } from '@/Components/Formulir';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Login({ status, canResetPassword }: { status?: string; canResetPassword: boolean }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <GuestLayout judul="Masuk ke Pendigi" sub="Lanjutkan membaca dan menulis.">
            <Head title="Masuk" />

            {status && (
                <div className="pd-flash" role="status">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="pd-formkol">
                <Medan label="Email atau ID" htmlFor="email" galat={errors.email}>
                    <input
                        id="email"
                        type="text"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        placeholder="Email, atau ID untuk Admin/Publisher"
                        autoFocus
                        onChange={(e) => setData('email', e.target.value)}
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Password" htmlFor="password" galat={errors.password}>
                    <input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="current-password"
                        onChange={(e) => setData('password', e.target.value)}
                        className="pd-input"
                    />
                </Medan>

                <label className="pd-check">
                    <input type="checkbox" name="remember" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} />
                    Ingat saya
                </label>

                <div className="pd-auth-aksi">
                    {canResetPassword ? (
                        <Link href={route('password.request')} className="pd-tautan">
                            Lupa password?
                        </Link>
                    ) : (
                        <span />
                    )}
                    <button type="submit" disabled={processing} className="pd-btn solid">
                        Masuk
                    </button>
                </div>
            </form>

            <p className="pd-auth-info">
                Belum punya akun?{' '}
                <Link href={route('register')} className="pd-link">
                    Daftar
                </Link>
            </p>
        </GuestLayout>
    );
}
