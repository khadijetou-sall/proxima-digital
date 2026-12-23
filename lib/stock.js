// Accès au stockage privé (Vercel Blob). Rien n’y est public : tout passe par le site.
import { get, put } from '@vercel/blob';
export const ID = /^[A-Za-z0-9_-]{22}$/;
export const lireJson = async (c) => { const r = await get(c, { access: 'private', useCache: false }); return r && r.statusCode === 200 ? new Response(r.stream).json() : null; };
export const ecrire = (c, o, neuf) => put(c, JSON.stringify(o), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: !neuf });
export const ligne = (t, n) => String(t ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
export const bloc = (t, n) => String(t ?? '').replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f]+/g, ' ').trim().slice(0, n);
export function memeSite(req) { try { return new URL(req.headers.get('origin')).host === req.headers.get('host'); } catch (_) { return false; } }
