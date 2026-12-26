// position et direction de la caméra selon la vue ; md : vue effective, cs : distance autour de laquelle le décor est montré
function placeCamera({ dt, all, at, atT, gA, s, v: vitesse, tun }) {
  let cx,
    cy,
    cz,
    dx,
    dy,
    dz,
    fov = 62,
    cs = s;
  let md = mode,
    up = null,
    dof = null,
    aer = 0;
  if (aBord()) {
    md = 'cab';
    ({ x: cx, y: cy, z: cz, dx, dy, dz, fov } = CAB.oeil());
    aer = 1;
  } else if (md === 'cine') {
    const plan = cine(s, vitesse, tun);
    ({ x: cx, y: cy, z: cz } = plan);
    dx = plan.dx;
    dy = plan.dy;
    dz = plan.dz;
    fov = plan.fov;
    up = plan.up;
    dof = plan.dof;
    md = plan.k;
    cs = plan.cs || s;
    aer = 1;
  }
  // Poursuite et Drone ; dans le tunnel, Poursuite monte d'elle-même en vue drone (tK : 0 au sol, 1 en l'air) et le tunnel se dessine par-dessus la ville
  tK = all ? +tun : clamp(tK + (tun ? dt : -dt) / REG.tunnel.montee, 0, 1);
  if (!aer) {
    const envol = md === 'heli' ? 1 : tK * tK * (3 - 2 * tK);
    if (envol < 1) {
      const pt = atT(s - 24, 2.25, 2.5),
        recul = REG.poursuite.distance * zoom,
        cap = Math.atan2(pt.hx, pt.hy) + -0.27 + yaw + Math.sin(wall * 0.05) * 0.05,
        // entre les tours de Montréal ou de Toronto, la caméra passe au-dessus des toits
        sAbs = PS(s),
        vh =
          (VR ? sm((sAbs - longLigne + 1100) / 500) : sm((sAbs - 380) / 160) * (1 - sm((sAbs - 1000) / 400))) *
          clamp((recul - 60) / 370, 0, 1) *
          REG.poursuite.ville,
        angle = clamp(
          vh + mix(REG.poursuite.pres, REG.poursuite.angle, clamp((recul - 60) / 370, 0, 1)) + pit,
          -0.02,
          1.3,
        );
      cx = pt.x + Math.sin(cap) * Math.cos(angle) * recul;
      cy = pt.y + Math.cos(cap) * Math.cos(angle) * recul;
      cz = Math.max(pt.z + Math.sin(angle) * recul, gA(cx, cy, s - 24) + 2.5);
      dx = pt.x - cx;
      dy = pt.y - cy;
      dz = pt.z + 1 - cz;
      fov = 50;
      if (recul > 200) md = 'heli'; // vu de loin : mêmes portées de décor et d'ombres que Drone
    }
    if (envol > 0) {
      const au = mode === 'chase',
        pt = at(s - 60, 0, 0),
        dp = prof(PS(clamp(s - 60, 1, longLigne - 1))) * tK,
        recul = au ? (REG.tunnel.distance + dp * 1.5) * Math.max(zoom, 0.35) : REG.drone.distance * zoom,
        cap =
          Math.atan2(pt.hx, pt.hy) +
          Math.PI +
          (au ? 0.95 : dansAxe ? 0 : 0.5) +
          yaw +
          Math.sin(wall * 0.03) * (dansAxe ? 0.04 : 0.25),
        angle = clamp((au ? REG.tunnel.angle : REG.drone.angle + 0.3 * tK) + pit, 0.08, 1.45),
        gz = Math.max(pt.z, pt.gd),
        x = pt.x + Math.sin(cap) * Math.cos(angle) * recul,
        y = pt.y + Math.cos(cap) * Math.cos(angle) * recul,
        z = Math.max(gz + Math.sin(angle) * recul, gA(x, y, s - 60) + 25),
        f2 = at(s + (au ? -60 : 90)),
        vx = f2.x - x,
        vy = f2.y - y,
        vz = gz - dp * 0.8 - z;
      if (envol < 1) {
        const dist = Math.hypot(dx, dy, dz),
          dist2 = Math.hypot(vx, vy, vz);
        cx = mix(cx, x, envol);
        cy = mix(cy, y, envol);
        cz = mix(cz, z, envol);
        dx = mix(dx / dist, vx / dist2, envol);
        dy = mix(dy / dist, vy / dist2, envol);
        dz = mix(dz / dist, vz / dist2, envol);
        fov = mix(fov, 52, envol);
      } else {
        cx = x;
        cy = y;
        cz = z;
        dx = vx;
        dy = vy;
        dz = vz;
        fov = 52;
      }
    }
    if (envol > 0.5) md = 'heli';
    ovA = envol;
  } else ovA = 0;
  return { cx, cy, cz, dx, dy, dz, fov, cs, md, up, dof };
}
// oublie les données loin derrière ou devant : sur une longue ligne, tout garder remplirait la mémoire
function oublie(gs) {
  for (const [cache, long, marge] of [
    [BD, 5000, 4],
    [CD, 20000, 1],
    [KD, 20000, 1],
  ])
    for (const [cle, val] of cache)
      if (Math.abs(cle - Math.floor(gs / long)) > marge && !(val instanceof Promise)) cache.delete(cle);
  // photos chargées mais jamais posées (saut sur la ligne) ; celles qui servent sont rendues avec leur tronçon
  for (const [cle, val] of HD) {
    const ci = +cle.slice(1);
    if (Math.abs(ci - gs / CL) > 30 && !chunks.has(ci) && !(val instanceof Promise)) {
      val && val.close();
      HD.delete(cle);
    }
  }
  if (LT.size > 120) {
    const pris = new Set(plG.children.map(etiq => etiq.material));
    for (const groupe of chunks.values())
      for (const objet of groupe.children) if (objet.isSprite) pris.add(objet.material);
    for (const [cle, etiq] of LT)
      if (!pris.has(etiq.m)) {
        etiq.m.map.dispose();
        etiq.m.dispose();
        LT.delete(cle);
      }
  }
}
let travaux = null; // tronçon en cours de fabrication
// construit, déplace et retire les tronçons autour de la caméra
function metsAJourDecor({ dt, all, cs, md, O: oeil, under, lk }) {
  // tronçons
  const back = md === 'heli' ? 2500 : 1500,
    fwd = under ? 1500 : 7500,
    gs = PS(cs),
    c0 = Math.max(0, Math.floor((gs - (DIR > 0 ? back : fwd)) / CL)),
    c1 = Math.min(Math.floor((longLigne - 1) / CL), Math.floor((gs + (DIR > 0 ? fwd : back)) / CL));
  if (all || (tk -= dt) < 0) {
    tk = 0.35;
    tiles(gs);
    solVille(gs);
    oublie(gs);
  }
  if (travaux && (travaux.saison !== season || travaux.ci < c0 || travaux.ci > c1 || chunks.has(travaux.ci))) {
    if (travaux.groupe) kill(travaux.groupe);
    travaux = null;
  }
  const wt = [];
  for (let ci = c0; ci <= c1; ci++) if (!chunks.has(ci) && travaux?.ci !== ci && ready(ci) === true) wt.push(ci);
  wt.sort((prem, suiv) => Math.abs(prem * CL - gs) - Math.abs(suiv * CL - gs));
  const tb = performance.now();
  // quelques millisecondes par image, jamais un tronçon entier d'un coup : sinon le mouvement saccade
  const part = all ? Infinity : rate >= 20 ? 12 : 4;
  while (travaux || wt.length) {
    travaux ||= { ci: wt[0], saison: season, suite: chantier(wt.shift()), groupe: null };
    let etape;
    do {
      const debut = performance.now();
      etape = travaux.suite.next();
      travaux.groupe = etape.value || travaux.groupe;
      window.__bt = Math.max(window.__bt || 0, performance.now() - debut);
    } while (!etape.done && performance.now() - tb < part);
    if (!etape.done) break;
    const { ci, groupe } = travaux;
    travaux = null;
    if (CAB) CAB.decor(groupe);
    groupe.userData.prets = chauffe(groupe, ci * CL < LGN_TUN && all !== true);
    groupe.visible = all || !!window.__noloop;
    chunks.set(ci, groupe);
    sc.add(groupe);
    if (performance.now() - tb > part) break;
  }
  for (const [ci, groupe] of chunks) {
    if (ci < c0 - 2 || ci > c1 + 3) {
      kill(groupe);
      chunks.delete(ci);
      continue;
    }
    if (!groupe.visible) groupe.visible = pret(groupe.userData.prets);
    const origine = groupe.userData.o;
    groupe.position.set(origine.x - oeil.x, origine.z - oeil.z, -(origine.y - oeil.y));
    const gd = Math.hypot(groupe.position.x, groupe.position.y, groupe.position.z);
    for (const objet of groupe.children)
      if (objet.userData.loin) objet.visible = gd < objet.userData.loin;
      else if (objet.userData.gw) objet.visible = nightF > 0.05;
      else if (objet.userData.lab) {
        const dx = objet.position.x + groupe.position.x,
          dy = objet.position.y + groupe.position.y,
          dz = objet.position.z + groupe.position.z,
          dist = Math.hypot(dx, dy, dz);
        objet.visible =
          mode !== 'cine' && !aBord() && !objet.userData.hid && dist > 45 && dist < (objet.userData.big ? 3200 : 1700);
        if (objet.visible) {
          const taille = objet.userData.k * lk * clamp(1.15 - dist / 5000, 0.6, 1);
          objet.scale.set(taille * objet.userData.r, taille, 1);
        }
      }
  }
  return { gs };
}
// zone d’ombre centrée près de la rame, par pas de 8 m pour éviter le scintillement
function cadreOmbres({ at, s, md, O: oeil, under }) {
  // ombres
  const fs = md === 'side' || md === 'heli' ? s - 60 : md === 'chase' ? s - 45 : s + 70,
    sp_ = at(fs, 0, 0),
    SR = md === 'heli' ? 420 : 170;
  if (!under && shOn) {
    const cale = (val, pas) => Math.round(val / pas) * pas,
      px = cale(sp_.x, 8) - oeil.x,
      py = cale(sp_.z, 8) - oeil.z,
      pz = -(cale(sp_.y, 8) - oeil.y);
    sun.target.position.set(px, py, pz);
    sun.position.set(px, py, pz).addScaledVector(LD, 900);
    const camS = sun.shadow.camera;
    if (camS.right !== SR) {
      camS.left = camS.bottom = -SR;
      camS.right = camS.top = SR;
      camS.updateProjectionMatrix();
    }
  }
}
// flocons autour de la caméra
function animeNeige({ at, v: vitesse, cx, cy, cz, cs, md }) {
  const positions = sng.attributes.position.array,
    ox = cx % 60,
    oy = cy % 60,
    vz = season === 2 ? -2.4 : -11,
    vr = md === 'side' ? 0 : play ? vitesse : 0,
    a_ = at(cs),
    sh = season === 2 ? 0.01 : 0.014,
    ex = (a_.hx * vr + 1.6) * sh,
    ey = a_.hy * vr * sh,
    ez = -vz * sh;
  for (let i = 0; i < NP; i++) {
    const fx = ((((sp[i * 3] * 60 - ox + wall * 1.5) % 60) + 60) % 60) - 30,
      fy = ((((sp[i * 3 + 1] * 24 + wall * vz - cz) % 24) + 24) % 24) - 10,
      fz = ((((sp[i * 3 + 2] * 60 - oy) % 60) + 60) % 60) - 30,
      idx = i * 6;
    positions[idx] = fx;
    positions[idx + 1] = fy;
    positions[idx + 2] = -fz;
    positions[idx + 3] = fx + ex + 0.03;
    positions[idx + 4] = fy + ez + 0.03;
    positions[idx + 5] = -(fz + ey);
  }
  sng.attributes.position.needsUpdate = true;
}
// vol de bernaches en V
function animeOiseaux(at, s, oeil) {
  const S0 = Math.floor(s / 9000) * 9000 + 4200,
    pt = at(S0),
    bx = pt.x + pt.hy * 170 - ((wall % 400) - 200) * 9 * pt.hx,
    by = pt.y - pt.hx * 170 - ((wall % 400) - 200) * 9 * pt.hy;
  for (let i = 0; i < 17; i++) {
    const rang = (i + 1) >> 1,
      sg = i & 1 ? 1 : -1,
      lx = rang * 2.6 * sg,
      ly = -rang * 2.9;
    dm.position.set(
      bx + -pt.hx * ly + -pt.hy * lx - oeil.x,
      pt.gd + 74 + Math.sin(wall * 0.7 + i) * 1.1 - oeil.z,
      -(by + -pt.hy * ly + pt.hx * lx - oeil.y),
    );
    dm.rotation.set(0, -Math.atan2(-pt.hx, -pt.hy) + Math.PI, 0);
    const aile = Math.sin(wall * 7 + i * 0.9);
    dm.scale.set(1.1 - 0.12 * Math.abs(aile), 1, 1.1);
    dm.updateMatrix();
    bds.setMatrixAt(i, dm.matrix);
  }
  bds.instanceMatrix.needsUpdate = true;
}
// vitesse, position et lieu affichés dans la barre
function majBarre(at, s, vitesse, tun) {
  const m_ = Math.floor(Math.max(temps - T0, 0) / 60);
  $('cV').textContent = Math.round(vitesse * 3.6);
  $('cS').textContent = `km ${fr(cur.s / 1000, 1)} · ${m_} min`;
  {
    const pt = at(s),
      prof_ = Math.round(pt.gd - pt.z);
    $('where').textContent = cur.stop
      ? trad`En gare de Laval, départ dans ${Math.ceil(cur.stop)} s`
      : zone(cur.s) + (tun && prof_ > 5 ? trad`, à ${prof_} m sous terre` : '');
  }
  $('strip').setAttribute('aria-valuenow', Math.round(cur.s / 1000));
  drawStrip();
}
// ---------- une image : caméra, tronçons, trains, interface ----------
function frame(dt, all) {
  const at = vAt,
    atT = vAtT,
    gA = vG; // ici, s et cs sont des distances parcourues ; cur.s est l'abscisse
  wall += play ? dt * Math.min(rate, 5) : vI >= 0 && !calme ? dt * 0.8 : 0;
  if (CAB) CAB.pas(dt);
  else if (play) {
    temps = Math.min(temps + dt * rate, marche.T);
    if (temps >= marche.T) {
      play = false;
      mark();
    }
  }
  cur = CAB ? CAB.pos() : pos();
  const s = cur.p,
    vitesse = cur.v,
    tun = inTun(PS(s - 6));
  // caméra
  const { cx, cy, cz, dx, dy, dz, fov, cs, md, up, dof } = placeCamera({ dt, all, at, atT, gA, s, v: vitesse, tun });
  const oeil = { x: cx, y: cy, z: cz };
  if (up) {
    const pt = at(s);
    camV.a = Math.atan2(pt.hx, pt.hy);
  } else camV.a = Math.atan2(dx, dy);
  camV.x = cx;
  camV.y = cy;
  camV.f = fov;
  if ((all || (mmT -= dt) < 0) && mode !== 'cine' && !$('mmb').classList.contains('min')) {
    mmT = 0.12;
    mini();
  }
  cam.position.set(0, 0, 0);
  if (up) cam.up.set(up[0], 0, -up[1]);
  else cam.up.set(0, 1, 0);
  cam.lookAt(dx, dz, -dy);
  if (md === 'cab') CAB.tourne(cam);
  if (Math.abs(cam.fov - fov) > 0.05) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  const under = tun && (mode === 'cine' || (aBord() && !CAB.sortie(s)));
  sky.visible = !under;
  rn.setClearColor(0x020303);
  amb.intensity = under ? 0.5 : amb.userData.i;
  snow.visible = met === 3 && !under && md !== 'heli';
  if (all) lbT = 0;
  cam.updateMatrixWorld();
  backdrop(oeil);
  bgM.visible = !under;
  SU.cl.value.y = wall * 0.0035;
  X_.fog.value.z = at(cs).gd - 4;
  const hl_ = under ? 1 : nightF;
  spot.intensity = hl_ * 70;
  spot.visible = hl_ > 0; // éteint, il coûterait encore un calcul par pixel
  if (hl_ > 0) {
    const pt = atT(s - 1, 2.25, 1.6),
      pt2 = atT(s + 120, 2.25, 0.5);
    spot.position.set(pt.x - oeil.x, pt.z - oeil.z, -(pt.y - oeil.y));
    spot.target.position.set(pt2.x - oeil.x, pt2.z - oeil.z, -(pt2.y - oeil.y));
  }
  for (const matiere of train.userData.mats) matiere.envMapIntensity = under ? 0.06 : 1;
  matieres.rail.envMapIntensity = under ? 0.1 : 1;
  const lk = (Math.tan((cam.fov * Math.PI) / 360) / 0.466) * (innerWidth < 600 ? 0.8 : 1);
  // tronçons
  const { gs } = metsAJourDecor({ dt, all, cs, md, O: oeil, under, lk });
  carM.visible = carL.visible = trkM.visible = !under;
  if (!under) traffic(oeil, gs, md === 'heli' ? 2600 : 2200);
  else litM.visible = false;
  labels(oeil, lk, dt);
  // ombres
  cadreOmbres({ at, s, md, O: oeil, under });
  sun.castShadow = !under && shOn && LD.y > 0.03 && sunI > 0.05;
  // trains
  placeTrain(train, cur.s, 2.25 * DIR, DIR, oeil);
  percee(s, oeil);
  if (play && !under) {
    if (
      oncS < s - 1500 &&
      s + 6500 < longLigne - 3500 &&
      cur.s > LGN.croise.aller &&
      (DIR > 0 || cur.s > LGN.croise.retour) &&
      vitesse > 40
    )
      oncS = s + 6000 + 4000 * Math.random();
    else oncS -= dt * rate * 82;
  }
  // voie unique : aucun croisement
  if (V0 < 1e9 && oncS > s && oncS - s < 900 && [0, 300, 600].some(d => voieUnique(PS(s + d)))) oncS = -1e9;
  onc.visible = oncS < longLigne - 1 && PS(oncS) > LGN.croise.visible && Math.abs(oncS - cs) < 7000 && !under;
  if (onc.visible) placeTrain(onc, PS(oncS), -2.25 * DIR, -DIR, oeil);
  if (CAB) CAB.apres(oeil, s);
  if (snow.visible) {
    animeNeige({ at, v: vitesse, cx, cy, cz, cs, md });
  }
  bds.visible = !under && season < 2 && met < 2 && nightF < 0.5 && s > LGN.oiseaux;
  if (bds.visible) {
    animeOiseaux(at, s, oeil);
  }
  sun.intensity = under ? 0 : sunI;
  if (under || !shOn) {
    sun.target.position.set(0, 0, 0);
    sun.position.copy(LD).multiplyScalar(100);
  }
  const hd_ = at(s),
    vb = play ? (Math.min(rate, 2) * vitesse * 0.55) / 60 : 0,
    rl = (dist, z) => {
      const pt = atT(dist, 2.25, z);
      return vec(pt.x - oeil.x, pt.z - oeil.z, -(pt.y - oeil.y));
    },
    st_ = md === 'side';
  present({
    O: oeil,
    under,
    snap: all,
    cine: mode === 'cine',
    dof,
    dv: st_ ? [0, 0, 0] : [hd_.hx * vb, hd_.hy * vb, hd_.g * vb],
    hT: [rl(s, 2), rl(s - train.userData.len, 2)],
  });
  sound(vitesse, tun);
  // interface
  ui -= dt;
  if (ui < 0 || all) {
    ui = 0.1;
    majBarre(at, s, vitesse, tun);
  }
}
const ZN = LGN.zones || [
    [0, 'Montréal, Bassin Peel'],
    [TM, 'Tunnel sous Montréal'],
    [LAV, 'Laval, autoroutes 15, 440 et 13'],
    [27000, 'Boisbriand et Sainte-Thérèse'],
    [34000, 'Mirabel'],
    [58175, 'Saint-Hermas et Argenteuil'],
    [75925, 'Est ontarien, après la rivière des Outaouais'],
    [112175, 'Plaine de l’Est ontarien'],
    [160175, 'Banlieue est d’Ottawa'],
    [181175, 'Voie VIA existante, arrivée à Ottawa'],
  ],
  zone = s => {
    let nom = ZN[0][1];
    for (const z of ZN) if (s >= z[0]) nom = z[1];
    return dico(
      DIR > 0
        ? nom
        : nom.replace('arrivée à Ottawa', 'départ d’Ottawa').replace('après la rivière', 'avant la rivière'),
    );
  };
