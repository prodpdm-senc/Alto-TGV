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
