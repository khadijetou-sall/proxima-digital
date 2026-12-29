// Demandes et devis, dans le stockage privé.
//   demandes/<id>/demande.json : ce que le client a rempli (ne change jamais)     demandes/<id>/f0, f1… : ses fichiers
//   demandes/<id>/suivi.json : statut, devis et avancement (changés par l’admin)    liste/<date inversée>_<id> : ordre d’affichage
import { randomBytes } from 'node:crypto';
import { revalidateTag, unstable_cache } from 'next/cache';
import { del, get, list, put } from '@vercel/blob';
import { DELAIS, MAIL, MOYENS, SERVICES, STATUTS, numero, total, versLien } from './base';
import { MONNAIES, PAYS } from './pays';
import { ID, bloc, ecrire, ligne, lireJson } from './stock';

export const TAILLE_MAX = 25 * 1024 * 1024, FICHIERS_MAX = 6;
export const nouvelId = () => randomBytes(16).toString('base64url');
const J = { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false };
const rang = (d) => String(9999999999999 - new Date(d).getTime()).padStart(13, '0');

const liens = (l) => [...new Set((Array.isArray(l) ? l : []).slice(0, 10).map(versLien).filter(Boolean))];
export function nettoyer(o) {
  const r = { nom: ligne(o?.nom, 80), entreprise: ligne(o?.entreprise, 100), tel: ligne(o?.tel, 30), mail: ligne(o?.mail, 120), ville: ligne(o?.ville, 80), projet: bloc(o?.projet, 4000), couleurs: ligne(o?.couleurs, 200), polices: ligne(o?.polices, 200), exemples: liens(o?.exemples), budget: ligne(o?.budget, 60), delai: DELAIS.includes(o?.delai) ? o.delai : '', services: [], fichiers: [] };
  for (const s of SERVICES) {
    if (!o?.services || !Object.hasOwn(o.services, s.id)) continue; const v = o.services[s.id] || {}, rep = {};
    for (const [k, , type] of s.q) {
      const x = v[k]; let y = '';
      if (type === 'un') y = typeof x === 'string' ? ligne(x, 80) : '';
      else if (type === 'plusieurs' || type === 'langues') y = [...new Set((Array.isArray(x) ? x : []).slice(0, 60).map((c) => ligne(c, 60)).filter(Boolean))];
      else if (type === 'liens') y = liens(x); else y = type === 'long' ? bloc(x, 1500) : ligne(x, 200);
      if (y.length) rep[k] = y;
    }
    r.services.push({ id: s.id, rep });
  }
  if (Array.isArray(o?.fichiers)) r.fichiers = o.fichiers.slice(0, FICHIERS_MAX).map((f) => ligne(f, 120)).filter(Boolean);
  return r;
}
export const manque = (c) => !c.services.length ? 'Choisissez au moins un service.' : !c.nom ? 'Écrivez votre nom.' : numero(c.tel).length < 9 ? 'Le numéro WhatsApp n’est pas complet.' : !MAIL.test(c.mail) ? 'L’adresse e-mail n’est pas complète.' : !c.entreprise ? 'Écrivez le nom de votre entreprise ou de votre projet.' : !c.ville ? 'Écrivez votre ville.' : '';
export async function enregistrer(id, champs, suivi) {
  const date = new Date().toISOString();
  await put(`demandes/${id}/demande.json`, JSON.stringify({ id, date, champs }), J);
  if (suivi) await ecrire(`demandes/${id}/suivi.json`, suivi);
  await put(`liste/${rang(date)}_${id}`, '1', { ...J, contentType: 'text/plain' });
}
const lireD = (id) => unstable_cache(async () => { const d = await lireJson(`demandes/${id}/demande.json`); if (!d) throw new Error('introuvable'); return d; }, ['demande', id])().catch(() => null);
const lireS = (id) => unstable_cache(async () => (await lireJson(`demandes/${id}/suivi.json`)) || {}, ['suivi', id], { tags: ['suivi-' + id], revalidate: 3600 })();
const VIDE = { statut: 'nouvelle', devis: null, projet: null, factures: [] };
export async function lire(id) { if (!ID.test(id)) return null; const d = await lireD(id); return d ? { ...d, ...VIDE, ...(await lireS(id)) } : null; }
export async function changerSuivi(id, f) { // relit le suivi sans mémoire, pour ne rien écraser
  if (!ID.test(id) || !(await lireD(id))) throw new Error('Demande introuvable.');
  const s = { ...VIDE, ...((await lireJson(`demandes/${id}/suivi.json`)) || {}) }, n = await f(s);
  if (!Object.hasOwn(STATUTS, n.statut)) throw new Error('Statut inconnu.');
  await ecrire(`demandes/${id}/suivi.json`, n); revalidateTag('suivi-' + id); return n;
}
export async function demandesPar(cursor) {
  const r = await list({ prefix: 'liste/', limit: 200, ...(cursor && { cursor }) }), R = [], b = r.blobs;
  for (let i = 0; i < b.length; i += 40) R.push(...(await Promise.all(b.slice(i, i + 40).map((x) => lire(x.pathname.slice(-22))))));
  return { D: R.filter(Boolean), suite: r.hasMore ? r.cursor : null };
}
export async function effacer(id) {
  const d = await lire(id); if (!d) return; const { blobs } = await list({ prefix: `demandes/${id}/`, limit: 50 });
  await del([`liste/${rang(d.date)}_${id}`, ...blobs.map((b) => b.pathname)]); revalidateTag('suivi-' + id);
}
export async function lireFichier(id, n) { const r = await get(`demandes/${id}/f${n}`, { access: 'private' }).catch(() => null); return r && r.statusCode === 200 ? r : null; }

