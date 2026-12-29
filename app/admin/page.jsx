import { moi } from '@/lib/comptes';
import { lireBrut } from '@/lib/contenu';
import { demandesPar, lire } from '@/lib/demandes';
import { SITE, TARIFS } from '@/lib/base';
import { Logo } from '@/composants/Cadre';
import Admin from './Admin';
import Connexion from './Connexion';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false, follow: false } };
export default async function Page({ searchParams }) {
  const { d } = await searchParams, c = await moi();
  if (!c) return <main className="cnx"><Logo clair /><h1>Espace admin</h1><Connexion d={typeof d === 'string' ? d : ''} /></main>;
  const [b, L, un] = await Promise.all([lireBrut(), demandesPar(), typeof d === 'string' ? lire(d) : null]);
  return <Admin depart={{ site: { ...SITE, ...b.site }, tarifs: { ...TARIFS, ...b.tarifs }, realisations: b.realisations, documents: b.documents }} demandes={un && !L.D.some((x) => x.id === un.id) ? { ...L, D: [un, ...L.D] } : L} ouvrir={un?.id || null} />;
}
