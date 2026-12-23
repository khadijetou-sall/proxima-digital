import { Logo } from '@/composants/Cadre';
import { invitationClient } from '@/lib/clients';
import { Choisir } from '../Formes';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Votre mot de passe', robots: { index: false, follow: false } };
export default async function Page({ searchParams }) {
  const { c, k } = await searchParams, x = await invitationClient(c, k);
  return <main className="cnx"><Logo clair /><h1>{x ? 'Bienvenue ' + x.nom : 'Ce lien n’est plus valable'}</h1>{x ? <><p>Votre identifiant, à retenir : <strong>{x.id}</strong></p><Choisir c={x.id} k={k} /></> : <p>Demandez-en un nouveau sur WhatsApp, ou <a href="/client">connectez-vous</a>.</p>}</main>;
}
