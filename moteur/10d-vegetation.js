// ---------- tronçons : végétation, cultures et clôtures ----------
// arbres
function decorArbres(decor) {
  const { s0, s1, rd, inst, put, hat, cell, ck } = decor;
  const ag = AG.p.filter(passage => passage.s > s0 - 40 && passage.s < s1 + 40);
  for (const passage of ag)
    for (const sd of [-1, 1])
      for (let dec = 0, portee = passage.k === 'p' ? passage.e[sd < 0 ? 0 : 1] + 8 : 60; dec < portee; dec += 6)
        for (let ds = passage.k === 'p' ? -24 : -6; ds <= 24 && (passage.k === 'p' || ds <= 6); ds += 6) {
          const pt = at(clamp(passage.s + ds, 0, longLigne), sd * dec);
          cell.add(ck(pt.x, pt.y));
        }
  const yq = NF.eq.filter(equip => equip[0] < 4 && equip[1] > s0 - 40 && equip[1] < s1 + 40),
    tr = [[], []];
  for (let rang = (s0 / 8) | 0; rang < ((s1 / 8) | 0); rang++) {
    const canopee = CD.get((rang / 2500) | 0);
    if (!canopee || !canopee.d) continue;
    const base = (rang % 2500) * 200;
    if (rang % 2500 >= canopee.H) continue;
    for (let col_ = 0; col_ < 200; col_++) {
      const val = canopee.d[base + col_];
      if (!val) continue;
      const oc = col_ * 8 - 796,
        ab = Math.abs(oc);
      if (ab < 22 && !inTun(rang * 8)) continue;
      const chance = ab < 170 ? 1 : ab < 400 ? 0.42 : 0.2;
      if (rd() > chance) continue;
      const s = rang * 8 + rd() * 8,
        off = oc + (rd() - 0.5) * 7;
      if (
        s < s0 ||
        s >= s1 ||
        (s >= V0 && off > eV(s)[0] - 7 && off < eV(s)[1] + 7) ||
        ag.some(
          passage =>
            Math.abs(s - passage.s) < (passage.k === 'p' ? 30 : 9) &&
            ab < (passage.k === 'p' ? Math.max(...passage.e) + 12 : 62),
        ) ||
        (ab < 33 && AG.ch[Math.round(s / DS)] > 0) ||
        yq.some(
          equip =>
            Math.abs(s - equip[1]) < (equip[0] === 1 ? 37 : 14) &&
            Math.abs(off - equip[2] * (equip[0] === 1 ? 62 : 26)) < (equip[0] === 1 ? 28 : 12),
        )
      )
        continue;
      tr[val >> 6].push([
        s,
        off,
        (val & 63) * 0.75 * (0.86 + 0.24 * rd()),
        chance === 1 ? 1 : chance > 0.3 ? 1.35 : 1.75,
        rd(),
        rd(),
      ]);
    }
  }
  for (let i = 0; i < (season === 2 ? 700 : 950); i++) {
    const s = s0 + rd() * (s1 - s0),
      off = (rd() < 0.5 ? -1 : 1) * (800 + 1900 * rd()),
      pt = at(s, off);
    const classe = cls(pt.x, pt.y);
    if (classe === 1 || ((classe === 2 || classe === 4) && rd() < 0.1))
      tr[rd() < 0.25 ? 1 : 0].push([s, off, 9 + rd() * 8, classe === 1 ? 2.1 : 1.1, rd(), rd()]);
  }
  const AU = ['#c4622a', '#d89a3a', '#b84a26', '#d6b04a', '#a39a48', '#8a9446', '#75883f', '#b07a3a', '#98a04c'],
    SM = ['#4d7a34', '#5b8740', '#6a9148', '#446f32'],
    WI = ['#c9c0b6', '#b9b0a7', '#d5cdc4'],
    CO = season === 2 ? ['#5f7a6a', '#7d9487', '#4b6555'] : ['#33573a', '#2b4d33', '#3f6340'],
    pal = season === 0 ? SM : season === 1 ? AU : WI;
  // trois bandes (près de la voie, gauche, droite) : les arbres lointains sortent du calcul des ombres
  for (const [conifere, bande] of [0, 1].flatMap(conifere => [0, -1, 1].map(bande => [conifere, bande]))) {
    const L0 = tr[conifere].filter(arbre => (Math.abs(arbre[1]) < 400 ? 0 : Math.sign(arbre[1])) === bande),
      lot = inst(
        conifere ? gTc : gTr,
        conifere ? matieres.con2 : matieres.tree,
        L0.length,
        (i, objet) => {
          const arbre = L0[i];
          put(objet, arbre[0], arbre[1], hat(arbre[0], arbre[1]) - 0.25);
          objet.rotation.y = arbre[4] * 6.28;
          const larg = arbre[2] * (conifere ? 0.82 : 1.02) * arbre[3] * (0.85 + 0.3 * arbre[5]);
          objet.scale.set(larg, arbre[2] * (conifere ? 1.05 : 1.04), larg);
        },
        i =>
          col
            .set(conifere ? CO[(L0[i][5] * 3) | 0] : pal[(L0[i][5] * pal.length) | 0])
            .multiplyScalar((conifere ? 2.3 : 1.75) + 0.5 * L0[i][4]),
      );
    if (lot) lot.castShadow = true;
  }
}

