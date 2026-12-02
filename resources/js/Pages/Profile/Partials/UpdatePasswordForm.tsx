import { Medan, PanelForm, Tersimpan } from '@/Components/Formulir';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef } from 'react';

export default function UpdatePasswordForm() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <PanelForm judul="Ganti password" keterangan="Pakai password yang panjang dan sulit ditebak supaya akunmu aman.">
            <form onSubmit={updatePassword} className="pd-formkol">
                <Medan label="Password saat ini" htmlFor="current_password" galat={errors.current_password}>
                    <input
                        id="current_password"
                        ref={currentPasswordInput}
                        type="password"
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        autoComplete="current-password"
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Password baru" htmlFor="password" galat={errors.password}>
                    <input
                        id="password"
                        ref={passwordInput}
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
                        className="pd-input"
                    />
                </Medan>

                <Medan label="Konfirmasi password baru" htmlFor="password_confirmation" galat={errors.password_confirmation}>
                    <input
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        className="pd-input"
                    />
                </Medan>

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
