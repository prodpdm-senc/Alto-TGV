'use strict';
const $ = i => document.getElementById(i),
  T3 = THREE,
  clamp = (x, mini, maxi) => (x < mini ? mini : x > maxi ? maxi : x),
  mix = (debut, fin, part) => debut + (fin - debut) * part;
// ---------- langue : français, ou anglais sous /en/ ----------
// trad`Arrêt ${i} sur ${n}` et dico('Mirabel') cherchent leur traduction dans sim/anglais.json, section « moteur »
const EN = document.documentElement.lang === 'en',
  MOTS = {"Recharger":"Reload","Chargement du relief… {0} Mo":"Loading terrain… {0} MB","Le relief n’a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.":"The terrain could not be loaded. Check your connection, then reload the page.","Ce navigateur ne peut pas afficher la 3D. Essayez-en un autre, ou activez WebGL.":"This browser cannot display 3D. Try another one, or turn on WebGL.","L’affichage 3D s’est interrompu.":"The 3D display was interrupted.","Pont agricole":"Farm overpass","Boviduc":"Cattle underpass","Pause":"Pause","Rouler":"Run","minutes":"minutes","De Montréal à Ottawa, avec 5 min d’arrêt à Laval, à {0} km/h au plus.":"From Montréal to Ottawa, with a 5 min stop at Laval, at {0} km/h at most.","De Montréal à Ottawa, sans arrêt, à {0} km/h au plus.":"From Montréal to Ottawa, non-stop, at {0} km/h at most.","Ligne en tunnel":"Line in tunnel","Ligne sur viaducs et ponts":"Line on viaducts and bridges","Ligne au sol":"Line at ground level","Croisements de routes avec un pont":"Road crossings with a bridge","{0} sur {1}":"{0} of {1}","En gare de Laval, départ dans {0} s":"At Laval station, departing in {0} s",", à {0} m sous terre":", {0} m underground","Replier la minimap":"Collapse minimap","Ouvrir la minimap":"Open minimap","Carte":"Map","Chargement du paysage…":"Loading scenery…","La voie coupe des champs en deux sur {0} km, entre Mirabel et l’Est ontarien. {1} boviducs, {2} ponts agricoles et {3} km de chemins les relient. Un champ coupé est en moyenne à {4} m d’un passage, contre {5} m avec les routes seules. La ligne occupe environ {6} ha de terres agricoles. Le tracé a été décalé de 147 m au plus pour suivre les limites de champs là où les courbes le permettent : environ un quart de terres séparées en moins.":"The line splits fields for {0} km, between Mirabel and Eastern Ontario. {1} cattle underpasses, {2} farm overpasses and {3} km of lanes reconnect them. A split field is on average {4} m from a crossing, compared with {5} m using roads alone. The line occupies about {6} ha of farmland. The route was shifted by up to 147 m to follow field edges where the curves allow it: about a quarter less land cut off.","Voir les {0} passages agricoles":"See the {0} farm crossings","Pont agricole de 5 m":"5 m wide farm overpass","Boviduc de {0} m, hauteur libre {1} m":"{0} m wide cattle underpass, {1} m clearance","Arrêt {0} sur {1} · km {2}":"Stop {0} of {1} · km {2}","Suivant":"Next","Terminer":"Finish","{0} arrêts, environ 3 minutes":"{0} stops, about 3 minutes","Image calculée : {0} × {1} pixels":"Rendered image: {0} × {1} pixels",", {0} images/s":", {0} frames/s","Poursuite":"Chase","Drone":"Drone","Cinéma":"Cinema","Mirabel":"Mirabel","Argenteuil":"Argenteuil","Est ontarien":"Eastern Ontario","Mont Royal":"Mount Royal","Fleuve Saint-Laurent":"St. Lawrence River","Canal de Lachine":"Lachine Canal","Griffintown":"Griffintown","Centre-ville de Montréal":"Downtown Montréal","Rivière des Prairies":"Rivière des Prairies","Laval":"Laval","Rivière des Mille Îles":"Rivière des Mille Îles","Boisbriand":"Boisbriand","Sainte-Thérèse":"Sainte-Thérèse","Aéroport de Mirabel":"Mirabel Airport","Saint-André-d’Argenteuil":"Saint-André-d’Argenteuil","Rivière des Outaouais":"Ottawa River","Carillon":"Carillon","Pointe-Fortune":"Pointe-Fortune","Vankleek Hill":"Vankleek Hill","Casselman":"Casselman","Limoges":"Limoges","Centre-ville d’Ottawa":"Downtown Ottawa","Montréal, Bassin Peel":"Montréal, Peel Basin","Tunnel sous Montréal":"Tunnel under Montréal","Laval, autoroutes 15, 440 et 13":"Laval, highways 15, 440 and 13","Boisbriand et Sainte-Thérèse":"Boisbriand and Sainte-Thérèse","Saint-Hermas et Argenteuil":"Saint-Hermas and Argenteuil","Est ontarien, après la rivière des Outaouais":"Eastern Ontario, past the Ottawa River","Est ontarien, avant la rivière des Outaouais":"Eastern Ontario, before the Ottawa River","Plaine de l’Est ontarien":"Eastern Ontario plain","Banlieue est d’Ottawa":"Ottawa’s eastern suburbs","Voie VIA existante, arrivée à Ottawa":"Existing VIA track, arriving in Ottawa","Voie VIA existante, départ d’Ottawa":"Existing VIA track, leaving Ottawa","Départ au bassin Peel":"Departure from Peel Basin","La ligne quitte Montréal sur un viaduc de 1 km, puis passe en tunnel. Ottawa est à 185 km.":"The line leaves Montréal on a 1 km viaduct, then enters a tunnel. Ottawa is 185 km away.","Sous le mont Royal":"Under Mount Royal","Du km 1 au km {finTunnel}, la voie est en tunnel : {kmTunnel} km sans occuper la surface. Ici, elle passe jusqu’à {profMont} m sous le flanc du mont Royal.":"From km 1 to km {finTunnel}, the line is in a tunnel: {kmTunnel} km without taking up space on the surface. Here it runs up to {profMont} m below the slope of Mount Royal.","Une gare au milieu de l’autoroute":"A station in the middle of the highway","La gare de Laval tient dans le terre-plein de l’autoroute 15. Chaque chaussée s’écarte d’environ 2 m pour lui faire place.":"Laval station fits in the median of Highway 15. Each roadway shifts by about 2 m to make room for it.","Relier les champs coupés en deux":"Reconnecting split fields","À Mirabel, le tracé suit les limites de champs quand la courbe le permet. Là où il coupe un champ, un pont agricole laisse passer la machinerie.":"In Mirabel, the route follows field edges where the curve allows it. Where it splits a field, a farm overpass lets machinery across.","Un boviduc sous la voie":"A cattle underpass","Quand le remblai est assez haut, le passage se fait en dessous. Celui-ci mesure 5 m de large et 4,5 m de haut, pour les animaux et une partie de la machinerie.":"Where the embankment is high enough, the crossing goes underneath. This one is 5 m wide and 4.5 m high, for livestock and some machinery.","Traverser l’Outaouais":"Crossing the Ottawa River","Un viaduc de 2 km franchit la rivière des Outaouais et ses abords, puis la ligne entre en Ontario.":"A 2 km viaduct spans the Ottawa River and its banks, then the line enters Ontario.","La plaine de l’Est ontarien":"The Eastern Ontario plain","C’est ici que l’agriculture est la plus touchée. Avec les {passages} passages de la ligne, un champ coupé est en moyenne à {accesApres} m d’un accès, au lieu de {accesAvant} m.":"This is where farming is most affected. With the line’s {passages} crossings, a split field is on average {accesApres} m from an access point, instead of {accesAvant} m.","Ottawa en {minutes} minutes":"Ottawa in {minutes} minutes","La ligne rejoint la voie de VIA Rail jusqu’à la gare d’Ottawa. Vous pouvez maintenant faire le trajet, ou consulter l’impact en chiffres.":"The line joins the VIA Rail track into Ottawa station. You can now take the trip, or look at the impact in numbers."};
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
const VDON = '8d047c66';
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
// s : abscisse en m (négative : depuis Ottawa). zoom, haut : distance et hauteur du drone. tour : angle autour de la rame (3,14 : vue de l'avant).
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
    s: 3300,
    zoom: 5.2,
    haut: -0.24,
    tour: 3.24,
    titre: 'Sous le mont Royal',
    texte:
      'Du km 1 au km {finTunnel}, la voie est en tunnel : {kmTunnel} km sans occuper la surface. Ici, elle passe jusqu’à {profMont} m sous le flanc du mont Royal.',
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

// ---------- ligne : tout ce qui est propre à un tracé ----------
// abscisses en m. La cabine privée peut fournir une autre ligne (cabine/00-planches.js) ; le site public n'a que celle-ci.
const LGN = globalThis.LIGNE_CAB || {
  id: 'mo',
  gares: ['Montréal', 'Laval', 'Ottawa'],
  ville: true, // centre-ville détaillé (ride/ville.py)
  tunnel: 906, // la voie passe sous la Place Bonaventure (façade au km 0,93), derrière une galerie de béton
  galerie: 1002,
  tranchee: 16110, // fin de la tranchée murée de Laval
  sansDevers: s => s < 420 || s > 181300,
  champs: [44, 360], // tronçons de 500 m qui ont une photo aérienne
  eclaire: s => s < 34000 || s > 172000, // autoroutes éclairées
  bornes: 1100, // premier panneau kilométrique
  depart: 20300, // position au chargement
  croise: { aller: 19000, retour: 28000, visible: 17000 }, // train croisé, seulement hors de la ville
  oiseaux: 16000,
  quais: fin => [
    [10, 270],
    [fin - 330, fin - 5],
  ],
  zones: null,
  lieux: null,
};

const got = [0, 0, 0, 0, 0],
  tot = 3.3e6,
  pr = i => octetsLus => {
    got[i] = octetsLus;
    $('lb').style.width = Math.min(100, ((got[0] + got[1] + got[2] + got[3] + got[4]) / tot) * 100) + '%';
    $('lm').textContent = trad`Chargement du relief… ${fr((got[0] + got[1] + got[2] + got[3] + got[4]) / 1e6, 1)} Mo`;
  };
let trace, land, elev, reseau, TR;
let NF;
try {
  NF = await (await charge('infra.json')).json();
  const recus = await Promise.all([
    get('route.json', pr(0)),
    get('land.webp', pr(1)),
    get('elev.webp', pr(2)),
    get('roads.json', pr(3)),
    get('pk/terr.webp', pr(4)),
  ]);
  {
    const terr = await pixels(recus[4], 3);
    TR = new Float32Array(terr.W * terr.H);
    for (let i = 0; i < TR.length; i++) TR[i] = (terr.d[i * 3] * 256 + terr.d[i * 3 + 1]) / 20 - 100;
  }
  reseau = JSON.parse(await recus[3].text());
  trace = JSON.parse(await recus[0].text());
  land = await pixels(recus[1], 1);
  elev = await pixels(recus[2], 3);
} catch (err) {
  panne(trad`Le relief n’a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.`);
  throw err;
}
for (let i = 0; i < land.d.length; i++) land.d[i] = Math.round(land.d[i] / 30);
const AG = (await charge('agri.json')
  .then(rep => rep.json())
  .catch(() => null)) || { p: [], ch: '', st: null };
for (const passage of AG.p) if (passage.k === 'p') NF.ov.push([passage.s, 4]); // passages agricoles (agri.py)
// vraies voies d'une ligne existante (cabine privée seulement, cabine/49-voies.js)
const VR = LGN.voies ? await (await charge('voies.json')).json() : null;
const nbPts = trace.n,
  DS = trace.ds,
  longLigne = (nbPts - 1) * DS,
  LAV = trace.lav,
  LS = trace.ls,
  LE = trace.le,
  LP = trace.lp,
  E2 = trace.C * trace.h,
  // gares intermédiaires : la deuxième (trace.ls2, cabine privée) a les mêmes cotes que la première, à dg mètres
  GI = [0, ...(trace.ls2 ? [trace.ls2 - trace.ls] : [])].map((dg, i) => ({ dg, nom: LGN.gares[i + 1] })),
  // abscisse ramenée à la première gare
  pli = s => (GI[1] && s > (LS + LE + GI[1].dg) / 2 ? s - GI[1].dg : s),
  // sol et relief lointain d'une longue ligne, rangés en blocs : seuls ceux qui la bordent sont dans l'image ; rang d'une case dans l'image, -1 si absente
  range = (image, bloc, W = image.W, H = image.H) =>
    bloc
      ? (i, j) => {
          if (i < 0 || j < 0 || i >= W || j >= H) return -1;
          const { n, w, c } = bloc,
            b = bloc.i[((j / n) | 0) * w + ((i / n) | 0)];
          return b ? (((b / c) | 0) * n + (j % n)) * image.W + (b % c) * n + (i % n) : -1;
        }
      : (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i),
  rangSol = range(land, trace.bloc, trace.W, trace.H),
  EW = trace.bloc2 ? trace.W / trace.h : elev.W,
  EH = trace.bloc2 ? trace.H / trace.h : elev.H,
  rangEl = range(elev, trace.bloc2, EW, EH);
const solC = (i, j) => {
  const k = rangSol(i, j);
  return k < 0 ? 0 : land.d[k];
};
const cls = (x, y) => solC(((x - trace.x0) / trace.C) | 0, ((y - trace.y0) / trace.C) | 0);
const ev = (i, j) => {
  const idx = rangEl(clamp(i, 0, EW - 1), clamp(j, 0, EH - 1)) * 3;
  if (idx < 0) return 0;
  return (elev.d[idx] * 256 + elev.d[idx + 1]) / 10 - 100;
};
const el = (x, y) => {
  const gx = (x - trace.x0) / E2 - 0.5,
    gy = (y - trace.y0) / E2 - 0.5,
    i = Math.floor(gx),
    j = Math.floor(gy),
    fx = gx - i,
    fy = gy - j;
  return mix(mix(ev(i, j), ev(i + 1, j), fx), mix(ev(i, j + 1), ev(i + 1, j + 1), fx), fy);
};

// ---------- géométrie de la voie ----------
const hx = new Float64Array(nbPts),
  hy = new Float64Array(nbPts),
  gr = new Float64Array(nbPts);
for (let i = 0; i < nbPts; i++) {
  const avant = Math.max(i - 2, 0),
    apres = Math.min(i + 2, nbPts - 1),
    dx = trace.x[apres] - trace.x[avant],
    dy = trace.y[apres] - trace.y[avant],
    dist = Math.hypot(dx, dy);
  hx[i] = dx / dist;
  hy[i] = dy / dist;
  gr[i] =
    (trace.z[Math.min(i + 1, nbPts - 1)] - trace.z[Math.max(i - 1, 0)]) /
    ((Math.min(i + 1, nbPts - 1) - Math.max(i - 1, 0)) * DS);
}
const cr = (vals, i, part) => {
  const p0 = vals[Math.max(i - 1, 0)],
    p1 = vals[i],
    p2 = vals[Math.min(i + 1, nbPts - 1)],
    p3 = vals[Math.min(i + 2, nbPts - 1)];
  return p1 + 0.5 * part * (p2 - p0 + part * (2 * p0 - 5 * p1 + 4 * p2 - p3 + part * (3 * (p1 - p2) + p3 - p0)));
};
function at(s, dec = 0, dh = 0) {
  s = clamp(s, 0, longLigne - 0.01);
  const i = (s / DS) | 0,
    part = s / DS - i,
    j = Math.min(i + 1, nbPts - 1);
  let dirX = mix(hx[i], hx[j], part),
    dirY = mix(hy[i], hy[j], part);
  const dist = Math.hypot(dirX, dirY);
  dirX /= dist;
  dirY /= dist;
  return {
    x: cr(trace.x, i, part) + dirY * dec,
    y: cr(trace.y, i, part) - dirX * dec,
    z: cr(trace.z, i, part) + dh,
    hx: dirX,
    hy: dirY,
    g: mix(gr[i], gr[j], part),
    gd: mix(trace.g[i], trace.g[j], part),
  };
}
// sens de marche : DIR=1 vers Ottawa, -1 vers Montréal. `s` reste l'abscisse depuis Montréal ; la marche et les caméras utilisent la distance parcourue p=PS(s).
let DIR = 1;
const PS = s => (DIR > 0 ? s : longLigne - s);
// entrée du tunnel à Montréal : la voie passe sous la Place Bonaventure (façade au km 0,93), derrière une galerie de béton
const TM = LGN.tunnel,
  inTun = s => s > TM && s < LAV - 20,
  isVia = s => trace.via[clamp(Math.round(s / DS), 0, nbPts - 1)] === '1';
// partie de la ligne qui suit de vraies voies : la voie de droite reste à 2,25 m de l'axe, celle du retour à bV(s)
const V0 = VR ? VR.s0 : Infinity,
  bV = s => {
    const x = clamp((s - V0) / 5, 0, VR.b.length - 1.001),
      i = x | 0;
    return mix(VR.b[i], VR.b[i + 1], x - i);
  },
  eV = s => {
    const x = clamp((s - V0) / DS, 0, VR.e.length - 1.001),
      i = x | 0;
    return [mix(VR.e[i][0], VR.e[i + 1][0], x - i), mix(VR.e[i][1], VR.e[i + 1][1], x - i)];
  },
  // à d m de l'axe, ou juste hors des voies
  bordV = (s, sd, d) => (s < V0 ? sd * d : sd < 0 ? Math.min(-d, eV(s)[0] - 3.3) : Math.max(d, eV(s)[1] + 3.3)),
  // point de la voie du retour ou relatif à elle
  retour = (s, dec, dh) => {
    const pt = at(s, dec + bV(s) + 2.25, dh),
      k = (bV(s + 8) - bV(s - 8)) / 16,
      x = pt.hx + pt.hy * k,
      y = pt.hy - pt.hx * k,
      l = Math.hypot(x, y);
    pt.hx = x / l;
    pt.hy = y / l;
    return pt;
  },
  atV = (s, dec, dh = 0) => (s < V0 || dec > 0 ? at(s, dec, dh) : retour(s, dec, dh)),
  voieUnique = s => s >= V0 && bV(s) > -0.95;
if (VR) {
  // murs, écrans, piles et armoires prévus pour deux voies : sans objet dans l'emprise réelle
  const i0 = Math.round(V0 / DS);
  for (const k of ['mw', 'ac']) NF[k] = NF[k].slice(0, i0) + '0'.repeat(NF[k].length - i0);
  NF.pi = NF.pi.filter(p => p[0] < V0);
  NF.eq = NF.eq.filter(e => e[1] < V0 || (e[0] === 1 && eV(e[1]).every(x => Math.abs(x) < 30)));
}
const sm = part => {
    part = clamp(part, 0, 1);
    return part * part * (3 - 2 * part);
  },
  sdg = (s, q = pli(s)) => (q < LS ? sm((q - LS + 165) / 130) : q > LE ? sm((LE + 190 - q) / 150) : 1),
  HW = (s, q = pli(s)) => mix(6.8, 15.1, q < LS ? sm((q - LS + 175) / 70) : q > LE ? sm((LE + 130 - q) / 110) : 1),
  wz = s => s > LAV - 25 && s < LGN.tranchee,
  ecr = (s, q = pli(s)) => 2 * (q < LS ? sm((q - LS + 175) / 130) : q > LE ? sm((LE + 260 - q) / 200) : 1);
// parcelle déjà couverte par une portion de voie plus proche (courbes serrées)
const repli = (s, dec) => {
  const ao = Math.abs(dec);
  if (ao < 250) return false;
  const pt = at(clamp(s, 0, longLigne), dec),
    k0 = Math.max(0, Math.round((s - 11000) / DS)),
    k1 = Math.min(nbPts - 1, Math.round((s + 11000) / DS)),
    lim = Math.pow(Math.max(ao * 0.86 - 15, 0), 2);
  for (let k = k0; k <= k1; k += 6) {
    const dx = trace.x[k] - pt.x,
      dy = trace.y[k] - pt.y;
    if (dx * dx + dy * dy < lim) return true;
  }
  return false;
};
const CL = 500,
  OO = trace.oo,
  chunks = new Map(),
  dm = new T3.Object3D(),
  col = new T3.Color();

// ---------- physique du train ----------
const cap0 = new Float64Array(nbPts);
{
  let rayon = 0;
  for (let i = 0; i < nbPts; i++) {
    const km = (i * DS) / 1000;
    while (rayon < trace.cd.length - 2 && trace.cd[rayon + 1] < km) rayon++;
    cap0[i] =
      mix(
        trace.cap[rayon],
        trace.cap[rayon + 1],
        clamp((km - trace.cd[rayon]) / Math.max(trace.cd[rayon + 1] - trace.cd[rayon], 1e-6), 0, 1),
      ) / 3.6;
  }
}
const masse = 510e3,
  ROT = 1.06,
  PW = 7.4e6,
  F0 = 270e3,
  res = vit => {
    const kmh = vit * 3.6;
    return (2 + 0.03 * kmh + 0.00055 * kmh * kmh) * 1e3;
  };
const GR0 = gr;
function sim(opts) {
  const cap = (DIR < 0 ? cap0.slice().reverse() : cap0).map(cible => Math.min(cible, opts.vmax / 3.6)),
    vit = new Float64Array(nbPts),
    pm = new Float64Array(nbPts),
    ils = GI.map(g => Math.round(PS((DIR > 0 ? LP : LS + LE - LP) + g.dg) / DS)).sort((a, b) => a - b),
    rv = DIR < 0,
    gr = rv ? Float64Array.from(GR0, (val, i) => -GR0[nbPts - 1 - i]) : GR0,
    st = opts.stop ? [0, ...ils, nbPts - 1] : [0, nbPts - 1];
  for (let zone = 0; zone < st.length - 1; zone++) {
    const depuis = st[zone],
      jusqua = st[zone + 1];
    let vRapide = 0;
    for (let i = depuis + 1; i <= jusqua; i++) {
      for (let k = 0; k < 4; k++) {
        let acc =
          Math.max(
            (Math.min(F0, PW / Math.max(vRapide, 0.5)) - res(vRapide)) / masse - gr[i - 1] * 9.81 * opts.rel,
            -1,
          ) / ROT;
        if (vRapide < 1) acc = Math.max(acc, 0.1);
        vRapide = Math.sqrt(Math.max(vRapide * vRapide + (2 * acc * DS) / 4, 0.2));
      }
      vRapide = Math.min(vRapide, cap[i]);
      vit[i] = vRapide;
    }
    let vLent = 0;
    vit[jusqua] = 0;
    for (let i = jusqua - 1; i >= depuis; i--) {
      vLent = Math.min(cap[i], Math.sqrt(vLent * vLent + DS));
      pm[i] = vLent;
      if (i > depuis) vit[i] = Math.min(vit[i], vLent);
    }
  }
  const temps = new Float64Array(nbPts);
  let energie = 0;
  for (let i = 1; i < nbPts; i++) {
    temps[i] = temps[i - 1] + (2 * DS) / Math.max(vit[i] + vit[i - 1], 0.3);
    const effort =
      (masse * ROT * (vit[i] ** 2 - vit[i - 1] ** 2)) / 2 / DS +
      res((vit[i] + vit[i - 1]) / 2) +
      masse * 9.81 * gr[i - 1] * opts.rel;
    if (effort > 0) energie += effort * DS;
  }
  const dw = opts.stop ? 300 : 0;
  const tl = temps[ils[0]],
    T = temps[nbPts - 1] + dw * ils.length;
  return { v: vit, t: temps, pm, cap, ils, dw, tl, T, E: energie / 3.6e9 };
}
function sAt(prog, temps) {
  if (prog.dw)
    for (const il of prog.ils) {
      const arrivee = prog.t[il];
      if (temps <= arrivee) break;
      if (temps < arrivee + prog.dw) return { s: il * DS, v: 0, stop: arrivee + prog.dw - temps };
      temps -= prog.dw;
    }
  temps = clamp(temps, 0, prog.t[nbPts - 1]);
  let bas = 0,
    haut = nbPts - 1;
  while (haut - bas > 1) {
    const milieu = (bas + haut) >> 1;
    prog.t[milieu] <= temps ? (bas = milieu) : (haut = milieu);
  }
  const tau = temps - prog.t[bas],
    acc = (prog.v[haut] ** 2 - prog.v[bas] ** 2) / 2 / DS;
  return {
    s: clamp(bas * DS + prog.v[bas] * tau + 0.5 * acc * tau * tau, bas * DS, haut * DS),
    v: Math.max(0, prog.v[bas] + acc * tau),
  };
}
function tAt(prog, s) {
  const i = clamp((s / DS) | 0, 0, nbPts - 2),
    part = s / DS - i,
    temps = mix(prog.t[i], prog.t[i + 1], part);
  return temps + prog.dw * prog.ils.filter(il => s > il * DS).length;
}
// ---------- dévers ----------
// incl[i] : pente transversale de la voie (dévers / 1 500 mm entre rails) ; positive quand le rail de droite est le plus haut (courbe à gauche)
const incl = new Float64Array(nbPts);
{
  // dévers d'équilibre 11,8 V²/R (mm, km/h, m), à la vitesse de l'express, le plus rapide des deux sens
  const express = sensDir => {
      DIR = sensDir;
      const vit = sim({ stop: 0, vmax: 320, rel: 1 }).v;
      return sensDir > 0 ? vit : vit.slice().reverse();
    },
    v2 = express(-1),
    v1 = express(1),
    cap_ = (i, j) => Math.atan2(trace.y[j] - trace.y[i], trace.x[j] - trace.x[i]),
    { part, max, min, variation } = REG.devers,
    demiFen = 6, // courbure mesurée sur 300 m, pour ignorer le bruit du tracé
    brut = new Float64Array(nbPts);
  for (let i = demiFen; i < nbPts - demiFen; i++) {
    const s = i * DS;
    // à plat le long des quais et sur la voie VIA existante, avec ses passages à niveau
    if (LGN.sansDevers(s) || (pli(s) > LS - 175 && pli(s) < LE + 200)) continue;
    const virage = cap_(i, i + demiFen) - cap_(i - demiFen, i),
      cap = Math.atan2(Math.sin(virage), Math.cos(virage)) / (demiFen * DS),
      equilibre = 11.8 * (Math.max(v1[i], v2[i]) * 3.6) ** 2 * cap * part;
    brut[i] = Math.abs(equilibre) < min ? 0 : clamp(equilibre, -max, max);
  }
  // rampes : le dévers s'établit graduellement, sans dépasser la variation permise
  for (const sg of [1, -1]) {
    const lisse = brut.map(val => Math.max(val * sg, 0)),
      pasMax = i => Math.min((variation * DS) / Math.max(v1[i], v2[i], 15), 2 * DS);
    for (let i = 1; i < nbPts; i++) lisse[i] = Math.min(lisse[i], lisse[i - 1] + pasMax(i));
    for (let i = nbPts - 2; i >= 0; i--) lisse[i] = Math.min(lisse[i], lisse[i + 1] + pasMax(i));
    // une bosse qui n'atteint pas le minimum une fois les rampes posées est du bruit : à plat
    for (let i = 0, j; i < nbPts; i = j + 1) {
      for (j = i; j < nbPts && lisse[j] > 0;) j++;
      if (Math.max(0, ...lisse.subarray(i, j)) >= min) for (let k = i; k < j; k++) incl[k] += (sg * lisse[k]) / 1500;
    }
  }
}
const devers = s => {
  const x = clamp(s / DS, 0, nbPts - 1.001),
    i = x | 0;
  return mix(incl[i], incl[i + 1], x - i);
};
let season = REG.depart.saison;

// ---------- scène ----------
const cv = $('gl'),
  rn = (() => {
    try {
      return new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    } catch (err) {
      panne(trad`Ce navigateur ne peut pas afficher la 3D. Essayez-en un autre, ou activez WebGL.`);
      throw err;
    }
  })();
