'use client';
import { useState } from 'react';
import { ClipboardCheck, FileText, Home, Images, Info, Layers, Lightbulb, Link2, Mail, Menu, MessageCircle, Phone, UserRound, X } from 'lucide-react';
import Abonnement from './Abonnement';
const MENU = [['/', 'Accueil', Home], ['/a-propos', 'À propos', Info], ['/services', 'Services', Layers], ['/votre-idee', 'Votre idée', Lightbulb], ['/audit', 'Audit', ClipboardCheck], ['/realisations', 'Réalisations', Images], ['/contact', 'Contact', Phone]];
export const Logo = ({ clair }) => <a href="/" className={'logo' + (clair ? ' clair' : '')}><span><img src="/img/16ac727e29.png" alt="" width="38" height="38" /></span>Proxima Digital</a>;
export function Entete({ actif }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <header className="dk tete">
      <Logo />
      <nav className="nav large" aria-label="Menu principal">{MENU.map(([h, t]) => <a key={h} href={h} className={h === actif ? 'on' : undefined} aria-current={h === actif ? 'page' : undefined}>{t}</a>)}</nav>
      <a className="btn b3 mini large" href="/client"><UserRound size={18} aria-hidden="true" />Espace client</a>
      <a className="btn b2 mini large" href="/devis">Devis</a>
      <button type="button" className="ouvrir" aria-expanded={ouvert} aria-controls="menu" onClick={() => setOuvert(!ouvert)}>{ouvert ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}Menu</button>
      {ouvert ? <nav id="menu" className="tiroir" aria-label="Menu">{MENU.map(([h, t, I]) => <a key={h} href={h} aria-current={h === actif ? 'page' : undefined}><I size={21} aria-hidden="true" />{t}</a>)}<a href="/client" aria-current={actif === '/client' ? 'page' : undefined}><UserRound size={21} aria-hidden="true" />Espace client</a><a className="btn b1" href="/devis"><FileText size={20} aria-hidden="true" />Demander un devis</a></nav> : null}
    </header>
  );
}
export function Pied({ S, sansBulle }) {
  return (<>
    <footer className="dk pied"><div>
      <div className="marque"><Logo /><p>Modernité, amana, innovation.</p><p className="q">Notre newsletter</p><Abonnement id="pied" /></div>
      <div>{MENU.slice(1).map(([h, t, I]) => <a key={h} href={h}><I size={17} aria-hidden="true" />{t}</a>)}</div>
      <div><a href="/client"><UserRound size={17} aria-hidden="true" />Espace client</a><a href="/devis"><FileText size={17} aria-hidden="true" />Demander un devis</a><a href={'https://wa.me/' + S.whatsapp}><MessageCircle size={17} aria-hidden="true" />{S.tel}</a><a href={'mailto:' + S.email}><Mail size={17} aria-hidden="true" />{S.email}</a><a href={S.instagram}><Link2 size={17} aria-hidden="true" />Instagram</a><a href={S.tiktok}><Link2 size={17} aria-hidden="true" />TikTok</a><a href={S.linkedin}><Link2 size={17} aria-hidden="true" />LinkedIn</a></div>
    </div></footer>
    {sansBulle ? null : <a href={'https://wa.me/' + S.whatsapp} className="bulle" aria-label={'Écrire sur WhatsApp au ' + S.tel}><MessageCircle size={27} color="#fff" aria-hidden="true" /></a>}
  </>);
}
