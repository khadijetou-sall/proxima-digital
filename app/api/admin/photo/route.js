import { randomBytes } from 'node:crypto';
import { put } from '@vercel/blob';
import { moi } from '@/lib/comptes';
import { memeSite } from '@/lib/stock';
// Reçoit une photo déjà réduite par le navigateur (JPEG, 4 Mo au plus).
export async function POST(request) {
  if (!memeSite(request) || !(await moi())) return Response.json({ erreur: 'Reconnectez-vous.' }, { status: 403 });
  const b = Buffer.from(await request.arrayBuffer());
  if (b.length > 4e6 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return Response.json({ erreur: 'Photo refusée.' }, { status: 400 });
  try { const id = randomBytes(16).toString('base64url'); await put('contenu/photos/' + id, b, { access: 'private', contentType: 'image/jpeg', addRandomSuffix: false }); return Response.json({ id }); }
  catch (e) { console.error('photo', e); return Response.json({ erreur: 'La photo n’a pas pu être enregistrée.' }, { status: 500 }); }
}
