// liaisons entre les deux voies
function aiguillages(org, add, sAxe) {
  for (const [recul, cote] of [
    [-150, 1],
    [40, -1],
  ]) {
    const sDeb = sAxe + recul,
      sFin = sDeb + 110,
      of = s => cote * mix(-2.25, 2.25, sm((s - sDeb) / 110));
    for (const file of [-0.75, 0.75])
      add(
        sweep(
          [
            [file - 0.045, -0.19],
            [file - 0.045, 0.005],
            [file + 0.045, 0.005],
            [file + 0.045, -0.19],
          ],
          sDeb,
          sFin,
          5,
          org,
          of,
        ),
        matieres.rail,
      );
    add(
      sweep(
        [
          [-1.35, -0.21],
          [1.35, -0.21],
        ],
        sDeb + 18,
        sFin - 18,
        5,
        org,
        of,
      ),
      matieres.slp,
    );
  }
}
// sous-station électrique
function sousStation(bloc, fence) {
  bloc(46, 1.6, 64, 0, -0.5, 0, matieres.grav);
  fence(45, 63);
  for (const y of [-15, 3]) {
    bloc(4.2, 3.8, 7, 2, 2.3, y, matieres.trf);
    bloc(1.1, 2.8, 6.4, 5, 2, y, matieres.mast);
    bloc(1.1, 2.8, 6.4, -1, 2, y, matieres.mast);
    for (const dz of [-2, 0, 2]) bloc(0.35, 1.6, 0.35, 2, 5, y + dz, matieres.isol);
    bloc(8, 4.6, 0.4, 2, 2.4, y + 6, matieres.con);
  }
  bloc(8, 3.6, 16, -14, 2, 18, matieres.con);
  bloc(8.6, 0.35, 16.6, -14, 4, 18, matieres.mast);
  for (const x of [-4, 12]) for (const y of [-26, -8, 10, 26]) bloc(0.4, 10, 0.4, x, 5, y, matieres.mast);
  for (const y of [-26, -8, 10, 26]) bloc(16.4, 0.5, 0.5, 4, 9.9, y, matieres.mast);
  for (const x of [-2, 4, 10]) bloc(0.12, 0.12, 52, x, 9.3, 0, matieres.mast);
  for (const x of [-2, 4, 10]) for (const y of [-8, 10]) bloc(0.28, 1.5, 0.28, x, 8.9, y, matieres.isol);
}
// poste d’alimentation
function posteElectrique(bloc, fence) {
  bloc(11, 1.4, 17, 0, -0.4, 0, matieres.grav);
  fence(10.6, 16.6);
  bloc(3, 3, 4, 1.2, 1.8, -3, matieres.trf);
  for (const dz of [-1, 1]) bloc(0.3, 1.3, 0.3, 1.2, 3.9, -3 + dz, matieres.isol);
  bloc(3, 2.8, 6, -1, 1.7, 4, matieres.con);
  bloc(3.3, 0.25, 6.3, -1, 3.2, 4, matieres.mast);
}
// pylône radio en treillis
function tourRadio(yard, bloc, fence) {
  bloc(8, 1.3, 8, 0, -0.4, 0, matieres.grav);
  fence(7.6, 7.6);
  const hTour = 32,
    demi = y => mix(1.1, 0.35, y / hTour);
  for (const cx of [-1, 1])
    for (const cz of [-1, 1]) {
      const maille = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.09, hTour, 5), matieres.mast);
      maille.position.set(cx * 0.72, hTour / 2, cz * 0.72);
      maille.rotation.set(-cz * 0.0234, 0, cx * 0.0234);
      yard.add(maille);
    }
  const lp = [];
  for (let y = 0; y < hTour - 2; y += 2) {
    const bas_ = demi(y),
      haut_ = demi(y + 2);
    for (const [xa, za, r_, t_] of [
      [-1, -1, 1, -1],
      [1, -1, 1, 1],
      [1, 1, -1, 1],
      [-1, 1, -1, -1],
    ])
      lp.push(
        xa * bas_,
        y,
        za * bas_,
        r_ * haut_,
        y + 2,
        t_ * haut_,
        r_ * bas_,
        y,
        t_ * bas_,
        xa * haut_,
        y + 2,
        za * haut_,
        xa * bas_,
        y,
        za * bas_,
        r_ * bas_,
        y,
        t_ * bas_,
      );
  }
  const lg = new T3.BufferGeometry();
  lg.setAttribute('position', new T3.Float32BufferAttribute(lp, 3));
  yard.add(new T3.LineSegments(lg, matieres.wire));
  for (const angle of [0, 2.1, 4.2]) {
    bloc(0.3, 2.1, 0.18, Math.cos(angle) * 0.75, hTour - 2, Math.sin(angle) * 0.75, matieres.isol);
  }
  bloc(2.4, 2.5, 3.2, -2, 1.5, 1.5, matieres.con);
}
// ---------- tronçons : équipements techniques ----------
// sous-stations, postes, radio et communications
function decorEquipements(decor) {
  const { s0, s1, g: groupe, org, add, put, hat } = decor;
  // sous-stations, postes, radio, communications
  for (const [type, sEq, sd] of NF.eq) {
    if (sEq < s0 || sEq >= s1) continue;
    if (type === 4) {
      aiguillages(org, add, sEq);
      continue;
    }
    const dec = sd * (type === 1 ? 62 : type === 2 ? 24 : 28),
      z = hat(sEq, dec),
      yard = new T3.Group(),
      bloc = (larg, haut, prof, x, y, zz, mt) => {
        const maille = new T3.Mesh(box(larg, haut, prof, x, y, zz), mt);
        maille.castShadow = maille.receiveShadow = true;
        yard.add(maille);
      };
    put(yard, sEq, dec, z);
    yard.scale.x = 1;
    const fence = (larg, prof) => {
      for (const [px, pz, long, r_] of [
        [0, -prof / 2, larg, 0],
        [0, prof / 2, larg, 0],
        [-larg / 2, 0, prof, 1],
        [larg / 2, 0, prof, 1],
      ]) {
        const maille = new T3.Mesh(new T3.PlaneGeometry(long, 2.3), matieres.fen);
        const uv = maille.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * long) / 2.2);
        maille.position.set(px, 1.4, pz);
        if (r_) maille.rotation.y = Math.PI / 2;
        yard.add(maille);
      }
    };
    if (type === 1) {
      sousStation(bloc, fence);
    } else if (type === 2) {
      posteElectrique(bloc, fence);
    } else {
      tourRadio(yard, bloc, fence);
    }
    groupe.add(yard);
  }
}

