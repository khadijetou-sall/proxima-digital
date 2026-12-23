import Accueil from '@/composants/Accueil';
import { contenu } from '@/lib/contenu';
export const revalidate = 3600;
export default async function Page() { return <Accueil {...(await contenu())} />; }
