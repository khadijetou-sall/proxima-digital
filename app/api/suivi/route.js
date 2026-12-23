import { changerSuivi } from '@/lib/demandes';
import { memeSite, bloc } from '@/lib/stock';
// Réponse du client à son devis. Le lien secret sert d’accès.
export async function POST(request) {
  if (!memeSite(request)) return Response.json({ erreur: 'Refusé.' }, { status: 403 });
  try {
    const o = JSON.parse((await request.text()).slice(0, 5000));
    const s = await changerSuivi(String(o.id), (s) => {
      if (!s.devis || !['envoye', 'modif'].includes(s.statut)) throw new Error('fermé'); if (o.numero !== s.devis.numero || o.date !== s.devis.date) throw new Error('changé');
      if (o.action === 'accepter') return { ...s, statut: 'accepte', accepte: new Date().toISOString(), retour: null };
      if (o.action === 'changer') return { ...s, statut: 'modif', retour: bloc(o.texte, 1000) };
      throw new Error('action');
    });
    return Response.json({ ok: true, statut: s.statut });
  } catch (e) { console.error('suivi', e.message); return Response.json({ erreur: e.message === 'changé' ? 'Le devis vient d’être mis à jour. Rechargez la page.' : 'Votre réponse n’a pas été enregistrée. Rechargez la page.' }, { status: 400 }); }
}
