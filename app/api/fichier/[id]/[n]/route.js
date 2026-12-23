import { lire, lireFichier } from '@/lib/demandes';
const VUS = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', pdf: 'application/pdf' };
export async function GET(_, { params }) {
  const { id, n } = await params, d = /^[0-5]$/.test(n) ? await lire(id) : null, nom = d?.champs.fichiers[n]; if (!nom) return new Response('Fichier introuvable', { status: 404 });
  const r = await lireFichier(id, n); if (!r) return new Response('Fichier introuvable', { status: 404 });
  const t = VUS[nom.split('.').pop().toLowerCase()];
  return new Response(r.stream, { headers: { 'Content-Type': t || 'application/octet-stream', 'Content-Disposition': `${t ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(nom)}`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': t === 'application/pdf' ? "default-src 'none'; object-src 'self'; plugin-types application/pdf" : "default-src 'none'; sandbox", 'X-Robots-Tag': 'noindex' } });
}
