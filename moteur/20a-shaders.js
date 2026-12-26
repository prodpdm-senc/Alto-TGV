// ---------- shaders préparés d'avance ----------
// un shader compilé au moment du dessin fige l'image : à la sortie du tunnel, 25 le faisaient en même temps.
// chaque tronçon les fait donc compiler dès sa fabrication, à des kilomètres, et n'apparaît que lorsqu'ils sont prêts
const LGN_TUN = LAV + 3000, // avant : les éclairages du tunnel servent aussi
  chauds = new Set(),
  temoins = new Map(),
  cibleT = new T3.WebGLRenderTarget(1, 1);
// three.js lit le nombre de plans de coupe dans son dernier dessin : un triangle vide le règle
function reglePlans(plans) {
  const nb = plans ? plans.length : 0;
  let scene = temoins.get(nb);
  if (!scene) {
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.BufferAttribute(new Float32Array(9), 3));
    const maille = new T3.Mesh(geo, new T3.MeshBasicMaterial({ clippingPlanes: plans }));
    maille.frustumCulled = false;
    scene = new T3.Scene();
    scene.add(maille);
    temoins.set(nb, scene);
  }
  rn.render(scene, cam);
}
function chauffe(racine, tunnel) {
  const parPlans = new Map(),
    deja = chauds.size;
  racine.traverse(objet => {
    if (!objet.geometry || objet.isSprite) return;
    for (const matiere of [].concat(objet.material)) {
      const cle = [
        matiere.uuid,
        objet.isInstancedMesh,
        !!objet.instanceColor,
        objet.receiveShadow,
        tunnel,
        nightF > 0,
        Object.keys(objet.geometry.attributes),
      ].join();
      if (chauds.has(cle)) continue;
      chauds.add(cle);
      const nb = matiere.clippingPlanes ? matiere.clippingPlanes.length : 0;
      if (!parPlans.has(nb)) parPlans.set(nb, []);
      parPlans.get(nb).push(objet);
    }
  });
  if (chauds.size === deja) return null;
  const avant = [rn.getRenderTarget(), sun.castShadow, spot.visible],
    jour = shOn && LD.y > 0.03 && sunI > 0.05;
  rn.setRenderTarget(cibleT);
  // éclairages possibles : [ombres du soleil, phare, lampes du tunnel] ; dehors en dernier
  for (const [ombres, phare, lampes] of [
    ...(tunnel
      ? [
          [false, true, true],
          [jour, nightF > 0, true],
        ]
      : []),
    [jour, nightF > 0, false],
  ]) {
    sun.castShadow = ombres;
    spot.visible = phare;
    if (CAB) CAB.lampes(lampes);
    else if (lampes) continue;
    for (const [nb, objets] of parPlans) {
      reglePlans(nb ? [].concat(objets[0].material).find(matiere => matiere.clippingPlanes)?.clippingPlanes : null);
      rn.compile({ traverse: fait => objets.forEach(fait), traverseVisible() {} }, cam, sc);
    }
  }
  if (CAB) CAB.lampes(null);
  sun.castShadow = avant[1];
  spot.visible = avant[2];
  rn.setRenderTarget(avant[0]);
  return rn.info.programs.filter(programme => !programme.lu);
}
// compilés par la carte graphique, puis leurs entrées lues à l'avance, en quelques millisecondes par image
function pret(programmes) {
  const debut = performance.now();
  for (const programme of programmes || []) {
    if (programme.lu) continue;
    if (!programme.isReady() || performance.now() - debut > 3) return false;
    programme.getUniforms();
    programme.getAttributes();
    programme.lu = true;
  }
  return true;
}
