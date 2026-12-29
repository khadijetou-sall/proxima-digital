'use client';
import { useEffect, useState } from 'react';
import { PuceF } from '@/composants/Fiche';
import { MOYENS, STATUTS, argent, etatFacture, jour, lienWa, resteDevis, total } from '@/lib/base';
import { annulerFacture, creerFacture, garder, nouveauClient, payerFacture, retirerPaiement } from './actions';
import { monnaieDe } from '@/lib/pays';
import { LIGNE, Lignes, Retour, num, paysDe, plat, useAction } from './outils';

const aujourdhui = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(new Date());

function FaireFacture({ d, fini, annuler }) {
  const v0 = d.devis, reste = resteDevis(d), deja = (d.factures || []).some((f) => !f.annulee && f.type !== 'libre' && f.devis === v0?.numero), aco = v0?.acompte ? Math.min(reste, total(v0).acompte) : 0;
  const base = { remise: 0, jours: 7, note: '', pays: paysDe(d), monnaie: v0?.monnaie || monnaieDe(paysDe(d)) };
  const modele = (type) => type === 'acompte' ? { ...base, type, lignes: [{ texte: `Acompte de ${v0.acompte} % sur le devis ${v0.numero}`, qte: 1, prix: aco }] } : type === 'solde' ? { ...base, type, lignes: [{ texte: deja ? `Solde du devis ${v0.numero}` : `Devis ${v0.numero}, montant total`, qte: 1, prix: reste }] } : { ...base, type: 'libre', lignes: [{ ...LIGNE }] };
  const T = [...(v0 && aco > 0 && !deja ? [['acompte', 'Acompte']] : []), ...(v0 && reste > 0 ? [['solde', deja ? 'Le reste' : 'Tout le devis']] : []), ['libre', 'Autre facture']];
  const [v, setV] = useState(() => modele(T[0][0])), [r, att, faire] = useAction(), t = total({ lignes: v.lignes.map((l) => ({ qte: num(l.qte), prix: num(l.prix) })), remise: num(v.remise) });
  return <div className="fac"><h3>Nouvelle facture</h3>
    {T.length > 1 ? <fieldset><legend>Quelle facture ?</legend><div className="puces">{T.map(([k, n]) => <label key={k}><input type="radio" name="tyf" checked={v.type === k} onChange={() => setV(modele(k))} /><span>{n}</span></label>)}</div></fieldset> : null}
    <Lignes c="f" v={v} setV={setV} fixe={v.type !== 'libre'} />
    <div className="deuxc"><div><label htmlFor="fre">Remise (%)</label><input id="fre" inputMode="decimal" value={v.remise} onChange={(e) => setV({ ...v, remise: e.target.value })} /></div><div><label htmlFor="fjo">À payer</label><select id="fjo" value={v.jours} onChange={(e) => setV({ ...v, jours: Number(e.target.value) })}>{[[0, 'À la réception'], [7, 'Dans 7 jours'], [15, 'Dans 15 jours'], [30, 'Dans 30 jours']].map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div></div>
    <label htmlFor="fno">Note pour le client (facultatif)</label><textarea id="fno" maxLength={1500} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} />
    <div className="devis"><div className="resume"><div className="tot"><span>Total</span><span>{argent(t.total, v.monnaie)}</span></div></div></div>
    <p className="gris">Une facture enregistrée ne se modifie plus. En cas d’erreur, vous l’annulez et vous en faites une autre.</p>
    <Retour r={r} /><div className="rang"><button className="btn b1" disabled={att} onClick={() => faire(() => creerFacture(d.id, v), null, (x) => fini(x.d))}>{att ? 'Enregistrement…' : 'Enregistrer la facture'}</button><button className="btn b2 bord" onClick={annuler}>Annuler</button></div></div>;
}

