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
