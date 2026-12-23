// Espace client : un compte par numéro WhatsApp, créé par Khadijetou depuis une demande.
//   acces/clients/<identifiant>.json : le compte     acces/numeros/<numéro>.json : quel compte pour ce numéro
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { IDENTIFIANT, empreinte, motDePasse, pareil, signer, verifier } from './comptes';
import { numero } from './base';
import { ecrire, lireJson } from './stock';
const COOKIE = '__Host-client', JOURS = 30, JOUR = 864e5, chemin = (id) => `acces/clients/${id}.json`, OPT = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' };
export const lireClient = async (id) => (typeof id === 'string' && id.length <= 40 && IDENTIFIANT.test(id) ? lireJson(chemin(id)) : null);
const garder = (c, neuf) => ecrire(chemin(c.id), c, neuf);
async function ouvrir(c) { const fin = Date.now() + JOURS * JOUR; (await cookies()).set(COOKIE, `${c.id}.${fin}.${signer(c, fin)}`, { ...OPT, maxAge: JOURS * 86400 }); }
export async function sortirClient() { (await cookies()).set(COOKIE, '', { ...OPT, maxAge: 0 }); }
export async function client() {
  const v = (await cookies()).get(COOKIE)?.value; if (!v) return null; const [id, fin, s] = v.split('.'); if (!s || !(Number(fin) > Date.now())) return null;
  const c = await lireClient(id); return c && c.secret && pareil(s, signer(c, fin)) ? c : null;
}
export async function entrerClient(id, m) {
  await new Promise((r) => setTimeout(r, 700)); const c = await lireClient(String(id || '').trim().toLowerCase()), faux = { erreur: 'Identifiant ou mot de passe incorrect.' };
  if (!c?.hash) { await verifier(null, m); return faux; }
  if (c.bloque > Date.now()) return { erreur: `Trop d’essais. Réessayez dans ${Math.ceil((c.bloque - Date.now()) / 60000)} minutes.` };
  if (!(await verifier(c, m))) { const n = (c.essais || 0) + 1; await garder({ ...c, essais: n, bloque: n % 5 ? 0 : Date.now() + 15 * 60000 }); return faux; }
  await garder({ ...c, essais: 0, bloque: 0 }); await ouvrir(c); return { ok: true };
}
// Relie une demande au compte du client (créé au besoin) et prépare un lien pour choisir son mot de passe.
export async function donnerAcces(d) {
  const tel = numero(d.champs.tel), lien = await lireJson(`acces/numeros/${tel}.json`); let c = d.client ? await lireClient(d.client) : lien ? await lireClient(lien.id) : null; const neuf = !c;
  if (!c) {
    const b = d.champs.nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30).replace(/-$/, '') || 'client';
    let id = b; for (let i = 2; await lireClient(id); i++) id = b + '-' + i; c = { id, nom: d.champs.nom, demandes: [] };
  }
  const k = randomBytes(24).toString('base64url'), n = { ...c, demandes: [...new Set([d.id, ...c.demandes])].slice(0, 50), cle: empreinte(k).toString('hex'), cleFin: Date.now() + 7 * JOUR };
  await garder(n, neuf); if (!lien) await ecrire(`acces/numeros/${tel}.json`, { id: n.id }); return { id: n.id, k };
}
export async function invitationClient(id, k) { const c = await lireClient(id); return c?.cle && c.cleFin > Date.now() && typeof k === 'string' && pareil(empreinte(k).toString('hex'), c.cle) ? c : null; }
export async function accepterClient(c, m) { const n = { ...c, ...(await motDePasse(m)) }; await garder(n); await ouvrir(n); }
export async function oublierDemande(id, demande) { const c = id && (await lireClient(id)); if (c) await garder({ ...c, demandes: c.demandes.filter((x) => x !== demande) }); }
