// Pays du client : sa monnaie et son indicatif. [pays, monnaie affichée, code de la monnaie, indicatif]
export const PAYS = [
  ['Mauritanie', 'MRU', 'MRU', '222'], ['Maroc', 'DH', 'MAD', '212'], ['Sénégal', 'FCFA', 'XOF', '221'], ['Mali', 'FCFA', 'XOF', '223'], ['Algérie', 'DA', 'DZD', '213'], ['Tunisie', 'TND', 'TND', '216'], ['France', '€', 'EUR', '33'],
  ['Allemagne', '€', 'EUR', '49'], ['Arabie saoudite', 'SAR', 'SAR', '966'], ['Belgique', '€', 'EUR', '32'], ['Bénin', 'FCFA', 'XOF', '229'], ['Burkina Faso', 'FCFA', 'XOF', '226'], ['Cameroun', 'FCFA', 'XAF', '237'], ['Canada', 'CAD', 'CAD', ''], ['Congo', 'FCFA', 'XAF', '242'], ['Côte d’Ivoire', 'FCFA', 'XOF', '225'], ['Égypte', 'EGP', 'EGP', '20'], ['Émirats arabes unis', 'AED', 'AED', '971'], ['Espagne', '€', 'EUR', '34'], ['États-Unis', 'USD', 'USD', '1'], ['Gabon', 'FCFA', 'XAF', '241'], ['Gambie', 'GMD', 'GMD', '220'], ['Guinée', 'GNF', 'GNF', '224'], ['Italie', '€', 'EUR', '39'], ['Koweït', 'KWD', 'KWD', '965'], ['Libye', 'LYD', 'LYD', '218'], ['Niger', 'FCFA', 'XOF', '227'], ['Pays-Bas', '€', 'EUR', '31'], ['Portugal', '€', 'EUR', '351'], ['Qatar', 'QAR', 'QAR', '974'], ['Royaume-Uni', 'GBP', 'GBP', '44'], ['Suisse', 'CHF', 'CHF', '41'], ['Tchad', 'FCFA', 'XAF', '235'], ['Togo', 'FCFA', 'XOF', '228'], ['Turquie', 'TRY', 'TRY', '90'],
  ['Autre pays', '€', 'EUR', ''],
];
export const MONNAIES = Object.fromEntries(PAYS.map((p) => [p[1], p[2]]));
export const monnaieDe = (pays) => (PAYS.find((p) => p[0] === pays) || ['', '€'])[1];
export const paysDuNumero = (tel) => (PAYS.filter((p) => p[3] && String(tel).startsWith(p[3])).sort((a, b) => b[3].length - a[3].length)[0] || ['Autre pays'])[0];
// Passe un prix d’une monnaie à l’autre avec les taux du jour (pour 1 €), arrondi à un chiffre facile à lire.
export function convertir(n, de, vers, taux) {
  const a = taux?.[MONNAIES[de]], b = taux?.[MONNAIES[vers]]; if (de === vers) return n; if (!(a > 0) || !(b > 0)) return null;
  const x = (n / a) * b, pas = x >= 100000 ? 500 : x >= 10000 ? 100 : x >= 1000 ? 10 : x >= 100 ? 1 : 0.5; return x > 0 ? Math.max(pas, Math.round(x / pas) * pas) : 0;
}
