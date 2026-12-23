import { ChevronRight, FileText, FolderOpen, LogOut, MessageCircle, UserRound } from 'lucide-react';
import { Entete, Pied } from '@/composants/Cadre';
import { client } from '@/lib/clients';
import { contenu } from '@/lib/contenu';
import { lire } from '@/lib/demandes';
import { SERVICES, STATUTS, argent, jour, total } from '@/lib/base';
import { Entrer } from './Formes';
import { sortir } from './actions';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Espace client', description: 'Suivez vos projets, vos devis et leur avancement avec Proxima Digital.' };
export default async function Page() {
  const [{ site: S }, c] = await Promise.all([contenu(), client().catch(() => null)]), L = c ? (await Promise.all(c.demandes.map(lire))).filter(Boolean) : [];
  return (<>
    <section className="dk haut"><Entete actif="/client" /><div className="dedans" style={{ maxWidth: 860, paddingLeft: 20, paddingRight: 20 }}><h1 style={{ margin: 0, fontSize: 'clamp(29px,4vw,46px)', lineHeight: 1.15, letterSpacing: '-.02em' }}>{c ? 'Bonjour ' + c.nom : 'Espace client'}</h1><p>{c ? 'Vos projets, vos devis et leur avancement.' : 'Suivez vos projets, vos devis et leur avancement au même endroit.'}</p></div></section>
    <main className="page">{c ? <><ul className="liste" style={{ marginTop: 0 }}>{L.map((d) => { const n = d.champs.services.map((s) => SERVICES.find((x) => x.id === s.id)?.nom).join(', ') || 'Votre projet'; return <li key={d.id}><a className="boite projet" href={'/suivi/' + d.id}><i className="tuile"><FolderOpen size={26} aria-hidden="true" /></i><div><strong>{n}</strong><p className="gris">Demande du {jour(d.date)}{d.devis ? ', devis de ' + argent(total(d.devis).total, d.devis.monnaie) : ''}</p>{d.projet && ['encours', 'livre'].includes(d.statut) ? <><div className="barre"><i style={{ width: d.projet.avance + '%' }} /></div><p className="gris">{d.projet.etape}, {d.projet.avance} %</p></> : null}<span className="puce" style={{ background: STATUTS[d.statut][1], color: STATUTS[d.statut][2], marginTop: 10 }}>{STATUTS[d.statut][0]}</span></div><ChevronRight size={22} aria-hidden="true" /></a></li>; })}</ul>
      <div className="rang"><a className="btn b1" href="/devis"><FileText size={19} aria-hidden="true" />Nouveau projet</a><a className="btn b2 bord" href={'https://wa.me/' + S.whatsapp}><MessageCircle size={19} aria-hidden="true" />Écrire à Proxima</a><form action={sortir}><button className="btn b2 bord"><LogOut size={19} aria-hidden="true" />Sortir</button></form></div></>
      : <div className="boite" style={{ maxWidth: 520 }}><div className="avec"><i className="tuile"><UserRound size={27} aria-hidden="true" /></i><h2>Connexion</h2></div><Entrer /><p className="gris" style={{ marginTop: 20 }}>Vos accès sont envoyés au début de votre projet. Mot de passe oublié ? <a href={'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent('Bonjour, j’ai oublié mon mot de passe de l’espace client.')}>Écrivez-nous sur WhatsApp</a>.</p></div>}</main>
    <Pied S={S} sansBulle />
  </>);
}