export function nettoyerDevis(o) {
  const n = (x, max, d = 0) => { const v = Number(String(x ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(v) && v >= 0 && v <= max ? Math.round(v * 100) / 100 : d; };
  const lignes = (Array.isArray(o?.lignes) ? o.lignes : []).slice(0, 30).map((l) => ({ texte: ligne(l?.texte, 200), qte: n(l?.qte, 9999, 1), prix: n(l?.prix, 1e8) })).filter((l) => l.texte);
  if (!lignes.length) throw new Error('Ajoutez au moins une ligne au devis.');
  return { lignes, pays: PAYS.some((p) => p[0] === o.pays) ? o.pays : '', monnaie: Object.hasOwn(MONNAIES, o.monnaie) ? o.monnaie : '€', remise: n(o.remise, 100), acompte: n(o.acompte, 100), delai: ligne(o.delai, 80), valide: Math.round(n(o.valide, 365, 30)) || 30, note: bloc(o.note, 1500) };
}
// Numéros qui se suivent, un compteur par type : PD (devis), FA (facture), RE (reçu).
export async function prochainNumero(type = 'PD') { const an = new Date().getFullYear(), c = (await lireJson('compteur.json')) || {}, cle = type === 'PD' ? String(an) : type + an, k = (c[cle] || 0) + 1; await ecrire('compteur.json', { ...c, [cle]: k }); return `${type}-${an}-${String(k).padStart(3, '0')}`; }
export function nettoyerFacture(o, devis) {
  const { lignes, pays, monnaie, remise, note } = nettoyerDevis(o); if (!(total({ lignes, remise }).total > 0)) throw new Error('Le total de la facture est à 0.');
  const type = devis && ['acompte', 'solde'].includes(o.type) ? o.type : 'libre', j = [0, 7, 15, 30].includes(Number(o.jours)) ? Number(o.jours) : 0;
  if (type !== 'libre' && monnaie !== devis.monnaie) throw new Error('Gardez la monnaie du devis pour cette facture.');
  return { type, devis: type === 'libre' ? null : devis.numero, lignes, pays, monnaie, remise, note, date: new Date().toISOString(), echeance: j ? new Date(Date.now() + j * 864e5).toISOString() : null, paye: null, recu: null, annulee: null };
}
export function nettoyerPaiement(o) {
  const t = new Date(String(o?.date || '') + 'T12:00:00Z').getTime(); if (!Number.isFinite(t) || t > Date.now() + 864e5 || t < Date.UTC(2020, 0, 1)) throw new Error('La date du paiement n’est pas bonne.');
  return { date: new Date(t).toISOString(), moyen: MOYENS.includes(o?.moyen) ? o.moyen : 'Autre', ref: ligne(o?.ref, 80) };
}
