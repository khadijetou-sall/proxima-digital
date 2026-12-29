'use client';
import { useState } from 'react';
import { Send } from 'lucide-react';
export default function Abonnement({ id, arret }) {
  const [m, setM] = useState(''), [r, setR] = useState(null), [att, setAtt] = useState(false);
  const envoyer = async (e) => {
    e.preventDefault(); if (att) return; setAtt(true); setR(null);
    try { const q = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mail: m, arret, site2: e.target.site2.value }) }), j = await q.json(); setR(q.ok ? { ok: arret ? 'C’est fait. Vous ne recevrez plus nos messages.' : 'Merci ! Vous recevrez nos prochains conseils.' } : j); if (q.ok) setM(''); } catch (_) { setR({ erreur: 'Réessayez dans un instant.' }); } finally { setAtt(false); }
  };
  return <form className="abo" onSubmit={envoyer} noValidate><label htmlFor={'abo-' + id} className="cache">Votre e-mail</label><input id={'abo-' + id} type="email" autoComplete="email" placeholder="Votre e-mail" value={m} onChange={(e) => setM(e.target.value)} /><span className="piege" aria-hidden="true"><input name="site2" tabIndex={-1} autoComplete="off" /></span><button className="btn b1 mini" disabled={att}><Send size={18} aria-hidden="true" />{arret ? 'Ne plus recevoir' : 'Recevoir les conseils'}</button>{r ? <p className={r.erreur ? 'err' : 'bon'} role={r.erreur ? 'alert' : 'status'}>{r.erreur || r.ok}</p> : null}</form>;
}
