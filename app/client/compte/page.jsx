import { redirect } from 'next/navigation';
import { ArrowLeft, LogOut } from 'lucide-react';
import { Entete, Pied } from '@/composants/Cadre';
import { client } from '@/lib/clients';
import { contenu } from '@/lib/contenu';
import { Changer, Infos } from '../Formes';
import { sortir } from '../actions';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mon compte', robots: { index: false, follow: false } };
export default async function Page() {
  const [{ site: S }, c] = await Promise.all([contenu(), client()]); if (!c) redirect('/client');
  return (<>
    <section className="dk haut"><Entete actif="/client" /><div className="dedans" style={{ maxWidth: 860, paddingLeft: 20, paddingRight: 20 }}><h1 style={{ margin: 0, fontSize: 'clamp(29px,4vw,46px)', lineHeight: 1.15, letterSpacing: '-.02em' }}>Mon compte</h1><p>Vos informations et votre mot de passe.</p></div></section>
    <main className="page"><Infos nom={c.nom} mail={c.mail || ''} /><Changer mail={c.mail || c.id} /><div className="rang"><a className="btn b2 bord" href="/client"><ArrowLeft size={19} aria-hidden="true" />Mes projets</a><form action={sortir}><button className="btn b2 bord"><LogOut size={19} aria-hidden="true" />Me déconnecter</button></form></div></main>
    <Pied S={S} sansBulle />
  </>);
}
