import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { ecrire, lireJson } from './stock';
// Compte de Khadijetou : acces/comptes/<identifiant>.json, dans le stockage privé.
// Le mot de passe y est brouillé (scrypt) : personne ne peut le relire, même avec accès au stockage.
const brouiller = promisify(scrypt), PREMIER = 'khadijetou', COOKIE = '__Host-proxima', JOURS = 7, JOUR = 24 * 3600 * 1000;
export const IDENTIFIANT = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// Lien de création du tout premier compte : ne sert qu’une fois. Seule l’empreinte de la clé est ici.
const CREATION = { empreinte: '676a2afdc4a8391cf0e17be0de7cb211b83ec3e6ad66cae7b8b60b459dec76cd', fin: '2026-12-27T20:00:00Z' };
export const empreinte = (x) => createHash('sha256').update(String(x)).digest(), pareil = (a, b) => timingSafeEqual(empreinte(a), empreinte(b));
const chemin = (id) => `acces/comptes/${id}.json`;

export async function lireCompte(id) {
  if (typeof id !== 'string' || id.length > 40 || !IDENTIFIANT.test(id)) return null;
  return lireJson(chemin(id));
}
const ecrireCompte = (c, neuf) => ecrire(chemin(c.id), c, neuf);
export async function motDePasse(m) { const sel = randomBytes(16); return { sel: sel.toString('hex'), hash: (await brouiller(m, sel, 32)).toString('hex'), secret: randomBytes(32).toString('hex'), cle: null, cleFin: null, essais: 0, bloque: 0 }; }
export const verifier = async (c, m) => { const h = await brouiller(String(m || '').slice(0, 200), Buffer.from(c?.sel || '00', 'hex'), 32); return !!c?.hash && timingSafeEqual(h, Buffer.from(c.hash, 'hex')); };
export const signer = (c, fin) => createHmac('sha256', c.secret).update(c.id + '.' + fin).digest('hex');
async function ouvrirSession(c) { const fin = Date.now() + JOURS * JOUR; (await cookies()).set(COOKIE, `${c.id}.${fin}.${signer(c, fin)}`, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: JOURS * 24 * 3600 }); }
export async function fermerSession() { (await cookies()).set(COOKIE, '', { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 0 }); }

// Personne connectée, relue à chaque demande : un compte coupé perd l’accès tout de suite.
export async function moi() {
  const v = (await cookies()).get(COOKIE)?.value; if (!v) return null;
  const [id, fin, s] = v.split('.'); if (!s || !(Number(fin) > Date.now())) return null;
  const c = await lireCompte(id); return c && c.actif && c.secret && pareil(s, signer(c, fin)) ? c : null;
}

export async function connecter(id, m) {
  await new Promise((r) => setTimeout(r, 800));
  const c = await lireCompte(String(id || '').trim().toLowerCase()), faux = { erreur: 'Identifiant ou mot de passe incorrect.' };
  if (!c || !c.actif || !c.hash) { await verifier(null, m); return faux; }
  if (c.bloque > Date.now()) return { erreur: `Trop d’essais. Réessayez dans ${Math.ceil((c.bloque - Date.now()) / 60000)} minutes.` };
  if (!(await verifier(c, m))) {
    const n = (c.essais || 0) + 1; await ecrireCompte({ ...c, essais: n, bloque: n % 5 ? 0 : Date.now() + Math.min(60, 15 * 2 ** (n / 5 - 1)) * 60000 });
    return faux;
  }
  const n = { ...c, essais: 0, bloque: 0, vu: new Date().toISOString() }; await ecrireCompte(n); await ouvrirSession(n); return { ok: true };
}
export function refus(m, m2, c) { // raison de refuser un nouveau mot de passe, ou rien
  if (typeof m !== 'string' || m.length < 10) return 'Il faut au moins 10 caractères.';
  if (m.length > 200) return 'Ce mot de passe est trop long.';
  if (m !== m2) return 'Les deux mots de passe ne sont pas les mêmes.';
  let s = m.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''); for (const x of c ? c.id.split('-') : []) if (x.length > 2) s = s.replaceAll(x, '');
  s = s.replace(/proxima|digital|sall|admin|317|20\d\d|1234\d*|azerty|qwerty|motdepasse|password/g, '');
  return s.length < 5 || new Set(s).size < 4 ? 'Trop facile à deviner. Évitez votre nom, Proxima et l’année : prenez plusieurs mots sans rapport.' : '';
}
// Premier compte
export const cleValable = (k) => typeof k === 'string' && k.length > 20 && Date.now() < Date.parse(CREATION.fin) && timingSafeEqual(empreinte(k), Buffer.from(CREATION.empreinte, 'hex'));
export const dejaCree = async () => !!(await lireCompte(PREMIER));
export async function creerPremier(m) { const c = { id: PREMIER, nom: 'Khadijetou', actif: true, cree: new Date().toISOString(), ...(await motDePasse(m)) }; await ecrireCompte(c, true); await ouvrirSession(c); }

export async function changerLeMien(c, ancien, m) {
  if (c.bloque > Date.now()) return 'Trop d’essais. Réessayez plus tard.';
  if (!(await verifier(c, ancien))) { const n = (c.essais || 0) + 1; await ecrireCompte({ ...c, essais: n, bloque: n % 5 ? 0 : Date.now() + 15 * 60000 }); return 'Votre mot de passe actuel n’est pas le bon.'; }
  const n = { ...c, ...(await motDePasse(m)) }; await ecrireCompte(n); await ouvrirSession(n); return '';
}
