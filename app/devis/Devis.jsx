'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { upload } from '@vercel/blob/client';
import { Entete, Pied } from '@/composants/Cadre';
import { ClipboardCheck, Globe, LayoutDashboard, Languages, Lightbulb, Link2, Megaphone, MessageCircle, Palette, Paperclip, Plus, Send, Share2, Smartphone, UserPlus, X } from 'lucide-react';
import { DELAIS, MAIL, SERVICES, lienWa, numero, versLien } from '@/lib/base';
import { toutesLesLangues } from '@/lib/langues';

const ID = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const VIDE = { services: {}, projet: '', couleurs: '', polices: '', exemples: [], delai: '', budget: '', nom: '', entreprise: '', tel: '', mail: '', ville: '' };
const ICONES = { web: Globe, webapp: LayoutDashboard, mobile: Smartphone, design: Palette, cm: Share2, pub: Megaphone, audit: ClipboardCheck, idee: Lightbulb };
const TITRES = ['De quoi avez-vous besoin ?', 'Quelques précisions', 'Votre projet', 'Pour vous répondre'];

// Champ pour ajouter sa propre réponse à une liste.
function Ajouter({ id, texte, ajoute }) {
  const [t, setT] = useState(''), ok = () => { const x = t.trim().slice(0, 60); if (x) { ajoute(x[0].toUpperCase() + x.slice(1)); setT(''); } };
  return <div className="ajo"><label htmlFor={id} className="cache">{texte}</label><input id={id} value={t} maxLength={60} placeholder={texte} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} onBlur={ok} /><button type="button" className="btn b2 bord" onMouseDown={(e) => e.preventDefault()} onClick={ok}><Plus size={19} aria-hidden="true" />Ajouter</button></div>;
}
function Liens({ id, v, mettre, texte }) {
  const L = v?.length ? v : [''], change = (i, x) => mettre(L.map((y, k) => (k === i ? x : y)));
  return <fieldset><legend>{texte}</legend>{L.map((x, i) => { const faux = x.trim() && !versLien(x); return <div key={i}><div className="url"><Link2 size={19} aria-hidden="true" /><input type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label={texte + ', lien ' + (i + 1)} aria-invalid={!!faux} placeholder="https://" value={x} onChange={(e) => change(i, e.target.value)} onBlur={() => { const y = versLien(x); if (y && y !== x) change(i, y); }} />{L.length > 1 ? <button type="button" className="lien" onClick={() => mettre(L.filter((_, k) => k !== i))}>Retirer</button> : null}</div>{faux ? <p className="gris">Ce lien n’est pas complet. Exemple : https://instagram.com/votrecompte</p> : null}</div>; })}
    {L.length < 10 ? <button type="button" className="lien" onClick={() => mettre([...L, ''])}>Ajouter un autre lien</button> : null}</fieldset>;
}
function Question({ s, q: [k, texte, type, choix = [], montre], v, mettre }) {
  const id = s + '-' + k, [tout, setTout] = useState(false), [cher, setCher] = useState(''), langues = useMemo(() => (type === 'langues' && tout ? toutesLesLangues() : []), [type, tout]);
  if (type === 'liens') return <Liens id={id} v={v} mettre={mettre} texte={texte} />;
  if (type === 'texte') return <><label htmlFor={id}>{texte}</label><input id={id} value={v || ''} maxLength={200} onChange={(e) => mettre(e.target.value)} /></>;
  if (type === 'long') return <><label htmlFor={id}>{texte}</label><textarea id={id} value={v || ''} maxLength={1500} onChange={(e) => mettre(e.target.value)} /></>;
  const un = type === 'un', L = un ? (v ? [v] : []) : Array.isArray(v) ? v : [], vus = montre && !tout ? choix.filter((c, i) => i < montre || L.includes(c)) : choix, miens = L.filter((c) => !choix.includes(c));
  const coche = (c) => mettre(un ? c : L.includes(c) ? L.filter((x) => x !== c) : [...L, c]), sans = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return <fieldset><legend>{texte}{un ? null : <span className="gris" style={{ fontWeight: 400, fontFamily: 'var(--texte)' }}> (plusieurs choix possibles)</span>}</legend>
    <div className="puces">{vus.map((c) => <label key={c}><input type={un ? 'radio' : 'checkbox'} name={id} checked={L.includes(c)} onChange={() => coche(c)} /><span>{c}</span></label>)}
      {miens.map((c) => <button key={c} type="button" className="plus" aria-label={'Retirer ' + c} onClick={() => mettre(un ? '' : L.filter((x) => x !== c))}>{c}<X size={17} aria-hidden="true" /></button>)}
      {(montre && choix.length > montre) || type === 'langues' ? <button type="button" className="voir" aria-expanded={tout} onClick={() => setTout(!tout)}>{type === 'langues' ? <Languages size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}{tout ? 'Réduire' : type === 'langues' ? 'Autres langues' : 'Voir plus'}</button> : null}</div>
    {type === 'langues' && tout ? <div className="langs"><label htmlFor={id + '-c'} className="cache">Chercher une langue</label><input id={id + '-c'} type="search" placeholder="Chercher une langue" value={cher} onChange={(e) => setCher(e.target.value)} /><ul>{langues.filter((l) => !choix.includes(l) && sans(l).includes(sans(cher.trim()))).map((l) => <li key={l}><label><input type="checkbox" checked={L.includes(l)} onChange={() => coche(l)} />{l}</label></li>)}</ul></div> : null}
    <Ajouter key={id} id={id + '-a'} texte={type === 'langues' ? 'Une langue absente de la liste' : un ? 'Autre réponse' : k === 'options' ? 'Autre fonctionnalité' : 'Autre choix'} ajoute={(x) => { const deja = choix.find((c) => sans(c) === sans(x)) || x; mettre(un ? deja : [...new Set([...L, deja])]); }} /></fieldset>;
}

export default function Devis({ S }) {
  const par = useSearchParams(), [n, setN] = useState(0), [c, setC] = useState(VIDE), [fich, setFich] = useState([]), [err, setErr] = useState(''), [envoi, setEnvoi] = useState(''), [fini, setFini] = useState(null), [conseils, setConseils] = useState(false), haut = useRef(null), id = useRef(''), deja = useRef({}), piege = useRef(null);
  const met = (k) => (e) => setC((o) => ({ ...o, [k]: e.target.value }));
  useEffect(() => { // le service choisi sur une autre page est déjà coché
    const s = SERVICES.find((x) => x.id === par.get('s')), ch = par.get('c'); let vieux = null; try { vieux = JSON.parse(sessionStorage.getItem('devis')); } catch (_) {}
    const base = { ...VIDE, ...(vieux || {}) }; if (!Array.isArray(base.exemples)) base.exemples = [];
    if (s) { const rep = { ...base.services[s.id] }, q = s.q.find((x) => x[3]?.includes(ch)); if (q) rep[q[0]] = q[2] === 'un' ? ch : [...new Set([...(rep[q[0]] || []), ch])]; base.services = { ...base.services, [s.id]: rep }; if (ch && !q) base.projet = base.projet || 'Je suis intéressé par : ' + ch.slice(0, 80) + '.'; }
    setC(base);
    fetch('/api/client').then((r) => r.json()).then((x) => { if (x.nom) setC((o) => ({ ...o, nom: o.nom || x.nom, mail: o.mail || x.mail })); }).catch(() => {});
  }, []);
  useEffect(() => { if (c !== VIDE) try { sessionStorage.setItem('devis', JSON.stringify(c)); } catch (_) {} }, [c]);
  const choisis = SERVICES.filter((s) => c.services[s.id]);
  const aller = (k) => { setErr(''); setN(k); setTimeout(() => { haut.current?.scrollIntoView({ block: 'start' }); haut.current?.focus({ preventScroll: true }); }, 0); };
  const suite = () => {
    if (n === 0 && !choisis.length) return setErr('Choisissez au moins un service.');
    if (n === 2 && c.projet.trim().length < 10) return setErr('Décrivez votre projet en une phrase ou deux.');
    aller(n + 1);
  };
  const ajouter = (e) => {
    const L = [...e.target.files]; e.target.value = ''; const gros = L.find((f) => f.size > 25 * 1024 * 1024);
    setErr(gros ? `« ${gros.name} » dépasse 25 Mo.` : fich.length + L.length > 6 ? 'Vous pouvez joindre 6 fichiers au plus.' : ''); id.current = ''; deja.current = {};
    setFich((o) => [...o, ...L.filter((f) => f.size <= 25 * 1024 * 1024)].slice(0, 6));
  };
  const envoyer = async (e) => {
    e.preventDefault(); if (envoi) return; setErr('');
    const m = !c.nom.trim() ? ['nom', 'Écrivez votre nom.'] : numero(c.tel).length < 9 ? ['tel', 'Le numéro WhatsApp n’est pas complet.'] : !MAIL.test(c.mail.trim()) ? ['mail', 'L’adresse e-mail n’est pas complète.'] : !c.entreprise.trim() ? ['entreprise', 'Écrivez le nom de votre entreprise ou de votre projet.'] : !c.ville.trim() ? ['ville', 'Écrivez votre ville.'] : null; if (m) { document.getElementById(m[0])?.focus(); return setErr(m[1]); }
    id.current ||= ID(); const i = id.current;
    try {
      for (let k = 0; k < fich.length; k++) if (!deja.current[k]) { setEnvoi(`Envoi du fichier ${k + 1} sur ${fich.length}…`); await upload(`demandes/${i}/f${k}`, fich[k], { access: 'private', handleUploadUrl: '/api/depot', contentType: 'application/octet-stream' }).catch(() => { throw new Error('Un fichier n’a pas pu être envoyé. Vérifiez votre connexion et réessayez.'); }); deja.current[k] = true; }
      setEnvoi('Enregistrement…');
      const r = await fetch('/api/demandes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: i, site2: piege.current.value, conseils, champs: { ...c, fichiers: fich.map((f) => f.name) } }) }), j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erreur || 'L’envoi n’a pas marché. Réessayez dans un instant.');
      const lien = location.origin + '/suivi/' + i, msg = `Bonjour Proxima Digital, je suis ${c.nom.trim()}${c.entreprise.trim() ? ' (' + c.entreprise.trim() + ')' : ''}.\nJe souhaite un devis pour : ${choisis.map((s) => s.nom).join(', ')}.\n\nMon cahier des charges :\n${lien}`;
      try { sessionStorage.removeItem('devis'); } catch (_) {}
      setFini({ wa: lienWa(S.whatsapp, msg), lien, id: i, relie: j.relie }); setTimeout(() => haut.current?.scrollIntoView({ block: 'start' }), 0);
    } catch (x) { setErr(x.message); } finally { setEnvoi(''); }
  };
  return (<>
    <section className="dk haut"><Entete actif="/devis" /><div className="dedans" style={{ maxWidth: 860, paddingLeft: 20, paddingRight: 20 }}><h1 style={{ margin: 0, fontSize: 'clamp(33px,5vw,56px)', lineHeight: 1.06, letterSpacing: '-.035em' }}>Votre devis commence ici</h1><p>Décrivez votre projet, joignez votre charte graphique et envoyez le tout sur WhatsApp. Vous recevez votre devis en retour.</p></div></section>
    <main className="page" ref={haut} tabIndex={-1} style={{ outline: 'none', scrollMarginTop: 0 }}>
      {fini ? <div className="boite"><h2>Dernière étape : prévenez-nous</h2><p className="gris">Votre demande est enregistrée. Envoyez-la sur WhatsApp pour que nous préparions votre devis.</p>
        <a className="btn bv" style={{ width: '100%', marginTop: 22 }} href={fini.wa}><MessageCircle size={20} aria-hidden="true" />Envoyer sur WhatsApp</a>
        <p style={{ margin: '22px 0 0' }}>Votre devis s’affichera sur <a href={fini.lien}>votre page personnelle</a>. {fini.relie ? 'Vous le retrouvez aussi dans votre ' : 'Gardez ce lien : lui seul permet de l’ouvrir.'}{fini.relie ? <a href="/client">espace client</a> : null}{fini.relie ? '.' : ''}</p>{fini.relie ? null : <><p style={{ margin: '18px 0 0' }}>Pour ne pas le perdre, créez votre compte : votre demande y sera déjà.</p><a className="btn b2 bord" style={{ marginTop: 14 }} href={'/client?d=' + fini.id}><UserPlus size={19} aria-hidden="true" />Créer mon compte</a></>}</div>
      : <form onSubmit={envoyer} noValidate>
        <ol className="pas" aria-hidden="true">{TITRES.map((t, i) => <li key={t} className={i <= n ? 'fait2' : undefined} />)}</ol>
        <p className="gris" style={{ margin: '0 0 6px' }}>Étape {n + 1} sur 4</p>
        <h2 style={{ margin: '0 0 18px', fontSize: 31, lineHeight: 1.15, letterSpacing: '-.025em' }}>{TITRES[n]}</h2>
        {n === 0 ? <fieldset><legend className="gris" style={{ fontWeight: 400, margin: 0 }}>Vous pouvez en choisir plusieurs.</legend><div className="choix">{SERVICES.map((s) => <label key={s.id}><input type="checkbox" checked={!!c.services[s.id]} onChange={() => { setErr(''); setC((o) => { const v = { ...o.services }; if (v[s.id]) delete v[s.id]; else v[s.id] = {}; return { ...o, services: v }; }); }} /><span>{(() => { const I = ICONES[s.id]; return <i className="pastille"><I size={20} aria-hidden="true" /></i>; })()}<span style={{ all: 'unset', display: 'block' }}><b>{s.nom}</b><small>{s.aide}</small></span></span></label>)}</div></fieldset> : null}
        {n === 1 ? choisis.map((s) => <div key={s.id} className="boite"><h2>{s.nom}</h2>{s.q.map((q) => <Question key={q[0]} s={s.id} q={q} v={c.services[s.id][q[0]]} mettre={(v) => setC((o) => ({ ...o, services: { ...o.services, [s.id]: { ...o.services[s.id], [q[0]]: v } } }))} />)}</div>) : null}
        {n === 2 ? <><div className="boite"><h2>Cahier des charges</h2><label htmlFor="projet">Expliquez votre projet</label><textarea id="projet" style={{ minHeight: 180 }} maxLength={4000} value={c.projet} onChange={met('projet')} placeholder="Votre activité, ce que vous voulez, pour qui…" /><Liens id="exemples" texte="Des exemples que vous aimez" v={c.exemples} mettre={(v) => setC((o) => ({ ...o, exemples: v }))} />
          <fieldset><legend>Pour quand ?</legend><div className="puces">{DELAIS.map((d) => <label key={d}><input type="radio" name="delai" checked={c.delai === d} onChange={() => setC((o) => ({ ...o, delai: d }))} /><span>{d}</span></label>)}</div></fieldset>
          <label htmlFor="budget">Votre budget, si vous en avez un</label><input id="budget" maxLength={60} value={c.budget} onChange={met('budget')} /></div>
          <div className="boite"><h2>Charte graphique</h2><p className="gris">Pas encore de charte ? Laissez vide.</p><div className="deuxc"><div><label htmlFor="couleurs">Vos couleurs</label><input id="couleurs" maxLength={200} value={c.couleurs} onChange={met('couleurs')} placeholder="Bleu marine, doré…" /></div><div><label htmlFor="polices">Vos polices</label><input id="polices" maxLength={200} value={c.polices} onChange={met('polices')} /></div></div>
            <p className="q">Logo, charte, photos, documents</p><label className="btn b2 bord" htmlFor="fichiers" style={{ margin: 0 }}><Paperclip size={19} aria-hidden="true" />Ajouter des fichiers</label><input id="fichiers" type="file" multiple onChange={ajouter} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
            {fich.length ? <ul className="fich">{fich.map((f, i) => <li key={i}>{f.name}<button type="button" className="lien" onClick={() => { id.current = ''; deja.current = {}; setFich(fich.filter((_, k) => k !== i)); }}>Retirer</button></li>)}</ul> : <p className="gris">6 fichiers au plus, 25 Mo chacun.</p>}</div></> : null}
        {n === 3 ? <div className="boite"><p className="gris" style={{ margin: 0 }}>Tous les champs sont obligatoires.</p><div className="deuxc">{[['nom', 'Votre nom', 'name', 'text'], ['tel', 'Votre numéro WhatsApp', 'tel', 'tel'], ['mail', 'Votre e-mail', 'email', 'email'], ['entreprise', 'Votre entreprise ou projet', 'organization', 'text'], ['ville', 'Votre ville', 'address-level2', 'text']].map(([k, t, a, y]) => <div key={k}><label htmlFor={k}>{t}</label><input id={k} type={y} autoComplete={a} required value={c[k]} onChange={met(k)} /></div>)}</div><label className="case" style={{ marginTop: 22 }}><input type="checkbox" checked={conseils} onChange={(e) => setConseils(e.target.checked)} />Envoyez-moi aussi des conseils gratuits et des offres par e-mail. J’arrête quand je veux.</label><p className="gris" style={{ marginTop: 20 }}>Sans cette case, vos informations servent seulement à préparer votre devis. Vous pouvez demander leur suppression sur WhatsApp.</p></div> : null}
        <div className="piege" aria-hidden="true"><label>Ne pas remplir<input ref={piege} name="site2" tabIndex={-1} autoComplete="off" /></label></div>
        {err ? <p className="err" role="alert">{err}</p> : null}
        <div className="rang">{n ? <button type="button" className="btn b2 bord" onClick={() => aller(n - 1)}>Retour</button> : null}{n < 3 ? <button key="suite" type="button" className="btn b1" style={{ flex: 1 }} onClick={suite}>Continuer</button> : <button key="env" className="btn b1" style={{ flex: 1 }} disabled={!!envoi}><Send size={19} aria-hidden="true" />{envoi || 'Envoyer ma demande'}</button>}</div>
      </form>}
    </main>
    <Pied S={S} sansBulle />
  </>);
}