// passages à niveau de la voie existante
function decorPassagesNiveau(decor) {
  const { s0, s1, g: groupe, put, hat } = decor;
  // passages à niveau de la voie existante
  for (const [sPass] of NF.lv) {
    if (sPass < s0 || sPass >= s1) continue;
    for (const sd of [-1, 1]) {
      const dec = sd * 8.6,
        S1 = sPass - sd * 6,
        z = Math.max(hat(S1, dec), at(sPass).z - 0.8);
      const groupe2 = new T3.Group();
      put(groupe2, S1, dec, z);
      const bloc = (larg, haut, prof, x, y, zz, mt) => {
        const maille = new T3.Mesh(box(larg, haut, prof, x, y, zz), mt);
        maille.castShadow = true;
        groupe2.add(maille);
      };
      bloc(0.16, 4.2, 0.16, 0, 2.1, 0, matieres.mast);
      bloc(1.5, 0.24, 0.06, 0, 3.9, 0, matieres.isol);
      bloc(1, 0.42, 0.12, 0, 3, 0, matieres.trf);
      bloc(0.8, 1.2, 0.6, 0, 0.6, -sd * 1.2, matieres.mast);
      for (let i = 0; i < 6; i++) bloc(0.12, 0.16, 1, 0, 1.15, -sd * (1.3 + i), i % 2 ? matieres.isol : matieres.raye);
      groupe.add(groupe2);
    }
  }
}
