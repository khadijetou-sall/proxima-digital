'use server';
import { redirect } from 'next/navigation';
import { accepterClient, changerInfos, changerMotDePasse, client, creerClient, enId, entrerClient, invitationClient, relier, sortirClient } from '@/lib/clients';
import { MAIL } from '@/lib/base';
import { refus } from '@/lib/comptes';
import { ID, ligne } from '@/lib/stock';
const FINI = { erreur: 'Vous n’êtes plus connecté. Rechargez la page.' }, rate = (x) => { console.error('client', x); return { erreur: 'L’enregistrement n’a pas marché. Réessayez dans un instant.' }; };
const lireMail = (f) => ligne(f.get('mail'), 200).toLowerCase(), mauvais = (nom, mail) => (!nom ? 'Écrivez votre nom.' : mail.length > 120 || !MAIL.test(mail) ? 'L’adresse e-mail n’est pas complète.' : ''), noms = (nom, mail) => ({ id: enId(nom) + '-' + enId(mail.split('@')[0]) });
const joindre = async (c, f) => { const d = String(f.get('d') || ''); if (ID.test(d)) await relier(c.id, d).catch((x) => console.error('relier', x)); };
export async function entrer(_, f) {
  const id = String(f.get('identifiant') || '').slice(0, 120); let r; try { r = await entrerClient(id, f.get('mdp')); } catch (x) { return { ...rate(x), id }; }
  if (r.erreur) return { ...r, id }; await joindre(r.c, f); redirect('/client');
}
export async function creer(_, f) {
  const nom = ligne(f.get('nom'), 80), mail = lireMail(f), v = { nom, mail }; if (f.get('site2')) return { ...v, erreur: 'Réessayez dans un instant.' };
  const e = mauvais(nom, mail) || refus(f.get('m1'), f.get('m2'), noms(nom, mail)); if (e) return { ...v, erreur: e };
  let r; try { r = await creerClient(nom, mail, f.get('m1')); } catch (x) { return { ...v, ...rate(x) }; }
  if (r.erreur) return { ...v, ...r }; await joindre(r.c, f); redirect('/client');
}
export async function sortir() { await sortirClient(); redirect('/client'); }
export async function ajouter(f) { const c = await client(); if (c) await joindre(c, f); redirect('/client'); }
export async function changer(_, f) {
  const c = await client(); if (!c) return FINI; const e = refus(f.get('m1'), f.get('m2'), { id: c.id + '-' + noms(c.nom, c.mail || '').id }); if (e) return { erreur: e };
  try { const x = await changerMotDePasse(c, f.get('ancien'), f.get('m1')); return x ? { erreur: x } : { ok: 'Votre mot de passe est changé.' }; } catch (x) { return rate(x); }
}
export async function infos(_, f) {
  const c = await client(); if (!c) return FINI; const nom = ligne(f.get('nom'), 80), mail = lireMail(f), v = { nom, mail }, e = mauvais(nom, mail); if (e) return { ...v, erreur: e };
  try { const x = await changerInfos(c, nom, mail, f.get('ancien')); return { ...v, ...(x ? { erreur: x } : { ok: 'Vos informations sont à jour.', fait: mail }) }; } catch (x) { return { ...v, ...rate(x) }; }
}
export async function choisir(_, f) {
  const c = await invitationClient(String(f.get('c') || ''), f.get('k')); if (!c) return { erreur: 'Ce lien n’est plus valable. Demandez-en un nouveau sur WhatsApp.' };
  const e = refus(f.get('m1'), f.get('m2'), c); if (e) return { erreur: e };
  try { await accepterClient(c, f.get('m1')); } catch (x) { console.error('client', x); return { erreur: 'Le mot de passe n’a pas pu être enregistré. Réessayez.' }; } redirect('/client');
}
