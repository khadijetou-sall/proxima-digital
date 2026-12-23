import Abonnement from '@/composants/Abonnement';
import { Logo } from '@/composants/Cadre';
export const metadata = { title: 'Ne plus recevoir la newsletter', robots: { index: false } };
export default function Page() { return <main className="cnx"><Logo clair /><h1>Ne plus recevoir la newsletter</h1><p>Écrivez l’adresse qui reçoit nos messages.</p><Abonnement id="arret" arret /></main>; }
