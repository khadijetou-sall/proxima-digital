// Ce que Khadijetou change dans /admin : contenu/site.json et contenu/photos/<id>.
import { unstable_cache } from 'next/cache';
import { CATEGORIES_REAL, CONCEPTS, SITE, TARIFS, numero, versLien } from './base';
import { ID, bloc, ecrire, ligne, lireJson } from './stock';
const FICHIER = 'contenu/site.json', VIDE = { site: {}, tarifs: {}, realisations: { masques: [], ajouts: [] }, documents: {} };
export const lireBrut = async () => ({ ...VIDE, ...((await lireJson(FICHIER)) || {}) });
const enCache = unstable_cache(lireBrut, ['contenu'], { tags: ['contenu'], revalidate: 3600 });
export async function contenu() { // si le stockage ne répond pas, le site garde ses valeurs d’origine
  let c = VIDE; try { c = await enCache(); } catch (e) { console.error('contenu', e); }
  return { site: { ...SITE, ...c.site }, tarifs: { ...TARIFS, ...c.tarifs }, realisations: c.realisations };
}
// Mentions des factures : jamais envoyées aux pages publiques, seulement sur les factures et dans l’admin.
export const mentions = async () => (await lireBrut()).documents;
const REGLES = {
  documents(v) { return { nom: ligne(v?.nom, 100), adresse: bloc(v?.adresse, 300), identite: bloc(v?.identite, 300), paiement: bloc(v?.paiement, 600) }; },
  site(v) {
    const r = {};
    for (const k of ['email', 'instagram', 'tiktok', 'linkedin']) { const t = ligne(v?.[k], 200); if (!t || t === SITE[k]) continue; if (k === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) : !/^https:\/\/[^\s"<>]+$/.test(t)) throw new Error(k === 'email' ? 'L’adresse e-mail n’est pas complète.' : 'Les liens doivent commencer par https://'); r[k] = t; }
    const w = numero(v?.whatsapp); if (w !== SITE.whatsapp) { if (w.length < 10 || w.length > 15) throw new Error('Le numéro WhatsApp n’est pas complet.'); r.whatsapp = w; r.tel = '+' + (w.startsWith('212') ? '212 ' + w.slice(3).replace(/^(\d)(\d\d)(\d\d)(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5') : w); }
    return r;
  },
  tarifs(v) { const r = {}; for (const k in TARIFS) { const t = ligne(v?.[k], 30); if (t && t !== TARIFS[k]) r[k] = t; } return r; },
  realisations(v) { return { masques: CONCEPTS.map((c) => c[0]).filter((k) => v?.masques?.includes?.(k)), ajouts: (Array.isArray(v?.ajouts) ? v.ajouts : []).slice(0, 60).filter((x) => ID.test(x?.photo || '') && ligne(x.titre, 80)).map((x) => ({ photo: x.photo, titre: ligne(x.titre, 80), texte: bloc(x.texte, 300), lien: versLien(x.lien), cat: CATEGORIES_REAL.some((c) => c[0] === x.cat) ? x.cat : 'web' })) }; },
};
export async function changer(partie, valeur) {
  if (!Object.hasOwn(REGLES, partie)) throw new Error('Partie inconnue.');
  const propre = REGLES[partie](valeur); await ecrire(FICHIER, { ...(await lireBrut()), [partie]: propre }); return propre;
}