// l'appareil a repris la mémoire graphique (fréquent sur iPhone après une longue pause)
cv.addEventListener('webglcontextlost', evt => {
  evt.preventDefault();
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
const vec = (x, y, z) => new T3.Vector3(x, y, z),
  teinte = hexa => new T3.Color(hexa);
const lt = new T3.DataTexture(land.d, land.W, land.H, T3.RedFormat, T3.UnsignedByteType);
lt.minFilter = lt.magFilter = T3.NearestFilter;
lt.unpackAlignment = 1;
lt.needsUpdate = true;
const TX = (taille, format) => {
  const texture = new T3.DataTexture(
    new Uint8Array(taille * taille * 4).fill(90),
    taille,
    taille,
    T3.RGBAFormat,
    T3.UnsignedByteType,
  );
  texture.wrapS = texture.wrapT = T3.RepeatWrapping;
  texture.magFilter = T3.LinearFilter;
  texture.minFilter = T3.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
};
const unif = {
  tC: { value: TX(2048) },
  tM: { value: TX(1024) },
  sd: { value: vec(0, 1, 0) },
  sc: { value: teinte('#fff') },
  ac: { value: teinte('#888') },
  win: { value: 0 },
  tV: { value: null }, // sol du centre-ville (pk/vs.jpg)
  vil: { value: 0 },
  lo: { value: new T3.Vector2(trace.x0, trace.y0) },
  sky: { value: teinte('#aac') },
  night: { value: 0 },
};
const NS = `float h(vec2 p){p=mod(p,1021.);p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
// terrain ; avec { tH, tK } : photo aérienne et cultures du tronçon (ride/champs.py)
const mkTerr = ch => {
  const mt = new T3.MeshLambertMaterial({ color: 0xffffff, side: T3.DoubleSide });
  if (ch) mt.defines = { CHAMP: 1 };
  mt.onBeforeCompile = rep => {
    Object.assign(rep.uniforms, unif, ch);
    rep.vertexShader = rep.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec2 wp;attribute float near;varying vec2 vw;varying float vnr;varying vec3 vwp;\n#ifdef CHAMP\nattribute vec3 uh;varying vec3 vh;\n#endif\n',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvw=wp;vnr=near;vwp=(modelMatrix*vec4(position,1.)).xyz;\n#ifdef CHAMP\nvh=uh;\n#endif\n',
      );
    rep.fragmentShader =
      'precision highp float;\n' +
      rep.fragmentShader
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
  const lambert = T3.ShaderLib.lambert,
    basique = T3.ShaderLib.basic;
  for (const shader of [lambert, basique, T3.ShaderLib.phong])
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <fog_fragment>', '')
      .replace('#include <tonemapping_fragment>', '#include <fog_fragment>\n#include <tonemapping_fragment>');
}
// tuiles satellite : fenêtre torique 4x4 (10 m/pixel)
const TL = new Set(trace.tl.map(tuileXY => tuileXY.join())),
  slot = new Array(16).fill(''),
  pend = new Set();
const BL = new Map(),
  blob_ = url => {
    let promesse = BL.get(url);
    if (!promesse) {
      promesse = charge(url).then(rep => rep.blob());
      promesse.catch(() => BL.delete(url));
    }
    BL.delete(url);
    BL.set(url, promesse); // la plus récente à la fin
    if (BL.size > 48) {
      const [vieille, image] = BL.entries().next().value;
      BL.delete(vieille);
      image.then(im => im.close && im.close()).catch(() => 0); // image décodée (cabine) : mémoire rendue tout de suite
    }
    return promesse;
  };
const echecs = new Map();
async function tile(cle, tx, ty, i) {
  pend.add(cle);
  try {
    const saison = season === 0 ? 'ete' : 'aut',
      [photo, masque] = await Promise.all(
        [`pk/${saison}${tx}_${ty}.jpg`, `pk/m${tx}_${ty}.webp`].map(async url =>
          createImageBitmap(await blob_(url), {
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          }),
        ),
      );
    if (want.has(cle)) {
      for (const [im, dst, z] of [
        [photo, unif.tC.value, 512],
        [masque, unif.tM.value, 256],
      ]) {
        const texture = new T3.Texture(im);
        texture.flipY = false;
        rn.copyTextureToTexture(new T3.Vector2((tx & 3) * z, (ty & 3) * z), texture, dst);
        texture.dispose();
        im.close && im.close();
      }
      slot[i] = cle;
    }
    echecs.delete(cle);
  } catch (err) {
    // réseau absent ou fichier manquant : on le note, et on espace les nouvelles demandes (4 s, 8 s… 64 s au plus)
    const rates = (echecs.get(cle)?.n || 0) + 1;
    if (rates === 1) console.warn('tuile satellite ' + cle + ' : ' + err.message);
    echecs.set(cle, { n: rates, t: performance.now() + 2000 * 2 ** Math.min(rates, 5) });
  }
  pend.delete(cle);
}
let want = new Set();
function tiles(s) {
  const pt = at(clamp(s + 2600, 0, longLigne - 1)),
    tx0 = Math.round((pt.x - trace.x0) / 5120 - 2),
    ty0 = Math.round((pt.y - trace.y0) / 5120 - 2),
    jobs = [];
  want = new Set();
  for (let di = 0; di < 4; di++)
    for (let dj = 0; dj < 4; dj++) {
      const tx = tx0 + di,
        ty = ty0 + dj,
        cle = (season === 0 ? 'e' : 'a') + tx + ',' + ty;
      if (!TL.has(tx + ',' + ty)) continue;
      want.add(cle);
      const i = (tx & 3) * 4 + (ty & 3);
      if (slot[i] !== cle && !pend.has(cle) && !(echecs.get(cle)?.t > performance.now()))
        jobs.push(tile(cle, tx, ty, i));
    }
  return Promise.all(jobs);
}
// données par tronçon
const BD = new Map(),
  CD = new Map();
function lz(cache, cle, demande) {
  let val = cache.get(cle);
  if (val === undefined) {
    val = demande()
      .then(donnees => {
        cache.set(cle, donnees);
        return donnees;
      })
      .catch(() => {
        cache.set(cle, null);
        return null;
      });
    cache.set(cle, val);
  }
  return val;
}
const needB = ci => lz(BD, (ci / 10) | 0, async () => (await charge(`pk/b${(ci / 10) | 0}.json`)).json()),
  needC = zone => lz(CD, zone, async () => pixels(await (await charge(`pk/c${zone}.webp`)).blob(), 1));
// sol agricole : une photo par tronçon de 500 m, cultures par 20 km
const HD = new Map(),
  KD = new Map(),
  hk = ci => (season === 0 ? 'e' : 'a') + ci,
  needH = ci =>
    ci < LGN.champs[0] || ci >= LGN.champs[1]
      ? null
      : lz(HD, hk(ci), async () => {
          const brute = await (await charge(`pk/h${hk(ci)}.jpg`)).blob();
          if (brute.close) return brute; // déjà décodée (planches de la cabine)
          return createImageBitmap(brute, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
        }),
  needK = ci =>
    ci < LGN.champs[0] || ci >= LGN.champs[1]
      ? null
      : lz(KD, (ci / 40) | 0, async () => pixels(await (await charge(`pk/k${(ci / 40) | 0}.webp`)).blob(), 3));
// culture en (s, décalage) : [type, sens des rangs en degrés, numéro du champ] ; 1 maïs, 2 soya, 3 foin, 4 céréale, 5 légumes et petits fruits
const cult = (s, dec) => {
  const ci = (s / CL) | 0,
    cultures = KD.get((ci / 40) | 0),
    i = ((dec + 400) / 4) | 0;
  if (!cultures || !cultures.d || dec < -400 || i > 199) return [0, 0, 0];
  const idx = (((s - ((ci / 40) | 0) * 20000) / 4) | 0) * 200 + i;
  return [cultures.d[idx * 3], cultures.d[idx * 3 + 1], cultures.d[idx * 3 + 2]];
};
// centre-ville de Montréal : bâtiments à étages décalés tirés du LiDAR (ride/ville.py), pour les tronçons 0 à 9
let VD = null,
  solP = null,
  solV = 0; // 0 : pas demandé, 1 : en cours, 2 : prêt
const VDm = new Map(),
  needV = ci => (LGN.ville && ci < 10 ? lz(VDm, 0, async () => (VD = await (await charge('pk/v.json')).json())) : null),
  // sol urbain : chargé près de Montréal, libéré après le km 9
  solVille = s => {
    if (!LGN.ville) return;
    if (s < 7000 && !solV) {
      solV = 1;
      solP = charge('pk/vs.jpg')
        .then(rep => rep.blob())
        .then(bitmap =>
          createImageBitmap(bitmap, {
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          }),
        )
        .then(i => {
          const texture = new T3.Texture(i);
          texture.flipY = false;
          texture.anisotropy = 8;
          texture.needsUpdate = true;
          unif.tV.value = texture;
          unif.vil.value = 1;
          solV = 2;
        })
        .catch(() => (solV = 3));
    } else if (s > 9000 && solV === 2) {
      const texture = unif.tV.value;
      unif.vil.value = 0;
      unif.tV.value = null;
      texture.dispose();
      texture.image.close();
      solV = 0;
    }
  },
  dansV = (x, y) => VD && x > VD.b[0] && y > VD.b[1] && x < VD.b[2] && y < VD.b[3];
const cq = ci => {
  const qDeb = ((ci * CL) / 8) | 0,
    qFin = Math.min((((ci + 1) * CL) / 8) | 0, Math.floor(((nbPts - 1) * 25) / 8) - 1);
  return [(qDeb / 2500) | 0, (qFin / 2500) | 0];
};
function ready(ci) {
  if (ci < 10) solVille(ci * CL);
  const attentes = [
    needB(ci),
    needV(ci),
    ci < 10 && solV === 1 ? solP : null,
    needH(ci),
    needK(ci),
    ...cq(ci).map(needC),
  ];
  return attentes.every(x => !(x instanceof Promise)) ? true : Promise.all(attentes);
}

// ---------- atmosphère physique (Rayleigh + Mie), nuages ----------
const RE = 6371e3,
  RA = 6471e3,
  KR = [5.8e-6, 13.5e-6, 33.1e-6],
  KX = [7.6e-6, 17.4e-6, 33.4e-6],
  KM = 6.5e-6,
  G_ = 0.78;
const hitA = (rayon, mu) => {
  const demi = rayon * mu,
    reste = rayon * rayon - RA * RA;
  return -demi + Math.sqrt(Math.max(demi * demi - reste, 0));
};
function atmT(rayon, mu) {
  const trajet = hitA(rayon, mu),
    nbPas = 8,
    ds = trajet / nbPas;
  let optR = 0,
    optM = 0;
  for (let i = 0; i < nbPas; i++) {
    const dist = (i + 0.5) * ds,
      rh = Math.sqrt(rayon * rayon + dist * dist + 2 * rayon * dist * mu) - RE;
    if (rh < -2000) return [1e9, 1e9];
    optR += Math.exp(-rh / 8000) * ds;
    optM += Math.exp(-rh / 1200) * ds;
  }
  return [optR, optM];
}
function atm(dirVue, s) {
  const r0 = RE + 80,
    mu = dirVue[1],
    trajet = hitA(r0, mu),
    nbPas = 14,
    out = [0, 0, 0],
    cosVS = dirVue[0] * s[0] + dirVue[1] * s[1] + dirVue[2] * s[2],
    pR = 0.0597 * (1 + cosVS * cosVS),
    pM =
      (0.1194 * ((1 - G_ * G_) * (1 + cosVS * cosVS))) / ((2 + G_ * G_) * Math.pow(1 + G_ * G_ - 2 * G_ * cosVS, 1.5));
  let oR = 0,
    oM = 0;
  for (let i = 0; i < nbPas; i++) {
    const t0 = trajet * (i / nbPas) ** 2,
      t1 = trajet * ((i + 1) / nbPas) ** 2,
      ds = t1 - t0,
      dist = (t0 + t1) / 2,
      rr = Math.sqrt(r0 * r0 + dist * dist + 2 * r0 * dist * mu),
      alt = rr - RE,
      dR = Math.exp(-alt / 8000) * ds,
      dM = Math.exp(-alt / 1200) * ds;
    oR += dR;
    oM += dM;
    const ms = (r0 * s[1] + dist * cosVS) / rr,
      [dR2, dM2] = atmT(rr, ms);
    for (let k = 0; k < 3; k++) {
      const transm = Math.exp(-(KX[k] * (oR + dR2) + KM * 1.1 * (oM + dM2)));
      out[k] += transm * (KR[k] * dR * pR + KM * dM * pM);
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
  sd: unif.sd,
  sI: { value: 1 },
  cl: { value: vec(0.6, 0, 1) },
  cp: { value: new T3.Vector2() },
  tS: { value: null },
  sun: { value: teinte('#fff') },
  night: unif.night,
  amb: { value: teinte('#fff') },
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
const domM = elev =>
  new T3.ShaderMaterial({
    uniforms: { ...SU, env: { value: elev } },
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
const cubeRT = taille =>
  new T3.WebGLCubeRenderTarget(taille, {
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
  const geo = new T3.SphereGeometry(9000, 48, 32),
    maille = new T3.Mesh(geo, atmM),
    maille2 = new T3.Mesh(geo, domM(1));
  maille.frustumCulled = maille2.frustumCulled = false;
  sA.add(maille);
  sE.add(maille2);
  const gd = new T3.Mesh(
    new T3.CircleGeometry(8900, 32).rotateX(-Math.PI / 2).translate(0, -90, 0),
    new T3.MeshBasicMaterial({ color: 0x55583f }),
  );
  gd.renderOrder = 5;
  sE.add(gd);
  sE.userData.gd = gd;
}
SU.tS.value = rtA.texture;
unif.tE = { value: rtE.texture };
const pm_ = new T3.PMREMGenerator(rn);
let envRT = null;
function bakeSky() {
  const tonAvant = rn.toneMapping;
  rn.toneMapping = T3.NoToneMapping;
  ccA.update(rn, sA);
  ccE.update(rn, sE);
  const ancien = envRT;
  envRT = pm_.fromScene(sE, 0, 1, 2e4);
  sc.environment = envRT.texture;
  ancien && ancien.dispose();
  rn.toneMapping = tonAvant;
}

// ---------- terrain de fond : comble l'horizon et les abords des extrémités ----------
const covd = (x, y) => {
  const i = clamp(((x - trace.x0) / E2) | 0, 0, EW - 1),
    j = clamp(((y - trace.y0) / E2) | 0, 0, EH - 1);
  const k = rangEl(i, j);
  return k >= 0 && elev.d[k * 3 + 2] > 127;
};
const bgN = 170,
  bgS = 120;
let bgM = null,
  bgO = null;
function backdrop(oeil) {
  if (!bgO || Math.abs(oeil.x - bgO.x) > 1400 || Math.abs(oeil.y - bgO.y) > 1400) {
    bgO = { x: Math.round(oeil.x / bgS) * bgS, y: Math.round(oeil.y / bgS) * bgS };
    if (!bgM) {
      const geo = new T3.BufferGeometry(),
        cote = bgN + 1,
        ix = [];
      geo.setAttribute('position', new T3.BufferAttribute(new Float32Array(cote * cote * 3), 3));
      geo.setAttribute('normal', new T3.BufferAttribute(new Float32Array(cote * cote * 3), 3));
      geo.setAttribute('wp', new T3.BufferAttribute(new Float32Array(cote * cote * 2), 2));
      geo.setAttribute('near', new T3.BufferAttribute(new Float32Array(cote * cote), 1));
      for (let j = 0; j < bgN; j++)
        for (let i = 0; i < bgN; i++) {
          const idx = j * cote + i;
          ix.push(idx, idx + 1, idx + cote, idx + 1, idx + cote + 1, idx + cote);
        }
      geo.setIndex(ix);
      bgM = new T3.Mesh(geo, terrM);
      bgM.frustumCulled = false;
      bgM.receiveShadow = true;
      sc.add(bgM);
    }
    const geo = bgM.geometry,
      positions = geo.attributes.position.array,
      plan = geo.attributes.wp.array,
      cote = bgN + 1;
    // sous le décor détaillé, il reste aussi sous la voie : une tranchée de plus de 16 m se retrouvait couverte
    const bas = new Float32Array(cote * cote).fill(1e9);
    for (let k = 0; k < nbPts; k += 3) {
      if (inTun(k * DS)) continue;
      const i0 = Math.round((trace.x[k] - bgO.x) / bgS + bgN / 2),
        j0 = Math.round((trace.y[k] - bgO.y) / bgS + bgN / 2);
      if (i0 < -2 || j0 < -2 || i0 > cote + 1 || j0 > cote + 1) continue;
      for (let j = Math.max(j0 - 2, 0); j <= Math.min(j0 + 2, cote - 1); j++)
        for (let i = Math.max(i0 - 2, 0); i <= Math.min(i0 + 2, cote - 1); i++)
          bas[j * cote + i] = Math.min(bas[j * cote + i], trace.z[k] - 6);
    }
    for (let j = 0; j < cote; j++)
      for (let i = 0; i < cote; i++) {
        const idx = j * cote + i,
          dx = (i - bgN / 2) * bgS,
          dy = (j - bgN / 2) * bgS,
          x = bgO.x + dx,
          y = bgO.y + dy;
        let alt = el(x, y);
        if (covd(x, y)) alt = Math.min(alt - 16, bas[idx]);
        else if (cls(x, y) === 1) alt += 9;
        positions[idx * 3] = dx;
        positions[idx * 3 + 1] = alt;
        positions[idx * 3 + 2] = -dy;
        plan[idx * 2] = x;
        plan[idx * 2 + 1] = y;
      }
    geo.computeVertexNormals();
    for (const attr of ['position', 'normal', 'wp']) geo.attributes[attr].needsUpdate = true;
  }
  bgM.position.set(bgO.x - oeil.x, -oeil.z, -(bgO.y - oeil.y));
}

// ---------- post-traitement ----------
const HF = { type: T3.HalfFloatType, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false };
const FS = new T3.Mesh(
  new T3.BufferGeometry().setAttribute('position', new T3.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)),
);
FS.frustumCulled = false;
const fsS = new T3.Scene().add(FS),
  fsC = new T3.Camera();
const pass = (matiere, cible) => {
  FS.material = matiere;
  rn.setRenderTarget(cible);
  rn.render(fsS, fsC);
};
const PM = (uniformes, fragment) =>
  new T3.ShaderMaterial({
    uniforms: uniformes,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: 'varying vec2 uv_;void main(){uv_=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'precision highp float;varying vec2 uv_;' + fragment,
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
  cam: { value: vec(0, 0, 0) },
  fog: { value: vec(1, 0, 0) },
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
const fiM = PM(
  {
    ...X_,
    tB: { value: null },
    tR: { value: null },
    tH: { value: null },
    dv: { value: vec(0, 0, 0) },
    pV: { value: new T3.Matrix4() },
    tA_: { value: vec(0, 0, 0) },
    tB_: { value: vec(0, 0, 0) },
    hT: { value: 0 },
    ex: { value: 1 },
    gr: { value: 0 },
    dof: { value: vec(0, 0, 0) },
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
    ech: { value: 1 }, // vue reculée : la coupe porte plus loin
    A: { value: Array.from({ length: 33 }, () => new T3.Vector4()) },
  },
  vertexShader: 'varying vec2 uv_;void main(){uv_=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:
    'varying vec2 uv_;' +
    POS +
    `uniform sampler2D tO;uniform mat4 cw;uniform vec2 px;uniform float k,ech;uniform vec4 A[33];
void main(){vec4 o=texture2D(tO,uv_);if(o.a<.02)discard;float z=texture2D(tD,uv_).r;if(z>=1.)discard;vec3 v=vp(uv_),p=(cw*vec4(v,0.)).xyz;float d=1e9,g=0.;
for(int i=0;i<32;i++){vec2 a=A[i].xz,b=A[i+1].xz-a;float l=dot(b,b);if(l<1.)continue;float t=clamp(dot(p.xz-a,b)/l,0.,1.),q=length(p.xz-a-b*t)-mix(A[i].w,A[i+1].w,t);if(q<d){d=q;g=mix(A[i].y,A[i+1].y,t);}}
float w=fwidth(d),L=length(v),h=smoothstep(5.,8.,p.y-g),m=max(1.-smoothstep(-.5,.5+w,d),h*(1.-smoothstep(90.,130.,d)));
float e=abs(vp(uv_+vec2(px.x,0.)).z+vp(uv_-vec2(px.x,0.)).z-2.*v.z)+abs(vp(uv_+vec2(0.,px.y)).z+vp(uv_-vec2(0.,px.y)).z-2.*v.z);
float ar=smoothstep(.03,.07,e/L)*h,bd=(1.-smoothstep(w,w*2.2,abs(d)))*(1.-h);vec3 c=mix(o.rgb,vec3(.93,.98,1.),max(ar*.22,bd*.85/(ech*ech)));
gl_FragColor=vec4(c,o.a*k*m*mix(${REG.tunnel.sol.toFixed(2)},${REG.tunnel.batiments.toFixed(2)},h)*(1.-smoothstep(1100.*ech,1500.*ech,L)));}`,
});
let rtO = null,
  rtM = null,
  rtF = null,
  rtAO = null,
  rtR = null,
  bl_ = [],
  qual = { ao: true, ms: 4 };
function mkRT() {
  const s = rn.getDrawingBufferSize(new T3.Vector2()),
    larg = s.x,
    haut = s.y;
  for (const cible of [rtO, rtM, rtF, rtAO, rtR, ...bl_]) cible && cible.dispose();
  const texture = new T3.DepthTexture(larg, haut, T3.UnsignedIntType);
  rtM = new T3.WebGLRenderTarget(larg, haut, {
    type: T3.HalfFloatType,
    samples: qual.ms,
    depthTexture: texture,
    minFilter: T3.LinearFilter,
    magFilter: T3.LinearFilter,
  });
  rtF = new T3.WebGLRenderTarget(larg, haut, HF);
  rtO = new T3.WebGLRenderTarget(larg, haut, { samples: qual.ms });
  const ka = rn.getPixelRatio() > 2 ? 3 : 2; // occlusion : la moitié de la définition, le tiers sur un écran très dense
  rtAO = new T3.WebGLRenderTarget((larg / ka) | 0, (haut / ka) | 0, { ...HF, type: T3.UnsignedByteType });
  rtR = new T3.WebGLRenderTarget(larg >> 2, haut >> 2, HF);
  bl_ = [];
  for (let i = 1; i <= 6; i++) bl_.push(new T3.WebGLRenderTarget(Math.max(larg >> i, 2), Math.max(haut >> i, 2), HF));
  X_.tD.value = texture;
  X_.px.value.set(1 / larg, 1 / haut);
  X_.pa.value.set((0.75 * ka) / larg, (0.75 * ka) / haut);
}
let expo = 1.1;
function present(opts) {
  const commun = X_;
  commun.iP.value.copy(cam.projectionMatrixInverse);
  commun.P.value.copy(cam.projectionMatrix);
  commun.cw.value.copy(cam.matrixWorld);
  commun.cam.value.set(opts.O.x, opts.O.y, opts.O.z);
  SU.cp.value.set(opts.O.x, opts.O.y);
  commun.tun.value = opts.under ? 1 : 0;
  commun.aoI.value = qual.ao ? 0.8 : 0;
  rn.setRenderTarget(rtM);
  rn.clear();
  rn.render(sc, cam);
  const sh = rn.shadowMap.autoUpdate;
  rn.shadowMap.autoUpdate = false;
  commun.tC.value = rtM.texture;
  if (qual.ao) pass(aoM, rtAO);
  commun.tAO.value = rtAO.texture;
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

  const finaux = fiM.uniforms;
  finaux.tC = X_.tC;
  commun.tC.value = rtF.texture;
  finaux.tB.value = bl_[0].texture;
  finaux.tR.value = rtR.texture;
  finaux.dv.value.set(opts.dv[0], opts.dv[2], -opts.dv[1]);
  finaux.pV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  finaux.hT.value = opts.hT ? 1 : 0;
  if (opts.hT) {
    finaux.tA_.value.copy(opts.hT[0]);
    finaux.tB_.value.copy(opts.hT[1]);
  }
  const te = opts.under ? 2.8 : evT;
  expo = opts.snap ? te : mix(expo, te, 0.04);
  finaux.ex.value = expo;
  finaux.gr.value = (finaux.gr.value + 0.618) % 1;
  finaux.cine.value = opts.cine ? 1 : 0;
  finaux.dof.value.set(...(opts.dof || [0, 0, 0]));
  pass(fiM, null);
  if (!opts.cine) {
    const autoAvant = rn.autoClear;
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
    rn.autoClear = autoAvant;
  }
  rn.shadowMap.autoUpdate = sh;
}

// ---------- matériaux ----------
const lam = (coul, opts = {}) => new T3.MeshLambertMaterial({ color: coul, ...opts }),
  bas = (coul, opts = {}) => new T3.MeshBasicMaterial({ color: coul, ...opts });
function tex(larg, haut, dessine, rx, ry) {
  const toile = document.createElement('canvas');
  toile.width = larg;
  toile.height = haut;
  dessine(toile.getContext('2d'), larg, haut);
  const texture = new T3.CanvasTexture(toile);
  texture.colorSpace = T3.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T3.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}
const rnd = (() => {
  let s = 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
})();
const balT = tex(512, 256, (ctx, larg, haut) => {
  ctx.fillStyle = '#6f6d6b';
  ctx.fillRect(0, 0, larg, haut);
  for (let i = 0; i < 9000; i++) {
    const gris = 62 + rnd() * 105,
      x = rnd() * larg,
      y = rnd() * haut,
      cote = 2 + rnd() * 3;
    ctx.fillStyle = 'rgba(20,20,22,.55)';
    ctx.fillRect(x + 0.8, y + 0.8, cote, cote * 1.1);
    ctx.fillStyle = `rgb(${(gris + 4) | 0},${(gris + 1) | 0},${(gris - 4) | 0})`;
    ctx.fillRect(x, y, cote, cote);
  }
  ctx.fillStyle = '#c9c4ba';
  for (const x of [0.295, 0.705])
    for (const y of [0.06, 0.31, 0.56, 0.81]) ctx.fillRect((x - 0.118) * larg, y * haut, 0.236 * larg, 0.115 * haut);
});
const hsh = graine => {
  let s = (graine * 7919 + 12345) % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
const GH = new Map();
function rowH(i) {
  let rangee = GH.get(i);
  if (rangee) return rangee;
  const s = i * DS,
    pt = at(s),
    nbCol = OO.length,
    fz = pt.z - 0.9,
    viaduc = isVia(s),
    open = !inTun(s) && !viaduc,
    emp = s < V0 ? null : eV(s).map((x, k) => (k ? Math.max(6.8, x + 4.5) : Math.min(-6.8, x - 4.5)));
  rangee = { h: new Float32Array(nbCol), n: new Uint8Array(nbCol) };
  for (let j = 0; j < nbCol; j++) {
    const off = OO[j],
      ab = Math.abs(off);
    const alt = TR[i * nbCol + j];
    let hh = alt;
    if (open) {
      const wb = NF.mw[i] & (off < 0 ? 1 : 2);
      if (wb && alt < fz) {
        hh = ab < 1 ? fz : Math.min(alt, fz);
        rangee.h[j] = hh;
        rangee.n[j] = ab < 8 ? 1 : 0;
        continue;
      }
      let ecart = ab - (s > LAV - 25 && s < LGN.tranchee ? HW(s) : 6.8);
      if (emp) {
        // la première colonne hors de l'emprise reste plane
        const pres = OO[off < 0 ? j + 1 : j - 1] ?? 0;
        ecart = pres > emp[0] && pres < emp[1] ? 0 : Math.max(emp[0] - off, off - emp[1]);
      }
      if (ecart <= 0) {
        hh = fz;
        rangee.n[j] = 1;
      } else if ((wz(s) || wb) && alt > fz) hh = alt;
      else {
        hh = clamp(alt, fz - ecart / 1.8, fz + ecart / 1.8);
        rangee.n[j] = Math.abs(hh - alt) > 0.4 ? 1 : 0;
      }
    } else if (viaduc) hh = Math.min(alt, pt.z - 4);
    rangee.h[j] = hh;
  }
  if (GH.size > 900) GH.clear();
  GH.set(i, rangee);
  return rangee;
}
const gnd = (s, off) => {
  const rang = clamp(s / DS, 0, nbPts - 1.001),
    i = rang | 0,
    part = rang - i,
    h0 = rowH(i).h,
    h1 = rowH(i + 1).h,
    nbCol = OO.length;
  let j = 0;
  while (j < nbCol - 2 && OO[j + 1] < off) j++;
  const part2 = clamp((off - OO[j]) / (OO[j + 1] - OO[j]), 0, 1);
  return mix(mix(h0[j], h0[j + 1], part2), mix(h1[j], h1[j + 1], part2), part);
};
const gA = (px, py, s) => {
  const pt = at(s),
    avance = (px - pt.x) * pt.hx + (py - pt.y) * pt.hy,
    s2 = clamp(s + avance, 0, longLigne - 1),
    pt2 = at(s2);
  return gnd(s2, (px - pt2.x) * pt2.hy - (py - pt2.y) * pt2.hx);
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
const trou = (pA, pB) => {
  const proche = pt => {
      let iMin = 0,
        dMin = 1e12;
      for (let i = 30; i < 84; i++) {
        const d2 = (trace.x[i] - pt[0]) ** 2 + (trace.y[i] - pt[1]) ** 2;
        if (d2 < dMin) ((dMin = d2), (iMin = i));
      }
      const ex = pt[0] - trace.x[iMin],
        ey = pt[1] - trace.y[iMin];
      return [iMin * DS + ex * hx[iMin] + ey * hy[iMin], ex * hy[iMin] - ey * hx[iMin]];
    },
    [sa, oa] = proche(pA),
    [sc_, oc] = proche(pB);
  if (oa * oc > 0 || Math.abs(oc - oa) < 1) return;
  const part = oa / (oa - oc),
    s = mix(sa, sc_, part),
    marge = 5.8 / Math.abs(oc - oa);
  if (!LGN.ville || s < TM || s > 2050) return;
  const z = at(s).z;
  return [Math.max(0, part - marge), Math.min(1, part + marge), z - 1.4, z + 7];
};
const villeG = (L_, org) => {
  const pts = [],
    norm = [],
    cl = [],
    fa = [],
    ix = [],
    lin = hexa => {
      const rvb = teinte(hexa);
      return [rvb.r, rvb.g, rvb.b];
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
    pt = (x, y, z, nx, ny, nz, coul, tu, tv_, type, graine) => {
      pts.push(x - org.x, z - org.z, -(y - org.y));
      norm.push(nx, nz, -ny);
      cl.push(coul[0], coul[1], coul[2]);
      fa.push(tu, tv_, type, graine);
    };
  for (const iBat in PAL) PAL[iBat] = PAL[iBat].map(lin);
  for (const [bx, by, g_, , N_] of L_) {
    const sd = ((bx * 7 + by * 13 + 9973) % 997) / 1010 + 0.005,
      g0 = g_ / 10;
    let hBase = 0,
      A0 = 0;
    const R_ = N_.map(([lo, hi, cs]) => {
      hBase = Math.max(hBase, hi / 10);
      return cs.map((coin, rang) => {
        const contour = [];
        let aire = 0;
        for (let i = 0; i < coin.length; i += 2) contour.push([coin[i] / 10, coin[i + 1] / 10]);
        for (let i = 0; i < contour.length; i++) {
          const p1 = contour[i],
            p2 = contour[(i + 1) % contour.length];
          aire += p1[0] * p2[1] - p2[0] * p1[1];
        }
        if (aire > 0 === rang > 0) contour.reverse(); // contour antihoraire, trous horaires
        if (!rang && lo === 0) A0 += Math.abs(aire / 2);
        return contour;
      });
    });
    const vieux = (bx > 81250 && by > -460 && by < 360) || (bx > 81400 && by >= 360 && by < 900),
      grif = bx > 80520 && bx < 81480 && by < -440 && by > -1400;
    let ty = 2,
      cW = null;
    if (hBase > 75) ty = sd < 0.45 ? 8 : sd < 0.6 ? 6 : 5;
    else if (hBase > 26) ty = grif ? 6 : vieux ? 7 : sd < 0.4 ? 5 : sd < 0.7 ? 6 : sd < 0.85 ? 8 : 7;
    else if (A0 > 1500 && hBase < 14) ty = 4;
    else if (vieux) ty = 7;
    else if (hBase > 13) ty = grif ? (sd < 0.6 ? 6 : 7) : sd < 0.45 ? 7 : sd < 0.7 ? 5 : 2;
    for (const [x, y, type, coul] of REPERES)
      if (Math.hypot(bx - x, by - y) < 62 && hBase > 40) {
        ty = type;
        cW = lin(coul);
      }
    cW = cW || PAL[ty][((sd * 9973) | 0) % PAL[ty].length];
    const cR = TT[((sd * 3331) | 0) % TT.length];
    N_.forEach(([lo_, hi_], iNiv) => {
      const lo = lo_ / 10,
        hi = hi_ / 10,
        q0 = R_[iNiv],
        // dernier petit étage : local technique
        tech = lo > 9 && hi - lo < 7.5 && hi > hBase - 9 && q0[0].length < 14 && iNiv > 0,
        type = tech ? 9 : ty,
        coul = tech ? PAL[9][((sd * 77) | 0) % 3] : cW,
        etage = Math.floor(hi) + 1 + sd,
        par = tech ? 0 : 0.7;
      for (const anneau of q0)
        for (let i = 0; i < anneau.length; i++) {
          const p1 = anneau[i],
            p2 = anneau[(i + 1) % anneau.length],
            dx = p2[0] - p1[0],
            dy = p2[1] - p1[1],
            dist = Math.hypot(dx, dy);
          if (dist < 0.25) continue;
          const ux = dx / dist,
            uy = dy / dist,
            u0 = (p1[0] - bx) * ux + (p1[1] - by) * uy + 500,
            z0 = lo > 0 ? lo : -3,
            pan = (t0, t1, b0, b1) => {
              if (t1 - t0 < 0.001 || b1 - b0 < 0.1) return;
              const base = pts.length / 3;
              for (const [coin, z] of [
                [t0, b0],
                [t1, b0],
                [t1, b1],
                [t0, b1],
              ])
                pt(p1[0] + dx * coin, p1[1] + dy * coin, g0 + z, uy, -ux, 0, coul, u0 + dist * coin, z, type, etage);
              ix.push(base, base + 1, base + 2, base, base + 2, base + 3);
            },
            z1 = hi + par,
            tr = trou(p1, p2);
          if (tr && tr[2] < g0 + z1 && tr[3] > g0 + z0) {
            const [p0, p1, o0, o1] = tr;
            pan(0, p0, z0, z1);
            pan(p1, 1, z0, z1);
            pan(p0, p1, z0, o0 - g0);
            pan(p0, p1, Math.max(z0, o1 - g0), z1);
          } else pan(0, 1, z0, z1);
        }
      const v2 = q0.map(anneau => anneau.map(pt => new T3.Vector2(pt[0], pt[1]))),
        base = pts.length / 3;
      let tr = [];
      try {
        tr = T3.ShapeUtils.triangulateShape(v2[0], v2.slice(1));
      } catch {
        tr = T3.ShapeUtils.triangulateShape(v2[0], []);
      }
      for (const anneau of q0)
        for (const pt2 of anneau)
          pt(pt2[0], pt2[1], g0 + hi, 0, 0, 1, cR, pt2[0] - bx + 500, pt2[1] - by + 500, 10, etage);
      for (const tri of tr) ix.push(base + tri[0], base + tri[1], base + tri[2]);
    });
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
  geo.setAttribute('normal', new T3.Float32BufferAttribute(norm, 3));
  geo.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
  geo.setAttribute('fa', new T3.Float32BufferAttribute(fa, 4));
  geo.setIndex(ix);
  return geo;
};

// ---------- réseau routier (RRN) ----------
const un = (deltas, echelle) => {
    const vals = new Float64Array(deltas.length);
    let cumul = 0;
    for (let i = 0; i < deltas.length; i++) {
      cumul += deltas[i];
      vals[i] = cumul * echelle;
    }
    return vals;
  },
  RW = [11.6, 15.4, 9, 8, 7, 6.2, 5.6, 19],
  rIdx = new Map();
const RD = reseau.r.map((brut, id) => {
  const [classe, ln, nom, drapeaux] = brut,
    x = un(brut[4], 0.2),
    y = un(brut[5], 0.2),
    ss = un(brut[6], 1),
    nb = x.length;
  // chaussées écartées de la gare de Laval
  if (classe === 0 || classe === 2)
    for (let i = 0; i < nb; i++)
      if (pli(ss[i]) > LS - 180 && pli(ss[i]) < LE + 265) {
        const pt = at(ss[i]),
          of = (x[i] - pt.x) * pt.hy - (y[i] - pt.y) * pt.hx,
          ab = Math.abs(of);
        if (ab > 12 && ab < 36) {
          const ecart = ecr(ss[i]) * Math.sign(of);
          x[i] += pt.hy * ecart;
          y[i] -= pt.hx * ecart;
        }
      }
  const tw = drapeaux & 1,
    ty =
      drapeaux & 2
        ? 6
        : classe === 2
          ? 5
          : classe <= 1 && !tw
            ? ln <= 2
              ? 0
              : ln === 3
                ? 1
                : 7
            : tw
              ? classe <= 4
                ? 2
                : 4
              : 3,
    cumul = new Float64Array(nb);
  for (let i = 1; i < nb; i++) cumul[i] = cumul[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
  const route = {
    id,
    k: classe,
    ln,
    name: reseau.names[nom],
    tw,
    ty,
    x,
    y,
    s: ss,
    d: cumul,
    h: un(brut[7], 0.01), // profil en long calculé par ride/profil.py
    br: brut[8] || null,
    off: null,
    g: null,
  };
  let c0 = -1,
    st = 0;
  for (let i = 0; i < nb - 1; i++) {
    const ci = clamp(Math.floor((ss[i] + ss[i + 1]) / 2 / CL), 0, Math.floor((longLigne - 1) / CL));
    if (ci !== c0) {
      if (c0 >= 0) (rIdx.get(c0) || rIdx.set(c0, []).get(c0)).push([route, st, i]);
      c0 = ci;
      st = i;
    }
  }
  if (c0 >= 0) (rIdx.get(c0) || rIdx.set(c0, []).get(c0)).push([route, st, nb - 1]);
  return route;
});
function rH(route, iDeb, iFin) {
  const nb = route.x.length;
  if (!route.off) {
    route.off = new Float32Array(nb).fill(NaN);
    route.g = new Float32Array(nb);
  }
  for (let i = iDeb; i <= iFin; i++)
    if (isNaN(route.off[i])) {
      const pt = at(route.s[i]),
        of = (route.x[i] - pt.x) * pt.hy - (route.y[i] - pt.y) * pt.hx,
        sol = gnd(route.s[i], of);
      route.off[i] = of;
      route.g[i] = sol;
      if (Math.abs(of) > 300) route.h[i] = Math.max(route.h[i], sol + 0.3); // au loin, le relief dessiné est trop grossier pour être creusé
    }
}
const roadT = (() => {
  const toile = document.createElement('canvas');
  toile.width = 1024;
  toile.height = 512;
  const ctx = toile.getContext('2d');
  for (let type = 0; type < 8; type++) {
    const gauche = type * 128,
      larg = RW[type],
      px = metres => gauche + 4 + (metres / larg) * 120,
      ln = (metres, larg, cl, da) => {
        ctx.fillStyle = cl;
        if (da) for (const y of [0, 256]) ctx.fillRect(px(metres) - larg / 2, y, larg, 90);
        else ctx.fillRect(px(metres) - larg / 2, 0, larg, 512);
      };
    ctx.fillStyle = type === 6 ? '#a08c6c' : type === 4 ? '#6b6c6a' : '#56585a';
    ctx.fillRect(gauche, 0, 128, 512);
    for (let i = 0; i < 1400; i++) {
      const clair = rnd() < 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${clair},${clair},${clair},.05)`;
      ctx.fillRect(gauche + rnd() * 128, rnd() * 512, 3, 6);
    }
    const jaune = '#f2b632',
      blanc = '#f4f3ee';
    if (type === 0 || type === 1 || type === 7) {
      const voies = type === 0 ? 2 : type === 1 ? 3 : 4;
      ln(1.2, 2.4, jaune);
      for (let i = 1; i < voies; i++) ln(1.2 + i * 3.7, 2.2, blanc, 1);
      ln(1.2 + voies * 3.7, 2.4, blanc);
    }
    if (type === 2) {
      ln(larg / 2, 2.4, jaune, 1);
      ln(0.9, 2, blanc);
      ln(larg - 0.9, 2, blanc);
    }
    if (type === 3) {
      ln(larg / 2, 2, blanc, 1);
      ln(0.4, 2, jaune);
    }
    if (type === 5) {
      ln(0.7, 2.4, jaune);
      ln(larg - 0.9, 2.4, blanc);
    }
  }
  const texture = new T3.CanvasTexture(toile);
  texture.colorSpace = T3.SRGBColorSpace;
  texture.wrapT = T3.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
})();
// arbres : silhouettes feuillues détaillées (512 px), 3 plans croisés + 1 plan horizontal
function spr(kind) {
  const cote = 512,
    toile = document.createElement('canvas');
  toile.width = cote * 2;
  toile.height = cote;
  const ctx = toile.getContext('2d');
  const R1 = rnd;
  const leaf = (x, y, rayon, clair) => {
    ctx.fillStyle = `rgb(${clair},${clair},${clair})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rayon, rayon * 0.62, R1() * 3.14, 0, 7);
    ctx.fill();
  };
  const br = (x, y, angle, long, larg, niveau) => {
    const x2 = x + Math.cos(angle) * long,
      y2 = y + Math.sin(angle) * long;
    ctx.strokeStyle = kind === 'bare' ? '#a79d94' : '#4a4038';
    ctx.lineWidth = larg;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (niveau > 0)
      for (let i = 0; i < (niveau > 3 ? 3 : kind === 'bare' ? 4 : 2); i++)
        br(
          x + (x2 - x) * (0.55 + 0.45 * R1()),
          y + (y2 - y) * (0.55 + 0.45 * R1()),
          angle + (R1() - 0.5) * 1.5,
          long * (0.6 + 0.25 * R1()),
          Math.max(larg * 0.6, 1.1),
          niveau - 1,
        );
  };
  ctx.lineCap = 'round';
  if (kind === 'con') {
    ctx.fillStyle = '#4a4038';
    ctx.fillRect(cote / 2 - 7, cote * 0.86, 14, cote * 0.14);
    for (let i = 0; i < 5200; i++) {
      const part = Math.pow(R1(), 0.72),
        y = cote * (0.03 + 0.88 * part),
        lay = 0.78 + 0.22 * Math.sin(part * 46),
        etendue = cote * 0.235 * part * lay + 3,
        x = cote / 2 + (R1() + R1() - 1) * etendue,
        sh = (x - cote / 2) / etendue;
      const long = 70 + 90 * R1() * (1 - 0.35 * part) + 45 * -sh;
      ctx.strokeStyle = `rgb(${long},${long},${long})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sign(x - cote / 2) * (6 + 9 * R1()), y + 5 + 7 * R1());
      ctx.stroke();
    }
    for (let i = 0; i < 2600; i++) {
      const angle = R1() * 6.28,
        rayon = Math.sqrt(R1()),
        x = cote * 1.5 + Math.cos(angle) * rayon * cote * 0.22,
        y = cote / 2 + Math.sin(angle) * rayon * cote * 0.22;
      leaf(x, y, 4 + 4 * R1(), 150 - 85 * rayon + 50 * R1());
    }
  } else {
    br(cote / 2, cote, -1.57, cote * 0.3, 17, kind === 'bare' ? 5 : 3);
    if (kind === 'dec') {
      const boules = [];
      for (let i = 0; i < 26; i++) {
        const angle = R1() * 6.28,
          rayon = Math.sqrt(R1());
        boules.push([
          cote / 2 + Math.cos(angle) * rayon * cote * 0.25,
          cote * 0.4 + Math.sin(angle) * rayon * cote * 0.28,
          cote * (0.07 + 0.07 * R1()),
        ]);
      }
      boules.sort((prem, suiv) => suiv[1] - prem[1]);
      for (const [x, y, boule] of boules)
        for (let i = 0; i < 230; i++) {
          const angle = R1() * 6.28,
            ecart = Math.pow(R1(), 0.55) * boule * 1.15,
            fx = x + Math.cos(angle) * ecart,
            fy = y + Math.sin(angle) * ecart;
          const clair = clamp(
            118 + (-(fy - y) / boule) * 46 + (-(fx - x) / boule) * 20 + (cote * 0.4 - y) * 0.22 + (R1() - 0.5) * 62,
            34,
            250,
          );
          leaf(fx, fy, 3 + 4.2 * R1(), clair | 0);
        }
      for (let i = 0; i < 4200; i++) {
        const angle = R1() * 6.28,
          rayon = Math.sqrt(R1()),
          bord = 0.86 + 0.14 * Math.sin(angle * 5 + 1),
          fx = cote * 1.5 + Math.cos(angle) * rayon * cote * 0.27 * bord,
          fy = cote / 2 + Math.sin(angle) * rayon * cote * 0.27 * bord;
        leaf(fx, fy, 4 + 4.5 * R1(), clamp(205 - 110 * rayon + (R1() - 0.5) * 70, 30, 250) | 0);
      }
    } else
      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * 6.28;
        ctx.save();
        br(cote * 1.5, cote / 2, angle, cote * 0.11, 5, 3);
        ctx.restore();
      }
  }
  const texture = new T3.CanvasTexture(toile);
  texture.colorSpace = T3.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function maisT(feuilles, ep) {
  const texture = tex(512, 256, (ctx, larg, haut) => {
    for (let i = 0; i < 230; i++) {
      const x = rnd() * larg,
        t0 = haut * (0.03 + 0.2 * rnd()),
        part = i / 230;
      ctx.strokeStyle = ctx.fillStyle = feuilles[(rnd() * 4) | 0];
      ctx.globalAlpha = 1;
      ctx.filter = `brightness(${(0.45 + 0.6 * part).toFixed(2)})`;
      for (const xs of [x - larg, x, x + larg]) {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(xs, haut);
        ctx.lineTo(xs, t0);
        ctx.stroke();
        for (let iFeuille = 0; iFeuille < 8; iFeuille++) {
          const y = t0 + 14 + ((haut - t0 - 14) * iFeuille) / 8,
            penche = ((iFeuille + i) % 2 ? 1 : -1) * (16 + ((i * 7 + iFeuille * 5) % 15));
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(xs, y + 10);
          ctx.quadraticCurveTo(xs + penche * 0.6, y - 16, xs + penche, y + 9);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = ep;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, t0);
      ctx.lineTo(x + 2, t0 - 9);
      ctx.stroke();
    }
  });
  return texture;
}
const herbT = (() => {
    const toile = document.createElement('canvas');
    toile.width = 256;
    toile.height = 128;
    const ctx = toile.getContext('2d');
    for (let i = 0; i < 420; i++) {
      const x = 8 + rnd() * 240,
        long = (26 + rnd() * 96) * Math.pow(1 - Math.abs(x - 128) / 132, 0.7),
        devers_ = (rnd() - 0.5) * 34,
        vert = (90 + rnd() * 140) | 0;
      ctx.strokeStyle = `rgb(${vert},${vert},${(vert * 0.8) | 0})`;
      ctx.lineWidth = 1.6 + rnd() * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, 128);
      ctx.quadraticCurveTo(x + devers_ * 0.3, 128 - long * 0.6, x + devers_, 128 - long);
      ctx.stroke();
    }
    const texture = new T3.CanvasTexture(toile);
    texture.colorSpace = T3.SRGBColorSpace;
    return texture;
  })(),
  fenT = (() => {
    const toile = document.createElement('canvas');
    toile.width = 256;
    toile.height = 128;
    const ctx = toile.getContext('2d');
    ctx.strokeStyle = '#9aa0a0';
    ctx.lineWidth = 2.4;
    for (let i = 0; i <= 16; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 16, 0);
      ctx.lineTo(i * 16, 128);
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 3 + i * 15);
      ctx.lineTo(256, 3 + i * 15);
      ctx.stroke();
    }
    const texture = new T3.CanvasTexture(toile);
    texture.colorSpace = T3.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T3.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
  })();
const TS = { dec: spr('dec'), con: spr('con'), bare: spr('bare') };
const matieres = {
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
for (const cle of ['tree', 'con2', 'herb'])
  matieres[cle].onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;',
    );
  };
