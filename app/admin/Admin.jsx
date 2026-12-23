'use client';
import { useEffect, useState } from 'react';
import { Logo } from '@/composants/Cadre';
import { CahierDesCharges, LeDevis } from '@/composants/Fiche';
import { CATEGORIES_REAL, CONCEPTS, GROUPES, SERVICES, STATUTS, argent, etape, jour, lienWa, numero, total } from '@/lib/base';
import { Images, Inbox, KeyRound, Mail, MessageCircle, Settings, Tag } from 'lucide-react';
import { accesClient, garder, garderDevis, garderProjet, lireAbonnes, mettreStatut, monMotDePasse, nouveauClient, plusAnciennes, retirerAbonne, sortir, supprimer } from './actions';

const ONGLETS = [['demandes', 'Demandes', Inbox], ['newsletter', 'Newsletter', Mail], ['realisations', 'Réalisations', Images], ['tarifs', 'Tarifs', Tag], ['reglages', 'Réglages', Settings]];
const Puce = ({ s }) => <span className="puce" style={{ background: STATUTS[s][1], color: STATUTS[s][2] }}>{STATUTS[s][0]}</span>;
const plat = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const noms = (d) => d.champs.services.map((s) => SERVICES.find((x) => x.id === s.id).nom).join(', ');
const Retour = ({ r }) => r ? <p className={r.erreur ? 'err' : 'bon'} role={r.erreur ? 'alert' : 'status'}>{r.erreur || r.ok}</p> : null;

function useAction() { // évite les doubles appuis et affiche la réponse
  const [r, setR] = useState(null), [att, setAtt] = useState(false);
  const faire = async (f, bon, suite) => { if (att) return; setAtt(true); setR(null); try { const x = await f(); if (x.erreur) setR(x); else { setR(bon ? { ok: bon } : null); suite?.(x); } } catch (_) { setR({ erreur: 'La connexion a coupé. Réessayez.' }); } finally { setAtt(false); } };
  return [r, att, faire, setR];
}
async function envoyerPhoto(f) { // réduit la photo dans le navigateur, puis l’envoie
  const u = URL.createObjectURL(f);
  try {
    const i = await new Promise((ok, ko) => { const x = new Image(); x.onload = () => ok(x); x.onerror = () => ko(new Error('Cette image ne s’ouvre pas. Essayez une photo JPG ou PNG.')); x.src = u; });
    const k = Math.min(1, 1800 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height);
    const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.84)), r = await fetch('/api/admin/photo', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: b }), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erreur || 'La photo n’a pas pu être envoyée.'); return j.id;
  } finally { URL.revokeObjectURL(u); }
}

