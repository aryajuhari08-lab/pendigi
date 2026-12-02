import FormCerita, { CeritaData } from '@/Components/Penulis/FormCerita';
import HalamanPenulis from '@/Components/Penulis/HalamanPenulis';
import { Head } from '@inertiajs/react';

export default function Edit({ cerita, genreOptions }: { cerita: CeritaData; genreOptions: string[] }) {
    return (
        <HalamanPenulis
            judul="Edit Info Cerita"
            sub={cerita.judul_cerita}
            kembali={{ href: route('publisher.cerita.kelola', cerita.cerita_id), label: 'Kembali ke kelola cerita' }}
        >
            <Head title={`Edit - ${cerita.judul_cerita}`} />
            <FormCerita genreOptions={genreOptions} cerita={cerita} />
        </HalamanPenulis>
    );
}
