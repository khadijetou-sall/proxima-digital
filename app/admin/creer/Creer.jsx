'use client';
import { useActionState, useState } from 'react';
import { creer } from '../actions';
export default function Creer({ cle }) {
  const [r, agir, attente] = useActionState(creer, null), [voir, setVoir] = useState(false), [a, setA] = useState(''), [b, setB] = useState('');
  return (
    <form action={agir}>
      <p style={{ margin: 0 }}>Au moins 10 caractères. Prenez plusieurs mots sans rapport entre eux, avec un chiffre.</p>
      <input type="hidden" name="cle" value={cle} /><input type="text" name="username" autoComplete="username" defaultValue="khadijetou" hidden readOnly />
      <label htmlFor="m1">Nouveau mot de passe</label>
      <input id="m1" name="m1" type={voir ? 'text' : 'password'} autoComplete="new-password" autoCapitalize="none" spellCheck={false} required minLength={10} value={a} onChange={(e) => setA(e.target.value)} />
      <label htmlFor="m2">Écrivez-le encore une fois</label>
      <input id="m2" name="m2" type={voir ? 'text' : 'password'} autoComplete="new-password" autoCapitalize="none" spellCheck={false} required value={b} onChange={(e) => setB(e.target.value)} />
      <label className="case"><input type="checkbox" checked={voir} onChange={(e) => setVoir(e.target.checked)} />Voir ce que j’écris</label>
      {r?.erreur ? <p className="err" role="alert">{r.erreur}</p> : null}
      <button className="btn b1" disabled={attente}>{attente ? 'Enregistrement…' : 'Enregistrer mon mot de passe'}</button>
    </form>
  );
}