// maïs : uv.x négatif = dessus du champ (sens des rangs en degrés), sinon lisière avec la texture de tiges
for (const [cle, bas_, haut_] of [
  ['maisE', '.045,.085,.022', '.12,.17,.05'],
  ['maisA', '.105,.08,.045', '.225,.172,.10'],
]) {
  matieres[cle].customProgramCacheKey = () => cle; // sinon three.js réutilise le programme de l'autre saison
  matieres[cle].onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vl;varying float vr;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvl=position;vr=uv.x;');
    shader.fragmentShader =
      'precision highp float;\n' +
      shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vl;varying float vr;' + NS)
        .replace(
          '#include <map_fragment>',
          `if(vr<-.5){float an=(-vr-1.)/180.*3.14159265;vec2 w=vec2(vl.x,-vl.z),r=vec2(cos(an),sin(an));float p=dot(w,vec2(-r.y,r.x))/.76,l=dot(w,r),fw=fwidth(p);vec2 n=vec2(p,l)+900.;float t=ns(vec2(n.x*2.,n.y*3.)),g=ns(w*.06+50.),f=smoothstep(.2,.7,fw);float ro=mix(smoothstep(-.35,.75,cos(p*6.2831853)+(t-.5)*1.5),.62,f);diffuseColor.rgb=mix(vec3(${bas_})*.45,mix(vec3(${bas_}),vec3(${haut_}),mix(t,.5,f)),ro)*(.72+.34*g+.24*ns(vec2(p*.11,l*.012)+30.));}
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
  mt.onBeforeCompile = shader => {
    shader.uniforms.win = unif.win;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vl;' + (at_ ? 'attribute float aU;varying float vu;' : ''),
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvl=position;' + (at_ ? 'vu=aU;' : ''));
    shader.fragmentShader =
      'precision highp float;\n' +
      shader.fragmentShader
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
  matieres.bank,
  0,
  `float he=1.-smoothstep(.20,.26,k.g);if(he>0.){vec3 v=mix(k*vec3(.80,1.02,.82),k*vec3(1.30,1.12,1.05),smoothstep(.3,.75,a*.6+b*.4));k=mix(k,v*(.78+.44*b+pr*(c-.5)*.6),he);}else k*=.90+.12*a+.08*b;`,
);
sol_(
  matieres.chem,
  1,
  `float r=min(abs(vu-.24),abs(vu-.76)),bo=min(vu,1.-vu);float og=1.-smoothstep(.09,.17,r+(b-.5)*.05);float he=max(1.-smoothstep(.02,.09,bo+(b-.5)*.06),(1.-og)*smoothstep(.35,.7,b*.7+a*.3)*smoothstep(260.,60.,D));k*=mix(.80,1.06,og)*(.88+.2*a+pr*(c-.5)*.35);k=mix(k,vec3(.105,.115,.05)*(.75+.5*c),he*.8);if(win>.5)k=mix(vec3(.72,.77,.84)*(.92+.12*b),k*.6+.22,og*.45*smoothstep(.2,.7,b));`,
);
matieres.bld.onBeforeCompile = shader => {
  shader.uniforms.tE = unif.tE;
  shader.uniforms.night = unif.night;
  shader.uniforms.sky = unif.sky;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 fa;varying vec4 vf;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvf=fa;');
  shader.fragmentShader =
    'precision highp float;\n' +
    shader.fragmentShader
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
  let nb = 0,
    ni = 0;
  for (const geo of gs) {
    nb += geo.attributes.position.count;
    ni += geo.index ? geo.index.count : geo.attributes.position.count;
  }
  const pts = new Float32Array(nb * 3),
    norm = new Float32Array(nb * 3),
    uv = new Float32Array(nb * 2),
    ix = new Uint16Array(ni);
  let iPt = 0,
    iIdx = 0;
  for (const geo of gs) {
    pts.set(geo.attributes.position.array, iPt * 3);
    norm.set(geo.attributes.normal.array, iPt * 3);
    if (geo.attributes.uv) uv.set(geo.attributes.uv.array, iPt * 2);
    const nbPt = geo.attributes.position.count;
    if (geo.index) for (let i = 0; i < geo.index.count; i++) ix[iIdx++] = geo.index.array[i] + iPt;
    else for (let i = 0; i < nbPt; i++) ix[iIdx++] = i + iPt;
    iPt += nbPt;
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.BufferAttribute(pts, 3));
  geo.setAttribute('normal', new T3.BufferAttribute(norm, 3));
  geo.setAttribute('uv', new T3.BufferAttribute(uv, 2));
  geo.setIndex(new T3.BufferAttribute(ix, 1));
  return geo;
}
const box = (larg, haut, prof, x = 0, y = 0, z = 0) => new T3.BoxGeometry(larg, haut, prof).translate(x, y, z);
const tint = (geo, couleur) => {
  const positions = geo.attributes.position,
    coul = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) {
    const teinte_ = couleur(positions.getX(i), positions.getY(i), positions.getZ(i));
    coul[i * 3] = coul[i * 3 + 1] = coul[i * 3 + 2] = teinte_;
  }
  geo.setAttribute('color', new T3.BufferAttribute(coul, 3));
  return geo;
};
const mkTr = cap => {
    const pts = [],
      Nn = [],
      Uv = [],
      idx = [];
    const carte = (coins, uv) => {
      const base = pts.length / 3;
      for (let i = 0; i < 4; i++) {
        pts.push(...coins[i]);
        const normale = vec(coins[i][0] * 1.1, 0.75 + coins[i][1] * 0.3, coins[i][2] * 1.1).normalize();
        Nn.push(normale.x, normale.y, normale.z);
        Uv.push(...uv[i]);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI,
        x = Math.cos(angle) * 0.5,
        z = Math.sin(angle) * 0.5;
      carte(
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
      carte(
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
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setAttribute('normal', new T3.Float32BufferAttribute(Nn, 3));
    geo.setAttribute('uv', new T3.Float32BufferAttribute(Uv, 2));
    geo.setIndex(idx);
    return geo;
  },
  gTr = mkTr(1),
  gTc = mkTr(0),
  gMast = merge([box(0.26, 8, 0.26, 0, 3.4, 0), box(3.6, 0.1, 0.1, -1.8, 6.9, 0), box(3.4, 0.07, 0.07, -1.7, 5.7, 0)]),
  gSh = (() => {
    const geo = new T3.CylinderGeometry(1, 1, 1, 20, 1);
    geo.scale(1.75, 1, 1.05);
    geo.translate(0, 0.5, 0);
    return geo;
  })(),
  gBal = new T3.CylinderGeometry(0.75, 0.75, 1.25, 14).rotateZ(Math.PI / 2),
  gCap = (() => {
    const forme = new T3.Shape();
    forme.moveTo(-1.75, 0);
    forme.lineTo(1.75, 0);
    forme.quadraticCurveTo(2.1, 0.9, 3.1, 1.1);
    forme.lineTo(3.1, 1.38);
    forme.lineTo(-3.1, 1.38);
    forme.lineTo(-3.1, 1.1);
    forme.quadraticCurveTo(-2.1, 0.9, -1.75, 0);
    const geo = new T3.ExtrudeGeometry(forme, { depth: 2.1, bevelEnabled: false, curveSegments: 8 });
    geo.translate(0, 0, -1.05);
    return geo;
  })();
const gEt = new T3.PlaneGeometry(0.8, 0.8),
  gPk = new T3.PlaneGeometry(0.75, 0.5);
{
  const toile = document.createElement('canvas');
  toile.width = toile.height = 64;
  const ctx = toile.getContext('2d');
  ctx.fillStyle = '#1c4fa0';
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 60, 60);
  ctx.fillStyle = '#ffd83a';
  ctx.beginPath();
  ctx.moveTo(12, 14);
  ctx.lineTo(52, 32);
  ctx.lineTo(12, 50);
  ctx.fill();
  const texture = new T3.CanvasTexture(toile);
  texture.colorSpace = T3.SRGBColorSpace;
  matieres.etcs.map = texture;
  matieres.etcs.side = T3.DoubleSide;
}
const PKM = new Map(),
  pkM = km => {
    if (PKM.has(km)) return PKM.get(km);
    const toile = document.createElement('canvas');
    toile.width = 96;
    toile.height = 64;
    const ctx = toile.getContext('2d');
    ctx.fillStyle = '#f4f3ee';
    ctx.fillRect(0, 0, 96, 64);
    ctx.fillStyle = '#15262b';
    ctx.font = '700 44px Overpass,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(km, 48, 35);
    const texture = new T3.CanvasTexture(toile);
    texture.colorSpace = T3.SRGBColorSpace;
    const matiere = lam(0xffffff, { map: texture, side: T3.DoubleSide });
    PKM.set(km, matiere);
    return matiere;
  };

// ---------- tronçons ----------

// dv : la voie suit le dévers, chaque voie tournant autour de son rail bas ; le pied du ballast ne bouge pas
function sweep(prof, s0, s1, st, org, o0, uvs, dv) {
  const nb = Math.max(1, Math.ceil((s1 - s0) / st)),
    nbProf = prof.length,
    pts = new Float32Array((nb + 1) * nbProf * 3),
    uv = new Float32Array((nb + 1) * nbProf * 2),
    ix = [];
  for (let i = 0; i <= nb; i++) {
    const s = s0 + ((s1 - s0) * i) / nb,
      pt = at(s);
    const ob = typeof o0 === 'function' ? o0(s) : o0,
      pente = dv ? devers(s) : 0;
    for (let j = 0; j < nbProf; j++) {
      const dec = ob + prof[j][0],
        idx = i * nbProf + j;
      pts[idx * 3] = pt.x + pt.hy * dec - org.x;
      pts[idx * 3 + 1] =
        pt.z + prof[j][1] + (pente && prof[j][1] > -0.5 ? pente * prof[j][0] + Math.abs(pente) * 0.75 : 0) - org.z;
      pts[idx * 3 + 2] = -(pt.y - pt.hx * dec - org.y);
      uv[idx * 2] = uvs ? uvs[j] : 0;
      uv[idx * 2 + 1] = (s - s0) / 2.4;
      if (i < nb && j < nbProf - 1) {
        const suiv = idx + nbProf;
        ix.push(idx, suiv, idx + 1, idx + 1, suiv, suiv + 1);
      }
    }
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.BufferAttribute(pts, 3));
  geo.setAttribute('uv', new T3.BufferAttribute(uv, 2));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return geo;
}
// décor d'un tronçon, par étapes d'une ou deux millisecondes : l'ordre des sections compte (tirages au hasard communs, « cell » rempli par les routes)
function* chantier(ci) {
  const s0 = ci * CL,
    s1 = Math.min(s0 + CL, longLigne),
    groupe = new T3.Group(),
    pt = at((s0 + s1) / 2),
    org = { x: pt.x, y: pt.y, z: pt.z },
    rd = hsh(ci + 1),
    R2 = Math.round((s1 - s0) / DS),
    nbCol = OO.length;
  groupe.userData.o = org;
  const add = (geo, mat) => {
    const maille = new T3.Mesh(geo, mat);
    maille.receiveShadow = mat !== matieres.tun;
    maille.castShadow = mat === matieres.con || mat === matieres.red;
    groupe.add(maille);
    return maille;
  };
  const inst = (geo, mat, nb, place, couleur) => {
    if (!nb) return;
    const maille = new T3.InstancedMesh(geo, mat, nb);
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const bo = new T3.Box3(),
      rg = geo.boundingSphere.center.length() + geo.boundingSphere.radius;
    let echelle = 0;
    for (let i = 0; i < nb; i++) {
      place(i, dm);
      dm.updateMatrix();
      bo.expandByPoint(dm.position);
      echelle = Math.max(echelle, dm.scale.x, dm.scale.y, dm.scale.z);
      maille.setMatrixAt(i, dm.matrix);
      if (couleur) maille.setColorAt(i, couleur(i));
    }
    // sphère exacte : ce qui est hors champ, ou hors de la zone d'ombre, n'est pas dessiné
    maille.boundingSphere = bo.getBoundingSphere(new T3.Sphere());
    maille.boundingSphere.radius += rg * echelle;
    groupe.add(maille);
    return maille;
  };
  const put = (objet, s, off, alt) => {
    const pt = at(s, off, 0);
    objet.position.set(pt.x - org.x, alt - org.z, -(pt.y - org.y));
    objet.rotation.set(0, Math.atan2(-pt.hx, pt.hy) * -1, 0);
    objet.rotation.y = -Math.atan2(pt.hx, pt.hy);
    objet.scale.set(1, 1, 1);
    return pt;
  };
  const mkG = (pts, idx) => {
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };
  const runs = (str, bit, fait) => {
      const i0 = Math.round(s0 / DS),
        i1 = Math.min(Math.round(s1 / DS), nbPts - 1);
      let debut = -1;
      for (let i = i0; i <= i1; i++) {
        const actif = i < i1 && str[i] & bit;
        if (actif && debut < 0) debut = i;
        if (!actif && debut >= 0) {
          fait(debut * DS, i * DS);
          debut = -1;
        }
      }
    },
    strip = (sDeb, sFin, st, profil) => {
      const pts = [],
        idx = [],
        nb = Math.max(1, Math.ceil((sFin - sDeb) / st));
      let nbProf = 0;
      for (let i = 0; i <= nb; i++) {
        const s = mix(sDeb, sFin, i / nb),
          coupe = profil(s);
        nbProf = coupe.length;
        for (const [dec, z] of coupe) {
          const pt = at(s, dec);
          pts.push(pt.x - org.x, z - org.z, -(pt.y - org.y));
        }
        if (i)
          for (let j = 0; j < nbProf - 1; j++) {
            const base = (i - 1) * nbProf + j;
            idx.push(base, base + nbProf, base + 1, base + 1, base + nbProf, base + nbProf + 1);
          }
      }
      const geo = new T3.BufferGeometry();
      geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
      geo.setIndex(idx);
      const geo2 = geo.toNonIndexed();
      geo2.computeVertexNormals();
      return geo2;
    };
  // decor : ce que les sections se partagent (décor du tronçon et aides) ; chacune peut y ajouter ce dont les suivantes ont besoin
  const decor = { ci, s0, s1, g: groupe, o: pt, org, rd, R2, K: nbCol, add, inst, put, mkG, runs, strip };
  yield groupe;
  for (const section of SECTIONS) {
    const suite = section(decor);
    if (suite) yield* suite; // sections longues : elles rendent la main d'elles-mêmes
    yield groupe;
  }
  return groupe;
}
const SECTIONS = [
  decorSol,
  decorVoie,
  decorViaducs,
  decorCatenaire,
  decorTunnel,
  decorRoutes,
  decorLampadaires,
  decorArbres,
  decorCultures,
  decorClotures,
  decorBatiments,
  decorPlateforme,
  decorGalerieMontreal,
  decorPortails,
  decorReperes,
  decorEquipements,
  decorPassagesAgricoles,
  decorPassagesNiveau,
  decorGareLaval,
  decorQuais,
  decorEtiquettes,
];
// d'un seul coup
function build(ci) {
  const travail = chantier(ci);
  let etape;
  do etape = travail.next();
  while (!etape.done);
  return etape.value;
}
{
  const vus = {};
  for (const x of reseau.x) {
    if (vus[x[1]] != null && x[0] - vus[x[1]] < 1100) x[4] = 1;
    else vus[x[1]] = x[0];
  }
}
const LT = new Map();
const PLC = (
  LGN.lieux || [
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
  ]
).map(lieu => {
  // LGN.lieux donne déjà x et y
  const x = LGN.lieux ? lieu[1] : (lieu[2] + 74.6) * 111320 * Math.cos((45.5 * Math.PI) / 180),
    y = LGN.lieux ? lieu[2] : (lieu[1] - 45.5) * 111195;
  return { n: dico(lieu[0]), x, y, h: Math.max(el(x, y), 0) + lieu[3] };
});
const plG = new T3.Group();
sc.add(plG);
function lab(groupe, texte, big, x, y, z) {
  let etiq = LT.get(texte + big);
  if (!etiq) {
    const toile = document.createElement('canvas'),
      ctx = toile.getContext('2d'),
      police = '600 44px Overpass,"Segoe UI",sans-serif';
    ctx.font = police;
    toile.width = Math.ceil(ctx.measureText(texte).width) + 44;
    toile.height = 70;
    ctx.font = police;
    ctx.fillStyle = big ? '#0d5c3f' : '#20343b';
    if (big === 2) {
      ctx.shadowColor = 'rgba(0,14,20,.95)';
      ctx.shadowBlur = 9;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(6,24,30,.75)';
      ctx.textBaseline = 'middle';
      ctx.strokeText(texte, 22, 38);
    } else {
      ctx.beginPath();
      ctx.roundRect(1, 1, toile.width - 2, 68, 12);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(5, 5, toile.width - 10, 60, 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.fillText(texte, 22, 38);
    const tx = new T3.CanvasTexture(toile);
    tx.colorSpace = T3.SRGBColorSpace;
    etiq = {
      m: new T3.SpriteMaterial({
        map: tx,
        sizeAttenuation: false,
        fog: false,
        toneMapped: false,
        transparent: true,
        depthTest: false,
      }),
      r: toile.width / 70,
    };
    LT.set(texte + big, etiq);
  }
  const maille = new T3.Sprite(etiq.m);
  maille.position.set(x, y, z);
  const taille = big === 2 ? 0.034 : big ? 0.036 : 0.027;
  maille.scale.set(taille * etiq.r, taille, 1);
  maille.userData = { lab: 1, big, k: taille, r: etiq.r };
  maille.center.set(0.5, 0);
  maille.layers.set(1);
  groupe.add(maille);
  return maille;
}
const gLamp = merge([
  box(0.18, 10, 0.18, 0, 5, 0),
  box(0.14, 0.14, 2.6, 0, 10, 1.2),
  box(0.3, 0.12, 0.8, 0, 9.95, 2.4),
]);

const frus = (l0, l1, w0, w1, y0, y1, cx0, cx1, coul) => {
  const geo = new T3.BoxGeometry(1, 1, 1).toNonIndexed(),
    positions = geo.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const enHaut = positions.getY(i) > 0;
    positions.setXYZ(
      i,
      (enHaut ? cx1 : cx0) + (Math.sign(positions.getX(i)) * (enHaut ? l1 : l0)) / 2,
      enHaut ? y1 : y0,
      (Math.sign(positions.getZ(i)) * (enHaut ? w1 : w0)) / 2,
    );
  }
  geo.computeVertexNormals();
  return tint(geo, () => coul);
};
function mergeC(gs) {
  const geo = merge(gs),
    nb = geo.attributes.position.count,
    coul = new Float32Array(nb * 3);
  let rang = 0;
  for (const geo of gs) {
    coul.set(geo.attributes.color.array, rang);
    rang += geo.attributes.color.count * 3;
  }
  geo.setAttribute('color', new T3.BufferAttribute(coul, 3));
  return geo;
}
const whl = (x, z, rayon) =>
  tint(new T3.CylinderGeometry(rayon, rayon, 0.26, 9).rotateX(Math.PI / 2).translate(x, rayon, z), () => 0.06);
const gCar = mergeC([
  frus(4.55, 4.35, 1.84, 1.72, 0.3, 0.82, 0, 0, 1),
  frus(4.35, 3.1, 1.72, 1.5, 0.82, 0.98, 0, -0.1, 0.95),
  frus(3.05, 1.75, 1.5, 1.18, 0.98, 1.46, -0.12, -0.2, 0.09),
  frus(1.74, 1.6, 1.19, 1.1, 1.46, 1.5, -0.2, -0.2, 0.95),
  ...[-1.4, 1.4].flatMap(x => [-0.8, 0.8].map(z => whl(x, z, 0.33))),
]);
// au-delà de 300 m : ni roues ni détails
const gCarL = mergeC([
  frus(4.55, 4.35, 1.84, 1.72, 0.3, 0.98, 0, 0, 1),
  frus(3.05, 1.75, 1.5, 1.18, 0.98, 1.46, -0.12, -0.2, 0.09),
  frus(1.74, 1.6, 1.19, 1.1, 1.46, 1.5, -0.2, -0.2, 0.95),
]);
const gTruck = mergeC([
  frus(12.6, 12.6, 2.5, 2.5, 1.1, 3.95, -1.9, -1.9, 1),
  frus(2.4, 1.9, 2.45, 2.3, 0.6, 3.1, 6.1, 5.95, 0.55),
  frus(0.5, 0.35, 2.2, 2, 1.8, 2.8, 7.15, 7.0, 0.08),
  frus(14.5, 14.5, 1.2, 1.2, 0.6, 1, -0.3, -0.3, 0.12),
  ...[-6.8, -5.6, 3.6, 4.6, 6.6].flatMap(x => [-1, 1].map(z => whl(x, z, 0.5))),
]);
for (const lieu of PLC) {
  const etiq = lab(plG, lieu.n, 2, 0, 0, 0);
  etiq.userData.p = lieu;
}

// ---------- tronçons : sol ----------
// sol : relief, photo aérienne et cultures
function decorSol(decor) {
  const { ci, s0, s1, g: groupe, org, R2, K: nbCol, add } = decor;
  // terrain
  const pts = new Float32Array((R2 + 1) * nbCol * 3),
    plan = new Float32Array((R2 + 1) * nbCol * 2),
    nr = new Float32Array((R2 + 1) * nbCol),
    base = new Float32Array((R2 + 1) * nbCol),
    ix = [];
  for (let i = 0; i <= R2; i++) {
    const s = s0 + i * DS,
      pt = at(s),
      rh = rowH(Math.min(ci * (CL / DS) + i, nbPts - 1));
    for (let j = 0; j < nbCol; j++) {
      const off = OO[j],
        x = pt.x + pt.hy * off,
        y = pt.y - pt.hx * off,
        idx = i * nbCol + j;
      let hh = rh.h[j];
      nr[idx] = rh.n[j];
      base[idx] = hh;
      if (Math.abs(off) >= 1000 && cls(x, y) === 1) hh += 10;
      pts[idx * 3] = x - org.x;
      pts[idx * 3 + 1] = hh - org.z;
      pts[idx * 3 + 2] = -(y - org.y);
      plan[idx * 2] = x;
      plan[idx * 2 + 1] = y;
      if (
        i < R2 &&
        j < nbCol - 1 &&
        !repli(s + 12, (OO[j] + OO[j + 1]) / 2) &&
        !(s > LAV - 46 && s < LAV - 21 && Math.abs(OO[j] + OO[j + 1]) < 18)
      ) {
        const suiv = idx + nbCol;
        ix.push(idx, idx + 1, suiv, idx + 1, suiv + 1, suiv);
      }
    }
  }
  const tg = new T3.BufferGeometry();
  tg.setAttribute('position', new T3.BufferAttribute(pts, 3));
  tg.setAttribute('wp', new T3.BufferAttribute(plan, 2));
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
      uh = new Float32Array((R2 + 1) * nbCol * 3);
    for (let i = 0; i <= R2; i++)
      for (let j = 0; j < nbCol; j++) {
        const ecart = Math.min(Math.abs(OO[j]), 750),
          idx = (i * nbCol + j) * 3;
        let zone = 0;
        while (zone < 3 && KN[zone + 1] < ecart) zone++;
        uh[idx] =
          0.5 + (Math.sign(OO[j]) * mix(KP[zone], KP[zone + 1], (ecart - KN[zone]) / (KN[zone + 1] - KN[zone]))) / 1024;
        uh[idx + 1] = (0.5 + (511 * i) / R2) / 512;
        uh[idx + 2] = OO[j];
      }
    tg.setAttribute('uh', new T3.BufferAttribute(uh, 3));
    const texture = new T3.Texture(hB),
      nb = Math.round((s1 - s0) / 4),
      a0 = Math.round((s0 % 20000) / 4) * 600,
      kd = new Uint8Array(200 * nb * 4);
    for (let i = 0; i < 200 * nb; i++)
      for (let canal = 0; canal < 3; canal++) kd[i * 4 + canal] = kB.d[a0 + i * 3 + canal];
    texture.flipY = false;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    const tk_ = new T3.DataTexture(kd, 200, nb, T3.RGBAFormat, T3.UnsignedByteType);
    tk_.needsUpdate = true;
    tM_ = mkTerr({ tH: { value: texture }, tK: { value: tk_ } });
    const cle = hk(ci);
    groupe.userData.ch = () => {
      texture.dispose();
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
    const rang = clamp((s - s0) / DS, 0, R2 - 0.001),
      i = rang | 0,
      partS = rang - i;
    let j = 0;
    while (j < nbCol - 2 && OO[j + 1] < off) j++;
    const partO = (off - OO[j]) / (OO[j + 1] - OO[j]);
    return mix(
      mix(base[i * nbCol + j], base[i * nbCol + j + 1], partO),
      mix(base[(i + 1) * nbCol + j], base[(i + 1) * nbCol + j + 1], partO),
      partS,
    );
  };
  Object.assign(decor, { tM_, hat });
}

// ---------- tronçons : voie, ouvrages et tunnel ----------
// ballast et rails des deux voies
function decorVoie(decor) {
  const { s0, s1, org, add } = decor;
  // voie
  const tI = s0 < LAV - 20 && s1 > TM,
    tA = Math.max(s0, TM),
    tB = Math.min(s1, LAV - 20);
  if (s0 >= V0) {
    CAB.reseau.voies(decor);
    return void Object.assign(decor, { tI, tA, tB });
  }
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
      matieres.bal,
    );
    for (const file of [-0.75, 0.75])
      rails.push(
        sweep(
          [
            [file - 0.045, -0.2],
            [file - 0.045, 0],
            [file + 0.045, 0],
            [file + 0.045, -0.2],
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
  add(merge(rails), matieres.rail);
  Object.assign(decor, { tI, tA, tB });
}

// tabliers, piles et chevêtres
function decorViaducs(decor) {
  const { s0, s1, org, R2, add, inst, put, hat } = decor;
  if (s0 >= V0) return void CAB.reseau.ponts(decor);
  // viaducs
  let a0 = -1;
  for (let i = 0; i <= R2; i++) {
    const viaduc = i < R2 && isVia(s0 + i * DS);
    if (viaduc && a0 < 0) a0 = i;
    if (!viaduc && a0 >= 0) {
      const sDeb = s0 + a0 * DS,
        sFin = s0 + i * DS;
      add(
        sweep(
          sDeb < 1000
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
          sDeb,
          sFin,
          12.5,
          org,
          0,
        ),
        matieres.via,
      );
      a0 = -1;
    }
  }
  {
    const pl = NF.pi.filter(pile => pile[0] >= s0 && pile[0] < s1),
      ce = pl.filter(pile => !pile[1]),
      po = pl.filter(pile => pile[1]),
      un = s => (s < LGN.galerie ? 1.5 : 3.4),
      bas = (s, dec) => Math.min(hat(s, dec), at(s).z - 3) - 1.5;
    inst(gSh, matieres.via, ce.length, (i, objet) => {
      const s = ce[i][0],
        haut = at(s).z - un(s) - 1.5,
        pied = bas(s, 0);
      put(objet, s, 0, pied);
      objet.scale.set(s < LGN.galerie ? 1.7 : 1, haut - pied, 1);
    });
    inst(gCap, matieres.via, ce.length, (i, objet) => {
      const s = ce[i][0];
      put(objet, s, 0, at(s).z - un(s) - 1.5);
      objet.scale.set(s < LGN.galerie ? 1.5 : 1, 1, 1);
    });
    inst(box(6.4, 1.2, 4.2, 0, -0.2, 0), matieres.conD, ce.length, (i, objet) =>
      put(objet, ce[i][0], 0, hat(ce[i][0], 0) - 0.2),
    );
    inst(box(1, 1.9, 2.6, 0, -0.95, 0), matieres.via, po.length, (i, objet) => {
      const [s, gauche, droite] = po[i];
      put(objet, s, (gauche + droite) / 2, at(s).z - un(s) - 0.12);
      objet.scale.set(droite - gauche + 2.6, 1, 1);
    });
    inst(box(2, 1, 2.2, 0, 0.5, 0), matieres.via, po.length * 2, (i, objet) => {
      const pile = po[i >> 1],
        s = pile[0],
        dec = pile[1 + (i & 1)],
        pied = bas(s, dec),
        haut = at(s).z - un(s) - 2;
      put(objet, s, dec, pied);
      objet.scale.set(1, haut - pied, 1);
    });
  }
}

// mâts et fils
function decorCatenaire(decor) {
  const { s0, s1, g: groupe, org, inst, put } = decor;
  if (s0 >= V0) return void CAB.reseau.fils(decor);
  // caténaire
  const ms = [];
  for (let s = Math.ceil(s0 / 50) * 50; s < s1; s += 50)
    if (!(s > TM - 4 && s < LAV) && !(pli(s) > LS - 175 && pli(s) < LE + 190)) {
      let sMat = s;
      for (const [sObst, demi] of NF.ov)
        if (Math.abs(sMat - sObst) < demi + 3) sMat = sMat < sObst ? sObst - demi - 3 : sObst + demi + 3;
      ms.push(sMat);
    }
  inst(gMast, matieres.mast, ms.length * 2, (i, objet) => {
    const s = ms[i >> 1],
      cote = i & 1 ? 1 : -1;
    put(objet, s, cote * 5.9, at(s).z);
    if (cote < 0) objet.rotation.y += Math.PI;
  });
  // fil au-dessus de l'axe incliné de la voie, là où le pantographe le touche
  const wr = [],
    fil = (sFil, dec, dh) => {
      const pente = devers(sFil);
      return at(sFil, dec - pente * dh, dh + Math.abs(pente) * 0.75);
    };
  for (let s = s0; s < s1; s += 12.5) {
    if (s > TM && s < LAV) continue;
    const sSuiv = Math.min(s + 12.5, s1),
      sag = sFil => 6.95 - 0.85 * Math.sin(Math.PI * ((sFil % 50) / 50));
    for (const oo of [-2.25, 2.25])
      for (const hauteur of [() => 5.4, sag])
        for (const sFil of [s, sSuiv]) {
          const pt = fil(sFil, oo, hauteur(sFil === s1 && hauteur !== sag ? 0 : sFil));
          wr.push(pt.x - org.x, pt.z - org.z, -(pt.y - org.y));
        }
    for (const oo of [-2.25, 2.25])
      for (const sFil of [s + 3, s + 9.2])
        if (sFil < s1)
          for (const z of [5.4, sag(sFil)]) {
            const pt = fil(sFil, oo, z);
            wr.push(pt.x - org.x, pt.z - org.z, -(pt.y - org.y));
          }
    if (!(pli(s) > LS - 175 && pli(s) < LE + 190))
      for (const oo of [-6.2, 6.2])
        for (const sFil of [s, sSuiv]) {
          const pt = at(sFil, oo, 7.55 - 0.35 * Math.sin(Math.PI * ((sFil % 50) / 50)));
          wr.push(pt.x - org.x, pt.z - org.z, -(pt.y - org.y));
        }
  }
  if (wr.length) {
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(wr, 3));
    groupe.add(new T3.LineSegments(geo, matieres.wire));
  }
}

// tube du tunnel et ses lampes
function decorTunnel(decor) {
  const { org, add, inst, put, tI, tA, tB } = decor;
  // tunnel (tube de la voie de droite)
  if (tI && tB > tA) {
    const pr = [];
    for (let i = 0; i <= 18; i++) {
      const angle = -Math.PI / 2 + (i / 18) * 2 * Math.PI;
      pr.push([Math.cos(angle) * 5.9, 2.9 + Math.sin(angle) * 4.1]);
    }
    const maille = add(sweep(pr, tA, tB, 12.5, org, 0), matieres.tun);
    maille.material.side = T3.DoubleSide;
    const nL = Math.floor((tB - tA) / 20);
    inst(box(0.12, 0.16, 2.2), matieres.lamp, nL * 2, (i, objet) => {
      const s = tA + (i >> 1) * 20 + 4,
        x = i & 1 ? 1 : -1;
      put(objet, s, x * 5.1, at(s).z + 4.1);
    });
  }
}

// piles et chevêtres des ponts-routes
function pilesRoutes(ci, org, inst) {
  const bp = NF.bp.filter(pile => pile[6] === ci);
  inst(box(1.5, 1, 0.9, 0, 0.5, 0), matieres.via, bp.length, (i, objet) => {
    const pile = bp[i];
    objet.position.set(pile[0] - org.x, pile[3] - 1 - org.z, -(pile[1] - org.y));
    objet.rotation.set(0, (pile[4] * Math.PI) / 180 + Math.PI / 2, 0);
    objet.scale.set(pile[5] > 9 ? Math.min(pile[5] / 3, 4) : 1, pile[2] - pile[3] + 1, 1);
  });
  inst(box(1, 0.9, 1.3, 0, -0.45, 0), matieres.via, bp.length, (i, objet) => {
    const pile = bp[i];
    objet.position.set(pile[0] - org.x, pile[2] + 0.02 - org.z, -(pile[1] - org.y));
    objet.rotation.set(0, (pile[4] * Math.PI) / 180 + Math.PI / 2, 0);
    objet.scale.set(pile[5] - 0.6, 1, 1);
  });
}
// caniveaux, murs, écrans acoustiques et piles des ponts-routes
function decorPlateforme(decor) {
  const { ci, s0, s1, org, add, inst, put, runs, strip } = decor;
  if (s0 >= V0) return pilesRoutes(ci, org, inst);
  // ---------- ouvrages et équipements ----------
  const op_ = [];
  {
    let sLibre = s0;
    for (const [sDeb, sFin] of [[TM, LAV - 20], ...GI.map(g => [LS - 175 + g.dg, LE + 190 + g.dg])]) {
      if (s1 <= sDeb || s0 >= sFin) continue;
      if (sDeb > sLibre) op_.push([sLibre, sDeb]);
      sLibre = Math.max(sLibre, sFin);
    }
    if (sLibre < s1) op_.push([sLibre, s1]);
  }
  for (const [sDeb, sFin] of op_) {
    if (sFin - sDeb < 1) continue;
    for (const sd of [-1, 1]) {
      add(
        sweep(
          [
            [sd * 4.85, -0.75],
            [sd * 4.85, -0.42],
            [sd * 5.4, -0.42],
            [sd * 5.4, -0.75],
          ],
          sDeb,
          sFin,
          12.5,
          org,
          0,
        ),
        matieres.via,
      );
    }
    add(
      strip(sDeb, sFin, 12.5, s => {
        const demi = isVia(s) ? 6.3 : 6.75,
          z = at(s).z - (isVia(s) ? 0.57 : 0.8);
        return [
          [-demi, z],
          [demi, z],
        ];
      }),
      matieres.grav,
    );
  }
  for (const bit of [1, 2]) {
    const sd = bit === 1 ? -1 : 1;
    runs(NF.mw, bit, (sDeb, sFin) =>
      add(
        strip(sDeb, sFin, 6.25, s => {
          const plate = at(s).z - 0.9,
            gd = gnd(s, sd * 10),
            up = gd > plate,
            zt = up ? gd + 0.9 : plate + 1;
          return up
            ? [
                [sd * 7, plate - 0.4],
                [sd * 7, zt],
                [sd * 7.4, zt],
                [sd * 7.4, gd - 0.1],
                [sd * 10.2, gd - 0.1],
              ]
            : [
                [sd * 6.7, plate - 0.1],
                [sd * 6.7, zt],
                [sd * 7.1, zt],
                [sd * 7.1, Math.min(gd, gnd(s, sd * 7)) - 1.2],
              ];
        }),
        matieres.wall,
      ),
    );
    runs(NF.ac, bit, (sDeb, sFin) => {
      const decEcran = s => sd * (isVia(s) ? 6.75 : 7.35);
      add(
        strip(sDeb, sFin, 6.25, s => {
          const z = at(s).z,
            dec = decEcran(s);
          return [
            [dec, z - 1.2],
            [dec, z + 2.2],
            [dec + sd * 0.14, z + 2.2],
            [dec + sd * 0.14, z - 1.6],
          ];
        }),
        matieres.acou,
      );
      const nb = Math.floor((sFin - sDeb) / 4) + 1;
      inst(box(0.22, 3.7, 0.3, 0, 0.5, 0), matieres.mast, nb, (i, objet) =>
        put(objet, sDeb + i * 4, decEcran(sDeb + i * 4) + sd * 0.06, at(sDeb + i * 4).z),
      );
    });
  }
  {
    pilesRoutes(ci, org, inst);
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
      matieres.via,
    );
}

// galerie d’entrée du tunnel à Montréal
function decorGalerieMontreal(decor) {
  const { s0, s1, org, add, inst, put } = decor;
  // Montréal : galerie de béton entre le portail et la Place Bonaventure, posée sur le viaduc
  if (s0 < LGN.galerie && s1 > TM) {
    const sDeb = Math.max(s0, TM),
      sFin = Math.min(s1, LGN.galerie),
      co = [
        [-7.4, -1.6],
        [-7.4, 9.2],
        [7.4, 9.2],
        [7.4, -1.6],
      ];
    add(sweep(co, sDeb, sFin, 6, org, 0), matieres.via).castShadow = true;
    const nv = Math.floor((sFin - sDeb) / 6);
    // nervures des parois et rive du toit
    const nq = inst(box(0.5, 10.4, 0.9, 0, 5.2, 0), matieres.via, nv * 2, (i, objet) => {
      const s = sDeb + 3 + (i >> 1) * 6;
      put(objet, s, i & 1 ? 7.6 : -7.6, at(s).z - 1.5);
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
          sDeb,
          sFin,
          6,
          org,
          0,
        ),
        matieres.conD,
      );
  }
}

// portails du tunnel
function decorPortails(decor) {
  const { s0, s1, g: groupe, org, add, put } = decor;
  // portails du tunnel
  for (const [sPort, dr] of [
    [TM, -1],
    [LAV - 20, 1],
  ])
    if (sPort >= s0 && sPort < s1) {
      const forme = new T3.Shape();
      forme.moveTo(-7.4, -1.6);
      forme.lineTo(7.4, -1.6);
      forme.lineTo(7.4, 8.9);
      forme.lineTo(-7.4, 8.9);
      forme.lineTo(-7.4, -1.6);
      const trou_ = new T3.Path();
      for (let i = 0; i <= 28; i++) {
        const angle = -Math.PI / 2 + (i / 28) * 2 * Math.PI;
        trou_[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * 5.85, Math.max(2.9 + Math.sin(angle) * 4.05, -1));
      }
      forme.holes.push(trou_);
      const maille = add(new T3.ExtrudeGeometry(forme, { depth: 1.2, bevelEnabled: false }), matieres.via),
        maille2 = add(
          new T3.ExtrudeGeometry(
            (() => {
              const forme = new T3.Shape();
              forme.moveTo(-8, 0);
              forme.lineTo(8, 0);
              forme.lineTo(8, 0.5);
              forme.lineTo(-8, 0.5);
              return forme;
            })(),
            { depth: 1.9, bevelEnabled: false },
          ),
          matieres.conD,
        );
      put(maille, sPort + (dr > 0 ? -0.6 : 0.6), 0, at(sPort).z);
      put(maille2, sPort + (dr > 0 ? -0.4 : 0.4), 0, at(sPort).z + 8.9);
    }
  if (CAB) CAB.voie(add, s0, s1, org, groupe);
}

// panneaux ETCS et points kilométriques
function decorReperes(decor) {
  const { s0, s1, g: groupe, org, add, put } = decor;
  // panneaux ETCS et points kilométriques
  for (let k = Math.ceil(s0 / 1000); k * 1000 < s1; k++) {
    const s = k * 1000 + 13;
    if (s < LGN.bornes || (s > TM && s < LAV) || (pli(s) > LS - 175 && pli(s) < LE + 190) || s >= s1) continue;
    const z = at(s).z;
    for (const sd of [-1, 1]) {
      const pt = put(new T3.Object3D(), s, bordV(s, sd, isVia(s) ? 6.05 : 6.4), z - 0.8),
        maille = add(box(0.09, 2.3, 0.09, 0, 1.15, 0), matieres.mast);
      maille.position.copy({ x: pt.x - org.x, y: z - 0.8 - org.z, z: -(pt.y - org.y) });
      if (CAB && k % 2) {
        groupe.remove(maille); // les repères TVM les remplacent
        maille.geometry.dispose();
      } else if (k % 2) {
        const maille = new T3.Mesh(gEt, matieres.etcs);
        maille.position.set(pt.x - org.x, z + 1.6 - org.z, -(pt.y - org.y));
        maille.rotation.y = -Math.atan2(pt.hx, pt.hy) + (sd > 0 ? 0 : Math.PI);
        groupe.add(maille);
      } else {
        const maille = new T3.Mesh(gPk, pkM(k));
        maille.position.set(pt.x - org.x, z + 1.5 - org.z, -(pt.y - org.y));
        maille.rotation.y = -Math.atan2(pt.hx, pt.hy) + (sd > 0 ? 0 : Math.PI);
        groupe.add(maille);
      }
    }
  }
}

// piles des longs ponts en biais, emprise à garder sans arbres et lampadaires
function abordsRoute({ cell, ck, stH, lam_, quad, q: route, hw, pv, i, dx, dy, x, y, h: alt, ab, cur_, ms }) {
  const sl = route.d[i] - route.d[i - 1];
  // piles des longs ponts en biais, hors de la plateforme
  if (
    cur_.dk &&
    pv.dk &&
    ab < 150 &&
    ab > HW(route.s[i]) + 2.5 &&
    alt - route.g[i] > 3 &&
    ms > 30000 &&
    Math.floor(route.d[i] / 27) > Math.floor(route.d[i - 1] / 27)
  ) {
    const coins = [-1, 1].flatMap(cu =>
      [-1, 1].map(cv => [x + dy * cu * hw * 0.6 + dx * cv * cu * 0.6, y - dx * cu * hw * 0.6 + dy * cv * cu * 0.6]),
    );
    for (let j = 0; j < 4; j++) {
      const cA = coins[j],
        cB = coins[(j + 1) % 4];
      quad(
        [...cA, alt - 1.2],
        [...cB, alt - 1.2],
        [...cB, route.g[i] - 0.6],
        [...cA, route.g[i] - 0.6],
        [0.5, 0.48, 0.44],
      );
    }
  }
  if (Math.min(ab, pv.ab) < 1600)
    for (let dist = 0; dist < sl; dist += 6) {
      const part = dist / sl,
        px = mix(pv.x, x, part),
        Yy = mix(pv.y, y, part);
      for (let dec = -hw - 4; dec <= hw + 4; dec += 6) cell.add(ck(px + dy * dec, Yy - dx * dec));
    }
  if (route.k >= 3 && Math.min(ab, pv.ab) < 1300) stH.push([route, i - 1, sl, dx, dy]);
  if (
    route.k === 0 &&
    ab < 420 &&
    ab > hw + 12 &&
    LGN.eclaire(ms) &&
    Math.floor(route.d[i] / 55) > Math.floor(route.d[i - 1] / 55)
  )
    lam_.push([x + dy * (hw + 1), y - dx * (hw + 1), alt, Math.atan2(dy, dx)]);
}
// ---------- tronçons : routes ----------
// chaussées, talus et ponts-routes
function* decorRoutes(decor) {
  const { ci, org, add, mkG } = decor;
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
  const quad = (p1, p2, C_, p4, coul) => {
      const base = bp.length / 3;
      for (const coin of [p1, p2, C_, p4]) {
        bp.push(coin[0] - org.x, coin[2] - org.z, -(coin[1] - org.y));
        bc.push(coul[0], coul[1], coul[2]);
      }
      bx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    },
    gc = season === 2 ? [0.62, 0.66, 0.7] : season === 1 ? [0.092, 0.102, 0.042] : [0.072, 0.098, 0.038],
    cc = [0.55, 0.53, 0.49];
  for (const [route, iDeb, iFin] of pr_) {
    rH(route, iDeb, iFin);
    const larg = RW[route.ty],
      hw = larg / 2,
      u0 = (route.ty * 128 + 4) / 1024,
      u1 = (route.ty * 128 + 124) / 1024;
    let pv = null;
    for (let i = iDeb; i <= iFin; i++) {
      const i0 = Math.max(i - 1, 0),
        i1 = Math.min(i + 1, route.x.length - 1);
      let dx = route.x[i1] - route.x[i0],
        dy = route.y[i1] - route.y[i0];
      const dist = Math.hypot(dx, dy) || 1;
      dx /= dist;
      dy /= dist;
      const x = route.x[i],
        y = route.y[i],
        alt = route.h[i],
        of = route.off[i],
        base = rp.length / 3,
        ab = Math.abs(of);
      // gauche puis droite
      rp.push(
        x - dy * hw - org.x,
        alt - org.z,
        -(y + dx * hw - org.y),
        x + dy * hw - org.x,
        alt - org.z,
        -(y - dx * hw - org.y),
      );
      ru.push(u0, route.d[i] / 18, u1, route.d[i] / 18);
      const cur_ = {
        x,
        y,
        h: alt,
        dx,
        dy,
        k: base,
        g: route.g[i],
        ab,
        of,
        s: route.s[i],
        dk:
          (route.br && route.br[i] === '1') ||
          (ab < (route.s[i] > LAV && route.s[i] < LGN.tranchee ? 56 : 17) && !inTun(route.s[i])),
      };
      if (pv) {
        const ms = (pv.s + route.s[i]) / 2,
          tz = at(ms).z,
          block = Math.min(ab, pv.ab) < 8.5 && !inTun(ms) && !isVia(ms) && Math.min(alt, pv.h) < tz + 6.2;
        if (!block) {
          rx.push(pv.k, pv.k + 1, base, pv.k + 1, base + 1, base);
          const eh = Math.max(alt - route.g[i], pv.h - pv.g);
          if (eh > 0.12 && ab < 1600)
            for (const sd of [-1, 1]) {
              const bord = (pt, dec, z) => [pt.x + pt.dy * sd * dec, pt.y - pt.dx * sd * dec, z];
              if (cur_.dk && pv.dk && eh > 1)
                (quad(
                  bord(pv, hw + 0.2, pv.h + 0.95),
                  bord(cur_, hw + 0.2, alt + 0.95),
                  bord(cur_, hw + 0.2, alt - 1.3),
                  bord(pv, hw + 0.2, pv.h - 1.3),
                  cc,
                ),
                  sd > 0 &&
                    quad(
                      bord(pv, hw, pv.h - 1.3),
                      bord(cur_, hw, alt - 1.3),
                      bord(cur_, -hw, alt - 1.3),
                      bord(pv, -hw, pv.h - 1.3),
                      [0.3, 0.29, 0.27],
                    ));
              else {
                if (sd > 0 && eh > 1 && cur_.dk !== pv.dk && ab < 260) {
                  const bout = cur_.dk ? cur_ : pv;
                  quad(
                    bord(bout, hw + 0.2, bout.h - 0.03),
                    bord(bout, -hw - 0.2, bout.h - 0.03),
                    bord(bout, -hw - 0.2, bout.g - 0.6),
                    bord(bout, hw + 0.2, bout.g - 0.6),
                    [0.5, 0.48, 0.44],
                  );
                  quad(
                    bord(bout, -hw - 0.2, bout.h - 0.03),
                    bord(bout, hw + 0.2, bout.h - 0.03),
                    bord(bout, hw + 0.2, bout.g - 0.6),
                    bord(bout, -hw - 0.2, bout.g - 0.6),
                    [0.5, 0.48, 0.44],
                  );
                }
                // pied du talus : posé sur le vrai sol à cet endroit, jamais sur la plateforme de la voie
                const pied = pt => {
                  let recul = hw + 1.7 * Math.max(pt.h - pt.g, 0) + 0.3,
                    pos_ = bord(pt, recul, 0);
                  const pt2 = at(pt.s),
                    pose = () => {
                      const du = pos_[0] - pt2.x,
                        dv = pos_[1] - pt2.y;
                      return [pt.s + du * pt2.hx + dv * pt2.hy, du * pt2.hy - dv * pt2.hx];
                    };
                  let [ps, po] = pose();
                  const lim = HW(ps) + 1.6;
                  if (pt.ab < 70 && !inTun(ps) && !isVia(ps) && (Math.abs(po) < lim || po * pt.of < 0)) {
                    const rapport = (po - pt.of) / recul || 1e-6;
                    recul = clamp((Math.sign(pt.of) * lim - pt.of) / rapport, hw + 0.05, recul);
                    pos_ = bord(pt, recul, 0);
                    [ps, po] = pose();
                  }
                  pos_[2] = Math.min(gnd(ps, po) - 0.3, pt.h - 0.05);
                  return pos_;
                };
                quad(bord(pv, hw, pv.h - 0.03), bord(cur_, hw, alt - 0.03), pied(cur_), pied(pv), gc);
              }
            }
        }
        abordsRoute({ cell, ck, stH, lam_, quad, q: route, hw, pv, i, dx, dy, x, y, h: alt, ab, cur_, ms });
      }
      pv = cur_;
    }
    yield;
  }
  if (rx.length) {
    const geo = mkG(rp, rx);
    geo.setAttribute('uv', new T3.Float32BufferAttribute(ru, 2));
    const normales = geo.attributes.normal;
    for (let i = 0; i < normales.count; i++) normales.setXYZ(i, 0, 1, 0);
    add(geo, matieres.road);
  }
  if (bx.length) {
    const geo = mkG(bp, bx);
    geo.setAttribute('color', new T3.Float32BufferAttribute(bc, 3));
    add(geo, matieres.bank);
  }
  Object.assign(decor, { cell, ck, lam_, pr_, gc });
}

// lampadaires des autoroutes
function decorLampadaires(decor) {
  const { org, inst, lam_ } = decor;
  // arbres et bâtiments
  inst(gLamp, matieres.lampM, lam_.length, (i, objet) => {
    const lampe = lam_[i];
    objet.position.set(lampe[0] - org.x, lampe[2] - org.z, -(lampe[1] - org.y));
    objet.rotation.set(0, lampe[3], 0);
    objet.scale.set(1, 1, 1);
  });
  const gw = inst(box(0.7, 0.3, 1.1, 0, 9.8, 2.4), matieres.glow, lam_.length, (i, objet) => {
    const lampe = lam_[i];
    objet.position.set(lampe[0] - org.x, lampe[2] - org.z, -(lampe[1] - org.y));
    objet.rotation.set(0, lampe[3], 0);
    objet.scale.set(1, 1, 1);
  });
  if (gw) gw.userData.gw = 1;
}

// noms des routes
function decorEtiquettes(decor) {
  const { ci, s0, s1, g: groupe, org, pr_ } = decor;
  // panneaux
  for (const x of reseau.x)
    if (x[0] >= s0 && x[0] < s1 && x[3] !== 2 && x[2] !== 'cut' && !x[4]) {
      const pt = at(x[0]);
      lab(
        groupe,
        rue(x[1]),
        x[3] <= 1,
        pt.x - org.x,
        (x[2] === 'over' ? pt.z + 15 : pt.z + 11) - org.z,
        -(pt.y - org.y),
      );
    }
  if (ci % 4 === 0) {
    const dn = new Set();
    for (const [route, iDeb, iFin] of pr_)
      if (route.k <= 1 && /^(A-|Autoroute 4|Route)/.test(route.name) && !dn.has(route.name)) {
        const i = (iDeb + iFin) >> 1;
        if (Math.abs(route.off[i]) > 1500) continue;
        dn.add(route.name);
        lab(groupe, rue(route.name), true, route.x[i] - org.x, route.h[i] + 13 - org.z, -(route.y[i] - org.y));
      }
  }
}

// ---------- tronçons : végétation, cultures et clôtures ----------
// arbres
function decorArbres(decor) {
  const { s0, s1, rd, inst, put, hat, cell, ck } = decor;
  const ag = AG.p.filter(passage => passage.s > s0 - 40 && passage.s < s1 + 40);
  for (const passage of ag)
    for (const sd of [-1, 1])
      for (let dec = 0, portee = passage.k === 'p' ? passage.e[sd < 0 ? 0 : 1] + 8 : 60; dec < portee; dec += 6)
        for (let ds = passage.k === 'p' ? -24 : -6; ds <= 24 && (passage.k === 'p' || ds <= 6); ds += 6) {
          const pt = at(clamp(passage.s + ds, 0, longLigne), sd * dec);
          cell.add(ck(pt.x, pt.y));
        }
  const yq = NF.eq.filter(equip => equip[0] < 4 && equip[1] > s0 - 40 && equip[1] < s1 + 40),
    tr = [[], []];
  for (let rang = (s0 / 8) | 0; rang < ((s1 / 8) | 0); rang++) {
    const canopee = CD.get((rang / 2500) | 0);
    if (!canopee || !canopee.d) continue;
    const base = (rang % 2500) * 200;
    if (rang % 2500 >= canopee.H) continue;
    for (let col_ = 0; col_ < 200; col_++) {
      const val = canopee.d[base + col_];
      if (!val) continue;
      const oc = col_ * 8 - 796,
        ab = Math.abs(oc);
      if (ab < 22 && !inTun(rang * 8)) continue;
      const chance = ab < 170 ? 1 : ab < 400 ? 0.42 : 0.2;
      if (rd() > chance) continue;
      const s = rang * 8 + rd() * 8,
        off = oc + (rd() - 0.5) * 7;
      if (
        s < s0 ||
        s >= s1 ||
        (s >= V0 && off > eV(s)[0] - 7 && off < eV(s)[1] + 7) ||
        ag.some(
          passage =>
            Math.abs(s - passage.s) < (passage.k === 'p' ? 30 : 9) &&
            ab < (passage.k === 'p' ? Math.max(...passage.e) + 12 : 62),
        ) ||
        (ab < 33 && AG.ch[Math.round(s / DS)] > 0) ||
        yq.some(
          equip =>
            Math.abs(s - equip[1]) < (equip[0] === 1 ? 37 : 14) &&
            Math.abs(off - equip[2] * (equip[0] === 1 ? 62 : 26)) < (equip[0] === 1 ? 28 : 12),
        )
      )
        continue;
      tr[val >> 6].push([
        s,
        off,
        (val & 63) * 0.75 * (0.86 + 0.24 * rd()),
        chance === 1 ? 1 : chance > 0.3 ? 1.35 : 1.75,
        rd(),
        rd(),
      ]);
    }
  }
  for (let i = 0; i < (season === 2 ? 700 : 950); i++) {
    const s = s0 + rd() * (s1 - s0),
      off = (rd() < 0.5 ? -1 : 1) * (800 + 1900 * rd()),
      pt = at(s, off);
    const classe = cls(pt.x, pt.y);
    if (classe === 1 || ((classe === 2 || classe === 4) && rd() < 0.1))
      tr[rd() < 0.25 ? 1 : 0].push([s, off, 9 + rd() * 8, classe === 1 ? 2.1 : 1.1, rd(), rd()]);
  }
  const AU = ['#c4622a', '#d89a3a', '#b84a26', '#d6b04a', '#a39a48', '#8a9446', '#75883f', '#b07a3a', '#98a04c'],
    SM = ['#4d7a34', '#5b8740', '#6a9148', '#446f32'],
    WI = ['#c9c0b6', '#b9b0a7', '#d5cdc4'],
    CO = season === 2 ? ['#5f7a6a', '#7d9487', '#4b6555'] : ['#33573a', '#2b4d33', '#3f6340'],
    pal = season === 0 ? SM : season === 1 ? AU : WI;
  // trois bandes (près de la voie, gauche, droite) : les arbres lointains sortent du calcul des ombres
  for (const [conifere, bande] of [0, 1].flatMap(conifere => [0, -1, 1].map(bande => [conifere, bande]))) {
    const L0 = tr[conifere].filter(arbre => (Math.abs(arbre[1]) < 400 ? 0 : Math.sign(arbre[1])) === bande),
      lot = inst(
        conifere ? gTc : gTr,
        conifere ? matieres.con2 : matieres.tree,
        L0.length,
        (i, objet) => {
          const arbre = L0[i];
          put(objet, arbre[0], arbre[1], hat(arbre[0], arbre[1]) - 0.25);
          objet.rotation.y = arbre[4] * 6.28;
          const larg = arbre[2] * (conifere ? 0.82 : 1.02) * arbre[3] * (0.85 + 0.3 * arbre[5]);
          objet.scale.set(larg, arbre[2] * (conifere ? 1.05 : 1.04), larg);
        },
        i =>
          col
            .set(conifere ? CO[(L0[i][5] * 3) | 0] : pal[(L0[i][5] * pal.length) | 0])
            .multiplyScalar((conifere ? 2.3 : 1.75) + 0.5 * L0[i][4]),
      );
    if (lot) lot.castShadow = true;
  }
}

// ne garde que les massifs d’au moins 20 m de large
function gardeMassifs(nS, plants, at_) {
  const garde = new Uint8Array(plants.length),
    K_ = plants.slice();
  for (let i = 0; i < nS; i++)
    for (let j = 0; j < 200; j++) {
      let ok = 1;
      for (let di = -2; di <= 2 && ok; di++)
        for (let dj = -2; dj <= 2; dj++) {
          const ii = i + di,
            jj = j + dj;
          // au bout du tronçon, on suppose que le champ continue
          if (jj < 0 || jj > 199 || (ii >= 0 && ii < nS && !K_[at_(ii, jj)])) {
            ok = 0;
            break;
          }
        }
      if (ok)
        for (let di = -2; di <= 2; di++)
          for (let dj = -2; dj <= 2; dj++) if (i + di >= 0 && i + di < nS) garde[at_(i + di, j + dj)] = 1;
    }
  for (let k = 0; k < plants.length; k++) if (!garde[k]) plants[k] = 0;
}
// maïs debout et balles de foin
function decorCultures(decor) {
  const { s0, s1, org, rd, add, inst, put, mkG, tM_, hat, cell, ck } = decor;
  // cultures debout : maïs (2,3 m) en été, et champs non récoltés en automne ; balles de foin
  if (tM_ !== terrM && season !== 2) {
    const C0 = -400,
      nS = Math.round((s1 - s0) / 4),
      plants = new Uint8Array((nS + 2) * 202),
      at_ = (i, j) => (i + 1) * 202 + j + 1,
      pts = [],
      Uv = [],
      idx = [],
      H_ = 2.3,
      bal = [];
    for (let i = 0; i < nS; i++)
      for (let j = 0; j < 200; j++) {
        const s = s0 + i * 4 + 2,
          dec = C0 + j * 4 + 2,
          [ty, an, id] = cult(s, dec);
        if (Math.abs(dec) < 31 || (ty !== 1 && ty !== 3) || repli(s, dec)) continue;
        const pt = at(s, dec);
        if (cell.has(ck(pt.x, pt.y))) continue;
        if (ty === 1 && (season === 0 || id % 5 < 2)) plants[at_(i, j)] = 1 + an;
        else if (ty === 3 && id % 3 === 0 && rd() < 0.006) bal.push([s, dec, an]);
      }
    // on ne garde que les massifs d'au moins 20 m de large : pas de languettes le long des haies et des fossés
    {
      gardeMassifs(nS, plants, at_);
    }
    // les coins de cases glissent de 1 m pour adoucir les lisières en biais
    const gl = (i, j) => {
        if (i <= 0 || i >= nS) return [0, 0];
        const voisins = [
            plants[at_(i - 1, j - 1)],
            plants[at_(i - 1, j)],
            plants[at_(i, j - 1)],
            plants[at_(i, j)],
          ].map(val => (val ? 1 : 0)),
          nb = voisins[0] + voisins[1] + voisins[2] + voisins[3];
        if (nb !== 1 && nb !== 3) return [0, 0];
        const coin = voisins.indexOf(nb === 1 ? 1 : 0);
        return [coin > 1 ? 1 : -1, coin & 1 ? 1 : -1];
      },
      sommet = (i, j, dh, tu, tv_) => {
        const [gi, gj] = gl(i, j),
          s = clamp(s0 + i * 4 + gi, s0, s1 - 0.01),
          dec = C0 + j * 4 + gj,
          pt = at(s, dec);
        pts.push(pt.x - org.x, hat(s, dec) + dh - org.z, -(pt.y - org.y));
        Uv.push(tu, tv_);
        return pts.length / 3 - 1;
      },
      face = (s1_, s2_, s3_, s4_) => idx.push(s1_, s2_, s3_, s1_, s3_, s4_);
    // dessus, en blocs de 16 m quand c'est plein
    for (let i = 0; i < nS; i += 4)
      for (let j = 0; j < 200; j += 4) {
        let pleins = 0;
        const m1 = Math.min(4, nS - i);
        for (let di = 0; di < m1; di++) for (let dj = 0; dj < 4; dj++) if (plants[at_(i + di, j + dj)]) pleins++;
        if (!pleins) continue;
        const sq = (i0, j0, ni, nj) => {
          const rang = -(plants[at_(i0, j0)] || 1);
          face(
            sommet(i0, j0, H_ - 0.25, rang, 0),
            sommet(i0 + ni, j0, H_ - 0.25, rang, 0),
            sommet(i0 + ni, j0 + nj, H_ - 0.25, rang, 0),
            sommet(i0, j0 + nj, H_ - 0.25, rang, 0),
          );
        };
        if (pleins === 4 * m1) sq(i, j, m1, 4);
        else
          for (let di = 0; di < m1; di++)
            for (let dj = 0; dj < 4; dj++) if (plants[at_(i + di, j + dj)]) sq(i + di, j + dj, 1, 1);
      }
    // lisières
    for (let i = 0; i < nS; i++)
      for (let j = 0; j < 200; j++) {
        if (!plants[at_(i, j)]) continue;
        const alterne = (i + j) % 2;
        for (const [di, dj, i0, j0, i1, j1] of [
          [-1, 0, 0, 0, 0, 1],
          [1, 0, 1, 0, 1, 1],
          [0, -1, 0, 0, 1, 0],
          [0, 1, 0, 1, 1, 1],
        ]) {
          if (plants[at_(i + di, j + dj)] || (di && (i + di < 0 || i + di >= nS))) continue;
          face(
            sommet(i + i0, j + j0, -0.1, alterne, 0),
            sommet(i + i1, j + j1, -0.1, alterne + 1, 0),
            sommet(i + i1, j + j1, H_, alterne + 1, 1),
            sommet(i + i0, j + j0, H_, alterne, 1),
          );
        }
      }
    if (idx.length) {
      const geo = mkG(pts, idx);
      geo.setAttribute('uv', new T3.Float32BufferAttribute(Uv, 2));
      const normales = geo.attributes.normal;
      for (let i = 0; i < normales.count; i++) normales.setXYZ(i, 0, 1, 0);
      const maille = add(geo, season === 0 ? matieres.maisE : matieres.maisA);
      maille.castShadow = true;
    }
    const lot = inst(gBal, matieres.balle, bal.length, (i, objet) => {
      const balle = bal[i];
      put(objet, balle[0], balle[1], hat(balle[0], balle[1]) + 0.72);
      objet.rotation.y = (balle[2] * Math.PI) / 180 + balle[0];
      objet.scale.set(1, 1, 1);
    });
    if (lot) lot.castShadow = lot.receiveShadow = true;
  }
}

// clôture d’emprise et herbes hautes
function decorClotures(decor) {
  const { s0, s1, org, rd, add, inst, put, mkG, hat, cell, ck } = decor;
  // clôture d'emprise et herbes hautes
  {
    const free = (s, dec) => {
        if (
          inTun(s) ||
          isVia(s) ||
          (s > LAV - 40 && s < LGN.tranchee) ||
          NF.mw[clamp(Math.round(s / DS), 0, nbPts - 1)] & (dec < 0 ? 1 : 2) ||
          s < LGN.galerie ||
          s > longLigne - 400 ||
          (s >= V0 && dec > eV(s)[0] - 5 && dec < eV(s)[1] + 5)
        )
          return false;
        const pt = at(s, dec);
        return !cell.has(ck(pt.x, pt.y)) && cls(pt.x, pt.y) !== 5;
      },
      FO = 17.5,
      ps = [],
      fp = [],
      fu = [],
      fi = [];
    for (const sd of [-1, 1]) {
      let pv = null;
      for (let s = s0; s <= s1 - 0.01 + 3.99; s += 4) {
        const sBorne = Math.min(s, s1 - 0.01),
          ok = free(sBorne, sd * FO),
          pt = at(sBorne, sd * FO),
          sol = hat(sBorne, sd * FO);
        if (ok) {
          ps.push([sBorne, sd * FO, sol]);
          const base = fp.length / 3;
          fp.push(pt.x - org.x, sol + 0.08 - org.z, -(pt.y - org.y), pt.x - org.x, sol + 1.95 - org.z, -(pt.y - org.y));
          fu.push(s / 2.2, 0, s / 2.2, 1);
          if (pv !== null) fi.push(pv, base, pv + 1, pv + 1, base, base + 1);
          pv = base;
        } else pv = null;
      }
    }
    const po = inst(box(0.1, 2.1, 0.1, 0, 1.05, 0), matieres.post, ps.length, (i, objet) =>
      put(objet, ps[i][0], ps[i][1], ps[i][2]),
    );
    if (po) po.userData.loin = 2600; // plus loin, moins d'un demi-pixel
    if (fi.length) {
      const geo = mkG(fp, fi);
      geo.setAttribute('uv', new T3.Float32BufferAttribute(fu, 2));
      add(geo, matieres.fen).castShadow = false;
    }
    const hb = [];
    for (let i = 0; i < 2200; i++) {
      const s = s0 + rd() * (s1 - s0),
        dec = (rd() < 0.5 ? -1 : 1) * (10.8 + 28 * Math.pow(rd(), 1.3)),
        classe = (() => {
          const pt = at(s, dec);
          return cls(pt.x, pt.y);
        })();
      if (!free(s, dec) || (classe === 4 && rd() < 0.75) || (classe === 3 && Math.abs(dec) > 19)) continue;
      hb.push([s, dec, 0.3 + rd() * 0.5, rd()]);
    }
    const HC_ =
      season === 0
        ? ['#6f9440', '#87a350', '#5d8238', '#a3a75a']
        : season === 1
          ? ['#a3966a', '#8c8658', '#b3a071', '#77784c']
          : ['#c9b78e', '#b8a67e', '#d6c8a4', '#a5946e'];
    const lot = inst(
      gTc,
      matieres.herb,
      season === 2 ? (hb.length * 0.35) | 0 : hb.length,
      (i, objet) => {
        const touffe = hb[i];
        put(objet, touffe[0], touffe[1], hat(touffe[0], touffe[1]) - 0.05);
        objet.rotation.y = touffe[3] * 6.28;
        objet.scale.set(touffe[2] * 1.7, touffe[2], touffe[2] * 1.7);
      },
      i => col.set(HC_[(hb[i][3] * 4) | 0]).multiplyScalar(1.25),
    );
    if (lot) {
      lot.receiveShadow = true;
      lot.userData.loin = 2600;
    }
  }
}

// maison : murs et toit à deux pentes
function decorMaison({ ix, F: ajoute, HW, HR, b: bat, sd, g0, h: haut }) {
  const x = bat[0] / 2,
    y = bat[1] / 2,
    demiL = bat[4] / 10,
    demiP = bat[5] / 10,
    angle = (bat[6] * Math.PI) / 360,
    ux = Math.cos(angle),
    uy = Math.sin(angle),
    egout = g0 + Math.max(haut * 0.62, Math.min(haut, 2.5)),
    top = g0 + haut,
    coin = (i, j, z) => [x + ux * i - uy * j, y + uy * i + ux * j, z],
    cW = HW[((sd * 997) | 0) % 8],
    cR = HR[((sd * 331) | 0) % HR.length],
    pied = g0 - 1.2,
    H_ = egout - g0;
  const wl = (P1, P2, nx, ny, len) => {
    const base = ajoute(
      [
        [...P1, pied],
        [...P2, pied],
        [...P2, egout],
        [...P1, egout],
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
    ix.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const coins = [
    [-demiL, -demiP],
    [demiL, -demiP],
    [demiL, demiP],
    [-demiL, demiP],
  ].map(pt => coin(pt[0], pt[1], 0).slice(0, 2));
  wl(coins[0], coins[1], uy, -ux, 2 * demiL);
  wl(coins[1], coins[2], ux, uy, 2 * demiP);
  wl(coins[2], coins[3], -uy, ux, 2 * demiL);
  wl(coins[3], coins[0], -ux, -uy, 2 * demiP);
  const debord = 0.45,
    rs = top - egout,
    sl = Math.hypot(rs, demiP) || 1;
  for (const sg of [-1, 1]) {
    const nx = (-uy * sg * rs) / sl,
      ny = (ux * sg * rs) / sl,
      base = ajoute(
        [
          coin(-demiL - debord, sg * (demiP + debord), egout - 0.2),
          coin(demiL + debord, sg * (demiP + debord), egout - 0.2),
          coin(demiL + debord, 0, top),
          coin(-demiL - debord, 0, top),
        ],
        [nx, ny, demiP / sl],
        cR,
        [
          [0, 0],
          [2 * demiL, 0],
          [2 * demiL, sl],
          [0, sl],
        ],
        0,
        sd,
      );
    ix.push(base, base + 1, base + 2, base, base + 2, base + 3);
    const m2 = ajoute(
      [coin(sg * demiL, -demiP, egout), coin(sg * demiL, demiP, egout), coin(sg * demiL, 0, top)],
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
}
// bâtiment à toit plat, de contour quelconque
function decorImmeuble({ org, ix, F: ajoute, MW, b: bat, sd, g0, h: haut }) {
  let contour = [],
    rc;
  if (bat.length === 8) {
    const x = bat[0] / 2,
      y = bat[1] / 2,
      demiL = bat[4] / 10,
      demiP = bat[5] / 10,
      angle = (bat[6] * Math.PI) / 360,
      ux = Math.cos(angle),
      uy = Math.sin(angle);
    contour = [
      [-demiL, -demiP],
      [demiL, -demiP],
      [demiL, demiP],
      [-demiL, demiP],
    ].map(([i, j]) => [x + ux * i - uy * j, y + uy * i + ux * j]);
    rc = bat[7] - 1;
  } else {
    let x = bat[0],
      y = bat[1];
    contour.push([x / 2, y / 2]);
    for (let i = 0; i < bat[5].length; i += 2) {
      x += bat[5][i];
      y += bat[5][i + 1];
      contour.push([x / 2, y / 2]);
    }
    rc = bat[4];
  }
  let aire = 0;
  for (let i = 0; i < contour.length; i++) {
    const p1 = contour[i],
      p2 = contour[(i + 1) % contour.length];
    aire += p1[0] * p2[1] - p2[0] * p1[1];
  }
  aire = Math.abs(aire / 2);
  const ty = haut > 30 ? (sd < 0.55 ? 3 : 2) : aire > 900 && haut < 15 ? 4 : haut > 7 || aire > 300 ? 2 : 1,
    palette = MW[ty === 3 ? 1 : ty === 4 ? 2 : 0],
    cW = palette[((sd * 997) | 0) % palette.length],
    lr = [rc >> 8, (rc >> 4) & 15, rc & 15].map(val => Math.pow((val + 0.5) / 16, 1.1) * 0.75),
    cR = season === 2 ? [0.72, 0.77, 0.84] : [mix(lr[0], 0.3, 0.25), mix(lr[1], 0.3, 0.25), mix(lr[2], 0.3, 0.25)],
    top = g0 + haut;
  let cumul = 0;
  for (let i = 0; i < contour.length; i++) {
    const p1 = contour[i],
      p2 = contour[(i + 1) % contour.length],
      dx = p2[0] - p1[0],
      dy = p2[1] - p1[1],
      dist = Math.hypot(dx, dy);
    if (dist < 0.3) continue;
    const pan = (t0, t1, z0, z1) => {
      if (t1 - t0 < 0.001 || z1 - z0 < 0.1) return;
      const A_ = [p1[0] + dx * t0, p1[1] + dy * t0],
        C_ = [p1[0] + dx * t1, p1[1] + dy * t1],
        base = ajoute(
          [
            [...A_, z0],
            [...C_, z0],
            [...C_, z1],
            [...A_, z1],
          ],
          [dy / dist, -dx / dist, 0],
          cW,
          [
            [cumul + dist * t0, z0 - g0],
            [cumul + dist * t1, z0 - g0],
            [cumul + dist * t1, z1 - g0],
            [cumul + dist * t0, z1 - g0],
          ],
          ty,
          sd,
        );
      ix.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
    pan(0, 1, g0 - 2, top + 0.6);
    cumul += dist;
  }
  const tri = T3.ShapeUtils.triangulateShape(
      contour.map(pt => new T3.Vector2(pt[0], pt[1])),
      [],
    ),
    base = ajoute(
      contour.map(pt => [...pt, top]),
      [0, 0, 1],
      cR,
      contour.map(pt => [pt[0] - org.x, pt[1] - org.y]),
      0,
      sd,
    );
  for (const tri2 of tri) ix.push(base + tri2[0], base + tri2[1], base + tri2[2]);
}
// ---------- tronçons : bâtiments ----------
// centre-ville détaillé et bâtiments réels
function* decorBatiments(decor) {
  const { ci, o: pt0, org, add } = decor;
  // bâtiments réels
  // centre-ville : trois bandes, pour que les immeubles lointains sortent du calcul des ombres
  if (ci < 10 && VD && VD.v[ci])
    for (const bande of [0, -1, 1]) {
      const L_ = VD.v[ci].filter(bat => {
        const ecart = (bat[0] - pt0.x) * pt0.hy - (bat[1] - pt0.y) * pt0.hx;
        return (Math.abs(ecart) < 450 ? 0 : Math.sign(ecart)) === bande;
      });
      if (L_.length) add(villeG(L_, org), matieres.bld).castShadow = true;
      yield;
    }
  const bl = ((BD.get((ci / 10) | 0) || {})[ci] || []).filter(bat => ci > 9 || !dansV(bat[0] / 2, bat[1] / 2));
  if (bl && bl.length) {
    const pts = [],
      norm = [],
      cl = [],
      fa = [],
      ix = [];
    const ajoute = (pts2, N_, coul, uv, type, sd) => {
        const base = pts.length / 3;
        for (let i = 0; i < pts2.length; i++) {
          pts.push(pts2[i][0] - org.x, pts2[i][2] - org.z, -(pts2[i][1] - org.y));
          norm.push(N_[0], N_[2], -N_[1]);
          cl.push(coul[0], coul[1], coul[2]);
          fa.push(uv[i][0], uv[i][1], type, sd);
        }
        return base;
      },
      lin = hexa => {
        const rvb = teinte(hexa);
        return [rvb.r, rvb.g, rvb.b];
      };
    const HW = ['#d8d3c8', '#86594b', '#9a6a58', '#c9c2b4', '#7d8486', '#b59a7a', '#e6e3da', '#94705a'].map(lin),
      HR = (season === 2 ? ['#e9eef3', '#dde4ea'] : ['#4a4745', '#5b5048', '#3d4146', '#6a4b3e', '#565a5c']).map(lin),
      MW = [
        ['#9c6d58', '#856052', '#b3a08a', '#cfc8bb', '#a09d97', '#7d6a5d', '#c2b5a0'],
        ['#8fa3ad', '#a9b6ba', '#6f8089', '#b8b5ad'],
        ['#d9d8d3', '#c3c4c2', '#b2aea4', '#8f9698', '#d2c9b8'],
      ].map(tons => tons.map(lin));
    let fait = 0;
    for (const bat of bl) {
      if (++fait % 60 === 0) yield;
      const sd = ((((bat[0] * 7 + bat[1] * 13) % 997) + 997) % 997) / 997,
        g0 = bat[2] / 10,
        haut = bat[3] / 10;
      if (bat.length === 8 && !bat[7]) {
        decorMaison({ ix, F: ajoute, HW, HR, b: bat, sd, g0, h: haut });
      } else {
        decorImmeuble({ org, ix, F: ajoute, MW, b: bat, sd, g0, h: haut });
      }
    }
    yield;
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setAttribute('normal', new T3.Float32BufferAttribute(norm, 3));
    geo.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
    geo.setAttribute('fa', new T3.Float32BufferAttribute(fa, 4));
    geo.setIndex(ix);
    const me = add(geo, matieres.bld);
    me.castShadow = me.receiveShadow = true;
  }
}

// liaisons entre les deux voies
function aiguillages(org, add, sAxe) {
  for (const [recul, cote] of [
    [-150, 1],
    [40, -1],
  ]) {
    const sDeb = sAxe + recul,
      sFin = sDeb + 110,
      of = s => cote * mix(-2.25, 2.25, sm((s - sDeb) / 110));
    for (const file of [-0.75, 0.75])
      add(
        sweep(
          [
            [file - 0.045, -0.19],
            [file - 0.045, 0.005],
            [file + 0.045, 0.005],
            [file + 0.045, -0.19],
          ],
          sDeb,
          sFin,
          5,
          org,
          of,
        ),
        matieres.rail,
      );
    add(
      sweep(
        [
          [-1.35, -0.21],
          [1.35, -0.21],
        ],
        sDeb + 18,
        sFin - 18,
        5,
        org,
        of,
      ),
      matieres.slp,
    );
  }
}
// sous-station électrique
function sousStation(bloc, fence) {
  bloc(46, 1.6, 64, 0, -0.5, 0, matieres.grav);
  fence(45, 63);
  for (const y of [-15, 3]) {
    bloc(4.2, 3.8, 7, 2, 2.3, y, matieres.trf);
    bloc(1.1, 2.8, 6.4, 5, 2, y, matieres.mast);
    bloc(1.1, 2.8, 6.4, -1, 2, y, matieres.mast);
    for (const dz of [-2, 0, 2]) bloc(0.35, 1.6, 0.35, 2, 5, y + dz, matieres.isol);
    bloc(8, 4.6, 0.4, 2, 2.4, y + 6, matieres.con);
  }
  bloc(8, 3.6, 16, -14, 2, 18, matieres.con);
  bloc(8.6, 0.35, 16.6, -14, 4, 18, matieres.mast);
  for (const x of [-4, 12]) for (const y of [-26, -8, 10, 26]) bloc(0.4, 10, 0.4, x, 5, y, matieres.mast);
  for (const y of [-26, -8, 10, 26]) bloc(16.4, 0.5, 0.5, 4, 9.9, y, matieres.mast);
  for (const x of [-2, 4, 10]) bloc(0.12, 0.12, 52, x, 9.3, 0, matieres.mast);
  for (const x of [-2, 4, 10]) for (const y of [-8, 10]) bloc(0.28, 1.5, 0.28, x, 8.9, y, matieres.isol);
}
// poste d’alimentation
function posteElectrique(bloc, fence) {
  bloc(11, 1.4, 17, 0, -0.4, 0, matieres.grav);
  fence(10.6, 16.6);
  bloc(3, 3, 4, 1.2, 1.8, -3, matieres.trf);
  for (const dz of [-1, 1]) bloc(0.3, 1.3, 0.3, 1.2, 3.9, -3 + dz, matieres.isol);
  bloc(3, 2.8, 6, -1, 1.7, 4, matieres.con);
  bloc(3.3, 0.25, 6.3, -1, 3.2, 4, matieres.mast);
}
// pylône radio en treillis
function tourRadio(yard, bloc, fence) {
  bloc(8, 1.3, 8, 0, -0.4, 0, matieres.grav);
  fence(7.6, 7.6);
  const hTour = 32,
    demi = y => mix(1.1, 0.35, y / hTour);
  for (const cx of [-1, 1])
    for (const cz of [-1, 1]) {
      const maille = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.09, hTour, 5), matieres.mast);
      maille.position.set(cx * 0.72, hTour / 2, cz * 0.72);
      maille.rotation.set(-cz * 0.0234, 0, cx * 0.0234);
      yard.add(maille);
    }
  const lp = [];
  for (let y = 0; y < hTour - 2; y += 2) {
    const bas_ = demi(y),
      haut_ = demi(y + 2);
    for (const [xa, za, r_, t_] of [
      [-1, -1, 1, -1],
      [1, -1, 1, 1],
      [1, 1, -1, 1],
      [-1, 1, -1, -1],
    ])
      lp.push(
        xa * bas_,
        y,
        za * bas_,
        r_ * haut_,
        y + 2,
        t_ * haut_,
        r_ * bas_,
        y,
        t_ * bas_,
        xa * haut_,
        y + 2,
        za * haut_,
        xa * bas_,
        y,
        za * bas_,
        r_ * bas_,
        y,
        t_ * bas_,
      );
  }
  const lg = new T3.BufferGeometry();
  lg.setAttribute('position', new T3.Float32BufferAttribute(lp, 3));
  yard.add(new T3.LineSegments(lg, matieres.wire));
  for (const angle of [0, 2.1, 4.2]) {
    bloc(0.3, 2.1, 0.18, Math.cos(angle) * 0.75, hTour - 2, Math.sin(angle) * 0.75, matieres.isol);
  }
  bloc(2.4, 2.5, 3.2, -2, 1.5, 1.5, matieres.con);
}
// ---------- tronçons : équipements techniques ----------
// sous-stations, postes, radio et communications
function decorEquipements(decor) {
  const { s0, s1, g: groupe, org, add, put, hat } = decor;
  // sous-stations, postes, radio, communications
  for (const [type, sEq, sd] of NF.eq) {
    if (sEq < s0 || sEq >= s1) continue;
    if (type === 4) {
      aiguillages(org, add, sEq);
      continue;
    }
    const dec = sd * (type === 1 ? 62 : type === 2 ? 24 : 28),
      z = hat(sEq, dec),
      yard = new T3.Group(),
      bloc = (larg, haut, prof, x, y, zz, mt) => {
        const maille = new T3.Mesh(box(larg, haut, prof, x, y, zz), mt);
        maille.castShadow = maille.receiveShadow = true;
        yard.add(maille);
      };
    put(yard, sEq, dec, z);
    yard.scale.x = 1;
    const fence = (larg, prof) => {
      for (const [px, pz, long, r_] of [
        [0, -prof / 2, larg, 0],
        [0, prof / 2, larg, 0],
        [-larg / 2, 0, prof, 1],
        [larg / 2, 0, prof, 1],
      ]) {
        const maille = new T3.Mesh(new T3.PlaneGeometry(long, 2.3), matieres.fen);
        const uv = maille.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * long) / 2.2);
        maille.position.set(px, 1.4, pz);
        if (r_) maille.rotation.y = Math.PI / 2;
        yard.add(maille);
      }
    };
    if (type === 1) {
      sousStation(bloc, fence);
    } else if (type === 2) {
      posteElectrique(bloc, fence);
    } else {
      tourRadio(yard, bloc, fence);
    }
    groupe.add(yard);
  }
}

// passages à niveau de la voie existante
function decorPassagesNiveau(decor) {
  const { s0, s1, g: groupe, put, hat } = decor;
  // passages à niveau de la voie existante
  for (const [sPass] of NF.lv) {
    if (sPass < s0 || sPass >= s1) continue;
    for (const sd of [-1, 1]) {
      const dec = sd * 8.6,
        S1 = sPass - sd * 6,
        z = Math.max(hat(S1, dec), at(sPass).z - 0.8);
      const groupe2 = new T3.Group();
      put(groupe2, S1, dec, z);
      const bloc = (larg, haut, prof, x, y, zz, mt) => {
        const maille = new T3.Mesh(box(larg, haut, prof, x, y, zz), mt);
        maille.castShadow = true;
        groupe2.add(maille);
      };
      bloc(0.16, 4.2, 0.16, 0, 2.1, 0, matieres.mast);
      bloc(1.5, 0.24, 0.06, 0, 3.9, 0, matieres.isol);
      bloc(1, 0.42, 0.12, 0, 3, 0, matieres.trf);
      bloc(0.8, 1.2, 0.6, 0, 0.6, -sd * 1.2, matieres.mast);
      for (let i = 0; i < 6; i++) bloc(0.12, 0.16, 1, 0, 1.15, -sd * (1.3 + i), i % 2 ? matieres.isol : matieres.raye);
      groupe.add(groupe2);
    }
  }
}

// pont agricole, rampes et raccord aux chemins de desserte
function decorPontAgricole({ gc, pt, face, chem, sol, piste, q: passage, s, z, B: bloc }) {
  const top = z + 8.9;
  bloc(19, 0.9, 6.4, 0, top - 0.45, 0, matieres.via);
  chem([
    pt(s - 2.5, -9.4, top + 0.03),
    pt(s + 2.5, -9.4, top + 0.03),
    pt(s + 2.5, 9.4, top + 0.03),
    pt(s - 2.5, 9.4, top + 0.03),
  ]);
  for (const ds of [-3.1, 3.1]) bloc(19, 1.1, 0.2, 0, top + 0.5, ds, matieres.via);
  for (const sd of [-1, 1]) {
    const fin = passage.e[sd < 0 ? 0 : 1],
      hRampe = dec => Math.max(top - (dec - 9) * 0.08, sol(s, sd * dec) + 0.12),
      ft = (dec, cote) => {
        const alt = hRampe(dec),
          large = 3.2 + 1.8 * Math.max(alt - sol(s + cote * 8, sd * dec), 0);
        return pt(s + cote * large, sd * dec, Math.min(sol(s + cote * large, sd * dec) - 0.3, alt));
      };
    bloc(1.2, top - sol(s, sd * 9) + 0.6, 7.4, sd * 9.2, (top - 0.9 + sol(s, sd * 9) - 1.5) / 2, 0, matieres.via);
    for (let dec = 9; dec < fin; dec += 6) {
      const suiv = Math.min(dec + 6, fin),
        h0 = hRampe(dec),
        h1 = hRampe(suiv);
      chem([
        pt(s - 2.5, sd * dec, h0 + 0.04),
        pt(s + 2.5, sd * dec, h0 + 0.04),
        pt(s + 2.5, sd * suiv, h1 + 0.04),
        pt(s - 2.5, sd * suiv, h1 + 0.04),
      ]);
      face(
        [pt(s - 3.2, sd * dec, h0), pt(s + 3.2, sd * dec, h0), pt(s + 3.2, sd * suiv, h1), pt(s - 3.2, sd * suiv, h1)],
        gc,
      );
      for (const cote of [-1, 1])
        face([pt(s + cote * 3.2, sd * dec, h0), pt(s + cote * 3.2, sd * suiv, h1), ft(suiv, cote), ft(dec, cote)], gc);
    }
    face([pt(s - 3.2, sd * 9, hRampe(9)), pt(s + 3.2, sd * 9, hRampe(9)), ft(9, 1), ft(9, -1)], [0.5, 0.48, 0.44]);
    piste([s - 2.5, sd * fin], [s + 2.5, sd * fin], [s + 2.5, sd * (fin + 14)], [s - 2.5, sd * (fin + 14)]);
    for (const cote of [-1, 1])
      if (AG.ch[Math.round((s + cote * 38) / DS)] & (sd < 0 ? 1 : 2)) {
        for (let dec = 25; dec < fin + 8; dec += 8)
          piste(
            [s + cote * 27, sd * dec],
            [s + cote * 30, sd * dec],
            [s + cote * 30, sd * (dec + 8)],
            [s + cote * 27, sd * (dec + 8)],
          );
        piste(
          [s, sd * (fin + 8)],
          [s, sd * (fin + 11.5)],
          [s + cote * 30, sd * (fin + 11.5)],
          [s + cote * 30, sd * (fin + 8)],
        );
      }
  }
}
// boviduc : entrées, chemin et vaches
function decorBoviduc({ pt, chem, cow, sol, piste, q: passage, s, z, B: bloc }) {
  const demi = passage.l / 2,
    f0 = z - 0.9;
  for (const sd of [-1, 1]) {
    let front = 9;
    while (front < 30 && sol(s, sd * front) < f0 - (front - 6.8) / 1.8 - 0.25) front += 0.5;
    let g1 = sol(s, sd * (front + 3));
    front = Math.min(6.8 + 1.8 * Math.max(f0 - g1, 0), 32) + 1.6;
    g1 = sol(s, sd * front);
    const hh = passage.h,
      lg = 1.8 * hh + 1.5,
      decMur = sd * (front - lg / 2);
    for (const cote of [-1, 1])
      bloc(lg, hh + 1.4, 0.5, decMur, g1 + (hh + 1.4) / 2 - 0.7, cote * (demi + 0.25), matieres.via);
    bloc(lg, 0.5, passage.l + 1, decMur, g1 + hh + 0.25, 0, matieres.via);
    bloc(0.35, 0.7, passage.l + 1.6, sd * (front - 0.17), g1 + hh + 0.65, 0, matieres.via);
    bloc(0.1, hh, passage.l, sd * (front - 3.2), g1 + hh / 2, 0, matieres.noir);
    for (const cote of [-1, 1])
      for (let k = 0; k < 4; k++)
        bloc(
          1.3,
          Math.max(hh * (1 - k * 0.24), 0.5) + 0.5,
          0.35,
          sd * (front + 0.5 + k * 1.2),
          g1 + Math.max(hh * (1 - k * 0.24), 0.5) / 2 - 0.25,
          cote * (demi + 0.45 + k * 0.3),
          matieres.via,
        );
    chem([
      pt(s - demi, sd * (front - 3.2), g1 + 0.12),
      pt(s + demi, sd * (front - 3.2), g1 + 0.12),
      pt(s + demi, sd * front, g1 + 0.16),
      pt(s - demi, sd * front, g1 + 0.16),
    ]);
    for (let dec = front; dec < 54; dec += 6)
      piste([s - demi, sd * dec], [s + demi, sd * dec], [s + demi, sd * (dec + 6)], [s - demi, sd * (dec + 6)]);
    if (season !== 2)
      for (let k = 0; k < 7; k++)
        cow.push([
          s + ((k * 37 + passage.s) % 47) - 23,
          sd * (42 + ((k * 53 + passage.s / 25) % 46)),
          (k * 2.4 + passage.s) % 6.28,
          k % 3,
        ]);
  }
}
// vaches près des boviducs
function decorVaches(inst, put, cow, sol) {
  const pose = (objet, vache) => {
      put(objet, vache[0], vache[1], sol(vache[0], vache[1]));
      objet.rotation.y = vache[2];
    },
    cc = [
      [0.93, 0.92, 0.88],
      [0.05, 0.045, 0.04],
      [0.32, 0.17, 0.09],
    ];
  for (const geo of [
    box(0.72, 0.82, 1.75, 0, 1.12, 0),
    box(0.36, 0.42, 0.6, 0, 1.25, 1.15),
    box(0.15, 0.75, 0.15, -0.24, 0.37, 0.65),
    box(0.15, 0.75, 0.15, 0.24, 0.37, 0.65),
    box(0.15, 0.75, 0.15, -0.24, 0.37, -0.65),
    box(0.15, 0.75, 0.15, 0.24, 0.37, -0.65),
  ])
    inst(
      geo,
      matieres.betail,
      cow.length,
      (i, objet) => pose(objet, cow[i]),
      i => col.setRGB(...cc[cow[i][3]]),
    ).castShadow = true;
}
// ---------- tronçons : passages agricoles ----------
// ponts agricoles, boviducs et chemins de desserte
function decorPassagesAgricoles(decor) {
  const { s0, s1, g: groupe, org, add, inst, put, mkG, runs, strip, gc } = decor;
  // passages agricoles : ponts, boviducs et chemins de desserte (agri.py)
  {
    for (const bit of [1, 2]) {
      const sd = bit === 1 ? -1 : 1;
      runs(AG.ch, bit, (sDeb, sFin) => {
        const geo = strip(sDeb, sFin, 6.25, s => [25, 28].map(dec => [sd * dec, gnd(s, sd * dec) + 0.22])),
          bords = [0, 0, 1, 1, 0, 1];
        geo.setAttribute(
          'aU',
          new T3.BufferAttribute(
            new Float32Array(geo.attributes.position.count).map((_, i) => bords[i % 6]),
            1,
          ),
        );
        add(geo, matieres.chem);
      });
    }
    const pts = [],
      couls = [],
      idx = [],
      PC = [],
      IC = [],
      pt = (s, dec, z) => {
        const pt = at(clamp(s, 0, longLigne - 1), dec);
        return [pt.x - org.x, z - org.z, -(pt.y - org.y)];
      },
      face = (coins, coul) => {
        const base = pts.length / 3;
        for (const pt_ of coins) {
          pts.push(...pt_);
          couls.push(...coul);
        }
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      },
      chem = coins => {
        if (
          (coins[1][2] - coins[0][2]) * (coins[2][0] - coins[0][0]) -
            (coins[1][0] - coins[0][0]) * (coins[2][2] - coins[0][2]) <
          0
        )
          coins.reverse();
        const base = PC.length / 3;
        for (const pt_ of coins) PC.push(...pt_);
        IC.push(base, base + 1, base + 2, base, base + 2, base + 3);
      },
      cow = [];
    const sol = (s, dec) => gnd(clamp(s, 0, longLigne - 1), dec),
      piste = (c1, c2, c3, c4) =>
        chem([
          pt(...c1, sol(...c1) + 0.2),
          pt(...c2, sol(...c2) + 0.2),
          pt(...c3, sol(...c3) + 0.2),
          pt(...c4, sol(...c4) + 0.2),
        ]);
    for (const passage of AG.p) {
      if (passage.s < s0 || passage.s >= s1) continue;
      const s = passage.s,
        z = at(s).z,
        bloc = (larg, haut, prof, dec, y, ds, mt) => {
          const maille = new T3.Mesh(box(larg, haut, prof), mt);
          put(maille, s + ds, dec, y);
          maille.castShadow = maille.receiveShadow = true;
          groupe.add(maille);
        };
      if (passage.k === 'p') {
        decorPontAgricole({ gc, pt, face, chem, sol, piste, q: passage, s, z, B: bloc });
      } else {
        decorBoviduc({ pt, chem, cow, sol, piste, q: passage, s, z, B: bloc });
      }
      const pt2 = at(s);
      lab(
        groupe,
        passage.k === 'p' ? trad`Pont agricole` : trad`Boviduc`,
        false,
        pt2.x - org.x,
        (passage.k === 'p' ? z + 13.5 : z + 9.5) - org.z,
        -(pt2.y - org.y),
      );
    }
    if (idx.length) {
      const geo = mkG(pts, idx);
      geo.setAttribute('color', new T3.Float32BufferAttribute(couls, 3));
      add(geo, matieres.bank);
    }
    if (IC.length) {
      const geo = mkG(PC, IC),
        normales = geo.attributes.normal;
      for (let i = 0; i < normales.count; i++) normales.setXYZ(i, 0, 1, 0);
      geo.setAttribute(
        'aU',
        new T3.BufferAttribute(
          new Float32Array(normales.count).map((_, i) => ((i + 1) >> 1) & 1),
          1,
        ),
      );
      add(geo, matieres.chem);
    }
    if (cow.length) {
      decorVaches(inst, put, cow, sol);
    }
  }
}

// voies à quai de Laval et leur fil
function voiesAQuai({ g: groupe, org, add, A: sDeb, B: sFin }) {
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
        sDeb,
        sFin,
        6.25,
        org,
        of,
        [0, 0.12, 0.88, 1],
      ),
      matieres.bal,
    );
    for (const file of [-0.75, 0.75])
      add(
        sweep(
          [
            [file - 0.045, -0.2],
            [file - 0.045, 0],
            [file + 0.045, 0],
            [file + 0.045, -0.2],
          ],
          sDeb,
          sFin,
          6.25,
          org,
          of,
        ),
        matieres.rail,
      );
    const fils = [];
    for (let s = sDeb; s < sFin - 0.01; s += 12.5)
      for (const sFil of [s, Math.min(s + 12.5, sFin)]) {
        const pt = at(sFil, of(sFil), 5.4);
        fils.push(pt.x - org.x, pt.z - org.z, -(pt.y - org.y));
      }
    const wg = new T3.BufferGeometry();
    wg.setAttribute('position', new T3.Float32BufferAttribute(fils, 3));
    groupe.add(new T3.LineSegments(wg, matieres.wire));
  }
}
// mur de la tranchée, d’un côté
function murTranchee({ org, add, Wa, Wb, sd }) {
  const pts = [],
    idx = [],
    nb = Math.ceil((Wb - Wa) / 6.25);
  for (let i = 0; i <= nb; i++) {
    const s = mix(Wa, Wb, i / nb),
      demi = HW(s),
      zb = at(s).z - 1,
      zt = Math.max(gnd(s, sd * 24) + 0.5, at(s).z - 0.6);
    for (const [dec, z] of [
      [demi, zb],
      [demi, zt + 0.9],
      [demi + 0.5, zt + 0.9],
      [demi + 0.5, zt - 0.1],
      [demi + 0.5 + Math.max(0, 20 - demi), zt - 0.25],
    ]) {
      const pt = at(s, sd * dec);
      pts.push(pt.x - org.x, z - org.z, -(pt.y - org.y));
    }
    if (i)
      for (let j = 0; j < 4; j++) {
        const base = (i - 1) * 5 + j;
        idx.push(base, base + 5, base + 1, base + 1, base + 5, base + 6);
      }
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
  geo.setIndex(idx);
  const geo2 = geo.toNonIndexed();
  geo2.computeVertexNormals();
  add(geo2, matieres.wall);
}
// gare au-dessus des voies et ses passerelles
function batimentGare(add, put, H0) {
  const z = at(H0).z,
    zf = Math.max(gnd(H0, 24), gnd(H0, -24)) + 6.6;
  const pose = (geo, mat) => {
    const maille = add(geo, mat);
    put(maille, H0, 0, zf);
    maille.castShadow = true;
    return maille;
  };
  pose(box(31.5, 0.7, 44, 0, -0.35, 0), matieres.con);
  pose(box(31, 5.4, 43, 0, 2.7, 0), matieres.gla);
  pose(box(35, 0.6, 48, 0, 5.7, 0), matieres.red);
  for (const sd of [-1, 1]) {
    pose(box(24, 0.6, 5, sd * 27.5, -0.3, 0), matieres.con);
    pose(box(24, 2.9, 4.6, sd * 27.5, 1.45, 0), matieres.gla);
    pose(box(24.4, 0.3, 5.4, sd * 27.5, 3.05, 0), matieres.red);
    pose(
      box(5, zf - z + 2, 43, sd * 17.8, -(zf - z + 2) / 2 - 0.4 + 0, 0)
        .scale(0.16, 1, 1)
        .translate(sd * 12.45, 0, 0),
      matieres.con,
    );
  }
  for (const sd of [-1, 1])
    for (const dz of [-15, 15]) pose(box(2.6, zf - z - 0.6, 7, sd * 12.4, -(zf - z - 0.6) / 2 - 0.4, dz), matieres.gla);
}
// ---------- tronçons : gares et quais ----------
// gare de Laval
function decorGareLaval(decor) {
  const { s0, s1, g: groupe, org, add, inst, put } = decor,
    dg = s0 - pli(s0), // décalage de la deuxième gare
    Q0 = LS + dg,
    Q1 = LE + dg;
  // gare de Laval : tranchée murée, 4 voies, quais de 6 m
  {
    const sDeb = Math.max(Q0 - 165, s0),
      sFin = Math.min(Q1 + 190, s1);
    if (sFin - sDeb > 5) {
      voiesAQuai({ g: groupe, org, add, A: sDeb, B: sFin });
      const po = [];
      for (let s = Math.ceil((sDeb - 1) / 50) * 50; s < sFin; s += 50) po.push(s);
      inst(box(1, 0.35, 0.3, 0, 7.5, 0), matieres.mast, po.length, (i, objet) => {
        put(objet, po[i], 0, at(po[i]).z);
        objet.scale.set(2 * HW(po[i]) - 0.4, 1, 1);
      });
      inst(box(0.3, 8.4, 0.3, 0, 3.4, 0), matieres.mast, po.length * 2, (i, objet) => {
        const s = po[i >> 1];
        put(objet, s, (i & 1 ? 1 : -1) * (HW(s) - 0.35), at(s).z);
      });
    }
    const Wa = Math.max(LAV - 20, s0),
      Wb = Math.min(LGN.tranchee, s1);
    if (Wb - Wa > 5)
      for (const sd of [-1, 1]) {
        murTranchee({ org, add, Wa, Wb, sd });
      }
    const Qa = Math.max(Q0, s0),
      Qb = Math.min(Q1, s1);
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
          matieres.plat,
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
          matieres.jau,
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
          matieres.red,
        ).material.side = T3.DoubleSide;
        const nb = Math.floor((Qb - Qa) / 12.5);
        inst(box(0.3, 4.1, 0.3, 0, 2.5, 0), matieres.con, nb, (i, objet) =>
          put(objet, Qa + 6 + i * 12.5, sd * 13.2, at(Qa + 6 + i * 12.5).z),
        );
      }
    }
    const H0 = (Q0 + Q1) / 2;
    if (H0 >= s0 && H0 < s1) {
      batimentGare(add, put, H0);
    }
  }
}

// quais du Bassin Peel et d’Ottawa
function decorQuais(decor) {
  const { s0, s1, org, add, inst, put } = decor;
  if (s0 >= V0) return void CAB.reseau.quais(decor);
  for (const [debut, fin] of LGN.quais(longLigne)) {
    const sDeb = Math.max(debut, s0),
      sFin = Math.min(fin, s1);
    if (sFin - sDeb < 5) continue;
    for (const sd of [-1, 1]) {
      add(
        sweep(
          [
            [sd * 4.1, -1],
            [sd * 4.1, 0.55],
            [sd * 11, 0.55],
            [sd * 11, -1],
          ],
          sDeb,
          sFin,
          12.5,
          org,
          0,
        ),
        matieres.plat,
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
          sDeb,
          sFin,
          12.5,
          org,
          0,
        ),
        matieres.red,
      ).material.side = T3.DoubleSide;
      const nb = Math.floor((sFin - sDeb) / 18);
      inst(box(0.35, 6, 0.35, 0, 3.2, 0), matieres.con, nb, (i, objet) =>
        put(objet, sDeb + 9 + i * 18, sd * 8.6, at(sDeb + 9 + i * 18).z),
      );
    }
  }
}

// ---------- circulation ----------
const NC = 1100,
  NTk = 260,
  carM = new T3.InstancedMesh(gCar, matieres.car, NC),
  carL = new T3.InstancedMesh(gCarL, matieres.car, NC),
  trkM = new T3.InstancedMesh(gTruck, matieres.car, NTk),
  hlG = tint(merge([box(0.1, 0.18, 1.5, 2.35, 0.75, 0), box(0.1, 0.18, 1.5, -2.35, 0.8, 0)]), x => 1);
{
  const couls = hlG.attributes.color,
    positions = hlG.attributes.position;
  for (let i = 0; i < couls.count; i++)
    positions.getX(i) > 0 ? couls.setXYZ(i, 1, 0.95, 0.8) : couls.setXYZ(i, 1, 0.08, 0.05);
}
const litM = new T3.InstancedMesh(hlG, new T3.MeshBasicMaterial({ vertexColors: true }), NC);
for (const flotte of [carM, carL, trkM, litM]) {
  flotte.frustumCulled = false;
  if (flotte !== litM) flotte.setColorAt(0, col.set(0xffffff)); // la couleur change le shader : elle existe dès le départ
  sc.add(flotte);
}
const CC = ['#e9e9e6', '#23282b', '#a7adb0', '#9c2323', '#2b4d74', '#d8d8d4', '#4a5054'].map(teinte),
  TC = ['#eceae4', '#c9ccd0', '#2f5b86', '#b3472e'].map(teinte);
const hs = (ha, hb) => {
  let hache = Math.imul(ha ^ (hb * 374761393), 668265263);
  hache = (hache ^ (hache >>> 13)) >>> 0;
  return (Math.imul(hache, 1274126177) >>> 0) / 4294967296;
};
function traffic(oeil, cs, far) {
  let nc = 0,
    np = 0,
    nl = 0,
    nt = 0;
  const vue = cam.matrixWorld.elements;
  const c0 = Math.max(0, Math.floor((cs - far) / CL)),
    c1 = Math.floor((cs + far) / CL),
    li = [];
  for (let ci = c0; ci <= c1; ci++)
    if (chunks.has(ci))
      for (const bout of rIdx.get(ci) || [])
        if (bout[0].k <= 3 || (bout[0].k === 4 && Math.abs(ci * CL - cs) < 1500))
          li.push([Math.abs(ci * CL + 250 - cs), bout]);
  li.sort((prem, suiv) => prem[0] - suiv[0]);
  for (const [, [route, iDeb, iFin]] of li) {
    if (nc >= NC - 2) break;
    if (!route.off || isNaN(route.off[iDeb]) || Math.min(Math.abs(route.off[iDeb]), Math.abs(route.off[iFin])) > 1800)
      continue;
    const v0 = [28.5, 20, 15, 15, 13][route.k],
      lanes = route.tw ? 1 : Math.min(route.ln, 4),
      sp = [74, 85, 260, 95, 240][route.k] / (route.k === 0 ? lanes / 2 : 1);
    for (const dir of route.tw ? [1, -1] : [1])
      for (let voie = 0; voie < (route.k <= 1 ? lanes : 1); voie++) {
        const vit = v0 * (1.06 - 0.07 * voie) * dir,
          spc = sp * (route.k <= 1 ? lanes * 0.75 : 1),
          ph = hs(route.id + 1, voie * 7 + dir) * spc,
          dDeb = route.d[iDeb],
          dFin = route.d[iFin];
        let i = iDeb;
        for (let j = Math.ceil((dDeb - ph - vit * wall) / spc); ; j++) {
          const tirage = hs(j & 0xffff, route.id * 3 + voie),
            dist = j * spc + ph + vit * wall + (tirage - 0.5) * spc * 0.6;
          if (dist >= dFin + spc * 0.3) break;
          if (dist < dDeb || dist >= dFin) continue;
          while (i > iDeb && route.d[i] > dist) i--;
          while (i < iFin - 1 && route.d[i + 1] < dist) i++;
          const part = (dist - route.d[i]) / (route.d[i + 1] - route.d[i]),
            alt = mix(route.h[i], route.h[i + 1], part),
            of = mix(route.off[i], route.off[i + 1], part),
            ss = mix(route.s[i], route.s[i + 1], part);
          if (Math.abs(of) < 9 && !isVia(ss) && !inTun(ss) && alt < at(ss).z + 4) continue;
          let dx = route.x[i + 1] - route.x[i],
            dy = route.y[i + 1] - route.y[i];
          const dist2 = Math.hypot(dx, dy) || 1;
          dx /= dist2;
          dy /= dist2;
          const larg = RW[route.ty],
            lo = route.tw
              ? dir * 1.9
              : route.k <= 1
                ? larg / 2 - (larg - 1.2 - route.ln * 3.7) - 1.85 - voie * 3.7 + 0.0
                : 0;
          dm.position.set(
            mix(route.x[i], route.x[i + 1], part) + dy * lo - oeil.x,
            alt - oeil.z + 0.05,
            -(mix(route.y[i], route.y[i + 1], part) - dx * lo - oeil.y),
          );
          // derrière la caméra : rien à dessiner
          const { x: px, y: py, z: pz } = dm.position,
            loin = Math.hypot(px, py, pz);
          if (loin > 40 && px * vue[8] + py * vue[9] + pz * vue[10] > 0) continue;
          dm.rotation.set(
            0,
            Math.atan2(dy, dx) + (dir < 0 ? Math.PI : 0),
            Math.atan2(route.h[i + 1] - route.h[i], route.d[i + 1] - route.d[i]) * dir,
          );
          dm.scale.set(1, 1, 1);
          dm.updateMatrix();
          if (route.k <= 1 && voie === 0 && tirage < 0.24 && nt < NTk) {
            trkM.setMatrixAt(nt, dm.matrix);
            trkM.setColorAt(nt++, TC[((tirage * 160) | 0) % 4]);
          } else if (nc < NC) {
            litM.setMatrixAt(nc++, dm.matrix);
            const flotte = loin < 300 ? carM : carL,
              rang = loin < 300 ? np++ : nl++;
            flotte.setMatrixAt(rang, dm.matrix);
            flotte.setColorAt(rang, CC[((tirage * 997) | 0) % 7]);
          }
        }
      }
  }
  litM.count = nc;
  carM.count = np;
  carL.count = nl;
  trkM.count = nt;
  litM.visible = nightF > 0.05;
  for (const flotte of [carM, carL, trkM, litM]) {
    flotte.instanceMatrix.needsUpdate = true;
    if (flotte.instanceColor) flotte.instanceColor.needsUpdate = true;
  }
  window.__nc = [nc, nt];
}

// ---------- train ----------
// rame aux formes du TGV M, couleurs d'Alto : 202 m, 2,90 m de large, 4,32 m de haut, 2 motrices de 18 m,
// 2 modules techniques de 3 m, 9 voitures (cotes : Railvolution, Wikipédia ; formes : photos fournies par Alex)
function leafPath(ctx, x, y, s) {
  const contour = [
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
  ctx.beginPath();
  contour.forEach((pt, i) => ctx[i ? 'lineTo' : 'moveTo'](x + pt[0] * s, y + pt[1] * s));
  for (let i = contour.length - 1; i > 0; i--) ctx.lineTo(x - contour[i][0] * s, y + contour[i][1] * s);
  ctx.closePath();
  ctx.fill();
}
let PEINT = null; // peinture partagée par les deux rames
const profilReleve = [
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
  profilLisse = profilReleve.flatMap((pt, i) => {
    if (i === profilReleve.length - 1) return [pt];
    const avant = profilReleve[Math.max(i - 1, 0)],
      suiv = profilReleve[i + 1],
      apres = profilReleve[Math.min(i + 2, profilReleve.length - 1)];
    return [
      pt,
      i < 2
        ? [(pt[0] + suiv[0]) / 2, (pt[1] + suiv[1]) / 2]
        : [0, 1].map(axe => (9 * (pt[axe] + suiv[axe]) - avant[axe] - apres[axe]) / 16),
    ];
  }),
  section = [...profilLisse.map(pt => [-pt[0], pt[1]]), [0, 4.32], ...profilLisse.slice().reverse()],
  nSection = section.length;
const arcSection = [0];
for (let i = 1; i < nSection; i++)
  arcSection.push(arcSection[i - 1] + Math.hypot(section[i][0] - section[i - 1][0], section[i][1] - section[i - 1][1]));
const longArc = arcSection[nSection - 1],
  vSection = arcSection.map(arc => arc / longArc);
const vHauteur = y => {
  for (let i = 1; i <= profilLisse.length; i++)
    if (section[i][1] >= y) {
      const part = (y - section[i - 1][1]) / (section[i][1] - section[i - 1][1]);
      return mix(vSection[i - 1], vSection[i], part);
    }
  return 0.5;
};
// peinture : u = longueur, v = pourtour (gauche -> toit -> droite)
// trois images : couleur, lumière, rugosité (les vitres brillent plus que la caisse)
let largPeinture = 0;
const largPeintureMax = matchMedia('(max-width:760px),(pointer:coarse)').matches ? 2048 : 4096,
  hautPeinture = 1024,
  peins = (len, dessine, larg = largPeintureMax) => {
    largPeinture = larg;
    const mk = c0 => {
        const toile = document.createElement('canvas');
        toile.width = largPeinture;
        toile.height = hautPeinture;
        const ctx = toile.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = c0;
        ctx.fillRect(0, 0, largPeinture, hautPeinture);
        return ctx;
      },
      ctx = mk('#000'),
      lum = mk('#000'),
      rug = mk('rgb(0,184,0)');
    const versX = z => (z / len) * largPeinture,
      side = (ctx, fn) => {
        fn(y => vHauteur(y) * hautPeinture, 1);
        fn(y => hautPeinture - vHauteur(y) * hautPeinture, -1);
      };
    dessine(ctx, lum, versX, side, rug);
    return [ctx, lum, rug].map((x, i) => {
      const texture = new T3.CanvasTexture(x.canvas);
      texture.colorSpace = i < 2 ? T3.SRGBColorSpace : T3.NoColorSpace;
      texture.anisotropy = 8;
      texture.flipY = false;
      return texture;
    });
  };
const rectArrondi = (ctx, x0, y0, x1, y1, rayon) => {
  const x = Math.min(x0, x1),
    y = Math.min(y0, y1);
  ctx.beginPath();
  ctx.roundRect(x, y, Math.abs(x1 - x0), Math.abs(y1 - y0), rayon);
  ctx.fill();
};
const { caisse: coulCaisse, filets: coulFilets, bande: coulBande, feuille: coulFeuille, toit: coulToit } = REG.livree;
const coulJupe = '#3a4347',
  rugVitre = 'rgb(0,46,0)',
  longMotrice = 18, // motrice
  longModule = 3, // module technique entre la motrice et la première voiture
  longVoiture = (202 - 2 * longMotrice - 2 * longModule) / 9; // voiture
// gabarit du nez, relevé sur photo : face haute et franche, capot, pare-brise, front arrondi
const interpole = (table, z) => {
  let i = 1;
  while (i < table.length - 1 && table[i][0] < z) i++;
  const [p1, p2] = [table[i - 1], table[i]],
    pente = rang => {
      const avant = table[Math.max(rang - 1, 0)],
        apres = table[Math.min(rang + 1, table.length - 1)];
      return (apres[1] - avant[1]) / (apres[0] - avant[0]);
    },
    ecart = p2[0] - p1[0],
    part = clamp((z - p1[0]) / ecart, 0, 1),
    reste = 1 - part;
  return (
    p1[1] * reste * reste * (1 + 2 * part) +
    p2[1] * part * part * (3 - 2 * part) +
    ecart * part * reste * (pente(i - 1) * reste - pente(i) * part)
  );
};
const hautNez = [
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
  largNez = [
    [0, 0.66],
    [0.5, 0.75],
    [1.2, 0.86],
    [2, 0.935],
    [3, 0.98],
    [4.2, 1],
    [9, 1],
  ];
// [x, y] d'un point de la section (x0, y0 du profil courant) à z du bout du nez
const pointNez = (z, x0, y0) => {
  const ty = (y0 - 0.28) / 4.04;
  if (z >= 7) return [x0, y0];
  const bout = z < 0.55 ? Math.sqrt(Math.max(1 - (1 - z / 0.55) ** 2, 0)) : 1,
    top = interpole(hautNez, z),
    bt = mix(0.55, 0.28, clamp(z / 2.2, 0, 1)),
    y = bt + Math.pow(ty, mix(0.86, 1, clamp(z / 5, 0, 1))) * (top - bt),
    // la cabine est un peu rentrée au-dessus des épaules
    ep = 1 - 0.07 * clamp((y - 2.15) / 0.5, 0, 1) * clamp((z - 1.2) / 1.2, 0, 1) * clamp((5.9 - z) / 1.6, 0, 1);
  return [x0 * interpole(largNez, z) * bout * ep, mix(0.66 + 1.05 * ty, y, bout)];
};
// sur l'arrondi du bout, la peinture avance avec l'angle et non avec z : pas de détail écrasé
const rayonBout = 0.55,
  uDeZ = z => (z < rayonBout ? (rayonBout * Math.acos(1 - z / rayonBout)) / 1.5708 : z),
  zDeU = avance => (avance < rayonBout ? rayonBout * (1 - Math.cos((avance / rayonBout) * 1.5708)) : avance);
const peinsFond = (ctx, versX, side, len, moteur) => {
  ctx.fillStyle = coulCaisse;
  ctx.fillRect(0, 0, largPeinture, hautPeinture);
  ctx.fillStyle = coulToit;
  const x0 = moteur ? versX(6.8) : 0;
  ctx.fillRect(x0, vHauteur(3.72) * hautPeinture, largPeinture, hautPeinture - 2 * vHauteur(3.72) * hautPeinture);
  side(ctx, versY => {
    const x1 = moteur ? versX(6.6) : 0;
    ctx.fillStyle = coulJupe;
    rectArrondi(ctx, x1, versY(0.28), largPeinture, versY(0.7), 0);
    ctx.fillStyle = coulFilets;
    rectArrondi(ctx, x1, versY(0.7), largPeinture, versY(0.76), 0);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    rectArrondi(ctx, x0, versY(3.7), largPeinture, versY(3.72), 0);
  });
};
// vue de face (x, y en mètres) projetée sur le nez : masque, pare-brise, phares, capot d'attelage
const pxFace = 220,
  toileVide = (larg, haut) => {
    const toile = document.createElement('canvas');
    toile.width = larg;
    toile.height = haut;
    return toile.getContext('2d', { willReadFrequently: true });
  },
  peinsFace = () => {
    const calques = [
      toileVide(3 * pxFace, 4.4 * pxFace),
      toileVide(3 * pxFace, 4.4 * pxFace),
      toileVide(3 * pxFace, 4.4 * pxFace),
    ];
    for (const calque of calques) {
      calque.translate(1.5 * pxFace, 4.4 * pxFace);
      calque.scale(pxFace, -pxFace);
      calque.lineJoin = calque.lineCap = 'round';
    }
    const [ctx, lum, rug] = calques,
      forme = (pts, x = 1) => {
        // courbe fermée lissée par les milieux
        const chemin = new Path2D(),
          nb = pts.length,
          milieu = (p1, p2) => [((p1[0] + p2[0]) / 2) * x, (p1[1] + p2[1]) / 2];
        chemin.moveTo(...milieu(pts[nb - 1], pts[0]));
        pts.forEach((pt, i) => chemin.quadraticCurveTo(pt[0] * x, pt[1], ...milieu(pt, pts[(i + 1) % nb])));
        chemin.closePath();
        return chemin;
      },
      sym = pts => [...pts, ...pts.map(([px, py]) => [-px, py]).reverse()],
      trait = (chemin, coul, epais) => {
        ctx.strokeStyle = coul;
        ctx.lineWidth = epais;
        ctx.stroke(chemin);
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
    ctx.fillStyle = coulBande;
    ctx.fill(masque);
    rug.fillStyle = 'rgb(0,100,0)';
    rug.fill(masque);
    // pare-brise
    const pb = new Path2D('M-.66 3.62Q0 3.7 .66 3.62L.86 2.66Q0 2.54 -.86 2.66Z'),
      degrade = ctx.createLinearGradient(0, 2.6, 0, 3.65);
    degrade.addColorStop(0, '#0b1216');
    degrade.addColorStop(0.55, '#1f2d34');
    degrade.addColorStop(1, '#33454d');
    ctx.fillStyle = degrade;
    ctx.fill(pb);
    trait(pb, '#59666b', 0.018);
    rug.fillStyle = rugVitre;
    rug.fill(pb);
    // phare frontal
    const fr = new Path2D('M-.42 3.84Q0 3.79 .42 3.84Q.3 4.05 0 4.06Q-.3 4.05 -.42 3.84Z');
    ctx.fillStyle = '#26343a';
    ctx.fill(fr);
    trait(fr, '#59666b', 0.014);
    rug.fill(fr);
    for (const x of [ctx, lum]) {
      x.fillStyle = x === ctx ? '#f4f6f4' : '#fff';
      x.beginPath();
      x.arc(0, 3.92, 0.075, 0, 7);
      x.fill();
    }
    // plis du capot et prises d'air
    trait(new Path2D('M-.93 2.6L-.55 2.32L.55 2.32L.93 2.6'), 'rgba(120,140,145,.35)', 0.012);
    ctx.fillStyle = '#000';
    for (const cote of [-1, 1])
      for (let i = 0; i < 6; i++)
        for (let j = 0; j <= i; j++)
          ctx.fillRect(cote * (0.42 + i * 0.045) - 0.012, 2.42 + j * 0.03 - i * 0.012, 0.026, 0.017);
    // feuille d'érable à la place du logo
    ctx.save();
    ctx.translate(0, 2.15);
    ctx.scale(1, -1);
    ctx.fillStyle = coulFeuille;
    leafPath(ctx, 0, 0, 0.13);
    ctx.restore();
    // phares en amande
    for (const cote of [-1, 1]) {
      const amande = [
          [0.46, 1.8],
          [0.62, 1.95],
          [0.86, 2.1],
          [1.12, 2.16],
          [1.08, 1.94],
          [0.82, 1.76],
        ],
        phare = forme(amande, cote),
        coeur = forme(
          amande.map(([px, py]) => [0.8 + (px - 0.8) * 0.72, 1.94 + (py - 1.94) * 0.66]),
          cote,
        );
      ctx.fillStyle = '#2c3a41';
      ctx.fill(phare);
      trait(phare, '#8b989c', 0.013);
      rug.fill(phare);
      ctx.fillStyle = '#9fb0b6';
      ctx.fill(coeur);
      lum.fillStyle = '#23282a';
      lum.fill(coeur);
      lum.fillStyle = '#fff';
      for (const [px, py] of [
        [0.7, 1.93],
        [0.88, 1.98],
      ]) {
        lum.beginPath();
        lum.arc(px * cote, py, 0.045, 0, 7);
        lum.fill();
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
    return calques;
  },
  // vue de côté du nez (z, y) : jupe en vague, hublot de cabine, porte et trappes
  pxFlanc = 170,
  peinsFlanc = cote => {
    const calques = [toileVide(8.2 * pxFlanc, 4.4 * pxFlanc), null, toileVide(8.2 * pxFlanc, 4.4 * pxFlanc)],
      [ctx, , rug] = calques;
    for (const x of [ctx, rug]) {
      x.translate(0, 4.4 * pxFlanc);
      x.scale(pxFlanc, -pxFlanc);
      x.lineJoin = 'round';
    }
    const vague = 'M8.3 .73L6.3 .73C5.6 .75 5.2 1.12 4.4 1.12C3.5 1.12 3 .74 2 .64Q1 .58 0 .6';
    ctx.fillStyle = coulJupe;
    ctx.fill(new Path2D(vague + 'L0 0L8.3 0Z'));
    ctx.strokeStyle = coulFilets;
    ctx.lineWidth = 0.06;
    ctx.stroke(new Path2D(vague));
    const trace_ = (chemin, epais = 0.014, coul = 'rgba(0,10,7,.6)') => {
      ctx.strokeStyle = coul;
      ctx.lineWidth = epais;
      ctx.stroke(new Path2D(chemin));
    };
    // hublot en goutte
    for (const x of [ctx, rug]) x.translate(-1.02, 0);
    const chemin = new Path2D(
      'M4.75 2.72Q5 3.2 5.5 3.28L5.78 3.28Q5.92 3.27 5.92 3.12L5.9 2.42Q5.88 2.26 5.7 2.3Q4.95 2.45 4.75 2.72Z',
    );
    ctx.fillStyle = coulBande;
    ctx.fill(chemin);
    ctx.strokeStyle = '#0a0f0e';
    ctx.lineWidth = 0.07;
    ctx.stroke(chemin);
    const degrade = ctx.createLinearGradient(0, 2.4, 0, 3.2);
    degrade.addColorStop(0, '#1a262c');
    degrade.addColorStop(1, '#4b5f68');
    ctx.save();
    ctx.clip(chemin);
    ctx.fillStyle = degrade;
    ctx.fillRect(5, 2.4, 0.84, 0.8);
    ctx.restore();
    rug.fillStyle = rugVitre;
    rug.fill(chemin);
    // porte de service, trappes, main montoire
    trace_('M7 .8L7 3.45L7.62 3.45L7.62 .8Z', 0.022);
    trace_('M3.1 1.02L3.25 1.95L3.85 2L4 1.2Z M4.25 1.5h.4v.4h-.4Z M4.2 3.42h.45v.12h-.45Z');
    trace_('M7.1 1.2V2.4M7.52 1.2V2.4', 0.03, '#a9b3b1');
    // numéro
    ctx.save();
    ctx.translate(cote > 0 ? 2.45 : 3.1, 1.5);
    ctx.scale(cote / 100, -1 / 100);
    ctx.fillStyle = coulFilets;
    ctx.font = '700 26px Overpass,Arial,sans-serif';
    ctx.fillText('1001', 0, 0);
    ctx.restore();
    return calques;
  };
const projetteNez = (calques, len) => {
  // chaque point de la peinture du nez va chercher sa couleur dans la vue de face puis de côté
  const vueFace = peinsFace(),
    vuesCote = [peinsFlanc(1), peinsFlanc(-1)],
    px = calque =>
      calque && {
        d: calque.getImageData(0, 0, calque.canvas.width, calque.canvas.height).data,
        w: calque.canvas.width,
        h: calque.canvas.height,
      },
    pxFace_ = vueFace.map(px),
    pxCote = vuesCote.map(vue => vue.map(px)),
    nbCol = Math.ceil((6.85 / len) * largPeinture),
    im = calques.map(calque => calque.getImageData(0, 0, nbCol, hautPeinture)),
    mets = (dest, iDest, source, x, y) => {
      x = Math.round(x);
      y = Math.round(y);
      if (!source || x < 0 || y < 0 || x >= source.w || y >= source.h) return;
      const iSrc = (y * source.w + x) * 4,
        alpha = source.d[iSrc + 3] / 255;
      if (alpha)
        for (let canal = 0; canal < 3; canal++)
          dest[iDest + canal] += (source.d[iSrc + canal] - dest[iDest + canal]) * alpha;
    };
  for (let ligne = 0; ligne < hautPeinture; ligne++) {
    const part = (ligne + 0.5) / hautPeinture;
    let iSec = 1;
    while (iSec < nSection - 1 && vSection[iSec] < part) iSec++;
    const entre = (part - vSection[iSec - 1]) / (vSection[iSec] - vSection[iSec - 1]),
      x0 = mix(section[iSec - 1][0], section[iSec][0], entre),
      y0 = mix(section[iSec - 1][1], section[iSec][1], entre);
    for (let col_ = 0; col_ < nbCol; col_++) {
      const z = zDeU(((col_ + 0.5) / largPeinture) * len),
        [x, y] = pointNez(z, x0, y0),
        iDest = (ligne * nbCol + col_) * 4;
      for (let i = 0; i < 3; i++) {
        mets(im[i].data, iDest, pxCote[x0 < 0 ? 0 : 1][i], z * pxFlanc, (4.4 - y) * pxFlanc);
        if (z < 5.4) mets(im[i].data, iDest, pxFace_[i], (x + 1.5) * pxFace, (4.4 - y) * pxFace);
      }
    }
  }
  calques.forEach((calque, i) => calque.putImageData(im[i], 0, 0));
};
// échancrures des bogies : la caisse est percée
const perceBogies = (ctx, versX, side, z0, z1) => {
  ctx.fillStyle = '#000';
  ctx.globalCompositeOperation = 'destination-out';
  side(ctx, versY => {
    ctx.beginPath();
    const bas_ = versY(0.2),
      haut_ = versY(0.98),
      arrondi = versX(0.4);
    ctx.moveTo(versX(z0) - arrondi, bas_);
    ctx.quadraticCurveTo(versX(z0), haut_, versX(z0) + arrondi, haut_);
    ctx.lineTo(versX(z1) - arrondi, haut_);
    ctx.quadraticCurveTo(versX(z1), haut_, versX(z1) + arrondi, bas_);
    ctx.fill();
  });
  ctx.globalCompositeOperation = 'source-over';
};
const longCaisse = longVoiture - 0.55;

// peinture d’une voiture : g couleur, e lumière, q rugosité
function peinsVoiture({ g: ctx, e: lum, X: versX, side, q: rug }) {
  peinsFond(ctx, versX, side, longCaisse);
  side(ctx, (versY, s) => {
    // joints de caisse
    ctx.fillStyle = 'rgba(0,10,7,.45)';
    for (const z of [2.05, 3.42, 16.5]) rectArrondi(ctx, versX(z), versY(0.76), versX(z + 0.02), versY(3.7), 0);
    // baies : deux groupes par niveau, vitres séparées par de fins montants
    const baies = (z0, nb, pas, y0, y1) => {
      ctx.fillStyle = coulBande;
      rectArrondi(ctx, versX(z0 - 0.07), versY(y0 - 0.07), versX(z0 + nb * pas - 0.01), versY(y1 + 0.07), 22);
      for (let i = 0; i < nb; i++) {
        const gauche = versX(z0 + i * pas),
          droite = versX(z0 + i * pas + pas - 0.08),
          degrade = ctx.createLinearGradient(gauche, versY(y0), droite, versY(y1));
        degrade.addColorStop(0, '#1b272d');
        degrade.addColorStop(0.55, '#33434a');
        degrade.addColorStop(1, '#5a6d75');
        ctx.fillStyle = degrade;
        rectArrondi(ctx, gauche, versY(y0), droite, versY(y1), 12);
        rug.fillStyle = rugVitre;
        rectArrondi(rug, gauche, versY(y0), droite, versY(y1), 12);
        lum.fillStyle = (i * 7 + nb + (y0 > 2 ? 2 : 0)) % 6 === 3 ? '#b98d52' : '#ffdca6';
        rectArrondi(lum, gauche + 4, versY(y0 + 0.04), droite - 4, versY(y1 - 0.04), 10);
      }
    };
    baies(3.6, 3, 1.6, 1.16, 1.84);
    baies(10.05, 4, 1.57, 1.16, 1.84);
    baies(0.55, 1, 1.35, 2.64, 3.32);
    baies(3.6, 4, 1.6, 2.64, 3.32);
    baies(10.05, 4, 1.57, 2.64, 3.32);
    // porte
    ctx.fillStyle = coulFilets;
    rectArrondi(ctx, versX(2.2), versY(0.62), versX(3.3), versY(2.55), 12);
    ctx.fillStyle = coulBande;
    rectArrondi(ctx, versX(2.52), versY(1.2), versX(2.98), versY(2.36), 14);
    rug.fillStyle = rugVitre;
    rectArrondi(rug, versX(2.52), versY(1.2), versX(2.98), versY(2.36), 14);
    lum.fillStyle = '#ffe6bd';
    rectArrondi(lum, versX(2.55), versY(1.24), versX(2.95), versY(2.32), 12);
    ctx.fillStyle = 'rgba(20,25,28,.7)';
    rectArrondi(ctx, versX(2.74), versY(0.62), versX(2.76), versY(2.55), 0);
    rectArrondi(ctx, versX(2.2), versY(0.6), versX(3.3), versY(0.64), 0);
    // afficheur de destination
    const ec = (x, texte, z, y, corps, coul) => {
      x.save();
      x.translate(versX(z), versY(y));
      x.scale(((s > 0 ? 1 : -1) * versX(1)) / 100, ((s > 0 ? -1 : 1) * Math.abs(versY(2) - versY(1))) / 100);
      x.fillStyle = coul;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = `700 ${corps}px Overpass,Arial,sans-serif`;
      x.fillText(texte, 0, 0);
      x.restore();
    };
    ctx.fillStyle = coulBande;
    rectArrondi(ctx, versX(8.6), versY(1.62), versX(9.7), versY(1.94), 8);
    for (const x of [ctx, lum]) {
      ec(x, LGN.gares[0], 9.15, 1.85, 13, '#ffb03a');
      ec(x, LGN.gares.at(-1), 9.15, 1.7, 13, '#ffb03a');
    }
  });
  // toit : longues nervures, presque invisibles
  ctx.fillStyle = 'rgba(60,60,50,.16)';
  for (const part of [0.43, 0.47, 0.53, 0.57])
    ctx.fillRect(versX(0.8), part * hautPeinture, versX(longCaisse - 1.6), 3);
  perceBogies(ctx, versX, side, 0, 1.75);
  perceBogies(ctx, versX, side, longCaisse - 1.75, longCaisse);
}
// peinture d’une motrice
function peinsMotrice({ g: ctx, e: lum, X: versX, side, q: rug }) {
  peinsFond(ctx, versX, side, longMotrice - 0.35, 1);
  side(ctx, (versY, s) => {
    // flancs lisses : seulement les joints
    ctx.fillStyle = 'rgba(0,10,7,.5)';
    for (const z of [6.8, 17.2]) rectArrondi(ctx, versX(z), versY(0.76), versX(z + 0.025), versY(3.7), 0);
    rectArrondi(ctx, versX(6.8), versY(3.42), versX(17.2), versY(3.44), 0);
    // persiennes du toit
    for (const z of [6.95, 8.5, 10.05, 11.6, 14.7])
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = 'rgba(50,54,48,.62)';
        rectArrondi(ctx, versX(z), versY(3.78 + i * 0.045), versX(z + 1.4), versY(3.8 + i * 0.045), 0);
      }
    // feuille d'érable, dressée des deux côtés
    ctx.save();
    ctx.translate(versX(10.6), versY(2.15));
    ctx.scale(versX(1), Math.abs(versY(2.2) - versY(1.2)) * (s > 0 ? -1 : 1));
    ctx.fillStyle = coulFeuille;
    leafPath(ctx, 0, 0, 1.12);
    ctx.restore();
  });
  projetteNez([ctx, lum, rug], longMotrice - 0.35);
  // fosse du pantographe
  ctx.fillStyle = '#23292b';
  ctx.fillRect(versX(13.15), 0.43 * hautPeinture, versX(1.4), 0.14 * hautPeinture);
  perceBogies(ctx, versX, side, 12.85, 16.65);
}
// peinture d’un module technique
function peinsModule(ctx, versX, side) {
  peinsFond(ctx, versX, side, longModule);
  side(ctx, versY => {
    ctx.fillStyle = 'rgba(0,10,7,.45)';
    for (const [xa, ya, xb, yb] of [
      [0.35, 1.05, 0.36, 3.3],
      [2.3, 1.05, 2.31, 3.3],
      [0.35, 3.28, 2.31, 3.3],
      [0.35, 2.3, 2.31, 2.32],
      [0.35, 1.05, 2.31, 1.07],
    ])
      rectArrondi(ctx, versX(xa), versY(ya), versX(xb), versY(yb), 0);
  });
  perceBogies(ctx, versX, side, 1.25, 4.6);
}
// motrice : nez, dessous caréné, bogies et pantographe
function monteMotrice({ hd, und, pn, loft, bogie, len, c: caisse_, A: ajoute, hf }) {
  const zs = Array.from({ length: 13 }, (_, i) => zDeU((rayonBout * i) / 12));
  for (let z = 0.75; z < 7.1; z += 0.25) zs.push(z);
  zs.push(11, len);
  caisse_.userData.body = ajoute(
    loft(zs, z => (x, y) => pointNez(z, x, y), len, uDeZ),
    hd,
  );
  // dessous caréné : il ferme la caisse sous le nez et le premier bogie
  {
    const pts = [],
      x = [],
      zNez = zs.filter(z => z <= 6.4);
    zNez.forEach((z, i) => {
      for (const xBas of [-1.18, -0.6, 0, 0.6, 1.18]) {
        const [px, py] = pointNez(z, xBas, 0.28);
        pts.push(px, py - 0.07 * (1 - Math.abs(xBas) / 1.18) * Math.min(1, z * 3), z - hf);
      }
      if (i)
        for (let j = 0; j < 4; j++) {
          const base = (i - 1) * 5 + j;
          x.push(base, base + 1, base + 5, base + 1, base + 6, base + 5);
        }
    });
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setIndex(x);
    geo.computeVertexNormals();
    ajoute(geo, new T3.MeshStandardMaterial({ color: new T3.Color(coulJupe), roughness: 0.6, side: T3.DoubleSide }));
  }
  ajoute(merge([...bogie(-hf + 4.3), ...bogie(hf - 2.9), box(2.2, 0.35, 5.2, 0, 0.42, 0.9)]), und);
  ajoute(merge([box(0.9, 0.05, 0.9, 0, 4.33, hf - 3.8)]), pn);
  // pantographe
  const tiges = [],
    bar = (y0, z0, y1, z1, x, epais) => {
      const dist = Math.hypot(y1 - y0, z1 - z0);
      tiges.push(
        new T3.BoxGeometry(epais, epais, dist)
          .rotateX(-Math.atan2(y1 - y0, z1 - z0))
          .translate(x, (y0 + y1) / 2, (z0 + z1) / 2),
      );
    };
  const z0 = hf - 4.1;
  bar(4.45, z0, 4.85, z0 + 1.3, 0, 0.1);
  bar(4.85, z0 + 1.3, 5.36, z0 + 0.1, -0.16, 0.06);
  bar(4.85, z0 + 1.3, 5.36, z0 + 0.1, 0.16, 0.06);
  tiges.push(
    box(1.65, 0.05, 0.09, 0, 5.38, z0 - 0.05),
    box(1.65, 0.05, 0.09, 0, 5.38, z0 + 0.25),
    // cornes de l'archet, recourbées vers le bas
    ...[-1, 1].flatMap(cote => [
      box(0.24, 0.045, 0.34, cote * 0.93, 5.35, z0 + 0.1).translate(0, 0, 0),
      box(0.05, 0.2, 0.05, cote * 1.04, 5.25, z0 + 0.1),
    ]),
    box(1.0, 0.08, 1.0, 0, 4.43, z0),
  );
  const pq = ajoute(merge(tiges), pn);
  pq.userData.pan = 1;
}
function mkTrain() {
  const [coach, mot, tech] = (PEINT ||= [
    peins(longCaisse, (ctx, lum, versX, side, rug) => {
      return peinsVoiture({ g: ctx, e: lum, X: versX, side, q: rug });
    }),
    peins(longMotrice - 0.35, (ctx, lum, versX, side, rug) => {
      return peinsMotrice({ g: ctx, e: lum, X: versX, side, q: rug });
    }),
    peins(
      longModule + 0.04,
      (ctx, lum, versX, side) => {
        return peinsModule(ctx, versX, side);
      },
      768,
    ),
  ]);
  const pm = (cartes, em) =>
    new T3.MeshPhysicalMaterial({
      map: cartes[0],
      emissiveMap: cartes[1],
      roughnessMap: cartes[2],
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
    gang = lam(0x2f3436),
    pn = lam(0x8d9599);
  const loft = (zs, gabarit, len, avance = z => z) => {
    const pts = [],
      uv = [],
      ix = [];
    zs.forEach((z, i) => {
      const forme = gabarit(z);
      section.forEach(([x, y], j) => {
        if (typeof forme === 'function') pts.push(...forme(x, y), z - len / 2);
        else pts.push(x * forme[0], forme[2] + ((y - 0.28) / 4.04) * (forme[1] - forme[2]), z - len / 2);
        uv.push(avance(z) / len, vSection[j]);
        if (i < zs.length - 1 && j < nSection - 1) {
          const base = i * nSection + j;
          ix.push(base, base + 1, base + nSection, base + 1, base + nSection + 1, base + nSection);
        }
      });
    });
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    return geo;
  };
  const wheel = (x, z) => new T3.CylinderGeometry(0.46, 0.46, 0.13, 20).rotateZ(Math.PI / 2).translate(x, 0.46, z),
    bogie = z => [
      ...[-1.5, 1.5].flatMap(dz => [wheel(-0.75, z + dz), wheel(0.75, z + dz)]),
      box(2.1, 0.22, 3.5, 0, 0.62, z),
      // longerons, boîtes d'essieu, ressorts et amortisseurs, visibles par les échancrures
      ...[-1.12, 1.12].flatMap(x => [
        box(0.12, 0.2, 3.3, x, 0.66, z),
        ...[-1.5, 1.5].flatMap(dz => [
          box(0.18, 0.26, 0.34, x, 0.46, z + dz),
          new T3.CylinderGeometry(0.09, 0.09, 0.3, 10).translate(x, 0.74, z + dz * 0.72),
        ]),
        new T3.CylinderGeometry(0.2, 0.2, 0.42, 14).translate(x * 0.93, 0.9, z),
      ]),
    ];
  // fond sombre au bout de chaque caisse, pour qu'on ne voie pas à travers le jour entre caisse et soufflet
  const fond = z => {
    const forme = new T3.Shape(section.map(([x, y]) => new T3.Vector2(x * 0.96, mix(0.28, y, 0.96))));
    return new T3.ShapeGeometry(forme).translate(0, 0, z);
  };
  const noir = new T3.MeshBasicMaterial({ color: 0x0b0e10, side: T3.DoubleSide });
  const creeCaisse = (len, kind) => {
    const groupe = new T3.Group(),
      ajoute = (geo, matiere) => {
        const maille = new T3.Mesh(geo, matiere);
        groupe.add(maille);
        maille.castShadow = true;
        return maille;
      },
      hf = len / 2;
    if (kind === 'm') {
      monteMotrice({ hd, und, pn, loft, bogie, len, c: groupe, A: ajoute, hf });
    } else {
      // k : 0 voiture courante, -1 module technique devant, 1 derrière
      const caisse = (long, z0, mat, finAv, finAr) => {
        const maille = ajoute(
          loft(
            [0, 0.1, 0.18, long / 2, long - 0.18, long - 0.1, long],
            z => {
              const retrait = (z === 0 && finAv) || (z === long && finAr) ? 0.965 : 1;
              return [retrait, mix(0.28, 4.32, retrait), 0.28];
            },
            long,
          ),
          mat,
        );
        maille.position.z = z0;
        return maille;
      };
      if (kind === 'v') {
        caisse(len, 0, gl, 1, 1);
        ajoute(box(2.2, 0.36, len - 5, 0, 0.42, 0), und);
      } else {
        const cote = kind,
          long = len - longModule;
        caisse(long, (-cote * longModule) / 2, gl, cote > 0, cote < 0);
        const module = caisse(longModule, (cote * long) / 2, gt, 1, 0);
        if (cote > 0) module.rotation.y = Math.PI;
        ajoute(box(2.2, 0.36, long - 5, 0, 0.42, (-cote * longModule) / 2), und);
        ajoute(fond((cote * long) / 2 - (cote * longModule) / 2), noir);
      }
    }
    return groupe;
  };
  const groupe = new T3.Group(),
    cars = [],
    lens = [
      longMotrice,
      longVoiture + longModule,
      ...Array(7).fill(longVoiture),
      longVoiture + longModule,
      longMotrice,
    ];
  let cumul = 0;
  lens.forEach((long, i) => {
    const bout = i === 0 || i === 10,
      voiture = creeCaisse(bout ? long - 0.35 : long - 0.55, bout ? 'm' : i === 1 ? -1 : i === 9 ? 1 : 'v');
    voiture.userData.off = cumul + long / 2;
    voiture.userData.rev = i === 10;
    if (i === 10) voiture.userData.body.material = tl;
    if (bout)
      voiture.traverse(objet => {
        if (objet.userData.pan) objet.visible = i === 10;
      });
    cumul += long;
    cars.push(voiture);
    groupe.add(voiture);
  });
  // intercirculations et bogies articulés entre voitures. Soufflet : même section que la caisse, un peu en retrait,
  // en accordéon, assez long pour rester engagé dans les deux voitures en courbe
  const SF = 0.94,
    soufflet = loft(
      Array.from({ length: 15 }, (_, i) => i * 0.07),
      (z, retrait = Math.round(z / 0.07) % 2 ? SF - 0.045 : SF) => [retrait, mix(0.5, 4.32, retrait), 0.5],
      0.98,
    );
  gang.side = T3.DoubleSide;
  cars.forEach((voiture, i) => {
    const bout = i === 0 || i === 10,
      demi = (lens[i] - (bout ? 0.35 : 0.55)) / 2 - 0.06;
    voiture.add(new T3.Mesh(bout ? fond(demi) : merge([fond(demi), fond(-demi)]), noir));
  });
  let cumul2 = longMotrice;
  for (let i = 1; i < 11; i++) {
    const groupe2 = new T3.Group(),
      maille = new T3.Mesh(soufflet, gang);
    groupe2.add(maille);
    const maille2 = new T3.Mesh(merge(bogie(0)), und);
    maille2.castShadow = true;
    // aux bouts, le bogie porte la voiture sous le joint du module, pas sous l'attelage de la motrice
    maille2.position.z = i === 1 ? longModule + 0.2 : i === 10 ? -longModule - 0.2 : 0;
    groupe2.add(maille2);
    groupe2.userData.off = cumul2;
    groupe2.userData.rev = false;
    cumul2 += lens[i];
    cars.push(groupe2);
    groupe.add(groupe2);
  }
  // abscisse des joints depuis l'avant : bout du nez, articulations, bout arrière
  const joints = [0];
  for (const long of lens) joints.push(joints[joints.length - 1] + long);
  groupe.userData = { cars, joints, len: cumul, gl, mats: [gl, gt, hd, tl] };
  return groupe;
}
const train = mkTrain(),
  onc = mkTrain();
sc.add(train, onc);
let oncS = -1e9;
// train arrêté à Laval : passe par la voie à quai
// repère du train : mêmes fonctions, en distance parcourue, tournées dans le sens de marche
const flip = pt => {
    pt.hx = -pt.hx;
    pt.hy = -pt.hy;
    pt.g = -pt.g;
    return pt;
  },
  vAt = (dist, dec = 0, dh = 0) => (DIR > 0 ? at(dist, dec, dh) : flip(at(longLigne - dist, -dec, dh))),
  vAtT = (dist, dec = 2.25, dh = 0) => (DIR > 0 ? atT(dist, dec, dh) : flip(atT(longLigne - dist, -dec, dh))),
  vVia = dist => isVia(PS(dist)),
  vG = (x, y, dist) => gA(x, y, PS(dist));
function atT(s, dec = 2.25, dh = 0) {
  if (s >= V0) return (Math.abs(dec) === 2.25 ? dec < 0 : DIR < 0) ? retour(s, dec, dh) : at(s, dec, dh);
  if (!op.stop || pli(s) < LS - 170 || pli(s) > LE + 195) return at(s, dec, dh);
  const pt = at(s, dec + DIR * 4.5 * sdg(s), dh),
    devie = DIR * (sdg(s + 1) - sdg(s - 1)) * 2.25,
    x = pt.hx + pt.hy * devie,
    y = pt.hy - pt.hx * devie,
    dist = Math.hypot(x, y);
  pt.hx = x / dist;
  pt.hy = y / dist;
  return pt;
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
    let part = 0;
    for (let k = -3; k <= 3; k++) part += prof(clamp(s + k * 50, TM, LAV - 20));
    return 13 + (part / 7) * 0.95;
  }; // demi-largeur de la coupe : plus le tunnel est profond, plus elle est large
{
  const a0 = TM,
    a1 = LAV - 20,
    nb = Math.round((a1 - a0) / 20),
    pt = at(a0),
    vs =
      'attribute vec3 q;varying vec3 Q,N,P;void main(){Q=q;N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}',
    geo = (pts, nr, idx, x) => {
      const geo = new T3.BufferGeometry();
      geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
      geo.setAttribute('normal', new T3.Float32BufferAttribute(nr, 3));
      geo.setAttribute('q', new T3.Float32BufferAttribute(idx, 3));
      geo.setIndex(x);
      return geo;
    },
    msh = (geo, matiere, tr) => {
      const maille = new T3.Mesh(
        geo,
        new T3.ShaderMaterial({
          transparent: tr,
          depthWrite: !tr,
          side: T3.DoubleSide,
          vertexShader: vs,
          fragmentShader:
            'varying vec3 Q,N,P;float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}void main(){' +
            matiere +
            '}',
        }),
      );
      maille.frustumCulled = false;
      ovT.add(maille);
      return maille;
    };
  // terre : q = (abscisse, profondeur sous le sol, 0 paroi ou 1 fond)
  {
    const pts = [],
      nr = [],
      idx = [],
      x = [],
      sommet = (pt2, of, z, s, dec, prof_, tu, tv_) => {
        pts.push(pt2.x + pt2.hy * of - pt.x, z - pt.z, -(pt2.y - pt2.hx * of - pt.y));
        nr.push(pt2.hy * tu, tv_, pt2.hx * tu);
        idx.push(s, dec, prof_);
      };
    for (let i = 0; i <= nb; i++) {
      const s = a0 + ((a1 - a0) * i) / nb,
        pt = at(s),
        demi = ovW(s),
        fond = pt.z - 4.5,
        solG = Math.max(gnd(s, -demi), fond),
        solD = Math.max(gnd(s, demi), fond);
      sommet(pt, -demi, solG, s, 0, 0, 1, 0);
      sommet(pt, -demi, fond, s, solG - fond, 0, 1, 0);
      sommet(pt, demi, solD, s, 0, 0, -1, 0);
      sommet(pt, demi, fond, s, solD - fond, 0, -1, 0);
      sommet(pt, -demi, fond, s, (solG + solD) / 2 - fond, 1, 0, 1);
      sommet(pt, demi, fond, s, (solG + solD) / 2 - fond, 1, 0, 1);
      // sous la Place Bonaventure, la voie est encore plus haute que la rue : pas de terre à montrer
      if (i && gnd(s, 0) > pt.z - 3) {
        const base = i * 6;
        for (const dk of [0, 2, 4])
          x.push(base + dk, base + dk + 1, base + dk - 6, base + dk + 1, base + dk - 5, base + dk - 6);
      }
    }
    msh(
      geo(pts, nr, idx, x),
      `float d=Q.y+(n2(vec2(Q.x*.03,1.))-.5)*3.*step(1.,Q.y),w=n2(vec2(Q.x*.22,Q.y*.35))*.45+n2(vec2(Q.x*.7,Q.y*.9))*.35+n2(vec2(Q.x*2.,Q.y*2.))*.2;
   vec3 c=mix(vec3(.30,.21,.14),vec3(.50,.39,.27),smoothstep(1.,2.5,d));c=mix(c,vec3(.43,.43,.42),smoothstep(9.,12.,d));c*=.80+.34*w;c*=1.-.09*smoothstep(.4,.6,abs(fract(d*.09)-.5)*2.);
   float g=fwidth(Q.y)*1.1+.06,e=abs(fract(Q.y/10.+.5)-.5)*10.;if(Q.z<.5&&Q.y>5.)c=mix(c,vec3(1.),.30*(1.-smoothstep(g,g*2.,e)));
   c*=mix(1.,.55,clamp(Q.y/45.,0.,1.));if(Q.z>.5)c*=.62;gl_FragColor=vec4(c,1.);`,
      false,
    ).renderOrder = 0;
  }
  {
    const nbSeg = 18,
      pts = [],
      nr = [],
      idx = [],
      x = [];
    for (let i = 0; i <= nb; i++) {
      const s = a0 + ((a1 - a0) * i) / nb,
        pt2 = at(s, 0, 2.6);
      for (let j = 0; j <= nbSeg; j++) {
        const angle = (j / nbSeg) * 2 * Math.PI,
          cosA = Math.cos(angle),
          sinA = Math.sin(angle);
        pts.push(pt2.x + pt2.hy * cosA * 7 - pt.x, pt2.z + sinA * 6 - pt.z, -(pt2.y - pt2.hx * cosA * 7 - pt.y));
        nr.push(pt2.hy * cosA, sinA, pt2.hx * cosA);
        idx.push(s, 0, 0);
        if (i && j) {
          const base = i * (nbSeg + 1) + j;
          x.push(base, base - 1, base - nbSeg - 1, base - 1, base - nbSeg - 2, base - nbSeg - 1);
        }
      }
    }
    msh(
      geo(pts, nr, idx, x),
      'float d=length(P),r=1.-abs(dot(normalize(N),P/d)),w=fwidth(Q.x)*1.2+.4,l=(1.-smoothstep(w,w*2.,abs(fract(Q.x/50.)-.5)*50.))*(1.-smoothstep(500.,1200.,d));gl_FragColor=vec4(.80,.95,1.,clamp(.10+.75*pow(r,2.5)+.4*l,0.,.85));',
      true,
    ).renderOrder = 2;
  }
  const mm = new Map(),
    mv = matiere => {
      if (!mm.has(matiere))
        mm.set(
          matiere,
          new T3.ShaderMaterial({
            side: matiere.side,
            uniforms: {
              t: { value: matiere.map || null },
              c: { value: (matiere.color ? matiere.color.clone() : teinte('#fff')).multiplyScalar(2.2) },
            },
            vertexShader:
              'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:
              'uniform sampler2D t;uniform vec3 c;varying vec2 u;void main(){vec3 a=c' +
              (matiere.map ? '*texture2D(t,u).rgb' : '') +
              ';gl_FragColor=vec4(pow(min(a,1.),vec3(.4545)),1.);}',
          }),
        );
      return mm.get(matiere);
    };
  for (const voiture of train.userData.cars) {
    voiture.updateMatrixWorld(true);
    const groupe = new T3.Group(),
      iv = voiture.matrixWorld.clone().invert();
    voiture.traverse(objet => {
      if (!objet.isMesh || objet.isInstancedMesh || !objet.visible) return;
      const maille = new T3.Mesh(
        objet.geometry,
        Array.isArray(objet.material) ? objet.material.map(mv) : mv(objet.material),
      );
      maille.matrixAutoUpdate = false;
      maille.matrix.multiplyMatrices(iv, objet.matrixWorld);
      groupe.add(maille);
    });
    groupe.userData.c = voiture;
    ovR.push(groupe);
    ovS.add(groupe);
  }
  ovT.userData.o = pt;
}
function percee(s, oeil) {
  const sAbs = PS(s),
    on = ovA > 0.01 && sAbs > 100 && sAbs < LAV + 900;
  ovS.visible = on;
  if (!on) return;
  const origine = ovT.userData.o,
    uA = ovM.uniforms.A.value;
  ovM.uniforms.k.value = ovA;
  const rame = at(clamp(sAbs, 0, longLigne - 1)),
    ech = Math.max(1, Math.hypot(rame.x - oeil.x, rame.y - oeil.y, rame.z - oeil.z) / 700);
  ovM.uniforms.ech.value = ech;
  ovT.position.set(origine.x - oeil.x, origine.z - oeil.z, -(origine.y - oeil.y));
  for (let i = 0; i < NA; i++) {
    const z = clamp(sAbs + (i - (NA >> 1)) * 90 * ech, TM, LAV - 20),
      pt = at(z);
    uA[i].set(pt.x - oeil.x, gnd(z, 0) - oeil.z, -(pt.y - oeil.y), ovW(z));
  }
  for (const copie of ovR) {
    const voiture = copie.userData.c;
    copie.visible = voiture.visible && inTun(PS(s - voiture.userData.off));
    copie.position.copy(voiture.position);
    copie.quaternion.copy(voiture.quaternion);
  }
}
// rame articulée : chaque voiture va d'un joint au suivant, donc deux voisines se rejoignent toujours sur l'axe de la voie ;
// le soufflet et son bogie sont au joint, à mi-angle entre les deux voitures
function placeTrain(tr, s, dec, dir, oeil) {
  const { cars, joints } = tr.userData,
    J_ = joints.map(dist => (tr === train ? atT(s - dir * dist, dec) : atV(s - dir * dist, dec))),
    nv = joints.length - 1,
    r_ = joints.map(dist => devers(clamp(s - dir * dist, 0, longLigne))),
    // direction de la voiture i, dans le sens des abscisses croissantes
    D_ = joints.slice(1).map((_, i) => {
      const j1 = J_[i],
        j2 = J_[i + 1],
        dist = Math.hypot(j1.x - j2.x, j1.y - j2.y) || 1;
      return [(dir * (j1.x - j2.x)) / dist, (dir * (j1.y - j2.y)) / dist, (dir * (j1.z - j2.z)) / dist];
    });
  cars.forEach((voiture, rang) => {
    const estVoiture = rang < nv,
      iJoint = estVoiture ? rang : rang - nv + 1, // voiture i, ou soufflet du joint i
      sVoit = s - dir * voiture.userData.off,
      j1 = J_[iJoint],
      j2 = estVoiture ? J_[iJoint + 1] : j1,
      dirV = estVoiture ? D_[iJoint] : D_[iJoint].map((x, j) => x + D_[iJoint - 1][j]),
      dist = Math.hypot(dirV[0], dirV[1]) || 1,
      roulis = estVoiture ? (r_[iJoint] + r_[iJoint + 1]) / 2 : r_[iJoint];
    voiture.visible = sVoit > -1 && sVoit < longLigne;
    voiture.position.set(
      (j1.x + j2.x) / 2 - oeil.x,
      (j1.z + j2.z) / 2 + Math.abs(roulis) * 0.75 - oeil.z,
      -((j1.y + j2.y) / 2 - oeil.y),
    );
    voiture.rotation.order = 'YXZ';
    const rv = dir < 0 !== voiture.userData.rev;
    voiture.rotation.y = -Math.atan2(dirV[0], dirV[1]) + (rv ? Math.PI : 0);
    voiture.rotation.x = Math.atan(dirV[2] / dist) * (rv ? -1 : 1);
    voiture.rotation.z = Math.atan(roulis) * (rv ? -1 : 1); // dévers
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
    const geo = new T3.BufferGeometry();
    geo.setAttribute(
      'position',
      new T3.Float32BufferAttribute(
        [
          0, 0, -0.55, 0.95, 0.0, 0.1, 0, 0, 0.28, 0, 0, -0.55, 0, 0, 0.28, -0.95, 0.0, 0.1, -0.09, 0, -0.95, 0.09, 0,
          -0.95, 0, 0, 0.7,
        ],
        3,
      ),
    );
    geo.computeVertexNormals();
    return geo;
  })(),
  bds = new T3.InstancedMesh(bdG, new T3.MeshBasicMaterial({ color: 0x2b2723, side: T3.DoubleSide }), 17);
bds.frustumCulled = false;
sc.add(bds);
const spot = new T3.SpotLight(0xfff0d8, 0, 420, 0.2, 0.7, 1.15);
sc.add(spot, spot.target);

// ---------- état ----------
const op = { stop: REG.depart.omnibus, vmax: REG.depart.vitesseMax, rel: 1 };
let marche = sim(op),
  temps = tAt(marche, LGN.depart),
  T0 = 0,
  play = !matchMedia('(prefers-reduced-motion:reduce)').matches,
  rate = 1,
  mode = 'chase',
  yaw = 0,
  dansAxe = false, // drone derrière la rame, dans l'axe de la voie (écran vertical)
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
$('crt').innerHTML = RAT.map(vit => `<option value="${vit}">${vit}×</option>`).join('');
$('ccm').innerHTML = CAMS.map(nom => `<option value="${nom[0]}">${dico(nom[1])}</option>`).join('');
$('sea').value = season;
$('hr').value = hour;
$('crt').onchange = evt => {
  rate = +evt.target.value;
  mark();
};
$('ccm').onchange = evt => (evt.target.value === 'cine' ? goCine(true) : setCam(evt.target.value));
const menu = ouvre => {
  $('bmen').parentNode.classList.toggle('open', ouvre);
  $('bmen').setAttribute('aria-expanded', ouvre);
};
$('bmen').onclick = () => menu($('bmen').getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', evt => {
  if (evt.target !== $('bmen')) menu(false);
});
const ferme = () => {
  $('pset').hidden = $('pres').hidden = true;
  for (const id of ['bset', 'bres']) $(id).setAttribute('aria-pressed', false);
};
for (const bouton of document.querySelectorAll('.fer')) bouton.onclick = ferme;
const mark = () => {
  $('play').innerHTML =
    `<svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${play ? 'M4 2h4.5v16H4zM11.5 2H16v16h-4.5z' : 'M5 2l13 8-13 8z'}"/></svg>`;
  $('play').setAttribute('aria-label', play ? trad`Pause` : trad`Rouler`);
  $('crt').value = rate;
  $('ccm').value = mode;
};
// à bord : la caméra est dans la rame (cabine ou siège de passager, copie privée seulement)
const aBord = () => mode === 'cab' || mode === 'pass';
function setCam(vue) {
  mode = vue;
  yaw = pit = 0;
  dansAxe = false;
  zoom = 1;
  mark();
}
$('play').onclick = () => {
  if (temps >= marche.T - 0.1) temps = T0;
  play = !play;
  mark();
};
addEventListener('keydown', evt => {
  if (/INPUT|SELECT|BUTTON|SUMMARY/.test(evt.target.tagName) || vI >= 0) return;
  if (evt.key === ' ') {
    evt.preventDefault();
    $('play').click();
  }
  const chiffre = +evt.key;
  if (chiffre === 1 || chiffre === 2) setCam(CAMS[chiffre - 1][0]);
  if (evt.key === 'ArrowRight' || evt.key === 'ArrowLeft') {
    evt.preventDefault();
    seek(cur.s + DIR * (evt.key === 'ArrowRight' ? 1000 : -1000));
  }
});
const pan = (bouton, panneau, ob, op2) =>
  ($(bouton).onclick = () => {
    const ouvre = !$(panneau).hidden;
    $(panneau).hidden = ouvre;
    $(bouton).setAttribute('aria-pressed', !ouvre);
    $(op2).hidden = true;
    $(ob).setAttribute('aria-pressed', false);
  });
pan('bset', 'pset', 'bres', 'pres');
pan('bres', 'pres', 'bset', 'pset');
function re() {
  const avant = avi(cur.p);
  marche = sim(op);
  temps = tAt(marche, avant);
  T0 = Math.min(tDep(), temps);
  results();
  strip();
}
$('svc').onchange = evt => {
  op.stop = +evt.target.value;
  re();
};
$('sea').onchange = evt => {
  season = +evt.target.value;
  for (const [cle, groupe] of chunks) {
    kill(groupe);
    chunks.delete(cle);
  }
  light();
};
$('hr').oninput = evt => {
  hour = +evt.target.value;
  light();
};
function results() {
  const essai = sim(op);
  $('rT').innerHTML = fr(essai.T / 60, 0) + ` <small>${trad`minutes`}</small>`;
  $('rC').textContent = op.stop
    ? trad`De Montréal à Ottawa, avec 5 min d’arrêt à Laval, à ${op.vmax} km/h au plus.`
    : trad`De Montréal à Ottawa, sans arrêt, à ${op.vmax} km/h au plus.`;
  let via = 0,
    sol = 0;
  for (let i = 0; i < nbPts; i++) if (!inTun(i * DS)) trace.via[i] === '1' ? via++ : sol++;
  const x = reseau.x.filter(x => x[2] === 'under' || x[2] === 'over').length;
  $('rtab').innerHTML = [
    [trad`Ligne en tunnel`, fr((LAV - 1022) / 1000, 1) + ' km'],
    [trad`Ligne sur viaducs et ponts`, fr((via * DS) / 1000, 1) + ' km'],
    [trad`Ligne au sol`, fr((sol * DS) / 1000, 1) + ' km'],
    [trad`Croisements de routes avec un pont`, trad`${x} sur ${reseau.x.length}`],
  ]
    .map(rangee => `<tr><td>${rangee[0]}</td><td>${rangee[1]}</td></tr>`)
    .join('');
}

// ---------- lumière ----------
let evT = 2,
  nightF = 0,
  sunI = 2,
  met = 0,
  LD = vec(0, 1, 0);
const Kd = 4.3;
function light() {
  const decl = [0.38, -0.12, -0.4][season],
    lat = 0.794,
    ha = ((hour - 12.6) / 12) * Math.PI,
    se = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha),
    haut = Math.asin(se),
    az = Math.atan2(
      -Math.cos(decl) * Math.sin(ha),
      Math.sin(decl) * Math.cos(lat) - Math.cos(decl) * Math.sin(lat) * Math.cos(ha),
    ),
    degres = haut * 57.3;
  unif.sd.value.set(Math.sin(az) * Math.cos(haut), Math.sin(haut), -Math.cos(az) * Math.cos(haut)).normalize();
  const sd = unif.sd.value,
    S3 = [sd.x, sd.y, sd.z];
  nightF = clamp((3.5 - degres) / 9, 0, 1);
  unif.night.value = nightF;
  const [optR, optM] = atmT(RE + 80, Math.max(sd.y, -0.012)),
    transm = KX.map(coef => Math.exp(-(coef * optR + KM * 1.1 * optM))),
    dim = [1, 0.72, 0.8, 0.16][met],
    vis = clamp((degres + 1) / 2.5, 0, 1);
  let av = [0, 0, 0],
    poids = 0;
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++) {
      const elev = 0.12 + i * 0.42,
        azim = j * 1.047 + 0.3,
        poids_ = Math.sin(elev) * Math.cos(elev),
        lum = atm([Math.cos(azim) * Math.cos(elev), Math.sin(elev), Math.sin(azim) * Math.cos(elev)], S3);
      for (let k = 0; k < 3; k++) av[k] += lum[k] * Kd * poids_;
      poids += poids_;
    }
  av = av.map(val => val / poids);
  const eclat = transm.map(val => val * Kd * vis),
    cv = [0.1, 0.3, 0.2, 0.75][met];
  av = av.map(
    (val, canal) =>
      mix(
        val,
        (eclat[0] * 0.3 + eclat[1] * 0.5 + eclat[2] * 0.2) * Math.max(sd.y, 0.05) * 0.24 +
          ((av[0] + av[1] + av[2]) / 3) * 0.8,
        cv,
      ) +
      [0.014, 0.018, 0.034][canal] * nightF,
  );
  const mE = Math.max(...eclat, 1e-4);
  if (degres > -1.2) {
    LD.copy(sd);
    sun.color.setRGB(eclat[0] / mE, eclat[1] / mE, eclat[2] / mE);
    sunI = mE * dim;
  } else {
    LD.set(0.42, 0.62, -0.55).normalize();
    sun.color.set('#9db8e8');
    sunI = 0.16 * nightF;
  }
  const mA = Math.max(...av, 1e-4),
    al = season === 2 ? 0.75 : 0.2,
    intens = Math.PI * mA * 1.65;
  amb.color.setRGB(av[0] / mA, av[1] / mA, av[2] / mA);
  amb.intensity = intens;
  amb.userData.i = intens;
  const gE = canal =>
    ((al * (eclat[canal] * dim * Math.max(sd.y, 0) + Math.PI * av[canal])) / intens) * [1, 0.96, 0.86][canal];
  amb.groundColor.setRGB(gE(0), gE(1), gE(2));
  SU.sI.value = Kd;
  SU.sun.value.setRGB(eclat[0] * dim, eclat[1] * dim, eclat[2] * dim);
  SU.amb.value.setRGB(...av);
  SU.cl.value.set([0.535, 0.43, 0.56, 0.25][met], SU.cl.value.y, [1, 0.95, 1, 0.8][met]);
  unif.sc.value.setRGB((eclat[0] * dim) / Math.PI, (eclat[1] * dim) / Math.PI, (eclat[2] * dim) / Math.PI);
  unif.ac.value.setRGB(...av);
  unif.sky.value.setRGB(...av);
  unif.win.value = season === 2 ? 1 : 0;
  X_.fog.value.set([1, 1.5, 1.7, 5.5][met], [0, 0, 0.0065, 0.0006][met], 0);
  sE.userData.gd.material.color.setRGB(
    (gE(0) * intens) / Math.PI,
    (gE(1) * intens) / Math.PI,
    (gE(2) * intens) / Math.PI,
  );
  matieres.tree.map = season === 2 ? TS.bare : TS.dec;
  for (const rame of [train, onc]) rame.userData.gl.emissiveIntensity = 0.02 + nightF * 0.43;
  $('hro').textContent = Math.floor(hour) + (EN ? ':' : ' h ') + String(Math.round((hour % 1) * 60)).padStart(2, '0');
  evT = clamp(
    0.4 / Math.pow((0.22 * (eclat[1] * dim * Math.max(sd.y, 0) + Math.PI * av[1])) / Math.PI + 0.012, 0.86),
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
  const larg = stc.clientWidth,
    haut = stc.clientHeight,
    dpr = Math.min(devicePixelRatio || 1, 2);
  if (!larg) return;
  stc.width = larg * dpr;
  stc.height = haut * dpr;
  sbg = document.createElement('canvas');
  sbg.width = larg * dpr;
  sbg.height = haut * dpr;
  const ctx = sbg.getContext('2d');
  ctx.scale(dpr, dpr);
  {
    const y = 12,
      versX = s => 10 + (s / longLigne) * (larg - 20);
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff4d';
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(larg - 10, y);
    ctx.stroke();
    ctx.font = '13px Overpass,sans-serif';
    for (const [s, sGare, align] of [
      [0, LGN.gares[0], 'left'],
      ...GI.map(g => [(LS + LE) / 2 + g.dg, g.nom, 'left']),
      [longLigne, LGN.gares.at(-1), 'right'],
    ]) {
      ctx.fillStyle = '#f6f4ee';
      ctx.beginPath();
      ctx.arc(versX(s), y, 4.5, 0, 7);
      ctx.fill();
      if (s && s < longLigne && larg < 760) continue;
      ctx.fillStyle = '#b9c2c4';
      ctx.textAlign = align;
      ctx.fillText(sGare, align === 'right' ? larg : versX(s), haut - 3);
    }
    return;
  }
}
function drawStrip() {
  if (!sbg) return;
  const ctx = stc.getContext('2d'),
    dpr = stc.width / stc.clientWidth;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, stc.width, stc.height);
  ctx.drawImage(sbg, 0, 0);
  ctx.scale(dpr, dpr);
  {
    const larg = stc.clientWidth,
      versX = s => 10 + (s / longLigne) * (larg - 20);
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(versX(DIR > 0 ? 0 : longLigne), 12);
    ctx.lineTo(versX(cur.s), 12);
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.strokeStyle = '#12262c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(versX(cur.s), 12, 8, 0, 7);
    ctx.fill();
    ctx.stroke();
    return;
  }
}
let gare = 0;
const tDep = () => (gare === 1 && op.stop ? marche.tl + marche.dw - 4 : 0); // heure du départ choisi
const seek = s => {
  temps = tAt(marche, avi(PS(clamp(s, 1, longLigne - 1))));
  if (temps < T0) T0 = 0;
  oncS = -1e9;
};
{
  const st = $('strip'),
    vise = evt => {
      const cadre = st.getBoundingClientRect();
      const bord = 10;
      seek(clamp((evt.clientX - cadre.left - bord) / (cadre.width - 2 * bord), 0, 1) * longLigne);
    };
  st.onpointerdown = evt => {
    st.setPointerCapture(evt.pointerId);
    vise(evt);
  };
  st.onpointermove = evt => {
    if (evt.buttons) vise(evt);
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
  cv.onpointerdown = evt => {
    cv.setPointerCapture(evt.pointerId);
    ps.set(evt.pointerId, [evt.clientX, evt.clientY]);
  };
  cv.onpointerup = cv.onpointercancel = evt => {
    ps.delete(evt.pointerId);
    pd = 0;
  };
  cv.onpointermove = evt => {
    const doigt = ps.get(evt.pointerId);
    if (!doigt) return;
    const dx = evt.clientX - doigt[0],
      dy = evt.clientY - doigt[1];
    ps.set(evt.pointerId, [evt.clientX, evt.clientY]);
    if (ps.size === 2) {
      const [d1, d2] = [...ps.values()],
        dist = Math.hypot(d1[0] - d2[0], d1[1] - d2[1]);
      if (pd) zoom = zm((zoom * pd) / dist);
      pd = dist;
    } else {
      yaw += dx * 0.005;
      pit = clamp(pit + dy * 0.004, -0.5, 1.1);
    }
  };
  cv.addEventListener(
    'wheel',
    evt => {
      evt.preventDefault();
      zoom = zm(zoom * Math.exp(evt.deltaY * 0.001));
    },
    { passive: false },
  );
}

// ---------- son ----------
let au = null;
$('snd').onchange = evt => {
  if (evt.target.checked && !au) {
    const audio = new (window.AudioContext || webkitAudioContext)(),
      tampon = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate),
      ech = tampon.getChannelData(0);
    let dernier = 0;
    for (let i = 0; i < ech.length; i++) {
      dernier = (dernier + 0.03 * (Math.random() * 2 - 1)) / 1.03;
      ech[i] = dernier * 4;
    }
    const mkS = (type, acuite) => {
      const s = audio.createBufferSource();
      s.buffer = tampon;
      s.loop = true;
      const filtre = audio.createBiquadFilter();
      filtre.type = type;
      filtre.Q.value = acuite;
      const gain = audio.createGain();
      gain.gain.value = 0;
      s.connect(filtre).connect(gain).connect(audio.destination);
      s.start();
      return { f: filtre, g: gain };
    };
    au = { a: audio, lo: mkS('lowpass', 0.7), hi: mkS('bandpass', 0.8) };
  }
  if (au) evt.target.checked ? au.a.resume() : au.a.suspend();
};
function sound(vitesse, tun) {
  if (!au) return;
  const maintenant = au.a.currentTime,
    part = play ? vitesse / 89 : 0;
  au.lo.f.frequency.setTargetAtTime(90 + part * 260, maintenant, 0.2);
  au.lo.g.gain.setTargetAtTime(part * 0.5 * (tun ? 1.7 : 1), maintenant, 0.2);
  au.hi.f.frequency.setTargetAtTime(400 + part * 1500, maintenant, 0.2);
  au.hi.g.gain.setTargetAtTime(part * part * 0.55 * (tun ? 1.8 : 1), maintenant, 0.2);
}

