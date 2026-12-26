// ---------- tronçons : voie, ouvrages et tunnel ----------
// ballast et rails des deux voies
function decorVoie(decor) {
  const { s0, s1, org, add } = decor;
  // voie
  const tI = s0 < LAV - 20 && s1 > TM,
    tA = Math.max(s0, TM),
    tB = Math.min(s1, LAV - 20);
  if (s0 >= V0) {
    CAB.reseau.voies(decor);
    return void Object.assign(decor, { tI, tA, tB });
  }
  const rails = [];
  for (const oo of [-2.25, 2.25]) {
    add(
      sweep(
        [
          [-2.7, -0.55],
          [-1.75, -0.2],
          [1.75, -0.2],
          [2.7, -0.55],
        ],
        s0,
        s1,
        12.5,
        org,
        oo,
        [0, 0.12, 0.88, 1],
        true,
      ),
      matieres.bal,
    );
    for (const file of [-0.75, 0.75])
      rails.push(
        sweep(
          [
            [file - 0.045, -0.2],
            [file - 0.045, 0],
            [file + 0.045, 0],
            [file + 0.045, -0.2],
          ],
          s0,
          s1,
          12.5,
          org,
          oo,
          null,
          true,
        ),
      );
  }
  add(merge(rails), matieres.rail);
  Object.assign(decor, { tI, tA, tB });
}

// tabliers, piles et chevêtres
function decorViaducs(decor) {
  const { s0, s1, org, R2, add, inst, put, hat } = decor;
  if (s0 >= V0) return void CAB.reseau.ponts(decor);
  // viaducs
  let a0 = -1;
  for (let i = 0; i <= R2; i++) {
    const viaduc = i < R2 && isVia(s0 + i * DS);
    if (viaduc && a0 < 0) a0 = i;
    if (!viaduc && a0 >= 0) {
      const sDeb = s0 + a0 * DS,
        sFin = s0 + i * DS;
      add(
        sweep(
          sDeb < 1000
            ? [
                [-6.6, 0.75],
                [-6.6, -1.5],
                [6.6, -1.5],
                [6.6, 0.75],
                [6.3, 0.75],
                [6.3, -0.6],
                [-6.3, -0.6],
                [-6.3, 0.75],
                [-6.6, 0.75],
              ]
            : [
                [-6.7, 0.75],
                [-6.7, -0.75],
                [-6.2, -1.05],
                [-3.3, -1.35],
                [-2.5, -3.4],
                [2.5, -3.4],
                [3.3, -1.35],
                [6.2, -1.05],
                [6.7, -0.75],
                [6.7, 0.75],
                [6.4, 0.75],
                [6.4, -0.6],
                [-6.4, -0.6],
                [-6.4, 0.75],
                [-6.7, 0.75],
              ],
          sDeb,
          sFin,
          12.5,
          org,
          0,
        ),
        matieres.via,
      );
      a0 = -1;
    }
  }
  {
    const pl = NF.pi.filter(pile => pile[0] >= s0 && pile[0] < s1),
      ce = pl.filter(pile => !pile[1]),
      po = pl.filter(pile => pile[1]),
      un = s => (s < LGN.galerie ? 1.5 : 3.4),
      bas = (s, dec) => Math.min(hat(s, dec), at(s).z - 3) - 1.5;
    inst(gSh, matieres.via, ce.length, (i, objet) => {
      const s = ce[i][0],
        haut = at(s).z - un(s) - 1.5,
        pied = bas(s, 0);
      put(objet, s, 0, pied);
      objet.scale.set(s < LGN.galerie ? 1.7 : 1, haut - pied, 1);
    });
    inst(gCap, matieres.via, ce.length, (i, objet) => {
      const s = ce[i][0];
      put(objet, s, 0, at(s).z - un(s) - 1.5);
      objet.scale.set(s < LGN.galerie ? 1.5 : 1, 1, 1);
    });
    inst(box(6.4, 1.2, 4.2, 0, -0.2, 0), matieres.conD, ce.length, (i, objet) =>
      put(objet, ce[i][0], 0, hat(ce[i][0], 0) - 0.2),
    );
    inst(box(1, 1.9, 2.6, 0, -0.95, 0), matieres.via, po.length, (i, objet) => {
      const [s, gauche, droite] = po[i];
      put(objet, s, (gauche + droite) / 2, at(s).z - un(s) - 0.12);
      objet.scale.set(droite - gauche + 2.6, 1, 1);
    });
    inst(box(2, 1, 2.2, 0, 0.5, 0), matieres.via, po.length * 2, (i, objet) => {
      const pile = po[i >> 1],
        s = pile[0],
        dec = pile[1 + (i & 1)],
        pied = bas(s, dec),
        haut = at(s).z - un(s) - 2;
      put(objet, s, dec, pied);
      objet.scale.set(1, haut - pied, 1);
    });
  }
}

