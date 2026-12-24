// ---------- boucle ----------
// la rame part à quai, entière : son avant est à TR0 m du bout de la voie, et cette avance se résorbe sur 3 km (temps de parcours inchangés)
const TR0 = Math.ceil(train.userData.len) + 4,
  TRX = 3000,
  avn = dist => (dist < TRX ? TR0 + dist * (1 - TR0 / TRX) : dist),
  avi = dist => (dist < TRX ? Math.max(0, (dist - TR0) / (1 - TR0 / TRX)) : dist);
const pos = () => {
  const etat = sAt(marche, temps);
  etat.p = avn(etat.s);
  etat.s = PS(etat.p);
  return etat;
};
let tk = 0,
  cur = pos(),
  last = 0,
  ui = 0;
const kill = groupe => {
  sc.remove(groupe);
  if (groupe.userData.ch) groupe.userData.ch();
  groupe.traverse(objet => {
    if (objet.isInstancedMesh) objet.dispose();
    else if (objet.geometry && !objet.isSprite) objet.geometry.dispose();
  });
};
function resize() {
  const larg = innerWidth,
    haut = innerHeight;
  rn.setSize(larg, haut, false);
  mkRT();
  cam.aspect = larg / haut;
  const dk = CAB ? CAB.bas() : mode === 'cine' ? 0 : ($('vis').hidden ? $('dock') : $('vis')).offsetHeight;
  cam.setViewOffset(larg, haut, 0, dk * 0.45, larg, haut);
  cam.updateProjectionMatrix();
}
let lbT = 0;
const tv = new T3.Vector3();
function labels(oeil, lk, dt) {
  for (const etiq of plG.children) {
    const lieu = etiq.userData.p,
      dx = lieu.x - oeil.x,
      dy = lieu.h - oeil.z,
      dz = -(lieu.y - oeil.y),
      dist = Math.hypot(dx, dy, dz);
    etiq.position.set(dx, dy, dz);
    etiq.visible = mode !== 'cine' && mode !== 'cab' && !etiq.userData.hid && dist > 350 && dist < 9500;
    if (etiq.visible) {
      const taille = etiq.userData.k * lk * clamp(1.2 - dist / 14000, 0.62, 1.1);
      etiq.scale.set(taille * etiq.userData.r, taille, 1);
    }
  }
  if ((lbT -= dt) > 0) return;
  lbT = 0.25;
  const L_ = [],
    R_ = [];
  for (const etiq of plG.children) L_.push([etiq, etiq.position.x, etiq.position.y, etiq.position.z, 0]);
  for (const groupe of chunks.values())
    for (const etiq of groupe.children)
      if (etiq.userData.lab)
        L_.push([
          etiq,
          etiq.position.x + groupe.position.x,
          etiq.position.y + groupe.position.y,
          etiq.position.z + groupe.position.z,
          etiq.userData.big ? 1 : 2,
        ]);
  for (const entree of L_) entree.d = Math.hypot(entree[1], entree[2], entree[3]);
  L_.sort((prem, suiv) => prem[4] - suiv[4] || prem.d - suiv.d);
  const mx = [9500, 3200, 1700];
  for (const entree of L_) {
    const etiq = entree[0];
    etiq.userData.hid = false;
    if (entree.d > mx[entree[4]] || entree.d < 45) {
      continue;
    }
    tv.set(entree[1], entree[2], entree[3]).project(cam);
    if (tv.z > 1 || Math.abs(tv.x) > 1.1 || Math.abs(tv.y) > 1.1) continue;
    const taille = (etiq.userData.k * lk) / Math.tan((cam.fov * Math.PI) / 360),
      demiL = ((taille * etiq.userData.r) / cam.aspect) * 0.55,
      x = tv.x,
      y = tv.y;
    if (
      R_.some(boite => Math.abs(boite[0] - x) < boite[2] + demiL && Math.abs(boite[1] - y) < taille * 1.25) ||
      R_.length > 13
    )
      etiq.userData.hid = true;
    else R_.push([x, y, demiL]);
  }
}
