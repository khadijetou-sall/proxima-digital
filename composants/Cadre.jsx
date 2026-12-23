'use client';
import { useState } from 'react';
const MENU = [['/', 'Accueil'], ['/a-propos', 'À propos'], ['/audit', 'Audit'], ['/services', 'Services'], ['/realisations', 'Réalisations'], ['/contact', 'Contact']];
export const Logo = ({ clair }) => <a href="/" className={'logo' + (clair ? ' clair' : '')}><span><img src="/img/16ac727e29.png" alt="" width="38" height="38" /></span>Proxima Digital</a>;
export function Entete({ actif }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <header className="dk tete">
      <Logo />
      <nav className="nav large" aria-label="Menu principal">{MENU.map(([h, t]) => <a key={h} href={h} className={h === actif ? 'on' : undefined} aria-current={h === actif ? 'page' : undefined}>{t}</a>)}</nav>
      <a className="btn b2 large" style={{ minHeight: 48, padding: '0 22px', fontSize: 16 }} href="/devis">Demander un devis</a>
      <button type="button" className="ouvrir" aria-expanded={ouvert} aria-controls="menu" onClick={() => setOuvert(!ouvert)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d={ouvert ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>Menu</button>
      {ouvert ? <nav id="menu" className="tiroir" aria-label="Menu">{MENU.map(([h, t]) => <a key={h} href={h} aria-current={h === actif ? 'page' : undefined}>{t}</a>)}<a className="btn b1" href="/devis">Demander un devis</a></nav> : null}
    </header>
  );
}
export function Pied({ S, sansBulle }) {
  return (<>
    <footer className="dk pied"><div>
      <div className="marque"><Logo /><p>Modernité, amana, innovation.</p></div>
      <div>{MENU.slice(1).map(([h, t]) => <a key={h} href={h}>{t}</a>)}<a href="/devis">Demander un devis</a></div>
      <div><a href={S.instagram}>Instagram</a><a href={S.tiktok}>TikTok</a><a href={S.linkedin}>LinkedIn</a></div>
      <div><a href={'https://wa.me/' + S.whatsapp}>{S.tel}</a><a href={'mailto:' + S.email}>{S.email}</a></div>
    </div></footer>
    {sansBulle ? null : <a href={'https://wa.me/' + S.whatsapp} className="bulle" aria-label={'Écrire sur WhatsApp au ' + S.tel}><svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" /></svg></a>}
  </>);
}
