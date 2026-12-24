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