// ---------- boucle ----------
// la rame part à quai, entière : son avant est à TR0 m du bout de la voie, et cette avance se résorbe sur 3 km (temps de parcours inchangés)
const TR0 = Math.ceil(train.userData.len) + 4,
  TRX = 3000,
  avn = dist => (dist < TRX ? TR0 + dist * (1 - TR0 / TRX) : dist),
  avi = dist => (dist < TRX ? Math.max(0, (dist - TR0) / (1 - TR0 / TRX)) : dist);
const pos = () => {
  const etat = sAt(marche, temps);
  etat.p = avn(etat.s);
  etat.s = PS(etat.p);
  return etat;
};
let tk = 0,
  cur = pos(),
  last = 0,
  ui = 0;
const kill = groupe => {
  sc.remove(groupe);
  if (groupe.userData.ch) groupe.userData.ch();
  groupe.traverse(objet => {
    if (objet.isInstancedMesh) objet.dispose();
    else if (objet.geometry && !objet.isSprite) objet.geometry.dispose();
  });
};
function resize() {
  const larg = innerWidth,
    haut = innerHeight;
  rn.setSize(larg, haut, false);
  mkRT();
  cam.aspect = larg / haut;
  const dk = CAB ? CAB.bas() : mode === 'cine' ? 0 : ($('vis').hidden ? $('dock') : $('vis')).offsetHeight;
  cam.setViewOffset(larg, haut, 0, dk * 0.45, larg, haut);
  cam.updateProjectionMatrix();
}
let lbT = 0;
const tv = new T3.Vector3();
function labels(oeil, lk, dt) {
  for (const etiq of plG.children) {
    const lieu = etiq.userData.p,
      dx = lieu.x - oeil.x,
      dy = lieu.h - oeil.z,
      dz = -(lieu.y - oeil.y),
      dist = Math.hypot(dx, dy, dz);
    etiq.position.set(dx, dy, dz);
    etiq.visible = mode !== 'cine' && !aBord() && !etiq.userData.hid && dist > 350 && dist < 9500;
    if (etiq.visible) {
      const taille = etiq.userData.k * lk * clamp(1.2 - dist / 14000, 0.62, 1.1);
      etiq.scale.set(taille * etiq.userData.r, taille, 1);
    }
  }
  if ((lbT -= dt) > 0) return;
  lbT = 0.25;
  const L_ = [],
    R_ = [];
  for (const etiq of plG.children) L_.push([etiq, etiq.position.x, etiq.position.y, etiq.position.z, 0]);
  for (const groupe of chunks.values())
    for (const etiq of groupe.children)
      if (etiq.userData.lab)
        L_.push([
          etiq,
          etiq.position.x + groupe.position.x,
          etiq.position.y + groupe.position.y,
          etiq.position.z + groupe.position.z,
          etiq.userData.big ? 1 : 2,
        ]);
  for (const entree of L_) entree.d = Math.hypot(entree[1], entree[2], entree[3]);
  L_.sort((prem, suiv) => prem[4] - suiv[4] || prem.d - suiv.d);
  const mx = [9500, 3200, 1700];
  for (const entree of L_) {
    const etiq = entree[0];
    etiq.userData.hid = false;
    if (entree.d > mx[entree[4]] || entree.d < 45) {
      continue;
    }
    tv.set(entree[1], entree[2], entree[3]).project(cam);
    if (tv.z > 1 || Math.abs(tv.x) > 1.1 || Math.abs(tv.y) > 1.1) continue;
    const taille = (etiq.userData.k * lk) / Math.tan((cam.fov * Math.PI) / 360),
      demiL = ((taille * etiq.userData.r) / cam.aspect) * 0.55,
      x = tv.x,
      y = tv.y;
    if (
      R_.some(boite => Math.abs(boite[0] - x) < boite[2] + demiL && Math.abs(boite[1] - y) < taille * 1.25) ||
      R_.length > 13
    )
      etiq.userData.hid = true;
    else R_.push([x, y, demiL]);
  }
}

