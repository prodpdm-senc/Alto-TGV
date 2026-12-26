// ---------- tronçons ----------

// dv : la voie suit le dévers, chaque voie tournant autour de son rail bas ; le pied du ballast ne bouge pas
function sweep(prof, s0, s1, st, org, o0, uvs, dv) {
  const nb = Math.max(1, Math.ceil((s1 - s0) / st)),
    nbProf = prof.length,
    pts = new Float32Array((nb + 1) * nbProf * 3),
    uv = new Float32Array((nb + 1) * nbProf * 2),
    ix = [];
  for (let i = 0; i <= nb; i++) {
    const s = s0 + ((s1 - s0) * i) / nb,
      pt = at(s);
    const ob = typeof o0 === 'function' ? o0(s) : o0,
      pente = dv ? devers(s) : 0;
    for (let j = 0; j < nbProf; j++) {
      const dec = ob + prof[j][0],
        idx = i * nbProf + j;
      pts[idx * 3] = pt.x + pt.hy * dec - org.x;
      pts[idx * 3 + 1] =
        pt.z + prof[j][1] + (pente && prof[j][1] > -0.5 ? pente * prof[j][0] + Math.abs(pente) * 0.75 : 0) - org.z;
      pts[idx * 3 + 2] = -(pt.y - pt.hx * dec - org.y);
      uv[idx * 2] = uvs ? uvs[j] : 0;
      uv[idx * 2 + 1] = (s - s0) / 2.4;
      if (i < nb && j < nbProf - 1) {
        const suiv = idx + nbProf;
        ix.push(idx, suiv, idx + 1, idx + 1, suiv, suiv + 1);
      }
    }
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.BufferAttribute(pts, 3));
  geo.setAttribute('uv', new T3.BufferAttribute(uv, 2));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return geo;
}
// décor d'un tronçon, par étapes d'une ou deux millisecondes : l'ordre des sections compte (tirages au hasard communs, « cell » rempli par les routes)
function* chantier(ci) {
  const s0 = ci * CL,
    s1 = Math.min(s0 + CL, longLigne),
    groupe = new T3.Group(),
    pt = at((s0 + s1) / 2),
    org = { x: pt.x, y: pt.y, z: pt.z },
    rd = hsh(ci + 1),
    R2 = Math.round((s1 - s0) / DS),
    nbCol = OO.length;
  groupe.userData.o = org;
  const add = (geo, mat) => {
    const maille = new T3.Mesh(geo, mat);
    maille.receiveShadow = mat !== matieres.tun;
    maille.castShadow = mat === matieres.con || mat === matieres.red;
    groupe.add(maille);
    return maille;
  };
  const inst = (geo, mat, nb, place, couleur) => {
    if (!nb) return;
    const maille = new T3.InstancedMesh(geo, mat, nb);
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const bo = new T3.Box3(),
      rg = geo.boundingSphere.center.length() + geo.boundingSphere.radius;
    let echelle = 0;
    for (let i = 0; i < nb; i++) {
      place(i, dm);
      dm.updateMatrix();
      bo.expandByPoint(dm.position);
      echelle = Math.max(echelle, dm.scale.x, dm.scale.y, dm.scale.z);
      maille.setMatrixAt(i, dm.matrix);
      if (couleur) maille.setColorAt(i, couleur(i));
    }
    // sphère exacte : ce qui est hors champ, ou hors de la zone d'ombre, n'est pas dessiné
    maille.boundingSphere = bo.getBoundingSphere(new T3.Sphere());
    maille.boundingSphere.radius += rg * echelle;
    groupe.add(maille);
    return maille;
  };
  const put = (objet, s, off, alt) => {
    const pt = at(s, off, 0);
    objet.position.set(pt.x - org.x, alt - org.z, -(pt.y - org.y));
    objet.rotation.set(0, Math.atan2(-pt.hx, pt.hy) * -1, 0);
    objet.rotation.y = -Math.atan2(pt.hx, pt.hy);
    objet.scale.set(1, 1, 1);
    return pt;
  };
  const mkG = (pts, idx) => {
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };
  const runs = (str, bit, fait) => {
      const i0 = Math.round(s0 / DS),
        i1 = Math.min(Math.round(s1 / DS), nbPts - 1);
      let debut = -1;
      for (let i = i0; i <= i1; i++) {
        const actif = i < i1 && str[i] & bit;
        if (actif && debut < 0) debut = i;
        if (!actif && debut >= 0) {
          fait(debut * DS, i * DS);
          debut = -1;
        }
      }
    },
    strip = (sDeb, sFin, st, profil) => {
      const pts = [],
        idx = [],
        nb = Math.max(1, Math.ceil((sFin - sDeb) / st));
      let nbProf = 0;
      for (let i = 0; i <= nb; i++) {
        const s = mix(sDeb, sFin, i / nb),
          coupe = profil(s);
        nbProf = coupe.length;
        for (const [dec, z] of coupe) {
          const pt = at(s, dec);
          pts.push(pt.x - org.x, z - org.z, -(pt.y - org.y));
        }
        if (i)
          for (let j = 0; j < nbProf - 1; j++) {
            const base = (i - 1) * nbProf + j;
            idx.push(base, base + nbProf, base + 1, base + 1, base + nbProf, base + nbProf + 1);
          }
      }
      const geo = new T3.BufferGeometry();
      geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
      geo.setIndex(idx);
      const geo2 = geo.toNonIndexed();
      geo2.computeVertexNormals();
      return geo2;
    };
  // decor : ce que les sections se partagent (décor du tronçon et aides) ; chacune peut y ajouter ce dont les suivantes ont besoin
  const decor = { ci, s0, s1, g: groupe, o: pt, org, rd, R2, K: nbCol, add, inst, put, mkG, runs, strip };
  yield groupe;
  for (const section of SECTIONS) {
    const suite = section(decor);
    if (suite) yield* suite; // sections longues : elles rendent la main d'elles-mêmes
    yield groupe;
  }
  return groupe;
}
const SECTIONS = [
  decorSol,
  decorVoie,
  decorViaducs,
  decorCatenaire,
  decorTunnel,
  decorRoutes,
  decorLampadaires,
  decorArbres,
  decorCultures,
  decorClotures,
  decorBatiments,
  decorPlateforme,
  decorGalerieMontreal,
  decorPortails,
  decorReperes,
  decorEquipements,
  decorPassagesAgricoles,
  decorPassagesNiveau,
  decorGareLaval,
  decorQuais,
  decorEtiquettes,
];
// d'un seul coup
function build(ci) {
  const travail = chantier(ci);
  let etape;
  do etape = travail.next();
  while (!etape.done);
  return etape.value;
}
{
  const vus = {};
  for (const x of reseau.x) {
    if (vus[x[1]] != null && x[0] - vus[x[1]] < 1100) x[4] = 1;
    else vus[x[1]] = x[0];
  }
}
const LT = new Map();
const PLC = (
  LGN.lieux || [
    ['Mont Royal', 45.5048, -73.5874, 260],
    ['Fleuve Saint-Laurent', 45.476, -73.538, 40],
    ['Canal de Lachine', 45.4835, -73.5655, 45],
    ['Griffintown', 45.4895, -73.563, 90],
    ['Centre-ville de Montréal', 45.5025, -73.569, 230],
    ['Rivière des Prairies', 45.5445, -73.6925, 40],
    ['Laval', 45.557, -73.73, 90],
    ['Rivière des Mille Îles', 45.6035, -73.812, 40],
    ['Boisbriand', 45.613, -73.839, 80],
    ['Sainte-Thérèse', 45.639, -73.828, 80],
    ['Aéroport de Mirabel', 45.6795, -74.0387, 90],
    ['Mirabel', 45.65, -74.085, 80],
    ['Saint-André-d’Argenteuil', 45.565, -74.335, 70],
    ['Rivière des Outaouais', 45.553, -74.39, 40],
    ['Carillon', 45.568, -74.376, 70],
    ['Pointe-Fortune', 45.559, -74.383, 60],
    ['Vankleek Hill', 45.519, -74.65, 70],
    ['Casselman', 45.315, -75.088, 70],
    ['Limoges', 45.334, -75.25, 70],
    ['Centre-ville d’Ottawa', 45.4215, -75.693, 180],
  ]
).map(lieu => {
  // LGN.lieux donne déjà x et y
  const x = LGN.lieux ? lieu[1] : (lieu[2] + 74.6) * 111320 * Math.cos((45.5 * Math.PI) / 180),
    y = LGN.lieux ? lieu[2] : (lieu[1] - 45.5) * 111195;
  return { n: dico(lieu[0]), x, y, h: Math.max(el(x, y), 0) + lieu[3] };
});
const plG = new T3.Group();
sc.add(plG);
function lab(groupe, texte, big, x, y, z) {
  let etiq = LT.get(texte + big);
  if (!etiq) {
    const toile = document.createElement('canvas'),
      ctx = toile.getContext('2d'),
      police = '600 44px Overpass,"Segoe UI",sans-serif';
    ctx.font = police;
    toile.width = Math.ceil(ctx.measureText(texte).width) + 44;
    toile.height = 70;
    ctx.font = police;
    ctx.fillStyle = big ? '#0d5c3f' : '#20343b';
    if (big === 2) {
      ctx.shadowColor = 'rgba(0,14,20,.95)';
      ctx.shadowBlur = 9;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(6,24,30,.75)';
      ctx.textBaseline = 'middle';
      ctx.strokeText(texte, 22, 38);
    } else {
      ctx.beginPath();
      ctx.roundRect(1, 1, toile.width - 2, 68, 12);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(5, 5, toile.width - 10, 60, 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.fillText(texte, 22, 38);
    const tx = new T3.CanvasTexture(toile);
    tx.colorSpace = T3.SRGBColorSpace;
    etiq = {
      m: new T3.SpriteMaterial({
        map: tx,
        sizeAttenuation: false,
        fog: false,
        toneMapped: false,
        transparent: true,
        depthTest: false,
      }),
      r: toile.width / 70,
    };
    LT.set(texte + big, etiq);
  }
  const maille = new T3.Sprite(etiq.m);
  maille.position.set(x, y, z);
  const taille = big === 2 ? 0.034 : big ? 0.036 : 0.027;
  maille.scale.set(taille * etiq.r, taille, 1);
  maille.userData = { lab: 1, big, k: taille, r: etiq.r };
  maille.center.set(0.5, 0);
  maille.layers.set(1);
  groupe.add(maille);
  return maille;
}
const gLamp = merge([
  box(0.18, 10, 0.18, 0, 5, 0),
  box(0.14, 0.14, 2.6, 0, 10, 1.2),
  box(0.3, 0.12, 0.8, 0, 9.95, 2.4),
]);

const frus = (l0, l1, w0, w1, y0, y1, cx0, cx1, coul) => {
  const geo = new T3.BoxGeometry(1, 1, 1).toNonIndexed(),
    positions = geo.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const enHaut = positions.getY(i) > 0;
    positions.setXYZ(
      i,
      (enHaut ? cx1 : cx0) + (Math.sign(positions.getX(i)) * (enHaut ? l1 : l0)) / 2,
      enHaut ? y1 : y0,
      (Math.sign(positions.getZ(i)) * (enHaut ? w1 : w0)) / 2,
    );
  }
  geo.computeVertexNormals();
  return tint(geo, () => coul);
};
function mergeC(gs) {
  const geo = merge(gs),
    nb = geo.attributes.position.count,
    coul = new Float32Array(nb * 3);
  let rang = 0;
  for (const geo of gs) {
    coul.set(geo.attributes.color.array, rang);
    rang += geo.attributes.color.count * 3;
  }
  geo.setAttribute('color', new T3.BufferAttribute(coul, 3));
  return geo;
}
const whl = (x, z, rayon) =>
  tint(new T3.CylinderGeometry(rayon, rayon, 0.26, 9).rotateX(Math.PI / 2).translate(x, rayon, z), () => 0.06);
const gCar = mergeC([
  frus(4.55, 4.35, 1.84, 1.72, 0.3, 0.82, 0, 0, 1),
  frus(4.35, 3.1, 1.72, 1.5, 0.82, 0.98, 0, -0.1, 0.95),
  frus(3.05, 1.75, 1.5, 1.18, 0.98, 1.46, -0.12, -0.2, 0.09),
  frus(1.74, 1.6, 1.19, 1.1, 1.46, 1.5, -0.2, -0.2, 0.95),
  ...[-1.4, 1.4].flatMap(x => [-0.8, 0.8].map(z => whl(x, z, 0.33))),
]);
// au-delà de 300 m : ni roues ni détails
const gCarL = mergeC([
  frus(4.55, 4.35, 1.84, 1.72, 0.3, 0.98, 0, 0, 1),
  frus(3.05, 1.75, 1.5, 1.18, 0.98, 1.46, -0.12, -0.2, 0.09),
  frus(1.74, 1.6, 1.19, 1.1, 1.46, 1.5, -0.2, -0.2, 0.95),
]);
const gTruck = mergeC([
  frus(12.6, 12.6, 2.5, 2.5, 1.1, 3.95, -1.9, -1.9, 1),
  frus(2.4, 1.9, 2.45, 2.3, 0.6, 3.1, 6.1, 5.95, 0.55),
  frus(0.5, 0.35, 2.2, 2, 1.8, 2.8, 7.15, 7.0, 0.08),
  frus(14.5, 14.5, 1.2, 1.2, 0.6, 1, -0.3, -0.3, 0.12),
  ...[-6.8, -5.6, 3.6, 4.6, 6.6].flatMap(x => [-1, 1].map(z => whl(x, z, 0.5))),
]);
for (const lieu of PLC) {
  const etiq = lab(plG, lieu.n, 2, 0, 0, 0);
  etiq.userData.p = lieu;
}
