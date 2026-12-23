'use server';
import { redirect } from 'next/navigation';
import { accepterClient, entrerClient, invitationClient, sortirClient } from '@/lib/clients';
import { refus } from '@/lib/comptes';
export async function entrer(_, f) { const r = await entrerClient(f.get('identifiant'), f.get('mdp')); if (r.erreur) return { ...r, id: String(f.get('identifiant') || '').slice(0, 40) }; redirect('/client'); }
export async function sortir() { await sortirClient(); redirect('/client'); }
export async function choisir(_, f) {
  const c = await invitationClient(String(f.get('c') || ''), f.get('k')); if (!c) return { erreur: 'Ce lien n’est plus valable. Demandez-en un nouveau sur WhatsApp.' };
  const e = refus(f.get('m1'), f.get('m2'), c); if (e) return { erreur: e };
  try { await accepterClient(c, f.get('m1')); } catch (x) { console.error('client', x); return { erreur: 'Le mot de passe n’a pas pu être enregistré. Réessayez.' }; } redirect('/client');
}
