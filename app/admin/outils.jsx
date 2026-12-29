'use client';
import { useState } from 'react';
import { SERVICES, argent, total } from '@/lib/base';
import { garderDevis } from './actions';

export const Retour = ({ r }) => r ? <p className={r.erreur ? 'err' : 'bon'} role={r.erreur ? 'alert' : 'status'}>{r.erreur || r.ok}</p> : null;

export function useAction() { // évite les doubles appuis et affiche la réponse
  const [r, setR] = useState(null), [att, setAtt] = useState(false);
  const faire = async (f, bon, suite) => { if (att) return; setAtt(true); setR(null); try { const x = await f(); if (x.erreur) setR(x); else { setR(bon ? { ok: bon } : null); suite?.(x); } } catch (_) { setR({ erreur: 'La connexion a coupé. Réessayez.' }); } finally { setAtt(false); } };
  return [r, att, faire, setR];
}
export const plat = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const num = (x) => Number(String(x).replace(/\s/g, '').replace(',', '.')) || 0;
export const LIGNE = { texte: '', qte: 1, prix: '' };
export function Lignes({ v, setV, fixe, c = '' }) { // monnaie et lignes, communes aux devis et aux factures
  const ligne = (i, k, x) => setV({ ...v, lignes: v.lignes.map((l, j) => (j === i ? { ...l, [k]: x } : l)) });
  return <>
    {fixe ? null : <fieldset><legend>Monnaie</legend><div className="puces">{['€', 'MRU', 'DH'].map((m) => <label key={m}><input type="radio" name={'mon' + c} checked={v.monnaie === m} onChange={() => setV({ ...v, monnaie: m })} /><span>{m}</span></label>)}</div></fieldset>}
    {v.lignes.map((l, i) => <div key={i} className="lg"><div><label htmlFor={c + 't' + i}>Prestation</label><input id={c + 't' + i} value={l.texte} maxLength={200} onChange={(e) => ligne(i, 'texte', e.target.value)} /></div><div><label htmlFor={c + 'q' + i}>Quantité</label><input id={c + 'q' + i} inputMode="decimal" value={l.qte} onChange={(e) => ligne(i, 'qte', e.target.value)} /></div><div><label htmlFor={c + 'p' + i}>Prix unitaire ({v.monnaie})</label><input id={c + 'p' + i} inputMode="decimal" value={l.prix} onChange={(e) => ligne(i, 'prix', e.target.value)} /></div>{v.lignes.length > 1 ? <button className="lien rouge sup" onClick={() => setV({ ...v, lignes: v.lignes.filter((_, j) => j !== i) })}>Retirer cette ligne</button> : null}</div>)}
    <button className="btn b2 bord mini" style={{ marginTop: 12 }} onClick={() => setV({ ...v, lignes: [...v.lignes, { ...LIGNE }] })}>Ajouter une ligne</button></>;
}
export function FaireDevis({ d, fini, annuler }) {
  const [v, setV] = useState(() => d.devis ? JSON.parse(JSON.stringify(d.devis)) : { lignes: d.champs.services.length ? d.champs.services.map((s) => ({ ...LIGNE, texte: [SERVICES.find((x) => x.id === s.id).nom, s.rep.type || [].concat(s.rep.quoi || []).join(', ')].filter(Boolean).join(' : ').replace(' : Je ne sais pas encore', '') })) : [{ ...LIGNE }], monnaie: '€', remise: 0, acompte: 50, delai: '', valide: 30, note: '' });
  const [r, att, faire] = useAction(), met = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const t = total({ lignes: v.lignes.map((l) => ({ qte: num(l.qte), prix: num(l.prix) })), remise: num(v.remise), acompte: num(v.acompte) });
  const garde = () => faire(() => { if (v.lignes.some((l) => l.texte.trim() && !num(l.prix)) && !confirm('Une ligne est à 0. Garder le devis quand même ?')) return { ok: true, stop: true }; return garderDevis(d.id, v); }, null, (x) => x.d && fini(x.d));
  return <div className="boite"><h2>{d.devis ? 'Modifier le devis ' + d.devis.numero : 'Faire le devis'}</h2>
    <Lignes v={v} setV={setV} />
    <div className="deuxc"><div><label htmlFor="rem">Remise (%)</label><input id="rem" inputMode="decimal" value={v.remise} onChange={met('remise')} /></div><div><label htmlFor="aco">Acompte au démarrage (%)</label><input id="aco" inputMode="decimal" value={v.acompte} onChange={met('acompte')} /></div><div><label htmlFor="del">Délai</label><input id="del" value={v.delai} maxLength={80} placeholder="3 semaines" onChange={met('delai')} /></div><div><label htmlFor="val">Valable (jours)</label><input id="val" inputMode="numeric" value={v.valide} onChange={met('valide')} /></div></div>
    <label htmlFor="not">Note pour le client</label><textarea id="not" value={v.note} maxLength={1500} onChange={met('note')} />
    <div className="devis"><div className="resume"><div className="tot"><span>Total</span><span>{argent(t.total, v.monnaie)}</span></div>{num(v.acompte) ? <div><span>Acompte</span><span>{argent(t.acompte, v.monnaie)}</span></div> : null}</div></div>
    <Retour r={r} /><div className="rang"><button className="btn b1" disabled={att} onClick={garde}>{att ? 'Enregistrement…' : 'Enregistrer le devis'}</button><button className="btn b2 bord" onClick={annuler}>Annuler</button></div></div>;
}

