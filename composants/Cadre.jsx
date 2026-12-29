'use client';
import { ClipboardCheck, FileText, Home, Images, Info, Layers, Lightbulb, Link2, Mail, MessageCircle, Phone, UserRound } from 'lucide-react';
import Abonnement from './Abonnement';
const MENU = [['/', 'Accueil', Home], ['/a-propos', 'À propos', Info], ['/services', 'Services', Layers], ['/votre-idee', 'Votre idée', Lightbulb], ['/audit', 'Audit', ClipboardCheck], ['/realisations', 'Réalisations', Images], ['/contact', 'Contact', Phone]];
export const Logo = ({ clair }) => <a href="/" className={'logo' + (clair ? ' clair' : '')}><span><img src="/img/16ac727e29.png" alt="" width="38" height="38" /></span>Proxima Digital</a>;
export function Entete({ actif }) {
  const lien = (h, t, c) => <a key={h} href={h} className={[c, h === actif && 'on'].filter(Boolean).join(' ') || undefined} aria-current={h === actif ? 'page' : undefined}>{t}</a>;
  return (
    <header className="dk tete">
      <Logo />
      <nav className="nav" aria-label="Pages du site">{MENU.map(([h, t]) => lien(h, t))}{lien('/client', 'Espace client', 'petit')}</nav>
      <a className="btn b3 mini large" href="/client"><UserRound size={18} aria-hidden="true" />Espace client</a>
      <a className="btn b2 mini" href="/devis"><FileText size={18} aria-hidden="true" />Devis</a>
    </header>
  );
}
export function Pied({ S, sansBulle }) {
  return (<>
    <footer className="dk pied"><div>
      <div className="marque"><Logo /><p>Modernité, amana, innovation.</p><p className="q">Des conseils gratuits pour votre entreprise</p><Abonnement id="pied" /></div>
      <div>{MENU.slice(1).map(([h, t, I]) => <a key={h} href={h}><I size={17} aria-hidden="true" />{t}</a>)}</div>
      <div><a href="/client"><UserRound size={17} aria-hidden="true" />Espace client</a><a href="/devis"><FileText size={17} aria-hidden="true" />Demander un devis</a><a href={'https://wa.me/' + S.whatsapp}><MessageCircle size={17} aria-hidden="true" />{S.tel}</a><a href={'mailto:' + S.email}><Mail size={17} aria-hidden="true" />{S.email}</a><a href={S.instagram}><Link2 size={17} aria-hidden="true" />Instagram</a><a href={S.tiktok}><Link2 size={17} aria-hidden="true" />TikTok</a><a href={S.linkedin}><Link2 size={17} aria-hidden="true" />LinkedIn</a></div>
    </div></footer>
    {sansBulle ? null : <a href={'https://wa.me/' + S.whatsapp} className="bulle" aria-label={'Écrire sur WhatsApp au ' + S.tel}><MessageCircle size={27} color="#fff" aria-hidden="true" /></a>}
  </>);
}
