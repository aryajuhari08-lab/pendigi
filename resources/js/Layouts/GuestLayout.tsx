import { Link } from '@inertiajs/react';
import LogoPendigi from '../Components/LogoPendigi';
import { PropsWithChildren } from 'react';

// Kerangka halaman masuk/daftar: logo di atas, kartu di tengah.
export default function GuestLayout({ judul, sub, children }: PropsWithChildren<{ judul?: string; sub?: string }>) {
    return (
        <div className="pd-page pd-auth">
            <Link href="/" className="pd-brand">
                <div className="pd-mark" aria-hidden="true">
                    <LogoPendigi />
                </div>
                <div>
                    <b>Pendigi</b>
                    <small>Pena Digital</small>
                </div>
            </Link>

            <main className="pd-auth-kartu">
                {judul && <h1>{judul}</h1>}
                {sub && <p className="sub">{sub}</p>}
                {children}
            </main>
        </div>
    );
}
