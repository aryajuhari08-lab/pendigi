import FormCerita from '@/Components/Penulis/FormCerita';
import HalamanPenulis from '@/Components/Penulis/HalamanPenulis';
import { Head } from '@inertiajs/react';

export default function Create({ genreOptions }: { genreOptions: string[] }) {
    return (
        <HalamanPenulis judul="Tulis Cerita" sub="Isi info ceritanya dulu. Bab-babnya ditambahkan setelah cerita tersimpan." kembali={{ href: route('dashboard'), label: 'Kembali ke dashboard' }}>
            <Head title="Tulis Cerita Baru" />
            <FormCerita genreOptions={genreOptions} />
        </HalamanPenulis>
    );
}
