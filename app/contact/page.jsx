import Contact from '@/composants/Contact';
import { contenu } from '@/lib/contenu';
export const metadata = { title: 'Contact', description: 'Parlez de votre projet avec Proxima Digital, sur WhatsApp ou par e-mail.' };
export const revalidate = 3600;
export default async function Page() { return <Contact {...(await contenu())} />; }
