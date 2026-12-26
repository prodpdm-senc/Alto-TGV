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
