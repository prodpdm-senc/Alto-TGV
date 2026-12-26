'use strict';
const $ = i => document.getElementById(i),
  T3 = THREE,
  clamp = (x, mini, maxi) => (x < mini ? mini : x > maxi ? maxi : x),
  mix = (debut, fin, part) => debut + (fin - debut) * part;
// ---------- langue : français, ou anglais sous /en/ ----------
// trad`Arrêt ${i} sur ${n}` et dico('Mirabel') cherchent leur traduction dans sim/anglais.json, section « moteur »
const EN = document.documentElement.lang === 'en',
  MOTS = {ANGLAIS};
const dico = cle => {
  if (!EN) return cle;
  if (MOTS[cle] == null) console.error('sans traduction : ' + cle);
  return MOTS[cle] ?? cle;
};
const trad = (morceaux, ...valeurs) =>
  dico(morceaux.reduce((texte, x, i) => texte + `{${i - 1}}` + x)).replace(/\{(\d)\}/g, (motif, i) => valeurs[i]);
// noms de routes : ceux des panneaux, sauf les mots « bretelle » et « autoroute 417 » (en Ontario)
const rue = nom =>
  EN
    ? nom
        .replace(/^Bretelle (.+)/, '$1 ramp')
        .replace('Bretelle', 'Ramp')
        .replace('Autoroute 4', 'Highway 4')
    : nom;
const fr = (x, decim = 0) => (EN ? x.toFixed(decim) : x.toFixed(decim).replace('.', ','));
// ---------- chargement ----------
// message plein écran quand le simulateur ne peut pas continuer
function panne(message) {
  const elt = document.createElement('div');
  elt.id = 'panne';
  elt.innerHTML = `<p></p><button>${trad`Recharger`}</button>`;
  elt.firstChild.textContent = message;
  elt.lastChild.onclick = () => location.reload();
  if (!$('panne')) document.body.append(elt);
}
// données : numéro de version (cache du navigateur) et deux nouvelles tentatives si le réseau flanche
const VDON = '{VERSION_DONNEES}';
async function charge(url, essais = 2) {
  try {
    const rep = await fetch(url + '?v=' + VDON);
    if (!rep.ok) throw Error(url + ' ' + rep.status);
    return rep;
  } catch (err) {
    if (!essais) throw err;
    await new Promise(fini => setTimeout(fini, 700 * (3 - essais)));
    return charge(url, essais - 1);
  }
}
async function get(url, cb) {
  const rep = await charge(url);
  const rd = rep.body.getReader(),
    blocs = [];
  let recu = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    blocs.push(value);
    recu += value.length;
    cb(recu);
  }
  return new Blob(blocs);
}
async function pixels(blob, ch) {
  const bitmap = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }),
    larg = bitmap.width,
    haut = bitmap.height,
    octets = new Uint8Array(larg * haut * ch),
    st = 256;
  const toile = document.createElement('canvas');
  toile.width = larg;
  toile.height = st;
  const x = toile.getContext('2d', { willReadFrequently: true });
  for (let y = 0; y < haut; y += st) {
    const hBande = Math.min(st, haut - y);
    x.clearRect(0, 0, larg, st);
    x.drawImage(bitmap, 0, -y);
    const image = x.getImageData(0, 0, larg, hBande).data;
    for (let i = 0, k = y * larg * ch; i < image.length; i += 4)
      for (let j = 0; j < ch; j++) octets[k++] = image[i + j];
  }
  bitmap.close && bitmap.close();
  return { W: larg, H: haut, d: octets };
}
