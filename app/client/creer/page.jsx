import { Logo } from '@/composants/Cadre';
import { invitationClient } from '@/lib/clients';
import { Choisir } from '../Formes';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Votre mot de passe', robots: { index: false, follow: false } };
export default async function Page({ searchParams }) {
  const { c, k } = await searchParams, x = await invitationClient(c, k);
  return <main className="cnx"><Logo clair /><h1>{x ? 'Bienvenue ' + x.nom : 'Ce lien n’est plus valable'}</h1>{x ? <><p>{x.mail ? 'Vous vous connecterez avec votre e-mail : ' : 'Votre identifiant, à retenir : '}<strong style={{ overflowWrap: 'anywhere' }}>{x.mail || x.id}</strong></p><Choisir c={x.id} k={k} mail={x.mail} /></> : <p>Demandez-en un nouveau sur WhatsApp, ou <a href="/client">connectez-vous</a>.</p>}</main>;
}
