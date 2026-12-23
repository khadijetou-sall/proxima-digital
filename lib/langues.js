// Toutes les langues de la norme ISO 639-1, et d’autres parlées dans la région. Les noms viennent du navigateur.
const CODES = 'aa ab ae af ak am an ar as av ay az ba be bg bi bm bn bo br bs ca ce ch co cr cs cu cv cy da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu snk srr dyo dje mos kab shi tzm rif zgh bem ceb hmn haw fil ckb gsw sat mai bho kok mni yue nan'.split(' ');
export function toutesLesLangues() {
  let n; try { n = new Intl.DisplayNames(['fr'], { type: 'language', fallback: 'none' }); } catch (_) { return []; }
  const L = new Set(['Hassaniya', 'Darija (arabe marocain)', 'Pulaar (peul)', 'Soninké', 'Tamazight', 'Langue des signes']);
  for (const c of CODES) { let x; try { x = n.of(c); } catch (_) {} if (x && x !== c) L.add(x[0].toUpperCase() + x.slice(1)); }
  return [...L].sort((a, b) => a.localeCompare(b, 'fr'));
}
