// Espace client : le client crée son compte (nom, e-mail, mot de passe), ou Khadijetou lui donne un accès depuis une demande.
//   acces/clients/<identifiant>.json : le compte     acces/numeros/<numéro>.json : quel compte pour ce numéro
//   acces/mails/<empreinte de l’e-mail>.json : quel compte pour cet e-mail
import { randomBytes } from 'node:crypto';
import { del, list } from '@vercel/blob';
import { cookies } from 'next/headers';
import { IDENTIFIANT, empreinte, motDePasse, pareil, signer, verifier } from './comptes';
import { numero } from './base';
import { changerSuivi, lire } from './demandes';
import { ecrire, lireJson } from './stock';
const COOKIE = '__Host-client', JOURS = 30, JOUR = 864e5, chemin = (id) => `acces/clients/${id}.json`, OPT = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' };
export const lireClient = async (id) => (typeof id === 'string' && id.length <= 40 && IDENTIFIANT.test(id) ? lireJson(chemin(id)) : null);
const garder = (c, neuf) => ecrire(chemin(c.id), c, neuf);
const cheminMail = (m) => `acces/mails/${empreinte(m).toString('hex')}.json`;
async function parMail(m) { const l = await lireJson(cheminMail(m)), c = l ? await lireClient(l.id) : null; return c?.mail === m ? c : null; }
export const enId = (nom) => nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30).replace(/-$/, '') || 'client';
async function ouvrir(c) { const fin = Date.now() + JOURS * JOUR; (await cookies()).set(COOKIE, `${c.id}.${fin}.${signer(c, fin)}`, { ...OPT, maxAge: JOURS * 86400 }); }
export async function sortirClient() { (await cookies()).set(COOKIE, '', { ...OPT, maxAge: 0 }); }
export async function client() {
  const v = (await cookies()).get(COOKIE)?.value; if (!v) return null; const [id, fin, s] = v.split('.'); if (!s || !(Number(fin) > Date.now())) return null;
  const c = await lireClient(id); return c && c.secret && pareil(s, signer(c, fin)) ? c : null;
}
export async function entrerClient(id, m) {
  await new Promise((r) => setTimeout(r, 700)); const x = String(id || '').trim().toLowerCase().slice(0, 120), c = await (x.includes('@') ? parMail(x) : lireClient(x)), faux = { erreur: 'E-mail ou mot de passe incorrect.' };
  if (!c?.hash) { await verifier(null, m); return faux; }
  const e = await bonMotDePasse(c, m, faux.erreur); if (e) return { erreur: e };
  await garder({ ...c, essais: 0, bloque: 0 }); await ouvrir(c); return { ok: true, c };
}
async function bonMotDePasse(c, m, faux) { // 5 erreurs : 15 minutes d’attente
  if (c.bloque > Date.now()) return `Trop d’essais. Réessayez dans ${Math.ceil((c.bloque - Date.now()) / 60000)} minutes.`;
  if (await verifier(c, m)) return ''; const n = (c.essais || 0) + 1; await garder({ ...c, essais: n, bloque: n % 5 ? 0 : Date.now() + 15 * 60000 }); return faux;
}
// Compte créé par le client lui-même. L’e-mail n’est pas vérifié : on n’y relie donc jamais d’anciennes demandes toutes seules.
export async function creerClient(nom, mail, m) {
  await new Promise((r) => setTimeout(r, 700)); if (await parMail(mail)) return { erreur: 'Un compte existe déjà avec cet e-mail. Connectez-vous.', existe: true };
  const b = enId(nom), id = (await lireClient(b)) ? b + '-' + randomBytes(3).toString('hex') : b, c = { id, nom, mail, cree: new Date().toISOString(), demandes: [], ...(await motDePasse(m)) };
  await garder(c, true); await ecrire(cheminMail(mail), { id }); await ouvrir(c); return { ok: true, c };
}
export async function changerMotDePasse(c, ancien, m) {
  const e = await bonMotDePasse(c, ancien, 'Votre mot de passe actuel n’est pas le bon.'); if (e) return e;
  const n = { ...c, ...(await motDePasse(m)) }; await garder(n); await ouvrir(n); return '';
}
export async function changerInfos(c, nom, mail, m) { // changer d’e-mail demande le mot de passe
  if (mail !== (c.mail || '')) {
    const e = await bonMotDePasse(c, m, 'Votre mot de passe actuel n’est pas le bon.'); if (e) return e; if (await parMail(mail)) return 'Un autre compte utilise déjà cet e-mail.';
    await garder({ ...c, nom, mail, essais: 0, bloque: 0 }); await ecrire(cheminMail(mail), { id: c.id }); if (c.mail) await del(cheminMail(c.mail)); return '';
  }
  await garder({ ...c, nom }); return '';
}
// Le lien secret d’une demande suffit pour l’ajouter à son compte, si elle n’est à personne.
export async function relier(id, demande) {
  const d = await lire(String(demande || '')), c = d && !d.client ? await lireClient(id) : null; if (!c) return false;
  await garder({ ...c, demandes: [...new Set([d.id, ...c.demandes])].slice(0, 50) }); await changerSuivi(d.id, (s) => ({ ...s, client: c.id })); return true;
}
// Pour l’admin
export async function tousLesClients() {
  const R = []; let cursor; do { const r = await list({ prefix: 'acces/clients/', limit: 200, ...(cursor && { cursor }) }); for (let i = 0; i < r.blobs.length; i += 40) R.push(...(await Promise.all(r.blobs.slice(i, i + 40).map(async (b) => { const c = await lireJson(b.pathname); return c && { id: c.id, nom: c.nom, mail: c.mail || '', date: c.cree || new Date(b.uploadedAt).toISOString(), n: c.demandes.length, d: c.demandes[0] || '' }; })))); cursor = r.hasMore ? r.cursor : null; } while (cursor && R.length < 1000);
  return R.filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));
}
const cleNeuve = () => { const k = randomBytes(24).toString('base64url'); return [k, { cle: empreinte(k).toString('hex'), cleFin: Date.now() + 7 * JOUR }]; };
export async function nouvelleCle(id) { const c = await lireClient(id); if (!c?.mail) return null; const [k, x] = cleNeuve(); await garder({ ...c, ...x }); return { id: c.id, k, mail: c.mail, nom: c.nom }; }
// Relie une demande au compte du client (créé au besoin) et prépare un lien pour choisir son mot de passe.
export async function donnerAcces(d) {
  const tel = numero(d.champs.tel), lien = await lireJson(`acces/numeros/${tel}.json`); let c = d.client ? await lireClient(d.client) : lien ? await lireClient(lien.id) : null; const neuf = !c;
  if (!c) {
    const b = enId(d.champs.nom); let id = b; for (let i = 2; await lireClient(id); i++) id = b + '-' + i; c = { id, nom: d.champs.nom, cree: new Date().toISOString(), demandes: [] };
  }
  const [k, x] = cleNeuve(), n = { ...c, demandes: [...new Set([d.id, ...c.demandes])].slice(0, 50), ...x };
  await garder(n, neuf); if (!lien) await ecrire(`acces/numeros/${tel}.json`, { id: n.id }); return { id: n.id, k };
}
export async function invitationClient(id, k) { const c = await lireClient(id); return c?.cle && c.cleFin > Date.now() && typeof k === 'string' && pareil(empreinte(k).toString('hex'), c.cle) ? c : null; }
export async function accepterClient(c, m) { const n = { ...c, ...(await motDePasse(m)) }; await garder(n); await ouvrir(n); }
export async function oublierDemande(id, demande) { const c = id && (await lireClient(id)); if (c) await garder({ ...c, demandes: c.demandes.filter((x) => x !== demande) }); }
