// Ikon garis sederhana yang mengikuti warna teks (currentColor). Dipakai di tombol suka, simpan, rating, dan statistik.
const dasar = {
    className: 'pd-ikon',
    viewBox: '0 0 24 24',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
};

export function IkonHati({ terisi = false }: { terisi?: boolean }) {
    return (
        <svg {...dasar} fill={terisi ? 'currentColor' : 'none'}>
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
        </svg>
    );
}

export function IkonBintang({ terisi = false }: { terisi?: boolean }) {
    return (
        <svg {...dasar} fill={terisi ? 'currentColor' : 'none'}>
            <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21.1 7 14.2 2 9.3l6.9-1z" />
        </svg>
    );
}

export function IkonBookmark({ terisi = false }: { terisi?: boolean }) {
    return (
        <svg {...dasar} fill={terisi ? 'currentColor' : 'none'}>
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
    );
}

export function IkonMata() {
    return (
        <svg {...dasar} fill="none">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

export function IkonDaftar() {
    return (
        <svg {...dasar} fill="none">
            <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        </svg>
    );
}
