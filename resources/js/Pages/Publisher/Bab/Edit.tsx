import FormBab, { BabData } from '@/Components/Penulis/FormBab';
import HalamanPenulis from '@/Components/Penulis/HalamanPenulis';
import { Head } from '@inertiajs/react';

interface CeritaRingkas {
    cerita_id: number;
    judul_cerita: string;
}

export default function Edit({ bab, cerita }: { bab: BabData; cerita: CeritaRingkas }) {
    return (
        <HalamanPenulis
            judul="Edit Bab"
            sub={`${cerita.judul_cerita} · Bab ${bab.nomor_bab}`}
            kembali={{ href: route('publisher.cerita.kelola', cerita.cerita_id), label: 'Kembali ke kelola cerita' }}
        >
            <Head title={`Edit Bab - ${cerita.judul_cerita}`} />
            <FormBab ceritaId={cerita.cerita_id} judulCerita={cerita.judul_cerita} bab={bab} />
        </HalamanPenulis>
    );
}
