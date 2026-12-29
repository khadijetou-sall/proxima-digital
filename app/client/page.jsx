import { ChevronRight, FileText, FolderOpen, MessageCircle, Plus, UserRound } from 'lucide-react';
import { Entete, Pied } from '@/composants/Cadre';
import { client } from '@/lib/clients';
import { contenu } from '@/lib/contenu';
import { lire } from '@/lib/demandes';
import { SERVICES, STATUTS, argent, jour, total } from '@/lib/base';
import { ID } from '@/lib/stock';
import { Acces } from './Formes';
import { ajouter } from './actions';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Espace client', description: 'Créez votre compte et suivez vos projets, vos devis et leur avancement avec Proxima Digital.' };
export default async function Page({ searchParams }) {
  const { d: q } = await searchParams, d = typeof q === 'string' && ID.test(q) ? q : '', [{ site: S }, c] = await Promise.all([contenu(), client().catch(() => null)]), L = c ? (await Promise.all(c.demandes.map(lire))).filter(Boolean) : [], neuf = c && d && !c.demandes.includes(d) ? await lire(d) : null;
  return (<>
    <section className="dk haut"><Entete actif="/client" /><div className="dedans" style={{ maxWidth: 860, paddingLeft: 20, paddingRight: 20 }}><h1 style={{ margin: 0, fontSize: 'clamp(29px,4vw,46px)', lineHeight: 1.15, letterSpacing: '-.02em' }}>{c ? 'Bonjour ' + c.nom : 'Espace client'}</h1><p>{c ? 'Vos projets, vos devis et leur avancement.' : 'Créez votre compte ou connectez-vous pour suivre vos projets et vos devis.'}</p></div></section>
    <main className="page">{c ? <>{neuf && !neuf.client ? <form action={ajouter} className="boite"><h2>Ajouter ce projet à votre espace ?</h2><p className="gris">Demande de {neuf.champs.nom}, du {jour(neuf.date)}.</p><input type="hidden" name="d" value={d} /><button className="btn b1" style={{ marginTop: 18 }}><Plus size={19} aria-hidden="true" />Ajouter</button></form> : null}
      {L.length ? <ul className="liste" style={{ marginTop: 0 }}>{L.map((d) => { const n = d.champs.services.map((s) => SERVICES.find((x) => x.id === s.id)?.nom).join(', ') || 'Votre projet'; return <li key={d.id}><a className="boite projet" href={'/suivi/' + d.id}><i className="tuile"><FolderOpen size={26} aria-hidden="true" /></i><div><strong>{n}</strong><p className="gris">Demande du {jour(d.date)}{d.devis ? ', devis de ' + argent(total(d.devis).total, d.devis.monnaie) : ''}</p>{d.projet && ['encours', 'livre'].includes(d.statut) ? <><div className="barre"><i style={{ width: d.projet.avance + '%' }} /></div><p className="gris">{d.projet.etape}, {d.projet.avance} %</p></> : null}<span className="puce" style={{ background: STATUTS[d.statut][1], color: STATUTS[d.statut][2], marginTop: 10 }}>{STATUTS[d.statut][0]}</span></div><ChevronRight size={22} aria-hidden="true" /></a></li>; })}</ul> : <div className="boite"><div className="avec"><i className="tuile"><FolderOpen size={26} aria-hidden="true" /></i><h2>Aucun projet pour le moment</h2></div><p className="gris" style={{ marginTop: 14 }}>Demandez un devis : il s’affichera ici, avec l’avancement de votre projet.</p></div>}
      <div className="rang"><a className="btn b1" href="/devis"><FileText size={19} aria-hidden="true" />Nouveau projet</a><a className="btn b2 bord" href={'https://wa.me/' + S.whatsapp}><MessageCircle size={19} aria-hidden="true" />Écrire à Proxima</a><a className="btn b2 bord" href="/client/compte"><UserRound size={19} aria-hidden="true" />Mon compte</a></div></>
      : <Acces d={d} wa={S.whatsapp} />}</main>
    <Pied S={S} sansBulle />
  </>);
}
