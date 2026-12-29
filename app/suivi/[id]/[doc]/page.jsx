import { notFound } from 'next/navigation';
import { moi } from '@/lib/comptes';
import { contenu, mentions } from '@/lib/contenu';
import { lire } from '@/lib/demandes';
import { Logo } from '@/composants/Cadre';
import { LaFacture, LeRecu } from '@/composants/Fiche';
import Imprimer from './Imprimer';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) { const { doc } = await params; return { title: /^(FA|RE)-\d{4}-\d{3,}$/.test(doc) ? doc : 'Document', robots: { index: false, follow: false } }; }
// Une facture ou un reçu. Le lien secret du client sert d’accès, comme pour le devis.
export default async function Page({ params }) {
  const { id, doc } = await params, d = await lire(id), f = d?.factures?.find((x) => x.numero === doc || (x.recu === doc && x.paye)); if (!f) notFound();
  const [{ site: S }, M, adm] = await Promise.all([contenu(), mentions().catch(() => ({})), moi().catch(() => null)]); if (f.annulee && !adm) notFound();
  return <main className="page"><div style={{ margin: '0 0 22px' }}><Logo clair /></div><div className="boite">{f.recu === doc ? <LeRecu d={d} f={f} S={S} M={M} /> : <LaFacture d={d} f={f} S={S} M={M} />}</div><Imprimer retour={'/suivi/' + id} admin={adm ? '/admin?d=' + id : ''} /></main>;
}
