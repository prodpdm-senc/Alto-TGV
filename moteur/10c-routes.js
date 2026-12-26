// piles des longs ponts en biais, emprise à garder sans arbres et lampadaires
function abordsRoute({ cell, ck, stH, lam_, quad, q: route, hw, pv, i, dx, dy, x, y, h: alt, ab, cur_, ms }) {
  const sl = route.d[i] - route.d[i - 1];
  // piles des longs ponts en biais, hors de la plateforme
  if (
    cur_.dk &&
    pv.dk &&
    ab < 150 &&
    ab > HW(route.s[i]) + 2.5 &&
    alt - route.g[i] > 3 &&
    ms > 30000 &&
    Math.floor(route.d[i] / 27) > Math.floor(route.d[i - 1] / 27)
  ) {
    const coins = [-1, 1].flatMap(cu =>
      [-1, 1].map(cv => [x + dy * cu * hw * 0.6 + dx * cv * cu * 0.6, y - dx * cu * hw * 0.6 + dy * cv * cu * 0.6]),
    );
    for (let j = 0; j < 4; j++) {
      const cA = coins[j],
        cB = coins[(j + 1) % 4];
      quad(
        [...cA, alt - 1.2],
        [...cB, alt - 1.2],
        [...cB, route.g[i] - 0.6],
        [...cA, route.g[i] - 0.6],
        [0.5, 0.48, 0.44],
      );
    }
  }
  if (Math.min(ab, pv.ab) < 1600)
    for (let dist = 0; dist < sl; dist += 6) {
      const part = dist / sl,
        px = mix(pv.x, x, part),
        Yy = mix(pv.y, y, part);
      for (let dec = -hw - 4; dec <= hw + 4; dec += 6) cell.add(ck(px + dy * dec, Yy - dx * dec));
    }
  if (route.k >= 3 && Math.min(ab, pv.ab) < 1300) stH.push([route, i - 1, sl, dx, dy]);
  if (
    route.k === 0 &&
    ab < 420 &&
    ab > hw + 12 &&
    LGN.eclaire(ms) &&
    Math.floor(route.d[i] / 55) > Math.floor(route.d[i - 1] / 55)
  )
    lam_.push([x + dy * (hw + 1), y - dx * (hw + 1), alt, Math.atan2(dy, dx)]);
}
// ---------- tronçons : routes ----------
// chaussées, talus et ponts-routes
function* decorRoutes(decor) {
  const { ci, org, add, mkG } = decor;
  // routes
  const cell = new Set(),
    ck = (x, y) => ((x / 8) | 0) * 1e6 + (((y + 5e4) / 8) | 0),
    rp = [],
    ru = [],
    rx = [],
    bp = [],
    bc = [],
    bx = [],
    stH = [],
    lam_ = [],
    pr_ = rIdx.get(ci) || [];
  const quad = (p1, p2, C_, p4, coul) => {
      const base = bp.length / 3;
      for (const coin of [p1, p2, C_, p4]) {
        bp.push(coin[0] - org.x, coin[2] - org.z, -(coin[1] - org.y));
        bc.push(coul[0], coul[1], coul[2]);
      }
      bx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    },
    gc = season === 2 ? [0.62, 0.66, 0.7] : season === 1 ? [0.092, 0.102, 0.042] : [0.072, 0.098, 0.038],
    cc = [0.55, 0.53, 0.49];
  for (const [route, iDeb, iFin] of pr_) {
    rH(route, iDeb, iFin);
    const larg = RW[route.ty],
      hw = larg / 2,
      u0 = (route.ty * 128 + 4) / 1024,
      u1 = (route.ty * 128 + 124) / 1024;
    let pv = null;
    for (let i = iDeb; i <= iFin; i++) {
      const i0 = Math.max(i - 1, 0),
        i1 = Math.min(i + 1, route.x.length - 1);
      let dx = route.x[i1] - route.x[i0],
        dy = route.y[i1] - route.y[i0];
      const dist = Math.hypot(dx, dy) || 1;
      dx /= dist;
      dy /= dist;
      const x = route.x[i],
        y = route.y[i],
        alt = route.h[i],
        of = route.off[i],
        base = rp.length / 3,
        ab = Math.abs(of);
      // gauche puis droite
      rp.push(
        x - dy * hw - org.x,
        alt - org.z,
        -(y + dx * hw - org.y),
        x + dy * hw - org.x,
        alt - org.z,
        -(y - dx * hw - org.y),
      );
      ru.push(u0, route.d[i] / 18, u1, route.d[i] / 18);
      const cur_ = {
        x,
        y,
        h: alt,
        dx,
        dy,
        k: base,
        g: route.g[i],
        ab,
        of,
        s: route.s[i],
        dk:
          (route.br && route.br[i] === '1') ||
          (ab < (route.s[i] > LAV && route.s[i] < LGN.tranchee ? 56 : 17) && !inTun(route.s[i])),
      };
      if (pv) {
        const ms = (pv.s + route.s[i]) / 2,
          tz = at(ms).z,
          block = Math.min(ab, pv.ab) < 8.5 && !inTun(ms) && !isVia(ms) && Math.min(alt, pv.h) < tz + 6.2;
        if (!block) {
          rx.push(pv.k, pv.k + 1, base, pv.k + 1, base + 1, base);
          const eh = Math.max(alt - route.g[i], pv.h - pv.g);
          if (eh > 0.12 && ab < 1600)
            for (const sd of [-1, 1]) {
              const bord = (pt, dec, z) => [pt.x + pt.dy * sd * dec, pt.y - pt.dx * sd * dec, z];
              if (cur_.dk && pv.dk && eh > 1)
                (quad(
                  bord(pv, hw + 0.2, pv.h + 0.95),
                  bord(cur_, hw + 0.2, alt + 0.95),
                  bord(cur_, hw + 0.2, alt - 1.3),
                  bord(pv, hw + 0.2, pv.h - 1.3),
                  cc,
                ),
                  sd > 0 &&
                    quad(
                      bord(pv, hw, pv.h - 1.3),
                      bord(cur_, hw, alt - 1.3),
                      bord(cur_, -hw, alt - 1.3),
                      bord(pv, -hw, pv.h - 1.3),
                      [0.3, 0.29, 0.27],
                    ));
              else {
                if (sd > 0 && eh > 1 && cur_.dk !== pv.dk && ab < 260) {
                  const bout = cur_.dk ? cur_ : pv;
                  quad(
                    bord(bout, hw + 0.2, bout.h - 0.03),
                    bord(bout, -hw - 0.2, bout.h - 0.03),
                    bord(bout, -hw - 0.2, bout.g - 0.6),
                    bord(bout, hw + 0.2, bout.g - 0.6),
                    [0.5, 0.48, 0.44],
                  );
                  quad(
                    bord(bout, -hw - 0.2, bout.h - 0.03),
                    bord(bout, hw + 0.2, bout.h - 0.03),
                    bord(bout, hw + 0.2, bout.g - 0.6),
                    bord(bout, -hw - 0.2, bout.g - 0.6),
                    [0.5, 0.48, 0.44],
                  );
                }
                // pied du talus : posé sur le vrai sol à cet endroit, jamais sur la plateforme de la voie
                const pied = pt => {
                  let recul = hw + 1.7 * Math.max(pt.h - pt.g, 0) + 0.3,
                    pos_ = bord(pt, recul, 0);
                  const pt2 = at(pt.s),
                    pose = () => {
                      const du = pos_[0] - pt2.x,
                        dv = pos_[1] - pt2.y;
                      return [pt.s + du * pt2.hx + dv * pt2.hy, du * pt2.hy - dv * pt2.hx];
                    };
                  let [ps, po] = pose();
                  const lim = HW(ps) + 1.6;
                  if (pt.ab < 70 && !inTun(ps) && !isVia(ps) && (Math.abs(po) < lim || po * pt.of < 0)) {
                    const rapport = (po - pt.of) / recul || 1e-6;
                    recul = clamp((Math.sign(pt.of) * lim - pt.of) / rapport, hw + 0.05, recul);
                    pos_ = bord(pt, recul, 0);
                    [ps, po] = pose();
                  }
                  pos_[2] = Math.min(gnd(ps, po) - 0.3, pt.h - 0.05);
                  return pos_;
                };
                quad(bord(pv, hw, pv.h - 0.03), bord(cur_, hw, alt - 0.03), pied(cur_), pied(pv), gc);
              }
            }
        }
        abordsRoute({ cell, ck, stH, lam_, quad, q: route, hw, pv, i, dx, dy, x, y, h: alt, ab, cur_, ms });
      }
      pv = cur_;
    }
    yield;
  }
  if (rx.length) {
    const geo = mkG(rp, rx);
    geo.setAttribute('uv', new T3.Float32BufferAttribute(ru, 2));
    const normales = geo.attributes.normal;
    for (let i = 0; i < normales.count; i++) normales.setXYZ(i, 0, 1, 0);
    add(geo, matieres.road);
  }
  if (bx.length) {
    const geo = mkG(bp, bx);
    geo.setAttribute('color', new T3.Float32BufferAttribute(bc, 3));
    add(geo, matieres.bank);
  }
  Object.assign(decor, { cell, ck, lam_, pr_, gc });
}

