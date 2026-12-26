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
