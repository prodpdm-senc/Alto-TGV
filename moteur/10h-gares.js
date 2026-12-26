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