// ne garde que les massifs d’au moins 20 m de large
function gardeMassifs(nS, plants, at_) {
  const garde = new Uint8Array(plants.length),
    K_ = plants.slice();
  for (let i = 0; i < nS; i++)
    for (let j = 0; j < 200; j++) {
      let ok = 1;
      for (let di = -2; di <= 2 && ok; di++)
        for (let dj = -2; dj <= 2; dj++) {
          const ii = i + di,
            jj = j + dj;
          // au bout du tronçon, on suppose que le champ continue
          if (jj < 0 || jj > 199 || (ii >= 0 && ii < nS && !K_[at_(ii, jj)])) {
            ok = 0;
            break;
          }
        }
      if (ok)
        for (let di = -2; di <= 2; di++)
          for (let dj = -2; dj <= 2; dj++) if (i + di >= 0 && i + di < nS) garde[at_(i + di, j + dj)] = 1;
    }
  for (let k = 0; k < plants.length; k++) if (!garde[k]) plants[k] = 0;
}
// maïs debout et balles de foin
function decorCultures(decor) {
  const { s0, s1, org, rd, add, inst, put, mkG, tM_, hat, cell, ck } = decor;
  // cultures debout : maïs (2,3 m) en été, et champs non récoltés en automne ; balles de foin
  if (tM_ !== terrM && season !== 2) {
    const C0 = -400,
      nS = Math.round((s1 - s0) / 4),
      plants = new Uint8Array((nS + 2) * 202),
      at_ = (i, j) => (i + 1) * 202 + j + 1,
      pts = [],
      Uv = [],
      idx = [],
      H_ = 2.3,
      bal = [];
    for (let i = 0; i < nS; i++)
      for (let j = 0; j < 200; j++) {
        const s = s0 + i * 4 + 2,
          dec = C0 + j * 4 + 2,
          [ty, an, id] = cult(s, dec);
        if (Math.abs(dec) < 31 || (ty !== 1 && ty !== 3) || repli(s, dec)) continue;
        const pt = at(s, dec);
        if (cell.has(ck(pt.x, pt.y))) continue;
        if (ty === 1 && (season === 0 || id % 5 < 2)) plants[at_(i, j)] = 1 + an;
        else if (ty === 3 && id % 3 === 0 && rd() < 0.006) bal.push([s, dec, an]);
      }
    // on ne garde que les massifs d'au moins 20 m de large : pas de languettes le long des haies et des fossés
    {
      gardeMassifs(nS, plants, at_);
    }
    // les coins de cases glissent de 1 m pour adoucir les lisières en biais
    const gl = (i, j) => {
        if (i <= 0 || i >= nS) return [0, 0];
        const voisins = [
            plants[at_(i - 1, j - 1)],
            plants[at_(i - 1, j)],
            plants[at_(i, j - 1)],
            plants[at_(i, j)],
          ].map(val => (val ? 1 : 0)),
          nb = voisins[0] + voisins[1] + voisins[2] + voisins[3];
        if (nb !== 1 && nb !== 3) return [0, 0];
        const coin = voisins.indexOf(nb === 1 ? 1 : 0);
        return [coin > 1 ? 1 : -1, coin & 1 ? 1 : -1];
      },
      sommet = (i, j, dh, tu, tv_) => {
        const [gi, gj] = gl(i, j),
          s = clamp(s0 + i * 4 + gi, s0, s1 - 0.01),
          dec = C0 + j * 4 + gj,
          pt = at(s, dec);
        pts.push(pt.x - org.x, hat(s, dec) + dh - org.z, -(pt.y - org.y));
        Uv.push(tu, tv_);
        return pts.length / 3 - 1;
      },
      face = (s1_, s2_, s3_, s4_) => idx.push(s1_, s2_, s3_, s1_, s3_, s4_);
    // dessus, en blocs de 16 m quand c'est plein
    for (let i = 0; i < nS; i += 4)
      for (let j = 0; j < 200; j += 4) {
        let pleins = 0;
        const m1 = Math.min(4, nS - i);
        for (let di = 0; di < m1; di++) for (let dj = 0; dj < 4; dj++) if (plants[at_(i + di, j + dj)]) pleins++;
        if (!pleins) continue;
        const sq = (i0, j0, ni, nj) => {
          const rang = -(plants[at_(i0, j0)] || 1);
          face(
            sommet(i0, j0, H_ - 0.25, rang, 0),
            sommet(i0 + ni, j0, H_ - 0.25, rang, 0),
            sommet(i0 + ni, j0 + nj, H_ - 0.25, rang, 0),
            sommet(i0, j0 + nj, H_ - 0.25, rang, 0),
          );
        };
        if (pleins === 4 * m1) sq(i, j, m1, 4);
        else
          for (let di = 0; di < m1; di++)
            for (let dj = 0; dj < 4; dj++) if (plants[at_(i + di, j + dj)]) sq(i + di, j + dj, 1, 1);
      }
    // lisières
    for (let i = 0; i < nS; i++)
      for (let j = 0; j < 200; j++) {
        if (!plants[at_(i, j)]) continue;
        const alterne = (i + j) % 2;
        for (const [di, dj, i0, j0, i1, j1] of [
          [-1, 0, 0, 0, 0, 1],
          [1, 0, 1, 0, 1, 1],
          [0, -1, 0, 0, 1, 0],
          [0, 1, 0, 1, 1, 1],
        ]) {
          if (plants[at_(i + di, j + dj)] || (di && (i + di < 0 || i + di >= nS))) continue;
          face(
            sommet(i + i0, j + j0, -0.1, alterne, 0),
            sommet(i + i1, j + j1, -0.1, alterne + 1, 0),
            sommet(i + i1, j + j1, H_, alterne + 1, 1),
            sommet(i + i0, j + j0, H_, alterne, 1),
          );
        }
      }
    if (idx.length) {
      const geo = mkG(pts, idx);
      geo.setAttribute('uv', new T3.Float32BufferAttribute(Uv, 2));
      const normales = geo.attributes.normal;
      for (let i = 0; i < normales.count; i++) normales.setXYZ(i, 0, 1, 0);
      const maille = add(geo, season === 0 ? matieres.maisE : matieres.maisA);
      maille.castShadow = true;
    }
    const lot = inst(gBal, matieres.balle, bal.length, (i, objet) => {
      const balle = bal[i];
      put(objet, balle[0], balle[1], hat(balle[0], balle[1]) + 0.72);
      objet.rotation.y = (balle[2] * Math.PI) / 180 + balle[0];
      objet.scale.set(1, 1, 1);
    });
    if (lot) lot.castShadow = lot.receiveShadow = true;
  }
}

