import Avatar from '@/Components/Avatar';
import LogoPendigi from '../Components/LogoPendigi';
import useMuncul from '../utils/useMuncul';
import Lonceng from '@/Components/Lonceng';
import { User } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useEffect, useRef, useState } from 'react';

interface PropsLayout {
    auth: { user: User | null };
    flash?: { success?: string; error?: string };
}

function MenuAkun({ user }: { user: User }) {
    const [buka, setBuka] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    // Tutup kalau klik di luar atau menekan Escape
    useEffect(() => {
        if (!buka) return;
        const klikLuar = (e: MouseEvent) => {
            if (!ref.current?.contains(e.target as Node)) setBuka(false);
        };
        const tekan = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setBuka(false);
        };
        document.addEventListener('mousedown', klikLuar);
        document.addEventListener('keydown', tekan);
        return () => {
            document.removeEventListener('mousedown', klikLuar);
            document.removeEventListener('keydown', tekan);
        };
    }, [buka]);

    return (
        <div className="pd-akun" ref={ref}>
            <button type="button" className="pd-akun-btn" aria-expanded={buka} aria-haspopup="menu" onClick={() => setBuka((v) => !v)}>
                <Avatar nama={user.nama_lengkap} foto={user.foto_profil} size={32} />
                <span className="nama">{user.nama_lengkap}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>

            {buka && (
                <div className="pd-menu" role="menu">
                    <Link href={route('profile.edit')} role="menuitem">
                        Profil saya
                    </Link>
                    <hr />
                    <Link href={route('logout')} method="post" as="button" role="menuitem">
                        Keluar
                    </Link>
                </div>
            )}
        </div>
    );
}

// Kerangka halaman desain Redaksi: masthead, menu, isi, dan kaki halaman.
// Dipakai pengunjung (belum login) maupun user yang login, jadi `user` bisa null.
export default function PendigiLayout({ children }: PropsWithChildren) {
    useMuncul();
    const { auth, flash } = usePage().props as unknown as PropsLayout;
    const user = auth.user;
    const staf = user?.role === 'admin' || user?.role === 'publisher';

    const nav = [
        ...(staf
            ? [{ nama: 'Dashboard', href: route('dashboard'), aktif: route().current('dashboard') || route().current('admin.*') || route().current('publisher.*') }]
            : []),
        { nama: 'Artikel', href: route('home'), aktif: route().current('home') || route().current('artikel.*') },
        { nama: 'Fiksi', href: route('cerita.index'), aktif: route().current('cerita.*') },
        ...(user ? [{ nama: 'Pustaka', href: route('pustaka.index'), aktif: route().current('pustaka.*') }] : []),
    ];

    const kaki = !user ? 'Portal informasi dan fiksi' : user.role === 'admin' ? 'Panel admin' : user.role === 'publisher' ? 'Area penulis' : 'Pembaca';
    const pesan = flash?.error ?? flash?.success;

    return (
        <div className="pd-page">
            <a className="pd-skip" href="#isi">
                Lewati ke konten
            </a>

            <header className="pd-mast">
                <div className="pd-in">
                    <div className="pd-mast-top">
                        <Link href="/" className="pd-brand">
                            <div className="pd-mark" aria-hidden="true">
                                <LogoPendigi />
                            </div>
                            <div>
                                <b>Pendigi</b>
                                <small>Pena Digital</small>
                            </div>
                        </Link>
                        <div className="pd-tools">
                            {user ? (
                                <>
                                    <Lonceng />
                                    <MenuAkun user={user} />
                                </>
                            ) : (
                                <>
                                    <Link href={route('login')} className="pd-btn">
                                        Masuk
                                    </Link>
                                    <Link href={route('register')} className="pd-btn solid">
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                    <nav className="pd-nav" aria-label="Menu utama">
                        {nav.map((n) => (
                            <Link key={n.nama} href={n.href} className={n.aktif ? 'on' : ''} aria-current={n.aktif ? 'page' : undefined}>
                                {n.nama}
                            </Link>
                        ))}
                    </nav>
                </div>
            </header>

            <main className="pd-in pd-main" id="isi">
                {pesan && (
                    <div role="status" className={`pd-flash${flash?.error ? ' no' : ''}`}>
                        {pesan}
                    </div>
                )}
                {children}
            </main>

            <footer className="pd-foot">
                <div className="pd-in">
                    <span>Pendigi · Pena Digital</span>
                    <span>{kaki}</span>
                </div>
            </footer>
        </div>
    );
}
