import FormArtikel, { ArtikelData, KategoriOption } from '@/Components/Penulis/FormArtikel';
import HalamanPenulis from '@/Components/Penulis/HalamanPenulis';
import { Head } from '@inertiajs/react';

export default function Edit({ artikel, kategori }: { artikel: ArtikelData; kategori: KategoriOption[] }) {
    return (
        <HalamanPenulis judul="Edit Artikel" sub="Perbaiki tulisanmu, lalu simpan sebagai draf atau kirim ulang untuk ditinjau." kembali={{ href: route('dashboard'), label: 'Kembali ke dashboard' }}>
            <Head title="Edit Artikel" />
            <FormArtikel kategori={kategori} artikel={artikel} />
        </HalamanPenulis>
    );
}
