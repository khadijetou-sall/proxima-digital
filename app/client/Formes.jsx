'use client';
import { useActionState, useState } from 'react';
import { Check, KeyRound, LogIn, UserPlus } from 'lucide-react';
import { changer, choisir, creer, entrer, infos } from './actions';
const Retour = ({ r }) => (r?.erreur ? <p className="err" role="alert">{r.erreur}</p> : r?.ok ? <p className="bon" role="status">{r.ok}</p> : null);
// Le nouveau mot de passe, écrit deux fois, avec la possibilité de le voir.
function Nouveau({ titre }) {
  const [voir, setVoir] = useState(false), [a, setA] = useState(''), [b, setB] = useState(''), t = voir ? 'text' : 'password', p = { type: t, autoComplete: 'new-password', autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false, required: true };
  return <><label htmlFor="m1">{titre}</label><input id="m1" name="m1" {...p} aria-describedby="m1a" value={a} onChange={(e) => setA(e.target.value)} /><p id="m1a" className="gris">10 caractères au moins. Le plus simple : trois ou quatre mots sans rapport.</p><label htmlFor="m2">Écrivez-le encore une fois</label><input id="m2" name="m2" {...p} value={b} onChange={(e) => setB(e.target.value)} /><label className="case"><input type="checkbox" checked={voir} onChange={(e) => setVoir(e.target.checked)} />Voir ce que j’écris</label></>;
}
function Entrer({ d, mail }) {
  const [r, agir, att] = useActionState(entrer, null);
  return <form action={agir}><input type="hidden" name="d" value={d} /><label htmlFor="identifiant">Votre e-mail</label><input id="identifiant" name="identifiant" inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required defaultValue={r?.id ?? mail} /><label htmlFor="mdp">Mot de passe</label><input id="mdp" name="mdp" type="password" autoComplete="current-password" required /><Retour r={r} /><button className="btn b1" style={{ width: '100%', marginTop: 22 }} disabled={att}><LogIn size={19} aria-hidden="true" />{att ? 'Connexion…' : 'Se connecter'}</button></form>;
}
function Creer({ d, versConnexion }) {
  const [r, agir, att] = useActionState(creer, null);
  return <form action={agir}><input type="hidden" name="d" value={d} /><label htmlFor="nom">Votre nom</label><input id="nom" name="nom" autoComplete="name" maxLength={80} required defaultValue={r?.nom} /><label htmlFor="mail">Votre e-mail</label><input id="mail" name="mail" type="email" autoComplete="username" maxLength={120} required defaultValue={r?.mail} /><Nouveau titre="Votre mot de passe" /><div className="piege" aria-hidden="true"><label>Ne pas remplir<input name="site2" tabIndex={-1} autoComplete="off" /></label></div><Retour r={r} />{r?.existe ? <button type="button" className="lien" onClick={() => versConnexion(r.mail)}>Aller à la connexion</button> : null}<button className="btn b1" style={{ width: '100%', marginTop: 22 }} disabled={att}><UserPlus size={19} aria-hidden="true" />{att ? 'Création…' : 'Créer mon compte'}</button><p className="gris" style={{ marginTop: 16 }}>Vos informations servent seulement à votre espace client et à vos projets.</p></form>;
}
export function Acces({ d, wa }) {
  const [o, setO] = useState('creer'), [mail, setMail] = useState('');
  return <div className="boite" style={{ maxWidth: 520 }}><div className="duo" role="group" aria-label="Espace client">{[['creer', 'Créer un compte'], ['entrer', 'Se connecter']].map(([k, t]) => <button key={k} type="button" aria-pressed={o === k} onClick={() => setO(k)}>{t}</button>)}</div>
    {o === 'creer' ? <><p className="gris" style={{ marginTop: 18 }}>C’est votre première visite ? Créez votre compte, c’est gratuit.</p><Creer d={d} versConnexion={(m) => { setMail(m); setO('entrer'); }} /></>
      : <><p className="gris" style={{ marginTop: 18 }}>Vous avez déjà un compte.</p><Entrer key={mail} d={d} mail={mail} /><p className="gris" style={{ marginTop: 20 }}>Mot de passe oublié ? <a href={'https://wa.me/' + wa + '?text=' + encodeURIComponent('Bonjour, j’ai oublié mon mot de passe de l’espace client. Mon e-mail : ')}>Écrivez-nous sur WhatsApp</a>, vous recevrez un lien par e-mail.</p></>}</div>;
}
export function Infos({ nom, mail }) {
  const [r, agir, att] = useActionState(infos, null), [m, setM] = useState(mail), actuel = r?.fait ?? mail;
  return <form action={agir} className="boite"><h2>Mes informations</h2><label htmlFor="nom">Nom</label><input id="nom" name="nom" autoComplete="name" maxLength={80} required defaultValue={r?.nom ?? nom} /><label htmlFor="mail">E-mail</label><input id="mail" name="mail" type="email" autoComplete="email" maxLength={120} required value={m} onChange={(e) => setM(e.target.value)} />{m.trim().toLowerCase() !== actuel ? <><label htmlFor="mdpi">Votre mot de passe, pour changer d’e-mail</label><input id="mdpi" name="ancien" type="password" autoComplete="current-password" required /></> : null}<Retour r={r} /><button className="btn b1" style={{ marginTop: 22 }} disabled={att}><Check size={19} aria-hidden="true" />{att ? 'Enregistrement…' : 'Enregistrer'}</button></form>;
}
export function Changer({ mail }) {
  const [r, agir, att] = useActionState(async (a, f) => { const x = await changer(a, f); return { ...x, n: (a?.n || 0) + (x.ok ? 1 : 0) }; }, null);
  return <form action={agir} className="boite"><h2>Changer mon mot de passe</h2><input type="text" name="username" autoComplete="username" defaultValue={mail} hidden readOnly /><label htmlFor="ancien">Mot de passe actuel</label><input id="ancien" name="ancien" type="password" autoComplete="current-password" required /><Nouveau key={r?.n || 0} titre="Nouveau mot de passe" /><Retour r={r} /><button className="btn b1" style={{ marginTop: 22 }} disabled={att}><KeyRound size={19} aria-hidden="true" />{att ? 'Enregistrement…' : 'Changer mon mot de passe'}</button></form>;
}
export function Choisir({ c, k, mail }) {
  const [r, agir, att] = useActionState(choisir, null);
  return <form action={agir}><input type="hidden" name="c" value={c} /><input type="hidden" name="k" value={k} /><input type="text" name="username" autoComplete="username" defaultValue={mail || c} hidden readOnly /><Nouveau titre="Votre mot de passe" /><Retour r={r} /><button className="btn b1" disabled={att}><KeyRound size={19} aria-hidden="true" />{att ? 'Enregistrement…' : 'Enregistrer'}</button></form>;
}
