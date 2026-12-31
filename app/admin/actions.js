'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { changerLeMien, cleValable, connecter, creerPremier, dejaCree, fermerSession, moi, refus } from '@/lib/comptes';
import { changer } from '@/lib/contenu';
import { changerSuivi, demandesPar, effacer, enregistrer, lire, nettoyer, nettoyerDevis, nettoyerFacture, nettoyerPaiement, nouvelId, prochainNumero } from '@/lib/demandes';
import { donnerAcces, nouvelleCle, oublierDemande, tousLesClients } from '@/lib/clients';
import { abonnes, desinscrire } from '@/lib/newsletter';
import { STATUTS, etape, numero, resteDevis, total } from '@/lib/base';
import { MONNAIES } from '@/lib/pays';
import { bloc, ligne } from '@/lib/stock';

const FINI = { erreur: 'Votre session est finie. Rechargez la page et reconnectez-vous.' };
const rate = (e, m) => { console.error('admin', e); return { erreur: /^[A-ZÀÉ].*[./]$/.test(e.message) && e.message.length < 100 && !/blob|fetch/i.test(e.message) ? e.message : m }; };
export async function entrer(_, form) { const r = await connecter(form.get('identifiant'), form.get('mdp')); if (r.erreur) return { ...r, id: String(form.get('identifiant') || '').slice(0, 40) }; const d = String(form.get('d') || ''); redirect('/admin' + (/^[\w-]{22}$/.test(d) ? '?d=' + d : '')); }
export async function sortir() { await fermerSession(); redirect('/admin'); }
export async function creer(_, form) {
  if (!cleValable(form.get('cle')) || (await dejaCree())) return { erreur: 'Ce lien n’est plus valable.' };
  const e = refus(form.get('m1'), form.get('m2')); if (e) return { erreur: e };
  try { await creerPremier(form.get('m1')); } catch (x) { return rate(x, 'Le mot de passe n’a pas pu être enregistré. Réessayez dans un instant.'); }
  redirect('/admin');
}
export async function monMotDePasse(ancien, m1, m2) {
  const c = await moi(); if (!c) return FINI; const e = refus(m1, m2, c); if (e) return { erreur: e };
  try { const x = await changerLeMien(c, ancien, m1); return x ? { erreur: x } : { ok: true }; } catch (x) { return rate(x, 'Le mot de passe n’a pas pu être enregistré.'); }
}
export async function garder(partie, valeur) {
  if (!(await moi())) return FINI;
  try { const v = await changer(partie, valeur); revalidateTag('contenu'); revalidatePath('/', 'layout'); return { ok: true, valeur: v }; } catch (e) { return rate(e, 'L’enregistrement n’a pas marché. Réessayez dans un instant.'); }
}
export async function plusAnciennes(suite) { if (!(await moi())) return FINI; try { return { ok: true, ...(await demandesPar(String(suite || ''))) }; } catch (e) { return rate(e, 'La suite n’a pas pu être chargée.'); } }
const finir = async (id, f, m) => { if (!(await moi())) return FINI; try { await changerSuivi(String(id), f); return { ok: true, d: await lire(String(id)) }; } catch (e) { return rate(e, m); } };
export async function garderDevis(id, o) {
  return finir(id, async (s) => { const d = nettoyerDevis(o); return { ...s, statut: s.devis && ['accepte', 'encours', 'livre'].includes(s.statut) && JSON.stringify(nettoyerDevis(s.devis)) === JSON.stringify(d) ? s.statut : 'envoye', accepte: null, retour: null, devis: { ...d, numero: s.devis?.numero || (await prochainNumero()), date: new Date().toISOString() } }; }, 'Le devis n’a pas pu être enregistré.');
}
export async function mettreStatut(id, statut) { return finir(id, (s) => { if (!Object.hasOwn(STATUTS, statut)) throw new Error('Statut inconnu.'); return { ...s, statut, projet: statut === 'livre' ? { ...s.projet, avance: 100, jours: 0 } : s.projet }; }, 'Le statut n’a pas changé.'); }
export async function garderProjet(id, o) {
  return finir(id, (s) => { const a = Math.max(0, Math.min(100, Math.round(Number(o?.avance) || 0))); return { ...s, statut: a >= 100 ? 'livre' : ['envoye', 'modif'].includes(s.statut) ? s.statut : 'encours', projet: { avance: a, etape: etape(a), jours: Math.max(0, Math.min(999, Math.round(Number(o?.jours) || 0))), message: bloc(o?.message, 600), lien: /^https:\/\/\S+$/.test(ligne(o?.lien, 200)) ? ligne(o.lien, 200) : '', date: new Date().toISOString() } }; }, 'L’avancement n’a pas été enregistré.');
}
// Taux du jour pour 1 €, gardés 12 heures. Source : exchangerate-api.com
export async function lireTaux() {
  if (!(await moi())) return FINI;
  try { const r = await fetch('https://open.er-api.com/v6/latest/EUR', { next: { revalidate: 43200 }, signal: AbortSignal.timeout(6000) }), j = await r.json(); if (j.result !== 'success' || !(j.rates?.MRU > 0)) throw new Error('taux'); return { ok: true, taux: Object.fromEntries(Object.values(MONNAIES).map((c) => [c, Number(j.rates[c]) || 0])), date: new Date(j.time_last_update_unix * 1000).toISOString() }; } catch (e) { console.error('taux', e.message); return { erreur: 'Les taux du jour ne répondent pas.' }; }
}
export async function creerFacture(id, o) {
  return finir(id, async (s) => {
    const f = nettoyerFacture(o, s.devis); if (f.type !== 'libre' && total(f).total > resteDevis(s) + 0.01) throw new Error('Cette facture dépasse le reste du devis.');
    if ((s.factures || []).length >= 60) throw new Error('Trop de factures pour ce client.'); return { ...s, factures: [{ ...f, numero: await prochainNumero('FA') }, ...(s.factures || [])] };
  }, 'La facture n’a pas pu être enregistrée.');
}
const surFacture = (id, n, g, m) => finir(id, async (s) => { const f = (s.factures || []).find((x) => x.numero === n); if (!f) throw new Error('Facture introuvable.'); const y = await g(f); return { ...s, factures: s.factures.map((x) => (x.numero === n ? y : x)) }; }, m);
export async function payerFacture(id, n, o) { return surFacture(id, n, async (f) => { if (f.annulee || f.paye) throw new Error('Cette facture est déjà payée ou annulée.'); const paye = nettoyerPaiement(o); return { ...f, paye, recu: f.recu || (await prochainNumero('RE')) }; }, 'Le paiement n’a pas pu être enregistré.'); }
export async function retirerPaiement(id, n) { return surFacture(id, n, (f) => ({ ...f, paye: null }), 'Le paiement n’a pas pu être retiré.'); }
export async function annulerFacture(id, n) { return surFacture(id, n, (f) => { if (f.paye) throw new Error('Retirez d’abord le paiement.'); return { ...f, annulee: new Date().toISOString() }; }, 'La facture n’a pas pu être annulée.'); }
export async function nouveauClient(o) {
  if (!(await moi())) return FINI; const c = nettoyer({ nom: o?.nom, entreprise: o?.entreprise, tel: o?.tel, projet: o?.projet });
  if (!c.nom) return { erreur: 'Écrivez le nom du client.' }; if (numero(c.tel).length < 9) return { erreur: 'Le numéro WhatsApp n’est pas complet.' };
  try { const id = nouvelId(); await enregistrer(id, { ...c, direct: true }); return { ok: true, d: await lire(id) }; } catch (e) { return rate(e, 'Le client n’a pas pu être ajouté.'); }
}
export async function supprimer(id) { if (!(await moi())) return FINI; try { const d = await lire(String(id)); if (d?.factures?.length) return { erreur: 'Ce client a des factures : il faut les garder.' }; if (d?.client) await oublierDemande(d.client, d.id); await effacer(String(id)); return { ok: true }; } catch (e) { return rate(e, 'La demande n’a pas pu être supprimée.'); } }
export async function accesClient(id) {
  if (!(await moi())) return FINI;
  try { const d = await lire(String(id)); if (!d) return { erreur: 'Demande introuvable.' }; const r = await donnerAcces(d); await changerSuivi(d.id, (s) => ({ ...s, client: r.id })); return { ok: true, ...r, d: await lire(d.id) }; } catch (e) { return rate(e, 'L’accès n’a pas pu être créé.'); }
}
export async function lireAbonnes() { if (!(await moi())) return FINI; try { return { ok: true, L: await abonnes() }; } catch (e) { return rate(e, 'La liste n’a pas pu être lue.'); } }
export async function retirerAbonne(m) { if (!(await moi())) return FINI; try { await desinscrire(String(m).slice(0, 120)); return { ok: true }; } catch (e) { return rate(e, 'L’adresse n’a pas pu être retirée.'); } }
export async function lireClients() { if (!(await moi())) return FINI; try { return { ok: true, L: await tousLesClients() }; } catch (e) { return rate(e, 'La liste n’a pas pu être lue.'); } }
export async function lienClient(id) { if (!(await moi())) return FINI; try { const r = await nouvelleCle(String(id)); return r ? { ok: true, ...r } : { erreur: 'Ce compte n’a pas d’e-mail.' }; } catch (e) { return rate(e, 'Le lien n’a pas pu être créé.'); } }
