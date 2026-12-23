import Audit from '@/composants/Audit';
import { contenu } from '@/lib/contenu';
export const metadata = { title: 'Audit digital', description: 'Sachez quoi corriger avant de dépenser : diagnostic, constat, recommandations et plan d’action.' };
export const revalidate = 3600;
export default async function Page() { return <Audit {...(await contenu())} />; }
