// Affichage commun à la page du client et à l’admin.
import { ETAPES, SERVICES, argent, jour, total } from '@/lib/base';
const Liens = ({ l }) => [].concat(l).map((x, i) => <span key={i} style={{ display: 'block' }}>{/^https?:\/\//.test(x) ? <a href={x} target="_blank" rel="noreferrer nofollow">{x}</a> : x}</span>);
export function CahierDesCharges({ d }) {
  const c = d.champs, L = [['Projet', c.projet], ['Exemples', c.exemples?.length ? <Liens l={c.exemples} /> : ''], ['Pour quand', c.delai], ['Budget', c.budget], ['Couleurs', c.couleurs], ['Polices', c.polices]].filter((x) => x[1]);
  return (<>
    {c.services.map((s) => { const x = SERVICES.find((y) => y.id === s.id), q = x.q.filter((y) => s.rep[y[0]]); return <div key={s.id} style={{ marginTop: 22 }}><h3>{x.nom}</h3>{q.length ? <dl>{q.map((y) => <div key={y[0]}><dt>{y[1]}</dt><dd>{y[2] === 'liens' ? <Liens l={s.rep[y[0]]} /> : [].concat(s.rep[y[0]]).join(', ')}</dd></div>)}</dl> : null}</div>; })}
    {L.length ? <dl style={{ marginTop: 22 }}>{L.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl> : null}
    {c.fichiers.length ? <><p className="q">Fichiers joints</p><ul className="fich">{c.fichiers.map((f, i) => <li key={i}><a href={`/api/fichier/${d.id}/${i}`} target="_blank" rel="noreferrer">{f}</a></li>)}</ul></> : null}
  </>);
}
export function LeDevis({ d, S }) {
  const v = d.devis, t = total(v), m = (n) => argent(n, v.monnaie), fin = new Date(new Date(v.date).getTime() + v.valide * 864e5);
  return (
    <div className="devis"><div className="entete"><div><h2>Devis {v.numero}</h2><p className="gris">Du {jour(v.date)}, valable jusqu’au {jour(fin)}</p></div><div style={{ lineHeight: 1.4 }}><strong>Proxima Digital</strong><br />{S.tel}<br />{S.email}</div></div>
      <p style={{ margin: '18px 0 0' }}>Pour : <strong>{d.champs.nom}</strong>{d.champs.entreprise ? ', ' + d.champs.entreprise : ''}</p>
      <table><thead><tr><th>Prestation</th><th className="n">Quantité</th><th className="n">Prix unitaire</th><th className="n">Total</th></tr></thead><tbody>{v.lignes.map((l, i) => <tr key={i}><td>{l.texte}{l.qte !== 1 ? <span className="gris qt"> × {l.qte}</span> : null}</td><td className="n">{l.qte}</td><td className="n">{m(l.prix)}</td><td className="n">{m(l.qte * l.prix)}</td></tr>)}</tbody></table>
      <div className="resume">{v.remise ? <><div><span>Sous-total</span><span>{m(t.sous)}</span></div><div><span>Remise {v.remise} %</span><span>−{m(t.remise)}</span></div></> : null}<div className="tot"><span>Total</span><span>{m(t.total)}</span></div>{v.acompte ? <div><span>À payer au démarrage ({v.acompte} %)</span><strong>{m(t.acompte)}</strong></div> : null}</div>
      {v.delai ? <p style={{ margin: '20px 0 0' }}><strong>Délai :</strong> {v.delai}</p> : null}{v.note ? <p style={{ margin: '12px 0 0', whiteSpace: 'pre-line' }}>{v.note}</p> : null}</div>
  );
}
export function Avancement({ p }) {
  return <><div className="entete"><h2>{p.etape}, {p.avance} %</h2>{p.jours && p.avance < 100 ? <span className="puce" style={{ background: '#D5F4FB', color: '#0A4A5C' }}>{p.jours} {p.jours > 1 ? 'jours restants' : 'jour restant'}</span> : null}</div>
    <div className="barre" role="progressbar" aria-valuenow={p.avance} aria-valuemin={0} aria-valuemax={100} aria-label="Avancement du projet"><i style={{ width: p.avance + '%' }} /></div>
    <ol className="etapes">{ETAPES.map((e) => <li key={e[0]} className={e[1] === p.etape ? 'ici' : undefined}>{e[1]}</li>)}</ol>
    {p.message ? <p style={{ whiteSpace: 'pre-line', margin: '20px 0 0' }}>{p.message}</p> : null}{p.lien ? <a className="btn b1 mini" style={{ marginTop: 18 }} href={p.lien} rel="noreferrer">Voir le travail en cours</a> : null}</>;
}
