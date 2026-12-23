import { cleValable, dejaCree } from '@/lib/comptes';
import Creer from './Creer';
import { Logo } from '@/composants/Cadre';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Choisir le mot de passe', robots: { index: false, follow: false } };
export default async function Page({ searchParams }) {
  const { cle } = await searchParams, fait = await dejaCree(), ok = !fait && cleValable(cle);
  return (
    <main className="cnx">
      <Logo clair />
      <h1>{fait ? 'Mot de passe déjà choisi' : 'Choisissez votre mot de passe'}</h1>
      {ok ? <p>Votre identifiant, à retenir : <strong>khadijetou</strong></p> : null}
      {ok ? <Creer cle={cle} /> : fait ? <p>Ce lien ne sert qu’une fois. <a href="/admin">Entrer dans l’espace admin</a></p> : <p>Ce lien n’est pas valable ou il a expiré.</p>}
    </main>
  );
}
