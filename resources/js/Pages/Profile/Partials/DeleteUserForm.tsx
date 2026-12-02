import { Medan, PanelForm } from '@/Components/Formulir';
import Modal from '@/Components/Modal';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

export default function DeleteUserForm() {
    const [confirming, setConfirming] = useState(false);
    const passwordInput = useRef<HTMLInputElement>(null);

    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({
        password: '',
    });

    const closeModal = () => {
        setConfirming(false);
        clearErrors();
        reset();
    };

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    return (
        <PanelForm
            judul="Hapus akun"
            keterangan="Setelah akun dihapus, semua data dan tulisan milikmu ikut terhapus permanen dan tidak bisa dikembalikan."
            bahaya
        >
            <button type="button" className="pd-btn solid" onClick={() => setConfirming(true)}>
                Hapus akun saya
            </button>

            <Modal show={confirming} onClose={closeModal} maxWidth="md" redaksi>
                <form onSubmit={deleteUser} className="pd-dm">
                    <div className="kep">
                        <div style={{ minWidth: 0 }}>
                            <p className="jenis">Tindakan permanen</p>
                            <h3>Yakin hapus akun?</h3>
                        </div>
                    </div>

                    <div className="badan">
                        <p style={{ margin: '0 0 16px', color: '#4a4447' }}>Semua data akunmu akan dihapus permanen. Masukkan password untuk mengonfirmasi.</p>
                        <Medan label="Password" htmlFor="hapus_password" galat={errors.password}>
                            <input
                                id="hapus_password"
                                ref={passwordInput}
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                autoFocus
                                className="pd-input"
                            />
                        </Medan>
                    </div>

                    <div className="kaki">
                        <button type="button" className="pd-btn" onClick={closeModal}>
                            Batal
                        </button>
                        <button type="submit" disabled={processing} className="pd-btn solid">
                            Hapus akun
                        </button>
                    </div>
                </form>
            </Modal>
        </PanelForm>
    );
}
