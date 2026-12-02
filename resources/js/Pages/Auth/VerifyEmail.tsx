import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <GuestLayout judul="Verifikasi email" sub="Terima kasih sudah mendaftar. Klik tautan yang kami kirim ke emailmu untuk memverifikasi akun. Belum menerima emailnya? Kami bisa kirim ulang.">
            <Head title="Verifikasi Email" />

            {status === 'verification-link-sent' && (
                <div className="pd-flash" role="status">
                    Tautan verifikasi baru sudah dikirim ke email yang kamu pakai saat mendaftar.
                </div>
            )}

            <form onSubmit={submit}>
                <div className="pd-auth-aksi">
                    <button type="submit" disabled={processing} className="pd-btn solid">
                        Kirim ulang email verifikasi
                    </button>
                    <Link href={route('logout')} method="post" as="button" className="pd-tautan">
                        Keluar
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
