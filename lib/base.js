// Valeurs d’origine du site. Khadijetou peut les changer dans /admin (Tarifs, Réglages).
export const SITE = {
  whatsapp: '212615040793', tel: '+212 6 15 04 07 93', email: 'digitalproxima317@gmail.com',
  instagram: 'https://www.instagram.com/digitalproxima317', tiktok: 'https://www.tiktok.com/@proxima..digital', linkedin: 'https://www.linkedin.com/in/proxima-digital-7a1638414',
};
export const GROUPES = [
  ['w', 'Sites web', ['Page unique', 'Site vitrine', 'Site avec réservation', 'Boutique en ligne', 'Site sur mesure multilingue']],
  ['a', 'Applications', ['Application vitrine', 'Application de réservation', 'Application e-commerce', 'Commande et livraison', 'Plateforme de gestion']],
  ['g', 'Graphic design', ['Logo', 'Charte graphique', 'Carte de visite', 'Affiche ou flyer', 'Visuels pour les réseaux', 'Menu ou brochure']],
  ['r', 'Réseaux sociaux', ['Pack démarrage', 'Accompagnement', 'On publie : Essentiel', 'On publie : Pro', 'On publie : Premium']],
  ['p', 'Publicités, 7 jours', ['Facebook, Instagram, WhatsApp', 'Google et YouTube', 'Snapchat', 'LinkedIn', 'TikTok']],
  ['q', 'Publicités, 30 jours', ['Facebook, Instagram, WhatsApp', 'Google et YouTube', 'Snapchat', 'LinkedIn', 'TikTok']],
];
const P = { w: ['140 €', '360 €', '550 €', '730 €', '1 360 €'], a: ['910 €', '1 820 €', '3 640 €', '4 550 €', '7 270 €'], g: ['15 €', '30 €', '6 €', '8 €', '3 €', '20 €'], r: ['140 €', '75 €', '140 €', '270 €', '450 €'], p: ['50 €', '65 €', '65 €', '95 €', '160 €'], q: ['220 €', '270 €', '270 €', '410 €', '680 €'] };
export const TARIFS = { audit: '65 à 180 €', auditSuivi: '55 à 75 €' };
for (const k in P) P[k].forEach((x, i) => { TARIFS[k + i] = x; });
export const CATEGORIES_REAL = [['web', 'Sites web'], ['app', 'Application'], ['design', 'Graphic design'], ['cm', 'Community management']];
// Réalisations d’origine : on peut les masquer dans l’admin.
export const CONCEPTS = [['r0', 'Horizon Sacrés'], ['r1', 'Café Siloa'], ['r2', 'Table (application)'], ['r3', 'Agence de voyage ALEM'], ['r4', 'Six logos'], ['r5', 'Table Safrane (affiche)'], ['r6', 'Café Siloa sur Instagram'], ['r7', 'Une marque, trois réseaux']];

export const STATUTS = { nouvelle: ['Nouvelle', '#FFE9C2', '#6B4300'], envoye: ['Devis prêt', '#DCE8FB', '#12287A'], modif: ['Changement demandé', '#FFDCD3', '#7A2410'], accepte: ['Accepté', '#DDF3E6', '#0B5D35'], encours: ['En cours', '#D5F4FB', '#0A4A5C'], livre: ['Livré', '#E4E7EE', '#2A3246'], refuse: ['Sans suite', '#EEEFF3', '#4A5265'] };
export const ETAPES = [[0, 'Vos idées'], [20, 'Le plan'], [40, 'Le design'], [60, 'La création'], [90, 'La mise en ligne'], [100, 'Livré']];
export const etape = (n) => ETAPES.filter((e) => n >= e[0]).pop()[1];

