import { client } from '@/lib/clients';
export const dynamic = 'force-dynamic';
// Pour remplir le formulaire de devis d’un client connecté.
export async function GET() { const c = await client().catch(() => null); return Response.json(c ? { nom: c.nom, mail: c.mail || '' } : {}, { headers: { 'Cache-Control': 'private, no-store' } }); }