function Paiement({ d, f, change, fermer }) {
  const [v, setV] = useState({ date: aujourdhui(), moyen: '', ref: '' }), [r, att, faire, setR] = useAction();
  return <div style={{ marginTop: 14 }}><fieldset><legend>Payée comment ?</legend><div className="puces">{MOYENS.map((m) => <label key={m}><input type="radio" name={'mo' + f.numero} checked={v.moyen === m} onChange={() => setV({ ...v, moyen: m })} /><span>{m}</span></label>)}</div></fieldset>
    <div className="deuxc"><div><label htmlFor={'pd' + f.numero}>Date du paiement</label><input id={'pd' + f.numero} type="date" max={aujourdhui()} value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} /></div><div><label htmlFor={'pr' + f.numero}>Référence (facultatif)</label><input id={'pr' + f.numero} maxLength={80} value={v.ref} onChange={(e) => setV({ ...v, ref: e.target.value })} /></div></div>
    <Retour r={r} /><div className="rang"><button className="btn b1" disabled={att} onClick={() => (v.moyen ? faire(() => payerFacture(d.id, f.numero, v), null, (x) => { change(x.d); fermer(); }) : setR({ erreur: 'Choisissez le moyen de paiement.' }))}>Créer le reçu</button><button className="btn b2 bord" onClick={fermer}>Annuler</button></div></div>;
}

export function Factures({ d, tel, change, ouvert }) {
  const [neuf, setNeuf] = useState(!!ouvert), [pay, setPay] = useState(''), [r, att, faire] = useAction(), F = d.factures || [], o = typeof location === 'undefined' ? '' : location.origin;
  useEffect(() => { if (ouvert) document.getElementById('factures')?.scrollIntoView(); }, [ouvert]);
  const lien = (f, recu) => lienWa(tel, recu ? `Bonjour ${d.champs.nom}, nous avons bien reçu votre paiement de ${argent(total(f).total, f.monnaie)}. Voici votre reçu :\n${o}/suivi/${d.id}/${f.recu}\n\nMerci, Proxima Digital` : `Bonjour ${d.champs.nom}, voici votre facture ${f.numero}. Total : ${argent(total(f).total, f.monnaie)}${f.echeance ? ', à payer avant le ' + jour(f.echeance) : ''}.\n${o}/suivi/${d.id}/${f.numero}\n\nProxima Digital`);
  return <div className="boite" id="factures"><h2>Factures et reçus</h2>{d.devis && resteDevis(d) > 0 ? <p className="gris">Reste à facturer sur le devis : {argent(resteDevis(d), d.devis.monnaie)}</p> : null}{!F.length && !neuf ? <p className="gris">Aucune facture pour ce client.</p> : null}
    {neuf ? <FaireFacture d={d} annuler={() => setNeuf(false)} fini={(x) => { change(x); setNeuf(false); }} /> : <button className="btn b1 mini" style={{ marginTop: 14 }} onClick={() => setNeuf(true)}>Nouvelle facture</button>}
    <Retour r={r} />
    {F.map((f) => <div key={f.numero} className="fac"><div className="entete"><div><h3>{f.numero}, {argent(total(f).total, f.monnaie)}</h3><p className="gris">{jour(f.date)}. {f.lignes[0].texte}</p>{f.paye ? <p className="gris">Payée le {jour(f.paye.date)}, {f.paye.moyen}. Reçu {f.recu}</p> : !f.annulee && f.echeance ? <p className="gris">À payer avant le {jour(f.echeance)}</p> : null}</div><PuceF f={f} /></div>
      <div className="rang" style={{ marginTop: 14 }}><a className="btn b2 bord mini" href={`/suivi/${d.id}/${f.numero}`} target="_blank" rel="noreferrer">Voir la facture</a>{f.paye ? <a className="btn b2 bord mini" href={`/suivi/${d.id}/${f.recu}`} target="_blank" rel="noreferrer">Voir le reçu</a> : null}{f.annulee ? null : <a className="btn bv mini" href={lien(f, f.paye)} target="_blank" rel="noreferrer">{f.paye ? 'Envoyer le reçu' : 'Envoyer la facture'}</a>}{!f.paye && !f.annulee && pay !== f.numero ? <button className="btn b1 mini" onClick={() => setPay(f.numero)}>Marquer payée</button> : null}</div>
      {pay === f.numero && !f.paye ? <Paiement d={d} f={f} change={change} fermer={() => setPay('')} /> : null}
      {f.annulee ? null : f.paye ? <button className="lien rouge" disabled={att} onClick={() => confirm('Retirer le paiement de ' + f.numero + ' ? Le reçu ne s’affichera plus.') && faire(() => retirerPaiement(d.id, f.numero), null, (x) => change(x.d))}>Retirer le paiement</button> : <button className="lien rouge" disabled={att} onClick={() => confirm('Annuler la facture ' + f.numero + ' ? Le client ne la verra plus.') && faire(() => annulerFacture(d.id, f.numero), null, (x) => change(x.d))}>Annuler la facture</button>}</div>)}</div>;
}