// Formulaire de devis : ce qu’on demande pour chaque service. [clé, question, type, choix, nombre montré d’abord]
// Types : « un » et « plusieurs » (le client peut toujours ajouter sa propre réponse), « langues », « liens », « texte », « long ».
export const RESEAUX = ['Instagram', 'Facebook', 'TikTok', 'WhatsApp', 'LinkedIn', 'YouTube', 'Snapchat', 'X (Twitter)', 'Threads', 'Pinterest', 'Telegram', 'Messenger', 'Chaîne WhatsApp', 'Google Business', 'Discord', 'Reddit', 'Twitch', 'Bluesky', 'Mastodon', 'BeReal', 'Tumblr', 'Quora', 'Medium', 'Vimeo', 'Dailymotion', 'WeChat', 'LINE', 'Viber', 'Signal', 'Kwai', 'Likee', 'VK', 'Weibo'];
export const SERVICES = [
  { id: 'web', nom: 'Site web', aide: 'Vitrine, réservation, boutique', q: [
    ['type', 'Quel type de site ?', 'un', ['Page unique', 'Site vitrine', 'Site avec réservation', 'Boutique en ligne', 'Portfolio', 'Blog ou magazine', 'Site d’école ou de formation', 'Site d’association', 'Site sur mesure multilingue', 'Je ne sais pas encore']],
    ['pages', 'Combien de pages, environ ?', 'un', ['1', '2 à 5', '6 à 10', 'Plus de 10']],
    ['langues', 'Dans quelles langues ?', 'langues', ['Français', 'Anglais', 'Arabe']],
    ['options', 'Que doit faire le site ?', 'plusieurs', ['Formulaire de contact', 'Réservation', 'Paiement en ligne', 'Commande WhatsApp', 'Blog', 'Espace client', 'Newsletter', 'Avis clients', 'Carte et itinéraire', 'Galerie photo']],
    ['actuel', 'Votre site actuel, si vous en avez un', 'liens']] },
  { id: 'webapp', nom: 'Application web', aide: 'Plateforme, gestion, espace client', q: [
    ['but', 'À quoi va-t-elle servir ?', 'long'],
    ['qui', 'Qui va l’utiliser ?', 'plusieurs', ['Mes clients', 'Mon équipe', 'Des partenaires']],
    ['langues', 'Dans quelles langues ?', 'langues', ['Français', 'Anglais', 'Arabe']],
    ['options', 'Quelles fonctionnalités ?', 'plusieurs', ['Comptes et connexion', 'Tableau de bord', 'Paiement', 'Commandes', 'Stock', 'Documents et factures', 'Notifications', 'Statistiques', 'Messagerie']]] },
  { id: 'mobile', nom: 'Application mobile', aide: 'iPhone et Android', q: [
    ['but', 'À quoi va-t-elle servir ?', 'long'],
    ['tel', 'Pour quels téléphones ?', 'un', ['iPhone et Android', 'Android seulement', 'iPhone seulement']],
    ['langues', 'Dans quelles langues ?', 'langues', ['Français', 'Anglais', 'Arabe']],
    ['options', 'Quelles fonctionnalités ?', 'plusieurs', ['Comptes et connexion', 'Réservation', 'Boutique', 'Paiement', 'Livraison sur la carte', 'Notifications', 'Messagerie', 'Avis et notes', 'Fonctionne sans internet']],
    ['modele', 'Des applications que vous aimez', 'liens']] },
  { id: 'design', nom: 'Graphic design', aide: 'Logo, charte, affiche, menu', q: [
    ['quoi', 'De quoi avez-vous besoin ?', 'plusieurs', ['Logo', 'Charte graphique', 'Carte de visite', 'Affiche ou flyer', 'Visuels pour les réseaux', 'Menu ou brochure', 'Emballage', 'Bannière', 'Présentation']],
    ['style', 'Quel style ?', 'plusieurs', ['Simple et moderne', 'Élégant', 'Coloré', 'Traditionnel', 'Sérieux']],
    ['textes', 'Textes à écrire dessus', 'long']] },
  { id: 'cm', nom: 'Community management', aide: 'Instagram, TikTok, WhatsApp…', q: [
    ['reseaux', 'Quels réseaux ?', 'plusieurs', RESEAUX, 6],
    ['formule', 'Qui publie ?', 'un', ['Vous me guidez, je publie', 'Vous publiez pour moi', 'Je ne sais pas encore']],
    ['rythme', 'Combien de contenus par mois ?', 'un', ['8', '12 à 16', 'Plus de 20', 'Conseillez-moi']],
    ['comptes', 'Les liens de vos comptes', 'liens']] },
  { id: 'pub', nom: 'Publicité', aide: 'Meta, Google, TikTok, LinkedIn', q: [
    ['ou', 'Sur quelles plateformes ?', 'plusieurs', ['Facebook et Instagram', 'WhatsApp', 'Google', 'YouTube', 'TikTok', 'Snapchat', 'LinkedIn', 'Pinterest', 'X (Twitter)', 'Conseillez-moi']],
    ['duree', 'Pendant combien de temps ?', 'un', ['7 jours', '30 jours', 'Plus longtemps']],
    ['cible', 'Qui voulez-vous toucher ?', 'texte'],
    ['lien', 'La page à mettre en avant', 'liens']] },
  { id: 'audit', nom: 'Audit digital', aide: 'Savoir quoi corriger d’abord', q: [
    ['vente', 'Vous vendez à qui ?', 'un', ['À des particuliers', 'À des entreprises', 'Les deux']],
    ['liens', 'Les liens de votre site et de vos réseaux', 'liens']] },
  { id: 'idee', nom: 'Lancer mon idée', aide: 'De l’idée au projet réel', q: [
    ['idee', 'Racontez votre idée', 'long'],
    ['stade', 'Où en êtes-vous ?', 'un', ['Une simple idée', 'J’ai commencé à écrire', 'J’ai déjà testé', 'J’ai déjà des clients']],
    ['besoin', 'Où voulez-vous de l’aide ?', 'plusieurs', ['Clarifier l’idée', 'Étudier le marché', 'Trouver un nom', 'Créer le logo et l’image', 'Fixer les prix', 'Créer le site ou l’application', 'Lancer sur les réseaux', 'Préparer un dossier pour investisseur']],
    ['pourqui', 'Pour qui est ce projet ?', 'texte']] },
];
export const DELAIS = ['Le plus vite possible', 'Dans le mois', 'Dans 2 à 3 mois', 'Pas pressé'];
export const total = (d) => { const s = (d?.lignes || []).reduce((t, l) => t + (Number(l.qte) || 0) * (Number(l.prix) || 0), 0), r = s * (Number(d?.remise) || 0) / 100; return { sous: s, remise: r, total: Math.round((s - r) * 100) / 100, acompte: Math.round((s - r) * (Number(d?.acompte) || 0)) / 100 }; };
export const FACTURES = { apayer: ['À payer', '#FFE9C2', '#6B4300'], payee: ['Payée', '#DDF3E6', '#0B5D35'], annulee: ['Annulée', '#EEEFF3', '#4A5265'] };
export const etatFacture = (f) => (f.annulee ? 'annulee' : f.paye ? 'payee' : 'apayer');
export const MOYENS = ['Espèces', 'Virement', 'Bankily', 'Masrivi', 'Sedad', 'Carte', 'Autre'];
// Ce qui reste à facturer sur le devis, une fois retirées les factures déjà faites dessus (sauf les annulées).
export const resteDevis = (d) => { if (!d?.devis) return 0; const f = (d.factures || []).filter((x) => x.type !== 'libre' && !x.annulee && x.devis === d.devis.numero && x.monnaie === d.devis.monnaie).reduce((s, x) => s + total(x).total, 0); return Math.max(0, Math.round((total(d.devis).total - f) * 100) / 100); };
export const argent = (n, m = '€') => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n).replace(/\u202f/g, ' ') + ' ' + m;
export const jour = (d) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Casablanca' }).format(new Date(d));
export const numero = (t) => { let n = String(t || '').replace(/\D/g, '').replace(/^00/, ''); if (/^0\d{9}$/.test(n)) n = '212' + n.slice(1); return n; };
export const lienWa = (n, m) => 'https://wa.me/' + n + '?text=' + encodeURIComponent(m);

// Un lien écrit par le client : on ajoute https:// et on vérifie qu’il a une vraie forme de lien.
export function versLien(t) { t = String(t || '').trim(); if (!t || t.length > 300) return ''; if (!/^https?:\/\//i.test(t)) t = 'https://' + t; try { const u = new URL(t); return /^https?:$/.test(u.protocol) && /^[^\s.]+(\.[^\s.]+)+$/.test(u.hostname) && !u.username ? u.href : ''; } catch (_) { return ''; } }
export const MAIL = /^[^\s@,;<>"']+@[^\s@,;<>"']+\.[^\s@,;<>"'.]{2,}$/;
