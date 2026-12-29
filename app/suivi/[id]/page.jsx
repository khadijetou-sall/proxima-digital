import { notFound } from 'next/navigation';
import { moi } from '@/lib/comptes';
import { contenu } from '@/lib/contenu';
import { lire } from '@/lib/demandes';
import { Entete, Pied } from '@/composants/Cadre';
import { Avancement, CahierDesCharges, LeDevis, MesFactures } from '@/composants/Fiche';
import Reponse from './Reponse';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Votre projet', robots: { index: false, follow: false } };
const TITRE = { nouvelle: ['Votre demande est bien reçue', 'Nous préparons votre devis. Il s’affichera ici.'], envoye: ['Votre devis est prêt', 'Lisez-le, puis acceptez-le ou demandez un changement.'], modif: ['Votre changement est noté', 'Nous préparons un nouveau devis.'], accepte: ['Merci, votre devis est accepté', 'Nous vous écrivons sur WhatsApp pour démarrer.'], encours: ['Votre projet avance', 'Voici où nous en sommes.'], livre: ['Votre projet est livré', 'Merci pour votre confiance.'], refuse: ['Votre demande est fermée', 'Écrivez-nous sur WhatsApp pour la reprendre.'] };
export default async function Page({ params }) {
  const { id } = await params, d = await lire(id); if (!d) notFound();
  const [{ site: S }, adm] = await Promise.all([contenu(), moi().catch(() => null)]), [t, s] = TITRE[d.statut], expire = d.devis && Date.now() > new Date(d.devis.date).getTime() + (d.devis.valide + 1) * 864e5;
  return (<>
    <section className="dk haut"><Entete /><div className="dedans" style={{ maxWidth: 860, paddingLeft: 20, paddingRight: 20 }}><h1 style={{ margin: 0, fontSize: 'clamp(31px,5vw,52px)', lineHeight: 1.08, letterSpacing: '-.035em' }}>{t}</h1><p>{s}</p>{adm ? <a className="btn b2 mini" style={{ marginTop: 20 }} href={'/admin?d=' + id}>{d.devis ? 'Ouvrir dans l’admin' : 'Faire le devis'}</a> : null}</div></section>
    <main className="page">
      {d.projet && ['encours', 'livre'].includes(d.statut) ? <div className="boite noimp"><Avancement p={d.projet} /></div> : null}
      {d.devis && d.statut !== 'refuse' ? <div className="boite"><LeDevis d={d} S={S} /><Reponse id={id} numero={d.devis.numero} date={d.devis.date} nom={d.champs.nom} statut={d.statut} expire={expire} wa={S.whatsapp} /></div> : null}
      <MesFactures d={d} />
      <div className="boite noimp"><h2>Votre demande</h2>{d.retour ? <dl><div><dt>Changement demandé</dt><dd>{d.retour}</dd></div></dl> : null}<CahierDesCharges d={d} /></div>
      {!d.client && !adm ? <div className="boite noimp"><h2>Retrouvez ce projet facilement</h2><p className="gris">Ajoutez-le à votre espace client : plus besoin de garder le lien.</p><a className="btn b1" style={{ marginTop: 18 }} href={'/client?d=' + id}>Ajouter à mon espace client</a></div> : null}
    </main><Pied S={S} sansBulle />
  </>);
}
