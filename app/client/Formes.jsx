'use client';
import { useActionState, useState } from 'react';
import { KeyRound, LogIn } from 'lucide-react';
import { choisir, entrer } from './actions';
export function Entrer() {
  const [r, agir, att] = useActionState(entrer, null);
  return <form action={agir}><label htmlFor="identifiant">Identifiant</label><input id="identifiant" name="identifiant" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required defaultValue={r?.id || ''} /><label htmlFor="mdp">Mot de passe</label><input id="mdp" name="mdp" type="password" autoComplete="current-password" required />{r?.erreur ? <p className="err" role="alert">{r.erreur}</p> : null}<button className="btn b1" style={{ width: '100%', marginTop: 22 }} disabled={att}><LogIn size={19} aria-hidden="true" />{att ? 'Connexion…' : 'Se connecter'}</button></form>;
}
export function Choisir({ c, k }) {
  const [r, agir, att] = useActionState(choisir, null), [voir, setVoir] = useState(false), [a, setA] = useState(''), [b, setB] = useState(''), t = voir ? 'text' : 'password';
  return <form action={agir}><input type="hidden" name="c" value={c} /><input type="hidden" name="k" value={k} /><input type="text" name="username" autoComplete="username" defaultValue={c} hidden readOnly /><label htmlFor="m1">Votre mot de passe (10 caractères au moins)</label><input id="m1" name="m1" type={t} autoComplete="new-password" autoCapitalize="none" required value={a} onChange={(e) => setA(e.target.value)} /><label htmlFor="m2">Écrivez-le encore une fois</label><input id="m2" name="m2" type={t} autoComplete="new-password" autoCapitalize="none" required value={b} onChange={(e) => setB(e.target.value)} /><label className="case"><input type="checkbox" checked={voir} onChange={(e) => setVoir(e.target.checked)} />Voir ce que j’écris</label>{r?.erreur ? <p className="err" role="alert">{r.erreur}</p> : null}<button className="btn b1" disabled={att}><KeyRound size={19} aria-hidden="true" />{att ? 'Enregistrement…' : 'Enregistrer'}</button></form>;
}
