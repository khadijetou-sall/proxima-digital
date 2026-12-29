import { client, relier } from '@/lib/clients';
import { enregistrer, manque, nettoyer } from '@/lib/demandes';
import { inscrire } from '@/lib/newsletter';
import { ID, memeSite } from '@/lib/stock';
export async function POST(request) {
  if (!memeSite(request)) return Response.json({ erreur: 'Refusé.' }, { status: 403 });
  try {
    const t = await request.text(); if (t.length > 40000) return Response.json({ erreur: 'Votre texte est trop long.' }, { status: 413 });
    const o = JSON.parse(t); if (o.site2) return Response.json({ ok: true }); // champ piège : seuls les robots le remplissent
    const c = nettoyer(o.champs), m = manque(c); if (m || !ID.test(o.id)) return Response.json({ erreur: m || 'Rechargez la page et réessayez.' }, { status: 400 });
    await enregistrer(o.id, c); const moi = await client().catch(() => null), relie = moi ? await relier(moi.id, o.id).catch((e) => { console.error('relier', e); return false; }) : false; // un client connecté retrouve sa demande dans son espace
    if (o.conseils === true) await inscrire(c.mail.toLowerCase()).catch((e) => console.error('conseils', e)); // seulement si le client a coché la case
    return Response.json({ ok: true, relie });
  } catch (e) { console.error('demande', e); return Response.json({ erreur: 'L’enregistrement n’a pas marché. Réessayez dans un instant.' }, { status: 500 }); }
}
