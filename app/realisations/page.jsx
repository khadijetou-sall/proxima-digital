import Realisations from '@/composants/Realisations';
import { contenu } from '@/lib/contenu';
export const metadata = { title: 'Réalisations', description: 'Sites, applications, identités et réseaux sociaux créés par Proxima Digital.' };
export const revalidate = 3600;
export default async function Page() { return <Realisations {...(await contenu())} />; }
