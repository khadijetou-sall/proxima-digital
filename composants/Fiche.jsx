// Affichage commun à la page du client et à l’admin.
import { ETAPES, FACTURES, SERVICES, argent, etatFacture, jour, total } from '@/lib/base';
const Liens = ({ l }) => [].concat(l).map((x, i) => <span key={i} style={{ display: 'block' }}>{/^https?:\/\//.test(x) ? <a href={x} target="_blank" rel="noreferrer nofollow">{x}</a> : x}</span>);
export function CahierDesCharges({ d }) {
  const c = d.champs, L = [['Projet', c.projet], ['Exemples', c.exemples?.length ? <Liens l={c.exemples} /> : ''], ['Pour quand', c.delai], ['Budget', c.budget], ['Couleurs', c.couleurs], ['Polices', c.polices]].filter((x) => x[1]);
  return (<>
    {c.services.map((s) => { const x = SERVICES.find((y) => y.id === s.id), q = x.q.filter((y) => s.rep[y[0]]); return <div key={s.id} style={{ marginTop: 22 }}><h3>{x.nom}</h3>{q.length ? <dl>{q.map((y) => <div key={y[0]}><dt>{y[1]}</dt><dd>{y[2] === 'liens' ? <Liens l={s.rep[y[0]]} /> : [].concat(s.rep[y[0]]).join(', ')}</dd></div>)}</dl> : null}</div>; })}
    {L.length ? <dl style={{ marginTop: 22 }}>{L.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl> : null}
    {c.fichiers.length ? <><p className="q">Fichiers joints</p><ul className="fich">{c.fichiers.map((f, i) => <li key={i}><a href={`/api/fichier/${d.id}/${i}`} target="_blank" rel="noreferrer">{f}</a></li>)}</ul></> : null}
  </>);
}
// En Mauritanie, beaucoup comptent encore en anciennes ouguiyas (1 MRU = 10 MRO).
const Ancienne = ({ n, m }) => (m === 'MRU' ? <div className="gris" style={{ margin: 0 }}><span>En anciennes ouguiyas</span><span>{argent(n * 10, 'MRO')}</span></div> : null);
export function LeDevis({ d, S }) {
  const v = d.devis, t = total(v), m = (n) => argent(n, v.monnaie), fin = new Date(new Date(v.date).getTime() + v.valide * 864e5);
  return (
    <div className="devis"><div className="entete"><div><h2>Devis {v.numero}</h2><p className="gris">Du {jour(v.date)}, valable jusqu’au {jour(fin)}</p></div><div style={{ lineHeight: 1.4 }}><strong>Proxima Digital</strong><br />{S.tel}<br />{S.email}</div></div>
      <p style={{ margin: '18px 0 0' }}>Pour : <strong>{d.champs.nom}</strong>{d.champs.entreprise ? ', ' + d.champs.entreprise : ''}{v.pays && v.pays !== 'Autre pays' ? ', ' + v.pays : ''}</p>
      <table><thead><tr><th>Prestation</th><th className="n">Quantité</th><th className="n">Prix unitaire</th><th className="n">Total</th></tr></thead><tbody>{v.lignes.map((l, i) => <tr key={i}><td>{l.texte}{l.qte !== 1 ? <span className="gris qt"> × {l.qte}</span> : null}</td><td className="n">{l.qte}</td><td className="n">{m(l.prix)}</td><td className="n">{m(l.qte * l.prix)}</td></tr>)}</tbody></table>
      <div className="resume">{v.remise ? <><div><span>Sous-total</span><span>{m(t.sous)}</span></div><div><span>Remise {v.remise} %</span><span>−{m(t.remise)}</span></div></> : null}<div className="tot"><span>Total</span><span>{m(t.total)}</span></div><Ancienne n={t.total} m={v.monnaie} />{v.acompte ? <div><span>À payer au démarrage ({v.acompte} %)</span><strong>{m(t.acompte)}</strong></div> : null}</div>
      {v.delai ? <p style={{ margin: '20px 0 0' }}><strong>Délai :</strong> {v.delai}</p> : null}{v.note ? <p style={{ margin: '12px 0 0', whiteSpace: 'pre-line' }}>{v.note}</p> : null}</div>
  );
}
export function Avancement({ p }) {
  return <><div className="entete"><h2>Votre projet est à {p.avance} %</h2>{p.jours && p.avance < 100 ? <span className="puce" style={{ background: '#D5F4FB', color: '#0A4A5C' }}>{p.jours} {p.jours > 1 ? 'jours restants' : 'jour restant'}</span> : null}</div>
    <div className="barre" role="progressbar" aria-valuenow={p.avance} aria-valuemin={0} aria-valuemax={100} aria-label="Avancement du projet"><i style={{ width: p.avance + '%' }} /></div>
    <ol className="etapes">{ETAPES.map((e) => <li key={e[0]} className={e[1] === p.etape ? 'ici' : undefined}>{e[1]}</li>)}</ol>
    {p.message ? <p style={{ whiteSpace: 'pre-line', margin: '20px 0 0' }}>{p.message}</p> : null}{p.lien ? <a className="btn b1 mini" style={{ marginTop: 18 }} href={p.lien} rel="noreferrer">Voir le travail en cours</a> : null}</>;
}

export const PuceF = ({ f }) => { const e = FACTURES[etatFacture(f)]; return <span className="puce" style={{ background: e[1], color: e[2] }}>{e[0]}</span>; };
export function MesFactures({ d }) { // liste vue par le client, sans les factures annulées
  const F = (d.factures || []).filter((f) => !f.annulee); if (!F.length) return null;
  return <div className="boite noimp"><h2>Vos factures</h2><ul className="fich">{F.map((f) => <li key={f.numero}><span><a href={`/suivi/${d.id}/${f.numero}`}>Facture {f.numero}</a><br /><span className="gris">{jour(f.date)}, {argent(total(f).total, f.monnaie)}</span>{f.paye ? <><br /><a href={`/suivi/${d.id}/${f.recu}`}>Reçu {f.recu}</a></> : null}</span><PuceF f={f} /></li>)}</ul></div>;
}
const Vendeur = ({ S, M }) => <div style={{ lineHeight: 1.4 }}><strong>{M.nom || 'Proxima Digital'}</strong>{M.adresse ? <><br /><span style={{ whiteSpace: 'pre-line' }}>{M.adresse}</span></> : null}<br />{S.tel}<br />{S.email}{M.identite ? <><br /><span className="gris" style={{ whiteSpace: 'pre-line' }}>{M.identite}</span></> : null}</div>;
const Pour = ({ d }) => <p style={{ margin: '18px 0 0' }}>Client : <strong>{d.champs.nom}</strong>{d.champs.entreprise ? ', ' + d.champs.entreprise : ''}{d.champs.ville ? ', ' + d.champs.ville : ''}</p>;
export function LaFacture({ d, f, S, M }) {
  const t = total(f), m = (n) => argent(n, f.monnaie);
  return <div className="devis"><div className="entete"><div><h1 className="tdoc">Facture {f.numero}</h1><p className="gris">Du {jour(f.date)}{f.devis ? `, sur le devis ${f.devis}` : ''}</p><p style={{ margin: '10px 0 0' }}><PuceF f={f} /></p></div><Vendeur S={S} M={M} /></div><Pour d={d} />
    <table><thead><tr><th>Prestation</th><th className="n">Quantité</th><th className="n">Prix unitaire</th><th className="n">Total</th></tr></thead><tbody>{f.lignes.map((l, i) => <tr key={i}><td>{l.texte}{l.qte !== 1 ? <span className="gris qt"> × {l.qte}</span> : null}</td><td className="n">{l.qte}</td><td className="n">{m(l.prix)}</td><td className="n">{m(l.qte * l.prix)}</td></tr>)}</tbody></table>
    <div className="resume">{f.remise ? <><div><span>Sous-total</span><span>{m(t.sous)}</span></div><div><span>Remise {f.remise} %</span><span>−{m(t.remise)}</span></div></> : null}<div className="tot"><span>{f.paye ? 'Total payé' : 'Total à payer'}</span><span>{m(t.total)}</span></div><Ancienne n={t.total} m={f.monnaie} /></div>
    {f.annulee ? null : f.paye ? <p style={{ margin: '20px 0 0' }}><strong>Payée le {jour(f.paye.date)}</strong> ({f.paye.moyen})</p> : <p style={{ margin: '20px 0 0' }}><strong>{f.echeance ? 'À payer avant le ' + jour(f.echeance) : 'À payer à la réception'}</strong></p>}
    {!f.paye && !f.annulee && M.paiement ? <p style={{ margin: '12px 0 0', whiteSpace: 'pre-line' }}><strong>Comment payer</strong><br />{M.paiement}</p> : null}{f.note ? <p style={{ margin: '12px 0 0', whiteSpace: 'pre-line' }}>{f.note}</p> : null}</div>;
}
export function LeRecu({ d, f, S, M }) {
  const L = [['Montant reçu', argent(total(f).total, f.monnaie)], ['Date du paiement', jour(f.paye.date)], ['Moyen de paiement', f.paye.moyen], ['Référence', f.paye.ref], ['Pour la facture', f.numero]].filter((x) => x[1]);
  return <div className="devis"><div className="entete"><div><h1 className="tdoc">Reçu {f.recu}</h1><p className="gris">Paiement bien reçu, merci.</p></div><Vendeur S={S} M={M} /></div><Pour d={d} />
    <table><tbody>{L.map(([a, b]) => <tr key={a}><th scope="row" style={{ borderBottom: '1px solid #E3E6EE' }}>{a}</th><td className="n vu"><strong>{b}</strong></td></tr>)}</tbody></table></div>;
}
