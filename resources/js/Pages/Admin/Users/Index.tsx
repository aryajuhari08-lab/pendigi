import Avatar from '@/Components/Avatar';
import { Bar, HalamanAdmin, KotakKosong } from '@/Components/AdminUI';
import { Head, router } from '@inertiajs/react';

interface UserItem {
    user_id: number;
    nama_lengkap: string;
    email: string;
    kode_id: string | null;
    role: string;
    foto_profil: string | null;
    created_at: string;
}

const ROLE_KELAS: Record<string, string> = { admin: 'r-admin', publisher: 'r-publisher', reader: 'r-reader' };

export default function Index({ users }: { users: UserItem[] }) {
    const handleRoleChange = (userId: number, role: string) => {
        router.put(route('admin.users.role', userId), { role });
    };

    const handleDelete = (userId: number, nama: string) => {
        if (confirm(`Hapus user "${nama}"? Tindakan ini tidak bisa dibatalkan.`)) {
            router.delete(route('admin.users.destroy', userId));
        }
    };

    return (
        <HalamanAdmin judul="Kelola User" sub="Ubah peran akun atau hapus akun yang tidak diperlukan.">
            <Head title="Kelola User" />

            <Bar kiri={`${users.length} akun terdaftar`} />

            {users.length === 0 ? (
                <KotakKosong teks="Belum ada user." />
            ) : (
                <div className="pd-panel rapat">
                    <div className="pd-tabel-bungkus">
                        <table className="pd-tabel">
                            <thead>
                                <tr>
                                    <th>Nama</th>
                                    <th>ID</th>
                                    <th>Email</th>
                                    <th>Peran</th>
                                    <th>Terdaftar</th>
                                    <th className="kanan">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.user_id}>
                                        <td>
                                            <div className="flex items-center gap-3" style={{ fontWeight: 700 }}>
                                                <Avatar nama={user.nama_lengkap} foto={user.foto_profil} size={32} />
                                                <span>{user.nama_lengkap}</span>
                                            </div>
                                        </td>
                                        <td style={{ whiteSpace: 'nowrap', fontWeight: 700 }}>
                                            {user.kode_id ?? <span className="redup">–</span>}
                                        </td>
                                        <td className="redup">{user.email}</td>
                                        <td>
                                            <select
                                                value={user.role}
                                                onChange={(e) => handleRoleChange(user.user_id, e.target.value)}
                                                aria-label={`Peran ${user.nama_lengkap}`}
                                                className={`pd-input kecil ${ROLE_KELAS[user.role] ?? 'r-reader'}`}
                                            >
                                                <option value="admin">Admin</option>
                                                <option value="publisher">Publisher</option>
                                                <option value="reader">Reader</option>
                                            </select>
                                        </td>
                                        <td className="redup" style={{ whiteSpace: 'nowrap' }}>
                                            {new Date(user.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td>
                                            <div className="sel-aksi">
                                                <button type="button" className="pd-btn kecil no" onClick={() => handleDelete(user.user_id, user.nama_lengkap)}>
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </HalamanAdmin>
    );
}
