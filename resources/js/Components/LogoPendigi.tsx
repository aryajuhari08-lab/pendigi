// Tanda logo Pendigi: empat baris tulisan dengan berlian magenta sebagai mata pena.
// Warna sama dengan --ink dan --accent di pendigi.css.
export default function LogoPendigi({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="8 10 48 50" role="img" aria-label="Logo Pendigi" xmlns="http://www.w3.org/2000/svg">
            <g fill="#1d1a1c">
                <rect x="10" y="12" width="44" height="7" rx="3.5" />
                <rect x="10" y="24" width="44" height="7" rx="3.5" />
                <rect x="10" y="36" width="30" height="7" rx="3.5" />
                <rect x="10" y="48" width="16" height="7" rx="3.5" />
            </g>
            <path fill="#a3235a" d="M35 45L41.5 51.5L35 58L28.5 51.5Z" />
        </svg>
    );
}
