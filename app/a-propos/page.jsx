import APropos from '@/composants/APropos';
import { contenu } from '@/lib/contenu';
export const metadata = { title: 'À propos', description: 'L’agence, ses valeurs et sa fondatrice, Khadijetou Sall.' };
export const revalidate = 3600;
export default async function Page() { return <APropos {...(await contenu())} />; }
