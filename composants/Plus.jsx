import { BellRing, CalendarCheck, CreditCard, Lightbulb, Mail, Map, Rocket, Smartphone, Truck } from 'lucide-react';
import Abonnement from './Abonnement';
// Sections ajoutées à l’accueil : applications mobiles, « de l’idée à la réalité » et newsletter.
export const Mobile = ({ T }) => (
  <section className="bande mob"><div className="dedans deux">
    <div><h2>Votre application, dans la poche de vos clients</h2><p className="intro">Réservation, commande, livraison ou gestion de votre équipe. Une seule création, pour iPhone et Android.</p><ul className="puc">{[[CalendarCheck, 'Réservation'], [Truck, 'Livraison'], [CreditCard, 'Paiement'], [BellRing, 'Notifications']].map(([I, t]) => <li key={t}><I size={19} aria-hidden="true" />{t}</li>)}</ul>
      <div className="rang"><a className="btn b1" href="/devis?s=mobile"><Smartphone size={20} aria-hidden="true" />Décrire mon application</a><a className="btn b2 bord" href="/services#app">Voir les prix, dès {T.a0}</a></div></div>
    <div className="tels" aria-hidden="true">
      <div className="tel"><i>Bonjour</i><b>Votre commande arrive</b><svg viewBox="0 0 200 150"><rect width="200" height="150" rx="14" fill="#DCE8FB" /><path d="M-5 105 60 88l40 22 105-34M50-5l22 95 18 65M140-5l-8 100 14 60" stroke="#fff" strokeWidth="9" fill="none" /><path d="m60 88 40 22 34-11 4-52" stroke="#1D5FE0" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="1 9" /><circle cx="60" cy="88" r="9" fill="#12287A" /><circle cx="138" cy="47" r="9" fill="#22C7E8" /></svg><span>Livraison dans 12 min</span><em>Suivre</em></div>
      <div className="tel bas"><i>Vendredi</i><b>Choisissez une heure</b><div>{['10:00', '11:30', '14:00', '15:30', '17:00', '18:30'].map((h, i) => <u key={h} className={i === 3 ? 'on' : undefined}>{h}</u>)}</div><span>Rappel envoyé la veille</span><em>Réserver</em></div>
    </div></div></section>
);
export const Idee = () => (
  <section className="bande"><div className="dedans"><h2>De l’idée à la réalité</h2><p className="intro">Vous avez une idée, mais vous ne savez pas par où commencer ? Racontez-la-nous. On construit le projet avec vous.</p>
    <ol className="trois">{[[Lightbulb, 'Vous avez une idée', 'Même floue, même écrite sur un bout de papier.'], [Map, 'On trace le chemin', 'Marché, nom, image, prix et premières étapes.'], [Rocket, 'On la lance ensemble', 'Site, application, réseaux et premiers clients.']].map(([I, a, b]) => <li key={a}><i className="tuile"><I size={28} aria-hidden="true" /></i><h3>{a}</h3><p>{b}</p></li>)}</ol>
    <div className="rang"><a className="btn b1" href="/services#idee"><Lightbulb size={20} aria-hidden="true" />Lancer mon idée</a></div></div></section>
);
export const Newsletter = () => (
  <section className="bande lettre"><div className="dedans"><i className="tuile"><Mail size={28} aria-hidden="true" /></i><div><h2>Un conseil digital dans votre boîte mail</h2><p className="intro">Des idées simples pour faire grandir votre entreprise. Vous pouvez arrêter quand vous voulez.</p></div><Abonnement id="accueil" /></div></section>
);