const LIGNE = { texte: '', qte: 1, prix: '' };
function FaireDevis({ d, fini, annuler }) {
  const [v, setV] = useState(() => d.devis ? JSON.parse(JSON.stringify(d.devis)) : { lignes: d.champs.services.length ? d.champs.services.map((s) => ({ ...LIGNE, texte: [SERVICES.find((x) => x.id === s.id).nom, s.rep.type || [].concat(s.rep.quoi || []).join(', ')].filter(Boolean).join(' : ').replace(' : Je ne sais pas encore', '') })) : [{ ...LIGNE }], monnaie: 'DH', remise: 0, acompte: 50, delai: '', valide: 30, note: '' });
  const [r, att, faire] = useAction(), met = (k) => (e) => setV({ ...v, [k]: e.target.value }), num = (x) => Number(String(x).replace(/\s/g, '').replace(',', '.')) || 0;
  const ligne = (i, k, x) => setV({ ...v, lignes: v.lignes.map((l, j) => (j === i ? { ...l, [k]: x } : l)) });
  const t = total({ lignes: v.lignes.map((l) => ({ qte: num(l.qte), prix: num(l.prix) })), remise: num(v.remise), acompte: num(v.acompte) });
  const garde = () => faire(() => { if (v.lignes.some((l) => l.texte.trim() && !num(l.prix)) && !confirm('Une ligne est à 0. Garder le devis quand même ?')) return { ok: true, stop: true }; return garderDevis(d.id, v); }, null, (x) => x.d && fini(x.d));
  return <div className="boite"><h2>{d.devis ? 'Modifier le devis ' + d.devis.numero : 'Faire le devis'}</h2>
    <fieldset><legend>Monnaie</legend><div className="puces">{['DH', '€', 'MRU'].map((m) => <label key={m}><input type="radio" name="mon" checked={v.monnaie === m} onChange={() => setV({ ...v, monnaie: m })} /><span>{m}</span></label>)}</div></fieldset>
    {v.lignes.map((l, i) => <div key={i} className="lg"><div><label htmlFor={'t' + i}>Prestation</label><input id={'t' + i} value={l.texte} maxLength={200} onChange={(e) => ligne(i, 'texte', e.target.value)} /></div><div><label htmlFor={'q' + i}>Quantité</label><input id={'q' + i} inputMode="decimal" value={l.qte} onChange={(e) => ligne(i, 'qte', e.target.value)} /></div><div><label htmlFor={'p' + i}>Prix unitaire ({v.monnaie})</label><input id={'p' + i} inputMode="decimal" value={l.prix} onChange={(e) => ligne(i, 'prix', e.target.value)} /></div>{v.lignes.length > 1 ? <button className="lien rouge sup" onClick={() => setV({ ...v, lignes: v.lignes.filter((_, j) => j !== i) })}>Retirer cette ligne</button> : null}</div>)}
    <button className="btn b2 bord mini" style={{ marginTop: 12 }} onClick={() => setV({ ...v, lignes: [...v.lignes, { ...LIGNE }] })}>Ajouter une ligne</button>
    <div className="deuxc"><div><label htmlFor="rem">Remise (%)</label><input id="rem" inputMode="decimal" value={v.remise} onChange={met('remise')} /></div><div><label htmlFor="aco">Acompte au démarrage (%)</label><input id="aco" inputMode="decimal" value={v.acompte} onChange={met('acompte')} /></div><div><label htmlFor="del">Délai</label><input id="del" value={v.delai} maxLength={80} placeholder="3 semaines" onChange={met('delai')} /></div><div><label htmlFor="val">Valable (jours)</label><input id="val" inputMode="numeric" value={v.valide} onChange={met('valide')} /></div></div>
    <label htmlFor="not">Note pour le client</label><textarea id="not" value={v.note} maxLength={1500} onChange={met('note')} />
    <div className="devis"><div className="resume"><div className="tot"><span>Total</span><span>{argent(t.total, v.monnaie)}</span></div>{num(v.acompte) ? <div><span>Acompte</span><span>{argent(t.acompte, v.monnaie)}</span></div> : null}</div></div>
    <Retour r={r} /><div className="rang"><button className="btn b1" disabled={att} onClick={garde}>{att ? 'Enregistrement…' : 'Enregistrer le devis'}</button><button className="btn b2 bord" onClick={annuler}>Annuler</button></div></div>;
}

function Projet({ d, change }) {
  const p = d.projet || { avance: 0, jours: '', message: '', lien: '' }, [v, setV] = useState({ avance: p.avance, jours: p.jours || '', message: p.message || '', lien: p.lien || '' }), [r, att, faire] = useAction();
  return <div className="boite"><h2>Avancement du projet</h2><p className="gris">Le client voit ces informations sur sa page.</p>
    <label htmlFor="av">{etape(Number(v.avance))}, {v.avance} %</label><input id="av" type="range" min="0" max="100" step="5" value={v.avance} style={{ width: '100%', height: 40, accentColor: '#1D5FE0' }} onChange={(e) => setV({ ...v, avance: e.target.value })} />
    <label htmlFor="jr">Jours restants</label><input id="jr" inputMode="numeric" value={v.jours} onChange={(e) => setV({ ...v, jours: e.target.value })} />
    <label htmlFor="ms">Message au client</label><textarea id="ms" value={v.message} maxLength={600} onChange={(e) => setV({ ...v, message: e.target.value })} />
    <label htmlFor="ln">Lien pour voir le travail (facultatif)</label><input id="ln" type="url" placeholder="https://" value={v.lien} onChange={(e) => setV({ ...v, lien: e.target.value })} />
    <Retour r={r} /><button className="btn b1" style={{ marginTop: 20 }} disabled={att} onClick={() => faire(() => garderProjet(d.id, v), 'Enregistré. Le client le voit déjà sur sa page.', (x) => change(x.d))}>Enregistrer l’avancement</button></div>;
}

