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
