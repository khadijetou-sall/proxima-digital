import Services from '@/composants/Services';
import { contenu } from '@/lib/contenu';
export const metadata = { title: 'Services et prix', description: 'Sites web, applications, design, réseaux sociaux et publicité, avec des prix clairs.' };
export const revalidate = 3600;
export default async function Page() { return <Services {...(await contenu())} />; }