function Acces({ d, tel, change }) { // espace client : identifiant et lien pour choisir son mot de passe
  const [r, att, faire] = useAction(), [n, setN] = useState(null), o = typeof location === 'undefined' ? '' : location.origin;
  return <div className="boite"><h2>Espace client</h2>{d.client ? <p className="gris">Identifiant : <strong style={{ color: '#0B1226' }}>{d.client}</strong></p> : <p className="gris">Donnez à ce client un accès pour suivre tous ses projets.</p>}
    {n ? <a className="btn bv" style={{ marginTop: 16 }} target="_blank" rel="noreferrer" href={lienWa(tel, `Bonjour ${d.champs.nom}, voici votre espace client Proxima Digital.\nVotre identifiant : ${n.id}\nChoisissez votre mot de passe ici (lien valable 7 jours) :\n${o}/client/creer?c=${n.id}&k=${n.k}`)}><MessageCircle size={19} aria-hidden="true" />Envoyer l’accès sur WhatsApp</a>
      : <button className="btn b2 bord mini" style={{ marginTop: 16 }} disabled={att} onClick={() => faire(() => accesClient(d.id), null, (x) => { setN(x); change(x.d); })}><KeyRound size={18} aria-hidden="true" />{d.client ? 'Nouveau lien de mot de passe' : 'Créer son accès'}</button>}<Retour r={r} /></div>;
}

function Newsletter() {
  const [L, setL] = useState(null), [m, setM] = useState({ sujet: '', texte: '' }), [r, att, faire, setR] = useAction(), [copie, setCopie] = useState('');
  useEffect(() => { faire(lireAbonnes, null, (x) => setL(x.L)); }, []);
  const fin = m.texte.trim() + '\n\nProxima Digital\nNe plus recevoir ces messages : ' + (typeof location === 'undefined' ? '' : location.origin) + '/newsletter/arret', lots = []; for (let i = 0; i < (L?.length || 0); i += 40) lots.push(L.slice(i, i + 40).map((x) => x.mail));
  const copier = async (t, q) => { try { await navigator.clipboard.writeText(t); setCopie(q); } catch (_) { setR({ erreur: 'La copie n’a pas marché.' }); } };
  return <><h1 style={{ margin: 0, letterSpacing: '-.02em' }}>Newsletter</h1><p className="gris" style={{ marginBottom: 18 }}>{L ? (L.length === 0 ? 'Aucun abonné pour le moment.' : L.length === 1 ? '1 abonné' : L.length + ' abonnés') : 'Chargement…'}</p><Retour r={r} />
    <div className="boite"><h2>Écrire un message</h2><label htmlFor="nls">Objet</label><input id="nls" maxLength={120} value={m.sujet} onChange={(e) => setM({ ...m, sujet: e.target.value })} /><label htmlFor="nlt">Message</label><textarea id="nlt" style={{ minHeight: 220 }} maxLength={5000} value={m.texte} onChange={(e) => setM({ ...m, texte: e.target.value })} /><p className="gris">Le lien de désinscription s’ajoute tout seul.</p>
      {L?.length && m.sujet.trim() && m.texte.trim() ? <><p className="q">Envoyer depuis votre boîte mail</p><p className="gris">Votre messagerie s’ouvre avec les adresses en copie cachée : personne ne voit les autres.</p><div className="rang" style={{ marginTop: 12 }}>{lots.map((l, i) => <a key={i} className="btn b1 mini" href={'mailto:?bcc=' + l.map(encodeURIComponent).join(',') + '&subject=' + encodeURIComponent(m.sujet) + '&body=' + encodeURIComponent(fin)}><Mail size={18} aria-hidden="true" />{lots.length > 1 ? `Ouvrir le mail ${i + 1} sur ${lots.length}` : 'Ouvrir le mail'}</a>)}<button className="btn b2 bord mini" onClick={() => copier(fin, 'Message copié.')}>Copier le message</button></div></> : <p className="gris" style={{ marginTop: 14 }}>{L?.length ? 'Écrivez un objet et un message pour l’envoyer.' : ''}</p>}</div>
    {L?.length ? <div className="boite"><h2>Abonnés</h2><button className="btn b2 bord mini" style={{ marginTop: 14 }} onClick={() => copier(L.map((x) => x.mail).join(', '), 'Adresses copiées.')}>Copier toutes les adresses</button>{copie ? <p className="bon" role="status">{copie}</p> : null}<ul className="fich">{L.map((x) => <li key={x.mail}><span>{x.mail}<br /><span className="gris">{jour(x.date)}</span></span><button className="lien rouge" disabled={att} onClick={() => confirm('Retirer ' + x.mail + ' ?') && faire(() => retirerAbonne(x.mail), null, () => setL(L.filter((y) => y.mail !== x.mail)))}>Retirer</button></li>)}</ul></div> : null}</>;
}

