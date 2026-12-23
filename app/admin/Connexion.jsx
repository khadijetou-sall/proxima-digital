'use client';
import { useActionState } from 'react';
import { entrer } from './actions';
export default function Connexion({ d }) {
  const [r, agir, att] = useActionState(entrer, null);
  return <form action={agir}><input type="hidden" name="d" value={d || ''} />
    <label htmlFor="identifiant">Identifiant</label><input id="identifiant" name="identifiant" type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required defaultValue={r?.id || ''} />
    <label htmlFor="mdp">Mot de passe</label><input id="mdp" name="mdp" type="password" autoComplete="current-password" required />
    {r?.erreur ? <p className="err" role="alert">{r.erreur}</p> : null}
    <button className="btn b1" disabled={att}>{att ? 'Connexion…' : 'Entrer'}</button></form>;
}