// lampadaires des autoroutes
function decorLampadaires(decor) {
  const { org, inst, lam_ } = decor;
  // arbres et bâtiments
  inst(gLamp, matieres.lampM, lam_.length, (i, objet) => {
    const lampe = lam_[i];
    objet.position.set(lampe[0] - org.x, lampe[2] - org.z, -(lampe[1] - org.y));
    objet.rotation.set(0, lampe[3], 0);
    objet.scale.set(1, 1, 1);
  });
  const gw = inst(box(0.7, 0.3, 1.1, 0, 9.8, 2.4), matieres.glow, lam_.length, (i, objet) => {
    const lampe = lam_[i];
    objet.position.set(lampe[0] - org.x, lampe[2] - org.z, -(lampe[1] - org.y));
    objet.rotation.set(0, lampe[3], 0);
    objet.scale.set(1, 1, 1);
  });
  if (gw) gw.userData.gw = 1;
}

// noms des routes
function decorEtiquettes(decor) {
  const { ci, s0, s1, g: groupe, org, pr_ } = decor;
  // panneaux
  for (const x of reseau.x)
    if (x[0] >= s0 && x[0] < s1 && x[3] !== 2 && x[2] !== 'cut' && !x[4]) {
      const pt = at(x[0]);
      lab(
        groupe,
        rue(x[1]),
        x[3] <= 1,
        pt.x - org.x,
        (x[2] === 'over' ? pt.z + 15 : pt.z + 11) - org.z,
        -(pt.y - org.y),
      );
    }
  if (ci % 4 === 0) {
    const dn = new Set();
    for (const [route, iDeb, iFin] of pr_)
      if (route.k <= 1 && /^(A-|Autoroute 4|Route)/.test(route.name) && !dn.has(route.name)) {
        const i = (iDeb + iFin) >> 1;
        if (Math.abs(route.off[i]) > 1500) continue;
        dn.add(route.name);
        lab(groupe, rue(route.name), true, route.x[i] - org.x, route.h[i] + 13 - org.z, -(route.y[i] - org.y));
      }
  }
}