function Demande({ d, S, change, fermer, enleve }) {
  const [ed, setEd] = useState(false), [r, att, faire] = useAction(), c = d.champs, lien = (typeof location === 'undefined' ? '' : location.origin) + '/suivi/' + d.id, tel = numero(c.tel);
  const msg = d.statut === 'encours' || d.statut === 'livre' ? `Bonjour ${c.nom}, voici où en est votre projet : ${d.projet?.etape || 'démarrage'}${d.projet ? ', ' + d.projet.avance + ' %' : ''}.\n${lien}` : d.devis ? `Bonjour ${c.nom}, votre devis ${d.devis.numero} est prêt. Total : ${argent(total(d.devis).total, d.devis.monnaie)}.\nVous pouvez le lire et l’accepter ici :\n${lien}\n\nProxima Digital` : `Bonjour ${c.nom}, j’ai bien reçu votre demande. Je prépare votre devis.\n\nProxima Digital`;
  return <><button className="lien" onClick={fermer}>← Toutes les demandes</button>
    <div className="boite" style={{ marginTop: 6 }}><div className="entete"><div><h2>{c.nom}</h2><p className="gris">{[c.entreprise, c.ville].filter(Boolean).join(', ')}</p></div><Puce s={d.statut} /></div>
      <p style={{ margin: '12px 0 0' }}><a href={'tel:+' + tel}>{c.tel}</a>{c.mail ? <><br /><a href={'mailto:' + c.mail}>{c.mail}</a></> : null}<br /><span className="gris">Reçue le {jour(d.date)}</span></p>
      {d.retour ? <p className="err">Le client demande : {d.retour}</p> : null}{d.accepte && d.statut === 'accepte' ? <p className="bon">Devis accepté le {jour(d.accepte)}</p> : null}
      <div className="rang"><a className="btn bv" href={lienWa(tel, msg)} target="_blank" rel="noreferrer">{d.devis && ['envoye', 'modif', 'accepte'].includes(d.statut) ? 'Envoyer le devis sur WhatsApp' : 'Écrire sur WhatsApp'}</a>{!d.devis && !ed ? <button className="btn b1" onClick={() => setEd(true)}>Faire le devis</button> : null}<a className="btn b2 bord" href={'/suivi/' + d.id} target="_blank" rel="noreferrer">Voir la page du client</a></div></div>
    <Acces d={d} tel={tel} change={change} />
    {ed ? <FaireDevis d={d} annuler={() => setEd(false)} fini={(x) => { change(x); setEd(false); scrollTo(0, 0); }} /> : d.devis ? <div className="boite"><LeDevis d={d} S={S} /><button className="btn b2 bord mini" style={{ marginTop: 20 }} onClick={() => setEd(true)}>Modifier le devis</button></div> : null}
    {['accepte', 'encours', 'livre'].includes(d.statut) ? <Projet key={d.projet?.date || 'p'} d={d} change={change} /> : null}
    <div className="boite"><h2>Cahier des charges</h2>{c.services.length || c.projet ? <CahierDesCharges d={d} /> : <p className="gris">Client ajouté par vous.</p>}</div>
    <div className="boite"><label htmlFor="st" style={{ marginTop: 0 }}>Changer le statut</label><select id="st" value={d.statut} disabled={att} onChange={(e) => { const s = e.target.value; faire(() => mettreStatut(d.id, s), 'Statut changé.', (x) => change(x.d)); }}>{Object.entries(STATUTS).filter(([k]) => d.devis || !['envoye', 'modif', 'accepte'].includes(k) || k === d.statut).map(([k, x]) => <option key={k} value={k}>{x[0]}</option>)}</select><Retour r={r} />
      <button className="lien rouge" style={{ marginTop: 12 }} disabled={att} onClick={() => { if (confirm('Supprimer définitivement cette demande, ses fichiers et son devis ?')) faire(() => supprimer(d.id), null, enleve); }}>Supprimer cette demande</button></div></>;
}

