import { get } from '@vercel/blob';
import { ID as PHOTO } from '@/lib/stock';
// Photos du site ajoutées depuis l’admin. Une photo ne change jamais : elle peut rester en mémoire.
export async function GET(_, { params }) {
  const { id } = await params; if (!PHOTO.test(id)) return new Response(null, { status: 404 });
  const r = await get('contenu/photos/' + id, { access: 'private' }).catch(() => null);
  if (!r || r.statusCode !== 200) return new Response(null, { status: 404 });
  return new Response(r.stream, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' } });
}
