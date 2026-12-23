import { handleUpload } from '@vercel/blob/client';
import { TAILLE_MAX } from '@/lib/demandes';
import { memeSite } from '@/lib/stock';
// Donne au navigateur du client le droit de déposer un fichier, à un seul endroit, pendant 15 minutes.
export async function POST(request) {
  if (!memeSite(request)) return Response.json({ error: 'refusé' }, { status: 403 });
  try {
    return Response.json(await handleUpload({ body: await request.json(), request, onBeforeGenerateToken: async (c) => {
      if (!/^demandes\/[A-Za-z0-9_-]{22}\/f[0-5]$/.test(c)) throw new Error('chemin refusé');
      return { maximumSizeInBytes: TAILLE_MAX, validUntil: Date.now() + 15 * 60 * 1000, addRandomSuffix: false, allowOverwrite: false };
    } }));
  } catch (e) { console.error('dépôt', e); return Response.json({ error: 'dépôt impossible' }, { status: 400 }); }
}