function Demandes({ depart, S, ouvrir }) {
  const [L, setL] = useState(depart.D), [suite, setSuite] = useState(depart.suite), [un, setUn] = useState(ouvrir), [f, setF] = useState('tout'), [q, setQ] = useState(''), [neuf, setNeuf] = useState(null), [r, att, faire] = useAction();
  const d = L.find((x) => x.id === un), ouvre = (id) => { setUn(id); history.replaceState(null, '', id ? '/admin?d=' + id : '/admin'); scrollTo(0, 0); }, change = (x) => setL((o) => o.map((y) => (y.id === x.id ? x : y)));
  if (d) return <Demande key={d.id} d={d} S={S} change={change} fermer={() => ouvre(null)} enleve={() => { setL(L.filter((x) => x.id !== d.id)); ouvre(null); }} />;
  const V = L.filter((x) => (f === 'tout' || x.statut === f) && (!q.trim() || plat([x.champs.nom, x.champs.entreprise, x.champs.mail, x.champs.tel, noms(x), x.devis?.numero].join(' ')).includes(plat(q.trim()))));
  return <><div className="entete"><h1 style={{ margin: 0, letterSpacing: '-.03em' }}>Demandes</h1><button className="btn b1 mini" onClick={() => setNeuf({ nom: '', tel: '', entreprise: '', projet: '' })}>Nouveau client</button></div>
    {neuf ? <div className="boite" style={{ marginTop: 16 }}><h2>Nouveau client</h2><p className="gris">Pour faire un devis à quelqu’un qui n’a pas rempli le formulaire.</p>{[['nom', 'Nom'], ['tel', 'Numéro WhatsApp'], ['entreprise', 'Entreprise (facultatif)']].map(([k, t]) => <div key={k}><label htmlFor={'n' + k}>{t}</label><input id={'n' + k} type={k === 'tel' ? 'tel' : 'text'} value={neuf[k]} onChange={(e) => setNeuf({ ...neuf, [k]: e.target.value })} /></div>)}<label htmlFor="npr">Son besoin (facultatif)</label><textarea id="npr" value={neuf.projet} onChange={(e) => setNeuf({ ...neuf, projet: e.target.value })} /><Retour r={r} /><div className="rang"><button className="btn b1" disabled={att} onClick={() => faire(() => nouveauClient(neuf), null, (x) => { setL([x.d, ...L]); setNeuf(null); ouvre(x.d.id); })}>Ajouter</button><button className="btn b2 bord" onClick={() => setNeuf(null)}>Annuler</button></div></div> : null}
    {L.length ? <><label htmlFor="ch">Chercher</label><input id="ch" type="search" value={q} placeholder="Nom, téléphone, service, numéro de devis" onChange={(e) => setQ(e.target.value)} />
      <div className="puces" style={{ marginTop: 14 }}>{[['tout', 'Toutes'], ...Object.entries(STATUTS).map(([k, x]) => [k, x[0]])].map(([k, t]) => { const n = k === 'tout' ? L.length : L.filter((x) => x.statut === k).length; return n ? <label key={k}><input type="radio" name="fil" checked={f === k} onChange={() => setF(k)} /><span>{t} ({n})</span></label> : null; })}</div>
      <ul className="liste">{V.map((x) => <li key={x.id}><button className="dem" onClick={() => ouvre(x.id)}><span className="l"><strong>{x.champs.nom}{x.champs.entreprise ? ', ' + x.champs.entreprise : ''}</strong><Puce s={x.statut} /></span><span>{noms(x) || 'Client ajouté par vous'}</span><span className="gris">{jour(x.date)}{x.devis ? ', ' + argent(total(x.devis).total, x.devis.monnaie) : ''}</span></button></li>)}</ul>{V.length ? null : <p className="gris">Aucune demande ne correspond.</p>}</> : <div className="boite" style={{ marginTop: 18 }}><h2>Aucune demande pour le moment</h2><p className="gris">Partagez votre page <a href="/devis">Demander un devis</a> : les demandes arriveront ici.</p></div>}
    {suite ? <><Retour r={neuf ? null : r} /><button className="btn b2 bord" style={{ marginTop: 18 }} disabled={att} onClick={() => faire(() => plusAnciennes(suite), null, (x) => { setL([...L, ...x.D.filter((y) => !L.some((z) => z.id === y.id))]); setSuite(x.suite); })}>Voir les plus anciennes</button></> : null}</>;
}

