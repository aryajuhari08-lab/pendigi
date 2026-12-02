import { Medan } from '@/Components/Formulir';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.confirm'), { onFinish: () => reset('password') });
    };

    return (
        <GuestLayout judul="Konfirmasi password" sub="Ini area yang aman. Masukkan password untuk melanjutkan.">
            <Head title="Konfirmasi Password" />

            <form onSubmit={submit} className="pd-formkol">
                <Medan label="Password" htmlFor="password" galat={errors.password}>
                    <input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoFocus
                        onChange={(e) => setData('password', e.target.value)}
                        className="pd-input"
                    />
                </Medan>

                <div className="pd-auth-aksi" style={{ justifyContent: 'flex-end' }}>
                    <button type="submit" disabled={processing} className="pd-btn solid">
                        Konfirmasi
                    </button>
                </div>
            </form>
        </GuestLayout>
    );
}
