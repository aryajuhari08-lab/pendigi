import { useLayoutEffect } from 'react';

// Elemen yang muncul pelan (fade dan naik sedikit) saat pertama kali terlihat di layar.
const PILIHAN = '.pd-kartu, .pd-sec, .pd-land-fitur > div, .pd-land-langkah li, .pd-land-angka li, .pd-land-cta';

export default function useMuncul() {
    useLayoutEffect(() => {
        if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
        // Pengguna yang meminta "kurangi gerakan" tidak diberi efek apa pun
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const io = new IntersectionObserver(
            (daftar) => {
                for (const e of daftar) {
                    if (!e.isIntersecting) continue;
                    const el = e.target as HTMLElement;
                    io.unobserve(el);
                    el.classList.add('tampil');

                    // Setelah selesai, kelas dilepas supaya gaya hover biasa kembali bekerja
                    let beres = false;
                    const akhiri = () => {
                        if (beres) return;
                        beres = true;
                        el.classList.remove('pd-muncul', 'tampil');
                        el.style.removeProperty('--tunda');
                    };
                    el.addEventListener('transitionend', (ev) => {
                        if (ev.target === el && ev.propertyName === 'opacity') akhiri();
                    });
                    window.setTimeout(akhiri, 1500);
                }
            },
            { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
        );

        const pasang = () => {
            document.querySelectorAll<HTMLElement>(PILIHAN).forEach((el) => {
                if (el.dataset.muncul) return;
                el.dataset.muncul = '1';
                // Anak-anak sejenis muncul berurutan (maksimal 5 langkah tunda)
                const saudara = Array.from(el.parentElement?.children ?? []).filter((x) => x.matches(PILIHAN));
                el.style.setProperty('--tunda', `${Math.min(saudara.indexOf(el), 5) * 70}ms`);
                el.classList.add('pd-muncul');
                io.observe(el);
            });
        };

        pasang();
        // Konten yang muncul belakangan (hasil filter, pencarian, halaman berikutnya) ikut dipasangi
        let rafId = 0;
        const mo = new MutationObserver(() => {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(pasang);
        });
        mo.observe(document.body, { childList: true, subtree: true });

        return () => {
            cancelAnimationFrame(rafId);
            mo.disconnect();
            io.disconnect();
        };
    }, []);
}
