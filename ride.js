'use strict';
const $ = i => document.getElementById(i),
  T3 = THREE,
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  mix = (a, b, t) => a + (b - a) * t;
// ---------- langue : français, ou anglais sous /en/ ----------
// trad`Arrêt ${i} sur ${n}` et dico('Mirabel') cherchent leur traduction dans sim/anglais.json, section « moteur »
const EN = document.documentElement.lang === 'en',
  MOTS = {"Recharger":"Reload","Chargement du relief… {0} Mo":"Loading terrain… {0} MB","Le relief n’a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.":"The terrain could not be loaded. Check your connection, then reload the page.","Ce navigateur ne peut pas afficher la 3D. Essayez-en un autre, ou activez WebGL.":"This browser cannot display 3D. Try another one, or turn on WebGL.","L’affichage 3D s’est interrompu.":"The 3D display was interrupted.","Pont agricole":"Farm overpass","Boviduc":"Cattle underpass","Pause":"Pause","Rouler":"Run","minutes":"minutes","De Montréal à Ottawa, avec 5 min d’arrêt à Laval, à {0} km/h au plus.":"From Montréal to Ottawa, with a 5 min stop at Laval, at {0} km/h at most.","De Montréal à Ottawa, sans arrêt, à {0} km/h au plus.":"From Montréal to Ottawa, non-stop, at {0} km/h at most.","Ligne en tunnel":"Line in tunnel","Ligne sur viaducs et ponts":"Line on viaducts and bridges","Ligne au sol":"Line at ground level","Croisements de routes avec un pont":"Road crossings with a bridge","{0} sur {1}":"{0} of {1}","En gare de Laval, départ dans {0} s":"At Laval station, departing in {0} s",", à {0} m sous terre":", {0} m underground","Replier la minimap":"Collapse minimap","Ouvrir la minimap":"Open minimap","Carte":"Map","Chargement du paysage…":"Loading scenery…","La voie coupe des champs en deux sur {0} km, entre Mirabel et l’Est ontarien. {1} boviducs, {2} ponts agricoles et {3} km de chemins les relient. Un champ coupé est en moyenne à {4} m d’un passage, contre {5} m avec les routes seules. La ligne occupe environ {6} ha de terres agricoles. Le tracé a été décalé de 147 m au plus pour suivre les limites de champs là où les courbes le permettent : environ un quart de terres séparées en moins.":"The line splits fields for {0} km, between Mirabel and Eastern Ontario. {1} cattle underpasses, {2} farm overpasses and {3} km of lanes reconnect them. A split field is on average {4} m from a crossing, compared with {5} m using roads alone. The line occupies about {6} ha of farmland. The route was shifted by up to 147 m to follow field edges where the curves allow it: about a quarter less land cut off.","Voir les {0} passages agricoles":"See the {0} farm crossings","Pont agricole de 5 m":"5 m wide farm overpass","Boviduc de {0} m, hauteur libre {1} m":"{0} m wide cattle underpass, {1} m clearance","Arrêt {0} sur {1} · km {2}":"Stop {0} of {1} · km {2}","Suivant":"Next","Terminer":"Finish","{0} arrêts, environ 3 minutes":"{0} stops, about 3 minutes","Image calculée : {0} × {1} pixels":"Rendered image: {0} × {1} pixels",", {0} images/s":", {0} frames/s","Poursuite":"Chase","Drone":"Drone","Cinéma":"Cinema","Mirabel":"Mirabel","Argenteuil":"Argenteuil","Est ontarien":"Eastern Ontario","Mont Royal":"Mount Royal","Fleuve Saint-Laurent":"St. Lawrence River","Canal de Lachine":"Lachine Canal","Griffintown":"Griffintown","Centre-ville de Montréal":"Downtown Montréal","Rivière des Prairies":"Rivière des Prairies","Laval":"Laval","Rivière des Mille Îles":"Rivière des Mille Îles","Boisbriand":"Boisbriand","Sainte-Thérèse":"Sainte-Thérèse","Aéroport de Mirabel":"Mirabel Airport","Saint-André-d’Argenteuil":"Saint-André-d’Argenteuil","Rivière des Outaouais":"Ottawa River","Carillon":"Carillon","Pointe-Fortune":"Pointe-Fortune","Vankleek Hill":"Vankleek Hill","Casselman":"Casselman","Limoges":"Limoges","Centre-ville d’Ottawa":"Downtown Ottawa","Montréal, Bassin Peel":"Montréal, Peel Basin","Tunnel sous Montréal":"Tunnel under Montréal","Laval, autoroutes 15, 440 et 13":"Laval, highways 15, 440 and 13","Boisbriand et Sainte-Thérèse":"Boisbriand and Sainte-Thérèse","Saint-Hermas et Argenteuil":"Saint-Hermas and Argenteuil","Est ontarien, après la rivière des Outaouais":"Eastern Ontario, past the Ottawa River","Est ontarien, avant la rivière des Outaouais":"Eastern Ontario, before the Ottawa River","Plaine de l’Est ontarien":"Eastern Ontario plain","Banlieue est d’Ottawa":"Ottawa’s eastern suburbs","Voie VIA existante, arrivée à Ottawa":"Existing VIA track, arriving in Ottawa","Voie VIA existante, départ d’Ottawa":"Existing VIA track, leaving Ottawa","Départ au bassin Peel":"Departure from Peel Basin","La ligne quitte Montréal sur un viaduc de 1 km, puis passe en tunnel. Ottawa est à 185 km.":"The line leaves Montréal on a 1 km viaduct, then enters a tunnel. Ottawa is 185 km away.","Sous la ville":"Under the city","Du km 1 au km {finTunnel}, la voie est en tunnel : {kmTunnel} km sans occuper la surface. Elle ressort ici, à Laval.":"From km 1 to km {finTunnel}, the line is in a tunnel: {kmTunnel} km without taking up space on the surface. It comes out here, in Laval.","Une gare au milieu de l’autoroute":"A station in the middle of the highway","La gare de Laval tient dans le terre-plein de l’autoroute 15. Chaque chaussée s’écarte d’environ 2 m pour lui faire place.":"Laval station fits in the median of Highway 15. Each roadway shifts by about 2 m to make room for it.","Relier les champs coupés en deux":"Reconnecting split fields","À Mirabel, le tracé suit les limites de champs quand la courbe le permet. Là où il coupe un champ, un pont agricole laisse passer la machinerie.":"In Mirabel, the route follows field edges where the curve allows it. Where it splits a field, a farm overpass lets machinery across.","Un boviduc sous la voie":"A cattle underpass","Quand le remblai est assez haut, le passage se fait en dessous. Celui-ci mesure 5 m de large et 4,5 m de haut, pour les animaux et une partie de la machinerie.":"Where the embankment is high enough, the crossing goes underneath. This one is 5 m wide and 4.5 m high, for livestock and some machinery.","Traverser l’Outaouais":"Crossing the Ottawa River","Un viaduc de 2 km franchit la rivière des Outaouais et ses abords, puis la ligne entre en Ontario.":"A 2 km viaduct spans the Ottawa River and its banks, then the line enters Ontario.","La plaine de l’Est ontarien":"The Eastern Ontario plain","C’est ici que l’agriculture est la plus touchée. Avec les {passages} passages de la ligne, un champ coupé est en moyenne à {accesApres} m d’un accès, au lieu de {accesAvant} m.":"This is where farming is most affected. With the line’s {passages} crossings, a split field is on average {accesApres} m from an access point, instead of {accesAvant} m.","Ottawa en {minutes} minutes":"Ottawa in {minutes} minutes","La ligne rejoint la voie de VIA Rail jusqu’à la gare d’Ottawa. Vous pouvez maintenant faire le trajet, ou consulter l’impact en chiffres.":"The line joins the VIA Rail track into Ottawa station. You can now take the trip, or look at the impact in numbers."};
const dico = k => {
  if (!EN) return k;
  if (MOTS[k] == null) console.error('sans traduction : ' + k);
  return MOTS[k] ?? k;
};
const trad = (t, ...v) => dico(t.reduce((a, x, i) => a + `{${i - 1}}` + x)).replace(/\{(\d)\}/g, (m, i) => v[i]);
// noms de routes : ceux des panneaux, sauf les mots « bretelle » et « autoroute 417 » (en Ontario)
const rue = n => (EN ? n.replace(/^Bretelle (.+)/, '$1 ramp').replace('Bretelle', 'Ramp').replace('Autoroute 4', 'Highway 4') : n);
const fr = (x, d = 0) => (EN ? x.toFixed(d) : x.toFixed(d).replace('.', ','));
// ---------- chargement ----------
// message plein écran quand le simulateur ne peut pas continuer
function panne(t) {
  const d = document.createElement('div');
  d.id = 'panne';
  d.innerHTML = `<p></p><button>${trad`Recharger`}</button>`;
  d.firstChild.textContent = t;
  d.lastChild.onclick = () => location.reload();
  if (!$('panne')) document.body.append(d);
}
// données : numéro de version (cache du navigateur) et deux nouvelles tentatives si le réseau flanche
const VDON = '41f1a1cd';
async function charge(u, n = 2) {
  try {
    const r = await fetch(u + '?v=' + VDON);
    if (!r.ok) throw Error(u + ' ' + r.status);
    return r;
  } catch (e) {
    if (!n) throw e;
    await new Promise(f => setTimeout(f, 700 * (3 - n)));
    return charge(u, n - 1);
  }
}
async function get(u, cb) {
  const r = await charge(u);
  const rd = r.body.getReader(),
    c = [];
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    c.push(value);
    n += value.length;
    cb(n);
  }
  return new Blob(c);
}
async function pixels(blob, ch) {
  const b = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }),
    W = b.width,
    H = b.height,
    o = new Uint8Array(W * H * ch),
    st = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = st;
  const x = c.getContext('2d', { willReadFrequently: true });
  for (let y = 0; y < H; y += st) {
    const h = Math.min(st, H - y);
    x.clearRect(0, 0, W, st);
    x.drawImage(b, 0, -y);
    const d = x.getImageData(0, 0, W, h).data;
    for (let i = 0, k = y * W * ch; i < d.length; i += 4) for (let j = 0; j < ch; j++) o[k++] = d[i + j];
  }
  return { W, H, d: o };
}
(async () => {
// ---------- réglages : tout ce qui se change souvent, au même endroit ----------
const REG = {
  livree: {
    caisse: '#01382e', // vert principal du site d'Alto, décision d'Alex
    grille: '#003229',
    filets: '#efe9d6', // filets et portes
    bande: '#0f1a17', // bande vitrée
    toit: '#e4dfce',
    feuille: '#d80621',
  },
  depart: { omnibus: 1, vitesseMax: 320, saison: 1, heure: 16.75 }, // saison : 0 été, 1 automne, 2 hiver
  accelerations: [1, 5, 20, 60],
  vues: [
    ['chase', 'Poursuite'],
    ['heli', 'Drone'],
    ['cine', 'Cinéma'],
  ],
  // dévers : rail extérieur surélevé dans les courbes. part : fraction du dévers qui annulerait toute poussée latérale à la
  // vitesse de l'express ; max et min en mm (en dessous de min, la voie reste à plat) ; variation en mm par seconde de trajet
  devers: { part: 0.7, max: 180, min: 20, variation: 60 },
  // distance en m, angle vers le bas en radians ; on peut reculer jusqu'à 3 fois la distance
  // Poursuite : aussi loin que Drone, mais derrière la rame ; angle de près, puis à pleine distance
  poursuite: { distance: 430, pres: 0.17, angle: 0.3, ville: 0.5 },
  drone: { distance: 430, angle: 0.36 },
  // tunnel vu en coupe : durée de la montée (s), part d'opacité de la coupe (1 = ville effacée)
  tunnel: { montee: 2.5, distance: 225, angle: 0.78, sol: 0.86, batiments: 0.72 },
};

// ---------- arrêts de la visite guidée ----------
// s : abscisse en m (négative : depuis Ottawa). zoom, haut : distance et hauteur du drone.
// {…} : chiffres calculés, voir CHIFFRES dans moteur/24-visite.js. `verif` : ce que `atelier.py test` contrôle dans les données.
const ARRETS = [
  {
    s: 420,
    zoom: 0.7,
    haut: 0.1,
    titre: 'Départ au bassin Peel',
    texte:
      'La ligne quitte Montréal sur un viaduc de 1 km, puis passe en tunnel. Ottawa est à 185 km.',
    verif: { viaducKm: 1 },
  },
  {
    s: 14680,
    zoom: 0.62,
    haut: 0.12,
    titre: 'Sous la ville',
    texte:
      'Du km 1 au km {finTunnel}, la voie est en tunnel : {kmTunnel} km sans occuper la surface. Elle ressort ici, à Laval.',
  },
  {
    s: 15640,
    zoom: 0.6,
    haut: 0.15,
    titre: 'Une gare au milieu de l’autoroute',
    texte:
      'La gare de Laval tient dans le terre-plein de l’autoroute 15. Chaque chaussée s’écarte d’environ 2 m pour lui faire place.',
  },
  {
    s: 49925,
    zoom: 0.5,
    haut: 0.2,
    titre: 'Relier les champs coupés en deux',
    texte:
      'À Mirabel, le tracé suit les limites de champs quand la courbe le permet. Là où il coupe un champ, un pont agricole laisse passer la machinerie.',
    verif: { passage: 'p' },
  },
  {
    s: 54375,
    zoom: 0.36,
    haut: 0.05,
    titre: 'Un boviduc sous la voie',
    texte:
      'Quand le remblai est assez haut, le passage se fait en dessous. Celui-ci mesure 5 m de large et 4,5 m de haut, pour les animaux et une partie de la machinerie.',
    verif: { passage: 'b', l: 5, h: 4.5 },
  },
  {
    s: 75475,
    zoom: 1.2,
    haut: 0.1,
    titre: 'Traverser l’Outaouais',
    texte: 'Un viaduc de 2 km franchit la rivière des Outaouais et ses abords, puis la ligne entre en Ontario.',
    verif: { viaducKm: 2 },
  },
  {
    s: 123525,
    zoom: 0.8,
    haut: 0.2,
    titre: 'La plaine de l’Est ontarien',
    texte:
      'C’est ici que l’agriculture est la plus touchée. Avec les {passages} passages de la ligne, un champ coupé est en moyenne à {accesApres} m d’un accès, au lieu de {accesAvant} m.',
    verif: { passage: 'p' },
  },
  {
    s: -260,
    zoom: 0.8,
    haut: 0.2,
    titre: 'Ottawa en {minutes} minutes',
    texte:
      'La ligne rejoint la voie de VIA Rail jusqu’à la gare d’Ottawa. Vous pouvez maintenant faire le trajet, ou consulter l’impact en chiffres.',
  },
];

const got = [0, 0, 0, 0, 0],
  tot = 2.5e6,
  pr = i => n => {
    got[i] = n;
    $('lb').style.width = Math.min(100, ((got[0] + got[1] + got[2] + got[3] + got[4]) / tot) * 100) + '%';
    $('lm').textContent = trad`Chargement du relief… ${fr((got[0] + got[1] + got[2] + got[3] + got[4]) / 1e6, 1)} Mo`;
  };
let R, land, elev, J, TR;
let NF;
try {
  NF = await (await charge('infra.json')).json();
  const b = await Promise.all([
    get('route.json', pr(0)),
    get('land.png', pr(1)),
    get('elev.png', pr(2)),
    get('roads.json', pr(3)),
    get('pk/terr.png', pr(4)),
  ]);
  {
    const t = await pixels(b[4], 3);
    TR = new Float32Array(t.W * t.H);
    for (let i = 0; i < TR.length; i++) TR[i] = (t.d[i * 3] * 256 + t.d[i * 3 + 1]) / 20 - 100;
  }
  J = JSON.parse(await b[3].text());
  R = JSON.parse(await b[0].text());
  land = await pixels(b[1], 1);
  elev = await pixels(b[2], 3);
} catch (e) {
  panne(trad`Le relief n’a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.`);
  throw e;
}
for (let i = 0; i < land.d.length; i++) land.d[i] = Math.round(land.d[i] / 30);
const AG = (await charge('agri.json')
  .then(r => r.json())
  .catch(() => null)) || { p: [], ch: '', st: null };
for (const q of AG.p) if (q.k === 'p') NF.ov.push([q.s, 4]); // passages agricoles (agri.py)
const N = R.n,
  DS = R.ds,
  L = (N - 1) * DS,
  LAV = R.lav,
  LS = R.ls,
  LE = R.le,
  LP = R.lp,
  E2 = R.C * R.h;
const cls = (x, y) => {
  const i = ((x - R.x0) / R.C) | 0,
    j = ((y - R.y0) / R.C) | 0;
  return i < 0 || j < 0 || i >= land.W || j >= land.H ? 0 : land.d[j * land.W + i];
};
const ev = (i, j) => {
  i = clamp(i, 0, elev.W - 1);
  j = clamp(j, 0, elev.H - 1);
  const k = (j * elev.W + i) * 3;
  return (elev.d[k] * 256 + elev.d[k + 1]) / 10 - 100;
};
const el = (x, y) => {
  const a = (x - R.x0) / E2 - 0.5,
    b = (y - R.y0) / E2 - 0.5,
    i = Math.floor(a),
    j = Math.floor(b),
    u = a - i,
    w = b - j;
  return mix(mix(ev(i, j), ev(i + 1, j), u), mix(ev(i, j + 1), ev(i + 1, j + 1), u), w);
};

// ---------- géométrie de la voie ----------
const hx = new Float64Array(N),
  hy = new Float64Array(N),
  gr = new Float64Array(N);
for (let i = 0; i < N; i++) {
  const a = Math.max(i - 2, 0),
    b = Math.min(i + 2, N - 1),
    dx = R.x[b] - R.x[a],
    dy = R.y[b] - R.y[a],
    h = Math.hypot(dx, dy);
  hx[i] = dx / h;
  hy[i] = dy / h;
  gr[i] =
    (R.z[Math.min(i + 1, N - 1)] - R.z[Math.max(i - 1, 0)]) / ((Math.min(i + 1, N - 1) - Math.max(i - 1, 0)) * DS);
}
const cr = (A, i, u) => {
  const p0 = A[Math.max(i - 1, 0)],
    p1 = A[i],
    p2 = A[Math.min(i + 1, N - 1)],
    p3 = A[Math.min(i + 2, N - 1)];
  return p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0)));
};
function at(s, o = 0, h = 0) {
  s = clamp(s, 0, L - 0.01);
  const i = (s / DS) | 0,
    u = s / DS - i,
    j = Math.min(i + 1, N - 1);
  let a = mix(hx[i], hx[j], u),
    b = mix(hy[i], hy[j], u);
  const n = Math.hypot(a, b);
  a /= n;
  b /= n;
  return {
    x: cr(R.x, i, u) + b * o,
    y: cr(R.y, i, u) - a * o,
    z: cr(R.z, i, u) + h,
    hx: a,
    hy: b,
    g: mix(gr[i], gr[j], u),
    gd: mix(R.g[i], R.g[j], u),
  };
}
// sens de marche : DIR=1 vers Ottawa, -1 vers Montréal. `s` reste l'abscisse depuis Montréal ; la marche et les caméras utilisent la distance parcourue p=PS(s).
let DIR = 1;
const PS = s => (DIR > 0 ? s : L - s);
// entrée du tunnel à Montréal : la voie passe sous la Place Bonaventure (façade au km 0,93), derrière une galerie de béton
const TM = 906,
  inTun = s => s > TM && s < LAV - 20,
  isVia = s => R.via[clamp(Math.round(s / DS), 0, N - 1)] === '1';
const sm = u => {
    u = clamp(u, 0, 1);
    return u * u * (3 - 2 * u);
  },
  sdg = s => (s < LS ? sm((s - LS + 165) / 130) : s > LE ? sm((LE + 190 - s) / 150) : 1),
  HW = s => mix(6.8, 15.1, s < LS ? sm((s - LS + 175) / 70) : s > LE ? sm((LE + 130 - s) / 110) : 1),
  wz = s => s > LAV - 25 && s < 16110,
  ecr = s => 2 * (s < LS ? sm((s - LS + 175) / 130) : s > LE ? sm((LE + 260 - s) / 200) : 1);
// parcelle déjà couverte par une portion de voie plus proche (courbes serrées)
const repli = (s, o) => {
  const ao = Math.abs(o);
  if (ao < 250) return false;
  const p = at(clamp(s, 0, L), o),
    k0 = Math.max(0, Math.round((s - 11000) / DS)),
    k1 = Math.min(N - 1, Math.round((s + 11000) / DS)),
    lim = Math.pow(Math.max(ao * 0.86 - 15, 0), 2);
  for (let k = k0; k <= k1; k += 6) {
    const dx = R.x[k] - p.x,
      dy = R.y[k] - p.y;
    if (dx * dx + dy * dy < lim) return true;
  }
  return false;
};
const CL = 500,
  OO = R.oo,
  chunks = new Map(),
  dm = new T3.Object3D(),
  col = new T3.Color();

// ---------- physique du train ----------
const cap0 = new Float64Array(N);
{
  let k = 0;
  for (let i = 0; i < N; i++) {
    const d = (i * DS) / 1000;
    while (k < R.cd.length - 2 && R.cd[k + 1] < d) k++;
    cap0[i] = mix(R.cap[k], R.cap[k + 1], clamp((d - R.cd[k]) / Math.max(R.cd[k + 1] - R.cd[k], 1e-6), 0, 1)) / 3.6;
  }
}
const M = 510e3,
  ROT = 1.06,
  PW = 7.4e6,
  F0 = 270e3,
  res = v => {
    const k = v * 3.6;
    return (2 + 0.03 * k + 0.00055 * k * k) * 1e3;
  };
const GR0 = gr;
function sim(o) {
  const cap = (DIR < 0 ? cap0.slice().reverse() : cap0).map(c => Math.min(c, o.vmax / 3.6)),
    v = new Float64Array(N),
    pm = new Float64Array(N),
    il = Math.round(PS(DIR > 0 ? LP : LS + LE - LP) / DS),
    rv = DIR < 0,
    gr = rv ? Float64Array.from(GR0, (q, i) => -GR0[N - 1 - i]) : GR0,
    st = o.stop ? [0, il, N - 1] : [0, N - 1];
  for (let q = 0; q < st.length - 1; q++) {
    const a = st[q],
      b = st[q + 1];
    let u = 0;
    for (let i = a + 1; i <= b; i++) {
      for (let k = 0; k < 4; k++) {
        let c = Math.max((Math.min(F0, PW / Math.max(u, 0.5)) - res(u)) / M - gr[i - 1] * 9.81 * o.rel, -1) / ROT;
        if (u < 1) c = Math.max(c, 0.1);
        u = Math.sqrt(Math.max(u * u + (2 * c * DS) / 4, 0.2));
      }
      u = Math.min(u, cap[i]);
      v[i] = u;
    }
    let w = 0;
    v[b] = 0;
    for (let i = b - 1; i >= a; i--) {
      w = Math.min(cap[i], Math.sqrt(w * w + DS));
      pm[i] = w;
      if (i > a) v[i] = Math.min(v[i], w);
    }
  }
  const t = new Float64Array(N);
  let e = 0;
  for (let i = 1; i < N; i++) {
    t[i] = t[i - 1] + (2 * DS) / Math.max(v[i] + v[i - 1], 0.3);
    const f =
      (M * ROT * (v[i] ** 2 - v[i - 1] ** 2)) / 2 / DS + res((v[i] + v[i - 1]) / 2) + M * 9.81 * gr[i - 1] * o.rel;
    if (f > 0) e += f * DS;
  }
  const dw = o.stop ? 300 : 0;
  return { v, t, pm, cap, il, dw, tl: t[il], T: t[N - 1] + dw, E: e / 3.6e9 };
}
function sAt(S, T) {
  if (S.dw && T > S.tl) {
    if (T < S.tl + S.dw) return { s: S.il * DS, v: 0, stop: S.tl + S.dw - T };
    T -= S.dw;
  }
  T = clamp(T, 0, S.t[N - 1]);
  let a = 0,
    b = N - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    S.t[m] <= T ? (a = m) : (b = m);
  }
  const tau = T - S.t[a],
    c = (S.v[b] ** 2 - S.v[a] ** 2) / 2 / DS;
  return { s: clamp(a * DS + S.v[a] * tau + 0.5 * c * tau * tau, a * DS, b * DS), v: Math.max(0, S.v[a] + c * tau) };
}
function tAt(S, s) {
  const i = clamp((s / DS) | 0, 0, N - 2),
    u = s / DS - i,
    t = mix(S.t[i], S.t[i + 1], u);
  return t + (S.dw && s > S.il * DS ? S.dw : 0);
}
// ---------- dévers ----------
// incl[i] : pente transversale de la voie (dévers / 1 500 mm entre rails) ; positive quand le rail de droite est le plus haut (courbe à gauche)
const incl = new Float64Array(N);
{
  // dévers d'équilibre 11,8 V²/R (mm, km/h, m), à la vitesse de l'express, le plus rapide des deux sens
  const express = d => {
      DIR = d;
      const v = sim({ stop: 0, vmax: 320, rel: 1 }).v;
      return d > 0 ? v : v.slice().reverse();
    },
    v2 = express(-1),
    v1 = express(1),
    cap_ = (i, j) => Math.atan2(R.y[j] - R.y[i], R.x[j] - R.x[i]),
    { part, max, min, variation } = REG.devers,
    W = 6, // courbure mesurée sur 300 m, pour ignorer le bruit du tracé
    D = new Float64Array(N);
  for (let i = W; i < N - W; i++) {
    const s = i * DS;
    // à plat le long des quais et sur la voie VIA existante, avec ses passages à niveau
    if (s < 420 || (s > LS - 175 && s < LE + 200) || s > 181300) continue;
    const t = cap_(i, i + W) - cap_(i - W, i),
      k = Math.atan2(Math.sin(t), Math.cos(t)) / (W * DS),
      e = 11.8 * (Math.max(v1[i], v2[i]) * 3.6) ** 2 * k * part;
    D[i] = Math.abs(e) < min ? 0 : clamp(e, -max, max);
  }
  // rampes : le dévers s'établit graduellement, sans dépasser la variation permise
  for (const sg of [1, -1]) {
    const A = D.map(d => Math.max(d * sg, 0)),
      p = i => Math.min((variation * DS) / Math.max(v1[i], v2[i], 15), 2 * DS);
    for (let i = 1; i < N; i++) A[i] = Math.min(A[i], A[i - 1] + p(i));
    for (let i = N - 2; i >= 0; i--) A[i] = Math.min(A[i], A[i + 1] + p(i));
    // une bosse qui n'atteint pas le minimum une fois les rampes posées est du bruit : à plat
    for (let i = 0, j; i < N; i = j + 1) {
      for (j = i; j < N && A[j] > 0; ) j++;
      if (Math.max(0, ...A.subarray(i, j)) >= min) for (let k = i; k < j; k++) incl[k] += (sg * A[k]) / 1500;
    }
  }
}
const devers = s => {
  const x = clamp(s / DS, 0, N - 1.001),
    i = x | 0;
  return mix(incl[i], incl[i + 1], x - i);
};
let season = REG.depart.saison;

// ---------- scène ----------
const cv = $('gl'),
  rn = (() => {
    try {
      return new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    } catch (e) {
      panne(trad`Ce navigateur ne peut pas afficher la 3D. Essayez-en un autre, ou activez WebGL.`);
      throw e;
    }
  })();
// l'appareil a repris la mémoire graphique (fréquent sur iPhone après une longue pause)
cv.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  panne(trad`L’affichage 3D s’est interrompu.`);
});
rn.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
rn.toneMapping = T3.NoToneMapping;
rn.debug.checkShaderErrors = !!window.__noloop; // la vérification bloque l'image à chaque nouveau matériau : réservée aux tests
const sc = new T3.Scene(),
  cam = new T3.PerspectiveCamera(60, 1, 0.5, 15000);
const sun = new T3.DirectionalLight(0xffffff, 2),
  amb = new T3.HemisphereLight(0xffffff, 0x666655, 1);
sc.add(sun, sun.target, amb);
let shOn = true;
rn.shadowMap.enabled = true;
rn.shadowMap.type = T3.PCFSoftShadowMap;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 50;
sun.shadow.camera.far = 1800;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.35;
const V = (x, y, z) => new T3.Vector3(x, y, z),
  C = h => new T3.Color(h);
const lt = new T3.DataTexture(land.d, land.W, land.H, T3.RedFormat, T3.UnsignedByteType);
lt.minFilter = lt.magFilter = T3.NearestFilter;
lt.unpackAlignment = 1;
lt.needsUpdate = true;
const TX = (n, f) => {
  const t = new T3.DataTexture(new Uint8Array(n * n * 4).fill(90), n, n, T3.RGBAFormat, T3.UnsignedByteType);
  t.wrapS = t.wrapT = T3.RepeatWrapping;
  t.magFilter = T3.LinearFilter;
  t.minFilter = T3.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};
const U = {
  tC: { value: TX(2048) },
  tM: { value: TX(1024) },
  sd: { value: V(0, 1, 0) },
  sc: { value: C('#fff') },
  ac: { value: C('#888') },
  win: { value: 0 },
  tV: { value: null }, // sol du centre-ville (pk/vs.jpg)
  vil: { value: 0 },
  lo: { value: new T3.Vector2(R.x0, R.y0) },
  sky: { value: C('#aac') },
  night: { value: 0 },
};
const NS = `float h(vec2 p){p=mod(p,1021.);p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
// terrain ; avec { tH, tK } : photo aérienne et cultures du tronçon (ride/champs.py)
const mkTerr = ch => {
  const mt = new T3.MeshLambertMaterial({ color: 0xffffff, side: T3.DoubleSide });
  if (ch) mt.defines = { CHAMP: 1 };
  mt.onBeforeCompile = q => {
    Object.assign(q.uniforms, U, ch);
    q.vertexShader = q.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec2 wp;attribute float near;varying vec2 vw;varying float vnr;varying vec3 vwp;\n#ifdef CHAMP\nattribute vec3 uh;varying vec3 vh;\n#endif\n',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvw=wp;vnr=near;vwp=(modelMatrix*vec4(position,1.)).xyz;\n#ifdef CHAMP\nvh=uh;\n#endif\n',
      );
    q.fragmentShader =
      'precision highp float;\n' +
      q.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform sampler2D tC,tM,tV;uniform float vil;uniform samplerCube tE;uniform vec3 sd,sc,ac,sky;uniform vec2 lo;uniform float win;varying vec2 vw;varying float vnr;varying vec3 vwp;float gW;\n#ifdef CHAMP\nuniform sampler2D tH,tK;varying vec3 vh;\n#endif\n' +
            NS,
        )
        .replace(
          '#include <map_fragment>',
          `
vec2 w=vw;float D=length(vwp),d1=smoothstep(700.,40.,D),d2=smoothstep(140.,8.,D);vec2 jt=(vec2(ns(w*.16),ns(w*.16+41.))-.5)*9.+(vec2(ns(w*.7),ns(w*.7+13.))-.5)*4.;
vec2 uv=(w+jt*smoothstep(3000.,300.,D)-lo)/20480.;vec3 k=pow(texture2D(tC,uv).rgb,vec3(1.43));float cx=0.,ru=0.;
#ifdef CHAMP
cx=smoothstep(.0,.09,min(vh.x,1.-vh.x));k=mix(k,pow(texture2D(tH,vh.xy).rgb,vec3(1.43)),cx);
#endif
if(vil>.5){vec2 q=(w-vec2(79300.,-1700.))/2600.;vec2 b=smoothstep(vec2(0.),vec2(.06),q)*(1.-smoothstep(vec2(.94),vec2(1.),q));float f=b.x*b.y;if(f>0.){vec3 v=texture2D(tV,q).rgb;ru=f*smoothstep(-.008,.008,v.b-v.r);k=mix(k,pow(v,vec3(1.43)),f);cx=max(cx,f);}}
vec4 mk=texture2D(tM,uv);float lum=dot(k,vec3(.3,.6,.1));k=max(mix(vec3(lum),k*vec3(.93,1.,1.04),mix(.72,1.05,mk.g))-.006,0.)*.52;
float wa=smoothstep(.45,.6,mk.r),fo=mk.g,bu=mk.b;gW=wa;float a=ns(w*.05),b=ns(w*.9),c=ns(w*4.3);
float open_=(1.-fo)*(1.-bu)*(1.-wa);k*=1.+d1*((b-.5)*.34+(a-.5)*.16)*(1.-.6*cx)+d2*(c-.5)*.5;
k=mix(k,k*vec3(.80,.86,.74),open_*d2*smoothstep(.55,.8,ns(w*2.1+7.)));k=mix(k,k*(.55+.5*b),fo*d1*.6);
if(win>.5){vec3 sn=vec3(.74,.79,.86)*(.94+.1*a+.05*b*d1);vec3 fl=mix(sn,vec3(.20,.21,.2)+k*.4,.62);k=mix(sn,fl,fo);k=mix(k,mix(vec3(lum*.8+.12),sn,.5),bu*.8);k=mix(k,vec3(.60,.67,.74),wa);k=mix(k,vec3(.17,.175,.185)+.10*b,ru*.8);}
float eg=smoothstep(.25,.75,vnr+(b-.5)*.5)*(1.-wa);if(eg>0.)k=mix(k,win>.5?vec3(.7,.75,.82):mix(vec3(.16,.17,.075),vec3(.24,.21,.15),b)*(.8+.5*c*d2+.2*a),.85*eg);

#ifdef CHAMP
if(abs(vh.z)<398.){vec4 cu=texture2D(tK,vec2(vh.z/800.+.5,vh.y));float ty=floor(cu.r*255.+.5);if(ty>.5&&win<.5){float an=cu.g*255./180.*3.14159265,p=dot(w,vec2(-sin(an),cos(an)))/(ty<2.5?.76:ty<3.5?6.:.38),fw=length(vec2(dFdx(p),dFdy(p)))*1.3;float ra=smoothstep(17.,25.,abs(vh.z))*(1.-smoothstep(.12,.42,fw))*(1.-smoothstep(.1,.4,eg));float r=.5+.5*cos(p*6.2831853);
k*=1.+ra*(ty>2.5&&ty<3.5?.08:.34)*(r-.5);if(ty<2.5||ty>3.5)k=mix(k,k*vec3(1.45,1.30,.98)+.012,ra*r*smoothstep(.42,.62,c*.6+b*.4)*.6);}}
#endif
diffuseColor.rgb=k;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `if(gW>.5&&win<.5){vec3 vd=normalize(vwp);float dd=length(vwp);vec2 q1=vw*.22,q2=vw*.85,q3=vw*.045;float at_=1./(1.+dd*.0016);vec3 nn=normalize(vec3((ns(q1)-.5)*.10+(ns(q2)-.5)*.08*at_+(ns(q3)-.5)*.05,1.,(ns(q1+9.)-.5)*.10+(ns(q2+5.)-.5)*.08*at_+(ns(q3+4.)-.5)*.05));vec3 rr=reflect(vd,nn);rr.y=abs(rr.y)+.01;float fr=.03+.97*pow(1.-max(dot(-vd,nn),0.),5.);vec3 deep=mix(vec3(.010,.024,.026),vec3(.020,.036,.034),ns(vw*.004))*(sc*max(sd.y,0.)*1.6+ac*2.);outgoingLight=mix(deep,textureCube(tE,rr).rgb,clamp(fr,0.,.92))+sc*pow(max(dot(rr,sd),0.),420.)*9.;}
#include <opaque_fragment>`,
        );
  };
  return mt;
};
const terrM = mkTerr();
{
  const f = T3.ShaderLib.lambert,
    g = T3.ShaderLib.basic;
  for (const k of [f, g, T3.ShaderLib.phong])
    k.fragmentShader = k.fragmentShader
      .replace('#include <fog_fragment>', '')
      .replace('#include <tonemapping_fragment>', '#include <fog_fragment>\n#include <tonemapping_fragment>');
}
// tuiles satellite : fenêtre torique 4x4 (10 m/pixel)
const TL = new Set(R.tl.map(t => t.join())),
  slot = new Array(16).fill(''),
  pend = new Set();
const BL = new Map(),
  blob_ = u => {
    let p = BL.get(u);
    if (!p) {
      p = charge(u).then(q => q.blob());
      p.catch(() => BL.delete(u));
      BL.set(u, p);
    }
    return p;
  };
async function tile(k, tx, ty, i) {
  pend.add(k);
  try {
    const n = season === 0 ? 'ete' : 'aut',
      [a, b] = await Promise.all(
        [
          [`pk/${n}${tx >> 1}.jpg`, 512],
          [`pk/m${tx >> 1}.png`, 256],
        ].map(async ([u, z]) =>
          createImageBitmap(await blob_(u), (tx & 1) * z, ty * z, z, z, {
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          }),
        ),
      );
    if (want.has(k)) {
      for (const [im, dst, z] of [
        [a, U.tC.value, 512],
        [b, U.tM.value, 256],
      ]) {
        const t = new T3.Texture(im);
        t.flipY = false;
        rn.copyTextureToTexture(new T3.Vector2((tx & 3) * z, (ty & 3) * z), t, dst);
        t.dispose();
        im.close && im.close();
      }
      slot[i] = k;
    }
  } catch (e) {}
  pend.delete(k);
}
let want = new Set();
function tiles(s) {
  const p = at(clamp(s + 2600, 0, L - 1)),
    X = Math.round((p.x - R.x0) / 5120 - 2),
    Y = Math.round((p.y - R.y0) / 5120 - 2),
    jobs = [];
  want = new Set();
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++) {
      const tx = X + a,
        ty = Y + b,
        k = (season === 0 ? 'e' : 'a') + tx + ',' + ty;
      if (!TL.has(tx + ',' + ty)) continue;
      want.add(k);
      const i = (tx & 3) * 4 + (ty & 3);
      if (slot[i] !== k && !pend.has(k)) jobs.push(tile(k, tx, ty, i));
    }
  return Promise.all(jobs);
}
// données par tronçon
const BD = new Map(),
  CD = new Map();
function lz(M, k, f) {
  let v = M.get(k);
  if (v === undefined) {
    v = f()
      .then(d => {
        M.set(k, d);
        return d;
      })
      .catch(() => {
        M.set(k, null);
        return null;
      });
    M.set(k, v);
  }
  return v;
}
const needB = c => lz(BD, (c / 40) | 0, async () => (await charge(`pk/b${(c / 40) | 0}.json`)).json()),
  needC = q => lz(CD, q, async () => pixels(await (await charge(`pk/c${q}.png`)).blob(), 1));
// sol agricole : une photo par tronçon de 500 m, cultures par 20 km
const HD = new Map(),
  KD = new Map(),
  hk = c => (season === 0 ? 'e' : 'a') + c,
  needH = c =>
    c < 44 || c >= 360
      ? null
      : lz(HD, hk(c), async () =>
          createImageBitmap(await (await charge(`pk/h${hk(c)}.jpg`)).blob(), {
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          }),
        ),
  needK = c =>
    c < 44 || c >= 360
      ? null
      : lz(KD, (c / 40) | 0, async () => pixels(await (await charge(`pk/k${(c / 40) | 0}.png`)).blob(), 3));
// culture en (s, décalage) : [type, sens des rangs en degrés, numéro du champ] ; 1 maïs, 2 soya, 3 foin, 4 céréale, 5 légumes et petits fruits
const cult = (s, o) => {
  const c = (s / CL) | 0,
    D = KD.get((c / 40) | 0),
    i = ((o + 400) / 4) | 0;
  if (!D || !D.d || o < -400 || i > 199) return [0, 0, 0];
  const k = (((s - ((c / 40) | 0) * 20000) / 4) | 0) * 200 + i;
  return [D.d[k * 3], D.d[k * 3 + 1], D.d[k * 3 + 2]];
};
// centre-ville de Montréal : bâtiments à étages décalés tirés du LiDAR (ride/ville.py), pour les tronçons 0 à 9
let VD = null,
  solP = null,
  solV = 0; // 0 : pas demandé, 1 : en cours, 2 : prêt
const VDm = new Map(),
  needV = c => (c < 10 ? lz(VDm, 0, async () => (VD = await (await charge('pk/v.json')).json())) : null),
  // sol urbain : chargé près de Montréal, libéré après le km 9
  solVille = s => {
    if (s < 7000 && !solV) {
      solV = 1;
      solP = charge('pk/vs.jpg')
        .then(r => r.blob())
        .then(b =>
          createImageBitmap(b, {
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          }),
        )
        .then(i => {
          const t = new T3.Texture(i);
          t.flipY = false;
          t.anisotropy = 8;
          t.needsUpdate = true;
          U.tV.value = t;
          U.vil.value = 1;
          solV = 2;
        })
        .catch(() => (solV = 3));
    } else if (s > 9000 && solV === 2) {
      const t = U.tV.value;
      U.vil.value = 0;
      U.tV.value = null;
      t.dispose();
      t.image.close();
      solV = 0;
    }
  },
  dansV = (x, y) => VD && x > VD.b[0] && y > VD.b[1] && x < VD.b[2] && y < VD.b[3];
const cq = c => {
  const a = ((c * CL) / 8) | 0,
    b = Math.min((((c + 1) * CL) / 8) | 0, Math.floor(((N - 1) * 25) / 8) - 1);
  return [(a / 2500) | 0, (b / 2500) | 0];
};
function ready(c) {
  if (c < 10) solVille(c * CL);
  const v = [needB(c), needV(c), c < 10 && solV === 1 ? solP : null, needH(c), needK(c), ...cq(c).map(needC)];
  return v.every(x => !(x instanceof Promise)) ? true : Promise.all(v);
}

// ---------- atmosphère physique (Rayleigh + Mie), nuages ----------
const RE = 6371e3,
  RA = 6471e3,
  KR = [5.8e-6, 13.5e-6, 33.1e-6],
  KX = [7.6e-6, 17.4e-6, 33.4e-6],
  KM = 6.5e-6,
  G_ = 0.78;
const hitA = (r, mu) => {
  const b = r * mu,
    c = r * r - RA * RA;
  return -b + Math.sqrt(Math.max(b * b - c, 0));
};
function atmT(r, mu) {
  const L = hitA(r, mu),
    n = 8,
    ds = L / n;
  let a = 0,
    b = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * ds,
      h = Math.sqrt(r * r + t * t + 2 * r * t * mu) - RE;
    if (h < -2000) return [1e9, 1e9];
    a += Math.exp(-h / 8000) * ds;
    b += Math.exp(-h / 1200) * ds;
  }
  return [a, b];
}
function atm(d, s) {
  const r = RE + 80,
    mu = d[1],
    L = hitA(r, mu),
    n = 14,
    out = [0, 0, 0],
    c = d[0] * s[0] + d[1] * s[1] + d[2] * s[2],
    pR = 0.0597 * (1 + c * c),
    pM = (0.1194 * ((1 - G_ * G_) * (1 + c * c))) / ((2 + G_ * G_) * Math.pow(1 + G_ * G_ - 2 * G_ * c, 1.5));
  let oR = 0,
    oM = 0;
  for (let i = 0; i < n; i++) {
    const t0 = L * (i / n) ** 2,
      t1 = L * ((i + 1) / n) ** 2,
      ds = t1 - t0,
      t = (t0 + t1) / 2,
      rr = Math.sqrt(r * r + t * t + 2 * r * t * mu),
      h = rr - RE,
      dR = Math.exp(-h / 8000) * ds,
      dM = Math.exp(-h / 1200) * ds;
    oR += dR;
    oM += dM;
    const ms = (r * s[1] + t * c) / rr,
      [a, b] = atmT(rr, ms);
    for (let k = 0; k < 3; k++) {
      const T = Math.exp(-(KX[k] * (oR + a) + KM * 1.1 * (oM + b)));
      out[k] += T * (KR[k] * dR * pR + KM * dM * pM);
    }
  }
  return out;
}
const SKYF = `
const float RE=6371e3,RA=6471e3,G_=.78;const vec3 KR=vec3(5.8e-6,13.5e-6,33.1e-6),KX=vec3(7.6e-6,17.4e-6,33.4e-6);const float KM=6.5e-6;
float hitA(float r,float mu){float b=r*mu;return -b+sqrt(max(b*b-r*r+RA*RA,0.));}
vec2 aT(float r,float mu){float L=hitA(r,mu),ds=L/8.;vec2 o=vec2(0.);for(int i=0;i<8;i++){float t=(float(i)+.5)*ds,h=sqrt(r*r+t*t+2.*r*t*mu)-RE;if(h<-2000.)return vec2(1e9);o+=exp(-h/vec2(8000.,1200.))*ds;}return o;}
vec3 atm(vec3 d,vec3 s){float r=RE+80.,mu=max(d.y,.004),L=hitA(r,mu),c=dot(d,s),pR=.0597*(1.+c*c),pM=.1194*((1.-G_*G_)*(1.+c*c))/((2.+G_*G_)*pow(1.+G_*G_-2.*G_*c,1.5));vec3 o=vec3(0.);vec2 od=vec2(0.);for(int i=0;i<20;i++){float a0=float(i)/20.,a1=float(i+1)/20.;float t0=L*a0*a0,t1=L*a1*a1,ds=t1-t0,t=(t0+t1)*.5,rr=sqrt(r*r+t*t+2.*r*t*mu),h=rr-RE;vec2 dn=exp(-h/vec2(8000.,1200.))*ds;od+=dn;float ms=(r*s.y+t*c)/rr;vec2 q=aT(rr,ms);vec3 T=exp(-(KX*(od.x+q.x)+KM*1.1*(od.y+q.y)));o+=T*(KR*dn.x*pR+KM*dn.y*pM);}return o;}`;
const CLF =
  NS +
  `
uniform vec3 cl;// couverture, dérive, épaisseur
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.62,1.18,-1.18,1.62)*p+7.3;a*=.5;}return s;}
float cloud(vec2 w){vec2 p=w/1700.+vec2(cl.y,cl.y*.4);float w1=ns(p*.35+3.);float f=fb(p+.55*vec2(ns(p*1.7),ns(p*1.7+19.)))+.16*(w1-.5);return smoothstep(cl.x,cl.x+.24,f);}`;
const SU = {
  sd: U.sd,
  sI: { value: 1 },
  cl: { value: V(0.6, 0, 1) },
  cp: { value: new T3.Vector2() },
  tS: { value: null },
  sun: { value: C('#fff') },
  night: U.night,
  amb: { value: C('#fff') },
  under: { value: 0 },
};
const atmM = new T3.ShaderMaterial({
  side: T3.BackSide,
  depthTest: false,
  depthWrite: false,
  uniforms: SU,
  vertexShader:
    'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:
    'precision highp float;varying vec3 d;uniform vec3 sd;uniform float sI,night;' +
    SKYF +
    `void main(){vec3 v=normalize(d);vec3 c=atm(v,sd)*sI;{float l=dot(c,vec3(.3,.5,.2));c+=l*vec3(.05,.09,.20)*(1.-night);}c+=night*mix(vec3(.030,.034,.050),vec3(.006,.010,.024),clamp(v.y*2.5,0.,1.));gl_FragColor=vec4(c,1.);}`,
});
// dôme : atmosphère précalculée + nuages éclairés + soleil/lune + étoiles
const domF =
  `precision highp float;varying vec3 d;uniform vec3 sd,sun,amb;uniform vec2 cp;uniform float night,env;uniform samplerCube tS;` +
  CLF +
  `
void main(){vec3 v=normalize(d);vec3 vs=normalize(vec3(v.x,max(v.y,.004),v.z));vec3 c=textureCube(tS,vs).rgb;float s=max(dot(v,sd),0.);
if(env<.5){if(night>.05){vec3 q=v*420.;vec3 i=floor(q);float r=h(i.xy+i.z*37.);float t=length(fract(q)-.5);c+=night*step(.9975,r)*smoothstep(.32,.0,t)*.5*smoothstep(.02,.2,v.y);}}
if(v.y>.012){vec2 w=cp+vec2(v.x,-v.z)/v.y*1500.;float f=smoothstep(.012,.10,v.y),k=cloud(w);if(k>.003){vec2 L=vec2(sd.x,-sd.z)/max(sd.y,.18);float o=cloud(w+L*160.)*.6+cloud(w+L*420.)*.6;float ph=.85+.35*pow(s,3.);float bt=exp(-1.9*o)*(.55+.45*(1.-k));vec3 cc=sun*bt*ph*.36*cl.z+amb*(.62-.22*k);float a=k*f*.96;c=mix(c,cc,a);}
float ci=fb(w/vec2(9000.,2600.)+31.);c=mix(c,sun*.30*(.8+.3*pow(s,3.))+amb*.45,smoothstep(.52,.86,ci)*.45*f);}
gl_FragColor=vec4(c,1.);}`;
const domM = e =>
  new T3.ShaderMaterial({
    uniforms: { ...SU, env: { value: e } },
    side: T3.BackSide,
    depthWrite: false,
    depthTest: false,
    vertexShader: atmM.vertexShader,
    fragmentShader: domF,
  });
const sky = new T3.Mesh(new T3.SphereGeometry(9000, 48, 32), domM(0));
sky.renderOrder = -10;
sky.frustumCulled = false;
sc.add(sky);
const cubeRT = n =>
  new T3.WebGLCubeRenderTarget(n, {
    type: T3.HalfFloatType,
    generateMipmaps: true,
    minFilter: T3.LinearMipmapLinearFilter,
  });
const rtA = cubeRT(256),
  rtE = cubeRT(256),
  ccA = new T3.CubeCamera(1, 2e4, rtA),
  ccE = new T3.CubeCamera(1, 2e4, rtE),
  sA = new T3.Scene(),
  sE = new T3.Scene();
{
  const g = new T3.SphereGeometry(9000, 48, 32),
    a = new T3.Mesh(g, atmM),
    b = new T3.Mesh(g, domM(1));
  a.frustumCulled = b.frustumCulled = false;
  sA.add(a);
  sE.add(b);
  const gd = new T3.Mesh(
    new T3.CircleGeometry(8900, 32).rotateX(-Math.PI / 2).translate(0, -90, 0),
    new T3.MeshBasicMaterial({ color: 0x55583f }),
  );
  gd.renderOrder = 5;
  sE.add(gd);
  sE.userData.gd = gd;
}
SU.tS.value = rtA.texture;
U.tE = { value: rtE.texture };
const pm_ = new T3.PMREMGenerator(rn);
let envRT = null;
function bakeSky() {
  const e = rn.toneMapping;
  rn.toneMapping = T3.NoToneMapping;
  ccA.update(rn, sA);
  ccE.update(rn, sE);
  const o = envRT;
  envRT = pm_.fromScene(sE, 0, 1, 2e4);
  sc.environment = envRT.texture;
  o && o.dispose();
  rn.toneMapping = e;
}

// ---------- terrain de fond : comble l'horizon et les abords des extrémités ----------
const covd = (x, y) => {
  const i = clamp(((x - R.x0) / E2) | 0, 0, elev.W - 1),
    j = clamp(((y - R.y0) / E2) | 0, 0, elev.H - 1);
  return elev.d[(j * elev.W + i) * 3 + 2] > 127;
};
const bgN = 170,
  bgS = 120;
let bgM = null,
  bgO = null;
function backdrop(O) {
  if (!bgO || Math.abs(O.x - bgO.x) > 1400 || Math.abs(O.y - bgO.y) > 1400) {
    bgO = { x: Math.round(O.x / bgS) * bgS, y: Math.round(O.y / bgS) * bgS };
    if (!bgM) {
      const g = new T3.BufferGeometry(),
        n = bgN + 1,
        ix = [];
      g.setAttribute('position', new T3.BufferAttribute(new Float32Array(n * n * 3), 3));
      g.setAttribute('normal', new T3.BufferAttribute(new Float32Array(n * n * 3), 3));
      g.setAttribute('wp', new T3.BufferAttribute(new Float32Array(n * n * 2), 2));
      g.setAttribute('near', new T3.BufferAttribute(new Float32Array(n * n), 1));
      for (let j = 0; j < bgN; j++)
        for (let i = 0; i < bgN; i++) {
          const q = j * n + i;
          ix.push(q, q + 1, q + n, q + 1, q + n + 1, q + n);
        }
      g.setIndex(ix);
      bgM = new T3.Mesh(g, terrM);
      bgM.frustumCulled = false;
      bgM.receiveShadow = true;
      sc.add(bgM);
    }
    const g = bgM.geometry,
      p = g.attributes.position.array,
      w = g.attributes.wp.array,
      n = bgN + 1;
    // sous le décor détaillé, il reste aussi sous la voie : une tranchée de plus de 16 m se retrouvait couverte
    const bas = new Float32Array(n * n).fill(1e9);
    for (let k = 0; k < N; k += 3) {
      if (inTun(k * DS)) continue;
      const i0 = Math.round((R.x[k] - bgO.x) / bgS + bgN / 2),
        j0 = Math.round((R.y[k] - bgO.y) / bgS + bgN / 2);
      if (i0 < -2 || j0 < -2 || i0 > n + 1 || j0 > n + 1) continue;
      for (let j = Math.max(j0 - 2, 0); j <= Math.min(j0 + 2, n - 1); j++)
        for (let i = Math.max(i0 - 2, 0); i <= Math.min(i0 + 2, n - 1); i++) bas[j * n + i] = Math.min(bas[j * n + i], R.z[k] - 6);
    }
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const q = j * n + i,
          dx = (i - bgN / 2) * bgS,
          dy = (j - bgN / 2) * bgS,
          x = bgO.x + dx,
          y = bgO.y + dy;
        let h = el(x, y);
        if (covd(x, y)) h = Math.min(h - 16, bas[q]);
        else if (cls(x, y) === 1) h += 9;
        p[q * 3] = dx;
        p[q * 3 + 1] = h;
        p[q * 3 + 2] = -dy;
        w[q * 2] = x;
        w[q * 2 + 1] = y;
      }
    g.computeVertexNormals();
    for (const k of ['position', 'normal', 'wp']) g.attributes[k].needsUpdate = true;
  }
  bgM.position.set(bgO.x - O.x, -O.z, -(bgO.y - O.y));
}

// ---------- post-traitement ----------
const HF = { type: T3.HalfFloatType, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false };
const FS = new T3.Mesh(
  new T3.BufferGeometry().setAttribute('position', new T3.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)),
);
FS.frustumCulled = false;
const fsS = new T3.Scene().add(FS),
  fsC = new T3.Camera();
const pass = (m, t) => {
  FS.material = m;
  rn.setRenderTarget(t);
  rn.render(fsS, fsC);
};
const PM = (u, f) =>
  new T3.ShaderMaterial({
    uniforms: u,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: 'varying vec2 uv_;void main(){uv_=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'precision highp float;varying vec2 uv_;' + f,
  });
const X_ = {
  tC: { value: null },
  tD: { value: null },
  tAO: { value: null },
  iP: { value: new T3.Matrix4() },
  P: { value: new T3.Matrix4() },
  cw: { value: new T3.Matrix4() },
  px: { value: new T3.Vector2() },
  pa: { value: new T3.Vector2() },
  cam: { value: V(0, 0, 0) },
  fog: { value: V(1, 0, 0) },
  tun: { value: 0 },
  aoI: { value: 1 },
  snowG: { value: 0 },
};
const POS = `uniform sampler2D tD;uniform mat4 iP;vec3 vp(vec2 u){float z=texture2D(tD,u).r;vec4 p=iP*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}`;
// calculée à définition réduite : son point tombe pile entre deux pixels de la profondeur, et l'arrondi de la puce graphique
// change d'une ligne à l'autre (rayures sur le sol). On se cale donc une fois sur le centre d'un pixel, et tout part de là.
const aoM = PM(
  { ...X_ },
  POS +
    `uniform mat4 P;uniform vec2 px;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 cal(vec2 u){return(floor(u/px+.01)+.5)*px;}
void main(){vec2 c=cal(uv_);float z=texture2D(tD,c).r;if(z>=1.){gl_FragColor=vec4(1.);return;}vec3 p=vp(c);float D=-p.z;vec3 a=vp(c+vec2(px.x,0.))-p,a2=p-vp(c-vec2(px.x,0.)),b=vp(c+vec2(0.,px.y))-p,b2=p-vp(c-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(a2.z)?a:a2,abs(b.z)<abs(b2.z)?b:b2));
float R=mix(1.6,14.,smoothstep(30.,700.,D));float r=clamp(R*P[1][1]*.5/D,.004,.12);float t=h(gl_FragCoord.xy)*6.283,o=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,g=t+float(i)*2.39996;vec2 u=cal(c+vec2(cos(g)*px.x/px.y,sin(g))*r*sqrt(f));vec3 v=vp(u)-p;float d=length(v)+1e-4;o+=max(dot(n,v)/d-.12,0.)*smoothstep(R*2.2,R*.3,d);}
gl_FragColor=vec4(clamp(1.-o/12.*2.5,0.,1.));}`,
);
const atM = PM(
  { ...X_, ...SU, env: { value: 0 } },
  POS +
    `uniform sampler2D tC,tAO;uniform mat4 cw;uniform vec2 pa;uniform vec3 cam,fog,sd,sun,amb;uniform float tun,aoI,night;uniform samplerCube tS;` +
    CLF +
    `
void main(){vec3 c=texture2D(tC,uv_).rgb;float z=texture2D(tD,uv_).r;if(z>=1.){gl_FragColor=vec4(c,tun>.5?0.:1.);return;}
vec3 p=vp(uv_),w=mat3(cw)*p;float D=length(w);vec3 v=w/D;
float ao=0.;for(int i=0;i<4;i++)ao+=texture2D(tAO,uv_+(vec2(float(i&1),float(i>>1))*2.-1.)*pa).r;ao*=.25;c*=mix(1.,ao,aoI*(1.-smoothstep(900.,2600.,D)));
if(tun>.5){c=mix(c,vec3(.006,.008,.009),1.-exp(-D*.010));gl_FragColor=vec4(c,0.);return;}
vec2 g=vec2(cam.x+w.x,cam.y-w.z);float al=cam.z+w.y;
if(sd.y>.03){float k=cloud(g+vec2(sd.x,-sd.z)/max(sd.y,.12)*max(1500.-al*0.,0.));c*=mix(vec3(1.),vec3(.42,.46,.54),k*.85*smoothstep(.03,.15,sd.y));}
vec3 fc=textureCube(tS,normalize(vec3(v.x,max(v.y,.0)+.035,v.z))).rgb;float b=1.-exp(-pow(D*fog.x*5.2e-5,1.12));
c*=mix(vec3(1.),vec3(.97,.985,1.),b);c=mix(c,fc,b);
if(fog.y>0.){float H=22.,h0=fog.z,dy=w.y/H,q=exp(-max(cam.z-h0,-30.)/H)*(abs(dy)<.001?1.:(1.-exp(-dy))/dy);float n=.72+.5*ns(g*.0035+cl.y*9.)*1.;float m=1.-exp(-fog.y*q*D*n);float s=pow(max(dot(v,sd),0.),5.);c=mix(c,amb*.85+sun*(.06+.34*s),clamp(m,0.,.97));}
gl_FragColor=vec4(c,0.);}`,
);
const dn1 = PM(
    { t: { value: null }, px: { value: new T3.Vector2() }, th: { value: 0 } },
    `uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);float W=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));float w=(x==0?2.:1.)*(y==0?2.:1.);vec3 s=min(texture2D(t,uv_+o*px).rgb,vec3(40.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(l-th,0.)/max(l,1e-4);w/=1.+l*.25;}c+=s*w;W+=w;}gl_FragColor=vec4(c/W,1.);}`,
  ),
  up1 = PM(
    { t: { value: null }, px: { value: new T3.Vector2() } },
    `uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,uv_+vec2(float(x),float(y))*px).rgb*w;}gl_FragColor=vec4(c/16.,1.);}`,
  );
up1.blending = T3.AdditiveBlending;
up1.transparent = true;
const ryM = PM(
  { t: { value: null }, sp: { value: V(0, 0, 0) }, asp: { value: 1 } },
  `uniform sampler2D t;uniform vec3 sp;uniform float asp;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}void main(){vec2 d=(sp.xy-uv_);vec3 c=vec3(0.);float j=h(gl_FragCoord.xy),w=1.;vec2 st=d/28.*.85;vec2 u=uv_+st*j;for(int i=0;i<28;i++){vec4 s=texture2D(t,clamp(u,.002,.998));vec2 q=(u-sp.xy)*vec2(asp,1.);c+=min(s.rgb,vec3(6.))*s.a*exp(-dot(q,q)*9.)*w;w*=.965;u+=st;}gl_FragColor=vec4(c/28.*sp.z,1.);}`,
);
const fiM = PM(
  {
    ...X_,
    tB: { value: null },
    tR: { value: null },
    tH: { value: null },
    dv: { value: V(0, 0, 0) },
    pV: { value: new T3.Matrix4() },
    tA_: { value: V(0, 0, 0) },
    tB_: { value: V(0, 0, 0) },
    hT: { value: 0 },
    ex: { value: 1 },
    gr: { value: 0 },
    dof: { value: V(0, 0, 0) },
    bl: { value: 0.06 },
    cine: { value: 0 },
  },
  POS +
    `uniform sampler2D tC,tB,tR,tH;uniform mat4 cw,pV;uniform vec3 dv,tA_,tB_,dof;uniform vec2 px;uniform float ex,gr,hT,bl,cine,tun;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 RRT(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){c*=ex/.6;const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(O*RRT(I*c),0.,1.);}
void main(){vec2 u=uv_;vec3 p=vp(u);float D=length(p);vec3 w=mat3(cw)*p;float mv=1.;if(hT>.5){vec3 ab=tB_-tA_;float t=clamp(dot(w-tA_,ab)/dot(ab,ab),0.,1.);mv=smoothstep(2.6,4.2,length(w-tA_-ab*t));}
vec4 q=pV*vec4(w+dv,1.);vec2 vel=q.w>.05?(q.xy/q.w*.5+.5-u)*mv:vec2(0.);if(texture2D(tD,u).r>=1.)vel=vec2(0.);float vl=length(vel);vel*=min(1.,.055/max(vl,1e-5));
vec3 c;if(vl>.0012){float j=h(gl_FragCoord.xy)-.5;c=vec3(0.);for(int i=0;i<9;i++)c+=texture2D(tC,u+vel*((float(i)+.5+j)/9.-.5)).rgb;c/=9.;}else c=texture2D(tC,u).rgb;
if(dof.x>0.){float k=clamp(abs(1./D-1./dof.x)*dof.y,0.,1.);if(k>.02){vec3 b=vec3(0.);float W=0.;for(int i=0;i<16;i++){float a=float(i)*2.39996+h(gl_FragCoord.xy)*6.28,r=sqrt((float(i)+.5)/16.)*k*.011;vec3 s=min(texture2D(tC,u+vec2(cos(a)*px.x/px.y,sin(a))*r).rgb,vec3(8.));float g=1.+dot(s,vec3(.5));b+=s*g;W+=g;}c=mix(c,b/W,smoothstep(.02,.2,k));}}
c+=(texture2D(tB,u).rgb)*bl;
vec2 e=u-.5;c*=1.-dot(e,e)*mix(.42,.75,cine);c=aces(c);c=mix(c,c*c*(3.-2.*c),.22);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=mix(c,c*vec3(1.03,1.,.96)+vec3(0.,.004,.012)*(1.-l),.6*cine+.3);
c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy+gr*61.)-.5)*mix(.008,.022,cine);gl_FragColor=vec4(c,1.);}`,
);
// coupe du tunnel : par pixel, le sol dans la bande A (axe et demi-largeur) et les bâtiments devant la coupe laissent voir rtO ; il en reste un fantôme et ses arêtes
const ovM = new T3.ShaderMaterial({
  transparent: true,
  depthTest: false,
  depthWrite: false,
  uniforms: {
    tO: { value: null },
    tD: X_.tD,
    iP: X_.iP,
    cw: X_.cw,
    px: X_.px,
    k: { value: 0 },
    A: { value: Array.from({ length: 33 }, () => new T3.Vector4()) },
  },
  vertexShader: 'varying vec2 uv_;void main(){uv_=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:
    'varying vec2 uv_;' +
    POS +
    `uniform sampler2D tO;uniform mat4 cw;uniform vec2 px;uniform float k;uniform vec4 A[33];
void main(){vec4 o=texture2D(tO,uv_);if(o.a<.02)discard;float z=texture2D(tD,uv_).r;if(z>=1.)discard;vec3 v=vp(uv_),p=(cw*vec4(v,0.)).xyz;float d=1e9,g=0.;
for(int i=0;i<32;i++){vec2 a=A[i].xz,b=A[i+1].xz-a;float l=dot(b,b);if(l<1.)continue;float t=clamp(dot(p.xz-a,b)/l,0.,1.),q=length(p.xz-a-b*t)-mix(A[i].w,A[i+1].w,t);if(q<d){d=q;g=mix(A[i].y,A[i+1].y,t);}}
float w=fwidth(d),L=length(v),h=smoothstep(5.,8.,p.y-g),m=max(1.-smoothstep(-.5,.5+w,d),h*(1.-smoothstep(90.,130.,d)));
float e=abs(vp(uv_+vec2(px.x,0.)).z+vp(uv_-vec2(px.x,0.)).z-2.*v.z)+abs(vp(uv_+vec2(0.,px.y)).z+vp(uv_-vec2(0.,px.y)).z-2.*v.z);
float ar=smoothstep(.03,.07,e/L)*h,bd=(1.-smoothstep(w,w*2.2,abs(d)))*(1.-h);vec3 c=mix(o.rgb,vec3(.93,.98,1.),max(ar*.22,bd*.85));
gl_FragColor=vec4(c,o.a*k*m*mix(${REG.tunnel.sol.toFixed(2)},${REG.tunnel.batiments.toFixed(2)},h)*(1.-smoothstep(1100.,1500.,L)));}`,
});
let rtO = null,
  rtM = null,
  rtF = null,
  rtAO = null,
  rtR = null,
  bl_ = [],
  Q = { ao: true, ms: 4 };
function mkRT() {
  const s = rn.getDrawingBufferSize(new T3.Vector2()),
    w = s.x,
    h = s.y;
  for (const t of [rtO, rtM, rtF, rtAO, rtR, ...bl_]) t && t.dispose();
  const D = new T3.DepthTexture(w, h, T3.UnsignedIntType);
  rtM = new T3.WebGLRenderTarget(w, h, {
    type: T3.HalfFloatType,
    samples: Q.ms,
    depthTexture: D,
    minFilter: T3.LinearFilter,
    magFilter: T3.LinearFilter,
  });
  rtF = new T3.WebGLRenderTarget(w, h, HF);
  rtO = new T3.WebGLRenderTarget(w, h, { samples: Q.ms });
  const ka = rn.getPixelRatio() > 2 ? 3 : 2; // occlusion : la moitié de la définition, le tiers sur un écran très dense
  rtAO = new T3.WebGLRenderTarget((w / ka) | 0, (h / ka) | 0, { ...HF, type: T3.UnsignedByteType });
  rtR = new T3.WebGLRenderTarget(w >> 2, h >> 2, HF);
  bl_ = [];
  for (let i = 1; i <= 6; i++) bl_.push(new T3.WebGLRenderTarget(Math.max(w >> i, 2), Math.max(h >> i, 2), HF));
  X_.tD.value = D;
  X_.px.value.set(1 / w, 1 / h);
  X_.pa.value.set((0.75 * ka) / w, (0.75 * ka) / h);
}
const prev = { O: null, pv: new T3.Matrix4() };
let expo = 1.1;
function present(o) {
  const D = X_;
  D.iP.value.copy(cam.projectionMatrixInverse);
  D.P.value.copy(cam.projectionMatrix);
  D.cw.value.copy(cam.matrixWorld);
  D.cam.value.set(o.O.x, o.O.y, o.O.z);
  SU.cp.value.set(o.O.x, o.O.y);
  D.tun.value = o.under ? 1 : 0;
  D.aoI.value = Q.ao ? 0.8 : 0;
  rn.setRenderTarget(rtM);
  rn.clear();
  rn.render(sc, cam);
  const sh = rn.shadowMap.autoUpdate;
  rn.shadowMap.autoUpdate = false;
  D.tC.value = rtM.texture;
  if (Q.ao) pass(aoM, rtAO);
  D.tAO.value = rtAO.texture;
  pass(atM, rtF);
  let src = rtF.texture;
  for (let i = 0; i < bl_.length; i++) {
    dn1.uniforms.t.value = src;
    dn1.uniforms.th.value = i ? 0 : 0.95;
    dn1.uniforms.px.value.set(1 / (i ? bl_[i - 1].width : rtF.width), 1 / (i ? bl_[i - 1].height : rtF.height));
    pass(dn1, bl_[i]);
    src = bl_[i].texture;
  }
  const ac = rn.autoClear;
  rn.autoClear = false;
  for (let i = bl_.length - 1; i > 0; i--) {
    up1.uniforms.t.value = bl_[i].texture;
    up1.uniforms.px.value.set(1 / bl_[i].width, 1 / bl_[i].height);
    pass(up1, bl_[i - 1]);
  }
  rn.autoClear = ac;

  const F = fiM.uniforms;
  F.tC = X_.tC;
  D.tC.value = rtF.texture;
  F.tB.value = bl_[0].texture;
  F.tR.value = rtR.texture;
  F.dv.value.set(o.dv[0], o.dv[2], -o.dv[1]);
  F.pV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  F.hT.value = o.hT ? 1 : 0;
  if (o.hT) {
    F.tA_.value.copy(o.hT[0]);
    F.tB_.value.copy(o.hT[1]);
  }
  const te = o.under ? 2.8 : evT;
  expo = o.snap ? te : mix(expo, te, 0.04);
  F.ex.value = expo;
  F.gr.value = (F.gr.value + 0.618) % 1;
  F.cine.value = o.cine ? 1 : 0;
  F.dof.value.set(...(o.dof || [0, 0, 0]));
  pass(fiM, null);
  if (!o.cine) {
    const a = rn.autoClear;
    rn.autoClear = false;
    rn.setRenderTarget(null);
    if (ovS.visible) {
      rn.setClearColor(0, 0);
      rn.setRenderTarget(rtO);
      rn.clear();
      rn.render(ovS, cam);
      rn.setClearColor(0x020303, 1);
      ovM.uniforms.tO.value = rtO.texture;
      pass(ovM, null);
    }
    cam.layers.set(1);
    rn.render(sc, cam);
    cam.layers.set(0);
    if (CAB) CAB.devant();
    rn.autoClear = a;
  }
  rn.shadowMap.autoUpdate = sh;
}

// ---------- matériaux ----------
const lam = (c, o = {}) => new T3.MeshLambertMaterial({ color: c, ...o }),
  bas = (c, o = {}) => new T3.MeshBasicMaterial({ color: c, ...o });
function tex(w, h, f, rx, ry) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T3.CanvasTexture(c);
  t.colorSpace = T3.SRGBColorSpace;
  t.wrapS = t.wrapT = T3.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
const rnd = (() => {
  let s = 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
})();
const balT = tex(512, 256, (g, w, h) => {
  g.fillStyle = '#6f6d6b';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const l = 62 + rnd() * 105,
      x = rnd() * w,
      y = rnd() * h,
      q = 2 + rnd() * 3;
    g.fillStyle = 'rgba(20,20,22,.55)';
    g.fillRect(x + 0.8, y + 0.8, q, q * 1.1);
    g.fillStyle = `rgb(${(l + 4) | 0},${(l + 1) | 0},${(l - 4) | 0})`;
    g.fillRect(x, y, q, q);
  }
  g.fillStyle = '#c9c4ba';
  for (const x of [0.295, 0.705])
    for (const y of [0.06, 0.31, 0.56, 0.81]) g.fillRect((x - 0.118) * w, y * h, 0.236 * w, 0.115 * h);
});
const winT = tex(64, 128, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    for (let y = 4; y < h - 6; y += 10)
      for (let x = 4; x < w - 5; x += 10) {
        g.fillStyle = rnd() < 0.5 ? '#5b6d78' : '#74868f';
        g.fillRect(x, y, 7, 6);
      }
  }),
  litT = tex(64, 128, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    for (let y = 4; y < h - 6; y += 10)
      for (let x = 4; x < w - 5; x += 10)
        if (rnd() < 0.42) {
          g.fillStyle = rnd() < 0.7 ? '#ffcf85' : '#dfe9ff';
          g.fillRect(x, y, 7, 6);
        }
  });
const hsh = n => {
  let s = (n * 7919 + 12345) % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
const GH = new Map();
function rowH(i) {
  let q = GH.get(i);
  if (q) return q;
  const s = i * DS,
    a = at(s),
    K = OO.length,
    fz = a.z - 0.9,
    v = isVia(s),
    open = !inTun(s) && !v;
  q = { h: new Float32Array(K), n: new Uint8Array(K) };
  for (let j = 0; j < K; j++) {
    const off = OO[j],
      ab = Math.abs(off);
    const h = TR[i * K + j];
    let hh = h;
    if (open) {
      const wb = NF.mw[i] & (off < 0 ? 1 : 2);
      if (wb && h < fz) {
        hh = ab < 1 ? fz : Math.min(h, fz);
        q.h[j] = hh;
        q.n[j] = ab < 8 ? 1 : 0;
        continue;
      }
      const d = ab - (s > LAV - 25 && s < 16110 ? HW(s) : 6.8);
      if (d <= 0) {
        hh = fz;
        q.n[j] = 1;
      } else if ((wz(s) || wb) && h > fz) hh = h;
      else {
        hh = clamp(h, fz - d / 1.8, fz + d / 1.8);
        q.n[j] = Math.abs(hh - h) > 0.4 ? 1 : 0;
      }
    } else if (v) hh = Math.min(h, a.z - 4);
    q.h[j] = hh;
  }
  if (GH.size > 900) GH.clear();
  GH.set(i, q);
  return q;
}
const gnd = (s, off) => {
  const f = clamp(s / DS, 0, N - 1.001),
    i = f | 0,
    u = f - i,
    a = rowH(i).h,
    b = rowH(i + 1).h,
    K = OO.length;
  let j = 0;
  while (j < K - 2 && OO[j + 1] < off) j++;
  const v = clamp((off - OO[j]) / (OO[j + 1] - OO[j]), 0, 1);
  return mix(mix(a[j], a[j + 1], v), mix(b[j], b[j + 1], v), u);
};
const gA = (X, Y, s) => {
  const p = at(s),
    t = (X - p.x) * p.hx + (Y - p.y) * p.hy,
    s2 = clamp(s + t, 0, L - 1),
    q = at(s2);
  return gnd(s2, (X - q.x) * q.hy - (Y - q.y) * q.hx);
};

// ---------- centre-ville : façades et volumes tirés du LiDAR ----------
// types : 5 bureaux à trame de béton, 6 condos à balcons, 7 pierre et brique anciennes, 8 mur-rideau, 9 sans fenêtre, 10 toit, 11 Place Bonaventure
// vf : x le long du mur (m), y hauteur (m), z type, w hauteur du sommet + graine
const VILLE = `
float sd=fract(vf.w),tp=floor(vf.w),y=vf.y,x=vf.x;vec2 px=max(fwidth(vf.xy),1e-4);float grn=ns(vf.xy*vec2(.5,.35)+sd*90.),fin=ns(vf.xy*2.7);
if(t==10){vec2 q=vf.xy/vec2(2.2,7.);vec2 g=abs(fract(q)-.5),fg=max(fwidth(q),1e-4);float jo=(1.-smoothstep(.0,.03+fg.x,.5-g.x))*.10*(1.-smoothstep(.2,.8,fg.x));diffuseColor.rgb*=(.80+.26*ns(vf.xy*.12+sd*50.)+.16*ns(vf.xy*.9))*(1.-jo);}
else if(t==11){float fx=fwidth(x),rb=smoothstep(.12,.3,abs(fract(x/1.6)-.5));diffuseColor.rgb*=mix(mix(.70,1.,rb),.86,smoothstep(.3,1.,fx))*(.9+.16*ns(vf.xy*vec2(.12,.05)+3.));float et=fract((y-6.)/9.);diffuseColor.rgb*=y>5.&&et<.09?.62:1.;}
else if(t==9){float l=abs(fract(y/.35)-.5);diffuseColor.rgb*=(.88+.14*grn)*mix(.92,mix(.74,1.,smoothstep(.1,.3,l)),1.-smoothstep(.15,.6,px.y/.35));}
else{
vec2 sz=t==5?vec2(3.,3.7):t==6?vec2(4.6,3.):t==7?vec2(2.7,3.9):vec2(1.5,3.9);
vec2 lo_=t==5?vec2(.16,.26):t==6?vec2(.08,.17):t==7?vec2(.27,.2):vec2(.045,.045),hi_=t==5?vec2(.84,.86):t==6?vec2(.92,.93):t==7?vec2(.73,.8):vec2(.955,.79);
float rz=step(y,4.6)*step(12.,tp);if(rz>.5){sz=vec2(t==7?3.6:5.2,4.6);lo_=vec2(.07,.13);hi_=vec2(.93,.74);}
float yy=rz>.5?y:(tp>12.?y-4.6:y);vec2 c=vec2(x,yy)/sz,f=fract(c),id=floor(c);vec2 fw=max(fwidth(vec2(x,y)/sz),1e-4);
vec2 e=smoothstep(lo_-fw,lo_+fw,f)*(1.-smoothstep(hi_-fw,hi_+fw,f));float lx=smoothstep(.3,1.,fw.x),ly=smoothstep(.3,1.,fw.y);
float wn=mix(e.x,hi_.x-lo_.x,lx)*mix(e.y,hi_.y-lo_.y,ly),hh=h(id+sd*17.);gh=hh;
float haut_=smoothstep(tp-1.5-px.y,tp-1.5+px.y,y);wn*=1.-haut_;if(y<0.)wn=0.;
vec3 mur=diffuseColor.rgb*(.90+.14*grn+.07*fin*(1.-smoothstep(.1,.5,px.x)));float net=1.-max(lx,ly);
if(t==5){mur*=mix(1.,mix(.80,1.06,smoothstep(.10,.13,abs(f.x-.5)*-1.+.5)),0.);mur*=1.-.14*net*(1.-smoothstep(.0,.06,abs(f.y-.18)));}
if(t==7){float jt=(1.-smoothstep(.0,.05,abs(fract(y/.45)-.5)*-1.+.5))*(1.-smoothstep(.1,.35,px.y/.45));mur*=1.-.10*jt;float li=smoothstep(.79,.80,f.y)*(1.-smoothstep(.87,.88,f.y))*step(.2,f.x)*step(f.x,.8);mur*=1.+.22*li*net;mur*=1.-.2*net*smoothstep(.15,.17,f.y)*(1.-smoothstep(.19,.2,f.y))*step(.24,f.x)*step(f.x,.76);}
float bal=0.;if(t==6&&rz<.5){float col=mod(id.x+floor(sd*7.),3.);bal=step(col,.5)*(1.-haut_)*step(0.,y);float gd=smoothstep(.10,.12,f.y)*(1.-smoothstep(.42,.44,f.y));float dl=1.-smoothstep(.09-fw.y,.09+fw.y,f.y);mur=mix(mur,mix(vec3(.60),mur,.25),bal*mix(dl,.09,ly));wn*=1.-.35*bal*mix(gd,.3,ly);mur*=1.-.35*bal*(1.-dl)*(1.-ly);}
if(t==8){float sp=smoothstep(.80,.82,f.y);mur*=mix(1.,.72,sp*(1.-ly));}
if(rz>.5){float en=smoothstep(.76,.78,f.y)*(1.-smoothstep(.93,.95,f.y));mur=mix(mur,mix(mur*.5,vec3(h(vec2(id.x,sd)),h(vec2(sd,id.x+3.)),h(vec2(id.x+7.,sd)))*.35,step(.62,hh)),en*(1.-lx)*.85);}
mur*=mix(1.,t==7?1.14:.90,haut_);mur*=.72+.28*smoothstep(0.,5.,y);
vec3 gl=t==8?mix(diffuseColor.rgb*.42,vec3(.02,.03,.04),.35):vec3(.022,.028,.036);gl*=.75+.5*hh;
if(t!=8&&rz<.5)gl=mix(gl,vec3(.20,.19,.17),step(.72,h(id.yx+sd*5.))*.55*net);
gw=wn*(t==8?.95:t==6?.8:.7);diffuseColor.rgb=mix(mur,gl,wn*.96);
float on=rz>.5?.75:mix(.27,step(t==6?.66:.74,h(id+sd*3.1)),max(net,.45));totalEmissiveRadiance+=mix(vec3(1.,.72,.38),vec3(.85,.92,1.),step(t==6?.95:.6,h(id.yx+sd)))*wn*night*on*(.10+.26*h(id.yx*1.7+sd));}
`;
// édifices reconnus : [x, y, type, couleur du mur]
const REPERES = [
  [80431, 694, 5, '#b9bdbd'],
  [80670, 263, 5, '#b7a99a'],
  [81006, 580, 8, '#3b3a38'],
  [80374, 500, 5, '#c6c0b4'],
  [80770, -65, 11, '#afa89b'],
  [80404, 76, 5, '#a08a78'],
];
// passage de la voie dans un mur, au centre-ville : [début, fin] sur le mur (0 à 1), bas et haut de l'ouverture
const trou = (a, c) => {
  const w = p => {
      let k = 0,
        e = 1e12;
      for (let i = 30; i < 84; i++) {
        const d = (R.x[i] - p[0]) ** 2 + (R.y[i] - p[1]) ** 2;
        if (d < e) ((e = d), (k = i));
      }
      const ex = p[0] - R.x[k],
        ey = p[1] - R.y[k];
      return [k * DS + ex * hx[k] + ey * hy[k], ex * hy[k] - ey * hx[k]];
    },
    [sa, oa] = w(a),
    [sc_, oc] = w(c);
  if (oa * oc > 0 || Math.abs(oc - oa) < 1) return;
  const t = oa / (oa - oc),
    s = mix(sa, sc_, t),
    r = 5.8 / Math.abs(oc - oa);
  if (s < TM || s > 2050) return;
  const z = at(s).z;
  return [Math.max(0, t - r), Math.min(1, t + r), z - 1.4, z + 7];
};
const villeG = (L_, org) => {
  const p = [],
    n = [],
    cl = [],
    fa = [],
    ix = [],
    lin = h => {
      const c = C(h);
      return [c.r, c.g, c.b];
    },
    PAL = {
      2: ['#8d5f4d', '#7a5548', '#a08b78', '#b9b0a1', '#8d877e', '#a5745c'],
      4: ['#c9c7c0', '#a9aaa8', '#8f9698', '#bdb4a5', '#9a6f5a'],
      5: ['#c4bfb4', '#a8a49b', '#8c8780', '#b5a48e', '#d0cdc6', '#85756a'],
      6: ['#55585b', '#d3d1cb', '#8a5a48', '#a89f92', '#6f7377', '#b9ada0', '#3f4347'],
      7: ['#a49d90', '#8e8779', '#8a5644', '#9c6a52', '#b3a994', '#7d6f62'],
      8: ['#7f98a3', '#5f7c88', '#93a5a8', '#4d6470', '#8c9aa0', '#6f8f94'],
      9: ['#77787a', '#8d8c88', '#5f6265'],
    },
    TT = (
      season === 2 ? ['#dfe6ec', '#d2dae1'] : ['#7d7c78', '#92908a', '#5a5a59', '#6d6963', '#a5a49f', '#64615d']
    ).map(lin),
    pt = (x, y, z, nx, ny, nz, c, u, v, t, w) => {
      p.push(x - org.x, z - org.z, -(y - org.y));
      n.push(nx, nz, -ny);
      cl.push(c[0], c[1], c[2]);
      fa.push(u, v, t, w);
    };
  for (const k in PAL) PAL[k] = PAL[k].map(lin);
  for (const [bx, by, g_, , N_] of L_) {
    const sd = ((bx * 7 + by * 13 + 9973) % 997) / 1010 + 0.005,
      g0 = g_ / 10;
    let H = 0,
      A0 = 0;
    const R_ = N_.map(([lo, hi, cs]) => {
      H = Math.max(H, hi / 10);
      return cs.map((c, k) => {
        const q = [];
        let a = 0;
        for (let i = 0; i < c.length; i += 2) q.push([c[i] / 10, c[i + 1] / 10]);
        for (let i = 0; i < q.length; i++) {
          const u = q[i],
            v = q[(i + 1) % q.length];
          a += u[0] * v[1] - v[0] * u[1];
        }
        if (a > 0 === k > 0) q.reverse(); // contour antihoraire, trous horaires
        if (!k && lo === 0) A0 += Math.abs(a / 2);
        return q;
      });
    });
    const vieux = (bx > 81250 && by > -460 && by < 360) || (bx > 81400 && by >= 360 && by < 900),
      grif = bx > 80520 && bx < 81480 && by < -440 && by > -1400;
    let ty = 2,
      cW = null;
    if (H > 75) ty = sd < 0.45 ? 8 : sd < 0.6 ? 6 : 5;
    else if (H > 26) ty = grif ? 6 : vieux ? 7 : sd < 0.4 ? 5 : sd < 0.7 ? 6 : sd < 0.85 ? 8 : 7;
    else if (A0 > 1500 && H < 14) ty = 4;
    else if (vieux) ty = 7;
    else if (H > 13) ty = grif ? (sd < 0.6 ? 6 : 7) : sd < 0.45 ? 7 : sd < 0.7 ? 5 : 2;
    for (const [x, y, t, c] of REPERES)
      if (Math.hypot(bx - x, by - y) < 62 && H > 40) {
        ty = t;
        cW = lin(c);
      }
    cW = cW || PAL[ty][((sd * 9973) | 0) % PAL[ty].length];
    const cR = TT[((sd * 3331) | 0) % TT.length];
    N_.forEach(([lo_, hi_], k) => {
      const lo = lo_ / 10,
        hi = hi_ / 10,
        q0 = R_[k],
        // dernier petit étage : local technique
        tech = lo > 9 && hi - lo < 7.5 && hi > H - 9 && q0[0].length < 14 && k > 0,
        t = tech ? 9 : ty,
        c = tech ? PAL[9][((sd * 77) | 0) % 3] : cW,
        w = Math.floor(hi) + 1 + sd,
        par = tech ? 0 : 0.7;
      for (const q of q0)
        for (let i = 0; i < q.length; i++) {
          const a = q[i],
            b = q[(i + 1) % q.length],
            dx = b[0] - a[0],
            dy = b[1] - a[1],
            l = Math.hypot(dx, dy);
          if (l < 0.25) continue;
          const ux = dx / l,
            uy = dy / l,
            u0 = (a[0] - bx) * ux + (a[1] - by) * uy + 500,
            z0 = lo > 0 ? lo : -3,
            pan = (t0, t1, b0, b1) => {
              if (t1 - t0 < 0.001 || b1 - b0 < 0.1) return;
              const K = p.length / 3;
              for (const [e, z] of [
                [t0, b0],
                [t1, b0],
                [t1, b1],
                [t0, b1],
              ])
                pt(a[0] + dx * e, a[1] + dy * e, g0 + z, uy, -ux, 0, c, u0 + l * e, z, t, w);
              ix.push(K, K + 1, K + 2, K, K + 2, K + 3);
            },
            z1 = hi + par,
            tr = trou(a, b);
          if (tr && tr[2] < g0 + z1 && tr[3] > g0 + z0) {
            const [p0, p1, o0, o1] = tr;
            pan(0, p0, z0, z1);
            pan(p1, 1, z0, z1);
            pan(p0, p1, z0, o0 - g0);
            pan(p0, p1, Math.max(z0, o1 - g0), z1);
          } else pan(0, 1, z0, z1);
        }
      const v2 = q0.map(q => q.map(e => new T3.Vector2(e[0], e[1]))),
        K = p.length / 3;
      let tr = [];
      try {
        tr = T3.ShapeUtils.triangulateShape(v2[0], v2.slice(1));
      } catch {
        tr = T3.ShapeUtils.triangulateShape(v2[0], []);
      }
      for (const q of q0)
        for (const e of q) pt(e[0], e[1], g0 + hi, 0, 0, 1, cR, e[0] - bx + 500, e[1] - by + 500, 10, w);
      for (const e of tr) ix.push(K + e[0], K + e[1], K + e[2]);
    });
  }
  const q = new T3.BufferGeometry();
  q.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
  q.setAttribute('normal', new T3.Float32BufferAttribute(n, 3));
  q.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
  q.setAttribute('fa', new T3.Float32BufferAttribute(fa, 4));
  q.setIndex(ix);
  return q;
};

// ---------- réseau routier (RRN) ----------
const un = (a, k) => {
    const o = new Float64Array(a.length);
    let c = 0;
    for (let i = 0; i < a.length; i++) {
      c += a[i];
      o[i] = c * k;
    }
    return o;
  },
  RW = [11.6, 15.4, 9, 8, 7, 6.2, 5.6, 19],
  rIdx = new Map();
const RD = J.r.map((q, id) => {
  const [k, ln, n, f] = q,
    x = un(q[4], 0.2),
    y = un(q[5], 0.2),
    ss = un(q[6], 1),
    m = x.length,
    ec = (() => {
      if (k === 0 || k === 2)
        for (let i = 0; i < m; i++)
          if (ss[i] > LS - 180 && ss[i] < LE + 265) {
            const p = at(ss[i]),
              of = (x[i] - p.x) * p.hy - (y[i] - p.y) * p.hx,
              ab = Math.abs(of);
            if (ab > 12 && ab < 36) {
              const e = ecr(ss[i]) * Math.sign(of);
              x[i] += p.hy * e;
              y[i] -= p.hx * e;
            }
          }
    })(),
    tw = f & 1,
    ty = f & 2 ? 6 : k === 2 ? 5 : k <= 1 && !tw ? (ln <= 2 ? 0 : ln === 3 ? 1 : 7) : tw ? (k <= 4 ? 2 : 4) : 3,
    d = new Float64Array(m);
  for (let i = 1; i < m; i++) d[i] = d[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
  const o = {
    id,
    k,
    ln,
    name: J.names[n],
    tw,
    ty,
    x,
    y,
    s: ss,
    d,
    h: un(q[7], 0.01), // profil en long calculé par ride/profil.py
    br: q[8] || null,
    off: null,
    g: null,
  };
  let c0 = -1,
    st = 0;
  for (let i = 0; i < m - 1; i++) {
    const c = clamp(Math.floor((ss[i] + ss[i + 1]) / 2 / CL), 0, Math.floor((L - 1) / CL));
    if (c !== c0) {
      if (c0 >= 0) (rIdx.get(c0) || rIdx.set(c0, []).get(c0)).push([o, st, i]);
      c0 = c;
      st = i;
    }
  }
  if (c0 >= 0) (rIdx.get(c0) || rIdx.set(c0, []).get(c0)).push([o, st, m - 1]);
  return o;
});
function rH(o, a, b) {
  const m = o.x.length;
  if (!o.off) {
    o.off = new Float32Array(m).fill(NaN);
    o.g = new Float32Array(m);
  }
  for (let i = a; i <= b; i++)
    if (isNaN(o.off[i])) {
      const p = at(o.s[i]),
        of = (o.x[i] - p.x) * p.hy - (o.y[i] - p.y) * p.hx,
        g = gnd(o.s[i], of);
      o.off[i] = of;
      o.g[i] = g;
      if (Math.abs(of) > 300) o.h[i] = Math.max(o.h[i], g + 0.3); // au loin, le relief dessiné est trop grossier pour être creusé
    }
}
const roadT = (() => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d');
  for (let t = 0; t < 8; t++) {
    const X = t * 128,
      W = RW[t],
      px = m => X + 4 + (m / W) * 120,
      ln = (m, w, cl, da) => {
        g.fillStyle = cl;
        if (da) for (const y of [0, 256]) g.fillRect(px(m) - w / 2, y, w, 90);
        else g.fillRect(px(m) - w / 2, 0, w, 512);
      };
    g.fillStyle = t === 6 ? '#a08c6c' : t === 4 ? '#6b6c6a' : '#56585a';
    g.fillRect(X, 0, 128, 512);
    for (let i = 0; i < 1400; i++) {
      const l = rnd() < 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${l},${l},${l},.05)`;
      g.fillRect(X + rnd() * 128, rnd() * 512, 3, 6);
    }
    const Y = '#f2b632',
      B = '#f4f3ee';
    if (t === 0 || t === 1 || t === 7) {
      const n = t === 0 ? 2 : t === 1 ? 3 : 4;
      ln(1.2, 2.4, Y);
      for (let i = 1; i < n; i++) ln(1.2 + i * 3.7, 2.2, B, 1);
      ln(1.2 + n * 3.7, 2.4, B);
    }
    if (t === 2) {
      ln(W / 2, 2.4, Y, 1);
      ln(0.9, 2, B);
      ln(W - 0.9, 2, B);
    }
    if (t === 3) {
      ln(W / 2, 2, B, 1);
      ln(0.4, 2, Y);
    }
    if (t === 5) {
      ln(0.7, 2.4, Y);
      ln(W - 0.9, 2.4, B);
    }
  }
  const q = new T3.CanvasTexture(c);
  q.colorSpace = T3.SRGBColorSpace;
  q.wrapT = T3.RepeatWrapping;
  q.anisotropy = 8;
  return q;
})();
// arbres : silhouettes feuillues détaillées (512 px), 3 plans croisés + 1 plan horizontal
function spr(kind) {
  const S = 512,
    c = document.createElement('canvas');
  c.width = S * 2;
  c.height = S;
  const g = c.getContext('2d');
  const R1 = rnd;
  const leaf = (x, y, r, l) => {
    g.fillStyle = `rgb(${l},${l},${l})`;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.62, R1() * 3.14, 0, 7);
    g.fill();
  };
  const br = (x, y, a, l, w, n) => {
    const X = x + Math.cos(a) * l,
      Y = y + Math.sin(a) * l;
    g.strokeStyle = kind === 'bare' ? '#a79d94' : '#4a4038';
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
    if (n > 0)
      for (let i = 0; i < (n > 3 ? 3 : kind === 'bare' ? 4 : 2); i++)
        br(
          x + (X - x) * (0.55 + 0.45 * R1()),
          y + (Y - y) * (0.55 + 0.45 * R1()),
          a + (R1() - 0.5) * 1.5,
          l * (0.6 + 0.25 * R1()),
          Math.max(w * 0.6, 1.1),
          n - 1,
        );
  };
  g.lineCap = 'round';
  if (kind === 'con') {
    g.fillStyle = '#4a4038';
    g.fillRect(S / 2 - 7, S * 0.86, 14, S * 0.14);
    for (let i = 0; i < 5200; i++) {
      const t = Math.pow(R1(), 0.72),
        y = S * (0.03 + 0.88 * t),
        lay = 0.78 + 0.22 * Math.sin(t * 46),
        w = S * 0.235 * t * lay + 3,
        x = S / 2 + (R1() + R1() - 1) * w,
        sh = (x - S / 2) / w;
      const l = 70 + 90 * R1() * (1 - 0.35 * t) + 45 * -sh;
      g.strokeStyle = `rgb(${l},${l},${l})`;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.sign(x - S / 2) * (6 + 9 * R1()), y + 5 + 7 * R1());
      g.stroke();
    }
    for (let i = 0; i < 2600; i++) {
      const a = R1() * 6.28,
        q = Math.sqrt(R1()),
        x = S * 1.5 + Math.cos(a) * q * S * 0.22,
        y = S / 2 + Math.sin(a) * q * S * 0.22;
      leaf(x, y, 4 + 4 * R1(), 150 - 85 * q + 50 * R1());
    }
  } else {
    br(S / 2, S, -1.57, S * 0.3, 17, kind === 'bare' ? 5 : 3);
    if (kind === 'dec') {
      const B = [];
      for (let i = 0; i < 26; i++) {
        const a = R1() * 6.28,
          q = Math.sqrt(R1());
        B.push([S / 2 + Math.cos(a) * q * S * 0.25, S * 0.4 + Math.sin(a) * q * S * 0.28, S * (0.07 + 0.07 * R1())]);
      }
      B.sort((a, b) => b[1] - a[1]);
      for (const [x, y, r] of B)
        for (let i = 0; i < 230; i++) {
          const a = R1() * 6.28,
            q = Math.pow(R1(), 0.55) * r * 1.15,
            X = x + Math.cos(a) * q,
            Y = y + Math.sin(a) * q;
          const l = clamp(
            118 + (-(Y - y) / r) * 46 + (-(X - x) / r) * 20 + (S * 0.4 - y) * 0.22 + (R1() - 0.5) * 62,
            34,
            250,
          );
          leaf(X, Y, 3 + 4.2 * R1(), l | 0);
        }
      for (let i = 0; i < 4200; i++) {
        const a = R1() * 6.28,
          q = Math.sqrt(R1()),
          n = 0.86 + 0.14 * Math.sin(a * 5 + 1),
          X = S * 1.5 + Math.cos(a) * q * S * 0.27 * n,
          Y = S / 2 + Math.sin(a) * q * S * 0.27 * n;
        leaf(X, Y, 4 + 4.5 * R1(), clamp(205 - 110 * q + (R1() - 0.5) * 70, 30, 250) | 0);
      }
    } else
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.28;
        g.save();
        br(S * 1.5, S / 2, a, S * 0.11, 5, 3);
        g.restore();
      }
  }
  const t = new T3.CanvasTexture(c);
  t.colorSpace = T3.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function maisT(F, ep) {
  const t = tex(512, 256, (g, w, h) => {
    for (let i = 0; i < 230; i++) {
      const x = rnd() * w,
        t0 = h * (0.03 + 0.2 * rnd()),
        k = i / 230;
      g.strokeStyle = g.fillStyle = F[(rnd() * 4) | 0];
      g.globalAlpha = 1;
      g.filter = `brightness(${(0.45 + 0.6 * k).toFixed(2)})`;
      for (const X of [x - w, x, x + w]) {
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(X, h);
        g.lineTo(X, t0);
        g.stroke();
        for (let l = 0; l < 8; l++) {
          const y = t0 + 14 + ((h - t0 - 14) * l) / 8,
            d = ((l + i) % 2 ? 1 : -1) * (16 + ((i * 7 + l * 5) % 15));
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(X, y + 10);
          g.quadraticCurveTo(X + d * 0.6, y - 16, X + d, y + 9);
          g.stroke();
        }
      }
      g.strokeStyle = ep;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, t0);
      g.lineTo(x + 2, t0 - 9);
      g.stroke();
    }
  });
  return t;
}
const herbT = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    for (let i = 0; i < 420; i++) {
      const x = 8 + rnd() * 240,
        l = (26 + rnd() * 96) * Math.pow(1 - Math.abs(x - 128) / 132, 0.7),
        b = (rnd() - 0.5) * 34,
        v = (90 + rnd() * 140) | 0;
      g.strokeStyle = `rgb(${v},${v},${(v * 0.8) | 0})`;
      g.lineWidth = 1.6 + rnd() * 1.6;
      g.beginPath();
      g.moveTo(x, 128);
      g.quadraticCurveTo(x + b * 0.3, 128 - l * 0.6, x + b, 128 - l);
      g.stroke();
    }
    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    return t;
  })(),
  fenT = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    g.strokeStyle = '#9aa0a0';
    g.lineWidth = 2.4;
    for (let i = 0; i <= 16; i++) {
      g.beginPath();
      g.moveTo(i * 16, 0);
      g.lineTo(i * 16, 128);
      g.stroke();
    }
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.moveTo(0, 3 + i * 15);
      g.lineTo(256, 3 + i * 15);
      g.stroke();
    }
    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    t.wrapS = t.wrapT = T3.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  })();
const TS = { dec: spr('dec'), con: spr('con'), bare: spr('bare') };
const m = {
  bal: lam(0xffffff, { map: balT, side: T3.DoubleSide }),
  rail: new T3.MeshStandardMaterial({
    color: 0xb9b4ac,
    metalness: 0.7,
    roughness: 0.5,
    envMapIntensity: 0.7,
    side: T3.DoubleSide,
  }),
  con: lam(0xc9c5bb),
  conD: lam(0x9b978e),
  mast: lam(0x7d878a),
  wire: new T3.LineBasicMaterial({ color: 0x2c3336 }),
  tree: lam(0xffffff, { map: TS.dec, alphaTest: 0.42, side: T3.DoubleSide }),
  con2: lam(0xffffff, { map: TS.con, alphaTest: 0.42, side: T3.DoubleSide }),
  herb: lam(0xffffff, { map: herbT, alphaTest: 0.35, side: T3.DoubleSide }),
  chem: lam(0x857a66, { side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
  maisE: lam(0xffffff, {
    map: maisT(['#3f6b2a', '#4f7d33', '#2f5522', '#6a8f3d'], '#c9b26a'),
    alphaTest: 0.4,
    side: T3.DoubleSide,
  }),
  maisA: lam(0xffffff, {
    map: maisT(['#94804f', '#85703f', '#a39060', '#6f5b36'], '#654c2f'),
    alphaTest: 0.4,
    side: T3.DoubleSide,
  }),
  balle: lam(0xc2a765),
  noir: bas(0x141515),
  betail: lam(0xffffff),
  fen: lam(0xffffff, { map: fenT, transparent: true, alphaTest: 0.12, side: T3.DoubleSide }),
  post: lam(0x7b6a58),
  bld: lam(0xffffff, { vertexColors: true, side: T3.DoubleSide }),
  road: lam(0xffffff, {
    map: roadT,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -12,
    side: T3.DoubleSide,
  }),
  bank: lam(0xffffff, { vertexColors: true, side: T3.DoubleSide }),
  lampM: lam(0x8d9699),
  glow: bas(new T3.Color(2.6, 1.7, 0.8)),
  oldL: bas(0xe4322b, { side: T3.DoubleSide, fog: false, transparent: true, opacity: 0.8 }),
  tun: lam(0x6d7274, { side: T3.BackSide, emissive: 0x2a2c2c }),
  lamp: bas(0xffe9bd, { fog: false }),
  car: new T3.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.78,
    metalness: 0,
    envMapIntensity: 0.35,
  }),
  plat: lam(0xd6d1c5),
  glass: lam(0x244650),
  gla: new T3.MeshStandardMaterial({
    color: 0x7fa6ad,
    transparent: true,
    opacity: 0.5,
    roughness: 0.12,
    metalness: 0.3,
    side: T3.DoubleSide,
  }),
  grav: lam(0x8d877b, { side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
  via: lam(0xbdb8ac, { side: T3.DoubleSide }),
  acou: lam(0xa9ab9f, { side: T3.DoubleSide }),
  trf: lam(0x5f6d68),
  isol: lam(0xe8e4da),
  raye: lam(0xc7332a),
  slp: lam(0x8a867c, { side: T3.DoubleSide }),
  etcs: lam(0xffffff, { map: null }),
  jau: lam(0xe8b92e, { side: T3.DoubleSide }),
  wall: lam(0xb5b1a7, { side: T3.DoubleSide }),
  red: lam(0xc4602a),
};
for (const k of ['tree', 'con2', 'herb'])
  m[k].onBeforeCompile = q => {
    q.fragmentShader = q.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;',
    );
  };
// maïs : uv.x négatif = dessus du champ (sens des rangs en degrés), sinon lisière avec la texture de tiges
for (const [k, a, b] of [
  ['maisE', '.045,.085,.022', '.12,.17,.05'],
  ['maisA', '.105,.08,.045', '.225,.172,.10'],
]) {
  m[k].customProgramCacheKey = () => k; // sinon three.js réutilise le programme de l'autre saison
  m[k].onBeforeCompile = q => {
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vl;varying float vr;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvl=position;vr=uv.x;');
    q.fragmentShader =
      'precision highp float;\n' +
      q.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vl;varying float vr;' + NS)
        .replace(
          '#include <map_fragment>',
          `if(vr<-.5){float an=(-vr-1.)/180.*3.14159265;vec2 w=vec2(vl.x,-vl.z),r=vec2(cos(an),sin(an));float p=dot(w,vec2(-r.y,r.x))/.76,l=dot(w,r),fw=fwidth(p);vec2 n=vec2(p,l)+900.;float t=ns(vec2(n.x*2.,n.y*3.)),g=ns(w*.06+50.),f=smoothstep(.2,.7,fw);float ro=mix(smoothstep(-.35,.75,cos(p*6.2831853)+(t-.5)*1.5),.62,f);diffuseColor.rgb=mix(vec3(${a})*.45,mix(vec3(${a}),vec3(${b}),mix(t,.5,f)),ro)*(.72+.34*g+.24*ns(vec2(p*.11,l*.012)+30.));}
else{\n#include <map_fragment>\n}`,
        )
        .replace(
          '#include <normal_fragment_begin>',
          'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;',
        )
        .replace('#include <alphatest_fragment>', 'if(vr>-.5&&diffuseColor.a<.4)discard;');
  };
}
// talus gazonnés et chemins de terre : grain et ornières calculés, sans image à charger
const sol_ = (mt, at_, corps) => {
  mt.customProgramCacheKey = () => corps;
  mt.onBeforeCompile = q => {
    q.uniforms.win = U.win;
    q.vertexShader = q.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vl;' + (at_ ? 'attribute float aU;varying float vu;' : ''),
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvl=position;' + (at_ ? 'vu=aU;' : ''));
    q.fragmentShader =
      'precision highp float;\n' +
      q.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform float win;varying vec3 vl;' + (at_ ? 'varying float vu;' : '') + NS,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
vec2 w=vl.xz+400.;float D=length(vViewPosition),pr=smoothstep(160.,10.,D),a=ns(w*.09),b=ns(w*.8),c=ns(w*5.);vec3 k=diffuseColor.rgb;
${corps}
diffuseColor.rgb=k;`,
        );
  };
};
sol_(
  m.bank,
  0,
  `float he=1.-smoothstep(.20,.26,k.g);if(he>0.){vec3 v=mix(k*vec3(.80,1.02,.82),k*vec3(1.30,1.12,1.05),smoothstep(.3,.75,a*.6+b*.4));k=mix(k,v*(.78+.44*b+pr*(c-.5)*.6),he);}else k*=.90+.12*a+.08*b;`,
);
sol_(
  m.chem,
  1,
  `float r=min(abs(vu-.24),abs(vu-.76)),bo=min(vu,1.-vu);float og=1.-smoothstep(.09,.17,r+(b-.5)*.05);float he=max(1.-smoothstep(.02,.09,bo+(b-.5)*.06),(1.-og)*smoothstep(.35,.7,b*.7+a*.3)*smoothstep(260.,60.,D));k*=mix(.80,1.06,og)*(.88+.2*a+pr*(c-.5)*.35);k=mix(k,vec3(.105,.115,.05)*(.75+.5*c),he*.8);if(win>.5)k=mix(vec3(.72,.77,.84)*(.92+.12*b),k*.6+.22,og*.45*smoothstep(.2,.7,b));`,
);
m.bld.onBeforeCompile = q => {
  q.uniforms.tE = U.tE;
  q.uniforms.night = U.night;
  q.uniforms.sky = U.sky;
  q.vertexShader = q.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 fa;varying vec4 vf;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvf=fa;');
  q.fragmentShader =
    'precision highp float;\n' +
    q.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float night;uniform vec3 sky;uniform samplerCube tE;varying vec4 vf;float gw=0.,gh=0.;\n' +
          NS,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
int t=int(vf.z+.5);if(t>4){${VILLE}}else if(t>0){vec2 sz=t==1?vec2(3.6,2.8):t==2?vec2(3.1,3.):t==3?vec2(1.7,3.6):vec2(6.5,5.5);vec2 c=vf.xy/sz,f=fract(c),id=floor(c);vec2 fw=max(fwidth(c),1e-4);vec2 lo_=t==1?vec2(.32,.34):t==2?vec2(.2,.28):t==3?vec2(.05,.2):vec2(.1,.62),hi_=t==1?vec2(.68,.78):t==2?vec2(.8,.82):t==3?vec2(.95,.97):vec2(.9,.84);
vec2 e=smoothstep(lo_-fw,lo_+fw,f)*(1.-smoothstep(hi_-fw,hi_+fw,f));float wn=e.x*e.y;vec2 ar=hi_-lo_;wn=mix(wn,ar.x*ar.y,smoothstep(.35,1.1,max(fw.x,fw.y)));float hh=h(id+vf.w*17.);gh=hh;if(t==1&&hh<.35)wn=0.;if(t==4&&hh<.45)wn=0.;if(vf.y<0.)wn=0.;
diffuseColor.rgb*=.93+.12*ns(vf.xy*vec2(.5,.35)+vf.w*9.);if(t==2)diffuseColor.rgb*=mix(1.,.93,step(f.y,.1));
vec3 glz=vec3(.045,.06,.075);gw=wn*(t==3?.95:t==4?.5:.75);diffuseColor.rgb=mix(diffuseColor.rgb,glz*.5,wn*.94);totalEmissiveRadiance+=mix(vec3(1.,.72,.38),vec3(.85,.92,1.),step(.8,h(id.yx+vf.w)))*wn*night*step(.60,h(id+vf.w*3.1))*(.10+.26*h(id.yx*1.7+vf.w));}
else{float q=ns(vf.xy*.35)*.5+ns(vf.xy*1.7)*.5;diffuseColor.rgb*=.82+.34*q;}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if(gw>.01){vec3 V_=normalize(vViewPosition),N_=normalize(normal+vec3(gh-.5,fract(gh*7.)-.5,0.)*.035);vec3 R_=inverseTransformDirection(reflect(-V_,N_),viewMatrix);float F_=.10+.90*pow(1.-max(dot(N_,V_),0.),4.);outgoingLight+=textureCube(tE,vec3(R_.x,abs(R_.y)*.9+.02,R_.z)).rgb*F_*gw;}
#include <opaque_fragment>`,
      );
};
function merge(gs) {
  let n = 0,
    ni = 0;
  for (const g of gs) {
    n += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  }
  const p = new Float32Array(n * 3),
    q = new Float32Array(n * 3),
    uv = new Float32Array(n * 2),
    ix = new Uint16Array(ni);
  let a = 0,
    b = 0;
  for (const g of gs) {
    p.set(g.attributes.position.array, a * 3);
    q.set(g.attributes.normal.array, a * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, a * 2);
    const k = g.attributes.position.count;
    if (g.index) for (let i = 0; i < g.index.count; i++) ix[b++] = g.index.array[i] + a;
    else for (let i = 0; i < k; i++) ix[b++] = i + a;
    a += k;
  }
  const o = new T3.BufferGeometry();
  o.setAttribute('position', new T3.BufferAttribute(p, 3));
  o.setAttribute('normal', new T3.BufferAttribute(q, 3));
  o.setAttribute('uv', new T3.BufferAttribute(uv, 2));
  o.setIndex(new T3.BufferAttribute(ix, 1));
  return o;
}
const box = (w, h, d, x = 0, y = 0, z = 0) => new T3.BoxGeometry(w, h, d).translate(x, y, z);
const tint = (g, f) => {
  const p = g.attributes.position,
    c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = f(p.getX(i), p.getY(i), p.getZ(i));
    c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k;
  }
  g.setAttribute('color', new T3.BufferAttribute(c, 3));
  return g;
};
const mkTr = cap => {
    const P = [],
      Nn = [],
      Uv = [],
      I = [];
    const q = (v, uv) => {
      const k = P.length / 3;
      for (let i = 0; i < 4; i++) {
        P.push(...v[i]);
        const n = V(v[i][0] * 1.1, 0.75 + v[i][1] * 0.3, v[i][2] * 1.1).normalize();
        Nn.push(n.x, n.y, n.z);
        Uv.push(...uv[i]);
      }
      I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI,
        x = Math.cos(a) * 0.5,
        z = Math.sin(a) * 0.5;
      q(
        [
          [-x, 0, -z],
          [x, 0, z],
          [x, 1, z],
          [-x, 1, -z],
        ],
        [
          [0, 0],
          [0.5, 0],
          [0.5, 1],
          [0, 1],
        ],
      );
    }
    if (cap)
      q(
        [
          [-0.5, 0.56, 0.5],
          [0.5, 0.56, 0.5],
          [0.5, 0.56, -0.5],
          [-0.5, 0.56, -0.5],
        ],
        [
          [0.5, 0],
          [1, 0],
          [1, 1],
          [0.5, 1],
        ],
      );
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T3.Float32BufferAttribute(Nn, 3));
    g.setAttribute('uv', new T3.Float32BufferAttribute(Uv, 2));
    g.setIndex(I);
    return g;
  },
  gTr = mkTr(1),
  gTc = mkTr(0),
  gBox = box(1, 1, 1, 0, 0.5, 0),
  gRoof = (() => {
    const g = new T3.CylinderGeometry(0.72, 0.72, 1.06, 3, 1).rotateX(Math.PI / 2).rotateZ((Math.PI / 2) * 0);
    g.scale(0.86, 0.5, 1);
    g.translate(0, 0.18, 0);
    return g;
  })(),
  gMast = merge([box(0.26, 8, 0.26, 0, 3.4, 0), box(3.6, 0.1, 0.1, -1.8, 6.9, 0), box(3.4, 0.07, 0.07, -1.7, 5.7, 0)]),
  gSh = (() => {
    const g = new T3.CylinderGeometry(1, 1, 1, 20, 1);
    g.scale(1.75, 1, 1.05);
    g.translate(0, 0.5, 0);
    return g;
  })(),
  gBal = new T3.CylinderGeometry(0.75, 0.75, 1.25, 14).rotateZ(Math.PI / 2),
  gCap = (() => {
    const h = new T3.Shape();
    h.moveTo(-1.75, 0);
    h.lineTo(1.75, 0);
    h.quadraticCurveTo(2.1, 0.9, 3.1, 1.1);
    h.lineTo(3.1, 1.38);
    h.lineTo(-3.1, 1.38);
    h.lineTo(-3.1, 1.1);
    h.quadraticCurveTo(-2.1, 0.9, -1.75, 0);
    const g = new T3.ExtrudeGeometry(h, { depth: 2.1, bevelEnabled: false, curveSegments: 8 });
    g.translate(0, 0, -1.05);
    return g;
  })();
const gEt = new T3.PlaneGeometry(0.8, 0.8),
  gPk = new T3.PlaneGeometry(0.75, 0.5);
m.etcs.side = m.etcs.side;
{
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const q = c.getContext('2d');
  q.fillStyle = '#1c4fa0';
  q.fillRect(0, 0, 64, 64);
  q.strokeStyle = '#fff';
  q.lineWidth = 3;
  q.strokeRect(2, 2, 60, 60);
  q.fillStyle = '#ffd83a';
  q.beginPath();
  q.moveTo(12, 14);
  q.lineTo(52, 32);
  q.lineTo(12, 50);
  q.fill();
  const t = new T3.CanvasTexture(c);
  t.colorSpace = T3.SRGBColorSpace;
  m.etcs.map = t;
  m.etcs.side = T3.DoubleSide;
}
const PKM = new Map(),
  pkM = k => {
    if (PKM.has(k)) return PKM.get(k);
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 64;
    const q = c.getContext('2d');
    q.fillStyle = '#f4f3ee';
    q.fillRect(0, 0, 96, 64);
    q.fillStyle = '#15262b';
    q.font = '700 44px Overpass,sans-serif';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.fillText(k, 48, 35);
    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    const M = lam(0xffffff, { map: t, side: T3.DoubleSide });
    PKM.set(k, M);
    return M;
  };

// ---------- tronçons ----------

// dv : la voie suit le dévers, chaque voie tournant autour de son rail bas ; le pied du ballast ne bouge pas
function sweep(prof, s0, s1, st, org, o0, uvs, dv) {
  const n = Math.max(1, Math.ceil((s1 - s0) / st)),
    k = prof.length,
    p = new Float32Array((n + 1) * k * 3),
    uv = new Float32Array((n + 1) * k * 2),
    ix = [];
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n,
      a = at(s);
    const ob = typeof o0 === 'function' ? o0(s) : o0,
      r = dv ? devers(s) : 0;
    for (let j = 0; j < k; j++) {
      const o = ob + prof[j][0],
        q = i * k + j;
      p[q * 3] = a.x + a.hy * o - org.x;
      p[q * 3 + 1] = a.z + prof[j][1] + (r && prof[j][1] > -0.5 ? r * prof[j][0] + Math.abs(r) * 0.75 : 0) - org.z;
      p[q * 3 + 2] = -(a.y - a.hx * o - org.y);
      uv[q * 2] = uvs ? uvs[j] : 0;
      uv[q * 2 + 1] = (s - s0) / 2.4;
      if (i < n && j < k - 1) {
        const b = q + k;
        ix.push(q, b, q + 1, q + 1, b, b + 1);
      }
    }
  }
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.BufferAttribute(p, 3));
  g.setAttribute('uv', new T3.BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
function build(ci) {
  const s0 = ci * CL,
    s1 = Math.min(s0 + CL, L),
    g = new T3.Group(),
    o = at((s0 + s1) / 2),
    org = { x: o.x, y: o.y, z: o.z },
    rd = hsh(ci + 1),
    R2 = Math.round((s1 - s0) / DS),
    K = OO.length;
  g.userData.o = org;
  const add = (geo, mat) => {
    const q = new T3.Mesh(geo, mat);
    q.receiveShadow = mat !== m.tun;
    q.castShadow = mat === m.con || mat === m.red;
    g.add(q);
    return q;
  };
  // terrain
  const p = new Float32Array((R2 + 1) * K * 3),
    w = new Float32Array((R2 + 1) * K * 2),
    nr = new Float32Array((R2 + 1) * K),
    base = new Float32Array((R2 + 1) * K),
    ix = [];
  for (let i = 0; i <= R2; i++) {
    const s = s0 + i * DS,
      a = at(s),
      rh = rowH(Math.min(ci * (CL / DS) + i, N - 1));
    for (let j = 0; j < K; j++) {
      const off = OO[j],
        x = a.x + a.hy * off,
        y = a.y - a.hx * off,
        q = i * K + j;
      let hh = rh.h[j];
      nr[q] = rh.n[j];
      base[q] = hh;
      if (Math.abs(off) >= 1000 && cls(x, y) === 1) hh += 10;
      p[q * 3] = x - org.x;
      p[q * 3 + 1] = hh - org.z;
      p[q * 3 + 2] = -(y - org.y);
      w[q * 2] = x;
      w[q * 2 + 1] = y;
      if (
        i < R2 &&
        j < K - 1 &&
        !repli(s + (typeof DS === 'number' ? 12 : 0), (OO[j] + OO[j + 1]) / 2) &&
        !(s > LAV - 46 && s < LAV - 21 && Math.abs(OO[j] + OO[j + 1]) < 18)
      ) {
        const b = q + K;
        ix.push(q, q + 1, b, q + 1, b + 1, b);
      }
    }
  }
  const tg = new T3.BufferGeometry();
  tg.setAttribute('position', new T3.BufferAttribute(p, 3));
  tg.setAttribute('wp', new T3.BufferAttribute(w, 2));
  tg.setAttribute('near', new T3.BufferAttribute(nr, 1));
  tg.setIndex(ix);
  tg.computeVertexNormals();
  const tn = tg.attributes.normal;
  for (let i = 0; i < tn.count; i++) if (tn.getY(i) < 0) tn.setXYZ(i, -tn.getX(i), -tn.getY(i), -tn.getZ(i));
  // photo aérienne et cultures : mêmes nœuds que KN dans ride/champs.py
  const hB = HD.get(hk(ci)),
    kB = KD.get((ci / 40) | 0);
  let tM_ = terrM;
  if (hB && hB.width && kB && kB.d) {
    const KN = [0, 230, 400, 550, 750],
      KP = [0, 230, 358, 440, 512],
      uh = new Float32Array((R2 + 1) * K * 3);
    for (let i = 0; i <= R2; i++)
      for (let j = 0; j < K; j++) {
        const o = Math.min(Math.abs(OO[j]), 750),
          q = (i * K + j) * 3;
        let k = 0;
        while (k < 3 && KN[k + 1] < o) k++;
        uh[q] = 0.5 + (Math.sign(OO[j]) * mix(KP[k], KP[k + 1], (o - KN[k]) / (KN[k + 1] - KN[k]))) / 1024;
        uh[q + 1] = (0.5 + (511 * i) / R2) / 512;
        uh[q + 2] = OO[j];
      }
    tg.setAttribute('uh', new T3.BufferAttribute(uh, 3));
    const t = new T3.Texture(hB),
      n = Math.round((s1 - s0) / 4),
      a0 = Math.round((s0 % 20000) / 4) * 600,
      kd = new Uint8Array(200 * n * 4);
    for (let i = 0; i < 200 * n; i++) for (let c = 0; c < 3; c++) kd[i * 4 + c] = kB.d[a0 + i * 3 + c];
    t.flipY = false;
    t.anisotropy = 8;
    t.needsUpdate = true;
    const tk_ = new T3.DataTexture(kd, 200, n, T3.RGBAFormat, T3.UnsignedByteType);
    tk_.needsUpdate = true;
    tM_ = mkTerr({ tH: { value: t }, tK: { value: tk_ } });
    const cle = hk(ci);
    g.userData.ch = () => {
      t.dispose();
      tk_.dispose();
      tM_.dispose();
      hB.close();
      HD.delete(cle);
    };
  }
  const tm = add(tg, tM_);
  tm.frustumCulled = false;
  tm.receiveShadow = true;
  const hat = (s, off) => {
    const a = clamp((s - s0) / DS, 0, R2 - 0.001),
      i = a | 0,
      u = a - i;
    let j = 0;
    while (j < K - 2 && OO[j + 1] < off) j++;
    const v = (off - OO[j]) / (OO[j + 1] - OO[j]);
    return mix(
      mix(base[i * K + j], base[i * K + j + 1], v),
      mix(base[(i + 1) * K + j], base[(i + 1) * K + j + 1], v),
      u,
    );
  };
  // voie
  const tI = s0 < LAV - 20 && s1 > TM,
    tA = Math.max(s0, TM),
    tB = Math.min(s1, LAV - 20);
  const rails = [];
  for (const oo of [-2.25, 2.25]) {
    add(
      sweep(
        [
          [-2.7, -0.55],
          [-1.75, -0.2],
          [1.75, -0.2],
          [2.7, -0.55],
        ],
        s0,
        s1,
        12.5,
        org,
        oo,
        [0, 0.12, 0.88, 1],
        true,
      ),
      m.bal,
    );
    for (const r of [-0.75, 0.75])
      rails.push(
        sweep(
          [
            [r - 0.045, -0.2],
            [r - 0.045, 0],
            [r + 0.045, 0],
            [r + 0.045, -0.2],
          ],
          s0,
          s1,
          12.5,
          org,
          oo,
          null,
          true,
        ),
      );
  }
  add(merge(rails), m.rail);
  // viaducs
  const pier = [];
  let a0 = -1;
  for (let i = 0; i <= R2; i++) {
    const v = i < R2 && isVia(s0 + i * DS);
    if (v && a0 < 0) a0 = i;
    if (!v && a0 >= 0) {
      const A = s0 + a0 * DS,
        B = s0 + i * DS;
      add(
        sweep(
          A < 1000
            ? [
                [-6.6, 0.75],
                [-6.6, -1.5],
                [6.6, -1.5],
                [6.6, 0.75],
                [6.3, 0.75],
                [6.3, -0.6],
                [-6.3, -0.6],
                [-6.3, 0.75],
                [-6.6, 0.75],
              ]
            : [
                [-6.7, 0.75],
                [-6.7, -0.75],
                [-6.2, -1.05],
                [-3.3, -1.35],
                [-2.5, -3.4],
                [2.5, -3.4],
                [3.3, -1.35],
                [6.2, -1.05],
                [6.7, -0.75],
                [6.7, 0.75],
                [6.4, 0.75],
                [6.4, -0.6],
                [-6.4, -0.6],
                [-6.4, 0.75],
                [-6.7, 0.75],
              ],
          A,
          B,
          12.5,
          org,
          0,
        ),
        m.via,
      );
      a0 = -1;
    }
  }
  const inst = (geo, mat, n, f, c) => {
    if (!n) return;
    const q = new T3.InstancedMesh(geo, mat, n);
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const bo = new T3.Box3(),
      rg = geo.boundingSphere.center.length() + geo.boundingSphere.radius;
    let k = 0;
    for (let i = 0; i < n; i++) {
      f(i, dm);
      dm.updateMatrix();
      bo.expandByPoint(dm.position);
      k = Math.max(k, dm.scale.x, dm.scale.y, dm.scale.z);
      q.setMatrixAt(i, dm.matrix);
      if (c) q.setColorAt(i, c(i));
    }
    // sphère exacte : ce qui est hors champ, ou hors de la zone d'ombre, n'est pas dessiné
    q.boundingSphere = bo.getBoundingSphere(new T3.Sphere());
    q.boundingSphere.radius += rg * k;
    g.add(q);
    return q;
  };
  const put = (d, s, off, h) => {
    const a = at(s, off, 0);
    d.position.set(a.x - org.x, h - org.z, -(a.y - org.y));
    d.rotation.set(0, Math.atan2(-a.hx, a.hy) * -1, 0);
    d.rotation.y = -Math.atan2(a.hx, a.hy);
    d.scale.set(1, 1, 1);
    return a;
  };
  {
    const pl = NF.pi.filter(p => p[0] >= s0 && p[0] < s1),
      ce = pl.filter(p => !p[1]),
      po = pl.filter(p => p[1]),
      un = s => (s < 1002 ? 1.5 : 3.4),
      bas = (s, o) => Math.min(hat(s, o), at(s).z - 3) - 1.5;
    inst(gSh, m.via, ce.length, (i, d) => {
      const s = ce[i][0],
        t = at(s).z - un(s) - 1.5,
        b = bas(s, 0);
      put(d, s, 0, b);
      d.scale.set(s < 1002 ? 1.7 : 1, t - b, 1);
    });
    inst(gCap, m.via, ce.length, (i, d) => {
      const s = ce[i][0];
      put(d, s, 0, at(s).z - un(s) - 1.5);
      d.scale.set(s < 1002 ? 1.5 : 1, 1, 1);
    });
    inst(box(6.4, 1.2, 4.2, 0, -0.2, 0), m.conD, ce.length, (i, d) => put(d, ce[i][0], 0, hat(ce[i][0], 0) - 0.2));
    inst(box(1, 1.9, 2.6, 0, -0.95, 0), m.via, po.length, (i, d) => {
      const [s, a, b] = po[i];
      put(d, s, (a + b) / 2, at(s).z - un(s) - 0.12);
      d.scale.set(b - a + 2.6, 1, 1);
    });
    inst(box(2, 1, 2.2, 0, 0.5, 0), m.via, po.length * 2, (i, d) => {
      const p = po[i >> 1],
        s = p[0],
        o = p[1 + (i & 1)],
        b = bas(s, o),
        t = at(s).z - un(s) - 2;
      put(d, s, o, b);
      d.scale.set(1, t - b, 1);
    });
  }
  // caténaire
  const ms = [];
  for (let s = Math.ceil(s0 / 50) * 50; s < s1; s += 50)
    if (!(s > TM - 4 && s < LAV) && !(s > LS - 175 && s < LE + 190)) {
      let q = s;
      for (const [a, w] of NF.ov) if (Math.abs(q - a) < w + 3) q = q < a ? a - w - 3 : a + w + 3;
      ms.push(q);
    }
  inst(gMast, m.mast, ms.length * 2, (i, d) => {
    const s = ms[i >> 1],
      r = i & 1 ? 1 : -1,
      a = put(d, s, r * 5.9, at(s).z);
    if (r < 0) d.rotation.y += Math.PI;
  });
  // fil au-dessus de l'axe incliné de la voie, là où le pantographe le touche
  const wr = [],
    fil = (q, o, h) => {
      const r = devers(q);
      return at(q, o - r * h, h + Math.abs(r) * 0.75);
    };
  for (let s = s0; s < s1; s += 12.5) {
    if (s > TM && s < LAV) continue;
    const e = Math.min(s + 12.5, s1),
      sag = q => 6.95 - 0.85 * Math.sin(Math.PI * ((q % 50) / 50));
    for (const oo of [-2.25, 2.25])
      for (const f of [() => 5.4, sag])
        for (const q of [s, e]) {
          const a = fil(q, oo, f(q === s1 && f !== sag ? 0 : q));
          wr.push(a.x - org.x, a.z - org.z, -(a.y - org.y));
        }
    for (const oo of [-2.25, 2.25])
      for (const q of [s + 3, s + 9.2])
        if (q < s1)
          for (const z of [5.4, sag(q)]) {
            const a = fil(q, oo, z);
            wr.push(a.x - org.x, a.z - org.z, -(a.y - org.y));
          }
    if (!(s > LS - 175 && s < LE + 190))
      for (const oo of [-6.2, 6.2])
        for (const q of [s, e]) {
          const a = at(q, oo, 7.55 - 0.35 * Math.sin(Math.PI * ((q % 50) / 50)));
          wr.push(a.x - org.x, a.z - org.z, -(a.y - org.y));
        }
  }
  if (wr.length) {
    const q = new T3.BufferGeometry();
    q.setAttribute('position', new T3.Float32BufferAttribute(wr, 3));
    g.add(new T3.LineSegments(q, m.wire));
  }
  // tunnel (tube de la voie de droite)
  if (tI && tB > tA) {
    const pr = [];
    for (let i = 0; i <= 18; i++) {
      const a = -Math.PI / 2 + (i / 18) * 2 * Math.PI;
      pr.push([Math.cos(a) * 5.9, 2.9 + Math.sin(a) * 4.1]);
    }
    const q = add(sweep(pr, tA, tB, 12.5, org, 0), m.tun);
    q.material.side = T3.DoubleSide;
    const nL = Math.floor((tB - tA) / 20);
    inst(box(0.12, 0.16, 2.2), m.lamp, nL * 2, (i, d) => {
      const s = tA + (i >> 1) * 20 + 4,
        x = i & 1 ? 1 : -1;
      put(d, s, x * 5.1, at(s).z + 4.1);
    });
  }
  // routes
  const cell = new Set(),
    ck = (x, y) => ((x / 8) | 0) * 1e6 + (((y + 5e4) / 8) | 0),
    rp = [],
    ru = [],
    rx = [],
    bp = [],
    bc = [],
    bx = [],
    stH = [],
    lam_ = [],
    pr_ = rIdx.get(ci) || [];
  const quad = (A, B, C_, D, c) => {
      const k = bp.length / 3;
      for (const v of [A, B, C_, D]) {
        bp.push(v[0] - org.x, v[2] - org.z, -(v[1] - org.y));
        bc.push(c[0], c[1], c[2]);
      }
      bx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    gc = season === 2 ? [0.62, 0.66, 0.7] : season === 1 ? [0.092, 0.102, 0.042] : [0.072, 0.098, 0.038],
    cc = [0.55, 0.53, 0.49];
  for (const [q, a, b] of pr_) {
    rH(q, a, b);
    const W = RW[q.ty],
      hw = W / 2,
      u0 = (q.ty * 128 + 4) / 1024,
      u1 = (q.ty * 128 + 124) / 1024;
    let pv = null;
    for (let i = a; i <= b; i++) {
      const i0 = Math.max(i - 1, 0),
        i1 = Math.min(i + 1, q.x.length - 1);
      let dx = q.x[i1] - q.x[i0],
        dy = q.y[i1] - q.y[i0];
      const n = Math.hypot(dx, dy) || 1;
      dx /= n;
      dy /= n;
      const x = q.x[i],
        y = q.y[i],
        h = q.h[i],
        of = q.off[i],
        k = rp.length / 3,
        ab = Math.abs(of);
      // gauche puis droite
      rp.push(
        x - dy * hw - org.x,
        h - org.z,
        -(y + dx * hw - org.y),
        x + dy * hw - org.x,
        h - org.z,
        -(y - dx * hw - org.y),
      );
      ru.push(u0, q.d[i] / 18, u1, q.d[i] / 18);
      const cur_ = {
        x,
        y,
        h,
        dx,
        dy,
        k,
        g: q.g[i],
        ab,
        of,
        s: q.s[i],
        dk: (q.br && q.br[i] === '1') || (ab < (q.s[i] > LAV && q.s[i] < 16110 ? 56 : 17) && !inTun(q.s[i])),
      };
      if (pv) {
        const ms = (pv.s + q.s[i]) / 2,
          tz = at(ms).z,
          block = Math.min(ab, pv.ab) < 8.5 && !inTun(ms) && !isVia(ms) && Math.min(h, pv.h) < tz + 6.2;
        if (!block) {
          rx.push(pv.k, pv.k + 1, k, pv.k + 1, k + 1, k);
          const eh = Math.max(h - q.g[i], pv.h - pv.g);
          if (eh > 0.12 && ab < 1600)
            for (const sd of [-1, 1]) {
              const E = (o, l, z) => [o.x + o.dy * sd * l, o.y - o.dx * sd * l, z];
              if (cur_.dk && pv.dk && eh > 1)
                (quad(
                  E(pv, hw + 0.2, pv.h + 0.95),
                  E(cur_, hw + 0.2, h + 0.95),
                  E(cur_, hw + 0.2, h - 1.3),
                  E(pv, hw + 0.2, pv.h - 1.3),
                  cc,
                ),
                  sd > 0 &&
                    quad(
                      E(pv, hw, pv.h - 1.3),
                      E(cur_, hw, h - 1.3),
                      E(cur_, -hw, h - 1.3),
                      E(pv, -hw, pv.h - 1.3),
                      [0.3, 0.29, 0.27],
                    ));
              else {
                if (sd > 0 && eh > 1 && cur_.dk !== pv.dk && ab < 260) {
                  const o = cur_.dk ? cur_ : pv;
                  quad(
                    E(o, hw + 0.2, o.h - 0.03),
                    E(o, -hw - 0.2, o.h - 0.03),
                    E(o, -hw - 0.2, o.g - 0.6),
                    E(o, hw + 0.2, o.g - 0.6),
                    [0.5, 0.48, 0.44],
                  );
                  quad(
                    E(o, -hw - 0.2, o.h - 0.03),
                    E(o, hw + 0.2, o.h - 0.03),
                    E(o, hw + 0.2, o.g - 0.6),
                    E(o, -hw - 0.2, o.g - 0.6),
                    [0.5, 0.48, 0.44],
                  );
                }
                // pied du talus : posé sur le vrai sol à cet endroit, jamais sur la plateforme de la voie
                const f = o => {
                  let l = hw + 1.7 * Math.max(o.h - o.g, 0) + 0.3,
                    e = E(o, l, 0);
                  const a = at(o.s),
                    pose = () => {
                      const u = e[0] - a.x,
                        v = e[1] - a.y;
                      return [o.s + u * a.hx + v * a.hy, u * a.hy - v * a.hx];
                    };
                  let [ps, po] = pose();
                  const lim = HW(ps) + 1.6;
                  if (o.ab < 70 && !inTun(ps) && !isVia(ps) && (Math.abs(po) < lim || po * o.of < 0)) {
                    const c = (po - o.of) / l || 1e-6;
                    l = clamp((Math.sign(o.of) * lim - o.of) / c, hw + 0.05, l);
                    e = E(o, l, 0);
                    [ps, po] = pose();
                  }
                  e[2] = Math.min(gnd(ps, po) - 0.3, o.h - 0.05);
                  return e;
                };
                quad(E(pv, hw, pv.h - 0.03), E(cur_, hw, h - 0.03), f(cur_), f(pv), gc);
              }
            }
        }
        const sl = q.d[i] - q.d[i - 1];
        // piles des longs ponts en biais, hors de la plateforme
        if (
          cur_.dk &&
          pv.dk &&
          ab < 150 &&
          ab > HW(q.s[i]) + 2.5 &&
          h - q.g[i] > 3 &&
          ms > 30000 &&
          Math.floor(q.d[i] / 27) > Math.floor(q.d[i - 1] / 27)
        ) {
          const c = [-1, 1].flatMap(u =>
            [-1, 1].map(v => [x + dy * u * hw * 0.6 + dx * v * u * 0.6, y - dx * u * hw * 0.6 + dy * v * u * 0.6]),
          );
          for (let j = 0; j < 4; j++) {
            const A = c[j],
              B = c[(j + 1) % 4];
            quad([...A, h - 1.2], [...B, h - 1.2], [...B, q.g[i] - 0.6], [...A, q.g[i] - 0.6], [0.5, 0.48, 0.44]);
          }
        }
        if (Math.min(ab, pv.ab) < 1600)
          for (let t = 0; t < sl; t += 6) {
            const f = t / sl,
              X = mix(pv.x, x, f),
              Yy = mix(pv.y, y, f);
            for (let l = -hw - 4; l <= hw + 4; l += 6) cell.add(ck(X + dy * l, Yy - dx * l));
          }
        if (q.k >= 3 && Math.min(ab, pv.ab) < 1300) stH.push([q, i - 1, sl, dx, dy]);
        if (
          q.k === 0 &&
          ab < 420 &&
          ab > hw + 12 &&
          (ms < 34000 || ms > 172000) &&
          Math.floor(q.d[i] / 55) > Math.floor(q.d[i - 1] / 55)
        )
          lam_.push([x + dy * (hw + 1), y - dx * (hw + 1), h, Math.atan2(dy, dx)]);
      }
      pv = cur_;
    }
  }
  const mkG = (P, I) => {
    const q = new T3.BufferGeometry();
    q.setAttribute('position', new T3.Float32BufferAttribute(P, 3));
    q.setIndex(I);
    q.computeVertexNormals();
    return q;
  };
  if (rx.length) {
    const q = mkG(rp, rx);
    q.setAttribute('uv', new T3.Float32BufferAttribute(ru, 2));
    const n = q.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    add(q, m.road);
  }
  if (bx.length) {
    const q = mkG(bp, bx);
    q.setAttribute('color', new T3.Float32BufferAttribute(bc, 3));
    add(q, m.bank);
  }
  // arbres et bâtiments
  inst(gLamp, m.lampM, lam_.length, (i, d) => {
    const l = lam_[i];
    d.position.set(l[0] - org.x, l[2] - org.z, -(l[1] - org.y));
    d.rotation.set(0, l[3], 0);
    d.scale.set(1, 1, 1);
  });
  const gw = inst(box(0.7, 0.3, 1.1, 0, 9.8, 2.4), m.glow, lam_.length, (i, d) => {
    const l = lam_[i];
    d.position.set(l[0] - org.x, l[2] - org.z, -(l[1] - org.y));
    d.rotation.set(0, l[3], 0);
    d.scale.set(1, 1, 1);
  });
  if (gw) gw.userData.gw = 1;
  const ag = AG.p.filter(q => q.s > s0 - 40 && q.s < s1 + 40);
  for (const q of ag)
    for (const sd of [-1, 1])
      for (let o = 0, E = q.k === 'p' ? q.e[sd < 0 ? 0 : 1] + 8 : 60; o < E; o += 6)
        for (let d = q.k === 'p' ? -24 : -6; d <= 24 && (q.k === 'p' || d <= 6); d += 6) {
          const a = at(clamp(q.s + d, 0, L), sd * o);
          cell.add(ck(a.x, a.y));
        }
  const yq = NF.eq.filter(e => e[0] < 4 && e[1] > s0 - 40 && e[1] < s1 + 40),
    tr = [[], []];
  for (let q = (s0 / 8) | 0; q < ((s1 / 8) | 0); q++) {
    const D = CD.get((q / 2500) | 0);
    if (!D || !D.d) continue;
    const o = (q % 2500) * 200;
    if (q % 2500 >= D.H) continue;
    for (let c = 0; c < 200; c++) {
      const v = D.d[o + c];
      if (!v) continue;
      const oc = c * 8 - 796,
        ab = Math.abs(oc);
      if (ab < 22 && !inTun(q * 8)) continue;
      const P = ab < 170 ? 1 : ab < 400 ? 0.42 : 0.2;
      if (rd() > P) continue;
      const s = q * 8 + rd() * 8,
        off = oc + (rd() - 0.5) * 7;
      if (
        s < s0 ||
        s >= s1 ||
        ag.some(q => Math.abs(s - q.s) < (q.k === 'p' ? 30 : 9) && ab < (q.k === 'p' ? Math.max(...q.e) + 12 : 62)) ||
        (ab < 33 && AG.ch[Math.round(s / DS)] > 0) ||
        yq.some(
          e =>
            Math.abs(s - e[1]) < (e[0] === 1 ? 37 : 14) &&
            Math.abs(off - e[2] * (e[0] === 1 ? 62 : 26)) < (e[0] === 1 ? 28 : 12),
        )
      )
        continue;
      tr[v >> 6].push([
        s,
        off,
        (v & 63) * 0.75 * (0.86 + 0.24 * rd()),
        P === 1 ? 1 : P > 0.3 ? 1.35 : 1.75,
        rd(),
        rd(),
      ]);
    }
  }
  for (let i = 0; i < (season === 2 ? 700 : 950); i++) {
    const s = s0 + rd() * (s1 - s0),
      off = (rd() < 0.5 ? -1 : 1) * (800 + 1900 * rd()),
      a = at(s, off);
    const c = cls(a.x, a.y);
    if (c === 1 || ((c === 2 || c === 4) && rd() < 0.1))
      tr[rd() < 0.25 ? 1 : 0].push([s, off, 9 + rd() * 8, c === 1 ? 2.1 : 1.1, rd(), rd()]);
  }
  const AU = ['#c4622a', '#d89a3a', '#b84a26', '#d6b04a', '#a39a48', '#8a9446', '#75883f', '#b07a3a', '#98a04c'],
    SM = ['#4d7a34', '#5b8740', '#6a9148', '#446f32'],
    WI = ['#c9c0b6', '#b9b0a7', '#d5cdc4'],
    CO = season === 2 ? ['#5f7a6a', '#7d9487', '#4b6555'] : ['#33573a', '#2b4d33', '#3f6340'],
    pal = season === 0 ? SM : season === 1 ? AU : WI;
  // trois bandes (près de la voie, gauche, droite) : les arbres lointains sortent du calcul des ombres
  for (const [k, b] of [0, 1].flatMap(k => [0, -1, 1].map(b => [k, b]))) {
    const L0 = tr[k].filter(t => (Math.abs(t[1]) < 400 ? 0 : Math.sign(t[1])) === b),
      q = inst(
        k ? gTc : gTr,
        k ? m.con2 : m.tree,
        L0.length,
        (i, d) => {
          const t = L0[i];
          put(d, t[0], t[1], hat(t[0], t[1]) - 0.25);
          d.rotation.y = t[4] * 6.28;
          const w = t[2] * (k ? 0.82 : 1.02) * t[3] * (0.85 + 0.3 * t[5]);
          d.scale.set(w, t[2] * (k ? 1.05 : 1.04), w);
        },
        i =>
          col
            .set(k ? CO[(L0[i][5] * 3) | 0] : pal[(L0[i][5] * pal.length) | 0])
            .multiplyScalar((k ? 2.3 : 1.75) + 0.5 * L0[i][4]),
      );
    if (q) q.castShadow = true;
  }
  // cultures debout : maïs (2,3 m) en été, et champs non récoltés en automne ; balles de foin
  if (tM_ !== terrM && season !== 2) {
    const C0 = -400,
      nS = Math.round((s1 - s0) / 4),
      M = new Uint8Array((nS + 2) * 202),
      at_ = (i, j) => (i + 1) * 202 + j + 1,
      P = [],
      Uv = [],
      I = [],
      H_ = 2.3,
      bal = [];
    for (let i = 0; i < nS; i++)
      for (let j = 0; j < 200; j++) {
        const s = s0 + i * 4 + 2,
          o = C0 + j * 4 + 2,
          [ty, an, id] = cult(s, o);
        if (Math.abs(o) < 31 || (ty !== 1 && ty !== 3) || repli(s, o)) continue;
        const a = at(s, o);
        if (cell.has(ck(a.x, a.y))) continue;
        if (ty === 1 && (season === 0 || id % 5 < 2)) M[at_(i, j)] = 1 + an;
        else if (ty === 3 && id % 3 === 0 && rd() < 0.006) bal.push([s, o, an]);
      }
    // on ne garde que les massifs d'au moins 20 m de large : pas de languettes le long des haies et des fossés
    {
      const G = new Uint8Array(M.length),
        K_ = M.slice();
      for (let i = 0; i < nS; i++)
        for (let j = 0; j < 200; j++) {
          let ok = 1;
          for (let a = -2; a <= 2 && ok; a++)
            for (let b = -2; b <= 2; b++) {
              const e = i + a,
                f = j + b;
              // au bout du tronçon, on suppose que le champ continue
              if (f < 0 || f > 199 || (e >= 0 && e < nS && !K_[at_(e, f)])) {
                ok = 0;
                break;
              }
            }
          if (ok)
            for (let a = -2; a <= 2; a++)
              for (let b = -2; b <= 2; b++) if (i + a >= 0 && i + a < nS) G[at_(i + a, j + b)] = 1;
        }
      for (let k = 0; k < M.length; k++) if (!G[k]) M[k] = 0;
    }
    // les coins de cases glissent de 1 m pour adoucir les lisières en biais
    const gl = (i, j) => {
        if (i <= 0 || i >= nS) return [0, 0];
        const c = [M[at_(i - 1, j - 1)], M[at_(i - 1, j)], M[at_(i, j - 1)], M[at_(i, j)]].map(q => (q ? 1 : 0)),
          n = c[0] + c[1] + c[2] + c[3];
        if (n !== 1 && n !== 3) return [0, 0];
        const k = c.indexOf(n === 1 ? 1 : 0);
        return [k > 1 ? 1 : -1, k & 1 ? 1 : -1];
      },
      v = (i, j, h, u, w) => {
        const [gi, gj] = gl(i, j),
          s = clamp(s0 + i * 4 + gi, s0, s1 - 0.01),
          o = C0 + j * 4 + gj,
          a = at(s, o);
        P.push(a.x - org.x, hat(s, o) + h - org.z, -(a.y - org.y));
        Uv.push(u, w);
        return P.length / 3 - 1;
      },
      Q = (a, b, c, d) => I.push(a, b, c, a, c, d);
    // dessus, en blocs de 16 m quand c'est plein
    for (let i = 0; i < nS; i += 4)
      for (let j = 0; j < 200; j += 4) {
        let k = 0;
        const m1 = Math.min(4, nS - i);
        for (let a = 0; a < m1; a++) for (let b = 0; b < 4; b++) if (M[at_(i + a, j + b)]) k++;
        if (!k) continue;
        const sq = (a, b, n, w) => {
          const r = -(M[at_(a, b)] || 1);
          Q(
            v(a, b, H_ - 0.25, r, 0),
            v(a + n, b, H_ - 0.25, r, 0),
            v(a + n, b + w, H_ - 0.25, r, 0),
            v(a, b + w, H_ - 0.25, r, 0),
          );
        };
        if (k === 4 * m1) sq(i, j, m1, 4);
        else for (let a = 0; a < m1; a++) for (let b = 0; b < 4; b++) if (M[at_(i + a, j + b)]) sq(i + a, j + b, 1, 1);
      }
    // lisières
    for (let i = 0; i < nS; i++)
      for (let j = 0; j < 200; j++) {
        if (!M[at_(i, j)]) continue;
        const u = (i + j) % 2;
        for (const [di, dj, a, b, c, d] of [
          [-1, 0, 0, 0, 0, 1],
          [1, 0, 1, 0, 1, 1],
          [0, -1, 0, 0, 1, 0],
          [0, 1, 0, 1, 1, 1],
        ]) {
          if (M[at_(i + di, j + dj)] || (di && (i + di < 0 || i + di >= nS))) continue;
          Q(
            v(i + a, j + b, -0.1, u, 0),
            v(i + c, j + d, -0.1, u + 1, 0),
            v(i + c, j + d, H_, u + 1, 1),
            v(i + a, j + b, H_, u, 1),
          );
        }
      }
    if (I.length) {
      const e = mkG(P, I);
      e.setAttribute('uv', new T3.Float32BufferAttribute(Uv, 2));
      const n = e.attributes.normal;
      for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
      const q = add(e, season === 0 ? m.maisE : m.maisA);
      q.castShadow = true;
    }
    const q = inst(gBal, m.balle, bal.length, (i, d) => {
      const b = bal[i];
      put(d, b[0], b[1], hat(b[0], b[1]) + 0.72);
      d.rotation.y = (b[2] * Math.PI) / 180 + b[0];
      d.scale.set(1, 1, 1);
    });
    if (q) q.castShadow = q.receiveShadow = true;
  }
  // clôture d'emprise et herbes hautes
  {
    const free = (s, o) => {
        if (
          inTun(s) ||
          isVia(s) ||
          (s > LAV - 40 && s < 16110) ||
          NF.mw[clamp(Math.round(s / DS), 0, N - 1)] & (o < 0 ? 1 : 2) ||
          s < 1002 ||
          s > L - 400
        )
          return false;
        const a = at(s, o);
        return !cell.has(ck(a.x, a.y)) && cls(a.x, a.y) !== 5;
      },
      FO = 17.5,
      ps = [],
      fp = [],
      fu = [],
      fi = [];
    for (const sd of [-1, 1]) {
      let pv = null;
      for (let s = s0; s <= s1 - 0.01 + 3.99; s += 4) {
        const S = Math.min(s, s1 - 0.01),
          ok = free(S, sd * FO),
          a = at(S, sd * FO),
          h = hat(S, sd * FO);
        if (ok) {
          ps.push([S, sd * FO, h]);
          const k = fp.length / 3;
          fp.push(a.x - org.x, h + 0.08 - org.z, -(a.y - org.y), a.x - org.x, h + 1.95 - org.z, -(a.y - org.y));
          fu.push(s / 2.2, 0, s / 2.2, 1);
          if (pv !== null) fi.push(pv, k, pv + 1, pv + 1, k, k + 1);
          pv = k;
        } else pv = null;
      }
    }
    const po = inst(box(0.1, 2.1, 0.1, 0, 1.05, 0), m.post, ps.length, (i, d) => put(d, ps[i][0], ps[i][1], ps[i][2]));
    if (po) po.userData.loin = 2600; // plus loin, moins d'un demi-pixel
    if (fi.length) {
      const q = mkG(fp, fi);
      q.setAttribute('uv', new T3.Float32BufferAttribute(fu, 2));
      add(q, m.fen).castShadow = false;
    }
    const hb = [];
    for (let i = 0; i < 2200; i++) {
      const s = s0 + rd() * (s1 - s0),
        o = (rd() < 0.5 ? -1 : 1) * (10.8 + 28 * Math.pow(rd(), 1.3)),
        c = (() => {
          const a = at(s, o);
          return cls(a.x, a.y);
        })();
      if (!free(s, o) || (c === 4 && rd() < 0.75) || (c === 3 && Math.abs(o) > 19)) continue;
      hb.push([s, o, 0.3 + rd() * 0.5, rd()]);
    }
    const HC_ =
      season === 0
        ? ['#6f9440', '#87a350', '#5d8238', '#a3a75a']
        : season === 1
          ? ['#a3966a', '#8c8658', '#b3a071', '#77784c']
          : ['#c9b78e', '#b8a67e', '#d6c8a4', '#a5946e'];
    const q = inst(
      gTc,
      m.herb,
      season === 2 ? (hb.length * 0.35) | 0 : hb.length,
      (i, d) => {
        const t = hb[i];
        put(d, t[0], t[1], hat(t[0], t[1]) - 0.05);
        d.rotation.y = t[3] * 6.28;
        d.scale.set(t[2] * 1.7, t[2], t[2] * 1.7);
      },
      i => col.set(HC_[(hb[i][3] * 4) | 0]).multiplyScalar(1.25),
    );
    if (q) {
      q.receiveShadow = true;
      q.userData.loin = 2600;
    }
  }
  // bâtiments réels
  // centre-ville : trois bandes, pour que les immeubles lointains sortent du calcul des ombres
  if (ci < 10 && VD && VD.v[ci])
    for (const k of [0, -1, 1]) {
      const L_ = VD.v[ci].filter(v => {
        const d = (v[0] - o.x) * o.hy - (v[1] - o.y) * o.hx;
        return (Math.abs(d) < 450 ? 0 : Math.sign(d)) === k;
      });
      if (L_.length) add(villeG(L_, org), m.bld).castShadow = true;
    }
  const bl = ((BD.get((ci / 40) | 0) || {})[ci] || []).filter(b => ci > 9 || !dansV(b[0] / 2, b[1] / 2));
  if (bl && bl.length) {
    const p = [],
      n = [],
      cl = [],
      fa = [],
      ix = [];
    const F = (A, N_, c, uv, t, sd) => {
        const k = p.length / 3;
        for (let i = 0; i < A.length; i++) {
          p.push(A[i][0] - org.x, A[i][2] - org.z, -(A[i][1] - org.y));
          n.push(N_[0], N_[2], -N_[1]);
          cl.push(c[0], c[1], c[2]);
          fa.push(uv[i][0], uv[i][1], t, sd);
        }
        return k;
      },
      lin = h => {
        const c = C(h);
        return [c.r, c.g, c.b];
      };
    const HW = ['#d8d3c8', '#86594b', '#9a6a58', '#c9c2b4', '#7d8486', '#b59a7a', '#e6e3da', '#94705a'].map(lin),
      HR = (season === 2 ? ['#e9eef3', '#dde4ea'] : ['#4a4745', '#5b5048', '#3d4146', '#6a4b3e', '#565a5c']).map(lin),
      MW = [
        ['#9c6d58', '#856052', '#b3a08a', '#cfc8bb', '#a09d97', '#7d6a5d', '#c2b5a0'],
        ['#8fa3ad', '#a9b6ba', '#6f8089', '#b8b5ad'],
        ['#d9d8d3', '#c3c4c2', '#b2aea4', '#8f9698', '#d2c9b8'],
      ].map(a => a.map(lin));
    bl.forEach((b, bi) => {
      const sd = ((((b[0] * 7 + b[1] * 13) % 997) + 997) % 997) / 997,
        g0 = b[2] / 10,
        h = b[3] / 10;
      if (b.length === 8 && !b[7]) {
        const x = b[0] / 2,
          y = b[1] / 2,
          l = b[4] / 10,
          w = b[5] / 10,
          a = (b[6] * Math.PI) / 360,
          ux = Math.cos(a),
          uy = Math.sin(a),
          e = g0 + Math.max(h * 0.62, Math.min(h, 2.5)),
          top = g0 + h,
          Q = (i, j, z) => [x + ux * i - uy * j, y + uy * i + ux * j, z],
          cW = HW[((sd * 997) | 0) % 8],
          cR = HR[((sd * 331) | 0) % HR.length],
          B = g0 - 1.2,
          H_ = e - g0;
        const wl = (P1, P2, nx, ny, len) => {
          const k = F(
            [
              [...P1, B],
              [...P2, B],
              [...P2, e],
              [...P1, e],
            ],
            [nx, ny, 0],
            cW,
            [
              [0, -1.2],
              [len, -1.2],
              [len, H_],
              [0, H_],
            ],
            1,
            sd,
          );
          ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
        };
        const c = [
          [-l, -w],
          [l, -w],
          [l, w],
          [-l, w],
        ].map(q => Q(q[0], q[1], 0).slice(0, 2));
        wl(c[0], c[1], uy, -ux, 2 * l);
        wl(c[1], c[2], ux, uy, 2 * w);
        wl(c[2], c[3], -uy, ux, 2 * l);
        wl(c[3], c[0], -ux, -uy, 2 * w);
        const o = 0.45,
          rs = top - e,
          sl = Math.hypot(rs, w) || 1;
        for (const sg of [-1, 1]) {
          const nx = (-uy * sg * rs) / sl,
            ny = (ux * sg * rs) / sl,
            k = F(
              [Q(-l - o, sg * (w + o), e - 0.2), Q(l + o, sg * (w + o), e - 0.2), Q(l + o, 0, top), Q(-l - o, 0, top)],
              [nx, ny, w / sl],
              cR,
              [
                [0, 0],
                [2 * l, 0],
                [2 * l, sl],
                [0, sl],
              ],
              0,
              sd,
            );
          ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
          const m2 = F(
            [Q(sg * l, -w, e), Q(sg * l, w, e), Q(sg * l, 0, top)],
            [ux * sg, uy * sg, 0],
            cW,
            [
              [0, 0],
              [1, 0],
              [0, 1],
            ],
            0,
            sd,
          );
          ix.push(m2, m2 + 1, m2 + 2);
        }
      } else {
        let q = [],
          rc;
        if (b.length === 8) {
          const x = b[0] / 2,
            y = b[1] / 2,
            l = b[4] / 10,
            w = b[5] / 10,
            a = (b[6] * Math.PI) / 360,
            ux = Math.cos(a),
            uy = Math.sin(a);
          q = [
            [-l, -w],
            [l, -w],
            [l, w],
            [-l, w],
          ].map(([i, j]) => [x + ux * i - uy * j, y + uy * i + ux * j]);
          rc = b[7] - 1;
        } else {
          let x = b[0],
            y = b[1];
          q.push([x / 2, y / 2]);
          for (let i = 0; i < b[5].length; i += 2) {
            x += b[5][i];
            y += b[5][i + 1];
            q.push([x / 2, y / 2]);
          }
          rc = b[4];
        }
        let A = 0;
        for (let i = 0; i < q.length; i++) {
          const a = q[i],
            c = q[(i + 1) % q.length];
          A += a[0] * c[1] - c[0] * a[1];
        }
        A = Math.abs(A / 2);
        const ty = h > 30 ? (sd < 0.55 ? 3 : 2) : A > 900 && h < 15 ? 4 : h > 7 || A > 300 ? 2 : 1,
          P = MW[ty === 3 ? 1 : ty === 4 ? 2 : 0],
          cW = P[((sd * 997) | 0) % P.length],
          lr = [rc >> 8, (rc >> 4) & 15, rc & 15].map(v => Math.pow((v + 0.5) / 16, 1.1) * 0.75),
          cR =
            season === 2 ? [0.72, 0.77, 0.84] : [mix(lr[0], 0.3, 0.25), mix(lr[1], 0.3, 0.25), mix(lr[2], 0.3, 0.25)],
          top = g0 + h;
        let u = 0;
        for (let i = 0; i < q.length; i++) {
          const a = q[i],
            c = q[(i + 1) % q.length],
            dx = c[0] - a[0],
            dy = c[1] - a[1],
            l = Math.hypot(dx, dy);
          if (l < 0.3) continue;
          const pan = (t0, t1, z0, z1) => {
            if (t1 - t0 < 0.001 || z1 - z0 < 0.1) return;
            const A_ = [a[0] + dx * t0, a[1] + dy * t0],
              C_ = [a[0] + dx * t1, a[1] + dy * t1],
              k = F(
                [
                  [...A_, z0],
                  [...C_, z0],
                  [...C_, z1],
                  [...A_, z1],
                ],
                [dy / l, -dx / l, 0],
                cW,
                [
                  [u + l * t0, z0 - g0],
                  [u + l * t1, z0 - g0],
                  [u + l * t1, z1 - g0],
                  [u + l * t0, z1 - g0],
                ],
                ty,
                sd,
              );
            ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
          };
          pan(0, 1, g0 - 2, top + 0.6);
          u += l;
        }
        const tri = T3.ShapeUtils.triangulateShape(
            q.map(v => new T3.Vector2(v[0], v[1])),
            [],
          ),
          k = F(
            q.map(v => [...v, top]),
            [0, 0, 1],
            cR,
            q.map(v => [v[0] - org.x, v[1] - org.y]),
            0,
            sd,
          );
        for (const t of tri) ix.push(k + t[0], k + t[1], k + t[2]);
        if (A > 500 && h > 8)
          for (let i = 0; i < Math.min(6, A / 500); i++) {
            const a = (sd * 13 + i * 0.37) % 1,
              bx = q[0][0] * (1 - a) * 0.35 + q[(q.length / 2) | 0][0] * (0.65 + a * 0.35) * 1,
              by = 0;
          }
      }
    });
    const q = new T3.BufferGeometry();
    q.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
    q.setAttribute('normal', new T3.Float32BufferAttribute(n, 3));
    q.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
    q.setAttribute('fa', new T3.Float32BufferAttribute(fa, 4));
    q.setIndex(ix);
    const me = add(q, m.bld);
    me.castShadow = me.receiveShadow = true;
  }
  // gares
  // ---------- ouvrages et équipements ----------
  const runs = (str, bit, f) => {
      const i0 = Math.round(s0 / DS),
        i1 = Math.min(Math.round(s1 / DS), N - 1);
      let a = -1;
      for (let i = i0; i <= i1; i++) {
        const v = i < i1 && str[i] & bit;
        if (v && a < 0) a = i;
        if (!v && a >= 0) {
          f(a * DS, i * DS);
          a = -1;
        }
      }
    },
    strip = (A, B, st, f) => {
      const P = [],
        I = [],
        n = Math.max(1, Math.ceil((B - A) / st));
      let k = 0;
      for (let i = 0; i <= n; i++) {
        const s = mix(A, B, i / n),
          q = f(s);
        k = q.length;
        for (const [o, z] of q) {
          const a = at(s, o);
          P.push(a.x - org.x, z - org.z, -(a.y - org.y));
        }
        if (i)
          for (let j = 0; j < k - 1; j++) {
            const c = (i - 1) * k + j;
            I.push(c, c + k, c + 1, c + 1, c + k, c + k + 1);
          }
      }
      const q = new T3.BufferGeometry();
      q.setAttribute('position', new T3.Float32BufferAttribute(P, 3));
      q.setIndex(I);
      const e = q.toNonIndexed();
      e.computeVertexNormals();
      return e;
    };
  const op_ = [];
  {
    let a = s0;
    for (const [p, q] of [
      [TM, LAV - 20],
      [LS - 175, LE + 190],
    ]) {
      if (s1 <= p || s0 >= q) continue;
      if (p > a) op_.push([a, p]);
      a = Math.max(a, q);
    }
    if (a < s1) op_.push([a, s1]);
  }
  for (const [A, B] of op_) {
    if (B - A < 1) continue;
    for (const sd of [-1, 1]) {
      add(
        sweep(
          [
            [sd * 4.85, -0.75],
            [sd * 4.85, -0.42],
            [sd * 5.4, -0.42],
            [sd * 5.4, -0.75],
          ],
          A,
          B,
          12.5,
          org,
          0,
        ),
        m.via,
      );
    }
    add(
      strip(A, B, 12.5, s => {
        const v = isVia(s) ? 6.3 : 6.75,
          z = at(s).z - (isVia(s) ? 0.57 : 0.8);
        return [
          [-v, z],
          [v, z],
        ];
      }),
      m.grav,
    );
  }
  for (const c of [1, 2]) {
    const sd = c === 1 ? -1 : 1;
    runs(NF.mw, c, (A, B) =>
      add(
        strip(A, B, 6.25, s => {
          const p = at(s).z - 0.9,
            gd = gnd(s, sd * 10),
            up = gd > p,
            zt = up ? gd + 0.9 : p + 1;
          return up
            ? [
                [sd * 7, p - 0.4],
                [sd * 7, zt],
                [sd * 7.4, zt],
                [sd * 7.4, gd - 0.1],
                [sd * 10.2, gd - 0.1],
              ]
            : [
                [sd * 6.7, p - 0.1],
                [sd * 6.7, zt],
                [sd * 7.1, zt],
                [sd * 7.1, Math.min(gd, gnd(s, sd * 7)) - 1.2],
              ];
        }),
        m.wall,
      ),
    );
    runs(NF.ac, c, (A, B) => {
      const O = s => sd * (isVia(s) ? 6.75 : 7.35);
      add(
        strip(A, B, 6.25, s => {
          const z = at(s).z,
            o = O(s);
          return [
            [o, z - 1.2],
            [o, z + 2.2],
            [o + sd * 0.14, z + 2.2],
            [o + sd * 0.14, z - 1.6],
          ];
        }),
        m.acou,
      );
      const n = Math.floor((B - A) / 4) + 1;
      inst(box(0.22, 3.7, 0.3, 0, 0.5, 0), m.mast, n, (i, d) =>
        put(d, A + i * 4, O(A + i * 4) + sd * 0.06, at(A + i * 4).z),
      );
    });
  }
  {
    const bp = NF.bp.filter(b => b[6] === ci);
    inst(box(1.5, 1, 0.9, 0, 0.5, 0), m.via, bp.length, (i, d) => {
      const b = bp[i];
      d.position.set(b[0] - org.x, b[3] - 1 - org.z, -(b[1] - org.y));
      d.rotation.set(0, (b[4] * Math.PI) / 180 + Math.PI / 2, 0);
      d.scale.set(b[5] > 9 ? Math.min(b[5] / 3, 4) : 1, b[2] - b[3] + 1, 1);
    });
    inst(box(1, 0.9, 1.3, 0, -0.45, 0), m.via, bp.length, (i, d) => {
      const b = bp[i];
      d.position.set(b[0] - org.x, b[2] + 0.02 - org.z, -(b[1] - org.y));
      d.rotation.set(0, (b[4] * Math.PI) / 180 + Math.PI / 2, 0);
      d.scale.set(b[5] - 0.6, 1, 1);
    });
  }
  if (LAV - 45 >= s0 && LAV - 45 < s1)
    add(
      strip(LAV - 46, LAV - 20, 6.5, s => {
        const z = Math.max(gnd(LAV - 45, -12), gnd(LAV - 45, 12), at(LAV - 20).z + 7.6) + 0.1;
        return [
          [-13.5, z - 2.5],
          [-13.5, z],
          [13.5, z],
          [13.5, z - 2.5],
        ];
      }),
      m.via,
    );
  // Montréal : galerie de béton entre le portail et la Place Bonaventure, posée sur le viaduc
  if (s0 < 1002 && s1 > TM) {
    const A = Math.max(s0, TM),
      B = Math.min(s1, 1002),
      co = [
        [-7.4, -1.6],
        [-7.4, 9.2],
        [7.4, 9.2],
        [7.4, -1.6],
      ];
    add(sweep(co, A, B, 6, org, 0), m.via).castShadow = true;
    const nv = Math.floor((B - A) / 6);
    // nervures des parois et rive du toit
    const nq = inst(box(0.5, 10.4, 0.9, 0, 5.2, 0), m.via, nv * 2, (i, d) => {
      const s = A + 3 + (i >> 1) * 6;
      put(d, s, i & 1 ? 7.6 : -7.6, at(s).z - 1.5);
    });
    if (nq) nq.castShadow = true;
    for (const sd of [-1, 1])
      add(
        sweep(
          [
            [sd * 7.2, 9.2],
            [sd * 7.2, 10],
            [sd * 7.9, 10],
            [sd * 7.9, 8.8],
            [sd * 7.2, 8.8],
          ],
          A,
          B,
          6,
          org,
          0,
        ),
        m.conD,
      );
  }
  // portails du tunnel
  for (const [P, dr] of [
    [TM, -1],
    [LAV - 20, 1],
  ])
    if (P >= s0 && P < s1) {
      const h = new T3.Shape();
      h.moveTo(-7.4, -1.6);
      h.lineTo(7.4, -1.6);
      h.lineTo(7.4, 8.9);
      h.lineTo(-7.4, 8.9);
      h.lineTo(-7.4, -1.6);
      const o = new T3.Path();
      for (let i = 0; i <= 28; i++) {
        const a = -Math.PI / 2 + (i / 28) * 2 * Math.PI;
        o[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 5.85, Math.max(2.9 + Math.sin(a) * 4.05, -1));
      }
      h.holes.push(o);
      const q = add(new T3.ExtrudeGeometry(h, { depth: 1.2, bevelEnabled: false }), m.via),
        b = add(
          new T3.ExtrudeGeometry(
            (() => {
              const h = new T3.Shape();
              h.moveTo(-8, 0);
              h.lineTo(8, 0);
              h.lineTo(8, 0.5);
              h.lineTo(-8, 0.5);
              return h;
            })(),
            { depth: 1.9, bevelEnabled: false },
          ),
          m.conD,
        );
      put(q, P + (dr > 0 ? -0.6 : 0.6), 0, at(P).z);
      put(b, P + (dr > 0 ? -0.4 : 0.4), 0, at(P).z + 8.9);
    }
  if (CAB) CAB.voie(add, s0, s1, org, g);
  // panneaux ETCS et points kilométriques
  for (let k = Math.ceil(s0 / 1000); k * 1000 < s1; k++) {
    const s = k * 1000 + 13;
    if (s < 1100 || (s > TM && s < LAV) || (s > LS - 175 && s < LE + 190) || s >= s1) continue;
    const z = at(s).z;
    for (const sd of [-1, 1]) {
      const a = put(new T3.Object3D(), s, sd * (isVia(s) ? 6.05 : 6.4), z - 0.8),
        p = add(box(0.09, 2.3, 0.09, 0, 1.15, 0), m.mast);
      p.position.copy({ x: a.x - org.x, y: z - 0.8 - org.z, z: -(a.y - org.y) });
      if (CAB && k % 2) {
        g.remove(p); // les repères TVM les remplacent
        p.geometry.dispose();
      } else if (k % 2) {
        const q = new T3.Mesh(gEt, m.etcs);
        q.position.set(a.x - org.x, z + 1.6 - org.z, -(a.y - org.y));
        q.rotation.y = -Math.atan2(a.hx, a.hy) + (sd > 0 ? 0 : Math.PI);
        g.add(q);
      } else {
        const q = new T3.Mesh(gPk, pkM(k));
        q.position.set(a.x - org.x, z + 1.5 - org.z, -(a.y - org.y));
        q.rotation.y = -Math.atan2(a.hx, a.hy) + (sd > 0 ? 0 : Math.PI);
        g.add(q);
      }
    }
  }
  // sous-stations, postes, radio, communications
  for (const [t, S, sd] of NF.eq) {
    if (S < s0 || S >= s1) continue;
    if (t === 4) {
      for (const [e, u] of [
        [-150, 1],
        [40, -1],
      ]) {
        const A = S + e,
          B = A + 110,
          of = s => u * mix(-2.25, 2.25, sm((s - A) / 110));
        for (const w of [-0.75, 0.75])
          add(
            sweep(
              [
                [w - 0.045, -0.19],
                [w - 0.045, 0.005],
                [w + 0.045, 0.005],
                [w + 0.045, -0.19],
              ],
              A,
              B,
              5,
              org,
              of,
            ),
            m.rail,
          );
        add(
          sweep(
            [
              [-1.35, -0.21],
              [1.35, -0.21],
            ],
            A + 18,
            B - 18,
            5,
            org,
            of,
          ),
          m.slp,
        );
      }
      continue;
    }
    const o = sd * (t === 1 ? 62 : t === 2 ? 24 : 28),
      z = hat(S, o),
      yard = new T3.Group(),
      B = (w, h, d, x, y, zz, mt) => {
        const q = new T3.Mesh(box(w, h, d, x, y, zz), mt);
        q.castShadow = q.receiveShadow = true;
        yard.add(q);
      };
    put(yard, S, o, z);
    yard.scale.x = 1;
    const fence = (w, d) => {
      for (const [a, b, l, r_] of [
        [0, -d / 2, w, 0],
        [0, d / 2, w, 0],
        [-w / 2, 0, d, 1],
        [w / 2, 0, d, 1],
      ]) {
        const q = new T3.Mesh(new T3.PlaneGeometry(l, 2.3), m.fen);
        const uv = q.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * l) / 2.2);
        q.position.set(a, 1.4, b);
        if (r_) q.rotation.y = Math.PI / 2;
        yard.add(q);
      }
    };
    if (t === 1) {
      B(46, 1.6, 64, 0, -0.5, 0, m.grav);
      fence(45, 63);
      for (const y of [-15, 3]) {
        B(4.2, 3.8, 7, 2, 2.3, y, m.trf);
        B(1.1, 2.8, 6.4, 5, 2, y, m.mast);
        B(1.1, 2.8, 6.4, -1, 2, y, m.mast);
        for (const k of [-2, 0, 2]) B(0.35, 1.6, 0.35, 2, 5, y + k, m.isol);
        B(8, 4.6, 0.4, 2, 2.4, y + 6, m.con);
      }
      B(8, 3.6, 16, -14, 2, 18, m.con);
      B(8.6, 0.35, 16.6, -14, 4, 18, m.mast);
      for (const x of [-4, 12]) for (const y of [-26, -8, 10, 26]) B(0.4, 10, 0.4, x, 5, y, m.mast);
      for (const y of [-26, -8, 10, 26]) B(16.4, 0.5, 0.5, 4, 9.9, y, m.mast);
      for (const x of [-2, 4, 10]) B(0.12, 0.12, 52, x, 9.3, 0, m.mast);
      for (const x of [-2, 4, 10]) for (const y of [-8, 10]) B(0.28, 1.5, 0.28, x, 8.9, y, m.isol);
    } else if (t === 2) {
      B(11, 1.4, 17, 0, -0.4, 0, m.grav);
      fence(10.6, 16.6);
      B(3, 3, 4, 1.2, 1.8, -3, m.trf);
      for (const k of [-1, 1]) B(0.3, 1.3, 0.3, 1.2, 3.9, -3 + k, m.isol);
      B(3, 2.8, 6, -1, 1.7, 4, m.con);
      B(3.3, 0.25, 6.3, -1, 3.2, 4, m.mast);
    } else {
      B(8, 1.3, 8, 0, -0.4, 0, m.grav);
      fence(7.6, 7.6);
      const H = 32,
        w = y => mix(1.1, 0.35, y / H);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const q = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.09, H, 5), m.mast);
          q.position.set(a * 0.72, H / 2, b * 0.72);
          q.rotation.set(-b * 0.0234, 0, a * 0.0234);
          yard.add(q);
        }
      const lp = [];
      for (let y = 0; y < H - 2; y += 2) {
        const a = w(y),
          b = w(y + 2);
        for (const [p, q, r_, t_] of [
          [-1, -1, 1, -1],
          [1, -1, 1, 1],
          [1, 1, -1, 1],
          [-1, 1, -1, -1],
        ])
          lp.push(
            p * a,
            y,
            q * a,
            r_ * b,
            y + 2,
            t_ * b,
            r_ * a,
            y,
            t_ * a,
            p * b,
            y + 2,
            q * b,
            p * a,
            y,
            q * a,
            r_ * a,
            y,
            t_ * a,
          );
      }
      const lg = new T3.BufferGeometry();
      lg.setAttribute('position', new T3.Float32BufferAttribute(lp, 3));
      yard.add(new T3.LineSegments(lg, m.wire));
      for (const k of [0, 2.1, 4.2]) {
        B(0.3, 2.1, 0.18, Math.cos(k) * 0.75, H - 2, Math.sin(k) * 0.75, m.isol);
      }
      B(2.4, 2.5, 3.2, -2, 1.5, 1.5, m.con);
    }
    g.add(yard);
  }
  // passages agricoles : ponts, boviducs et chemins de desserte (agri.py)
  {
    for (const c of [1, 2]) {
      const sd = c === 1 ? -1 : 1;
      runs(AG.ch, c, (A, B) => {
        const e = strip(A, B, 6.25, s => [25, 28].map(o => [sd * o, gnd(s, sd * o) + 0.22])),
          u = [0, 0, 1, 1, 0, 1];
        e.setAttribute(
          'aU',
          new T3.BufferAttribute(
            new Float32Array(e.attributes.position.count).map((_, i) => u[i % 6]),
            1,
          ),
        );
        add(e, m.chem);
      });
    }
    const P = [],
      C = [],
      I = [],
      PC = [],
      IC = [],
      pt = (s, o, z) => {
        const a = at(clamp(s, 0, L - 1), o);
        return [a.x - org.x, z - org.z, -(a.y - org.y)];
      },
      face = (v, c) => {
        const k = P.length / 3;
        for (const w of v) {
          P.push(...w);
          C.push(...c);
        }
        I.push(k, k + 1, k + 2, k, k + 2, k + 3);
      },
      chem = v => {
        if ((v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]) < 0) v.reverse();
        const k = PC.length / 3;
        for (const w of v) PC.push(...w);
        IC.push(k, k + 1, k + 2, k, k + 2, k + 3);
      },
      cow = [];
    const sol = (s, o) => gnd(clamp(s, 0, L - 1), o),
      piste = (a, b, c, d) =>
        chem([
          pt(...a, sol(...a) + 0.2),
          pt(...b, sol(...b) + 0.2),
          pt(...c, sol(...c) + 0.2),
          pt(...d, sol(...d) + 0.2),
        ]);
    for (const q of AG.p) {
      if (q.s < s0 || q.s >= s1) continue;
      const s = q.s,
        z = at(s).z,
        B = (w, h, d, o, y, ds, mt) => {
          const e = new T3.Mesh(box(w, h, d), mt);
          put(e, s + ds, o, y);
          e.castShadow = e.receiveShadow = true;
          g.add(e);
        };
      if (q.k === 'p') {
        const top = z + 8.9;
        B(19, 0.9, 6.4, 0, top - 0.45, 0, m.via);
        chem([
          pt(s - 2.5, -9.4, top + 0.03),
          pt(s + 2.5, -9.4, top + 0.03),
          pt(s + 2.5, 9.4, top + 0.03),
          pt(s - 2.5, 9.4, top + 0.03),
        ]);
        for (const d of [-3.1, 3.1]) B(19, 1.1, 0.2, 0, top + 0.5, d, m.via);
        for (const sd of [-1, 1]) {
          const E = q.e[sd < 0 ? 0 : 1],
            H = o => Math.max(top - (o - 9) * 0.08, sol(s, sd * o) + 0.12),
            ft = (o, d) => {
              const h = H(o),
                w = 3.2 + 1.8 * Math.max(h - sol(s + d * 8, sd * o), 0);
              return pt(s + d * w, sd * o, Math.min(sol(s + d * w, sd * o) - 0.3, h));
            };
          B(1.2, top - sol(s, sd * 9) + 0.6, 7.4, sd * 9.2, (top - 0.9 + sol(s, sd * 9) - 1.5) / 2, 0, m.via);
          for (let o = 9; o < E; o += 6) {
            const u = Math.min(o + 6, E),
              a = H(o),
              b = H(u);
            chem([
              pt(s - 2.5, sd * o, a + 0.04),
              pt(s + 2.5, sd * o, a + 0.04),
              pt(s + 2.5, sd * u, b + 0.04),
              pt(s - 2.5, sd * u, b + 0.04),
            ]);
            face([pt(s - 3.2, sd * o, a), pt(s + 3.2, sd * o, a), pt(s + 3.2, sd * u, b), pt(s - 3.2, sd * u, b)], gc);
            for (const d of [-1, 1])
              face([pt(s + d * 3.2, sd * o, a), pt(s + d * 3.2, sd * u, b), ft(u, d), ft(o, d)], gc);
          }
          face([pt(s - 3.2, sd * 9, H(9)), pt(s + 3.2, sd * 9, H(9)), ft(9, 1), ft(9, -1)], [0.5, 0.48, 0.44]);
          piste([s - 2.5, sd * E], [s + 2.5, sd * E], [s + 2.5, sd * (E + 14)], [s - 2.5, sd * (E + 14)]);
          for (const d of [-1, 1])
            if (AG.ch[Math.round((s + d * 38) / DS)] & (sd < 0 ? 1 : 2)) {
              for (let o = 25; o < E + 8; o += 8)
                piste(
                  [s + d * 27, sd * o],
                  [s + d * 30, sd * o],
                  [s + d * 30, sd * (o + 8)],
                  [s + d * 27, sd * (o + 8)],
                );
              piste([s, sd * (E + 8)], [s, sd * (E + 11.5)], [s + d * 30, sd * (E + 11.5)], [s + d * 30, sd * (E + 8)]);
            }
        }
      } else {
        const w = q.l / 2,
          f0 = z - 0.9;
        for (const sd of [-1, 1]) {
          let F = 9;
          while (F < 30 && sol(s, sd * F) < f0 - (F - 6.8) / 1.8 - 0.25) F += 0.5;
          let g1 = sol(s, sd * (F + 3));
          F = Math.min(6.8 + 1.8 * Math.max(f0 - g1, 0), 32) + 1.6;
          g1 = sol(s, sd * F);
          const hh = q.h,
            lg = 1.8 * hh + 1.5,
            o = sd * (F - lg / 2);
          for (const d of [-1, 1]) B(lg, hh + 1.4, 0.5, o, g1 + (hh + 1.4) / 2 - 0.7, d * (w + 0.25), m.via);
          B(lg, 0.5, q.l + 1, o, g1 + hh + 0.25, 0, m.via);
          B(0.35, 0.7, q.l + 1.6, sd * (F - 0.17), g1 + hh + 0.65, 0, m.via);
          B(0.1, hh, q.l, sd * (F - 3.2), g1 + hh / 2, 0, m.noir);
          for (const d of [-1, 1])
            for (let k = 0; k < 4; k++)
              B(
                1.3,
                Math.max(hh * (1 - k * 0.24), 0.5) + 0.5,
                0.35,
                sd * (F + 0.5 + k * 1.2),
                g1 + Math.max(hh * (1 - k * 0.24), 0.5) / 2 - 0.25,
                d * (w + 0.45 + k * 0.3),
                m.via,
              );
          chem([
            pt(s - w, sd * (F - 3.2), g1 + 0.12),
            pt(s + w, sd * (F - 3.2), g1 + 0.12),
            pt(s + w, sd * F, g1 + 0.16),
            pt(s - w, sd * F, g1 + 0.16),
          ]);
          for (let o = F; o < 54; o += 6)
            piste([s - w, sd * o], [s + w, sd * o], [s + w, sd * (o + 6)], [s - w, sd * (o + 6)]);
          if (season !== 2)
            for (let k = 0; k < 7; k++)
              cow.push([
                s + ((k * 37 + q.s) % 47) - 23,
                sd * (42 + ((k * 53 + q.s / 25) % 46)),
                (k * 2.4 + q.s) % 6.28,
                k % 3,
              ]);
        }
      }
      const a = at(s);
      lab(
        g,
        q.k === 'p' ? trad`Pont agricole` : trad`Boviduc`,
        false,
        a.x - org.x,
        (q.k === 'p' ? z + 13.5 : z + 9.5) - org.z,
        -(a.y - org.y),
      );
    }
    if (I.length) {
      const e = mkG(P, I);
      e.setAttribute('color', new T3.Float32BufferAttribute(C, 3));
      add(e, m.bank);
    }
    if (IC.length) {
      const e = mkG(PC, IC),
        n = e.attributes.normal;
      for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
      e.setAttribute(
        'aU',
        new T3.BufferAttribute(
          new Float32Array(n.count).map((_, i) => ((i + 1) >> 1) & 1),
          1,
        ),
      );
      add(e, m.chem);
    }
    if (cow.length) {
      const pose = (d, c) => {
          put(d, c[0], c[1], sol(c[0], c[1]));
          d.rotation.y = c[2];
        },
        cc = [
          [0.93, 0.92, 0.88],
          [0.05, 0.045, 0.04],
          [0.32, 0.17, 0.09],
        ];
      for (const [geo, fx] of [
        [box(0.72, 0.82, 1.75, 0, 1.12, 0), null],
        [box(0.36, 0.42, 0.6, 0, 1.25, 1.15), null],
        [box(0.15, 0.75, 0.15, -0.24, 0.37, 0.65), null],
        [box(0.15, 0.75, 0.15, 0.24, 0.37, 0.65), null],
        [box(0.15, 0.75, 0.15, -0.24, 0.37, -0.65), null],
        [box(0.15, 0.75, 0.15, 0.24, 0.37, -0.65), null],
      ])
        inst(
          geo,
          m.betail,
          cow.length,
          (i, d) => pose(d, cow[i]),
          i => col.setRGB(...cc[cow[i][3]]),
        ).castShadow = true;
    }
  }
  // passages à niveau de la voie existante
  for (const [S] of NF.lv) {
    if (S < s0 || S >= s1) continue;
    for (const sd of [-1, 1]) {
      const o = sd * 8.6,
        S1 = S - sd * 6,
        z = Math.max(hat(S1, o), at(S).z - 0.8);
      const c = new T3.Group();
      put(c, S1, o, z);
      const B = (w, h, d, x, y, zz, mt) => {
        const q = new T3.Mesh(box(w, h, d, x, y, zz), mt);
        q.castShadow = true;
        c.add(q);
      };
      B(0.16, 4.2, 0.16, 0, 2.1, 0, m.mast);
      B(1.5, 0.24, 0.06, 0, 3.9, 0, m.isol);
      B(1, 0.42, 0.12, 0, 3, 0, m.trf);
      B(0.8, 1.2, 0.6, 0, 0.6, -sd * 1.2, m.mast);
      for (let i = 0; i < 6; i++) B(0.12, 0.16, 1, 0, 1.15, -sd * (1.3 + i), i % 2 ? m.isol : m.raye);
      g.add(c);
    }
  }
  // gare de Laval : tranchée murée, 4 voies, quais de 6 m
  {
    const A = Math.max(LS - 165, s0),
      B = Math.min(LE + 190, s1);
    if (B - A > 5) {
      for (const sd of [-1, 1]) {
        const of = s => sd * (2.25 + 4.5 * sdg(s));
        add(
          sweep(
            [
              [-1.9, -0.55],
              [-1.6, -0.2],
              [1.6, -0.2],
              [1.9, -0.55],
            ],
            A,
            B,
            6.25,
            org,
            of,
            [0, 0.12, 0.88, 1],
          ),
          m.bal,
        );
        for (const q of [-0.75, 0.75])
          add(
            sweep(
              [
                [q - 0.045, -0.2],
                [q - 0.045, 0],
                [q + 0.045, 0],
                [q + 0.045, -0.2],
              ],
              A,
              B,
              6.25,
              org,
              of,
            ),
            m.rail,
          );
        const w = [];
        for (let s = A; s < B - 0.01; s += 12.5)
          for (const q of [s, Math.min(s + 12.5, B)]) {
            const a = at(q, of(q), 5.4);
            w.push(a.x - org.x, a.z - org.z, -(a.y - org.y));
          }
        const wg = new T3.BufferGeometry();
        wg.setAttribute('position', new T3.Float32BufferAttribute(w, 3));
        g.add(new T3.LineSegments(wg, m.wire));
      }
      const po = [];
      for (let s = Math.ceil((A - 1) / 50) * 50; s < B; s += 50) po.push(s);
      inst(box(1, 0.35, 0.3, 0, 7.5, 0), m.mast, po.length, (i, d) => {
        put(d, po[i], 0, at(po[i]).z);
        d.scale.set(2 * HW(po[i]) - 0.4, 1, 1);
      });
      inst(box(0.3, 8.4, 0.3, 0, 3.4, 0), m.mast, po.length * 2, (i, d) => {
        const s = po[i >> 1];
        put(d, s, (i & 1 ? 1 : -1) * (HW(s) - 0.35), at(s).z);
      });
    }
    const Wa = Math.max(LAV - 20, s0),
      Wb = Math.min(16110, s1);
    if (Wb - Wa > 5)
      for (const sd of [-1, 1]) {
        const P = [],
          I = [],
          n = Math.ceil((Wb - Wa) / 6.25);
        for (let i = 0; i <= n; i++) {
          const s = mix(Wa, Wb, i / n),
            W = HW(s),
            zb = at(s).z - 1,
            zt = Math.max(gnd(s, sd * 24) + 0.5, at(s).z - 0.6);
          for (const [o, z] of [
            [W, zb],
            [W, zt + 0.9],
            [W + 0.5, zt + 0.9],
            [W + 0.5, zt - 0.1],
            [W + 0.5 + Math.max(0, 20 - W), zt - 0.25],
          ]) {
            const a = at(s, sd * o);
            P.push(a.x - org.x, z - org.z, -(a.y - org.y));
          }
          if (i)
            for (let j = 0; j < 4; j++) {
              const q = (i - 1) * 5 + j;
              I.push(q, q + 5, q + 1, q + 1, q + 5, q + 6);
            }
        }
        const q = new T3.BufferGeometry();
        q.setAttribute('position', new T3.Float32BufferAttribute(P, 3));
        q.setIndex(I);
        const e = q.toNonIndexed();
        e.computeVertexNormals();
        add(e, m.wall);
      }
    const Qa = Math.max(LS, s0),
      Qb = Math.min(LE, s1);
    if (Qb - Qa > 5) {
      for (const sd of [-1, 1]) {
        add(
          sweep(
            [
              [sd * 8.45, -1],
              [sd * 8.45, 0.55],
              [sd * 14.45, 0.55],
              [sd * 15.1, 0.55],
            ],
            Qa,
            Qb,
            12.5,
            org,
            0,
          ),
          m.plat,
        ).material.side = T3.DoubleSide;
        add(
          sweep(
            [
              [sd * 8.95, 0.565],
              [sd * 9.1, 0.565],
            ],
            Qa,
            Qb,
            12.5,
            org,
            0,
          ),
          m.jau,
        );
        add(
          sweep(
            [
              [sd * 8.7, 4.7],
              [sd * 15, 4.3],
              [sd * 15, 4.55],
              [sd * 8.7, 4.95],
              [sd * 8.7, 4.7],
            ],
            Qa,
            Qb,
            12.5,
            org,
            0,
          ),
          m.red,
        ).material.side = T3.DoubleSide;
        const k = Math.floor((Qb - Qa) / 12.5);
        inst(box(0.3, 4.1, 0.3, 0, 2.5, 0), m.con, k, (i, d) =>
          put(d, Qa + 6 + i * 12.5, sd * 13.2, at(Qa + 6 + i * 12.5).z),
        );
      }
    }
    const H0 = (LS + LE) / 2;
    if (H0 >= s0 && H0 < s1) {
      const z = at(H0).z,
        zf = Math.max(gnd(H0, 24), gnd(H0, -24)) + 6.6;
      const u = (geo, mat) => {
        const q = add(geo, mat);
        put(q, H0, 0, zf);
        q.castShadow = true;
        return q;
      };
      u(box(31.5, 0.7, 44, 0, -0.35, 0), m.con);
      u(box(31, 5.4, 43, 0, 2.7, 0), m.gla);
      u(box(35, 0.6, 48, 0, 5.7, 0), m.red);
      for (const sd of [-1, 1]) {
        u(box(24, 0.6, 5, sd * 27.5, -0.3, 0), m.con);
        u(box(24, 2.9, 4.6, sd * 27.5, 1.45, 0), m.gla);
        u(box(24.4, 0.3, 5.4, sd * 27.5, 3.05, 0), m.red);
        u(
          box(5, zf - z + 2, 43, sd * 17.8, -(zf - z + 2) / 2 - 0.4 + 0, 0)
            .scale(0.16, 1, 1)
            .translate(sd * 12.45, 0, 0),
          m.con,
        );
      }
      for (const sd of [-1, 1])
        for (const t of [-15, 15]) u(box(2.6, zf - z - 0.6, 7, sd * 12.4, -(zf - z - 0.6) / 2 - 0.4, t), m.gla);
    }
  }
  for (const [a, b] of [
    [10, 270],
    [L - 330, L - 5],
  ]) {
    const A = Math.max(a, s0),
      B = Math.min(b, s1);
    if (B - A < 5) continue;
    for (const sd of [-1, 1]) {
      add(
        sweep(
          [
            [sd * 4.1, -1],
            [sd * 4.1, 0.55],
            [sd * 11, 0.55],
            [sd * 11, -1],
          ].sort((p, q) => 0),
          A,
          B,
          12.5,
          org,
          0,
        ),
        m.plat,
      ).material.side = T3.DoubleSide;
      add(
        sweep(
          [
            [sd * 4.6, 5.9],
            [sd * 12, 6.7],
            [sd * 12, 7],
            [sd * 4.6, 6.3],
            [sd * 4.6, 5.9],
          ],
          A,
          B,
          12.5,
          org,
          0,
        ),
        m.red,
      ).material.side = T3.DoubleSide;
      const k = Math.floor((B - A) / 18);
      inst(box(0.35, 6, 0.35, 0, 3.2, 0), m.con, k, (i, d) => put(d, A + 9 + i * 18, sd * 8.6, at(A + 9 + i * 18).z));
    }
  }
  // panneaux
  for (const x of J.x)
    if (x[0] >= s0 && x[0] < s1 && x[3] !== 2 && x[2] !== 'cut' && !x[4]) {
      const a = at(x[0]);
      lab(g, rue(x[1]), x[3] <= 1, a.x - org.x, (x[2] === 'over' ? a.z + 15 : a.z + 11) - org.z, -(a.y - org.y));
    }
  if (ci % 4 === 0) {
    const dn = new Set();
    for (const [q, a, b] of pr_)
      if (q.k <= 1 && /^(A-|Autoroute 4|Route)/.test(q.name) && !dn.has(q.name)) {
        const i = (a + b) >> 1;
        if (Math.abs(q.off[i]) > 1500) continue;
        dn.add(q.name);
        lab(g, rue(q.name), true, q.x[i] - org.x, q.h[i] + 13 - org.z, -(q.y[i] - org.y));
      }
  }
  // ancien tracé
  return g;
}
{
  const l = {};
  for (const x of J.x) {
    if (l[x[1]] != null && x[0] - l[x[1]] < 1100) x[4] = 1;
    else l[x[1]] = x[0];
  }
}
const LT = new Map();
const PLC = [
  ['Mont Royal', 45.5048, -73.5874, 260],
  ['Fleuve Saint-Laurent', 45.476, -73.538, 40],
  ['Canal de Lachine', 45.4835, -73.5655, 45],
  ['Griffintown', 45.4895, -73.563, 90],
  ['Centre-ville de Montréal', 45.5025, -73.569, 230],
  ['Rivière des Prairies', 45.5445, -73.6925, 40],
  ['Laval', 45.557, -73.73, 90],
  ['Rivière des Mille Îles', 45.6035, -73.812, 40],
  ['Boisbriand', 45.613, -73.839, 80],
  ['Sainte-Thérèse', 45.639, -73.828, 80],
  ['Aéroport de Mirabel', 45.6795, -74.0387, 90],
  ['Mirabel', 45.65, -74.085, 80],
  ['Saint-André-d’Argenteuil', 45.565, -74.335, 70],
  ['Rivière des Outaouais', 45.553, -74.39, 40],
  ['Carillon', 45.568, -74.376, 70],
  ['Pointe-Fortune', 45.559, -74.383, 60],
  ['Vankleek Hill', 45.519, -74.65, 70],
  ['Casselman', 45.315, -75.088, 70],
  ['Limoges', 45.334, -75.25, 70],
  ['Centre-ville d’Ottawa', 45.4215, -75.693, 180],
].map(p => {
  const x = (p[2] + 74.6) * 111320 * Math.cos((45.5 * Math.PI) / 180),
    y = (p[1] - 45.5) * 111195;
  return { n: dico(p[0]), x, y, h: Math.max(el(x, y), 0) + p[3] };
});
const plG = new T3.Group();
sc.add(plG);
function lab(g, t, big, x, y, z) {
  let e = LT.get(t + big);
  if (!e) {
    const c = document.createElement('canvas'),
      q = c.getContext('2d'),
      f = '600 44px Overpass,"Segoe UI",sans-serif';
    q.font = f;
    c.width = Math.ceil(q.measureText(t).width) + 44;
    c.height = 70;
    q.font = f;
    q.fillStyle = big ? '#0d5c3f' : '#20343b';
    if (big === 2) {
      q.shadowColor = 'rgba(0,14,20,.95)';
      q.shadowBlur = 9;
      q.lineWidth = 5;
      q.strokeStyle = 'rgba(6,24,30,.75)';
      q.textBaseline = 'middle';
      q.strokeText(t, 22, 38);
    } else {
      q.beginPath();
      q.roundRect(1, 1, c.width - 2, 68, 12);
      q.fill();
      q.strokeStyle = '#fff';
      q.lineWidth = 3;
      q.beginPath();
      q.roundRect(5, 5, c.width - 10, 60, 9);
      q.stroke();
    }
    q.fillStyle = '#fff';
    q.textBaseline = 'middle';
    q.fillText(t, 22, 38);
    const tx = new T3.CanvasTexture(c);
    tx.colorSpace = T3.SRGBColorSpace;
    e = {
      m: new T3.SpriteMaterial({
        map: tx,
        sizeAttenuation: false,
        fog: false,
        toneMapped: false,
        transparent: true,
        depthTest: false,
      }),
      r: c.width / 70,
    };
    LT.set(t + big, e);
  }
  const p = new T3.Sprite(e.m);
  p.position.set(x, y, z);
  const k = big === 2 ? 0.034 : big ? 0.036 : 0.027;
  p.scale.set(k * e.r, k, 1);
  p.userData = { lab: 1, big, k, r: e.r };
  p.center.set(0.5, 0);
  p.layers.set(1);
  g.add(p);
  return p;
}
const gLamp = merge([
  box(0.18, 10, 0.18, 0, 5, 0),
  box(0.14, 0.14, 2.6, 0, 10, 1.2),
  box(0.3, 0.12, 0.8, 0, 9.95, 2.4),
]);

const frus = (l0, l1, w0, w1, y0, y1, cx0, cx1, c) => {
  const g = new T3.BoxGeometry(1, 1, 1).toNonIndexed(),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) > 0;
    p.setXYZ(
      i,
      (t ? cx1 : cx0) + (Math.sign(p.getX(i)) * (t ? l1 : l0)) / 2,
      t ? y1 : y0,
      (Math.sign(p.getZ(i)) * (t ? w1 : w0)) / 2,
    );
  }
  g.computeVertexNormals();
  return tint(g, () => c);
};
function mergeC(gs) {
  const g = merge(gs),
    n = g.attributes.position.count,
    c = new Float32Array(n * 3);
  let k = 0;
  for (const q of gs) {
    c.set(q.attributes.color.array, k);
    k += q.attributes.color.count * 3;
  }
  g.setAttribute('color', new T3.BufferAttribute(c, 3));
  return g;
}
const whl = (x, z, r) =>
  tint(new T3.CylinderGeometry(r, r, 0.26, 9).rotateX(Math.PI / 2).translate(x, r, z), () => 0.06);
const gCar = mergeC([
  frus(4.55, 4.35, 1.84, 1.72, 0.3, 0.82, 0, 0, 1),
  frus(4.35, 3.1, 1.72, 1.5, 0.82, 0.98, 0, -0.1, 0.95),
  frus(3.05, 1.75, 1.5, 1.18, 0.98, 1.46, -0.12, -0.2, 0.09),
  frus(1.74, 1.6, 1.19, 1.1, 1.46, 1.5, -0.2, -0.2, 0.95),
  ...[-1.4, 1.4].flatMap(x => [-0.8, 0.8].map(z => whl(x, z, 0.33))),
]);
const gTruck = mergeC([
  frus(12.6, 12.6, 2.5, 2.5, 1.1, 3.95, -1.9, -1.9, 1),
  frus(2.4, 1.9, 2.45, 2.3, 0.6, 3.1, 6.1, 5.95, 0.55),
  frus(0.5, 0.35, 2.2, 2, 1.8, 2.8, 7.15, 7.0, 0.08),
  frus(14.5, 14.5, 1.2, 1.2, 0.6, 1, -0.3, -0.3, 0.12),
  ...[-6.8, -5.6, 3.6, 4.6, 6.6].flatMap(x => [-1, 1].map(z => whl(x, z, 0.5))),
]);
for (const p of PLC) {
  const q = lab(plG, p.n, 2, 0, 0, 0);
  q.userData.p = p;
}

// ---------- circulation ----------
const NC = 1100,
  NTk = 260,
  carM = new T3.InstancedMesh(gCar, m.car, NC),
  trkM = new T3.InstancedMesh(gTruck, m.car, NTk),
  hlG = tint(merge([box(0.1, 0.18, 1.5, 2.35, 0.75, 0), box(0.1, 0.18, 1.5, -2.35, 0.8, 0)]), x => 1);
{
  const c = hlG.attributes.color,
    p = hlG.attributes.position;
  for (let i = 0; i < c.count; i++) p.getX(i) > 0 ? c.setXYZ(i, 1, 0.95, 0.8) : c.setXYZ(i, 1, 0.08, 0.05);
}
const litM = new T3.InstancedMesh(hlG, new T3.MeshBasicMaterial({ vertexColors: true }), NC);
for (const q of [carM, trkM, litM]) {
  q.frustumCulled = false;
  sc.add(q);
}
const CC = ['#e9e9e6', '#23282b', '#a7adb0', '#9c2323', '#2b4d74', '#d8d8d4', '#4a5054'].map(C),
  TC = ['#eceae4', '#c9ccd0', '#2f5b86', '#b3472e'].map(C);
const hs = (a, b) => {
  let h = Math.imul(a ^ (b * 374761393), 668265263);
  h = (h ^ (h >>> 13)) >>> 0;
  return (Math.imul(h, 1274126177) >>> 0) / 4294967296;
};
function traffic(O, cs, far) {
  let nc = 0,
    nt = 0;
  const c0 = Math.max(0, Math.floor((cs - far) / CL)),
    c1 = Math.floor((cs + far) / CL),
    li = [];
  for (let c = c0; c <= c1; c++)
    if (chunks.has(c))
      for (const e of rIdx.get(c) || [])
        if (e[0].k <= 3 || (e[0].k === 4 && Math.abs(c * CL - cs) < 1500)) li.push([Math.abs(c * CL + 250 - cs), e]);
  li.sort((a, b) => a[0] - b[0]);
  for (const [, [q, a, b]] of li) {
    if (nc >= NC - 2) break;
    if (!q.off || isNaN(q.off[a]) || Math.min(Math.abs(q.off[a]), Math.abs(q.off[b])) > 1800) continue;
    const v0 = [28.5, 20, 15, 15, 13][q.k],
      lanes = q.tw ? 1 : Math.min(q.ln, 4),
      sp = [74, 85, 260, 95, 240][q.k] / (q.k === 0 ? lanes / 2 : 1);
    for (const dir of q.tw ? [1, -1] : [1])
      for (let l = 0; l < (q.k <= 1 ? lanes : 1); l++) {
        const v = v0 * (1.06 - 0.07 * l) * dir,
          spc = sp * (q.k <= 1 ? lanes * 0.75 : 1),
          ph = hs(q.id + 1, l * 7 + dir) * spc,
          A = q.d[a],
          B = q.d[b];
        let i = a;
        for (let j = Math.ceil((A - ph - v * wall) / spc); ; j++) {
          const r = hs(j & 0xffff, q.id * 3 + l),
            u = j * spc + ph + v * wall + (r - 0.5) * spc * 0.6;
          if (u >= B + spc * 0.3) break;
          if (u < A || u >= B) continue;
          while (i > a && q.d[i] > u) i--;
          while (i < b - 1 && q.d[i + 1] < u) i++;
          const f = (u - q.d[i]) / (q.d[i + 1] - q.d[i]),
            h = mix(q.h[i], q.h[i + 1], f),
            of = mix(q.off[i], q.off[i + 1], f),
            ss = mix(q.s[i], q.s[i + 1], f);
          if (Math.abs(of) < 9 && !isVia(ss) && !inTun(ss) && h < at(ss).z + 4) continue;
          let dx = q.x[i + 1] - q.x[i],
            dy = q.y[i + 1] - q.y[i];
          const n = Math.hypot(dx, dy) || 1;
          dx /= n;
          dy /= n;
          const W = RW[q.ty],
            lo = q.tw ? dir * 1.9 : q.k <= 1 ? W / 2 - (W - 1.2 - q.ln * 3.7) - 1.85 - l * 3.7 + 0.0 : 0;
          dm.position.set(
            mix(q.x[i], q.x[i + 1], f) + dy * lo - O.x,
            h - O.z + 0.05,
            -(mix(q.y[i], q.y[i + 1], f) - dx * lo - O.y),
          );
          dm.rotation.set(
            0,
            Math.atan2(dy, dx) + (dir < 0 ? Math.PI : 0),
            Math.atan2(q.h[i + 1] - q.h[i], q.d[i + 1] - q.d[i]) * dir,
          );
          dm.scale.set(1, 1, 1);
          dm.updateMatrix();
          if (q.k <= 1 && l === 0 && r < 0.24 && nt < NTk) {
            trkM.setMatrixAt(nt, dm.matrix);
            trkM.setColorAt(nt++, TC[((r * 160) | 0) % 4]);
          } else if (nc < NC) {
            litM.setMatrixAt(nc, dm.matrix);
            carM.setMatrixAt(nc, dm.matrix);
            carM.setColorAt(nc++, CC[((r * 997) | 0) % 7]);
          }
        }
      }
  }
  carM.count = litM.count = nc;
  trkM.count = nt;
  litM.visible = nightF > 0.05;
  for (const q of [carM, trkM, litM]) {
    q.instanceMatrix.needsUpdate = true;
    if (q.instanceColor) q.instanceColor.needsUpdate = true;
  }
  window.__nc = [nc, nt];
}

// ---------- train ----------
// rame aux formes du TGV M, couleurs d'Alto : 202 m, 2,90 m de large, 4,32 m de haut, 2 motrices de 18 m,
// 2 modules techniques de 3 m, 9 voitures (cotes : Railvolution, Wikipédia ; formes : photos fournies par Alex)
function leafPath(g, x, y, s) {
  const H = [
    [0, -1],
    [0.17, -0.68],
    [0.36, -0.77],
    [0.29, -0.35],
    [0.55, -0.62],
    [0.62, -0.45],
    [0.93, -0.5],
    [0.82, -0.2],
    [0.98, -0.08],
    [0.5, 0.3],
    [0.56, 0.48],
    [0.06, 0.42],
    [0.045, 0.42],
    [0.05, 0.95],
  ];
  g.beginPath();
  H.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](x + p[0] * s, y + p[1] * s));
  for (let i = H.length - 1; i > 0; i--) g.lineTo(x - H[i][0] * s, y + H[i][1] * s);
  g.closePath();
  g.fill();
}
let PEINT = null; // peinture partagée par les deux rames
function mkTrain() {
  const HB = [
      [1.18, 0.28],
      [1.36, 0.42],
      [1.44, 0.8],
      [1.452, 1.3],
      [1.452, 1.85],
      [1.45, 2.35],
      [1.42, 2.85],
      [1.34, 3.3],
      [1.2, 3.68],
      [0.98, 3.98],
      [0.68, 4.18],
      [0.34, 4.29],
    ],
    // section adoucie : un point de plus entre deux points relevés
    HP = HB.flatMap((p, i) => {
      if (i === HB.length - 1) return [p];
      const a = HB[Math.max(i - 1, 0)],
        b = HB[i + 1],
        c = HB[Math.min(i + 2, HB.length - 1)];
      return [
        p,
        i < 2 ? [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2] : [0, 1].map(k => (9 * (p[k] + b[k]) - a[k] - c[k]) / 16),
      ];
    }),
    sec = [...HP.map(p => [-p[0], p[1]]), [0, 4.32], ...HP.slice().reverse()],
    K = sec.length;
  const arc = [0];
  for (let i = 1; i < K; i++) arc.push(arc[i - 1] + Math.hypot(sec[i][0] - sec[i - 1][0], sec[i][1] - sec[i - 1][1]));
  const AL = arc[K - 1],
    va = arc.map(a => a / AL);
  const vy = y => {
    for (let i = 1; i <= HP.length; i++)
      if (sec[i][1] >= y) {
        const f = (y - sec[i - 1][1]) / (sec[i][1] - sec[i - 1][1]);
        return mix(va[i - 1], va[i], f);
      }
    return 0.5;
  };
  // peinture : u = longueur, v = pourtour (gauche -> toit -> droite)
  // trois images : couleur, lumière, rugosité (les vitres brillent plus que la caisse)
  let W = 0;
  const WG = matchMedia('(max-width:760px),(pointer:coarse)').matches ? 2048 : 4096,
    H = 1024,
    paint = (len, f, w = WG) => {
      W = w;
      const mk = c0 => {
          const c = document.createElement('canvas');
          c.width = W;
          c.height = H;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.fillStyle = c0;
          g.fillRect(0, 0, W, H);
          return g;
        },
        g = mk('#000'),
        e = mk('#000'),
        q = mk('rgb(0,184,0)');
      const X = z => (z / len) * W,
        side = (g, fn) => {
          fn(y => vy(y) * H, 1);
          fn(y => H - vy(y) * H, -1);
        };
      f(g, e, X, side, q);
      return [g, e, q].map((x, i) => {
        const t = new T3.CanvasTexture(x.canvas);
        t.colorSpace = i < 2 ? T3.SRGBColorSpace : T3.NoColorSpace;
        t.anisotropy = 8;
        t.flipY = false;
        return t;
      });
    };
  const rr = (g, x0, y0, x1, y1, r) => {
    const x = Math.min(x0, x1),
      y = Math.min(y0, y1);
    g.beginPath();
    g.roundRect(x, y, Math.abs(x1 - x0), Math.abs(y1 - y0), r);
    g.fill();
  };
  const { caisse: PRL, filets: RED, bande: INK, feuille: FEU, grille, toit } = REG.livree;
  const JUPE = '#3a4347',
    VITRE = 'rgb(0,46,0)',
    LM = 18, // motrice
    LG = 3, // module technique entre la motrice et la première voiture
    LC = (202 - 2 * LM - 2 * LG) / 9; // voiture
  // gabarit du nez, relevé sur photo : face haute et franche, capot, pare-brise, front arrondi
  const lit = (T, z) => {
    let i = 1;
    while (i < T.length - 1 && T[i][0] < z) i++;
    const [a, b] = [T[i - 1], T[i]],
      d = k => {
        const q = T[Math.max(k - 1, 0)],
          w = T[Math.min(k + 1, T.length - 1)];
        return (w[1] - q[1]) / (w[0] - q[0]);
      },
      l = b[0] - a[0],
      t = clamp((z - a[0]) / l, 0, 1),
      u = 1 - t;
    return a[1] * u * u * (1 + 2 * t) + b[1] * t * t * (3 - 2 * t) + l * t * u * (d(i - 1) * u - d(i) * t);
  };
  const HAUT = [
      [0, 1.9],
      [0.5, 2.06],
      [1.2, 2.3],
      [1.8, 2.6],
      [2.6, 3.14],
      [3.4, 3.62],
      [4.2, 3.98],
      [5, 4.21],
      [5.8, 4.31],
      [6.6, 4.32],
      [8, 4.32],
    ],
    LARG = [
      [0, 0.66],
      [0.5, 0.75],
      [1.2, 0.86],
      [2, 0.935],
      [3, 0.98],
      [4.2, 1],
      [9, 1],
    ];
  // [x, y] d'un point de la section (x0, y0 du profil courant) à z du bout du nez
  const nez = (z, x0, y0) => {
    const ty = (y0 - 0.28) / 4.04;
    if (z >= 7) return [x0, y0];
    const f = z < 0.55 ? Math.sqrt(Math.max(1 - (1 - z / 0.55) ** 2, 0)) : 1,
      top = lit(HAUT, z),
      bt = mix(0.55, 0.28, clamp(z / 2.2, 0, 1)),
      y = bt + Math.pow(ty, mix(0.86, 1, clamp(z / 5, 0, 1))) * (top - bt),
      // la cabine est un peu rentrée au-dessus des épaules
      ep = 1 - 0.07 * clamp((y - 2.15) / 0.5, 0, 1) * clamp((z - 1.2) / 1.2, 0, 1) * clamp((5.9 - z) / 1.6, 0, 1);
    return [x0 * lit(LARG, z) * f * ep, mix(0.66 + 1.05 * ty, y, f)];
  };
  // sur l'arrondi du bout, la peinture avance avec l'angle et non avec z : pas de détail écrasé
  const RB = 0.55,
    uDe = z => (z < RB ? (RB * Math.acos(1 - z / RB)) / 1.5708 : z),
    zDe = u => (u < RB ? RB * (1 - Math.cos((u / RB) * 1.5708)) : u);
  const base = (g, X, side, len, moteur) => {
    g.fillStyle = PRL;
    g.fillRect(0, 0, W, H);
    g.fillStyle = toit;
    const x0 = moteur ? X(6.8) : 0;
    g.fillRect(x0, vy(3.72) * H, W, H - 2 * vy(3.72) * H);
    side(g, Y => {
      const x1 = moteur ? X(6.6) : 0;
      g.fillStyle = JUPE;
      rr(g, x1, Y(0.28), W, Y(0.7), 0);
      g.fillStyle = RED;
      rr(g, x1, Y(0.7), W, Y(0.76), 0);
      g.fillStyle = 'rgba(0,0,0,.35)';
      rr(g, x0, Y(3.7), W, Y(3.72), 0);
    });
  };
  // vue de face (x, y en mètres) projetée sur le nez : masque, pare-brise, phares, capot d'attelage
  const PF = 220,
    toileV = (l, h) => {
      const c = document.createElement('canvas');
      c.width = l;
      c.height = h;
      return c.getContext('2d', { willReadFrequently: true });
    },
    face = () => {
      const T = [toileV(3 * PF, 4.4 * PF), toileV(3 * PF, 4.4 * PF), toileV(3 * PF, 4.4 * PF)];
      for (const g of T) {
        g.translate(1.5 * PF, 4.4 * PF);
        g.scale(PF, -PF);
        g.lineJoin = g.lineCap = 'round';
      }
      const [g, e, q] = T,
        forme = (P, x = 1) => {
          // courbe fermée lissée par les milieux
          const p = new Path2D(),
            n = P.length,
            m = (a, b) => [((a[0] + b[0]) / 2) * x, (a[1] + b[1]) / 2];
          p.moveTo(...m(P[n - 1], P[0]));
          P.forEach((a, i) => p.quadraticCurveTo(a[0] * x, a[1], ...m(a, P[(i + 1) % n])));
          p.closePath();
          return p;
        },
        sym = P => [...P, ...P.map(([a, b]) => [-a, b]).reverse()],
        trait = (p, c, l) => {
          g.strokeStyle = c;
          g.lineWidth = l;
          g.stroke(p);
        };
      const masque = forme(
        sym([
          [0.3, 4.2],
          [0.66, 4.0],
          [0.88, 3.45],
          [1.02, 2.85],
          [1.17, 2.3],
          [1.2, 1.86],
          [0.92, 1.5],
          [0.4, 1.27],
        ]),
      );
      g.fillStyle = INK;
      g.fill(masque);
      q.fillStyle = 'rgb(0,100,0)';
      q.fill(masque);
      // pare-brise
      const pb = new Path2D('M-.66 3.62Q0 3.7 .66 3.62L.86 2.66Q0 2.54 -.86 2.66Z'),
        G = g.createLinearGradient(0, 2.6, 0, 3.65);
      G.addColorStop(0, '#0b1216');
      G.addColorStop(0.55, '#1f2d34');
      G.addColorStop(1, '#33454d');
      g.fillStyle = G;
      g.fill(pb);
      trait(pb, '#59666b', 0.018);
      q.fillStyle = VITRE;
      q.fill(pb);
      // phare frontal
      const fr = new Path2D('M-.42 3.84Q0 3.79 .42 3.84Q.3 4.05 0 4.06Q-.3 4.05 -.42 3.84Z');
      g.fillStyle = '#26343a';
      g.fill(fr);
      trait(fr, '#59666b', 0.014);
      q.fill(fr);
      for (const x of [g, e]) {
        x.fillStyle = x === g ? '#f4f6f4' : '#fff';
        x.beginPath();
        x.arc(0, 3.92, 0.075, 0, 7);
        x.fill();
      }
      // plis du capot et prises d'air
      trait(new Path2D('M-.93 2.6L-.55 2.32L.55 2.32L.93 2.6'), 'rgba(120,140,145,.35)', 0.012);
      g.fillStyle = '#000';
      for (const c of [-1, 1])
        for (let i = 0; i < 6; i++)
          for (let j = 0; j <= i; j++)
            g.fillRect(c * (0.42 + i * 0.045) - 0.012, 2.42 + j * 0.03 - i * 0.012, 0.026, 0.017);
      // feuille d'érable à la place du logo
      g.save();
      g.translate(0, 2.15);
      g.scale(1, -1);
      g.fillStyle = FEU;
      leafPath(g, 0, 0, 0.13);
      g.restore();
      // phares en amande
      for (const c of [-1, 1]) {
        const A = [
            [0.46, 1.8],
            [0.62, 1.95],
            [0.86, 2.1],
            [1.12, 2.16],
            [1.08, 1.94],
            [0.82, 1.76],
          ],
          p = forme(A, c),
          i = forme(
            A.map(([a, b]) => [0.8 + (a - 0.8) * 0.72, 1.94 + (b - 1.94) * 0.66]),
            c,
          );
        g.fillStyle = '#2c3a41';
        g.fill(p);
        trait(p, '#8b989c', 0.013);
        q.fill(p);
        g.fillStyle = '#9fb0b6';
        g.fill(i);
        e.fillStyle = '#23282a';
        e.fill(i);
        e.fillStyle = '#fff';
        for (const [a, b] of [
          [0.7, 1.93],
          [0.88, 1.98],
        ]) {
          e.beginPath();
          e.arc(a * c, b, 0.045, 0, 7);
          e.fill();
        }
      }
      // essuie-glace
      trait(new Path2D('M.12 2.5L-.3 3.05M.05 2.52L-.18 2.96'), '#05080a', 0.022);
      trait(new Path2D('M-.52 3.28L-.12 2.74'), '#05080a', 0.026);
      // capot d'attelage : pourtour et joint central
      trait(
        new Path2D('M-1 1.68Q0 1.76 1 1.68M-1 1.68Q-1.04 1.1 -.9 .74M1 1.68Q1.04 1.1 .9 .74M0 1.72L0 .6'),
        'rgba(0,8,6,.75)',
        0.016,
      );
      return T;
    },
    // vue de côté du nez (z, y) : jupe en vague, hublot de cabine, porte et trappes
    PC = 170,
    flanc = c => {
      const T = [toileV(8.2 * PC, 4.4 * PC), null, toileV(8.2 * PC, 4.4 * PC)],
        [g, , q] = T;
      for (const x of [g, q]) {
        x.translate(0, 4.4 * PC);
        x.scale(PC, -PC);
        x.lineJoin = 'round';
      }
      const vague = 'M8.3 .73L6.3 .73C5.6 .75 5.2 1.12 4.4 1.12C3.5 1.12 3 .74 2 .64Q1 .58 0 .6';
      g.fillStyle = JUPE;
      g.fill(new Path2D(vague + 'L0 0L8.3 0Z'));
      g.strokeStyle = RED;
      g.lineWidth = 0.06;
      g.stroke(new Path2D(vague));
      const t = (d, l = 0.014, k = 'rgba(0,10,7,.6)') => {
        g.strokeStyle = k;
        g.lineWidth = l;
        g.stroke(new Path2D(d));
      };
      // hublot en goutte
      for (const x of [g, q]) x.translate(-1.02, 0);
      const h = new Path2D(
        'M4.75 2.72Q5 3.2 5.5 3.28L5.78 3.28Q5.92 3.27 5.92 3.12L5.9 2.42Q5.88 2.26 5.7 2.3Q4.95 2.45 4.75 2.72Z',
      );
      g.fillStyle = INK;
      g.fill(h);
      g.strokeStyle = '#0a0f0e';
      g.lineWidth = 0.07;
      g.stroke(h);
      const G = g.createLinearGradient(0, 2.4, 0, 3.2);
      G.addColorStop(0, '#1a262c');
      G.addColorStop(1, '#4b5f68');
      g.save();
      g.clip(h);
      g.fillStyle = G;
      g.fillRect(5, 2.4, 0.84, 0.8);
      g.restore();
      q.fillStyle = VITRE;
      q.fill(h);
      // porte de service, trappes, main montoire
      t('M7 .8L7 3.45L7.62 3.45L7.62 .8Z', 0.022);
      t('M3.1 1.02L3.25 1.95L3.85 2L4 1.2Z M4.25 1.5h.4v.4h-.4Z M4.2 3.42h.45v.12h-.45Z');
      t('M7.1 1.2V2.4M7.52 1.2V2.4', 0.03, '#a9b3b1');
      // numéro
      g.save();
      g.translate(c > 0 ? 2.45 : 3.1, 1.5);
      g.scale(c / 100, -1 / 100);
      g.fillStyle = RED;
      g.font = '700 26px Overpass,Arial,sans-serif';
      g.fillText('1001', 0, 0);
      g.restore();
      return T;
    };
  const projette = (L, len) => {
    // chaque point de la peinture du nez va chercher sa couleur dans la vue de face puis de côté
    const F = face(),
      C = [flanc(1), flanc(-1)],
      px = g =>
        g && { d: g.getImageData(0, 0, g.canvas.width, g.canvas.height).data, w: g.canvas.width, h: g.canvas.height },
      f = F.map(px),
      k = C.map(T => T.map(px)),
      n = Math.ceil((6.85 / len) * W),
      im = L.map(g => g.getImageData(0, 0, n, H)),
      mets = (D, o, S, x, y) => {
        x = Math.round(x);
        y = Math.round(y);
        if (!S || x < 0 || y < 0 || x >= S.w || y >= S.h) return;
        const i = (y * S.w + x) * 4,
          a = S.d[i + 3] / 255;
        if (a) for (let q = 0; q < 3; q++) D[o + q] += (S.d[i + q] - D[o + q]) * a;
      };
    for (let v = 0; v < H; v++) {
      const a = (v + 0.5) / H;
      let j = 1;
      while (j < K - 1 && va[j] < a) j++;
      const t = (a - va[j - 1]) / (va[j] - va[j - 1]),
        x0 = mix(sec[j - 1][0], sec[j][0], t),
        y0 = mix(sec[j - 1][1], sec[j][1], t);
      for (let u = 0; u < n; u++) {
        const z = zDe(((u + 0.5) / W) * len),
          [x, y] = nez(z, x0, y0),
          o = (v * n + u) * 4;
        for (let i = 0; i < 3; i++) {
          mets(im[i].data, o, k[x0 < 0 ? 0 : 1][i], z * PC, (4.4 - y) * PC);
          if (z < 5.4) mets(im[i].data, o, f[i], (x + 1.5) * PF, (4.4 - y) * PF);
        }
      }
    }
    L.forEach((g, i) => g.putImageData(im[i], 0, 0));
  };
  // échancrures des bogies : la caisse est percée
  const perce = (g, X, side, z0, z1) => {
    g.fillStyle = '#000';
    g.globalCompositeOperation = 'destination-out';
    side(g, Y => {
      g.beginPath();
      const a = Y(0.2),
        b = Y(0.98),
        d = X(0.4);
      g.moveTo(X(z0) - d, a);
      g.quadraticCurveTo(X(z0), b, X(z0) + d, b);
      g.lineTo(X(z1) - d, b);
      g.quadraticCurveTo(X(z1), b, X(z1) + d, a);
      g.fill();
    });
    g.globalCompositeOperation = 'source-over';
  };
  const LV = LC - 0.55,
    [coach, mot, tech] = (PEINT ||= [
      paint(LV, (g, e, X, side, q) => {
        base(g, X, side, LV);
        side(g, (Y, s) => {
          // joints de caisse
          g.fillStyle = 'rgba(0,10,7,.45)';
          for (const z of [2.05, 3.42, 16.5]) rr(g, X(z), Y(0.76), X(z + 0.02), Y(3.7), 0);
          // baies : deux groupes par niveau, vitres séparées par de fins montants
          const baies = (z0, n, l, y0, y1) => {
            g.fillStyle = INK;
            rr(g, X(z0 - 0.07), Y(y0 - 0.07), X(z0 + n * l - 0.01), Y(y1 + 0.07), 22);
            for (let i = 0; i < n; i++) {
              const a = X(z0 + i * l),
                b = X(z0 + i * l + l - 0.08),
                G = g.createLinearGradient(a, Y(y0), b, Y(y1));
              G.addColorStop(0, '#1b272d');
              G.addColorStop(0.55, '#33434a');
              G.addColorStop(1, '#5a6d75');
              g.fillStyle = G;
              rr(g, a, Y(y0), b, Y(y1), 12);
              q.fillStyle = VITRE;
              rr(q, a, Y(y0), b, Y(y1), 12);
              e.fillStyle = (i * 7 + n + (y0 > 2 ? 2 : 0)) % 6 === 3 ? '#b98d52' : '#ffdca6';
              rr(e, a + 4, Y(y0 + 0.04), b - 4, Y(y1 - 0.04), 10);
            }
          };
          baies(3.6, 3, 1.6, 1.16, 1.84);
          baies(10.05, 4, 1.57, 1.16, 1.84);
          baies(0.55, 1, 1.35, 2.64, 3.32);
          baies(3.6, 4, 1.6, 2.64, 3.32);
          baies(10.05, 4, 1.57, 2.64, 3.32);
          // porte
          g.fillStyle = RED;
          rr(g, X(2.2), Y(0.62), X(3.3), Y(2.55), 12);
          g.fillStyle = INK;
          rr(g, X(2.52), Y(1.2), X(2.98), Y(2.36), 14);
          q.fillStyle = VITRE;
          rr(q, X(2.52), Y(1.2), X(2.98), Y(2.36), 14);
          e.fillStyle = '#ffe6bd';
          rr(e, X(2.55), Y(1.24), X(2.95), Y(2.32), 12);
          g.fillStyle = 'rgba(20,25,28,.7)';
          rr(g, X(2.74), Y(0.62), X(2.76), Y(2.55), 0);
          rr(g, X(2.2), Y(0.6), X(3.3), Y(0.64), 0);
          // afficheur de destination
          const ec = (x, t, z, y, c, k) => {
            x.save();
            x.translate(X(z), Y(y));
            x.scale(((s > 0 ? 1 : -1) * X(1)) / 100, ((s > 0 ? -1 : 1) * Math.abs(Y(2) - Y(1))) / 100);
            x.fillStyle = k;
            x.textAlign = 'center';
            x.textBaseline = 'middle';
            x.font = `700 ${c}px Overpass,Arial,sans-serif`;
            x.fillText(t, 0, 0);
            x.restore();
          };
          g.fillStyle = INK;
          rr(g, X(8.6), Y(1.62), X(9.7), Y(1.94), 8);
          for (const x of [g, e]) {
            ec(x, 'Montréal', 9.15, 1.85, 13, '#ffb03a');
            ec(x, 'Ottawa', 9.15, 1.7, 13, '#ffb03a');
          }
        });
        // toit : longues nervures, presque invisibles
        g.fillStyle = 'rgba(60,60,50,.16)';
        for (const d of [0.43, 0.47, 0.53, 0.57]) g.fillRect(X(0.8), d * H, X(LV - 1.6), 3);
        perce(g, X, side, 0, 1.75);
        perce(g, X, side, LV - 1.75, LV);
      }),
      paint(LM - 0.35, (g, e, X, side, q) => {
        base(g, X, side, LM - 0.35, 1);
        side(g, (Y, s) => {
          // flancs lisses : seulement les joints
          g.fillStyle = 'rgba(0,10,7,.5)';
          for (const z of [6.8, 17.2]) rr(g, X(z), Y(0.76), X(z + 0.025), Y(3.7), 0);
          rr(g, X(6.8), Y(3.42), X(17.2), Y(3.44), 0);
          // persiennes du toit
          for (const z of [6.95, 8.5, 10.05, 11.6, 14.7])
            for (let i = 0; i < 9; i++) {
              g.fillStyle = 'rgba(50,54,48,.62)';
              rr(g, X(z), Y(3.78 + i * 0.045), X(z + 1.4), Y(3.8 + i * 0.045), 0);
            }
          // feuille d'érable, dressée des deux côtés
          g.save();
          g.translate(X(10.6), Y(2.15));
          g.scale(X(1), Math.abs(Y(2.2) - Y(1.2)) * (s > 0 ? -1 : 1));
          g.fillStyle = FEU;
          leafPath(g, 0, 0, 1.12);
          g.restore();
        });
        projette([g, e, q], LM - 0.35);
        // fosse du pantographe
        g.fillStyle = '#23292b';
        g.fillRect(X(13.15), 0.43 * H, X(1.4), 0.14 * H);
        perce(g, X, side, 12.85, 16.65);
      }),
      paint(
        LG + 0.04,
        (g, e, X, side) => {
          base(g, X, side, LG);
          side(g, Y => {
            g.fillStyle = 'rgba(0,10,7,.45)';
            for (const [a, b, c, d] of [
              [0.35, 1.05, 0.36, 3.3],
              [2.3, 1.05, 2.31, 3.3],
              [0.35, 3.28, 2.31, 3.3],
              [0.35, 2.3, 2.31, 2.32],
              [0.35, 1.05, 2.31, 1.07],
            ])
              rr(g, X(a), Y(b), X(c), Y(d), 0);
          });
          perce(g, X, side, 1.25, 4.6);
        },
        768,
      ),
    ]);
  const pm = (t, em) =>
    new T3.MeshPhysicalMaterial({
      map: t[0],
      emissiveMap: t[1],
      roughnessMap: t[2],
      emissive: em,
      emissiveIntensity: 0.12,
      roughness: 1,
      metalness: 0,
      envMapIntensity: 0.55,
      clearcoat: 0.12,
      clearcoatRoughness: 0.55,
      alphaTest: 0.5,
      side: T3.DoubleSide,
    });
  const gl = pm(coach, 0xffffff),
    gt = pm(tech, 0),
    hd = pm(mot, 0xffffff),
    tl = pm(mot, 0xff1a10);
  hd.emissiveIntensity = 1.6;
  tl.emissiveIntensity = 1.3;
  const und = lam(0x23272a),
    stl = lam(0x8b8f91),
    gang = lam(0x2f3436),
    pn = lam(0x8d9599);
  const loft = (zs, f, len, U = z => z) => {
    const p = [],
      uv = [],
      ix = [];
    zs.forEach((z, i) => {
      const o = f(z);
      sec.forEach(([x, y], j) => {
        if (typeof o === 'function') p.push(...o(x, y), z - len / 2);
        else p.push(x * o[0], o[2] + ((y - 0.28) / 4.04) * (o[1] - o[2]), z - len / 2);
        uv.push(U(z) / len, va[j]);
        if (i < zs.length - 1 && j < K - 1) {
          const q = i * K + j;
          ix.push(q, q + 1, q + K, q + 1, q + K + 1, q + K);
        }
      });
    });
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  };
  const wheel = (x, z) => new T3.CylinderGeometry(0.46, 0.46, 0.13, 20).rotateZ(Math.PI / 2).translate(x, 0.46, z),
    bogie = z => [
      ...[-1.5, 1.5].flatMap(d => [wheel(-0.75, z + d), wheel(0.75, z + d)]),
      box(2.1, 0.22, 3.5, 0, 0.62, z),
      // longerons, boîtes d'essieu, ressorts et amortisseurs, visibles par les échancrures
      ...[-1.12, 1.12].flatMap(x => [
        box(0.12, 0.2, 3.3, x, 0.66, z),
        ...[-1.5, 1.5].flatMap(d => [
          box(0.18, 0.26, 0.34, x, 0.46, z + d),
          new T3.CylinderGeometry(0.09, 0.09, 0.3, 10).translate(x, 0.74, z + d * 0.72),
        ]),
        new T3.CylinderGeometry(0.2, 0.2, 0.42, 14).translate(x * 0.93, 0.9, z),
      ]),
    ];
  // fond sombre au bout de chaque caisse, pour qu'on ne voie pas à travers le jour entre caisse et soufflet
  const fond = z => {
    const s = new T3.Shape(sec.map(([x, y]) => new T3.Vector2(x * 0.96, mix(0.28, y, 0.96))));
    return new T3.ShapeGeometry(s).translate(0, 0, z);
  };
  const noir = new T3.MeshBasicMaterial({ color: 0x0b0e10, side: T3.DoubleSide });
  const mk = (len, kind) => {
    const c = new T3.Group(),
      A = (g, q) => {
        const e = new T3.Mesh(g, q);
        c.add(e);
        e.castShadow = true;
        return e;
      },
      hf = len / 2;
    if (kind === 'm') {
      const zs = Array.from({ length: 13 }, (_, i) => zDe((RB * i) / 12));
      for (let z = 0.75; z < 7.1; z += 0.25) zs.push(z);
      zs.push(11, len);
      c.userData.body = A(
        loft(zs, z => (x, y) => nez(z, x, y), len, uDe),
        hd,
      );
      // dessous caréné : il ferme la caisse sous le nez et le premier bogie
      {
        const p = [],
          x = [],
          Z = zs.filter(z => z <= 6.4);
        Z.forEach((z, i) => {
          for (const a of [-1.18, -0.6, 0, 0.6, 1.18]) {
            const [w, h] = nez(z, a, 0.28);
            p.push(w, h - 0.07 * (1 - Math.abs(a) / 1.18) * Math.min(1, z * 3), z - hf);
          }
          if (i)
            for (let j = 0; j < 4; j++) {
              const q = (i - 1) * 5 + j;
              x.push(q, q + 1, q + 5, q + 1, q + 6, q + 5);
            }
        });
        const g = new T3.BufferGeometry();
        g.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
        g.setIndex(x);
        g.computeVertexNormals();
        A(g, new T3.MeshStandardMaterial({ color: new T3.Color(JUPE), roughness: 0.6, side: T3.DoubleSide }));
      }
      A(merge([...bogie(-hf + 4.3), ...bogie(hf - 2.9), box(2.2, 0.35, 5.2, 0, 0.42, 0.9)]), und);
      A(merge([box(0.9, 0.05, 0.9, 0, 4.33, hf - 3.8)]), pn);
      // pantographe
      const P = [],
        bar = (y0, z0, y1, z1, x, t) => {
          const l = Math.hypot(y1 - y0, z1 - z0);
          P.push(
            new T3.BoxGeometry(t, t, l)
              .rotateX(-Math.atan2(y1 - y0, z1 - z0))
              .translate(x, (y0 + y1) / 2, (z0 + z1) / 2),
          );
        };
      const z0 = hf - 4.1;
      bar(4.45, z0, 4.85, z0 + 1.3, 0, 0.1);
      bar(4.85, z0 + 1.3, 5.36, z0 + 0.1, -0.16, 0.06);
      bar(4.85, z0 + 1.3, 5.36, z0 + 0.1, 0.16, 0.06);
      P.push(
        box(1.65, 0.05, 0.09, 0, 5.38, z0 - 0.05),
        box(1.65, 0.05, 0.09, 0, 5.38, z0 + 0.25),
        // cornes de l'archet, recourbées vers le bas
        ...[-1, 1].flatMap(c => [
          box(0.24, 0.045, 0.34, c * 0.93, 5.35, z0 + 0.1).translate(0, 0, 0),
          box(0.05, 0.2, 0.05, c * 1.04, 5.25, z0 + 0.1),
        ]),
        box(1.0, 0.08, 1.0, 0, 4.43, z0),
      );
      const pq = A(merge(P), pn);
      pq.userData.pan = 1;
    } else {
      // k : 0 voiture courante, -1 module technique devant, 1 derrière
      const caisse = (l, z0, mat, a, b) => {
        const q = A(
          loft(
            [0, 0.1, 0.18, l / 2, l - 0.18, l - 0.1, l],
            z => {
              const e = (z === 0 && a) || (z === l && b) ? 0.965 : 1;
              return [e, mix(0.28, 4.32, e), 0.28];
            },
            l,
          ),
          mat,
        );
        q.position.z = z0;
        return q;
      };
      if (kind === 'v') {
        caisse(len, 0, gl, 1, 1);
        A(box(2.2, 0.36, len - 5, 0, 0.42, 0), und);
      } else {
        const k = kind,
          l = len - LG;
        caisse(l, (-k * LG) / 2, gl, k > 0, k < 0);
        const t = caisse(LG, (k * l) / 2, gt, 1, 0);
        if (k > 0) t.rotation.y = Math.PI;
        A(box(2.2, 0.36, l - 5, 0, 0.42, (-k * LG) / 2), und);
        A(fond((k * l) / 2 - (k * LG) / 2), noir);
      }
    }
    return c;
  };
  const g = new T3.Group(),
    cars = [],
    lens = [LM, LC + LG, ...Array(7).fill(LC), LC + LG, LM];
  let p = 0;
  lens.forEach((l, i) => {
    const e = i === 0 || i === 10,
      c = mk(e ? l - 0.35 : l - 0.55, e ? 'm' : i === 1 ? -1 : i === 9 ? 1 : 'v');
    c.userData.off = p + l / 2;
    c.userData.rev = i === 10;
    if (i === 10) c.userData.body.material = tl;
    if (e)
      c.traverse(o => {
        if (o.userData.pan) o.visible = i === 10;
      });
    p += l;
    cars.push(c);
    g.add(c);
  });
  // intercirculations et bogies articulés entre voitures. Soufflet : même section que la caisse, un peu en retrait,
  // en accordéon, assez long pour rester engagé dans les deux voitures en courbe
  const SF = 0.94,
    soufflet = loft(
      Array.from({ length: 15 }, (_, i) => i * 0.07),
      (z, k = Math.round(z / 0.07) % 2 ? SF - 0.045 : SF) => [k, mix(0.5, 4.32, k), 0.5],
      0.98,
    );
  gang.side = T3.DoubleSide;
  cars.forEach((c, i) => {
    const e = i === 0 || i === 10,
      h = (lens[i] - (e ? 0.35 : 0.55)) / 2 - 0.06;
    c.add(new T3.Mesh(e ? fond(h) : merge([fond(h), fond(-h)]), noir));
  });
  let q = LM;
  for (let i = 1; i < 11; i++) {
    const c = new T3.Group(),
      a = new T3.Mesh(soufflet, gang);
    c.add(a);
    const b = new T3.Mesh(merge(bogie(0)), und);
    b.castShadow = true;
    // aux bouts, le bogie porte la voiture sous le joint du module, pas sous l'attelage de la motrice
    b.position.z = i === 1 ? LG + 0.2 : i === 10 ? -LG - 0.2 : 0;
    c.add(b);
    c.userData.off = q;
    c.userData.rev = false;
    q += lens[i];
    cars.push(c);
    g.add(c);
  }
  // abscisse des joints depuis l'avant : bout du nez, articulations, bout arrière
  const joints = [0];
  for (const l of lens) joints.push(joints[joints.length - 1] + l);
  g.userData = { cars, joints, len: p, gl, mats: [gl, gt, hd, tl] };
  return g;
}
const train = mkTrain(),
  onc = mkTrain();
sc.add(train, onc);
let oncS = -1e9;
// train arrêté à Laval : passe par la voie à quai
// repère du train : mêmes fonctions, en distance parcourue, tournées dans le sens de marche
const flip = a => {
    a.hx = -a.hx;
    a.hy = -a.hy;
    a.g = -a.g;
    return a;
  },
  vAt = (p, o = 0, h = 0) => (DIR > 0 ? at(p, o, h) : flip(at(L - p, -o, h))),
  vAtT = (p, o = 2.25, h = 0) => (DIR > 0 ? atT(p, o, h) : flip(atT(L - p, -o, h))),
  vVia = p => isVia(PS(p)),
  vG = (x, y, p) => gA(x, y, PS(p));
function atT(s, o = 2.25, h = 0) {
  if (!op.stop || s < LS - 170 || s > LE + 195) return at(s, o, h);
  const a = at(s, o + DIR * 4.5 * sdg(s), h),
    d = DIR * (sdg(s + 1) - sdg(s - 1)) * 2.25,
    x = a.hx + a.hy * d,
    y = a.hy - a.hx * d,
    n = Math.hypot(x, y);
  a.hx = x / n;
  a.hy = y / n;
  return a;
}

// ---------- tunnel vu à travers le sol : une coupe (parois de terre, fond, tube, copie de la rame) rendue à part, puis montrée là où le sol et les bâtiments deviennent transparents (ovM dans 07-rendu.js) ----------
const ovS = new T3.Scene(),
  ovT = new T3.Group(),
  ovR = [],
  NA = 33;
let tK = 0,
  ovA = 0;
ovS.add(ovT);
const prof = s => Math.max(gnd(s, 0) - at(s).z, 0),
  ovW = s => {
    let t = 0;
    for (let k = -3; k <= 3; k++) t += prof(clamp(s + k * 50, TM, LAV - 20));
    return 13 + (t / 7) * 0.95;
  }; // demi-largeur de la coupe : plus le tunnel est profond, plus elle est large
{
  const a0 = TM,
    a1 = LAV - 20,
    n = Math.round((a1 - a0) / 20),
    o = at(a0),
    vs =
      'attribute vec3 q;varying vec3 Q,N,P;void main(){Q=q;N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}',
    geo = (p, nr, q, x) => {
      const g = new T3.BufferGeometry();
      g.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T3.Float32BufferAttribute(nr, 3));
      g.setAttribute('q', new T3.Float32BufferAttribute(q, 3));
      g.setIndex(x);
      return g;
    },
    msh = (g, f, tr) => {
      const q = new T3.Mesh(
        g,
        new T3.ShaderMaterial({
          transparent: tr,
          depthWrite: !tr,
          side: T3.DoubleSide,
          vertexShader: vs,
          fragmentShader:
            'varying vec3 Q,N,P;float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}void main(){' +
            f +
            '}',
        }),
      );
      q.frustumCulled = false;
      ovT.add(q);
      return q;
    };
  // terre : q = (abscisse, profondeur sous le sol, 0 paroi ou 1 fond)
  {
    const p = [],
      nr = [],
      q = [],
      x = [],
      V = (c, of, z, s, d, k, u, w) => {
        p.push(c.x + c.hy * of - o.x, z - o.z, -(c.y - c.hx * of - o.y));
        nr.push(c.hy * u, w, c.hx * u);
        q.push(s, d, k);
      };
    for (let i = 0; i <= n; i++) {
      const s = a0 + ((a1 - a0) * i) / n,
        c = at(s),
        w = ovW(s),
        f = c.z - 4.5,
        l = Math.max(gnd(s, -w), f),
        r = Math.max(gnd(s, w), f);
      V(c, -w, l, s, 0, 0, 1, 0);
      V(c, -w, f, s, l - f, 0, 1, 0);
      V(c, w, r, s, 0, 0, -1, 0);
      V(c, w, f, s, r - f, 0, -1, 0);
      V(c, -w, f, s, (l + r) / 2 - f, 1, 0, 1);
      V(c, w, f, s, (l + r) / 2 - f, 1, 0, 1);
      // sous la Place Bonaventure, la voie est encore plus haute que la rue : pas de terre à montrer
      if (i && gnd(s, 0) > c.z - 3) {
        const b = i * 6;
        for (const k of [0, 2, 4]) x.push(b + k, b + k + 1, b + k - 6, b + k + 1, b + k - 5, b + k - 6);
      }
    }
    msh(
      geo(p, nr, q, x),
      `float d=Q.y+(n2(vec2(Q.x*.03,1.))-.5)*3.*step(1.,Q.y),w=n2(vec2(Q.x*.22,Q.y*.35))*.45+n2(vec2(Q.x*.7,Q.y*.9))*.35+n2(vec2(Q.x*2.,Q.y*2.))*.2;
   vec3 c=mix(vec3(.30,.21,.14),vec3(.50,.39,.27),smoothstep(1.,2.5,d));c=mix(c,vec3(.43,.43,.42),smoothstep(9.,12.,d));c*=.80+.34*w;c*=1.-.09*smoothstep(.4,.6,abs(fract(d*.09)-.5)*2.);
   float g=fwidth(Q.y)*1.1+.06,e=abs(fract(Q.y/10.+.5)-.5)*10.;if(Q.z<.5&&Q.y>5.)c=mix(c,vec3(1.),.30*(1.-smoothstep(g,g*2.,e)));
   c*=mix(1.,.55,clamp(Q.y/45.,0.,1.));if(Q.z>.5)c*=.62;gl_FragColor=vec4(c,1.);`,
      false,
    ).renderOrder = 0;
  }
  {
    const K = 18,
      p = [],
      nr = [],
      q = [],
      x = [];
    for (let i = 0; i <= n; i++) {
      const s = a0 + ((a1 - a0) * i) / n,
        c = at(s, 0, 2.6);
      for (let j = 0; j <= K; j++) {
        const t = (j / K) * 2 * Math.PI,
          u = Math.cos(t),
          w = Math.sin(t);
        p.push(c.x + c.hy * u * 7 - o.x, c.z + w * 6 - o.z, -(c.y - c.hx * u * 7 - o.y));
        nr.push(c.hy * u, w, c.hx * u);
        q.push(s, 0, 0);
        if (i && j) {
          const b = i * (K + 1) + j;
          x.push(b, b - 1, b - K - 1, b - 1, b - K - 2, b - K - 1);
        }
      }
    }
    msh(
      geo(p, nr, q, x),
      'float d=length(P),r=1.-abs(dot(normalize(N),P/d)),w=fwidth(Q.x)*1.2+.4,l=(1.-smoothstep(w,w*2.,abs(fract(Q.x/50.)-.5)*50.))*(1.-smoothstep(500.,1200.,d));gl_FragColor=vec4(.80,.95,1.,clamp(.10+.75*pow(r,2.5)+.4*l,0.,.85));',
      true,
    ).renderOrder = 2;
  }
  const mm = new Map(),
    mv = q => {
      if (!mm.has(q))
        mm.set(
          q,
          new T3.ShaderMaterial({
            side: q.side,
            uniforms: {
              t: { value: q.map || null },
              c: { value: (q.color ? q.color.clone() : C('#fff')).multiplyScalar(2.2) },
            },
            vertexShader:
              'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:
              'uniform sampler2D t;uniform vec3 c;varying vec2 u;void main(){vec3 a=c' +
              (q.map ? '*texture2D(t,u).rgb' : '') +
              ';gl_FragColor=vec4(pow(min(a,1.),vec3(.4545)),1.);}',
          }),
        );
      return mm.get(q);
    };
  for (const c of train.userData.cars) {
    c.updateMatrixWorld(true);
    const h = new T3.Group(),
      iv = c.matrixWorld.clone().invert();
    c.traverse(q => {
      if (!q.isMesh || q.isInstancedMesh || !q.visible) return;
      const e = new T3.Mesh(q.geometry, Array.isArray(q.material) ? q.material.map(mv) : mv(q.material));
      e.matrixAutoUpdate = false;
      e.matrix.multiplyMatrices(iv, q.matrixWorld);
      h.add(e);
    });
    h.userData.c = c;
    ovR.push(h);
    ovS.add(h);
  }
  ovT.userData.o = o;
}
function percee(s, O) {
  const q = PS(s),
    on = ovA > 0.01 && q > 100 && q < LAV + 900;
  ovS.visible = on;
  if (!on) return;
  const o = ovT.userData.o,
    A = ovM.uniforms.A.value;
  ovM.uniforms.k.value = ovA;
  ovT.position.set(o.x - O.x, o.z - O.z, -(o.y - O.y));
  for (let i = 0; i < NA; i++) {
    const z = clamp(q + (i - (NA >> 1)) * 90, TM, LAV - 20),
      c = at(z);
    A[i].set(c.x - O.x, gnd(z, 0) - O.z, -(c.y - O.y), ovW(z));
  }
  for (const h of ovR) {
    const c = h.userData.c;
    h.visible = c.visible && inTun(PS(s - c.userData.off));
    h.position.copy(c.position);
    h.quaternion.copy(c.quaternion);
  }
}
// rame articulée : chaque voiture va d'un joint au suivant, donc deux voisines se rejoignent toujours sur l'axe de la voie ;
// le soufflet et son bogie sont au joint, à mi-angle entre les deux voitures
function placeTrain(tr, s, o, dir, O) {
  const { cars, joints } = tr.userData,
    J_ = joints.map(d => (tr === train ? atT(s - dir * d, o) : at(s - dir * d, o))),
    nv = joints.length - 1,
    r_ = joints.map(d => devers(clamp(s - dir * d, 0, L))),
    // direction de la voiture i, dans le sens des abscisses croissantes
    D_ = joints.slice(1).map((_, i) => {
      const a = J_[i],
        b = J_[i + 1],
        l = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      return [(dir * (a.x - b.x)) / l, (dir * (a.y - b.y)) / l, (dir * (a.z - b.z)) / l];
    });
  cars.forEach((c, k) => {
    const v = k < nv,
      i = v ? k : k - nv + 1, // voiture i, ou soufflet du joint i
      q = s - dir * c.userData.off,
      a = J_[i],
      b = v ? J_[i + 1] : a,
      d = v ? D_[i] : D_[i].map((x, j) => x + D_[i - 1][j]),
      n = Math.hypot(d[0], d[1]) || 1,
      r = v ? (r_[i] + r_[i + 1]) / 2 : r_[i];
    c.visible = q > -1 && q < L;
    c.position.set((a.x + b.x) / 2 - O.x, (a.z + b.z) / 2 + Math.abs(r) * 0.75 - O.z, -((a.y + b.y) / 2 - O.y));
    c.rotation.order = 'YXZ';
    const rv = dir < 0 !== c.userData.rev;
    c.rotation.y = -Math.atan2(d[0], d[1]) + (rv ? Math.PI : 0);
    c.rotation.x = Math.atan(d[2] / n) * (rv ? -1 : 1);
    c.rotation.z = Math.atan(r) * (rv ? -1 : 1); // dévers
  });
}
// neige
const NP = 1500,
  sp = new Float32Array(NP * 3);
for (let i = 0; i < NP * 3; i++) sp[i] = Math.random();
const sng = new T3.BufferGeometry();
sng.setAttribute('position', new T3.BufferAttribute(new Float32Array(NP * 6), 3));
const snM = new T3.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }),
  snow = new T3.LineSegments(sng, snM);
snow.frustumCulled = false;
sc.add(snow);
// outardes en V
const bdG = (() => {
    const g = new T3.BufferGeometry();
    g.setAttribute(
      'position',
      new T3.Float32BufferAttribute(
        [
          0, 0, -0.55, 0.95, 0.0, 0.1, 0, 0, 0.28, 0, 0, -0.55, 0, 0, 0.28, -0.95, 0.0, 0.1, -0.09, 0, -0.95, 0.09, 0,
          -0.95, 0, 0, 0.7,
        ],
        3,
      ),
    );
    g.computeVertexNormals();
    return g;
  })(),
  bds = new T3.InstancedMesh(bdG, new T3.MeshBasicMaterial({ color: 0x2b2723, side: T3.DoubleSide }), 17);
bds.frustumCulled = false;
sc.add(bds);
const spot = new T3.SpotLight(0xfff0d8, 0, 420, 0.2, 0.7, 1.15);
sc.add(spot, spot.target);

// ---------- état ----------
const op = { stop: REG.depart.omnibus, vmax: REG.depart.vitesseMax, rel: 1 };
let S = sim(op),
  T = tAt(S, 20300),
  T0 = 0,
  play = !matchMedia('(prefers-reduced-motion:reduce)').matches,
  rate = 1,
  mode = 'chase',
  yaw = 0,
  pit = 0,
  zoom = 1,
  hour = REG.depart.heure,
  wall = 0;
let CAB = null; // jeu de conduite (cabine/), absent du site public
let vI = -1,
  vP = 0;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const RAT = REG.accelerations,
  CAMS = REG.vues;
const TAC = matchMedia('(max-width:760px),(pointer:coarse)'); // téléphone et iPad, même condition que dans page/style.css
$('crt').innerHTML = RAT.map(r => `<option value="${r}">${r}×</option>`).join('');
$('ccm').innerHTML = CAMS.map(c => `<option value="${c[0]}">${dico(c[1])}</option>`).join('');
$('sea').value = season;
$('hr').value = hour;
$('crt').onchange = e => {
  rate = +e.target.value;
  mark();
};
$('ccm').onchange = e => (e.target.value === 'cine' ? goCine(true) : setCam(e.target.value));
const menu = o => {
  $('bmen').parentNode.classList.toggle('open', o);
  $('bmen').setAttribute('aria-expanded', o);
};
$('bmen').onclick = () => menu($('bmen').getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => {
  if (e.target !== $('bmen')) menu(false);
});
const ferme = () => {
  $('pset').hidden = $('pres').hidden = true;
  for (const k of ['bset', 'bres']) $(k).setAttribute('aria-pressed', false);
};
for (const b of document.querySelectorAll('.fer')) b.onclick = ferme;
const mark = () => {
  $('play').innerHTML =
    `<svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${play ? 'M4 2h4.5v16H4zM11.5 2H16v16h-4.5z' : 'M5 2l13 8-13 8z'}"/></svg>`;
  $('play').setAttribute('aria-label', play ? trad`Pause` : trad`Rouler`);
  $('crt').value = rate;
  $('ccm').value = mode;
};
function setCam(c) {
  mode = c;
  yaw = pit = 0;
  zoom = 1;
  mark();
}
$('play').onclick = () => {
  if (T >= S.T - 0.1) T = T0;
  play = !play;
  mark();
};
addEventListener('keydown', e => {
  if (/INPUT|SELECT|BUTTON|SUMMARY/.test(e.target.tagName) || vI >= 0) return;
  if (e.key === ' ') {
    e.preventDefault();
    $('play').click();
  }
  const k = +e.key;
  if (k === 1 || k === 2) setCam(CAMS[k - 1][0]);
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    seek(cur.s + DIR * (e.key === 'ArrowRight' ? 1000 : -1000));
  }
});
const pan = (b, p, ob, op2) =>
  ($(b).onclick = () => {
    const h = !$(p).hidden;
    $(p).hidden = h;
    $(b).setAttribute('aria-pressed', !h);
    $(op2).hidden = true;
    $(ob).setAttribute('aria-pressed', false);
  });
pan('bset', 'pset', 'bres', 'pres');
pan('bres', 'pres', 'bset', 'pset');
function re() {
  const p = avi(cur.p);
  S = sim(op);
  T = tAt(S, p);
  T0 = Math.min(tDep(), T);
  results();
  strip();
}
$('svc').onchange = e => {
  op.stop = +e.target.value;
  re();
};
$('sea').onchange = e => {
  season = +e.target.value;
  for (const [k, g] of chunks) {
    kill(g);
    chunks.delete(k);
  }
  light();
};
$('hr').oninput = e => {
  hour = +e.target.value;
  light();
};
function results() {
  const a = sim(op);
  $('rT').innerHTML = fr(a.T / 60, 0) + ` <small>${trad`minutes`}</small>`;
  $('rC').textContent =
    op.stop
    ? trad`De Montréal à Ottawa, avec 5 min d’arrêt à Laval, à ${op.vmax} km/h au plus.`
    : trad`De Montréal à Ottawa, sans arrêt, à ${op.vmax} km/h au plus.`;
  let via = 0,
    sol = 0;
  for (let i = 0; i < N; i++) if (!inTun(i * DS)) R.via[i] === '1' ? via++ : sol++;
  const x = J.x.filter(x => x[2] === 'under' || x[2] === 'over').length;
  $('rtab').innerHTML = [
    [trad`Ligne en tunnel`, fr((LAV - 1022) / 1000, 1) + ' km'],
    [trad`Ligne sur viaducs et ponts`, fr((via * DS) / 1000, 1) + ' km'],
    [trad`Ligne au sol`, fr((sol * DS) / 1000, 1) + ' km'],
    [trad`Croisements de routes avec un pont`, trad`${x} sur ${J.x.length}`],
  ]
    .map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`)
    .join('');
}

// ---------- lumière ----------
let evT = 2,
  nightF = 0,
  sunI = 2,
  met = 0,
  LD = V(0, 1, 0);
const Kd = 4.3;
function light() {
  const decl = [0.38, -0.12, -0.4][season],
    lat = 0.794,
    ha = ((hour - 12.6) / 12) * Math.PI,
    se = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha),
    e = Math.asin(se),
    az = Math.atan2(
      -Math.cos(decl) * Math.sin(ha),
      Math.sin(decl) * Math.cos(lat) - Math.cos(decl) * Math.sin(lat) * Math.cos(ha),
    ),
    d = e * 57.3;
  U.sd.value.set(Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e)).normalize();
  const sd = U.sd.value,
    S3 = [sd.x, sd.y, sd.z];
  nightF = clamp((3.5 - d) / 9, 0, 1);
  U.night.value = nightF;
  const [a, b] = atmT(RE + 80, Math.max(sd.y, -0.012)),
    T = KX.map(k => Math.exp(-(k * a + KM * 1.1 * b))),
    dim = [1, 0.72, 0.8, 0.16][met],
    vis = clamp((d + 1) / 2.5, 0, 1);
  let av = [0, 0, 0],
    W = 0;
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++) {
      const h = 0.12 + i * 0.42,
        q = j * 1.047 + 0.3,
        w = Math.sin(h) * Math.cos(h),
        v = atm([Math.cos(q) * Math.cos(h), Math.sin(h), Math.sin(q) * Math.cos(h)], S3);
      for (let k = 0; k < 3; k++) av[k] += v[k] * Kd * w;
      W += w;
    }
  av = av.map(v => v / W);
  const E = T.map(t => t * Kd * vis),
    cv = [0.1, 0.3, 0.2, 0.75][met];
  av = av.map(
    (v, k) =>
      mix(
        v,
        (E[0] * 0.3 + E[1] * 0.5 + E[2] * 0.2) * Math.max(sd.y, 0.05) * 0.24 + ((av[0] + av[1] + av[2]) / 3) * 0.8,
        cv,
      ) +
      [0.014, 0.018, 0.034][k] * nightF,
  );
  const mE = Math.max(...E, 1e-4);
  if (d > -1.2) {
    LD.copy(sd);
    sun.color.setRGB(E[0] / mE, E[1] / mE, E[2] / mE);
    sunI = mE * dim;
  } else {
    LD.set(0.42, 0.62, -0.55).normalize();
    sun.color.set('#9db8e8');
    sunI = 0.16 * nightF;
  }
  const mA = Math.max(...av, 1e-4),
    al = season === 2 ? 0.75 : 0.2,
    I = Math.PI * mA * 1.65;
  amb.color.setRGB(av[0] / mA, av[1] / mA, av[2] / mA);
  amb.intensity = I;
  amb.userData.i = I;
  const gE = k => ((al * (E[k] * dim * Math.max(sd.y, 0) + Math.PI * av[k])) / I) * [1, 0.96, 0.86][k];
  amb.groundColor.setRGB(gE(0), gE(1), gE(2));
  SU.sI.value = Kd;
  SU.sun.value.setRGB(E[0] * dim, E[1] * dim, E[2] * dim);
  SU.amb.value.setRGB(...av);
  SU.cl.value.set([0.535, 0.43, 0.56, 0.25][met], SU.cl.value.y, [1, 0.95, 1, 0.8][met]);
  U.sc.value.setRGB((E[0] * dim) / Math.PI, (E[1] * dim) / Math.PI, (E[2] * dim) / Math.PI);
  U.ac.value.setRGB(...av);
  U.sky.value.setRGB(...av);
  U.win.value = season === 2 ? 1 : 0;
  X_.fog.value.set([1, 1.5, 1.7, 5.5][met], [0, 0, 0.0065, 0.0006][met], 0);
  sE.userData.gd.material.color.setRGB((gE(0) * I) / Math.PI, (gE(1) * I) / Math.PI, (gE(2) * I) / Math.PI);
  m.tree.map = season === 2 ? TS.bare : TS.dec;
  for (const t of [train, onc]) t.userData.gl.emissiveIntensity = 0.02 + nightF * 0.43;
  $('hro').textContent = Math.floor(hour) + (EN ? ':' : ' h ') + String(Math.round((hour % 1) * 60)).padStart(2, '0');
  evT = clamp(
    0.4 / Math.pow((0.22 * (E[1] * dim * Math.max(sd.y, 0) + Math.PI * av[1])) / Math.PI + 0.012, 0.86),
    1,
    5.2,
  );
  snM.color.set(season === 2 ? 0xffffff : 0xaebccb);
  snM.opacity = season === 2 ? 0.85 : 0.4;
  bakeSky();
}

// ---------- bandeau ----------
const stc = $('sc');
let sbg = null;
function strip() {
  const w = stc.clientWidth,
    h = stc.clientHeight,
    d = Math.min(devicePixelRatio || 1, 2);
  if (!w) return;
  stc.width = w * d;
  stc.height = h * d;
  sbg = document.createElement('canvas');
  sbg.width = w * d;
  sbg.height = h * d;
  const g = sbg.getContext('2d');
  g.scale(d, d);
  {
    const y = 12,
      p = s => 10 + (s / L) * (w - 20);
    g.lineCap = 'round';
    g.lineWidth = 4;
    g.strokeStyle = '#ffffff4d';
    g.beginPath();
    g.moveTo(10, y);
    g.lineTo(w - 10, y);
    g.stroke();
    g.font = '13px Overpass,sans-serif';
    for (const [s, t, a] of [
      [0, 'Montréal', 'left'],
      [(LS + LE) / 2, 'Laval', 'left'],
      [L, 'Ottawa', 'right'],
    ]) {
      g.fillStyle = '#f6f4ee';
      g.beginPath();
      g.arc(p(s), y, 4.5, 0, 7);
      g.fill();
      if (t === 'Laval' && w < 760) continue;
      g.fillStyle = '#b9c2c4';
      g.textAlign = a;
      g.fillText(t, a === 'right' ? w : t === 'Laval' ? p(s) : 0, h - 3);
    }
    return;
  }
}
function drawStrip() {
  if (!sbg) return;
  const g = stc.getContext('2d'),
    d = stc.width / stc.clientWidth;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, stc.width, stc.height);
  g.drawImage(sbg, 0, 0);
  g.scale(d, d);
  {
    const w = stc.clientWidth,
      p = s => 10 + (s / L) * (w - 20);
    g.lineCap = 'round';
    g.lineWidth = 4;
    g.strokeStyle = '#ffd23f';
    g.beginPath();
    g.moveTo(p(DIR > 0 ? 0 : L), 12);
    g.lineTo(p(cur.s), 12);
    g.stroke();
    g.fillStyle = '#ffd23f';
    g.strokeStyle = '#12262c';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(p(cur.s), 12, 8, 0, 7);
    g.fill();
    g.stroke();
    return;
  }
}
let gare = 0;
const tDep = () => (gare === 1 && op.stop ? S.tl + S.dw - 4 : 0); // heure du départ choisi
const seek = s => {
  T = tAt(S, avi(PS(clamp(s, 1, L - 1))));
  if (T < T0) T0 = 0;
  oncS = -1e9;
};
{
  const st = $('strip'),
    f = e => {
      const r = st.getBoundingClientRect();
      const k = 10;
      seek(clamp((e.clientX - r.left - k) / (r.width - 2 * k), 0, 1) * L);
    };
  st.onpointerdown = e => {
    st.setPointerCapture(e.pointerId);
    f(e);
  };
  st.onpointermove = e => {
    if (e.buttons) f(e);
  };
}
new ResizeObserver(() => {
  strip();
  drawStrip();
}).observe($('strip'));

// ---------- caméra : gestes ----------
{
  const ps = new Map();
  let pd = 0;
  const zm = z => clamp(z, mode === 'chase' ? 0.05 : 0.35, 3);
  cv.onpointerdown = e => {
    cv.setPointerCapture(e.pointerId);
    ps.set(e.pointerId, [e.clientX, e.clientY]);
  };
  cv.onpointerup = cv.onpointercancel = e => {
    ps.delete(e.pointerId);
    pd = 0;
  };
  cv.onpointermove = e => {
    const p = ps.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p[0],
      dy = e.clientY - p[1];
    ps.set(e.pointerId, [e.clientX, e.clientY]);
    if (ps.size === 2) {
      const [a, b] = [...ps.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pd) zoom = zm((zoom * pd) / d);
      pd = d;
    } else {
      yaw += dx * 0.005;
      pit = clamp(pit + dy * 0.004, -0.5, 1.1);
    }
  };
  cv.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      zoom = zm(zoom * Math.exp(e.deltaY * 0.001));
    },
    { passive: false },
  );
}

// ---------- son ----------
let au = null;
$('snd').onchange = e => {
  if (e.target.checked && !au) {
    const a = new (window.AudioContext || webkitAudioContext)(),
      b = a.createBuffer(1, a.sampleRate * 3, a.sampleRate),
      d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      l = (l + 0.03 * (Math.random() * 2 - 1)) / 1.03;
      d[i] = l * 4;
    }
    const mkS = (t, q) => {
      const s = a.createBufferSource();
      s.buffer = b;
      s.loop = true;
      const f = a.createBiquadFilter();
      f.type = t;
      f.Q.value = q;
      const g = a.createGain();
      g.gain.value = 0;
      s.connect(f).connect(g).connect(a.destination);
      s.start();
      return { f, g };
    };
    au = { a, lo: mkS('lowpass', 0.7), hi: mkS('bandpass', 0.8) };
  }
  if (au) e.target.checked ? au.a.resume() : au.a.suspend();
};
function sound(v, tun) {
  if (!au) return;
  const t = au.a.currentTime,
    k = play ? v / 89 : 0;
  au.lo.f.frequency.setTargetAtTime(90 + k * 260, t, 0.2);
  au.lo.g.gain.setTargetAtTime(k * 0.5 * (tun ? 1.7 : 1), t, 0.2);
  au.hi.f.frequency.setTargetAtTime(400 + k * 1500, t, 0.2);
  au.hi.g.gain.setTargetAtTime(k * k * 0.55 * (tun ? 1.8 : 1), t, 0.2);
}

// ---------- boucle ----------
// la rame part à quai, entière : son avant est à TR0 m du bout de la voie, et cette avance se résorbe sur 3 km (temps de parcours inchangés)
const TR0 = Math.ceil(train.userData.len) + 4,
  TRX = 3000,
  avn = p => (p < TRX ? TR0 + p * (1 - TR0 / TRX) : p),
  avi = p => (p < TRX ? Math.max(0, (p - TR0) / (1 - TR0 / TRX)) : p);
const pos = () => {
  const c = sAt(S, T);
  c.p = avn(c.s);
  c.s = PS(c.p);
  return c;
};
let tk = 0,
  cur = pos(),
  last = 0,
  fr0 = 0,
  ui = 0;
const kill = g => {
  sc.remove(g);
  if (g.userData.ch) g.userData.ch();
  g.traverse(o => {
    if (o.isInstancedMesh) o.dispose();
    else if (o.geometry && !o.isSprite) o.geometry.dispose();
  });
};
function resize() {
  const w = innerWidth,
    h = innerHeight;
  rn.setSize(w, h, false);
  mkRT();
  cam.aspect = w / h;
  const dk = CAB ? CAB.bas() : mode === 'cine' ? 0 : ($('vis').hidden ? $('dock') : $('vis')).offsetHeight;
  cam.setViewOffset(w, h, 0, dk * 0.45, w, h);
  cam.updateProjectionMatrix();
}
const lookM = new T3.Matrix4();
let lbT = 0;
const tv = new T3.Vector3();
function labels(O, lk, dt) {
  for (const q of plG.children) {
    const p = q.userData.p,
      X = p.x - O.x,
      Y = p.h - O.z,
      Z = -(p.y - O.y),
      d = Math.hypot(X, Y, Z);
    q.position.set(X, Y, Z);
    q.visible = mode !== 'cine' && mode !== 'cab' && !q.userData.hid && d > 350 && d < 9500;
    if (q.visible) {
      const k = q.userData.k * lk * clamp(1.2 - d / 14000, 0.62, 1.1);
      q.scale.set(k * q.userData.r, k, 1);
    }
  }
  if ((lbT -= dt) > 0) return;
  lbT = 0.25;
  const L_ = [],
    R_ = [];
  for (const q of plG.children) L_.push([q, q.position.x, q.position.y, q.position.z, 0]);
  for (const g of chunks.values())
    for (const q of g.children)
      if (q.userData.lab)
        L_.push([
          q,
          q.position.x + g.position.x,
          q.position.y + g.position.y,
          q.position.z + g.position.z,
          q.userData.big ? 1 : 2,
        ]);
  for (const e of L_) e.d = Math.hypot(e[1], e[2], e[3]);
  L_.sort((a, b) => a[4] - b[4] || a.d - b.d);
  const mx = [9500, 3200, 1700];
  for (const e of L_) {
    const q = e[0];
    q.userData.hid = false;
    if (e.d > mx[e[4]] || e.d < 45) {
      continue;
    }
    tv.set(e[1], e[2], e[3]).project(cam);
    if (tv.z > 1 || Math.abs(tv.x) > 1.1 || Math.abs(tv.y) > 1.1) continue;
    const k = (q.userData.k * lk) / Math.tan((cam.fov * Math.PI) / 360),
      w = ((k * q.userData.r) / cam.aspect) * 0.55,
      x = tv.x,
      y = tv.y;
    if (R_.some(b => Math.abs(b[0] - x) < b[2] + w && Math.abs(b[1] - y) < k * 1.25) || R_.length > 13)
      q.userData.hid = true;
    else R_.push([x, y, w]);
  }
}

// ---------- mode Cinéma ----------
let sh_ = null;
const SEQ = [1, 5, 0, 4, 2, 3, 0, 1, 5];
function cine(s, v, tun) {
  const at = vAt,
    atT = vAtT,
    isVia = vVia,
    gA = vG,
    a0 = sh_;
  if (!sh_ || wall - sh_.t > sh_.d || sh_.tun !== tun || s < sh_.s - 50 || s > sh_.s + Math.max(v * 30, 900)) {
    const i = (a0 ? a0.i : -1) + 1;
    let n = tun ? 8 : SEQ[i % SEQ.length];
    if (!tun && isVia(s + v * 3) && n === 3) n = 5;
    const sd = i % 2 ? 1 : -1;
    sh_ = { i, n, t: wall, s, sd, tun, d: [7.5, 7, 8.5, 6.5, 6, 8, 5.5, 6.5, 6][n] };
    if (n === 0) {
      const q = Math.min(s + Math.max(v * 3.6, 70), L - 20),
        vi = isVia(q),
        a = at(q, sd * (vi ? 16 : 9.2));
      sh_.f = { s: q, x: a.x, y: a.y, z: vi ? Math.max(gA(a.x, a.y, q) + 3, a.z - 2) : a.z + 1.15 };
    }
  }
  const H = sh_,
    k = clamp((wall - H.t) / H.d, 0, 1),
    e = k * k * (3 - 2 * k),
    n = H.n,
    to = (p, t, fov, o = {}) => ({ x: p.x, y: p.y, z: p.z, dx: t.x - p.x, dy: t.y - p.y, dz: t.z - p.z, fov, ...o }),
    fl = (p, h) => {
      p.z = Math.max(p.z, gA(p.x, p.y, s) + h);
      return p;
    };
  if (n === 0) {
    const f = H.f,
      t = atT(s - (s > f.s ? 95 : 3), 2.25, 2.1),
      d = Math.hypot(t.x - f.x, t.y - f.y);
    if (s > f.s + 240) H.d = 0;
    return to({ x: f.x, y: f.y, z: f.z }, t, clamp(2100 / Math.max(d, 1), 11, 54), {
      k: 'side',
      cs: f.s,
      dof: [Math.max(d, 4), 3.2, 0],
    });
  }
  if (n === 1) {
    const p = atT(s + mix(17, 3, e), 2.25 + H.sd * mix(6.2, 3.9, e), mix(0.95, 2.0, e)),
      t = atT(s - mix(4, 16, e), 2.25, 2.1);
    const d = Math.hypot(t.x - p.x, t.y - p.y);
    return to(fl(p, 0.7), t, mix(30, 40, e), { k: 'chase', dof: [d * 0.72, 5.5, 0] });
  }
  if (n === 2) {
    const p = atT(Math.max(s - 205 - 40 * e, 1), 2.25 + H.sd * (3 + 26 * e), 5 + 95 * e * e + 3 * e),
      t = atT(s - 60 + 160 * e, 2.25, 3);
    return to(fl(p, 3), t, 44, { k: 'heli' });
  }
  if (n === 3) {
    const p = atT(s - 50 + 30 * k, 2.25 + H.sd * 9, mix(48, 82, e)),
      t = atT(s - 50 + 30 * k + 1.5, 2.25, 0);
    return to(p, t, 46, {
      k: 'heli',
      up: [
        p.hx * Math.cos(0.35 * H.sd) - p.hy * Math.sin(0.35 * H.sd),
        p.hy * Math.cos(0.35 * H.sd) + p.hx * Math.sin(0.35 * H.sd),
      ],
    });
  }
  if (n === 4) {
    const p = atT(s - mix(31, 24, k), 2.25 + H.sd * 2.35, 1.05),
      t = atT(s + 22, 2.25 + H.sd * 1.55, 1.25);
    return to(p, t, 58, { k: 'chase', dof: [9, 2.2, 0] });
  }
  if (n === 5) {
    const p = at(clamp(s + 260 - 330 * k, 1, L - 1), H.sd * (330 + 60 * e), 58),
      t = atT(s - 85, 2.25, 2);
    return to(fl(p, 34), t, mix(23, 17, e), { k: 'heli' });
  }
  const p = at(s + mix(24, 15, e), 1.4, 2.6),
    t = atT(s - 10, 2.25, 2);
  return to(p, t, 52, { k: 'chase' });
}
function goCine(on) {
  mode = on ? 'cine' : 'chase';
  sh_ = null;
  document.body.classList.toggle('cine', on);
  if (on && !play) {
    play = true;
  }
  if (on && rate > 5) rate = 1;
  ferme();
  mark();
  resize();
}
$('xcin').onclick = () => goCine(false);
addEventListener('keydown', e => {
  if (e.key === 'Escape' && mode === 'cine') goCine(false);
  if (e.key === 'c' && vI < 0 && $('dep').hidden && !/INPUT|SELECT/.test(e.target.tagName)) goCine(mode !== 'cine');
});
$('met').onchange = e => {
  met = +e.target.value;
  light();
};

// ---------- une image : caméra, tronçons, trains, interface ----------
function frame(dt, all) {
  const at = vAt,
    atT = vAtT,
    isVia = vVia,
    gA = vG; // ici, s et cs sont des distances parcourues ; cur.s est l'abscisse
  wall += play ? dt * Math.min(rate, 5) : vI >= 0 && !calme ? dt * 0.8 : 0;
  if (CAB) CAB.pas(dt);
  else if (play) {
    T = Math.min(T + dt * rate, S.T);
    if (T >= S.T) {
      play = false;
      mark();
    }
  }
  cur = CAB ? CAB.pos() : pos();
  const s = cur.p,
    v = cur.v,
    tun = inTun(PS(s - 6));
  // caméra
  const h = atT(s, 2.25);
  let cx,
    cy,
    cz,
    dx,
    dy,
    dz,
    fov = 62,
    cs = s;
  let md = mode,
    up = null,
    dof = null,
    aer = 0;
  if (md === 'cab') {
    ({ x: cx, y: cy, z: cz, dx, dy, dz, fov } = CAB.oeil());
    aer = 1;
  } else if (md === 'cine') {
    const c = cine(s, v, tun);
    ({ x: cx, y: cy, z: cz } = c);
    dx = c.dx;
    dy = c.dy;
    dz = c.dz;
    fov = c.fov;
    up = c.up;
    dof = c.dof;
    md = c.k;
    cs = c.cs || s;
    aer = 1;
  }
  // Poursuite et Drone ; dans le tunnel, Poursuite monte d'elle-même en vue drone (tK : 0 au sol, 1 en l'air) et le tunnel se dessine par-dessus la ville
  tK = all ? +tun : clamp(tK + (tun ? dt : -dt) / REG.tunnel.montee, 0, 1);
  if (!aer) {
    const e = md === 'heli' ? 1 : tK * tK * (3 - 2 * tK);
    if (e < 1) {
      const f = atT(s - 24, 2.25, 2.5),
        D = REG.poursuite.distance * zoom,
        a = Math.atan2(f.hx, f.hy) + -0.27 + yaw + Math.sin(wall * 0.05) * 0.05,
        // entre les tours de Montréal, la caméra passe au-dessus des toits
        q = PS(s),
        vh = sm((q - 380) / 160) * (1 - sm((q - 1000) / 400)) * clamp((D - 60) / 370, 0, 1) * REG.poursuite.ville,
        p = clamp(vh + mix(REG.poursuite.pres, REG.poursuite.angle, clamp((D - 60) / 370, 0, 1)) + pit, -0.02, 1.3);
      cx = f.x + Math.sin(a) * Math.cos(p) * D;
      cy = f.y + Math.cos(a) * Math.cos(p) * D;
      cz = Math.max(f.z + Math.sin(p) * D, gA(cx, cy, s - 24) + 2.5);
      dx = f.x - cx;
      dy = f.y - cy;
      dz = f.z + 1 - cz;
      fov = 50;
      if (D > 200) md = 'heli'; // vu de loin : mêmes portées de décor et d'ombres que Drone
    }
    if (e > 0) {
      const au = mode === 'chase',
        f = at(s - 60, 0, 0),
        dp = prof(PS(clamp(s - 60, 1, L - 1))) * tK,
        D = au ? (REG.tunnel.distance + dp * 1.5) * Math.max(zoom, 0.35) : REG.drone.distance * zoom,
        a = Math.atan2(f.hx, f.hy) + Math.PI + (au ? 0.95 : 0.5) + yaw + Math.sin(wall * 0.03) * 0.25,
        p = clamp((au ? REG.tunnel.angle : REG.drone.angle + 0.3 * tK) + pit, 0.08, 1.45),
        gz = Math.max(f.z, f.gd),
        x = f.x + Math.sin(a) * Math.cos(p) * D,
        y = f.y + Math.cos(a) * Math.cos(p) * D,
        z = Math.max(gz + Math.sin(p) * D, gA(x, y, s - 60) + 25),
        f2 = at(s + (au ? -60 : 90)),
        X = f2.x - x,
        Y = f2.y - y,
        Z = gz - dp * 0.8 - z;
      if (e < 1) {
        const l = Math.hypot(dx, dy, dz),
          m = Math.hypot(X, Y, Z);
        cx = mix(cx, x, e);
        cy = mix(cy, y, e);
        cz = mix(cz, z, e);
        dx = mix(dx / l, X / m, e);
        dy = mix(dy / l, Y / m, e);
        dz = mix(dz / l, Z / m, e);
        fov = mix(fov, 52, e);
      } else {
        cx = x;
        cy = y;
        cz = z;
        dx = X;
        dy = Y;
        dz = Z;
        fov = 52;
      }
    }
    if (e > 0.5) md = 'heli';
    ovA = e;
  } else ovA = 0;
  const O = { x: cx, y: cy, z: cz };
  if (up) {
    const g = at(s);
    camV.a = Math.atan2(g.hx, g.hy);
  } else camV.a = Math.atan2(dx, dy);
  camV.x = cx;
  camV.y = cy;
  camV.f = fov;
  if ((all || (mmT -= dt) < 0) && mode !== 'cine' && !$('mmb').classList.contains('min')) {
    mmT = 0.12;
    mini();
  }
  cam.position.set(0, 0, 0);
  if (up) cam.up.set(up[0], 0, -up[1]);
  else cam.up.set(0, 1, 0);
  cam.lookAt(dx, dz, -dy);
  if (md === 'cab') CAB.tourne(cam);
  if (Math.abs(cam.fov - fov) > 0.05) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  const under = tun && (mode === 'cine' || (mode === 'cab' && !CAB.sortie(s)));
  sky.visible = !under;
  rn.setClearColor(0x020303);
  amb.intensity = under ? 0.5 : amb.userData.i;
  snow.visible = met === 3 && !under && md !== 'heli';
  if (all) lbT = 0;
  cam.updateMatrixWorld();
  backdrop(O);
  bgM.visible = !under;
  SU.cl.value.y = wall * 0.0035;
  X_.fog.value.z = at(cs).gd - 4;
  const hl_ = under ? 1 : nightF;
  spot.intensity = hl_ * 70;
  if (hl_ > 0) {
    const a = atT(s - 1, 2.25, 1.6),
      b = atT(s + 120, 2.25, 0.5);
    spot.position.set(a.x - O.x, a.z - O.z, -(a.y - O.y));
    spot.target.position.set(b.x - O.x, b.z - O.z, -(b.y - O.y));
  }
  for (const q of train.userData.mats) q.envMapIntensity = under ? 0.06 : 1;
  m.rail.envMapIntensity = under ? 0.1 : 1;
  const lk = (Math.tan((cam.fov * Math.PI) / 360) / 0.466) * (innerWidth < 600 ? 0.8 : 1);
  // tronçons
  const back = md === 'heli' ? 2500 : 1500,
    fwd = under ? 1500 : 7500,
    gs = PS(cs),
    c0 = Math.max(0, Math.floor((gs - (DIR > 0 ? back : fwd)) / CL)),
    c1 = Math.min(Math.floor((L - 1) / CL), Math.floor((gs + (DIR > 0 ? fwd : back)) / CL));
  if (all || (tk -= dt) < 0) {
    tk = 0.35;
    tiles(gs);
    solVille(gs);
  }
  let bud = all ? 99 : rate >= 20 ? 4 : 2;
  const wt = [];
  for (let c = c0; c <= c1; c++) if (!chunks.has(c) && ready(c) === true) wt.push(c);
  wt.sort((a, b) => Math.abs(a * CL - gs) - Math.abs(b * CL - gs));
  const tb = performance.now();
  for (const c of wt) {
    // au plus un bloc long par image : sinon le mouvement saccade sur téléphone
    if (!bud-- || (!all && performance.now() - tb > 6)) break;
    const _t = performance.now(),
      g = build(c);
    window.__bt = Math.max(window.__bt || 0, performance.now() - _t);
    if (CAB) CAB.decor(g);
    chunks.set(c, g);
    sc.add(g);
  }
  for (const [c, g] of chunks) {
    if (c < c0 - 2 || c > c1 + 3) {
      kill(g);
      chunks.delete(c);
      continue;
    }
    const o = g.userData.o;
    g.position.set(o.x - O.x, o.z - O.z, -(o.y - O.y));
    const gd = Math.hypot(g.position.x, g.position.y, g.position.z);
    for (const q of g.children)
      if (q.userData.loin) q.visible = gd < q.userData.loin;
      else if (q.userData.gw) q.visible = nightF > 0.05;
      else if (q.userData.lab) {
        const X = q.position.x + g.position.x,
          Y = q.position.y + g.position.y,
          Z = q.position.z + g.position.z,
          d = Math.hypot(X, Y, Z);
        q.visible =
          mode !== 'cine' && mode !== 'cab' && !q.userData.hid && d > 45 && d < (q.userData.big ? 3200 : 1700);
        if (q.visible) {
          const k = q.userData.k * lk * clamp(1.15 - d / 5000, 0.6, 1);
          q.scale.set(k * q.userData.r, k, 1);
        }
      }
  }
  carM.visible = trkM.visible = !under;
  if (!under) traffic(O, gs, md === 'heli' ? 2600 : 2200);
  else litM.visible = false;
  labels(O, lk, dt);
  // ombres
  const fs = md === 'side' || md === 'heli' ? s - 60 : md === 'chase' ? s - 45 : s + 70,
    sp_ = at(fs, 0, 0),
    SR = md === 'heli' ? 420 : 170;
  if (!under && shOn) {
    const g = (v, q) => Math.round(v / q) * q,
      X = g(sp_.x, 8) - O.x,
      Y = g(sp_.z, 8) - O.z,
      Z = -(g(sp_.y, 8) - O.y);
    sun.target.position.set(X, Y, Z);
    sun.position.set(X, Y, Z).addScaledVector(LD, 900);
    const c = sun.shadow.camera;
    if (c.right !== SR) {
      c.left = c.bottom = -SR;
      c.right = c.top = SR;
      c.updateProjectionMatrix();
    }
  }
  sun.castShadow = !under && shOn && LD.y > 0.03 && sunI > 0.05;
  // trains
  placeTrain(train, cur.s, 2.25 * DIR, DIR, O);
  percee(s, O);
  if (play && !under) {
    if (oncS < s - 1500 && s + 6500 < L - 3500 && cur.s > 19000 && (DIR > 0 || cur.s > 28000) && v > 40)
      oncS = s + 6000 + 4000 * Math.random();
    else oncS -= dt * rate * 82;
  }
  onc.visible = oncS < L - 1 && PS(oncS) > 17000 && Math.abs(oncS - cs) < 7000 && !under;
  if (onc.visible) placeTrain(onc, PS(oncS), -2.25 * DIR, -DIR, O);
  if (CAB) CAB.apres(O, s);
  if (snow.visible) {
    const p = sng.attributes.position.array,
      ox = cx % 60,
      oy = cy % 60,
      vz = season === 2 ? -2.4 : -11,
      vr = md === 'side' ? 0 : play ? v : 0,
      a_ = at(cs),
      sh = season === 2 ? 0.01 : 0.014,
      ex = (a_.hx * vr + 1.6) * sh,
      ey = a_.hy * vr * sh,
      ez = -vz * sh;
    for (let i = 0; i < NP; i++) {
      const a = ((((sp[i * 3] * 60 - ox + wall * 1.5) % 60) + 60) % 60) - 30,
        b = ((((sp[i * 3 + 1] * 24 + wall * vz - cz) % 24) + 24) % 24) - 10,
        c = ((((sp[i * 3 + 2] * 60 - oy) % 60) + 60) % 60) - 30,
        q = i * 6;
      p[q] = a;
      p[q + 1] = b;
      p[q + 2] = -c;
      p[q + 3] = a + ex + 0.03;
      p[q + 4] = b + ez + 0.03;
      p[q + 5] = -(c + ey);
    }
    sng.attributes.position.needsUpdate = true;
  }
  bds.visible = !under && season < 2 && met < 2 && nightF < 0.5 && s > 16000;
  if (bds.visible) {
    const S0 = Math.floor(s / 9000) * 9000 + 4200,
      b = at(S0),
      bx = b.x + b.hy * 170 - ((wall % 400) - 200) * 9 * b.hx,
      by = b.y - b.hx * 170 - ((wall % 400) - 200) * 9 * b.hy;
    for (let i = 0; i < 17; i++) {
      const w = (i + 1) >> 1,
        sg = i & 1 ? 1 : -1,
        lx = w * 2.6 * sg,
        ly = -w * 2.9;
      dm.position.set(
        bx + -b.hx * ly + -b.hy * lx - O.x,
        b.gd + 74 + Math.sin(wall * 0.7 + i) * 1.1 - O.z,
        -(by + -b.hy * ly + b.hx * lx - O.y),
      );
      dm.rotation.set(0, -Math.atan2(-b.hx, -b.hy) + Math.PI, 0);
      const f = Math.sin(wall * 7 + i * 0.9);
      dm.scale.set(1.1 - 0.12 * Math.abs(f), 1, 1.1);
      dm.updateMatrix();
      const e = dm.matrix.elements;
      bds.setMatrixAt(i, dm.matrix);
    }
    bds.instanceMatrix.needsUpdate = true;
  }
  sun.intensity = under ? 0 : sunI;
  if (under || !shOn) {
    sun.target.position.set(0, 0, 0);
    sun.position.copy(LD).multiplyScalar(100);
  }
  const hd_ = at(s),
    vb = play ? (Math.min(rate, 2) * v * 0.55) / 60 : 0,
    rl = (q, z) => {
      const a = atT(q, 2.25, z);
      return V(a.x - O.x, a.z - O.z, -(a.y - O.y));
    },
    st_ = md === 'side';
  present({
    O,
    under,
    snap: all,
    cine: mode === 'cine',
    dof,
    dv: st_ ? [0, 0, 0] : [hd_.hx * vb, hd_.hy * vb, hd_.g * vb],
    hT: [rl(s, 2), rl(s - train.userData.len, 2)],
  });
  sound(v, tun);
  // interface
  ui -= dt;
  if (ui < 0 || all) {
    ui = 0.1;
    const m_ = Math.floor(Math.max(T - T0, 0) / 60);
    $('cV').textContent = Math.round(v * 3.6);
    $('cS').textContent = `km ${fr(cur.s / 1000, 1)} · ${m_} min`;
    {
      const a = at(s),
        d = Math.round(a.gd - a.z);
      $('where').textContent = cur.stop
        ? trad`En gare de Laval, départ dans ${Math.ceil(cur.stop)} s`
        : zone(cur.s) + (tun && d > 5 ? trad`, à ${d} m sous terre` : '');
    }
    $('strip').setAttribute('aria-valuenow', Math.round(cur.s / 1000));
    drawStrip();
  }
}
const ZN = [
    [0, 'Montréal, Bassin Peel'],
    [TM, 'Tunnel sous Montréal'],
    [LAV, 'Laval, autoroutes 15, 440 et 13'],
    [27000, 'Boisbriand et Sainte-Thérèse'],
    [34000, 'Mirabel'],
    [58175, 'Saint-Hermas et Argenteuil'],
    [75925, 'Est ontarien, après la rivière des Outaouais'],
    [112175, 'Plaine de l’Est ontarien'],
    [160175, 'Banlieue est d’Ottawa'],
    [181175, 'Voie VIA existante, arrivée à Ottawa'],
  ],
  zone = s => {
    let r = ZN[0][1];
    for (const z of ZN) if (s >= z[0]) r = z[1];
    return dico(
      DIR > 0 ? r : r.replace('arrivée à Ottawa', 'départ d’Ottawa').replace('après la rivière', 'avant la rivière'),
    );
  };

// ---------- minimap ----------
const mmC = $('mm'),
  mg = mmC.getContext('2d'),
  MZ = [1300, 3500, 9000, 0];
let mzi = 1,
  mmT = 0,
  camV = { x: 0, y: 0, a: 0, f: 60 };
const ovC = (() => {
  const q = 12,
    w = (land.W / q) | 0,
    h = (land.H / q) | 0,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d'),
    d = g.createImageData(w, h),
    P = [
      [44, 62, 50],
      [43, 74, 48],
      [78, 98, 62],
      [104, 108, 68],
      [120, 116, 110],
      [38, 78, 100],
      [70, 92, 72],
      [112, 106, 92],
    ];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const p = P[land.d[((h - 1 - j) * q + 6) * land.W + i * q + 6]] || P[0],
        k = (j * w + i) * 4;
      d.data[k] = p[0];
      d.data[k + 1] = p[1];
      d.data[k + 2] = p[2];
      d.data[k + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  return c;
})();
const mBM = new Map();
function mTile(tx, ty) {
  const n = season === 0 ? 'ete' : 'aut',
    k = n + tx + '_' + ty;
  let v = mBM.get(k);
  if (v === undefined) {
    mBM.set(k, null);
    if (mBM.size > 70)
      for (const [q, b] of mBM) {
        if (q !== k) {
          b && b.close && b.close();
          mBM.delete(q);
          break;
        }
      }
    blob_(`pk/${n}${tx >> 1}.jpg`)
      .then(b => createImageBitmap(b, (tx & 1) * 512, ty * 512, 512, 512))
      .then(b => {
        mBM.has(k) ? mBM.set(k, b) : b.close();
      })
      .catch(() => mBM.delete(k));
  }
  return v;
}
const mBox = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
for (let i = 0; i < N; i += 8) {
  mBox.x0 = Math.min(mBox.x0, R.x[i]);
  mBox.x1 = Math.max(mBox.x1, R.x[i]);
  mBox.y0 = Math.min(mBox.y0, R.y[i]);
  mBox.y1 = Math.max(mBox.y1, R.y[i]);
}
let mP = null;
function mini() {
  const w = mmC.clientWidth,
    h = mmC.clientHeight;
  if (!w) return;
  const D = Math.min(devicePixelRatio || 1, 2);
  if (mmC.width !== Math.round(w * D) || mmC.height !== Math.round(h * D)) {
    mmC.width = Math.round(w * D);
    mmC.height = Math.round(h * D);
  }
  const a = at(cur.s),
    full = !MZ[mzi],
    m = full ? ((mBox.x1 - mBox.x0) * 1.07) / w : (MZ[mzi] * 2) / Math.min(w, h),
    cx = full ? (mBox.x0 + mBox.x1) / 2 : a.x,
    cy = full ? (mBox.y0 + mBox.y1) / 2 - 700 : a.y,
    X = x => (x - cx) / m + w / 2,
    Y = y => h / 2 - (y - cy) / m;
  mP = { m, cx, cy, w, h };
  mg.setTransform(D, 0, 0, D, 0, 0);
  mg.fillStyle = '#22352b';
  mg.fillRect(0, 0, w, h);
  mg.imageSmoothingEnabled = true;
  mg.drawImage(ovC, X(R.x0), Y(R.y0 + land.H * R.C), (land.W * R.C) / m, (land.H * R.C) / m);
  if (!full) {
    const tx0 = Math.floor((cx - (w / 2) * m - R.x0) / 5120),
      tx1 = Math.floor((cx + (w / 2) * m - R.x0) / 5120),
      ty0 = Math.floor((cy - (h / 2) * m - R.y0) / 5120),
      ty1 = Math.floor((cy + (h / 2) * m - R.y0) / 5120);
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (!TL.has(tx + ',' + ty)) continue;
        const b = mTile(tx, ty);
        if (!b) continue;
        const S = 5120 / m;
        mg.save();
        mg.translate(X(R.x0 + tx * 5120), Y(R.y0 + ty * 5120));
        mg.scale(1, -1);
        mg.drawImage(b, 0, 0, S + 0.6, S + 0.6);
        mg.globalCompositeOperation = 'lighter';
        mg.globalAlpha = 0.45;
        mg.drawImage(b, 0, 0, S + 0.6, S + 0.6);
        mg.restore();
      }
  }
  if (season === 2) {
    mg.fillStyle = 'rgba(232,240,248,.42)';
    mg.fillRect(0, 0, w, h);
  }
  // autoroutes
  if (!full) {
    mg.lineJoin = 'round';
    for (const [c, wd] of [
      ['rgba(20,26,28,.75)', 4],
      ['#ffd98a', 1.8],
    ]) {
      mg.strokeStyle = c;
      mg.lineWidth = wd;
      mg.beginPath();
      for (const q of RD) {
        if (q.k > 1) continue;
        const n = q.x.length;
        if (
          (Math.max(q.x[0], q.x[n - 1]) < cx - w * m && Math.max(q.x[0], q.x[n - 1]) + 9e3 < cx - w * m) ||
          Math.min(q.x[0], q.x[n - 1]) - 9e3 > cx + w * m
        )
          continue;
        for (let i = 0; i < n; i++) i ? mg.lineTo(X(q.x[i]), Y(q.y[i])) : mg.moveTo(X(q.x[i]), Y(q.y[i]));
      }
      mg.stroke();
    }
  }
  // tracé : parcouru en vert, tunnel en pointillé
  const st = full ? 16 : 4,
    ln = (i0, i1, c, wd, ds) => {
      mg.strokeStyle = c;
      mg.lineWidth = wd;
      mg.setLineDash(ds || []);
      mg.beginPath();
      for (let i = i0; i <= i1; i += st) mg[i === i0 ? 'moveTo' : 'lineTo'](X(R.x[i]), Y(R.y[i]));
      mg.lineTo(X(R.x[i1]), Y(R.y[i1]));
      mg.stroke();
      mg.setLineDash([]);
    },
    ic = clamp(Math.round(cur.s / DS), 0, N - 1),
    t0 = Math.round(TM / DS),
    t1 = Math.round(LAV / DS);
  mg.lineCap = 'round';
  ln(0, N - 1, 'rgba(8,20,24,.85)', full ? 5 : 7);
  ln(0, N - 1, '#fff', full ? 2.2 : 3.2);
  if (DIR > 0 ? ic > 0 : ic < N - 1) ln(DIR > 0 ? 0 : ic, DIR > 0 ? ic : N - 1, '#2fd07f', full ? 2.6 : 3.4);
  mg.lineCap = 'butt';
  ln(t0, t1, 'rgba(8,20,24,.8)', full ? 2.6 : 3.4, [4, 4]);
  for (const [s, t] of [
    [60, 'Montréal'],
    [(LS + LE) / 2, 'Laval'],
    [L - 60, 'Ottawa'],
  ]) {
    const p = at(s),
      x = X(p.x),
      y = Y(p.y);
    if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
    mg.fillStyle = '#fff';
    mg.strokeStyle = '#0b181c';
    mg.lineWidth = 2;
    mg.beginPath();
    mg.arc(x, y, full ? 4 : 5, 0, 7);
    mg.fill();
    mg.stroke();
    mg.font = '600 13px Overpass,sans-serif';
    mg.textAlign = x > w - 50 ? 'right' : x < 50 ? 'left' : 'center';
    mg.lineWidth = 3.5;
    mg.strokeStyle = 'rgba(8,20,24,.9)';
    const ty = y + (y > h - 30 ? -11 : 19);
    mg.strokeText(t, x, ty);
    mg.fillText(t, x, ty);
    mg.textAlign = 'left';
  }
  // champ de vision, puis train
  if (!full) {
    const x = X(camV.x),
      y = Y(camV.y),
      r = Math.min(w, h) * 0.34,
      f = ((camV.f * Math.PI) / 360) * 1.25,
      g = mg.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,210,63,.55)');
    g.addColorStop(1, 'rgba(255,210,63,0)');
    mg.fillStyle = g;
    mg.beginPath();
    mg.moveTo(x, y);
    mg.arc(x, y, r, camV.a - Math.PI / 2 - f, camV.a - Math.PI / 2 + f);
    mg.closePath();
    mg.fill();
  }
  mg.save();
  mg.translate(X(a.x), Y(a.y));
  mg.rotate(Math.atan2(a.hx * DIR, a.hy * DIR));
  mg.beginPath();
  mg.moveTo(0, -10);
  mg.lineTo(7, 8);
  mg.lineTo(0, 4);
  mg.lineTo(-7, 8);
  mg.closePath();
  mg.fillStyle = '#ffd23f';
  mg.strokeStyle = '#0b181c';
  mg.lineWidth = 2;
  mg.stroke();
  mg.fill();
  mg.restore();
  const bar = full ? 25000 : [500, 1000, 5000][mzi],
    bw = bar / m,
    bx = full ? w * 0.5 : 0;
  if (!full) {
    mg.fillStyle = 'rgba(8,20,24,.72)';
    mg.fillRect(6, h - 22, bw + 60, 17);
  }
  mg.fillStyle = '#fff';
  mg.fillRect(bx + 12, h - 11, bw, 2);
  mg.fillRect(bx + 12, h - 15, 1.5, 6);
  mg.fillRect(bx + 10.5 + bw, h - 15, 1.5, 6);
  mg.font = '13px Overpass,sans-serif';
  mg.fillText(bar < 1000 ? bar + ' m' : bar / 1000 + ' km', bx + 18 + bw, h - 9);
}
const mzSet = d => {
  mzi = clamp(mzi + d, 0, 3);
  $('mmb').classList.toggle('full', mzi === 3);
  $('mzp').disabled = mzi === 0;
  $('mzm').disabled = mzi === 3;
  mini();
};
$('mzp').onclick = () => mzSet(-1);
$('mzm').onclick = () => mzSet(1);
mmC.onclick = e => {
  if (!mP) return;
  const r = mmC.getBoundingClientRect(),
    x = mP.cx + (e.clientX - r.left - mP.w / 2) * mP.m,
    y = mP.cy - (e.clientY - r.top - mP.h / 2) * mP.m;
  let b = 0,
    d = 1 / 0;
  for (let i = 0; i < N; i++) {
    const q = (R.x[i] - x) ** 2 + (R.y[i] - y) ** 2;
    if (q < d) {
      d = q;
      b = i;
    }
  }
  if (vI >= 0) finVisite();
  seek(b * DS);
};
// repli direct depuis l'écran
const mmSet = (o, g) => {
  $('mmb').classList.toggle('min', !o);
  $('mmt').setAttribute('aria-expanded', o);
  $('mmt').setAttribute('aria-label', o ? trad`Replier la minimap` : trad`Ouvrir la minimap`);
  $('mmt').innerHTML = o
    ? '<svg viewBox="0 0 16 10" width="16" height="10" aria-hidden="true"><path d="M2 8l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>'
    : trad`Carte`;
  if (o) mini();
  if (g)
    try {
      localStorage.setItem('minimap', o ? '1' : '0');
    } catch (e) {}
};
$('mmt').onclick = () => mmSet($('mmb').classList.contains('min'), 1);
{
  let v = TAC.matches ? '0' : '1';
  try {
    v = localStorage.getItem('minimap') || v;
  } catch (e) {}
  mmSet(v !== '0');
}
light();
const _l = light;
results();
mark();
resize();
addEventListener('resize', resize);
for (const k of ['dock', 'vis']) new ResizeObserver(resize).observe($(k));
strip();
$('hr').addEventListener('input', () => {
  0;
});
$('sea').addEventListener('change', () => {
  0;
});
const pre = async s => {
  const v = [];
  const a = Math.max(0, Math.floor((s - (DIR > 0 ? 2500 : 7500)) / CL)),
    b = Math.min(Math.floor((L - 1) / CL), Math.floor((s + (DIR > 0 ? 7500 : 2500)) / CL));
  for (let c = a; c <= b; c++) {
    const q = ready(c);
    if (q !== true) v.push(q);
  }
  await Promise.all(v);
  for (let i = 0; i < 40; i++) {
    await tiles(s);
    if (!pend.size) break;
    await new Promise(r => setTimeout(r, 60));
  }
};
$('lm').textContent = trad`Chargement du paysage…`;
await pre(cur.s);
frame(0, true);
$('load').remove();
document.fonts && document.fonts.ready.then(strip);

// ---------- impact : terres agricoles et listes ----------
const voir = (s, z = 0.62, p = 0.25, y = 0, c = 'heli') => {
  play = false;
  setCam(c);
  zoom = z;
  pit = p;
  yaw = y;
  seek(s);
};
if (AG.st) {
  const t = AG.st,
    nb = AG.p.filter(q => q.k === 'b').length,
    np = AG.p.length - nb;
  $('agt').textContent =
    trad`La voie coupe des champs en deux sur ${fr(t.coupe, 1)} km, entre Mirabel et l’Est ontarien. ${nb} boviducs, ${np} ponts agricoles et ${fr(t.ch, 0)} km de chemins les relient. Un champ coupé est en moyenne à ${t.ap[0]} m d’un passage, contre ${t.av[0]} m avec les routes seules. La ligne occupe environ ${t.ha} ha de terres agricoles. Le tracé a été décalé de 147 m au plus pour suivre les limites de champs là où les courbes le permettent : environ un quart de terres séparées en moins.`;
  $('ags').textContent = trad`Voir les ${AG.p.length} passages agricoles`;
  $('agl').innerHTML = AG.p
    .map(
      (q, i) =>
        (i && AG.p[i - 1].z === q.z ? '' : `<h4>${dico(q.z)}</h4>`) +
        `<button data-i="${i}"><b>km ${fr(q.s / 1000, 1)}</b><span>${q.k === 'p' ? trad`Pont agricole de 5 m` : trad`Boviduc de ${q.l} m, hauteur libre ${fr(q.h, 1)} m`}</span></button>`,
    )
    .join('');
  $('agl').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (vI >= 0) finVisite();
    voir(AG.p[+b.dataset.i].s + DIR * 15);
    if (TAC.matches) ferme();
  };
} else document.querySelectorAll('.agr').forEach(e => (e.hidden = true));

// ---------- visite guidée : arrêts dans sim/visite.js ----------
const CHIFFRES = {
  finTunnel: fr(LAV / 1000, 1),
  kmTunnel: fr((LAV - 20 - TM) / 1000, 1),
  passages: AG.p.length,
  accesApres: AG.st && AG.st.ap[0],
  accesAvant: AG.st && AG.st.av[0],
  minutes: Math.round(sim({ stop: 1, vmax: 320, rel: 1 }).T / 60),
};
const rempli = t => t.replace(/\{(\w+)\}/g, (m, k) => CHIFFRES[k] ?? m);
const VIS = ARRETS.map(a => ({ ...a, s: a.s < 0 ? L + a.s : a.s, titre: rempli(dico(a.titre)), texte: rempli(dico(a.texte)) }));
async function visite(i) {
  const n = ++vP,
    a = VIS[i];
  if (vI < 0) {
    ferme();
    document.body.classList.add('vis');
    if (DIR < 0 || gare) sens(1, 0);
  }
  vI = i;
  $('vis').hidden = false;
  $('vn').textContent = trad`Arrêt ${i + 1} sur ${VIS.length} · km ${fr(a.s / 1000, 1)}`;
  $('vt').textContent = a.titre;
  $('vx').textContent = a.texte;
  $('vav').disabled = !i;
  $('vsu').textContent = i < VIS.length - 1 ? trad`Suivant` : trad`Terminer`;
  resize();
  await pre(a.s);
  if (n !== vP) return;
  voir(a.s, a.zoom, a.haut);
  frame(0, true);
}
function finVisite() {
  vP++;
  vI = -1;
  $('vis').hidden = true;
  document.body.classList.remove('vis');
  setCam('chase');
  resize();
}
$('vsu').onclick = () => {
  if (vI < VIS.length - 1) visite(vI + 1);
  else {
    finVisite();
    depOuvre();
  }
};
$('vav').onclick = () => visite(vI - 1);
$('vfin').onclick = finVisite;
addEventListener('keydown', e => {
  if (vI < 0 || !$('dep').hidden) return;
  if (e.key === 'Escape') finVisite();
  if (e.key === 'ArrowRight' && vI < VIS.length - 1) visite(vI + 1);
  if (e.key === 'ArrowLeft' && vI) visite(vI - 1);
});
$('vgn').textContent = trad`${VIS.length} arrêts, environ 3 minutes`;

// ---------- accueil : visite ou trajet ----------
let dPlay = false;
function depOuvre() {
  if (!$('dep').hidden) return;
  if (vI >= 0) finVisite();
  if (mode === 'cine') goCine(false);
  ferme();
  dPlay = play;
  play = false;
  mark();
  $('dep').hidden = false;
  $('dx').hidden = !depOuvre.fait;
  $('vgo').focus();
}
function depFerme(p) {
  if ($('dep').hidden) return;
  depOuvre.fait = true;
  $('dep').hidden = true;
  play = p;
  mark();
}
function sens(d, g) {
  DIR = d;
  gare = g;
  if (g === 1 && !op.stop) {
    op.stop = 1;
    $('svc').value = '1';
  }
  S = sim(op);
  T = T0 = 0;
  T = T0 = tDep();
  oncS = -1e9;
  cur = pos();
  results();
  strip();
}
async function depart(g, d) {
  sens(d, g);
  await pre(cur.s);
  frame(0, true);
}
const attend = async f => {
  const t = $('dtx').textContent;
  $('dep').setAttribute('aria-busy', true);
  $('dtx').textContent = trad`Chargement du paysage…`;
  try {
    await f();
  } finally {
    $('dtx').textContent = t;
    $('dep').removeAttribute('aria-busy');
  }
};
$('dtr').onclick = e => {
  const b = e.target.closest('button');
  if (b)
    attend(async () => {
      await depart(+b.dataset.g, +b.dataset.d);
      setCam('chase');
      depFerme(!calme);
      $('play').focus();
    });
};
$('vgo').onclick = () =>
  attend(async () => {
    await visite(0);
    depFerme(false);
    $('vsu').focus();
  });
$('dx').onclick = () => depFerme(dPlay);
$('bdep').onclick = depOuvre;
$('dep').addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Escape' && depOuvre.fait) depFerme(dPlay);
  if (e.key === 'Tab') {
    const f = [...$('dep').querySelectorAll('a,button')].filter(b => !b.hidden),
      a = f[0],
      z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      z.focus();
    } else if (!e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    }
  }
});
// liens qui gardent la position : page « Carte et étude » (#km=54.2) et autre langue (#km=54.2&vue=chase&sens=-1 ou #visite=3)
const garde = (q, f) => document.querySelectorAll(q).forEach(a => a.addEventListener('click', () => (a.href = a.getAttribute('href').split('#')[0] + f())));
const km_ = () => '#km=' + (cur.s / 1000).toFixed(1);
garde('.vetude', () => (depOuvre.fait ? km_() : ''));
garde('.lang', () => (vI >= 0 ? '#visite=' + (vI + 1) : depOuvre.fait ? `${km_()}&vue=${mode}&sens=${DIR}` : ''));
const lien = new URLSearchParams(location.hash.slice(1));
if (VIS[lien.get('visite') - 1]) {
  depOuvre.fait = true;
  visite(lien.get('visite') - 1);
} else if (lien.get('km') > 0) {
  depOuvre.fait = true;
  if (lien.get('sens') === '-1') sens(-1, 2);
  const c = lien.get('vue') === 'chase';
  voir(clamp(+lien.get('km') * 1000, 0, L), c ? 1 : undefined, c ? 0 : undefined, 0, c ? 'chase' : 'heli');
} else depOuvre();
if (location.hash) history.replaceState(null, '', location.pathname);

// ---------- qualité d'image : paliers [pixels par point, lissage, ombrage de contact, ombres] ; en automatique, monte et descend selon la cadence mesurée ----------
const QN = [
  [0.75, 2, 0, 0],
  [1, 2, 0, 2048],
  [1.25, 2, 1, 2048],
  [1.5, 4, 1, 2048],
  [2, 4, 1, 2048],
  [3, 2, 1, 3072],
];
// « Élevée » : tous les effets restent ; seule la densité de pixels suit la cadence
const QH = [1.75, 2, 2.3, 2.6, 3].map(p => [p, devicePixelRatio > 2 ? 2 : 4, 1, 3072]);
let QT = QN;
let qN = -1,
  qK = '',
  qV = 'a',
  qC = 5,
  qH = 0,
  qW = 9e4, // attente avant de réessayer un palier abandonné, doublée à chaque échec
  qT = [],
  qB = 0,
  q30 = false,
  qP = null,
  qF = 0,
  qR = -1; // palier à reprendre à la sortie du repos
const qCfg = n => {
  const [p, ms, ao, om] = QT[n];
  return [Math.min(p, devicePixelRatio || 1, Math.max(1, Math.sqrt(6.2e6 / (innerWidth * innerHeight)))), ms, ao, om];
};
function niveau(n) {
  const c = qCfg(n);
  qN = n;
  qT = [];
  if (String(c) === qK) return;
  qK = String(c);
  Q.ms = c[1];
  Q.ao = !!c[2];
  shOn = !!c[3];
  if (c[3] && sun.shadow.mapSize.x !== c[3]) {
    sun.shadow.mapSize.set(c[3], c[3]);
    sun.shadow.normalBias = (0.35 * c[3]) / 2048;
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
  }
  rn.setPixelRatio(c[0]);
  resize();
}
const qPas = d => {
  let n = qN + d;
  while (n > 0 && n < QT.length - 1 && String(qCfg(n)) === qK) n += d;
  return n >= 0 && n < QT.length && String(qCfg(n)) !== qK ? n : -1;
};
function qTic(raw, t) {
  if (raw >= 250 || document.hidden) {
    qT = [];
    return;
  }
  qT.push(raw);
  if (qT.length < 45) return;
  const m = qT.sort((a, b) => a - b)[22],
    rate_ = qT.filter(q => q > 25).length / 45; // part d'images manquées : la médiane seule ne voit pas les saccades
  qT = [];
  qF = m;
  if (qV === 'b') return;
  if (qP && !q30) {
    if (m > 31 && m < 36) {
      if (++qP.k >= 3 || qPas(-1) < 0) {
        q30 = true;
        qC = 5;
        qB = 0;
        const n = qP.n;
        qP = null;
        niveau(n);
        return;
      }
    } else qP = null;
  } // trois baisses sans effet, cadence collée à 30 : c'est l'appareil qui la plafonne (économie d'énergie)
  if (m > (q30 ? 40 : 25) || (!q30 && rate_ > 0.25 && (qV === 'h' || qN > 3))) {
    qB = 0;
    const n = qPas(-1);
    if (n >= 0) {
      if (qH && qC === 5) qW *= 2;
      qC = qN - 1;
      qH = t;
      if (!qP && m > 31 && m < 36) qP = { n: qN, k: 0 };
      niveau(n);
    }
  } else if (m < (q30 ? 36 : 19) && (q30 || rate_ < 0.1)) {
    if (q30 && m < 25) q30 = false;
    if (qC < 5 && t - qH > qW) qC = 5;
    if (++qB >= 3) {
      qB = 0;
      const n = qPas(1);
      if (n >= 0 && n <= qC) niveau(n);
    }
  } else qB = 0;
}
const qSet = v => {
  qV = v;
  qC = 5;
  qB = 0;
  qP = null;
  qH = 0;
  qW = 9e4;
  q30 = false;
  QT = v === 'h' ? QH : QN;
  qR = -1;
  niveau(v === 'h' ? 4 : v === 'b' ? 1 : (navigator.hardwareConcurrency || 8) <= 2 ? 1 : TAC.matches ? 3 : 4);
};
{
  let v = 'a';
  try {
    v = localStorage.getItem('qualite') || 'a';
  } catch (e) {}
  $('qlt').value = v;
  qSet($('qlt').value || 'a');
  $('qlt').onchange = e => {
    try {
      localStorage.setItem('qualite', e.target.value);
    } catch (_) {}
    qSet(e.target.value);
  };
  setInterval(() => {
    if (!$('pset').hidden)
      $('qin').textContent =
        trad`Image calculée : ${rn.domElement.width} × ${rn.domElement.height} pixels` +
        (qF ? trad`, ${fr(1000 / qF)} images/s` : '');
  }, 500);
}
// au repos (train arrêté, hors visite, aucun geste depuis 1,5 s), 10 images/s suffisent : l'appareil chauffe moins et la batterie dure plus
let geste = 0,
  repos = false,
  nImg = 0;
for (const n of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'click', 'input', 'change', 'resize'])
  addEventListener(n, () => (geste = performance.now()), { capture: true, passive: true });
const loop = t => {
  window.__noloop || requestAnimationFrame(loop);
  const avant = repos;
  repos = !play && vI < 0 && t - geste > 1500;
  // image arrêtée : belle définition tout de suite ; au premier geste, retour au palier que l'appareil tient
  if (repos !== avant && qV !== 'b') {
    if (repos) {
      qR = qN;
      if (qN < 4) niveau(4);
    } else if (qR >= 0 && qR !== qN) niveau(qR);
  }
  if (repos && t - last < 95) return;
  const raw = t - last,
    dt = Math.min(raw / 1000 || 0, 0.1);
  last = t;
  if (!repos && !avant) qTic(raw, t); // les images espacées du repos ne disent rien de la cadence
  nImg++;
  frame(dt);
};
window.__noloop || requestAnimationFrame(loop);
// commandes pour les tests et les images (atelier.py)
window.__ride = {
  pas: frame,
  // contrôle : morceaux de route, talus ou pont dessinés dans le gabarit de la voie (±4,2 m, de 0,3 à 5,6 m au-dessus du rail)
  async gabarit(c0, c1) {
    const o = [];
    for (let c = c0; c < c1; c++) {
      await ready(c);
      const g = build(c),
        O = g.userData.o,
        vu = new Set();
      for (const q of g.children) {
        if (q.material !== m.bank && q.material !== m.road && q.material !== m.chem) continue;
        const P = q.geometry.attributes.position.array,
          I = q.geometry.index ? q.geometry.index.array : null,
          n = I ? I.length : P.length / 3;
        for (let i = 0; i < n; i += 3) {
          const [A, B, C] = [0, 1, 2].map(k => (I ? I[i + k] : i + k) * 3),
            e = Math.max(
              ...[0, 2].map(k => Math.max(P[A + k], P[B + k], P[C + k]) - Math.min(P[A + k], P[B + k], P[C + k])),
            ),
            N_ = clamp(Math.ceil(e / 1.5), 2, 40);
          // triangle loin de la voie : rien à vérifier
          const X = (P[A] + P[B] + P[C]) / 3 + O.x,
            Y = O.y - (P[A + 2] + P[B + 2] + P[C + 2]) / 3;
          let s0 = (c + 0.5) * CL,
            p0;
          for (let k = 0; k < 3; k++) {
            p0 = at(s0);
            s0 = clamp(s0 + (X - p0.x) * p0.hx + (Y - p0.y) * p0.hy, 0, L - 1);
          }
          p0 = at(s0);
          if (Math.hypot(X - p0.x, Y - p0.y) > 6 + 1.5 * e) continue;
          for (let u = 0; u <= N_; u++)
            for (let v = 0; v <= N_ - u; v++) {
              const f = k => P[C + k] + ((P[A + k] - P[C + k]) * u) / N_ + ((P[B + k] - P[C + k]) * v) / N_,
                x = f(0) + O.x,
                y = O.y - f(2),
                z = f(1) + O.z;
              let s = (c + 0.5) * CL;
              for (let k = 0; k < 3; k++) {
                const p = at(s);
                s = clamp(s + (x - p.x) * p.hx + (y - p.y) * p.hy, 0, L - 1);
              }
              const p = at(s);
              if (Math.hypot(x - p.x, y - p.y) < 4.2 && z > p.z + 0.3 && z < p.z + 5.6 && !inTun(s))
                vu.add(Math.round(s / 10) * 10);
            }
        }
      }
      kill(g);
      if (vu.size) o.push([c, Math.min(...vu), Math.max(...vu), vu.size]);
    }
    return o;
  },
  joue: v => (play = !!v),
  async shot(s, n, k) {
    depFerme(true);
    seek(s);
    if (mode !== 'cine') goCine(true);
    SEQ.fill(n);
    sh_ = null;
    await pre(s);
    frame(0, true);
    sh_.t = wall - sh_.d * k;
    frame(0, true);
  },
  visite,
  VIS,
  qTic,
  qE: () => [qN, qK, qC, q30],
  nImg: () => nImg,
  qSet,
  d: () => ({ nc: window.__nc, bt: window.__bt }),
  depart,
  async go(s, c, o = {}) {
    depFerme(true);
    if (o.dir && o.dir !== DIR) sens(o.dir, o.dir > 0 ? 0 : 2);
    seek(s);
    if (c) setCam(c);
    if (o.sea != null) {
      $('sea').value = o.sea;
      $('sea').onchange({ target: $('sea') });
    }
    if (o.h) {
      hour = o.h;
      light();
    }
    if (o.yaw) yaw = o.yaw;
    if (o.pit) pit = o.pit;
    if (o.z) zoom = o.z;
    await pre(s);
    frame(0, true);
    frame(0, true);
  },
  S: () => S,
  devers,
  rame: () => train.userData.cars.slice(0, 11).map(c => [c.position.toArray(), c.quaternion.toArray()]),
  sim,
  info: () => rn.info.render,
};
})();
