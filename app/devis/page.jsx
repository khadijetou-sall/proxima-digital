import { Suspense } from 'react';
import { contenu } from '@/lib/contenu';
import Devis from './Devis';
export const metadata = { title: 'Demander un devis', description: 'Décrivez votre projet, joignez votre logo et votre charte graphique, puis recevez votre devis sur WhatsApp.' };
export const revalidate = 3600;
export default async function Page() { const { site } = await contenu(); return <Suspense><Devis S={site} /></Suspense>; }
