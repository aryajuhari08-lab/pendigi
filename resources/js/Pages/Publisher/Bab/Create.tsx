import FormBab from '@/Components/Penulis/FormBab';
import HalamanPenulis from '@/Components/Penulis/HalamanPenulis';
import { Head } from '@inertiajs/react';

interface CeritaRingkas {
    cerita_id: number;
    judul_cerita: string;
}

export default function Create({ cerita, nomorBerikutnya }: { cerita: CeritaRingkas; nomorBerikutnya: number }) {
    return (
        <HalamanPenulis
            judul="Tulis Bab Baru"
            sub={`${cerita.judul_cerita} · Bab ${nomorBerikutnya}`}
            kembali={{ href: route('publisher.cerita.kelola', cerita.cerita_id), label: 'Kembali ke kelola cerita' }}
        >
            <Head title={`Tulis Bab - ${cerita.judul_cerita}`} />
            <FormBab ceritaId={cerita.cerita_id} judulCerita={cerita.judul_cerita} nomorBerikutnya={nomorBerikutnya} />
        </HalamanPenulis>
    );
}