function Realisations({ v, setV }) {
  const [n, setN] = useState({ titre: '', texte: '', cat: 'web' }), [f, setF] = useState(null), [vue, setVue] = useState(''), [r, att, faire] = useAction();
  useEffect(() => { if (!f) return setVue(''); const u = URL.createObjectURL(f); setVue(u); return () => URL.revokeObjectURL(u); }, [f]);
  const garde = (x, bon, suite) => faire(() => garder('realisations', x), bon, (y) => { setV(y.valeur); suite?.(); });
  return <><h1 style={{ margin: '0 0 18px', letterSpacing: '-.03em' }}>Réalisations</h1>
    <div className="boite"><h2>Ajouter un projet</h2><p className="q">Photo du projet</p>{vue ? <img src={vue} alt="" style={{ width: '100%', maxWidth: 380, borderRadius: 16, display: 'block', marginBottom: 12 }} /> : null}<label className="btn b2 bord mini" htmlFor="ph" style={{ margin: 0, display: 'inline-flex' }}>{f ? 'Changer la photo' : 'Choisir une photo'}</label><input id="ph" type="file" accept="image/*" style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} onChange={(e) => setF(e.target.files[0] || null)} />
      <label htmlFor="ti">Titre</label><input id="ti" maxLength={80} value={n.titre} onChange={(e) => setN({ ...n, titre: e.target.value })} /><label htmlFor="tx">Description</label><textarea id="tx" maxLength={300} value={n.texte} onChange={(e) => setN({ ...n, texte: e.target.value })} /><fieldset><legend>Catégorie</legend><div className="puces">{CATEGORIES_REAL.map(([k, t]) => <label key={k}><input type="radio" name="cat" checked={n.cat === k} onChange={() => setN({ ...n, cat: k })} /><span>{t}</span></label>)}</div></fieldset>
      <Retour r={r} /><button className="btn b1" style={{ marginTop: 20 }} disabled={att} onClick={() => faire(async () => { if (!f) return { erreur: 'Choisissez une photo.' }; if (!n.titre.trim()) return { erreur: 'Écrivez un titre.' }; let photo; try { photo = await envoyerPhoto(f); } catch (e) { return { erreur: e.message }; } return garder('realisations', { ...v, ajouts: [{ ...n, photo }, ...v.ajouts] }); }, 'Le projet est en ligne.', (y) => { setV(y.valeur); setF(null); setN({ titre: '', texte: '', cat: n.cat }); })}>{att ? 'Un instant…' : 'Mettre en ligne'}</button>
      {v.ajouts.length ? <div style={{ marginTop: 28 }}>{v.ajouts.map((x) => <div key={x.photo} className="vig"><img src={'/api/photo/' + x.photo} alt="" /><div><strong>{x.titre}</strong><p className="gris">{CATEGORIES_REAL.find((c) => c[0] === x.cat)[1]}</p><button className="lien rouge" disabled={att} onClick={() => confirm('Retirer « ' + x.titre + ' » du site ?') && garde({ ...v, ajouts: v.ajouts.filter((y) => y !== x) }, 'Projet retiré.')}>Retirer</button></div></div>)}</div> : null}</div>
    <div className="boite"><h2>Projets concepts</h2><p className="gris">Ce sont des exemples fictifs. Décochez-les quand vous aurez de vrais projets.</p>{CONCEPTS.map(([k, t]) => <label key={k} className="case"><input type="checkbox" checked={!v.masques.includes(k)} disabled={att} onChange={() => garde({ ...v, masques: v.masques.includes(k) ? v.masques.filter((x) => x !== k) : [...v.masques, k] }, 'Enregistré.')} />{t}</label>)}</div></>;
}