// mâts et fils
function decorCatenaire(decor) {
  const { s0, s1, g: groupe, org, inst, put } = decor;
  if (s0 >= V0) return void CAB.reseau.fils(decor);
  // caténaire
  const ms = [];
  for (let s = Math.ceil(s0 / 50) * 50; s < s1; s += 50)
    if (!(s > TM - 4 && s < LAV) && !(pli(s) > LS - 175 && pli(s) < LE + 190)) {
      let sMat = s;
      for (const [sObst, demi] of NF.ov)
        if (Math.abs(sMat - sObst) < demi + 3) sMat = sMat < sObst ? sObst - demi - 3 : sObst + demi + 3;
      ms.push(sMat);
    }
  inst(gMast, matieres.mast, ms.length * 2, (i, objet) => {
    const s = ms[i >> 1],
      cote = i & 1 ? 1 : -1;
    put(objet, s, cote * 5.9, at(s).z);
    if (cote < 0) objet.rotation.y += Math.PI;
  });
  // fil au-dessus de l'axe incliné de la voie, là où le pantographe le touche
  const wr = [],
    fil = (sFil, dec, dh) => {
      const pente = devers(sFil);
      return at(sFil, dec - pente * dh, dh + Math.abs(pente) * 0.75);
    };
  for (let s = s0; s < s1; s += 12.5) {
    if (s > TM && s < LAV) continue;
    const sSuiv = Math.min(s + 12.5, s1),
      sag = sFil => 6.95 - 0.85 * Math.sin(Math.PI * ((sFil % 50) / 50));
    for (const oo of [-2.25, 2.25])
      for (const hauteur of [() => 5.4, sag])
        for (const sFil of [s, sSuiv]) {
          const pt = fil(sFil, oo, hauteur(sFil === s1 && hauteur !== sag ? 0 : sFil));
          wr.push(pt.x - org.x, pt.z - org.z, -(pt.y - org.y));
        }
    for (const oo of [-2.25, 2.25])
      for (const sFil of [s + 3, s + 9.2])
        if (sFil < s1)
          for (const z of [5.4, sag(sFil)]) {
            const pt = fil(sFil, oo, z);
            wr.push(pt.x - org.x, pt.z - org.z, -(pt.y - org.y));
          }
    if (!(pli(s) > LS - 175 && pli(s) < LE + 190))
      for (const oo of [-6.2, 6.2])
        for (const sFil of [s, sSuiv]) {
          const pt = at(sFil, oo, 7.55 - 0.35 * Math.sin(Math.PI * ((sFil % 50) / 50)));
          wr.push(pt.x - org.x, pt.z - org.z, -(pt.y - org.y));
        }
  }
  if (wr.length) {
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(wr, 3));
    groupe.add(new T3.LineSegments(geo, matieres.wire));
  }
}

// tube du tunnel et ses lampes
function decorTunnel(decor) {
  const { org, add, inst, put, tI, tA, tB } = decor;
  // tunnel (tube de la voie de droite)
  if (tI && tB > tA) {
    const pr = [];
    for (let i = 0; i <= 18; i++) {
      const angle = -Math.PI / 2 + (i / 18) * 2 * Math.PI;
      pr.push([Math.cos(angle) * 5.9, 2.9 + Math.sin(angle) * 4.1]);
    }
    const maille = add(sweep(pr, tA, tB, 12.5, org, 0), matieres.tun);
    maille.material.side = T3.DoubleSide;
    const nL = Math.floor((tB - tA) / 20);
    inst(box(0.12, 0.16, 2.2), matieres.lamp, nL * 2, (i, objet) => {
      const s = tA + (i >> 1) * 20 + 4,
        x = i & 1 ? 1 : -1;
      put(objet, s, x * 5.1, at(s).z + 4.1);
    });
  }
}

