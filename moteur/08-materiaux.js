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
