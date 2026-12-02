import FormArtikel, { KategoriOption } from '@/Components/Penulis/FormArtikel';
import HalamanPenulis from '@/Components/Penulis/HalamanPenulis';
import { Head } from '@inertiajs/react';

export default function Create({ kategori }: { kategori: KategoriOption[] }) {
    return (
        <HalamanPenulis judul="Tulis Artikel" sub="Simpan sebagai draf dulu, atau langsung kirim untuk ditinjau admin." kembali={{ href: route('dashboard'), label: 'Kembali ke dashboard' }}>
            <Head title="Tulis Artikel" />
            <FormArtikel kategori={kategori} />
        </HalamanPenulis>
    );
}