// piles et chevêtres des ponts-routes
function pilesRoutes(ci, org, inst) {
  const bp = NF.bp.filter(pile => pile[6] === ci);
  inst(box(1.5, 1, 0.9, 0, 0.5, 0), matieres.via, bp.length, (i, objet) => {
    const pile = bp[i];
    objet.position.set(pile[0] - org.x, pile[3] - 1 - org.z, -(pile[1] - org.y));
    objet.rotation.set(0, (pile[4] * Math.PI) / 180 + Math.PI / 2, 0);
    objet.scale.set(pile[5] > 9 ? Math.min(pile[5] / 3, 4) : 1, pile[2] - pile[3] + 1, 1);
  });
  inst(box(1, 0.9, 1.3, 0, -0.45, 0), matieres.via, bp.length, (i, objet) => {
    const pile = bp[i];
    objet.position.set(pile[0] - org.x, pile[2] + 0.02 - org.z, -(pile[1] - org.y));
    objet.rotation.set(0, (pile[4] * Math.PI) / 180 + Math.PI / 2, 0);
    objet.scale.set(pile[5] - 0.6, 1, 1);
  });
}
// caniveaux, murs, écrans acoustiques et piles des ponts-routes
function decorPlateforme(decor) {
  const { ci, s0, s1, org, add, inst, put, runs, strip } = decor;
  if (s0 >= V0) return pilesRoutes(ci, org, inst);
  // ---------- ouvrages et équipements ----------
  const op_ = [];
  {
    let sLibre = s0;
    for (const [sDeb, sFin] of [[TM, LAV - 20], ...GI.map(g => [LS - 175 + g.dg, LE + 190 + g.dg])]) {
      if (s1 <= sDeb || s0 >= sFin) continue;
      if (sDeb > sLibre) op_.push([sLibre, sDeb]);
      sLibre = Math.max(sLibre, sFin);
    }
    if (sLibre < s1) op_.push([sLibre, s1]);
  }
  for (const [sDeb, sFin] of op_) {
    if (sFin - sDeb < 1) continue;
    for (const sd of [-1, 1]) {
      add(
        sweep(
          [
            [sd * 4.85, -0.75],
            [sd * 4.85, -0.42],
            [sd * 5.4, -0.42],
            [sd * 5.4, -0.75],
          ],
          sDeb,
          sFin,
          12.5,
          org,
          0,
        ),
        matieres.via,
      );
    }
    add(
      strip(sDeb, sFin, 12.5, s => {
        const demi = isVia(s) ? 6.3 : 6.75,
          z = at(s).z - (isVia(s) ? 0.57 : 0.8);
        return [
          [-demi, z],
          [demi, z],
        ];
      }),
      matieres.grav,
    );
  }
  for (const bit of [1, 2]) {
    const sd = bit === 1 ? -1 : 1;
    runs(NF.mw, bit, (sDeb, sFin) =>
      add(
        strip(sDeb, sFin, 6.25, s => {
          const plate = at(s).z - 0.9,
            gd = gnd(s, sd * 10),
            up = gd > plate,
            zt = up ? gd + 0.9 : plate + 1;
          return up
            ? [
                [sd * 7, plate - 0.4],
                [sd * 7, zt],
                [sd * 7.4, zt],
                [sd * 7.4, gd - 0.1],
                [sd * 10.2, gd - 0.1],
              ]
            : [
                [sd * 6.7, plate - 0.1],
                [sd * 6.7, zt],
                [sd * 7.1, zt],
                [sd * 7.1, Math.min(gd, gnd(s, sd * 7)) - 1.2],
              ];
        }),
        matieres.wall,
      ),
    );
    runs(NF.ac, bit, (sDeb, sFin) => {
      const decEcran = s => sd * (isVia(s) ? 6.75 : 7.35);
      add(
        strip(sDeb, sFin, 6.25, s => {
          const z = at(s).z,
            dec = decEcran(s);
          return [
            [dec, z - 1.2],
            [dec, z + 2.2],
            [dec + sd * 0.14, z + 2.2],
            [dec + sd * 0.14, z - 1.6],
          ];
        }),
        matieres.acou,
      );
      const nb = Math.floor((sFin - sDeb) / 4) + 1;
      inst(box(0.22, 3.7, 0.3, 0, 0.5, 0), matieres.mast, nb, (i, objet) =>
        put(objet, sDeb + i * 4, decEcran(sDeb + i * 4) + sd * 0.06, at(sDeb + i * 4).z),
      );
    });
  }
  {
    pilesRoutes(ci, org, inst);
  }
  if (LAV - 45 >= s0 && LAV - 45 < s1)
    add(
      strip(LAV - 46, LAV - 20, 6.5, s => {
        const z = Math.max(gnd(LAV - 45, -12), gnd(LAV - 45, 12), at(LAV - 20).z + 7.6) + 0.1;
        return [
          [-13.5, z - 2.5],
          [-13.5, z],
          [13.5, z],
          [13.5, z - 2.5],
        ];
      }),
      matieres.via,
    );
}

