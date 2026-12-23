'use client';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

// Vidéo d'accueil : l'image fixe s'affiche tout de suite, la vidéo la remplace quand elle est prête.
export default function Film() {
  const v = useRef(null), [src, setSrc] = useState(null), [pret, setPret] = useState(false), [arret, setArret] = useState(true);
  const choix = () => (matchMedia('(max-width: 1000px)').matches ? '/video/accueil-mobile.mp4' : '/video/accueil.mp4');
  useEffect(() => {
    const calme = matchMedia('(prefers-reduced-motion: reduce)'), petit = matchMedia('(max-width: 1000px)');
    if (!calme.matches && !navigator.connection?.saveData) { setSrc(choix()); setArret(false); }
    const taille = () => setSrc((s) => { if (s) setPret(false); return s && choix(); });
    const stop = () => { if (calme.matches) setArret(true); };
    petit.addEventListener('change', taille); calme.addEventListener('change', stop);
    return () => { petit.removeEventListener('change', taille); calme.removeEventListener('change', stop); };
  }, []);
  useEffect(() => {
    const x = v.current; if (!x) return;
    x.muted = true;
    if (arret) { x.pause(); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) x.play().catch(() => {}); else x.pause(); }, { threshold: 0.05 });
    o.observe(x); return () => o.disconnect();
  }, [src, arret]);
  return <><div className="film" aria-hidden="true"><picture><source media="(max-width: 1000px)" srcSet="/video/accueil-mobile.jpg" /><img src="/video/accueil.jpg" alt="" fetchPriority="high" /></picture>
    {src ? <video key={src} ref={v} src={src} muted loop playsInline preload="auto" tabIndex={-1} disablePictureInPicture onPlaying={() => setPret(true)} style={{ opacity: pret ? 1 : 0 }} /> : null}<i /></div>
    <button type="button" className="film-b" aria-label={arret ? 'Lire la vidéo' : 'Mettre la vidéo en pause'} onClick={() => { if (!src) setSrc(choix()); setArret(!arret); }}>{arret ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}</button></>;
}