function Choisir({ but, L, setL, ouvre, annuler }) { // pour quel client ?
  const [n, setN] = useState(L.length ? null : { nom: '', tel: '', entreprise: '' }), [q, setQ] = useState(''), [r, att, faire] = useAction(), aller = (id) => ouvre(id, but, 'documents');
  const V = L.filter((d) => plat([d.champs.nom, d.champs.entreprise, d.champs.tel].join(' ')).includes(plat(q.trim())));
  return <div className="boite" style={{ marginTop: 18 }}><h2>{but === 'devis' ? 'Nouveau devis' : 'Nouvelle facture'}</h2>{n ? <>{[['nom', 'Nom du client'], ['tel', 'Numéro WhatsApp, avec l’indicatif du pays'], ['entreprise', 'Entreprise (facultatif)']].map(([k, t]) => <div key={k}><label htmlFor={'c' + k}>{t}</label><input id={'c' + k} type={k === 'tel' ? 'tel' : 'text'} placeholder={k === 'tel' ? '222…' : undefined} value={n[k]} onChange={(e) => setN({ ...n, [k]: e.target.value })} /></div>)}<Retour r={r} /><div className="rang"><button className="btn b1" disabled={att} onClick={() => faire(() => nouveauClient(n), null, (x) => { setL((l) => [x.d, ...l]); aller(x.d.id); })}>Continuer</button><button className="btn b2 bord" onClick={() => (L.length ? setN(null) : annuler())}>Retour</button></div></>
    : <><p className="gris">{but === 'devis' ? 'Pour quel client ? Pour un nouveau projet, touchez « Nouveau client », même s’il est déjà dans la liste.' : 'Pour quel client ?'}</p><div className="rang" style={{ marginTop: 14 }}><button className="btn b1 mini" onClick={() => setN({ nom: '', tel: '', entreprise: '' })}>Nouveau client</button><button className="btn b2 bord mini" onClick={annuler}>Annuler</button></div>{L.length > 5 ? <><label htmlFor="cq">Chercher un client</label><input id="cq" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></> : null}
      <ul className="liste">{V.map((d) => <li key={d.id}><button className="dem" onClick={() => aller(d.id)}><strong>{d.champs.nom}{d.champs.entreprise ? ', ' + d.champs.entreprise : ''}</strong><span className="gris">{d.devis ? `Devis ${d.devis.numero}, ${argent(total(d.devis).total, d.devis.monnaie)}` : 'Pas encore de devis'}</span></button></li>)}</ul></>}</div>;
}