// ---------- mode Cinéma ----------
let sh_ = null;
const SEQ = [1, 5, 0, 4, 2, 3, 0, 1, 5];
function cine(s, vitesse, tun) {
  const at = vAt,
    atT = vAtT,
    isVia = vVia,
    gA = vG,
    a0 = sh_;
  if (!sh_ || wall - sh_.t > sh_.d || sh_.tun !== tun || s < sh_.s - 50 || s > sh_.s + Math.max(vitesse * 30, 900)) {
    const rang = (a0 ? a0.i : -1) + 1;
    let plan = tun ? 8 : SEQ[rang % SEQ.length];
    if (!tun && isVia(s + vitesse * 3) && plan === 3) plan = 5;
    const sd = rang % 2 ? 1 : -1;
    sh_ = { i: rang, n: plan, t: wall, s, sd, tun, d: [7.5, 7, 8.5, 6.5, 6, 8, 5.5, 6.5, 6][plan] };
    if (plan === 0) {
      const sPlan = Math.min(s + Math.max(vitesse * 3.6, 70), longLigne - 20),
        vi = isVia(sPlan),
        pt = at(sPlan, sd * (vi ? 16 : 9.2));
      sh_.f = { s: sPlan, x: pt.x, y: pt.y, z: vi ? Math.max(gA(pt.x, pt.y, sPlan) + 3, pt.z - 2) : pt.z + 1.15 };
    }
  }
  const plan_ = sh_,
    part = clamp((wall - plan_.t) / plan_.d, 0, 1),
    doux = part * part * (3 - 2 * part),
    genre = plan_.n,
    to = (pt, vise, fov, opts = {}) => ({
      x: pt.x,
      y: pt.y,
      z: pt.z,
      dx: vise.x - pt.x,
      dy: vise.y - pt.y,
      dz: vise.z - pt.z,
      fov,
      ...opts,
    }),
    fl = (pt, garde) => {
      pt.z = Math.max(pt.z, gA(pt.x, pt.y, s) + garde);
      return pt;
    };
  if (genre === 0) {
    const cote = plan_.f,
      pt = atT(s - (s > cote.s ? 95 : 3), 2.25, 2.1),
      dist = Math.hypot(pt.x - cote.x, pt.y - cote.y);
    if (s > cote.s + 240) plan_.d = 0;
    return to({ x: cote.x, y: cote.y, z: cote.z }, pt, clamp(2100 / Math.max(dist, 1), 11, 54), {
      k: 'side',
      cs: cote.s,
      dof: [Math.max(dist, 4), 3.2, 0],
    });
  }
  if (genre === 1) {
    const pt = atT(s + mix(17, 3, doux), 2.25 + plan_.sd * mix(6.2, 3.9, doux), mix(0.95, 2.0, doux)),
      pt2 = atT(s - mix(4, 16, doux), 2.25, 2.1);
    const dist = Math.hypot(pt2.x - pt.x, pt2.y - pt.y);
    return to(fl(pt, 0.7), pt2, mix(30, 40, doux), { k: 'chase', dof: [dist * 0.72, 5.5, 0] });
  }
  if (genre === 2) {
    const pt = atT(
        Math.max(s - 205 - 40 * doux, 1),
        2.25 + plan_.sd * (3 + 26 * doux),
        5 + 95 * doux * doux + 3 * doux,
      ),
      pt2 = atT(s - 60 + 160 * doux, 2.25, 3);
    return to(fl(pt, 3), pt2, 44, { k: 'heli' });
  }
  if (genre === 3) {
    const pt = atT(s - 50 + 30 * part, 2.25 + plan_.sd * 9, mix(48, 82, doux)),
      pt2 = atT(s - 50 + 30 * part + 1.5, 2.25, 0);
    return to(pt, pt2, 46, {
      k: 'heli',
      up: [
        pt.hx * Math.cos(0.35 * plan_.sd) - pt.hy * Math.sin(0.35 * plan_.sd),
        pt.hy * Math.cos(0.35 * plan_.sd) + pt.hx * Math.sin(0.35 * plan_.sd),
      ],
    });
  }
  if (genre === 4) {
    const pt = atT(s - mix(31, 24, part), 2.25 + plan_.sd * 2.35, 1.05),
      pt2 = atT(s + 22, 2.25 + plan_.sd * 1.55, 1.25);
    return to(pt, pt2, 58, { k: 'chase', dof: [9, 2.2, 0] });
  }
  if (genre === 5) {
    const pt = at(clamp(s + 260 - 330 * part, 1, longLigne - 1), plan_.sd * (330 + 60 * doux), 58),
      pt2 = atT(s - 85, 2.25, 2);
    return to(fl(pt, 34), pt2, mix(23, 17, doux), { k: 'heli' });
  }
  const pt = at(s + mix(24, 15, doux), 1.4, 2.6),
    pt2 = atT(s - 10, 2.25, 2);
  return to(pt, pt2, 52, { k: 'chase' });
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
addEventListener('keydown', evt => {
  if (evt.key === 'Escape' && mode === 'cine') goCine(false);
  if (evt.key === 'c' && vI < 0 && $('dep').hidden && !/INPUT|SELECT/.test(evt.target.tagName)) goCine(mode !== 'cine');
});
$('met').onchange = evt => {
  met = +evt.target.value;
  light();
};

// ---------- shaders préparés d'avance ----------
// un shader compilé au moment du dessin fige l'image : à la sortie du tunnel, 25 le faisaient en même temps.
// chaque tronçon les fait donc compiler dès sa fabrication, à des kilomètres, et n'apparaît que lorsqu'ils sont prêts
const LGN_TUN = LAV + 3000, // avant : les éclairages du tunnel servent aussi
  chauds = new Set(),
  temoins = new Map(),
  cibleT = new T3.WebGLRenderTarget(1, 1);
// three.js lit le nombre de plans de coupe dans son dernier dessin : un triangle vide le règle
function reglePlans(plans) {
  const nb = plans ? plans.length : 0;
  let scene = temoins.get(nb);
  if (!scene) {
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.BufferAttribute(new Float32Array(9), 3));
    const maille = new T3.Mesh(geo, new T3.MeshBasicMaterial({ clippingPlanes: plans }));
    maille.frustumCulled = false;
    scene = new T3.Scene();
    scene.add(maille);
    temoins.set(nb, scene);
  }
  rn.render(scene, cam);
}
function chauffe(racine, tunnel) {
  const parPlans = new Map(),
    deja = chauds.size;
  racine.traverse(objet => {
    if (!objet.geometry || objet.isSprite) return;
    for (const matiere of [].concat(objet.material)) {
      const cle = [
        matiere.uuid,
        objet.isInstancedMesh,
        !!objet.instanceColor,
        objet.receiveShadow,
        tunnel,
        nightF > 0,
        Object.keys(objet.geometry.attributes),
      ].join();
      if (chauds.has(cle)) continue;
      chauds.add(cle);
      const nb = matiere.clippingPlanes ? matiere.clippingPlanes.length : 0;
      if (!parPlans.has(nb)) parPlans.set(nb, []);
      parPlans.get(nb).push(objet);
    }
  });
  if (chauds.size === deja) return null;
  const avant = [rn.getRenderTarget(), sun.castShadow, spot.visible],
    jour = shOn && LD.y > 0.03 && sunI > 0.05;
  rn.setRenderTarget(cibleT);
  // éclairages possibles : [ombres du soleil, phare, lampes du tunnel] ; dehors en dernier
  for (const [ombres, phare, lampes] of [
    ...(tunnel
      ? [
          [false, true, true],
          [jour, nightF > 0, true],
        ]
      : []),
    [jour, nightF > 0, false],
  ]) {
    sun.castShadow = ombres;
    spot.visible = phare;
    if (CAB) CAB.lampes(lampes);
    else if (lampes) continue;
    for (const [nb, objets] of parPlans) {
      reglePlans(nb ? [].concat(objets[0].material).find(matiere => matiere.clippingPlanes)?.clippingPlanes : null);
      rn.compile({ traverse: fait => objets.forEach(fait), traverseVisible() {} }, cam, sc);
    }
  }
  if (CAB) CAB.lampes(null);
  sun.castShadow = avant[1];
  spot.visible = avant[2];
  rn.setRenderTarget(avant[0]);
  return rn.info.programs.filter(programme => !programme.lu);
}
// compilés par la carte graphique, puis leurs entrées lues à l'avance, en quelques millisecondes par image
function pret(programmes) {
  const debut = performance.now();
  for (const programme of programmes || []) {
    if (programme.lu) continue;
    if (!programme.isReady() || performance.now() - debut > 3) return false;
    programme.getUniforms();
    programme.getAttributes();
    programme.lu = true;
  }
  return true;
}

