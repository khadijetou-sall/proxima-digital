'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { lienWa } from '@/lib/base';
export default function Reponse({ id, numero, date, nom, statut, expire, wa }) {
  const [ch, setCh] = useState(false), [t, setT] = useState(''), [err, setErr] = useState(''), [att, setAtt] = useState(false), [fait, setFait] = useState(''), r = useRouter();
  const lien = (x) => lienWa(wa, x === 'accepter' ? `Bonjour, je suis ${nom}. J’accepte le devis ${numero}. On peut démarrer.` : `Bonjour, je suis ${nom}. Je souhaite un changement sur le devis ${numero} : ${t}`);
  const repondre = async (action) => {
    setErr(''); if (action === 'changer' && t.trim().length < 4) return setErr('Écrivez ce que vous voulez changer.'); setAtt(true);
    try { const q = await fetch('/api/suivi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, numero, date, action, texte: t }) }), j = await q.json(); if (!q.ok) throw new Error(j.erreur); setFait(action); r.refresh(); } catch (e) { setErr(e.message || 'Réessayez dans un instant.'); } finally { setAtt(false); }
  };
  if (fait) return <div className="noimp"><p className="bon" role="status">{fait === 'accepter' ? 'Votre accord est enregistré.' : 'Votre demande de changement est enregistrée.'}</p><a className="btn bv" style={{ width: '100%', marginTop: 14 }} href={lien(fait)}>Prévenir Proxima sur WhatsApp</a></div>;
  return <div className="noimp">
    {['envoye', 'modif'].includes(statut) ? expire ? <p className="err">Ce devis n’est plus valable. Écrivez-nous sur WhatsApp pour le mettre à jour.</p> : <>
      {ch ? <><label htmlFor="chg">Que voulez-vous changer ?</label><textarea id="chg" maxLength={1000} value={t} onChange={(e) => setT(e.target.value)} /></> : null}
      {err ? <p className="err" role="alert">{err}</p> : null}
      <div className="rang">{ch ? <><button className="btn b1" disabled={att} onClick={() => repondre('changer')}>Envoyer le changement</button><button className="btn b2 bord" onClick={() => setCh(false)}>Annuler</button></> : <><button className="btn b1" disabled={att} onClick={() => repondre('accepter')}>{att ? 'Un instant…' : 'J’accepte ce devis'}</button><button className="btn b2 bord" onClick={() => setCh(true)}>Demander un changement</button></>}</div></> : null}
    <button className="lien" style={{ marginTop: 12 }} onClick={() => print()}>Imprimer ou garder en PDF</button></div>;
}
