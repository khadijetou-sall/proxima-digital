import { desinscrire, inscrire } from '@/lib/newsletter';
import { MAIL } from '@/lib/base';
import { memeSite } from '@/lib/stock';
export async function POST(request) {
  if (!memeSite(request)) return Response.json({ erreur: 'Refusé.' }, { status: 403 });
  try {
    const o = JSON.parse((await request.text()).slice(0, 2000)), m = String(o.mail || '').trim().toLowerCase(); if (o.site2) return Response.json({ ok: true });
    if (m.length > 120 || !MAIL.test(m)) return Response.json({ erreur: 'L’adresse e-mail n’est pas complète.' }, { status: 400 });
    await (o.arret ? desinscrire(m) : inscrire(m)); return Response.json({ ok: true });
  } catch (e) { console.error('newsletter', e); return Response.json({ erreur: 'Réessayez dans un instant.' }, { status: 500 }); }
}