export function Documents({ L, setL, suite, ouvre, infos, setInfos }) {
  const [but, setBut] = useState(''), [f, setF] = useState('tout'), [q, setQ] = useState(''), [i, setI] = useState({ nom: '', adresse: '', identite: '', paiement: '', ...infos }), [r, att, faire] = useAction();
  const D = L.flatMap((d) => [...(d.devis ? [{ t: 'devis', n: d.devis.numero, date: d.devis.date, d, v: d.devis }] : []), ...(d.factures || []).flatMap((x) => [{ t: 'facture', n: x.numero, date: x.date, d, v: x }, ...(x.paye ? [{ t: 'recu', n: x.recu, date: x.paye.date, d, v: x }] : [])])]).sort((a, b) => (a.date < b.date ? 1 : -1));
  const V = D.filter((x) => (f === 'tout' || x.t === f || (f === 'apayer' && x.t === 'facture' && etatFacture(x.v) === 'apayer')) && plat([x.n, x.d.champs.nom, x.d.champs.entreprise].join(' ')).includes(plat(q.trim())));
  const somme = (A) => { const s = {}; for (const x of A) s[x.v.monnaie] = (s[x.v.monnaie] || 0) + total(x.v).total; const k = Object.keys(s); return k.length ? k.map((m) => argent(s[m], m)).join(' + ') : argent(0, '€'); };
  const NOM = { devis: 'Devis', facture: 'Facture', recu: 'Reçu' }, nb = (k) => D.filter((x) => x.t === k || (k === 'apayer' && x.t === 'facture' && etatFacture(x.v) === 'apayer')).length;
  return <><h1 style={{ margin: 0, letterSpacing: '-.03em' }}>Devis et factures</h1>
    {but ? <Choisir key={but} but={but} L={L} setL={setL} ouvre={ouvre} annuler={() => setBut('')} /> : <div className="rang" style={{ marginTop: 16 }}><button className="btn b1" onClick={() => setBut('devis')}>Nouveau devis</button><button className="btn bv" onClick={() => setBut('facture')}>Nouvelle facture</button></div>}
    <div className="compte"><div><span className="gris">Devis en attente</span><strong>{somme(D.filter((x) => x.t === 'devis' && ['envoye', 'modif'].includes(x.d.statut)))}</strong></div><div><span className="gris">À encaisser</span><strong>{somme(D.filter((x) => x.t === 'facture' && etatFacture(x.v) === 'apayer'))}</strong></div><div><span className="gris">Encaissé</span><strong>{somme(D.filter((x) => x.t === 'recu'))}</strong></div></div>
    {D.length ? <><label htmlFor="dq">Chercher</label><input id="dq" type="search" value={q} placeholder="Nom, entreprise ou numéro" onChange={(e) => setQ(e.target.value)} /><div className="puces" style={{ marginTop: 14 }}>{[['tout', 'Tout', D.length], ['devis', 'Devis', nb('devis')], ['facture', 'Factures', nb('facture')], ['apayer', 'À payer', nb('apayer')], ['recu', 'Reçus', nb('recu')]].map(([k, t, n]) => n ? <label key={k}><input type="radio" name="fdo" checked={f === k} onChange={() => setF(k)} /><span>{t} ({n})</span></label> : null)}</div>
      <ul className="liste">{V.map((x) => <li key={x.n}><button className="dem" onClick={() => ouvre(x.d.id, '', 'documents')}><span className="l"><strong>{NOM[x.t]} {x.n}</strong>{x.t === 'devis' ? <span className="puce" style={{ background: STATUTS[x.d.statut][1], color: STATUTS[x.d.statut][2] }}>{STATUTS[x.d.statut][0]}</span> : x.t === 'facture' ? <PuceF f={x.v} /> : null}</span><span>{x.d.champs.nom}{x.d.champs.entreprise ? ', ' + x.d.champs.entreprise : ''}</span><span className="gris">{jour(x.date)}, {argent(total(x.v).total, x.v.monnaie)}</span></button></li>)}</ul>{V.length ? null : <p className="gris">Aucun document ne correspond.</p>}</> : <p className="gris">Vos devis, factures et reçus s’afficheront ici.</p>}
    {suite ? <p className="gris" style={{ marginTop: 14 }}>Seuls les 200 derniers clients sont comptés ici. Pour en ajouter, ouvrez Demandes, puis « Voir les plus anciennes ».</p> : null}
    <div className="boite" style={{ marginTop: 26 }}><h2>Ce qui s’affiche sur vos factures</h2><p className="gris">Seuls les clients qui reçoivent une facture voient ces informations.</p>
      <label htmlFor="ino">Nom de l’entreprise</label><input id="ino" maxLength={100} placeholder="Proxima Digital" value={i.nom} onChange={(e) => setI({ ...i, nom: e.target.value })} />
      <label htmlFor="iad">Adresse</label><textarea id="iad" maxLength={300} value={i.adresse} onChange={(e) => setI({ ...i, adresse: e.target.value })} />
      <label htmlFor="iid">Numéros officiels (ICE, NIF, registre de commerce)</label><textarea id="iid" maxLength={300} value={i.identite} onChange={(e) => setI({ ...i, identite: e.target.value })} />
      <label htmlFor="ipa">Comment vous payer</label><textarea id="ipa" maxLength={600} placeholder="Bankily, virement, espèces…" value={i.paiement} onChange={(e) => setI({ ...i, paiement: e.target.value })} />
      <Retour r={r} /><button className="btn b1" style={{ marginTop: 20 }} disabled={att} onClick={() => faire(() => garder('documents', i), 'Vos prochaines factures sont à jour.', (x) => setInfos(x.valeur))}>Enregistrer</button></div></>;
}
