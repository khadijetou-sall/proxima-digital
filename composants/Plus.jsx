// Deux sections ajoutées à l’accueil : applications mobiles et Pacte Amana.
const Coche = () => <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1D5FE0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', marginTop: 3 }}><path d="m4 12 5 5L20 6" /></svg>;
export const Mobile = ({ T }) => (
  <section className="bande mob"><div className="dedans deux">
    <div><h2>Votre application, dans la poche de vos clients</h2><p className="intro">Réservation, commande, livraison ou gestion de votre équipe. Une seule création, pour iPhone et Android.</p>
      <div className="rang"><a className="btn b1" href="/devis?s=mobile">Décrire mon application</a><a className="btn b2 bord" href="/services#app">Voir les prix, dès {T.a0}</a></div></div>
    <div className="tels" aria-hidden="true">
      <div className="tel"><i>Bonjour</i><b>Votre commande arrive</b><svg viewBox="0 0 200 150"><rect width="200" height="150" rx="14" fill="#DCE8FB" /><path d="M-5 105 60 88l40 22 105-34M50-5l22 95 18 65M140-5l-8 100 14 60" stroke="#fff" strokeWidth="9" fill="none" /><path d="m60 88 40 22 34-11 4-52" stroke="#1D5FE0" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="1 9" /><circle cx="60" cy="88" r="9" fill="#12287A" /><circle cx="138" cy="47" r="9" fill="#22C7E8" /></svg><span>Livraison dans 12 min</span><em>Suivre</em></div>
      <div className="tel bas"><i>Vendredi</i><b>Choisissez une heure</b><div>{['10:00', '11:30', '14:00', '15:30', '17:00', '18:30'].map((h, i) => <u key={h} className={i === 3 ? 'on' : undefined}>{h}</u>)}</div><span>Rappel envoyé la veille</span><em>Réserver</em></div>
    </div></div></section>
);
export const Pacte = () => (
  <section className="bande pacte"><div className="dedans"><h2>Le Pacte Amana</h2><p className="intro">Une amana, c’est un dépôt de confiance. Voici ce que nous vous promettons, par écrit.</p>
    <ul>{[['Le prix avant le travail', 'Vous recevez un devis écrit. Rien ne commence sans votre accord.'], ['Tout est à vous', 'Votre site, votre nom de domaine et vos comptes restent à votre nom.'], ['Des chiffres vrais', 'Pas de faux abonnés, pas de résultats inventés.'], ['Vous savez où on en est', 'Un lien personnel vous montre l’avancement de votre projet.']].map(([a, b]) => <li key={a}><Coche /><div><strong>{a}</strong><p>{b}</p></div></li>)}</ul></div></section>
);