// clôture d’emprise et herbes hautes
function decorClotures(decor) {
  const { s0, s1, org, rd, add, inst, put, mkG, hat, cell, ck } = decor;
  // clôture d'emprise et herbes hautes
  {
    const free = (s, dec) => {
        if (
          inTun(s) ||
          isVia(s) ||
          (s > LAV - 40 && s < LGN.tranchee) ||
          NF.mw[clamp(Math.round(s / DS), 0, nbPts - 1)] & (dec < 0 ? 1 : 2) ||
          s < LGN.galerie ||
          s > longLigne - 400 ||
          (s >= V0 && dec > eV(s)[0] - 5 && dec < eV(s)[1] + 5)
        )
          return false;
        const pt = at(s, dec);
        return !cell.has(ck(pt.x, pt.y)) && cls(pt.x, pt.y) !== 5;
      },
      FO = 17.5,
      ps = [],
      fp = [],
      fu = [],
      fi = [];
    for (const sd of [-1, 1]) {
      let pv = null;
      for (let s = s0; s <= s1 - 0.01 + 3.99; s += 4) {
        const sBorne = Math.min(s, s1 - 0.01),
          ok = free(sBorne, sd * FO),
          pt = at(sBorne, sd * FO),
          sol = hat(sBorne, sd * FO);
        if (ok) {
          ps.push([sBorne, sd * FO, sol]);
          const base = fp.length / 3;
          fp.push(pt.x - org.x, sol + 0.08 - org.z, -(pt.y - org.y), pt.x - org.x, sol + 1.95 - org.z, -(pt.y - org.y));
          fu.push(s / 2.2, 0, s / 2.2, 1);
          if (pv !== null) fi.push(pv, base, pv + 1, pv + 1, base, base + 1);
          pv = base;
        } else pv = null;
      }
    }
    const po = inst(box(0.1, 2.1, 0.1, 0, 1.05, 0), matieres.post, ps.length, (i, objet) =>
      put(objet, ps[i][0], ps[i][1], ps[i][2]),
    );
    if (po) po.userData.loin = 2600; // plus loin, moins d'un demi-pixel
    if (fi.length) {
      const geo = mkG(fp, fi);
      geo.setAttribute('uv', new T3.Float32BufferAttribute(fu, 2));
      add(geo, matieres.fen).castShadow = false;
    }
    const hb = [];
    for (let i = 0; i < 2200; i++) {
      const s = s0 + rd() * (s1 - s0),
        dec = (rd() < 0.5 ? -1 : 1) * (10.8 + 28 * Math.pow(rd(), 1.3)),
        classe = (() => {
          const pt = at(s, dec);
          return cls(pt.x, pt.y);
        })();
      if (!free(s, dec) || (classe === 4 && rd() < 0.75) || (classe === 3 && Math.abs(dec) > 19)) continue;
      hb.push([s, dec, 0.3 + rd() * 0.5, rd()]);
    }
    const HC_ =
      season === 0
        ? ['#6f9440', '#87a350', '#5d8238', '#a3a75a']
        : season === 1
          ? ['#a3966a', '#8c8658', '#b3a071', '#77784c']
          : ['#c9b78e', '#b8a67e', '#d6c8a4', '#a5946e'];
    const lot = inst(
      gTc,
      matieres.herb,
      season === 2 ? (hb.length * 0.35) | 0 : hb.length,
      (i, objet) => {
        const touffe = hb[i];
        put(objet, touffe[0], touffe[1], hat(touffe[0], touffe[1]) - 0.05);
        objet.rotation.y = touffe[3] * 6.28;
        objet.scale.set(touffe[2] * 1.7, touffe[2], touffe[2] * 1.7);
      },
      i => col.set(HC_[(hb[i][3] * 4) | 0]).multiplyScalar(1.25),
    );
    if (lot) {
      lot.receiveShadow = true;
      lot.userData.loin = 2600;
    }
  }
}