// galerie d’entrée du tunnel à Montréal
function decorGalerieMontreal(decor) {
  const { s0, s1, org, add, inst, put } = decor;
  // Montréal : galerie de béton entre le portail et la Place Bonaventure, posée sur le viaduc
  if (s0 < LGN.galerie && s1 > TM) {
    const sDeb = Math.max(s0, TM),
      sFin = Math.min(s1, LGN.galerie),
      co = [
        [-7.4, -1.6],
        [-7.4, 9.2],
        [7.4, 9.2],
        [7.4, -1.6],
      ];
    add(sweep(co, sDeb, sFin, 6, org, 0), matieres.via).castShadow = true;
    const nv = Math.floor((sFin - sDeb) / 6);
    // nervures des parois et rive du toit
    const nq = inst(box(0.5, 10.4, 0.9, 0, 5.2, 0), matieres.via, nv * 2, (i, objet) => {
      const s = sDeb + 3 + (i >> 1) * 6;
      put(objet, s, i & 1 ? 7.6 : -7.6, at(s).z - 1.5);
    });
    if (nq) nq.castShadow = true;
    for (const sd of [-1, 1])
      add(
        sweep(
          [
            [sd * 7.2, 9.2],
            [sd * 7.2, 10],
            [sd * 7.9, 10],
            [sd * 7.9, 8.8],
            [sd * 7.2, 8.8],
          ],
          sDeb,
          sFin,
          6,
          org,
          0,
        ),
        matieres.conD,
      );
  }
}

// portails du tunnel
function decorPortails(decor) {
  const { s0, s1, g: groupe, org, add, put } = decor;
  // portails du tunnel
  for (const [sPort, dr] of [
    [TM, -1],
    [LAV - 20, 1],
  ])
    if (sPort >= s0 && sPort < s1) {
      const forme = new T3.Shape();
      forme.moveTo(-7.4, -1.6);
      forme.lineTo(7.4, -1.6);
      forme.lineTo(7.4, 8.9);
      forme.lineTo(-7.4, 8.9);
      forme.lineTo(-7.4, -1.6);
      const trou_ = new T3.Path();
      for (let i = 0; i <= 28; i++) {
        const angle = -Math.PI / 2 + (i / 28) * 2 * Math.PI;
        trou_[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * 5.85, Math.max(2.9 + Math.sin(angle) * 4.05, -1));
      }
      forme.holes.push(trou_);
      const maille = add(new T3.ExtrudeGeometry(forme, { depth: 1.2, bevelEnabled: false }), matieres.via),
        maille2 = add(
          new T3.ExtrudeGeometry(
            (() => {
              const forme = new T3.Shape();
              forme.moveTo(-8, 0);
              forme.lineTo(8, 0);
              forme.lineTo(8, 0.5);
              forme.lineTo(-8, 0.5);
              return forme;
            })(),
            { depth: 1.9, bevelEnabled: false },
          ),
          matieres.conD,
        );
      put(maille, sPort + (dr > 0 ? -0.6 : 0.6), 0, at(sPort).z);
      put(maille2, sPort + (dr > 0 ? -0.4 : 0.4), 0, at(sPort).z + 8.9);
    }
  if (CAB) CAB.voie(add, s0, s1, org, groupe);
}

// panneaux ETCS et points kilométriques
function decorReperes(decor) {
  const { s0, s1, g: groupe, org, add, put } = decor;
  // panneaux ETCS et points kilométriques
  for (let k = Math.ceil(s0 / 1000); k * 1000 < s1; k++) {
    const s = k * 1000 + 13;
    if (s < LGN.bornes || (s > TM && s < LAV) || (pli(s) > LS - 175 && pli(s) < LE + 190) || s >= s1) continue;
    const z = at(s).z;
    for (const sd of [-1, 1]) {
      const pt = put(new T3.Object3D(), s, bordV(s, sd, isVia(s) ? 6.05 : 6.4), z - 0.8),
        maille = add(box(0.09, 2.3, 0.09, 0, 1.15, 0), matieres.mast);
      maille.position.copy({ x: pt.x - org.x, y: z - 0.8 - org.z, z: -(pt.y - org.y) });
      if (CAB && k % 2) {
        groupe.remove(maille); // les repères TVM les remplacent
        maille.geometry.dispose();
      } else if (k % 2) {
        const maille = new T3.Mesh(gEt, matieres.etcs);
        maille.position.set(pt.x - org.x, z + 1.6 - org.z, -(pt.y - org.y));
        maille.rotation.y = -Math.atan2(pt.hx, pt.hy) + (sd > 0 ? 0 : Math.PI);
        groupe.add(maille);
      } else {
        const maille = new T3.Mesh(gPk, pkM(k));
        maille.position.set(pt.x - org.x, z + 1.5 - org.z, -(pt.y - org.y));
        maille.rotation.y = -Math.atan2(pt.hx, pt.hy) + (sd > 0 ? 0 : Math.PI);
        groupe.add(maille);
      }
    }
  }
}
