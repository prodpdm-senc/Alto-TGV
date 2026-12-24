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
