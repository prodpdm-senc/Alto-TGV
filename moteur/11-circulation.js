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