function Tarifs({ v, setV }) {
  const [t, setT] = useState(v), [r, att, faire, setR] = useAction(), champ = (k, nom) => <div key={k} className="tarif"><label htmlFor={'x' + k}>{nom}</label><input id={'x' + k} value={t[k]} maxLength={30} onChange={(e) => { setR(null); setT({ ...t, [k]: e.target.value }); }} /></div>;
  return <><h1 style={{ margin: 0, letterSpacing: '-.03em' }}>Tarifs</h1><p className="gris" style={{ marginBottom: 18 }}>Les prix affichés sur le site. Vos devis, eux, restent libres.</p>
    <div className="boite"><h2>Audit</h2>{champ('audit', 'Audit complet')}{champ('auditSuivi', 'Audit de suivi des chiffres')}</div>{GROUPES.map(([g, nom, L]) => <div key={g} className="boite"><h2>{nom}</h2>{L.map((x, i) => champ(g + i, x))}</div>)}
    <Retour r={r} /><button className="btn b1" style={{ marginTop: 14 }} disabled={att} onClick={() => faire(() => garder('tarifs', t), 'Les nouveaux prix sont en ligne.', (x) => { const n = { ...t, ...x.valeur }; setT(n); setV(n); })}>Enregistrer les tarifs</button></>;
}

function Reglages({ v, setV }) {
  const [s, setS] = useState(v), [r, att, faire] = useAction(), [m, setM] = useState(['', '', '']), [r2, att2, faire2] = useAction();
  return <><h1 style={{ margin: '0 0 18px', letterSpacing: '-.03em' }}>Réglages</h1>
    <div className="boite"><h2>Vos coordonnées</h2><p className="gris">Les demandes de devis partent vers ce numéro WhatsApp.</p>{[['whatsapp', 'Numéro WhatsApp'], ['email', 'E-mail'], ['instagram', 'Lien Instagram'], ['tiktok', 'Lien TikTok'], ['linkedin', 'Lien LinkedIn']].map(([k, t]) => <div key={k}><label htmlFor={'s' + k}>{t}</label><input id={'s' + k} value={s[k]} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></div>)}<Retour r={r} /><button className="btn b1" style={{ marginTop: 20 }} disabled={att} onClick={() => faire(() => garder('site', s), 'Vos coordonnées sont à jour sur le site.', (x) => { const n = { ...s, ...x.valeur }; setS(n); setV(n); })}>Enregistrer</button></div>
    <form className="boite" onSubmit={(e) => { e.preventDefault(); faire2(() => monMotDePasse(...m), 'Votre mot de passe est changé.', () => setM(['', '', ''])); }}><h2>Changer mon mot de passe</h2><input type="text" name="username" autoComplete="username" defaultValue="khadijetou" hidden readOnly />{['Mot de passe actuel', 'Nouveau mot de passe', 'Écrivez-le encore une fois'].map((t, i) => <div key={t}><label htmlFor={'m' + i}>{t}</label><input id={'m' + i} type="password" autoComplete={i ? 'new-password' : 'current-password'} required value={m[i]} onChange={(e) => setM(m.map((x, j) => (j === i ? e.target.value : x)))} /></div>)}<Retour r={r2} /><button className="btn b1" style={{ marginTop: 20 }} disabled={att2}>Changer</button></form></>;
}

export default function Admin({ depart, demandes, ouvrir }) {
  const [o, setO] = useState('demandes'), [c, setC] = useState(depart), met = (k) => (v) => setC((x) => ({ ...x, [k]: v }));
  return <div className="adm"><div className="dk tetea"><div><Logo /><a className="lien" href="/" target="_blank">Voir le site</a><form action={sortir}><button className="lien">Sortir</button></form></div></div>
    <div className="onglets"><nav aria-label="Admin">{ONGLETS.map(([k, t, I]) => <button key={k} aria-current={o === k ? 'page' : undefined} onClick={() => { if (k === 'demandes' && o === k) { history.replaceState(null, '', '/admin'); location.reload(); return; } setO(k); scrollTo(0, 0); }}><I size={18} aria-hidden="true" />{t}</button>)}</nav></div>
    <main><div hidden={o !== 'demandes'}><Demandes depart={demandes} S={c.site} ouvrir={ouvrir} /></div>{o === 'newsletter' ? <Newsletter /> : null}{o === 'realisations' ? <Realisations v={c.realisations} setV={met('realisations')} /> : null}{o === 'tarifs' ? <Tarifs v={c.tarifs} setV={met('tarifs')} /> : null}{o === 'reglages' ? <Reglages v={c.site} setV={met('site')} /> : null}</main></div>;
}