// position et direction de la caméra selon la vue ; md : vue effective, cs : distance autour de laquelle le décor est montré
function placeCamera({ dt, all, at, atT, gA, s, v: vitesse, tun }) {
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
  if (aBord()) {
    md = 'cab';
    ({ x: cx, y: cy, z: cz, dx, dy, dz, fov } = CAB.oeil());
    aer = 1;
  } else if (md === 'cine') {
    const plan = cine(s, vitesse, tun);
    ({ x: cx, y: cy, z: cz } = plan);
    dx = plan.dx;
    dy = plan.dy;
    dz = plan.dz;
    fov = plan.fov;
    up = plan.up;
    dof = plan.dof;
    md = plan.k;
    cs = plan.cs || s;
    aer = 1;
  }
  // Poursuite et Drone ; dans le tunnel, Poursuite monte d'elle-même en vue drone (tK : 0 au sol, 1 en l'air) et le tunnel se dessine par-dessus la ville
  tK = all ? +tun : clamp(tK + (tun ? dt : -dt) / REG.tunnel.montee, 0, 1);
  if (!aer) {
    const envol = md === 'heli' ? 1 : tK * tK * (3 - 2 * tK);
    if (envol < 1) {
      const pt = atT(s - 24, 2.25, 2.5),
        recul = REG.poursuite.distance * zoom,
        cap = Math.atan2(pt.hx, pt.hy) + -0.27 + yaw + Math.sin(wall * 0.05) * 0.05,
        // entre les tours de Montréal ou de Toronto, la caméra passe au-dessus des toits
        sAbs = PS(s),
        vh =
          (VR ? sm((sAbs - longLigne + 1100) / 500) : sm((sAbs - 380) / 160) * (1 - sm((sAbs - 1000) / 400))) *
          clamp((recul - 60) / 370, 0, 1) *
          REG.poursuite.ville,
        angle = clamp(
          vh + mix(REG.poursuite.pres, REG.poursuite.angle, clamp((recul - 60) / 370, 0, 1)) + pit,
          -0.02,
          1.3,
        );
      cx = pt.x + Math.sin(cap) * Math.cos(angle) * recul;
      cy = pt.y + Math.cos(cap) * Math.cos(angle) * recul;
      cz = Math.max(pt.z + Math.sin(angle) * recul, gA(cx, cy, s - 24) + 2.5);
      dx = pt.x - cx;
      dy = pt.y - cy;
      dz = pt.z + 1 - cz;
      fov = 50;
      if (recul > 200) md = 'heli'; // vu de loin : mêmes portées de décor et d'ombres que Drone
    }
    if (envol > 0) {
      const au = mode === 'chase',
        pt = at(s - 60, 0, 0),
        dp = prof(PS(clamp(s - 60, 1, longLigne - 1))) * tK,
        recul = au ? (REG.tunnel.distance + dp * 1.5) * Math.max(zoom, 0.35) : REG.drone.distance * zoom,
        cap =
          Math.atan2(pt.hx, pt.hy) +
          Math.PI +
          (au ? 0.95 : dansAxe ? 0 : 0.5) +
          yaw +
          Math.sin(wall * 0.03) * (dansAxe ? 0.04 : 0.25),
        angle = clamp((au ? REG.tunnel.angle : REG.drone.angle + 0.3 * tK) + pit, 0.08, 1.45),
        gz = Math.max(pt.z, pt.gd),
        x = pt.x + Math.sin(cap) * Math.cos(angle) * recul,
        y = pt.y + Math.cos(cap) * Math.cos(angle) * recul,
        z = Math.max(gz + Math.sin(angle) * recul, gA(x, y, s - 60) + 25),
        f2 = at(s + (au ? -60 : 90)),
        vx = f2.x - x,
        vy = f2.y - y,
        vz = gz - dp * 0.8 - z;
      if (envol < 1) {
        const dist = Math.hypot(dx, dy, dz),
          dist2 = Math.hypot(vx, vy, vz);
        cx = mix(cx, x, envol);
        cy = mix(cy, y, envol);
        cz = mix(cz, z, envol);
        dx = mix(dx / dist, vx / dist2, envol);
        dy = mix(dy / dist, vy / dist2, envol);
        dz = mix(dz / dist, vz / dist2, envol);
        fov = mix(fov, 52, envol);
      } else {
        cx = x;
        cy = y;
        cz = z;
        dx = vx;
        dy = vy;
        dz = vz;
        fov = 52;
      }
    }
    if (envol > 0.5) md = 'heli';
    ovA = envol;
  } else ovA = 0;
  return { cx, cy, cz, dx, dy, dz, fov, cs, md, up, dof };
}
// oublie les données loin derrière ou devant : sur une longue ligne, tout garder remplirait la mémoire
function oublie(gs) {
  for (const [cache, long, marge] of [
    [BD, 5000, 4],
    [CD, 20000, 1],
    [KD, 20000, 1],
  ])
    for (const [cle, val] of cache)
      if (Math.abs(cle - Math.floor(gs / long)) > marge && !(val instanceof Promise)) cache.delete(cle);
  // photos chargées mais jamais posées (saut sur la ligne) ; celles qui servent sont rendues avec leur tronçon
  for (const [cle, val] of HD) {
    const ci = +cle.slice(1);
    if (Math.abs(ci - gs / CL) > 30 && !chunks.has(ci) && !(val instanceof Promise)) {
      val && val.close();
      HD.delete(cle);
    }
  }
  if (LT.size > 120) {
    const pris = new Set(plG.children.map(etiq => etiq.material));
    for (const groupe of chunks.values())
      for (const objet of groupe.children) if (objet.isSprite) pris.add(objet.material);
    for (const [cle, etiq] of LT)
      if (!pris.has(etiq.m)) {
        etiq.m.map.dispose();
        etiq.m.dispose();
        LT.delete(cle);
      }
  }
}
let travaux = null; // tronçon en cours de fabrication
// construit, déplace et retire les tronçons autour de la caméra
function metsAJourDecor({ dt, all, cs, md, O: oeil, under, lk }) {
  // tronçons
  const back = md === 'heli' ? 2500 : 1500,
    fwd = under ? 1500 : 7500,
    gs = PS(cs),
    c0 = Math.max(0, Math.floor((gs - (DIR > 0 ? back : fwd)) / CL)),
    c1 = Math.min(Math.floor((longLigne - 1) / CL), Math.floor((gs + (DIR > 0 ? fwd : back)) / CL));
  if (all || (tk -= dt) < 0) {
    tk = 0.35;
    tiles(gs);
    solVille(gs);
    oublie(gs);
  }
  if (travaux && (travaux.saison !== season || travaux.ci < c0 || travaux.ci > c1 || chunks.has(travaux.ci))) {
    if (travaux.groupe) kill(travaux.groupe);
    travaux = null;
  }
  const wt = [];
  for (let ci = c0; ci <= c1; ci++) if (!chunks.has(ci) && travaux?.ci !== ci && ready(ci) === true) wt.push(ci);
  wt.sort((prem, suiv) => Math.abs(prem * CL - gs) - Math.abs(suiv * CL - gs));
  const tb = performance.now();
  // quelques millisecondes par image, jamais un tronçon entier d'un coup : sinon le mouvement saccade
  const part = all ? Infinity : rate >= 20 ? 12 : 4;
  while (travaux || wt.length) {
    travaux ||= { ci: wt[0], saison: season, suite: chantier(wt.shift()), groupe: null };
    let etape;
    do {
      const debut = performance.now();
      etape = travaux.suite.next();
      travaux.groupe = etape.value || travaux.groupe;
      window.__bt = Math.max(window.__bt || 0, performance.now() - debut);
    } while (!etape.done && performance.now() - tb < part);
    if (!etape.done) break;
    const { ci, groupe } = travaux;
    travaux = null;
    if (CAB) CAB.decor(groupe);
    groupe.userData.prets = chauffe(groupe, ci * CL < LGN_TUN && all !== true);
    groupe.visible = all || !!window.__noloop;
    chunks.set(ci, groupe);
    sc.add(groupe);
    if (performance.now() - tb > part) break;
  }
  for (const [ci, groupe] of chunks) {
    if (ci < c0 - 2 || ci > c1 + 3) {
      kill(groupe);
      chunks.delete(ci);
      continue;
    }
    if (!groupe.visible) groupe.visible = pret(groupe.userData.prets);
    const origine = groupe.userData.o;
    groupe.position.set(origine.x - oeil.x, origine.z - oeil.z, -(origine.y - oeil.y));
    const gd = Math.hypot(groupe.position.x, groupe.position.y, groupe.position.z);
    for (const objet of groupe.children)
      if (objet.userData.loin) objet.visible = gd < objet.userData.loin;
      else if (objet.userData.gw) objet.visible = nightF > 0.05;
      else if (objet.userData.lab) {
        const dx = objet.position.x + groupe.position.x,
          dy = objet.position.y + groupe.position.y,
          dz = objet.position.z + groupe.position.z,
          dist = Math.hypot(dx, dy, dz);
        objet.visible =
          mode !== 'cine' && !aBord() && !objet.userData.hid && dist > 45 && dist < (objet.userData.big ? 3200 : 1700);
        if (objet.visible) {
          const taille = objet.userData.k * lk * clamp(1.15 - dist / 5000, 0.6, 1);
          objet.scale.set(taille * objet.userData.r, taille, 1);
        }
      }
  }
  return { gs };
}
// zone d’ombre centrée près de la rame, par pas de 8 m pour éviter le scintillement
function cadreOmbres({ at, s, md, O: oeil, under }) {
  // ombres
  const fs = md === 'side' || md === 'heli' ? s - 60 : md === 'chase' ? s - 45 : s + 70,
    sp_ = at(fs, 0, 0),
    SR = md === 'heli' ? 420 : 170;
  if (!under && shOn) {
    const cale = (val, pas) => Math.round(val / pas) * pas,
      px = cale(sp_.x, 8) - oeil.x,
      py = cale(sp_.z, 8) - oeil.z,
      pz = -(cale(sp_.y, 8) - oeil.y);
    sun.target.position.set(px, py, pz);
    sun.position.set(px, py, pz).addScaledVector(LD, 900);
    const camS = sun.shadow.camera;
    if (camS.right !== SR) {
      camS.left = camS.bottom = -SR;
      camS.right = camS.top = SR;
      camS.updateProjectionMatrix();
    }
  }
}
// flocons autour de la caméra
function animeNeige({ at, v: vitesse, cx, cy, cz, cs, md }) {
  const positions = sng.attributes.position.array,
    ox = cx % 60,
    oy = cy % 60,
    vz = season === 2 ? -2.4 : -11,
    vr = md === 'side' ? 0 : play ? vitesse : 0,
    a_ = at(cs),
    sh = season === 2 ? 0.01 : 0.014,
    ex = (a_.hx * vr + 1.6) * sh,
    ey = a_.hy * vr * sh,
    ez = -vz * sh;
  for (let i = 0; i < NP; i++) {
    const fx = ((((sp[i * 3] * 60 - ox + wall * 1.5) % 60) + 60) % 60) - 30,
      fy = ((((sp[i * 3 + 1] * 24 + wall * vz - cz) % 24) + 24) % 24) - 10,
      fz = ((((sp[i * 3 + 2] * 60 - oy) % 60) + 60) % 60) - 30,
      idx = i * 6;
    positions[idx] = fx;
    positions[idx + 1] = fy;
    positions[idx + 2] = -fz;
    positions[idx + 3] = fx + ex + 0.03;
    positions[idx + 4] = fy + ez + 0.03;
    positions[idx + 5] = -(fz + ey);
  }
  sng.attributes.position.needsUpdate = true;
}
// vol de bernaches en V
function animeOiseaux(at, s, oeil) {
  const S0 = Math.floor(s / 9000) * 9000 + 4200,
    pt = at(S0),
    bx = pt.x + pt.hy * 170 - ((wall % 400) - 200) * 9 * pt.hx,
    by = pt.y - pt.hx * 170 - ((wall % 400) - 200) * 9 * pt.hy;
  for (let i = 0; i < 17; i++) {
    const rang = (i + 1) >> 1,
      sg = i & 1 ? 1 : -1,
      lx = rang * 2.6 * sg,
      ly = -rang * 2.9;
    dm.position.set(
      bx + -pt.hx * ly + -pt.hy * lx - oeil.x,
      pt.gd + 74 + Math.sin(wall * 0.7 + i) * 1.1 - oeil.z,
      -(by + -pt.hy * ly + pt.hx * lx - oeil.y),
    );
    dm.rotation.set(0, -Math.atan2(-pt.hx, -pt.hy) + Math.PI, 0);
    const aile = Math.sin(wall * 7 + i * 0.9);
    dm.scale.set(1.1 - 0.12 * Math.abs(aile), 1, 1.1);
    dm.updateMatrix();
    bds.setMatrixAt(i, dm.matrix);
  }
  bds.instanceMatrix.needsUpdate = true;
}
// vitesse, position et lieu affichés dans la barre
function majBarre(at, s, vitesse, tun) {
  const m_ = Math.floor(Math.max(temps - T0, 0) / 60);
  $('cV').textContent = Math.round(vitesse * 3.6);
  $('cS').textContent = `km ${fr(cur.s / 1000, 1)} · ${m_} min`;
  {
    const pt = at(s),
      prof_ = Math.round(pt.gd - pt.z);
    $('where').textContent = cur.stop
      ? trad`En gare de Laval, départ dans ${Math.ceil(cur.stop)} s`
      : zone(cur.s) + (tun && prof_ > 5 ? trad`, à ${prof_} m sous terre` : '');
  }
  $('strip').setAttribute('aria-valuenow', Math.round(cur.s / 1000));
  drawStrip();
}
// ---------- une image : caméra, tronçons, trains, interface ----------
function frame(dt, all) {
  const at = vAt,
    atT = vAtT,
    gA = vG; // ici, s et cs sont des distances parcourues ; cur.s est l'abscisse
  wall += play ? dt * Math.min(rate, 5) : vI >= 0 && !calme ? dt * 0.8 : 0;
  if (CAB) CAB.pas(dt);
  else if (play) {
    temps = Math.min(temps + dt * rate, marche.T);
    if (temps >= marche.T) {
      play = false;
      mark();
    }
  }
  cur = CAB ? CAB.pos() : pos();
  const s = cur.p,
    vitesse = cur.v,
    tun = inTun(PS(s - 6));
  // caméra
  const { cx, cy, cz, dx, dy, dz, fov, cs, md, up, dof } = placeCamera({ dt, all, at, atT, gA, s, v: vitesse, tun });
  const oeil = { x: cx, y: cy, z: cz };
  if (up) {
    const pt = at(s);
    camV.a = Math.atan2(pt.hx, pt.hy);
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
  const under = tun && (mode === 'cine' || (aBord() && !CAB.sortie(s)));
  sky.visible = !under;
  rn.setClearColor(0x020303);
  amb.intensity = under ? 0.5 : amb.userData.i;
  snow.visible = met === 3 && !under && md !== 'heli';
  if (all) lbT = 0;
  cam.updateMatrixWorld();
  backdrop(oeil);
  bgM.visible = !under;
  SU.cl.value.y = wall * 0.0035;
  X_.fog.value.z = at(cs).gd - 4;
  const hl_ = under ? 1 : nightF;
  spot.intensity = hl_ * 70;
  spot.visible = hl_ > 0; // éteint, il coûterait encore un calcul par pixel
  if (hl_ > 0) {
    const pt = atT(s - 1, 2.25, 1.6),
      pt2 = atT(s + 120, 2.25, 0.5);
    spot.position.set(pt.x - oeil.x, pt.z - oeil.z, -(pt.y - oeil.y));
    spot.target.position.set(pt2.x - oeil.x, pt2.z - oeil.z, -(pt2.y - oeil.y));
  }
  for (const matiere of train.userData.mats) matiere.envMapIntensity = under ? 0.06 : 1;
  matieres.rail.envMapIntensity = under ? 0.1 : 1;
  const lk = (Math.tan((cam.fov * Math.PI) / 360) / 0.466) * (innerWidth < 600 ? 0.8 : 1);
  // tronçons
  const { gs } = metsAJourDecor({ dt, all, cs, md, O: oeil, under, lk });
  carM.visible = carL.visible = trkM.visible = !under;
  if (!under) traffic(oeil, gs, md === 'heli' ? 2600 : 2200);
  else litM.visible = false;
  labels(oeil, lk, dt);
  // ombres
  cadreOmbres({ at, s, md, O: oeil, under });
  sun.castShadow = !under && shOn && LD.y > 0.03 && sunI > 0.05;
  // trains
  placeTrain(train, cur.s, 2.25 * DIR, DIR, oeil);
  percee(s, oeil);
  if (play && !under) {
    if (
      oncS < s - 1500 &&
      s + 6500 < longLigne - 3500 &&
      cur.s > LGN.croise.aller &&
      (DIR > 0 || cur.s > LGN.croise.retour) &&
      vitesse > 40
    )
      oncS = s + 6000 + 4000 * Math.random();
    else oncS -= dt * rate * 82;
  }
  // voie unique : aucun croisement
  if (V0 < 1e9 && oncS > s && oncS - s < 900 && [0, 300, 600].some(d => voieUnique(PS(s + d)))) oncS = -1e9;
  onc.visible = oncS < longLigne - 1 && PS(oncS) > LGN.croise.visible && Math.abs(oncS - cs) < 7000 && !under;
  if (onc.visible) placeTrain(onc, PS(oncS), -2.25 * DIR, -DIR, oeil);
  if (CAB) CAB.apres(oeil, s);
  if (snow.visible) {
    animeNeige({ at, v: vitesse, cx, cy, cz, cs, md });
  }
  bds.visible = !under && season < 2 && met < 2 && nightF < 0.5 && s > LGN.oiseaux;
  if (bds.visible) {
    animeOiseaux(at, s, oeil);
  }
  sun.intensity = under ? 0 : sunI;
  if (under || !shOn) {
    sun.target.position.set(0, 0, 0);
    sun.position.copy(LD).multiplyScalar(100);
  }
  const hd_ = at(s),
    vb = play ? (Math.min(rate, 2) * vitesse * 0.55) / 60 : 0,
    rl = (dist, z) => {
      const pt = atT(dist, 2.25, z);
      return vec(pt.x - oeil.x, pt.z - oeil.z, -(pt.y - oeil.y));
    },
    st_ = md === 'side';
  present({
    O: oeil,
    under,
    snap: all,
    cine: mode === 'cine',
    dof,
    dv: st_ ? [0, 0, 0] : [hd_.hx * vb, hd_.hy * vb, hd_.g * vb],
    hT: [rl(s, 2), rl(s - train.userData.len, 2)],
  });
  sound(vitesse, tun);
  // interface
  ui -= dt;
  if (ui < 0 || all) {
    ui = 0.1;
    majBarre(at, s, vitesse, tun);
  }
}
const ZN = LGN.zones || [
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
    let nom = ZN[0][1];
    for (const z of ZN) if (s >= z[0]) nom = z[1];
    return dico(
      DIR > 0
        ? nom
        : nom.replace('arrivée à Ottawa', 'départ d’Ottawa').replace('après la rivière', 'avant la rivière'),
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
  const pas = 12,
    larg = (trace.W / pas) | 0,
    haut = (trace.H / pas) | 0,
    toile = document.createElement('canvas');
  toile.width = larg;
  toile.height = haut;
  const ctx = toile.getContext('2d'),
    image = ctx.createImageData(larg, haut),
    palette = [
      [44, 62, 50],
      [43, 74, 48],
      [78, 98, 62],
      [104, 108, 68],
      [120, 116, 110],
      [38, 78, 100],
      [70, 92, 72],
      [112, 106, 92],
    ];
  for (let j = 0; j < haut; j++)
    for (let i = 0; i < larg; i++) {
      const coul = palette[solC(i * pas + 6, (haut - 1 - j) * pas + 6)] || palette[0],
        idx = (j * larg + i) * 4;
      image.data[idx] = coul[0];
      image.data[idx + 1] = coul[1];
      image.data[idx + 2] = coul[2];
      image.data[idx + 3] = 255;
    }
  ctx.putImageData(image, 0, 0);
  return toile;
})();
const mBM = new Map();
function mTile(tx, ty) {
  const saison = season === 0 ? 'ete' : 'aut',
    cle = saison + tx + '_' + ty;
  let val = mBM.get(cle);
  if (val === undefined) {
    mBM.set(cle, null);
    if (mBM.size > 70)
      for (const [cle2, vieux] of mBM) {
        if (cle2 !== cle) {
          vieux && vieux.close && vieux.close();
          mBM.delete(cle2);
          break;
        }
      }
    blob_(`pk/${saison}${tx}_${ty}.jpg`)
      .then(blob => createImageBitmap(blob))
      .then(bitmap => {
        mBM.has(cle) ? mBM.set(cle, bitmap) : bitmap.close();
      })
      .catch(() => mBM.delete(cle));
  }
  return val;
}
const mBox = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
for (let i = 0; i < nbPts; i += 8) {
  mBox.x0 = Math.min(mBox.x0, trace.x[i]);
  mBox.x1 = Math.max(mBox.x1, trace.x[i]);
  mBox.y0 = Math.min(mBox.y0, trace.y[i]);
  mBox.y1 = Math.max(mBox.y1, trace.y[i]);
}
let mP = null;
// fond satellite de la minimap
function miniSatellite({ w: larg, h: haut, m: parPx, cx, cy, X: versX, Y: versY }) {
  const tx0 = Math.floor((cx - (larg / 2) * parPx - trace.x0) / 5120),
    tx1 = Math.floor((cx + (larg / 2) * parPx - trace.x0) / 5120),
    ty0 = Math.floor((cy - (haut / 2) * parPx - trace.y0) / 5120),
    ty1 = Math.floor((cy + (haut / 2) * parPx - trace.y0) / 5120);
  for (let ty = ty0; ty <= ty1; ty++)
    for (let tx = tx0; tx <= tx1; tx++) {
      if (!TL.has(tx + ',' + ty)) continue;
      const bitmap = mTile(tx, ty);
      if (!bitmap) continue;
      const cote = 5120 / parPx;
      mg.save();
      mg.translate(versX(trace.x0 + tx * 5120), versY(trace.y0 + ty * 5120));
      mg.scale(1, -1);
      mg.drawImage(bitmap, 0, 0, cote + 0.6, cote + 0.6);
      mg.globalCompositeOperation = 'lighter';
      mg.globalAlpha = 0.45;
      mg.drawImage(bitmap, 0, 0, cote + 0.6, cote + 0.6);
      mg.restore();
    }
}
// autoroutes de la minimap
function miniAutoroutes({ w: larg, m: parPx, cx, X: versX, Y: versY }) {
  mg.lineJoin = 'round';
  for (const [coul, wd] of [
    ['rgba(20,26,28,.75)', 4],
    ['#ffd98a', 1.8],
  ]) {
    mg.strokeStyle = coul;
    mg.lineWidth = wd;
    mg.beginPath();
    for (const route of RD) {
      if (route.k > 1) continue;
      const nb = route.x.length;
      if (
        (Math.max(route.x[0], route.x[nb - 1]) < cx - larg * parPx &&
          Math.max(route.x[0], route.x[nb - 1]) + 9e3 < cx - larg * parPx) ||
        Math.min(route.x[0], route.x[nb - 1]) - 9e3 > cx + larg * parPx
      )
        continue;
      for (let i = 0; i < nb; i++)
        i ? mg.lineTo(versX(route.x[i]), versY(route.y[i])) : mg.moveTo(versX(route.x[i]), versY(route.y[i]));
    }
    mg.stroke();
  }
}
function mini() {
  const larg = mmC.clientWidth,
    haut = mmC.clientHeight;
  if (!larg) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (mmC.width !== Math.round(larg * dpr) || mmC.height !== Math.round(haut * dpr)) {
    mmC.width = Math.round(larg * dpr);
    mmC.height = Math.round(haut * dpr);
  }
  const pt = at(cur.s),
    full = !MZ[mzi],
    parPx = full ? ((mBox.x1 - mBox.x0) * 1.07) / larg : (MZ[mzi] * 2) / Math.min(larg, haut),
    cx = full ? (mBox.x0 + mBox.x1) / 2 : pt.x,
    cy = full ? (mBox.y0 + mBox.y1) / 2 - 700 : pt.y,
    versX = x => (x - cx) / parPx + larg / 2,
    versY = y => haut / 2 - (y - cy) / parPx;
  mP = { m: parPx, cx, cy, w: larg, h: haut };
  mg.setTransform(dpr, 0, 0, dpr, 0, 0);
  mg.fillStyle = '#22352b';
  mg.fillRect(0, 0, larg, haut);
  mg.imageSmoothingEnabled = true;
  mg.drawImage(
    ovC,
    versX(trace.x0),
    versY(trace.y0 + trace.H * trace.C),
    (trace.W * trace.C) / parPx,
    (trace.H * trace.C) / parPx,
  );
  if (!full) {
    miniSatellite({ w: larg, h: haut, m: parPx, cx, cy, X: versX, Y: versY });
  }
  if (season === 2) {
    mg.fillStyle = 'rgba(232,240,248,.42)';
    mg.fillRect(0, 0, larg, haut);
  }
  // autoroutes
  if (!full) {
    miniAutoroutes({ w: larg, m: parPx, cx, X: versX, Y: versY });
  }
  // tracé : parcouru en vert, tunnel en pointillé
  const st = full ? 16 : 4,
    ln = (i0, i1, coul, wd, ds) => {
      mg.strokeStyle = coul;
      mg.lineWidth = wd;
      mg.setLineDash(ds || []);
      mg.beginPath();
      for (let i = i0; i <= i1; i += st) mg[i === i0 ? 'moveTo' : 'lineTo'](versX(trace.x[i]), versY(trace.y[i]));
      mg.lineTo(versX(trace.x[i1]), versY(trace.y[i1]));
      mg.stroke();
      mg.setLineDash([]);
    },
    ic = clamp(Math.round(cur.s / DS), 0, nbPts - 1),
    t0 = Math.round(TM / DS),
    t1 = Math.round(LAV / DS);
  mg.lineCap = 'round';
  ln(0, nbPts - 1, 'rgba(8,20,24,.85)', full ? 5 : 7);
  ln(0, nbPts - 1, '#fff', full ? 2.2 : 3.2);
  if (DIR > 0 ? ic > 0 : ic < nbPts - 1) ln(DIR > 0 ? 0 : ic, DIR > 0 ? ic : nbPts - 1, '#2fd07f', full ? 2.6 : 3.4);
  mg.lineCap = 'butt';
  if (t0 > 0) ln(t0, t1, 'rgba(8,20,24,.8)', full ? 2.6 : 3.4, [4, 4]);
  for (const [s, nom] of [
    [60, LGN.gares[0]],
    ...GI.map(g => [(LS + LE) / 2 + g.dg, g.nom]),
    [longLigne - 60, LGN.gares.at(-1)],
  ]) {
    const pt = at(s),
      x = versX(pt.x),
      y = versY(pt.y);
    if (x < -20 || y < -20 || x > larg + 20 || y > haut + 20) continue;
    mg.fillStyle = '#fff';
    mg.strokeStyle = '#0b181c';
    mg.lineWidth = 2;
    mg.beginPath();
    mg.arc(x, y, full ? 4 : 5, 0, 7);
    mg.fill();
    mg.stroke();
    mg.font = '600 13px Overpass,sans-serif';
    mg.textAlign = x > larg - 50 ? 'right' : x < 50 ? 'left' : 'center';
    mg.lineWidth = 3.5;
    mg.strokeStyle = 'rgba(8,20,24,.9)';
    const ty = y + (y > haut - 30 ? -11 : 19);
    mg.strokeText(nom, x, ty);
    mg.fillText(nom, x, ty);
    mg.textAlign = 'left';
  }
  // champ de vision, puis train
  if (!full) {
    const x = versX(camV.x),
      y = versY(camV.y),
      rayon = Math.min(larg, haut) * 0.34,
      demiA = ((camV.f * Math.PI) / 360) * 1.25,
      halo = mg.createRadialGradient(x, y, 0, x, y, rayon);
    halo.addColorStop(0, 'rgba(255,210,63,.55)');
    halo.addColorStop(1, 'rgba(255,210,63,0)');
    mg.fillStyle = halo;
    mg.beginPath();
    mg.moveTo(x, y);
    mg.arc(x, y, rayon, camV.a - Math.PI / 2 - demiA, camV.a - Math.PI / 2 + demiA);
    mg.closePath();
    mg.fill();
  }
  mg.save();
  mg.translate(versX(pt.x), versY(pt.y));
  mg.rotate(Math.atan2(pt.hx * DIR, pt.hy * DIR));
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
    bw = bar / parPx,
    bx = full ? larg * 0.5 : 0;
  if (!full) {
    mg.fillStyle = 'rgba(8,20,24,.72)';
    mg.fillRect(6, haut - 22, bw + 60, 17);
  }
  mg.fillStyle = '#fff';
  mg.fillRect(bx + 12, haut - 11, bw, 2);
  mg.fillRect(bx + 12, haut - 15, 1.5, 6);
  mg.fillRect(bx + 10.5 + bw, haut - 15, 1.5, 6);
  mg.font = '13px Overpass,sans-serif';
  mg.fillText(bar < 1000 ? bar + ' m' : bar / 1000 + ' km', bx + 18 + bw, haut - 9);
}
const mzSet = delta => {
  mzi = clamp(mzi + delta, 0, 3);
  $('mmb').classList.toggle('full', mzi === 3);
  $('mzp').disabled = mzi === 0;
  $('mzm').disabled = mzi === 3;
  mini();
};
$('mzp').onclick = () => mzSet(-1);
$('mzm').onclick = () => mzSet(1);
mmC.onclick = evt => {
  if (!mP) return;
  const cadre = mmC.getBoundingClientRect(),
    x = mP.cx + (evt.clientX - cadre.left - mP.w / 2) * mP.m,
    y = mP.cy - (evt.clientY - cadre.top - mP.h / 2) * mP.m;
  let iMin = 0,
    dMin = 1 / 0;
  for (let i = 0; i < nbPts; i++) {
    const d2 = (trace.x[i] - x) ** 2 + (trace.y[i] - y) ** 2;
    if (d2 < dMin) {
      dMin = d2;
      iMin = i;
    }
  }
  if (vI >= 0) finVisite();
  seek(iMin * DS);
};
// repli direct depuis l'écran
const mmSet = (ouvre, garde) => {
  $('mmb').classList.toggle('min', !ouvre);
  $('mmt').setAttribute('aria-expanded', ouvre);
  $('mmt').setAttribute('aria-label', ouvre ? trad`Replier la minimap` : trad`Ouvrir la minimap`);
  $('mmt').innerHTML = ouvre
    ? '<svg viewBox="0 0 16 10" width="16" height="10" aria-hidden="true"><path d="M2 8l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>'
    : trad`Carte`;
  if (ouvre) mini();
  if (garde)
    try {
      localStorage.setItem('minimap', ouvre ? '1' : '0');
    } catch (err) {}
};
$('mmt').onclick = () => mmSet($('mmb').classList.contains('min'), 1);
{
  let val = TAC.matches ? '0' : '1';
  try {
    val = localStorage.getItem('minimap') || val;
  } catch (err) {}
  mmSet(val !== '0');
}
light();
results();
mark();
resize();
addEventListener('resize', resize);
for (const id of ['dock', 'vis']) new ResizeObserver(resize).observe($(id));
strip();
// charge le paysage autour de s ; proche : le strict nécessaire pour ouvrir l'accueil, le reste arrive derrière
const pre = async (s, proche) => {
  const attentes = [],
    [arriere, avant] = proche ? [1000, 2000] : [2500, 7500];
  const c0 = Math.max(0, Math.floor((s - (DIR > 0 ? arriere : avant)) / CL)),
    c1 = Math.min(Math.floor((longLigne - 1) / CL), Math.floor((s + (DIR > 0 ? avant : arriere)) / CL));
  for (let ci = c0; ci <= c1; ci++) {
    const pret = ready(ci);
    if (pret !== true) attentes.push(pret);
  }
  await Promise.all(attentes);
  for (let i = 0; i < 40; i++) {
    await tiles(s);
    if (!pend.size) break;
    await new Promise(fini => setTimeout(fini, 60));
  }
};
$('lm').textContent = trad`Chargement du paysage…`;
await pre(cur.s, true);
frame(0, true);
$('load').remove();
document.fonts && document.fonts.ready.then(strip);

// ---------- impact : terres agricoles et listes ----------
// sur un écran vertical, le drone se place dans l'axe de la voie : de biais, la rame sortirait du cadre
const voir = (s, z = 0.62, angle = 0.25, y = 0, vue = 'heli') => {
  play = false;
  setCam(vue);
  dansAxe = vue === 'heli' && innerHeight > innerWidth;
  zoom = z;
  pit = angle;
  yaw = y;
  seek(s);
};
if (AG.st) {
  const stats = AG.st,
    nb = AG.p.filter(passage => passage.k === 'b').length,
    np = AG.p.length - nb;
  $('agt').textContent =
    trad`La voie coupe des champs en deux sur ${fr(stats.coupe, 1)} km, entre Mirabel et l’Est ontarien. ${nb} boviducs, ${np} ponts agricoles et ${fr(stats.ch, 0)} km de chemins les relient. Un champ coupé est en moyenne à ${stats.ap[0]} m d’un passage, contre ${stats.av[0]} m avec les routes seules. La ligne occupe environ ${stats.ha} ha de terres agricoles. Le tracé a été décalé de 147 m au plus pour suivre les limites de champs là où les courbes le permettent : environ un quart de terres séparées en moins.`;
  $('ags').textContent = trad`Voir les ${AG.p.length} passages agricoles`;
  $('agl').innerHTML = AG.p
    .map(
      (passage, i) =>
        (i && AG.p[i - 1].z === passage.z ? '' : `<h4>${dico(passage.z)}</h4>`) +
        `<button data-i="${i}"><b>km ${fr(passage.s / 1000, 1)}</b><span>${passage.k === 'p' ? trad`Pont agricole de 5 m` : trad`Boviduc de ${passage.l} m, hauteur libre ${fr(passage.h, 1)} m`}</span></button>`,
    )
    .join('');
  $('agl').onclick = evt => {
    const bouton = evt.target.closest('button');
    if (!bouton) return;
    if (vI >= 0) finVisite();
    voir(AG.p[+bouton.dataset.i].s + DIR * 15);
    if (TAC.matches) ferme();
  };
} else document.querySelectorAll('.agr').forEach(elt => (elt.hidden = true));

// ---------- visite guidée : arrêts dans sim/visite.js ----------
const CHIFFRES = {
  finTunnel: fr(LAV / 1000, 1),
  kmTunnel: fr((LAV - 20 - TM) / 1000, 1),
  profMont: Math.round(Math.max(...Array.from({ length: 81 }, (_, i) => prof(2300 + i * 25)))), // le point le plus profond sous la montagne
  passages: AG.p.length,
  accesApres: AG.st && AG.st.ap[0],
  accesAvant: AG.st && AG.st.av[0],
  minutes: Math.round(sim({ stop: 1, vmax: 320, rel: 1 }).T / 60),
};
const rempli = texte => texte.replace(/\{(\w+)\}/g, (motif, cle) => CHIFFRES[cle] ?? motif);
const VIS = ARRETS.map(arret => ({
  ...arret,
  s: arret.s < 0 ? longLigne + arret.s : arret.s,
  titre: rempli(dico(arret.titre)),
  texte: rempli(dico(arret.texte)),
}));
async function visite(i) {
  const appel = ++vP,
    arret = VIS[i];
  if (vI < 0) {
    ferme();
    document.body.classList.add('vis');
    if (DIR < 0 || gare) sens(1, 0);
  }
  vI = i;
  $('vis').hidden = false;
  $('vn').textContent = trad`Arrêt ${i + 1} sur ${VIS.length} · km ${fr(arret.s / 1000, 1)}`;
  $('vt').textContent = arret.titre;
  $('vx').textContent = arret.texte;
  $('vav').disabled = !i;
  $('vsu').textContent = i < VIS.length - 1 ? trad`Suivant` : trad`Terminer`;
  resize();
  await pre(arret.s);
  if (appel !== vP) return;
  voir(arret.s, arret.zoom, arret.haut, arret.tour);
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
addEventListener('keydown', evt => {
  if (vI < 0 || !$('dep').hidden) return;
  if (evt.key === 'Escape') finVisite();
  if (evt.key === 'ArrowRight' && vI < VIS.length - 1) visite(vI + 1);
  if (evt.key === 'ArrowLeft' && vI) visite(vI - 1);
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
function depFerme(part) {
  if ($('dep').hidden) return;
  depOuvre.fait = true;
  $('dep').hidden = true;
  play = part;
  mark();
}
function sens(sensDir, gare2) {
  DIR = sensDir;
  gare = gare2;
  if (gare2 === 1 && !op.stop) {
    op.stop = 1;
    $('svc').value = '1';
  }
  marche = sim(op);
  temps = T0 = 0;
  temps = T0 = tDep();
  oncS = -1e9;
  cur = pos();
  results();
  strip();
}
async function depart(gare, sensDir) {
  sens(sensDir, gare);
  await pre(cur.s);
  frame(0, true);
}
const attend = async fait => {
  const avant = $('dtx').textContent;
  $('dep').setAttribute('aria-busy', true);
  $('dtx').textContent = trad`Chargement du paysage…`;
  try {
    await fait();
  } finally {
    $('dtx').textContent = avant;
    $('dep').removeAttribute('aria-busy');
  }
};
$('dtr').onclick = evt => {
  const bouton = evt.target.closest('button');
  if (bouton)
    attend(async () => {
      await depart(+bouton.dataset.g, +bouton.dataset.d);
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
$('dep').addEventListener('keydown', evt => {
  evt.stopPropagation();
  if (evt.key === 'Escape' && depOuvre.fait) depFerme(dPlay);
  if (evt.key === 'Tab') {
    const actifs = [...$('dep').querySelectorAll('a,button')].filter(elt => !elt.hidden),
      prem = actifs[0],
      z = actifs[actifs.length - 1];
    if (evt.shiftKey && document.activeElement === prem) {
      evt.preventDefault();
      z.focus();
    } else if (!evt.shiftKey && document.activeElement === z) {
      evt.preventDefault();
      prem.focus();
    }
  }
});
// liens qui gardent la position : page « Carte et étude » (#km=54.2) et autre langue (#km=54.2&vue=chase&sens=-1 ou #visite=3)
const garde = (sel, fait) =>
  document
    .querySelectorAll(sel)
    .forEach(lien_ =>
      lien_.addEventListener('click', () => (lien_.href = lien_.getAttribute('href').split('#')[0] + fait())),
    );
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
  const poursuite = lien.get('vue') === 'chase';
  voir(
    clamp(+lien.get('km') * 1000, 0, longLigne),
    poursuite ? 1 : undefined,
    poursuite ? 0 : undefined,
    0,
    poursuite ? 'chase' : 'heli',
  );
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
const QH = [1.75, 2, 2.3, 2.6, 3].map(dens => [dens, devicePixelRatio > 2 ? 2 : 4, 1, 3072]);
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
const qCfg = niv => {
  const [dens, ms, ao, om] = QT[niv];
  return [
    Math.min(dens, devicePixelRatio || 1, Math.max(1, Math.sqrt(6.2e6 / (innerWidth * innerHeight)))),
    ms,
    ao,
    om,
  ];
};
function niveau(niv) {
  const conf = qCfg(niv);
  qN = niv;
  qT = [];
  if (String(conf) === qK) return;
  qK = String(conf);
  qual.ms = conf[1];
  qual.ao = !!conf[2];
  shOn = !!conf[3];
  if (conf[3] && sun.shadow.mapSize.x !== conf[3]) {
    sun.shadow.mapSize.set(conf[3], conf[3]);
    sun.shadow.normalBias = (0.35 * conf[3]) / 2048;
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
  }
  rn.setPixelRatio(conf[0]);
  resize();
}
const qPas = delta => {
  let niv = qN + delta;
  while (niv > 0 && niv < QT.length - 1 && String(qCfg(niv)) === qK) niv += delta;
  return niv >= 0 && niv < QT.length && String(qCfg(niv)) !== qK ? niv : -1;
};
function qTic(raw, temps) {
  if (raw >= 250 || document.hidden) {
    qT = [];
    return;
  }
  qT.push(raw);
  if (qT.length < 45) return;
  const mediane = qT.sort((prem, suiv) => prem - suiv)[22],
    rate_ = qT.filter(duree => duree > 25).length / 45; // part d'images manquées : la médiane seule ne voit pas les saccades
  qT = [];
  qF = mediane;
  if (qV === 'b') return;
  if (qP && !q30) {
    if (mediane > 31 && mediane < 36) {
      if (++qP.k >= 3 || qPas(-1) < 0) {
        q30 = true;
        qC = 5;
        qB = 0;
        const avant = qP.n;
        qP = null;
        niveau(avant);
        return;
      }
    } else qP = null;
  } // trois baisses sans effet, cadence collée à 30 : c'est l'appareil qui la plafonne (économie d'énergie)
  if (mediane > (q30 ? 40 : 25) || (!q30 && rate_ > 0.25 && (qV === 'h' || qN > 3))) {
    qB = 0;
    const baisse = qPas(-1);
    if (baisse >= 0) {
      if (qH && qC === 5) qW *= 2;
      qC = qN - 1;
      qH = temps;
      if (!qP && mediane > 31 && mediane < 36) qP = { n: qN, k: 0 };
      niveau(baisse);
    }
  } else if (mediane < (q30 ? 36 : 19) && (q30 || rate_ < 0.1)) {
    if (q30 && mediane < 25) q30 = false;
    if (qC < 5 && temps - qH > qW) qC = 5;
    if (++qB >= 3) {
      qB = 0;
      const monte = qPas(1);
      if (monte >= 0 && monte <= qC) niveau(monte);
    }
  } else qB = 0;
}
const qSet = val => {
  qV = val;
  qC = 5;
  qB = 0;
  qP = null;
  qH = 0;
  qW = 9e4;
  q30 = false;
  QT = val === 'h' ? QH : QN;
  qR = -1;
  niveau(val === 'h' ? 4 : val === 'b' ? 1 : (navigator.hardwareConcurrency || 8) <= 2 ? 1 : TAC.matches ? 3 : 4);
};
{
  let val = 'a';
  try {
    val = localStorage.getItem('qualite') || 'a';
  } catch (err) {}
  $('qlt').value = val;
  qSet($('qlt').value || 'a');
  $('qlt').onchange = evt => {
    try {
      localStorage.setItem('qualite', evt.target.value);
    } catch (_) {}
    qSet(evt.target.value);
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
for (const nomEvt of [
  'pointerdown',
  'pointermove',
  'pointerup',
  'wheel',
  'keydown',
  'click',
  'input',
  'change',
  'resize',
])
  addEventListener(nomEvt, () => (geste = performance.now()), { capture: true, passive: true });
const loop = temps => {
  window.__noloop || requestAnimationFrame(loop);
  const avant = repos;
  repos = !play && vI < 0 && temps - geste > 1500;
  // image arrêtée : belle définition tout de suite ; au premier geste, retour au palier que l'appareil tient
  if (repos !== avant && qV !== 'b') {
    if (repos) {
      qR = qN;
      if (qN < 4) niveau(4);
    } else if (qR >= 0 && qR !== qN) niveau(qR);
  }
  if (repos && temps - last < 95) return;
  const raw = temps - last,
    dt = Math.min(raw / 1000 || 0, 0.1);
  last = temps;
  if (!repos && !avant) qTic(raw, temps); // les images espacées du repos ne disent rien de la cadence
  nImg++;
  frame(dt);
};
window.__noloop || requestAnimationFrame(loop);
// commandes pour les tests et les images (atelier.py)
window.__ride = {
  pas: frame,
  // contrôle : morceaux de route, talus ou pont dessinés dans le gabarit de la voie (±4,2 m, de 0,3 à 5,6 m au-dessus du rail)
  async gabarit(c0, c1) {
    const trouves = [];
    for (let ci = c0; ci < c1; ci++) {
      await ready(ci);
      const groupe = build(ci),
        origine = groupe.userData.o,
        vu = new Set();
      for (const objet of groupe.children) {
        if (objet.material !== matieres.bank && objet.material !== matieres.road && objet.material !== matieres.chem)
          continue;
        const positions = objet.geometry.attributes.position.array,
          idx = objet.geometry.index ? objet.geometry.index.array : null,
          nb = idx ? idx.length : positions.length / 3;
        for (let i = 0; i < nb; i += 3) {
          const [ia, ib, ic] = [0, 1, 2].map(coin => (idx ? idx[i + coin] : i + coin) * 3),
            taille = Math.max(
              ...[0, 2].map(
                axe =>
                  Math.max(positions[ia + axe], positions[ib + axe], positions[ic + axe]) -
                  Math.min(positions[ia + axe], positions[ib + axe], positions[ic + axe]),
              ),
            ),
            N_ = clamp(Math.ceil(taille / 1.5), 2, 40);
          // triangle loin de la voie : rien à vérifier
          const px = (positions[ia] + positions[ib] + positions[ic]) / 3 + origine.x,
            py = origine.y - (positions[ia + 2] + positions[ib + 2] + positions[ic + 2]) / 3;
          let s0 = (ci + 0.5) * CL,
            p0;
          for (let k = 0; k < 3; k++) {
            p0 = at(s0);
            s0 = clamp(s0 + (px - p0.x) * p0.hx + (py - p0.y) * p0.hy, 0, longLigne - 1);
          }
          p0 = at(s0);
          if (Math.hypot(px - p0.x, py - p0.y) > 6 + 1.5 * taille) continue;
          for (let pu = 0; pu <= N_; pu++)
            for (let pv = 0; pv <= N_ - pu; pv++) {
              const interp = axe =>
                  positions[ic + axe] +
                  ((positions[ia + axe] - positions[ic + axe]) * pu) / N_ +
                  ((positions[ib + axe] - positions[ic + axe]) * pv) / N_,
                x = interp(0) + origine.x,
                y = origine.y - interp(2),
                z = interp(1) + origine.z;
              let s = (ci + 0.5) * CL;
              for (let k = 0; k < 3; k++) {
                const pt = at(s);
                s = clamp(s + (x - pt.x) * pt.hx + (y - pt.y) * pt.hy, 0, longLigne - 1);
              }
              const pt = at(s);
              if (Math.hypot(x - pt.x, y - pt.y) < 4.2 && z > pt.z + 0.3 && z < pt.z + 5.6 && !inTun(s))
                vu.add(Math.round(s / 10) * 10);
            }
        }
      }
      kill(groupe);
      if (vu.size) trouves.push([ci, Math.min(...vu), Math.max(...vu), vu.size]);
    }
    return trouves;
  },
  joue: val => (play = !!val),
  async shot(s, plan, part) {
    depFerme(true);
    seek(s);
    if (mode !== 'cine') goCine(true);
    SEQ.fill(plan);
    sh_ = null;
    await pre(s);
    frame(0, true);
    sh_.t = wall - sh_.d * part;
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
  async go(s, vue, opts = {}) {
    depFerme(true);
    if (opts.dir && opts.dir !== DIR) sens(opts.dir, opts.dir > 0 ? 0 : 2);
    seek(s);
    if (vue) setCam(vue);
    if (opts.sea != null) {
      $('sea').value = opts.sea;
      $('sea').onchange({ target: $('sea') });
    }
    if (opts.h) {
      hour = opts.h;
      light();
    }
    if (opts.yaw) yaw = opts.yaw;
    if (opts.pit) pit = opts.pit;
    if (opts.z) zoom = opts.z;
    await pre(s);
    frame(0, true);
    frame(0, true);
  },
  S: () => marche,
  devers,
  rame: () =>
    train.userData.cars.slice(0, 11).map(voiture => [voiture.position.toArray(), voiture.quaternion.toArray()]),
  sim,
  info: () => rn.info.render,
};
})();
