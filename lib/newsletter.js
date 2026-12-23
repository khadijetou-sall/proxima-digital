// Abonnés à la newsletter : l’adresse est dans le nom du fichier, donc la liste se lit en une fois.
import { del, list, put } from '@vercel/blob';
const D = 'newsletter/abonnes/', chemin = (m) => D + Buffer.from(m).toString('base64url');
export const inscrire = (m) => put(chemin(m), '1', { access: 'private', contentType: 'text/plain', addRandomSuffix: false, allowOverwrite: true });
export const desinscrire = (m) => del(chemin(m));
export async function abonnes() { const R = []; let cursor; do { const r = await list({ prefix: D, limit: 1000, ...(cursor && { cursor }) }); R.push(...r.blobs.map((b) => ({ mail: Buffer.from(b.pathname.slice(D.length), 'base64url').toString(), date: new Date(b.uploadedAt).toISOString() }))); cursor = r.hasMore ? r.cursor : null; } while (cursor); return R.sort((a, b) => b.date.localeCompare(a.date)); }
