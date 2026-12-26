// ---------- train ----------
// rame aux formes du TGV M, couleurs d'Alto : 202 m, 2,90 m de large, 4,32 m de haut, 2 motrices de 18 m,
// 2 modules techniques de 3 m, 9 voitures (cotes : Railvolution, Wikipédia ; formes : photos fournies par Alex)
function leafPath(ctx, x, y, s) {
  const contour = [
    [0, -1],
    [0.17, -0.68],
    [0.36, -0.77],
    [0.29, -0.35],
    [0.55, -0.62],
    [0.62, -0.45],
    [0.93, -0.5],
    [0.82, -0.2],
    [0.98, -0.08],
    [0.5, 0.3],
    [0.56, 0.48],
    [0.06, 0.42],
    [0.045, 0.42],
    [0.05, 0.95],
  ];
  ctx.beginPath();
  contour.forEach((pt, i) => ctx[i ? 'lineTo' : 'moveTo'](x + pt[0] * s, y + pt[1] * s));
  for (let i = contour.length - 1; i > 0; i--) ctx.lineTo(x - contour[i][0] * s, y + contour[i][1] * s);
  ctx.closePath();
  ctx.fill();
}
let PEINT = null; // peinture partagée par les deux rames
const profilReleve = [
    [1.18, 0.28],
    [1.36, 0.42],
    [1.44, 0.8],
    [1.452, 1.3],
    [1.452, 1.85],
    [1.45, 2.35],
    [1.42, 2.85],
    [1.34, 3.3],
    [1.2, 3.68],
    [0.98, 3.98],
    [0.68, 4.18],
    [0.34, 4.29],
  ],
  // section adoucie : un point de plus entre deux points relevés
  profilLisse = profilReleve.flatMap((pt, i) => {
    if (i === profilReleve.length - 1) return [pt];
    const avant = profilReleve[Math.max(i - 1, 0)],
      suiv = profilReleve[i + 1],
      apres = profilReleve[Math.min(i + 2, profilReleve.length - 1)];
    return [
      pt,
      i < 2
        ? [(pt[0] + suiv[0]) / 2, (pt[1] + suiv[1]) / 2]
        : [0, 1].map(axe => (9 * (pt[axe] + suiv[axe]) - avant[axe] - apres[axe]) / 16),
    ];
  }),
  section = [...profilLisse.map(pt => [-pt[0], pt[1]]), [0, 4.32], ...profilLisse.slice().reverse()],
  nSection = section.length;
const arcSection = [0];
for (let i = 1; i < nSection; i++)
  arcSection.push(arcSection[i - 1] + Math.hypot(section[i][0] - section[i - 1][0], section[i][1] - section[i - 1][1]));
const longArc = arcSection[nSection - 1],
  vSection = arcSection.map(arc => arc / longArc);
const vHauteur = y => {
  for (let i = 1; i <= profilLisse.length; i++)
    if (section[i][1] >= y) {
      const part = (y - section[i - 1][1]) / (section[i][1] - section[i - 1][1]);
      return mix(vSection[i - 1], vSection[i], part);
    }
  return 0.5;
};
// peinture : u = longueur, v = pourtour (gauche -> toit -> droite)
// trois images : couleur, lumière, rugosité (les vitres brillent plus que la caisse)
let largPeinture = 0;
const largPeintureMax = matchMedia('(max-width:760px),(pointer:coarse)').matches ? 2048 : 4096,
  hautPeinture = 1024,
  peins = (len, dessine, larg = largPeintureMax) => {
    largPeinture = larg;
    const mk = c0 => {
        const toile = document.createElement('canvas');
        toile.width = largPeinture;
        toile.height = hautPeinture;
        const ctx = toile.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = c0;
        ctx.fillRect(0, 0, largPeinture, hautPeinture);
        return ctx;
      },
      ctx = mk('#000'),
      lum = mk('#000'),
      rug = mk('rgb(0,184,0)');
    const versX = z => (z / len) * largPeinture,
      side = (ctx, fn) => {
        fn(y => vHauteur(y) * hautPeinture, 1);
        fn(y => hautPeinture - vHauteur(y) * hautPeinture, -1);
      };
    dessine(ctx, lum, versX, side, rug);
    return [ctx, lum, rug].map((x, i) => {
      const texture = new T3.CanvasTexture(x.canvas);
      texture.colorSpace = i < 2 ? T3.SRGBColorSpace : T3.NoColorSpace;
      texture.anisotropy = 8;
      texture.flipY = false;
      return texture;
    });
  };
const rectArrondi = (ctx, x0, y0, x1, y1, rayon) => {
  const x = Math.min(x0, x1),
    y = Math.min(y0, y1);
  ctx.beginPath();
  ctx.roundRect(x, y, Math.abs(x1 - x0), Math.abs(y1 - y0), rayon);
  ctx.fill();
};
const { caisse: coulCaisse, filets: coulFilets, bande: coulBande, feuille: coulFeuille, toit: coulToit } = REG.livree;
const coulJupe = '#3a4347',
  rugVitre = 'rgb(0,46,0)',
  longMotrice = 18, // motrice
  longModule = 3, // module technique entre la motrice et la première voiture
  longVoiture = (202 - 2 * longMotrice - 2 * longModule) / 9; // voiture
// gabarit du nez, relevé sur photo : face haute et franche, capot, pare-brise, front arrondi
const interpole = (table, z) => {
  let i = 1;
  while (i < table.length - 1 && table[i][0] < z) i++;
  const [p1, p2] = [table[i - 1], table[i]],
    pente = rang => {
      const avant = table[Math.max(rang - 1, 0)],
        apres = table[Math.min(rang + 1, table.length - 1)];
      return (apres[1] - avant[1]) / (apres[0] - avant[0]);
    },
    ecart = p2[0] - p1[0],
    part = clamp((z - p1[0]) / ecart, 0, 1),
    reste = 1 - part;
  return (
    p1[1] * reste * reste * (1 + 2 * part) +
    p2[1] * part * part * (3 - 2 * part) +
    ecart * part * reste * (pente(i - 1) * reste - pente(i) * part)
  );
};
const hautNez = [
    [0, 1.9],
    [0.5, 2.06],
    [1.2, 2.3],
    [1.8, 2.6],
    [2.6, 3.14],
    [3.4, 3.62],
    [4.2, 3.98],
    [5, 4.21],
    [5.8, 4.31],
    [6.6, 4.32],
    [8, 4.32],
  ],
  largNez = [
    [0, 0.66],
    [0.5, 0.75],
    [1.2, 0.86],
    [2, 0.935],
    [3, 0.98],
    [4.2, 1],
    [9, 1],
  ];
// [x, y] d'un point de la section (x0, y0 du profil courant) à z du bout du nez
const pointNez = (z, x0, y0) => {
  const ty = (y0 - 0.28) / 4.04;
  if (z >= 7) return [x0, y0];
  const bout = z < 0.55 ? Math.sqrt(Math.max(1 - (1 - z / 0.55) ** 2, 0)) : 1,
    top = interpole(hautNez, z),
    bt = mix(0.55, 0.28, clamp(z / 2.2, 0, 1)),
    y = bt + Math.pow(ty, mix(0.86, 1, clamp(z / 5, 0, 1))) * (top - bt),
    // la cabine est un peu rentrée au-dessus des épaules
    ep = 1 - 0.07 * clamp((y - 2.15) / 0.5, 0, 1) * clamp((z - 1.2) / 1.2, 0, 1) * clamp((5.9 - z) / 1.6, 0, 1);
  return [x0 * interpole(largNez, z) * bout * ep, mix(0.66 + 1.05 * ty, y, bout)];
};
// sur l'arrondi du bout, la peinture avance avec l'angle et non avec z : pas de détail écrasé
const rayonBout = 0.55,
  uDeZ = z => (z < rayonBout ? (rayonBout * Math.acos(1 - z / rayonBout)) / 1.5708 : z),
  zDeU = avance => (avance < rayonBout ? rayonBout * (1 - Math.cos((avance / rayonBout) * 1.5708)) : avance);
const peinsFond = (ctx, versX, side, len, moteur) => {
  ctx.fillStyle = coulCaisse;
  ctx.fillRect(0, 0, largPeinture, hautPeinture);
  ctx.fillStyle = coulToit;
  const x0 = moteur ? versX(6.8) : 0;
  ctx.fillRect(x0, vHauteur(3.72) * hautPeinture, largPeinture, hautPeinture - 2 * vHauteur(3.72) * hautPeinture);
  side(ctx, versY => {
    const x1 = moteur ? versX(6.6) : 0;
    ctx.fillStyle = coulJupe;
    rectArrondi(ctx, x1, versY(0.28), largPeinture, versY(0.7), 0);
    ctx.fillStyle = coulFilets;
    rectArrondi(ctx, x1, versY(0.7), largPeinture, versY(0.76), 0);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    rectArrondi(ctx, x0, versY(3.7), largPeinture, versY(3.72), 0);
  });
};
// vue de face (x, y en mètres) projetée sur le nez : masque, pare-brise, phares, capot d'attelage
const pxFace = 220,
  toileVide = (larg, haut) => {
    const toile = document.createElement('canvas');
    toile.width = larg;
    toile.height = haut;
    return toile.getContext('2d', { willReadFrequently: true });
  },
  peinsFace = () => {
    const calques = [
      toileVide(3 * pxFace, 4.4 * pxFace),
      toileVide(3 * pxFace, 4.4 * pxFace),
      toileVide(3 * pxFace, 4.4 * pxFace),
    ];
    for (const calque of calques) {
      calque.translate(1.5 * pxFace, 4.4 * pxFace);
      calque.scale(pxFace, -pxFace);
      calque.lineJoin = calque.lineCap = 'round';
    }
    const [ctx, lum, rug] = calques,
      forme = (pts, x = 1) => {
        // courbe fermée lissée par les milieux
        const chemin = new Path2D(),
          nb = pts.length,
          milieu = (p1, p2) => [((p1[0] + p2[0]) / 2) * x, (p1[1] + p2[1]) / 2];
        chemin.moveTo(...milieu(pts[nb - 1], pts[0]));
        pts.forEach((pt, i) => chemin.quadraticCurveTo(pt[0] * x, pt[1], ...milieu(pt, pts[(i + 1) % nb])));
        chemin.closePath();
        return chemin;
      },
      sym = pts => [...pts, ...pts.map(([px, py]) => [-px, py]).reverse()],
      trait = (chemin, coul, epais) => {
        ctx.strokeStyle = coul;
        ctx.lineWidth = epais;
        ctx.stroke(chemin);
      };
    const masque = forme(
      sym([
        [0.3, 4.2],
        [0.66, 4.0],
        [0.88, 3.45],
        [1.02, 2.85],
        [1.17, 2.3],
        [1.2, 1.86],
        [0.92, 1.5],
        [0.4, 1.27],
      ]),
    );
    ctx.fillStyle = coulBande;
    ctx.fill(masque);
    rug.fillStyle = 'rgb(0,100,0)';
    rug.fill(masque);
    // pare-brise
    const pb = new Path2D('M-.66 3.62Q0 3.7 .66 3.62L.86 2.66Q0 2.54 -.86 2.66Z'),
      degrade = ctx.createLinearGradient(0, 2.6, 0, 3.65);
    degrade.addColorStop(0, '#0b1216');
    degrade.addColorStop(0.55, '#1f2d34');
    degrade.addColorStop(1, '#33454d');
    ctx.fillStyle = degrade;
    ctx.fill(pb);
    trait(pb, '#59666b', 0.018);
    rug.fillStyle = rugVitre;
    rug.fill(pb);
    // phare frontal
    const fr = new Path2D('M-.42 3.84Q0 3.79 .42 3.84Q.3 4.05 0 4.06Q-.3 4.05 -.42 3.84Z');
    ctx.fillStyle = '#26343a';
    ctx.fill(fr);
    trait(fr, '#59666b', 0.014);
    rug.fill(fr);
    for (const x of [ctx, lum]) {
      x.fillStyle = x === ctx ? '#f4f6f4' : '#fff';
      x.beginPath();
      x.arc(0, 3.92, 0.075, 0, 7);
      x.fill();
    }
    // plis du capot et prises d'air
    trait(new Path2D('M-.93 2.6L-.55 2.32L.55 2.32L.93 2.6'), 'rgba(120,140,145,.35)', 0.012);
    ctx.fillStyle = '#000';
    for (const cote of [-1, 1])
      for (let i = 0; i < 6; i++)
        for (let j = 0; j <= i; j++)
          ctx.fillRect(cote * (0.42 + i * 0.045) - 0.012, 2.42 + j * 0.03 - i * 0.012, 0.026, 0.017);
    // feuille d'érable à la place du logo
    ctx.save();
    ctx.translate(0, 2.15);
    ctx.scale(1, -1);
    ctx.fillStyle = coulFeuille;
    leafPath(ctx, 0, 0, 0.13);
    ctx.restore();
    // phares en amande
    for (const cote of [-1, 1]) {
      const amande = [
          [0.46, 1.8],
          [0.62, 1.95],
          [0.86, 2.1],
          [1.12, 2.16],
          [1.08, 1.94],
          [0.82, 1.76],
        ],
        phare = forme(amande, cote),
        coeur = forme(
          amande.map(([px, py]) => [0.8 + (px - 0.8) * 0.72, 1.94 + (py - 1.94) * 0.66]),
          cote,
        );
      ctx.fillStyle = '#2c3a41';
      ctx.fill(phare);
      trait(phare, '#8b989c', 0.013);
      rug.fill(phare);
      ctx.fillStyle = '#9fb0b6';
      ctx.fill(coeur);
      lum.fillStyle = '#23282a';
      lum.fill(coeur);
      lum.fillStyle = '#fff';
      for (const [px, py] of [
        [0.7, 1.93],
        [0.88, 1.98],
      ]) {
        lum.beginPath();
        lum.arc(px * cote, py, 0.045, 0, 7);
        lum.fill();
      }
    }
    // essuie-glace
    trait(new Path2D('M.12 2.5L-.3 3.05M.05 2.52L-.18 2.96'), '#05080a', 0.022);
    trait(new Path2D('M-.52 3.28L-.12 2.74'), '#05080a', 0.026);
    // capot d'attelage : pourtour et joint central
    trait(
      new Path2D('M-1 1.68Q0 1.76 1 1.68M-1 1.68Q-1.04 1.1 -.9 .74M1 1.68Q1.04 1.1 .9 .74M0 1.72L0 .6'),
      'rgba(0,8,6,.75)',
      0.016,
    );
    return calques;
  },
  // vue de côté du nez (z, y) : jupe en vague, hublot de cabine, porte et trappes
  pxFlanc = 170,
  peinsFlanc = cote => {
    const calques = [toileVide(8.2 * pxFlanc, 4.4 * pxFlanc), null, toileVide(8.2 * pxFlanc, 4.4 * pxFlanc)],
      [ctx, , rug] = calques;
    for (const x of [ctx, rug]) {
      x.translate(0, 4.4 * pxFlanc);
      x.scale(pxFlanc, -pxFlanc);
      x.lineJoin = 'round';
    }
    const vague = 'M8.3 .73L6.3 .73C5.6 .75 5.2 1.12 4.4 1.12C3.5 1.12 3 .74 2 .64Q1 .58 0 .6';
    ctx.fillStyle = coulJupe;
    ctx.fill(new Path2D(vague + 'L0 0L8.3 0Z'));
    ctx.strokeStyle = coulFilets;
    ctx.lineWidth = 0.06;
    ctx.stroke(new Path2D(vague));
    const trace_ = (chemin, epais = 0.014, coul = 'rgba(0,10,7,.6)') => {
      ctx.strokeStyle = coul;
      ctx.lineWidth = epais;
      ctx.stroke(new Path2D(chemin));
    };
    // hublot en goutte
    for (const x of [ctx, rug]) x.translate(-1.02, 0);
    const chemin = new Path2D(
      'M4.75 2.72Q5 3.2 5.5 3.28L5.78 3.28Q5.92 3.27 5.92 3.12L5.9 2.42Q5.88 2.26 5.7 2.3Q4.95 2.45 4.75 2.72Z',
    );
    ctx.fillStyle = coulBande;
    ctx.fill(chemin);
    ctx.strokeStyle = '#0a0f0e';
    ctx.lineWidth = 0.07;
    ctx.stroke(chemin);
    const degrade = ctx.createLinearGradient(0, 2.4, 0, 3.2);
    degrade.addColorStop(0, '#1a262c');
    degrade.addColorStop(1, '#4b5f68');
    ctx.save();
    ctx.clip(chemin);
    ctx.fillStyle = degrade;
    ctx.fillRect(5, 2.4, 0.84, 0.8);
    ctx.restore();
    rug.fillStyle = rugVitre;
    rug.fill(chemin);
    // porte de service, trappes, main montoire
    trace_('M7 .8L7 3.45L7.62 3.45L7.62 .8Z', 0.022);
    trace_('M3.1 1.02L3.25 1.95L3.85 2L4 1.2Z M4.25 1.5h.4v.4h-.4Z M4.2 3.42h.45v.12h-.45Z');
    trace_('M7.1 1.2V2.4M7.52 1.2V2.4', 0.03, '#a9b3b1');
    // numéro
    ctx.save();
    ctx.translate(cote > 0 ? 2.45 : 3.1, 1.5);
    ctx.scale(cote / 100, -1 / 100);
    ctx.fillStyle = coulFilets;
    ctx.font = '700 26px Overpass,Arial,sans-serif';
    ctx.fillText('1001', 0, 0);
    ctx.restore();
    return calques;
  };
const projetteNez = (calques, len) => {
  // chaque point de la peinture du nez va chercher sa couleur dans la vue de face puis de côté
  const vueFace = peinsFace(),
    vuesCote = [peinsFlanc(1), peinsFlanc(-1)],
    px = calque =>
      calque && {
        d: calque.getImageData(0, 0, calque.canvas.width, calque.canvas.height).data,
        w: calque.canvas.width,
        h: calque.canvas.height,
      },
    pxFace_ = vueFace.map(px),
    pxCote = vuesCote.map(vue => vue.map(px)),
    nbCol = Math.ceil((6.85 / len) * largPeinture),
    im = calques.map(calque => calque.getImageData(0, 0, nbCol, hautPeinture)),
    mets = (dest, iDest, source, x, y) => {
      x = Math.round(x);
      y = Math.round(y);
      if (!source || x < 0 || y < 0 || x >= source.w || y >= source.h) return;
      const iSrc = (y * source.w + x) * 4,
        alpha = source.d[iSrc + 3] / 255;
      if (alpha)
        for (let canal = 0; canal < 3; canal++)
          dest[iDest + canal] += (source.d[iSrc + canal] - dest[iDest + canal]) * alpha;
    };
  for (let ligne = 0; ligne < hautPeinture; ligne++) {
    const part = (ligne + 0.5) / hautPeinture;
    let iSec = 1;
    while (iSec < nSection - 1 && vSection[iSec] < part) iSec++;
    const entre = (part - vSection[iSec - 1]) / (vSection[iSec] - vSection[iSec - 1]),
      x0 = mix(section[iSec - 1][0], section[iSec][0], entre),
      y0 = mix(section[iSec - 1][1], section[iSec][1], entre);
    for (let col_ = 0; col_ < nbCol; col_++) {
      const z = zDeU(((col_ + 0.5) / largPeinture) * len),
        [x, y] = pointNez(z, x0, y0),
        iDest = (ligne * nbCol + col_) * 4;
      for (let i = 0; i < 3; i++) {
        mets(im[i].data, iDest, pxCote[x0 < 0 ? 0 : 1][i], z * pxFlanc, (4.4 - y) * pxFlanc);
        if (z < 5.4) mets(im[i].data, iDest, pxFace_[i], (x + 1.5) * pxFace, (4.4 - y) * pxFace);
      }
    }
  }
  calques.forEach((calque, i) => calque.putImageData(im[i], 0, 0));
};
// échancrures des bogies : la caisse est percée
const perceBogies = (ctx, versX, side, z0, z1) => {
  ctx.fillStyle = '#000';
  ctx.globalCompositeOperation = 'destination-out';
  side(ctx, versY => {
    ctx.beginPath();
    const bas_ = versY(0.2),
      haut_ = versY(0.98),
      arrondi = versX(0.4);
    ctx.moveTo(versX(z0) - arrondi, bas_);
    ctx.quadraticCurveTo(versX(z0), haut_, versX(z0) + arrondi, haut_);
    ctx.lineTo(versX(z1) - arrondi, haut_);
    ctx.quadraticCurveTo(versX(z1), haut_, versX(z1) + arrondi, bas_);
    ctx.fill();
  });
  ctx.globalCompositeOperation = 'source-over';
};
const longCaisse = longVoiture - 0.55;

// peinture d’une voiture : g couleur, e lumière, q rugosité
function peinsVoiture({ g: ctx, e: lum, X: versX, side, q: rug }) {
  peinsFond(ctx, versX, side, longCaisse);
  side(ctx, (versY, s) => {
    // joints de caisse
    ctx.fillStyle = 'rgba(0,10,7,.45)';
    for (const z of [2.05, 3.42, 16.5]) rectArrondi(ctx, versX(z), versY(0.76), versX(z + 0.02), versY(3.7), 0);
    // baies : deux groupes par niveau, vitres séparées par de fins montants
    const baies = (z0, nb, pas, y0, y1) => {
      ctx.fillStyle = coulBande;
      rectArrondi(ctx, versX(z0 - 0.07), versY(y0 - 0.07), versX(z0 + nb * pas - 0.01), versY(y1 + 0.07), 22);
      for (let i = 0; i < nb; i++) {
        const gauche = versX(z0 + i * pas),
          droite = versX(z0 + i * pas + pas - 0.08),
          degrade = ctx.createLinearGradient(gauche, versY(y0), droite, versY(y1));
        degrade.addColorStop(0, '#1b272d');
        degrade.addColorStop(0.55, '#33434a');
        degrade.addColorStop(1, '#5a6d75');
        ctx.fillStyle = degrade;
        rectArrondi(ctx, gauche, versY(y0), droite, versY(y1), 12);
        rug.fillStyle = rugVitre;
        rectArrondi(rug, gauche, versY(y0), droite, versY(y1), 12);
        lum.fillStyle = (i * 7 + nb + (y0 > 2 ? 2 : 0)) % 6 === 3 ? '#b98d52' : '#ffdca6';
        rectArrondi(lum, gauche + 4, versY(y0 + 0.04), droite - 4, versY(y1 - 0.04), 10);
      }
    };
    baies(3.6, 3, 1.6, 1.16, 1.84);
    baies(10.05, 4, 1.57, 1.16, 1.84);
    baies(0.55, 1, 1.35, 2.64, 3.32);
    baies(3.6, 4, 1.6, 2.64, 3.32);
    baies(10.05, 4, 1.57, 2.64, 3.32);
    // porte
    ctx.fillStyle = coulFilets;
    rectArrondi(ctx, versX(2.2), versY(0.62), versX(3.3), versY(2.55), 12);
    ctx.fillStyle = coulBande;
    rectArrondi(ctx, versX(2.52), versY(1.2), versX(2.98), versY(2.36), 14);
    rug.fillStyle = rugVitre;
    rectArrondi(rug, versX(2.52), versY(1.2), versX(2.98), versY(2.36), 14);
    lum.fillStyle = '#ffe6bd';
    rectArrondi(lum, versX(2.55), versY(1.24), versX(2.95), versY(2.32), 12);
    ctx.fillStyle = 'rgba(20,25,28,.7)';
    rectArrondi(ctx, versX(2.74), versY(0.62), versX(2.76), versY(2.55), 0);
    rectArrondi(ctx, versX(2.2), versY(0.6), versX(3.3), versY(0.64), 0);
    // afficheur de destination
    const ec = (x, texte, z, y, corps, coul) => {
      x.save();
      x.translate(versX(z), versY(y));
      x.scale(((s > 0 ? 1 : -1) * versX(1)) / 100, ((s > 0 ? -1 : 1) * Math.abs(versY(2) - versY(1))) / 100);
      x.fillStyle = coul;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = `700 ${corps}px Overpass,Arial,sans-serif`;
      x.fillText(texte, 0, 0);
      x.restore();
    };
    ctx.fillStyle = coulBande;
    rectArrondi(ctx, versX(8.6), versY(1.62), versX(9.7), versY(1.94), 8);
    for (const x of [ctx, lum]) {
      ec(x, LGN.gares[0], 9.15, 1.85, 13, '#ffb03a');
      ec(x, LGN.gares.at(-1), 9.15, 1.7, 13, '#ffb03a');
    }
  });
  // toit : longues nervures, presque invisibles
  ctx.fillStyle = 'rgba(60,60,50,.16)';
  for (const part of [0.43, 0.47, 0.53, 0.57])
    ctx.fillRect(versX(0.8), part * hautPeinture, versX(longCaisse - 1.6), 3);
  perceBogies(ctx, versX, side, 0, 1.75);
  perceBogies(ctx, versX, side, longCaisse - 1.75, longCaisse);
}
// peinture d’une motrice
function peinsMotrice({ g: ctx, e: lum, X: versX, side, q: rug }) {
  peinsFond(ctx, versX, side, longMotrice - 0.35, 1);
  side(ctx, (versY, s) => {
    // flancs lisses : seulement les joints
    ctx.fillStyle = 'rgba(0,10,7,.5)';
    for (const z of [6.8, 17.2]) rectArrondi(ctx, versX(z), versY(0.76), versX(z + 0.025), versY(3.7), 0);
    rectArrondi(ctx, versX(6.8), versY(3.42), versX(17.2), versY(3.44), 0);
    // persiennes du toit
    for (const z of [6.95, 8.5, 10.05, 11.6, 14.7])
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = 'rgba(50,54,48,.62)';
        rectArrondi(ctx, versX(z), versY(3.78 + i * 0.045), versX(z + 1.4), versY(3.8 + i * 0.045), 0);
      }
    // feuille d'érable, dressée des deux côtés
    ctx.save();
    ctx.translate(versX(10.6), versY(2.15));
    ctx.scale(versX(1), Math.abs(versY(2.2) - versY(1.2)) * (s > 0 ? -1 : 1));
    ctx.fillStyle = coulFeuille;
    leafPath(ctx, 0, 0, 1.12);
    ctx.restore();
  });
  projetteNez([ctx, lum, rug], longMotrice - 0.35);
  // fosse du pantographe
  ctx.fillStyle = '#23292b';
  ctx.fillRect(versX(13.15), 0.43 * hautPeinture, versX(1.4), 0.14 * hautPeinture);
  perceBogies(ctx, versX, side, 12.85, 16.65);
}
// peinture d’un module technique
function peinsModule(ctx, versX, side) {
  peinsFond(ctx, versX, side, longModule);
  side(ctx, versY => {
    ctx.fillStyle = 'rgba(0,10,7,.45)';
    for (const [xa, ya, xb, yb] of [
      [0.35, 1.05, 0.36, 3.3],
      [2.3, 1.05, 2.31, 3.3],
      [0.35, 3.28, 2.31, 3.3],
      [0.35, 2.3, 2.31, 2.32],
      [0.35, 1.05, 2.31, 1.07],
    ])
      rectArrondi(ctx, versX(xa), versY(ya), versX(xb), versY(yb), 0);
  });
  perceBogies(ctx, versX, side, 1.25, 4.6);
}
// motrice : nez, dessous caréné, bogies et pantographe
function monteMotrice({ hd, und, pn, loft, bogie, len, c: caisse_, A: ajoute, hf }) {
  const zs = Array.from({ length: 13 }, (_, i) => zDeU((rayonBout * i) / 12));
  for (let z = 0.75; z < 7.1; z += 0.25) zs.push(z);
  zs.push(11, len);
  caisse_.userData.body = ajoute(
    loft(zs, z => (x, y) => pointNez(z, x, y), len, uDeZ),
    hd,
  );
  // dessous caréné : il ferme la caisse sous le nez et le premier bogie
  {
    const pts = [],
      x = [],
      zNez = zs.filter(z => z <= 6.4);
    zNez.forEach((z, i) => {
      for (const xBas of [-1.18, -0.6, 0, 0.6, 1.18]) {
        const [px, py] = pointNez(z, xBas, 0.28);
        pts.push(px, py - 0.07 * (1 - Math.abs(xBas) / 1.18) * Math.min(1, z * 3), z - hf);
      }
      if (i)
        for (let j = 0; j < 4; j++) {
          const base = (i - 1) * 5 + j;
          x.push(base, base + 1, base + 5, base + 1, base + 6, base + 5);
        }
    });
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setIndex(x);
    geo.computeVertexNormals();
    ajoute(geo, new T3.MeshStandardMaterial({ color: new T3.Color(coulJupe), roughness: 0.6, side: T3.DoubleSide }));
  }
  ajoute(merge([...bogie(-hf + 4.3), ...bogie(hf - 2.9), box(2.2, 0.35, 5.2, 0, 0.42, 0.9)]), und);
  ajoute(merge([box(0.9, 0.05, 0.9, 0, 4.33, hf - 3.8)]), pn);
  // pantographe
  const tiges = [],
    bar = (y0, z0, y1, z1, x, epais) => {
      const dist = Math.hypot(y1 - y0, z1 - z0);
      tiges.push(
        new T3.BoxGeometry(epais, epais, dist)
          .rotateX(-Math.atan2(y1 - y0, z1 - z0))
          .translate(x, (y0 + y1) / 2, (z0 + z1) / 2),
      );
    };
  const z0 = hf - 4.1;
  bar(4.45, z0, 4.85, z0 + 1.3, 0, 0.1);
  bar(4.85, z0 + 1.3, 5.36, z0 + 0.1, -0.16, 0.06);
  bar(4.85, z0 + 1.3, 5.36, z0 + 0.1, 0.16, 0.06);
  tiges.push(
    box(1.65, 0.05, 0.09, 0, 5.38, z0 - 0.05),
    box(1.65, 0.05, 0.09, 0, 5.38, z0 + 0.25),
    // cornes de l'archet, recourbées vers le bas
    ...[-1, 1].flatMap(cote => [
      box(0.24, 0.045, 0.34, cote * 0.93, 5.35, z0 + 0.1).translate(0, 0, 0),
      box(0.05, 0.2, 0.05, cote * 1.04, 5.25, z0 + 0.1),
    ]),
    box(1.0, 0.08, 1.0, 0, 4.43, z0),
  );
  const pq = ajoute(merge(tiges), pn);
  pq.userData.pan = 1;
}
function mkTrain() {
  const [coach, mot, tech] = (PEINT ||= [
    peins(longCaisse, (ctx, lum, versX, side, rug) => {
      return peinsVoiture({ g: ctx, e: lum, X: versX, side, q: rug });
    }),
    peins(longMotrice - 0.35, (ctx, lum, versX, side, rug) => {
      return peinsMotrice({ g: ctx, e: lum, X: versX, side, q: rug });
    }),
    peins(
      longModule + 0.04,
      (ctx, lum, versX, side) => {
        return peinsModule(ctx, versX, side);
      },
      768,
    ),
  ]);
  const pm = (cartes, em) =>
    new T3.MeshPhysicalMaterial({
      map: cartes[0],
      emissiveMap: cartes[1],
      roughnessMap: cartes[2],
      emissive: em,
      emissiveIntensity: 0.12,
      roughness: 1,
      metalness: 0,
      envMapIntensity: 0.55,
      clearcoat: 0.12,
      clearcoatRoughness: 0.55,
      alphaTest: 0.5,
      side: T3.DoubleSide,
    });
  const gl = pm(coach, 0xffffff),
    gt = pm(tech, 0),
    hd = pm(mot, 0xffffff),
    tl = pm(mot, 0xff1a10);
  hd.emissiveIntensity = 1.6;
  tl.emissiveIntensity = 1.3;
  const und = lam(0x23272a),
    gang = lam(0x2f3436),
    pn = lam(0x8d9599);
  const loft = (zs, gabarit, len, avance = z => z) => {
    const pts = [],
      uv = [],
      ix = [];
    zs.forEach((z, i) => {
      const forme = gabarit(z);
      section.forEach(([x, y], j) => {
        if (typeof forme === 'function') pts.push(...forme(x, y), z - len / 2);
        else pts.push(x * forme[0], forme[2] + ((y - 0.28) / 4.04) * (forme[1] - forme[2]), z - len / 2);
        uv.push(avance(z) / len, vSection[j]);
        if (i < zs.length - 1 && j < nSection - 1) {
          const base = i * nSection + j;
          ix.push(base, base + 1, base + nSection, base + 1, base + nSection + 1, base + nSection);
        }
      });
    });
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    return geo;
  };
  const wheel = (x, z) => new T3.CylinderGeometry(0.46, 0.46, 0.13, 20).rotateZ(Math.PI / 2).translate(x, 0.46, z),
    bogie = z => [
      ...[-1.5, 1.5].flatMap(dz => [wheel(-0.75, z + dz), wheel(0.75, z + dz)]),
      box(2.1, 0.22, 3.5, 0, 0.62, z),
      // longerons, boîtes d'essieu, ressorts et amortisseurs, visibles par les échancrures
      ...[-1.12, 1.12].flatMap(x => [
        box(0.12, 0.2, 3.3, x, 0.66, z),
        ...[-1.5, 1.5].flatMap(dz => [
          box(0.18, 0.26, 0.34, x, 0.46, z + dz),
          new T3.CylinderGeometry(0.09, 0.09, 0.3, 10).translate(x, 0.74, z + dz * 0.72),
        ]),
        new T3.CylinderGeometry(0.2, 0.2, 0.42, 14).translate(x * 0.93, 0.9, z),
      ]),
    ];
  // fond sombre au bout de chaque caisse, pour qu'on ne voie pas à travers le jour entre caisse et soufflet
  const fond = z => {
    const forme = new T3.Shape(section.map(([x, y]) => new T3.Vector2(x * 0.96, mix(0.28, y, 0.96))));
    return new T3.ShapeGeometry(forme).translate(0, 0, z);
  };
  const noir = new T3.MeshBasicMaterial({ color: 0x0b0e10, side: T3.DoubleSide });
  const creeCaisse = (len, kind) => {
    const groupe = new T3.Group(),
      ajoute = (geo, matiere) => {
        const maille = new T3.Mesh(geo, matiere);
        groupe.add(maille);
        maille.castShadow = true;
        return maille;
      },
      hf = len / 2;
    if (kind === 'm') {
      monteMotrice({ hd, und, pn, loft, bogie, len, c: groupe, A: ajoute, hf });
    } else {
      // k : 0 voiture courante, -1 module technique devant, 1 derrière
      const caisse = (long, z0, mat, finAv, finAr) => {
        const maille = ajoute(
          loft(
            [0, 0.1, 0.18, long / 2, long - 0.18, long - 0.1, long],
            z => {
              const retrait = (z === 0 && finAv) || (z === long && finAr) ? 0.965 : 1;
              return [retrait, mix(0.28, 4.32, retrait), 0.28];
            },
            long,
          ),
          mat,
        );
        maille.position.z = z0;
        return maille;
      };
      if (kind === 'v') {
        caisse(len, 0, gl, 1, 1);
        ajoute(box(2.2, 0.36, len - 5, 0, 0.42, 0), und);
      } else {
        const cote = kind,
          long = len - longModule;
        caisse(long, (-cote * longModule) / 2, gl, cote > 0, cote < 0);
        const module = caisse(longModule, (cote * long) / 2, gt, 1, 0);
        if (cote > 0) module.rotation.y = Math.PI;
        ajoute(box(2.2, 0.36, long - 5, 0, 0.42, (-cote * longModule) / 2), und);
        ajoute(fond((cote * long) / 2 - (cote * longModule) / 2), noir);
      }
    }
    return groupe;
  };
  const groupe = new T3.Group(),
    cars = [],
    lens = [
      longMotrice,
      longVoiture + longModule,
      ...Array(7).fill(longVoiture),
      longVoiture + longModule,
      longMotrice,
    ];
  let cumul = 0;
  lens.forEach((long, i) => {
    const bout = i === 0 || i === 10,
      voiture = creeCaisse(bout ? long - 0.35 : long - 0.55, bout ? 'm' : i === 1 ? -1 : i === 9 ? 1 : 'v');
    voiture.userData.off = cumul + long / 2;
    voiture.userData.rev = i === 10;
    if (i === 10) voiture.userData.body.material = tl;
    if (bout)
      voiture.traverse(objet => {
        if (objet.userData.pan) objet.visible = i === 10;
      });
    cumul += long;
    cars.push(voiture);
    groupe.add(voiture);
  });
  // intercirculations et bogies articulés entre voitures. Soufflet : même section que la caisse, un peu en retrait,
  // en accordéon, assez long pour rester engagé dans les deux voitures en courbe
  const SF = 0.94,
    soufflet = loft(
      Array.from({ length: 15 }, (_, i) => i * 0.07),
      (z, retrait = Math.round(z / 0.07) % 2 ? SF - 0.045 : SF) => [retrait, mix(0.5, 4.32, retrait), 0.5],
      0.98,
    );
  gang.side = T3.DoubleSide;
  cars.forEach((voiture, i) => {
    const bout = i === 0 || i === 10,
      demi = (lens[i] - (bout ? 0.35 : 0.55)) / 2 - 0.06;
    voiture.add(new T3.Mesh(bout ? fond(demi) : merge([fond(demi), fond(-demi)]), noir));
  });
  let cumul2 = longMotrice;
  for (let i = 1; i < 11; i++) {
    const groupe2 = new T3.Group(),
      maille = new T3.Mesh(soufflet, gang);
    groupe2.add(maille);
    const maille2 = new T3.Mesh(merge(bogie(0)), und);
    maille2.castShadow = true;
    // aux bouts, le bogie porte la voiture sous le joint du module, pas sous l'attelage de la motrice
    maille2.position.z = i === 1 ? longModule + 0.2 : i === 10 ? -longModule - 0.2 : 0;
    groupe2.add(maille2);
    groupe2.userData.off = cumul2;
    groupe2.userData.rev = false;
    cumul2 += lens[i];
    cars.push(groupe2);
    groupe.add(groupe2);
  }
  // abscisse des joints depuis l'avant : bout du nez, articulations, bout arrière
  const joints = [0];
  for (const long of lens) joints.push(joints[joints.length - 1] + long);
  groupe.userData = { cars, joints, len: cumul, gl, mats: [gl, gt, hd, tl] };
  return groupe;
}
const train = mkTrain(),
  onc = mkTrain();
sc.add(train, onc);
let oncS = -1e9;
// train arrêté à Laval : passe par la voie à quai
// repère du train : mêmes fonctions, en distance parcourue, tournées dans le sens de marche
const flip = pt => {
    pt.hx = -pt.hx;
    pt.hy = -pt.hy;
    pt.g = -pt.g;
    return pt;
  },
  vAt = (dist, dec = 0, dh = 0) => (DIR > 0 ? at(dist, dec, dh) : flip(at(longLigne - dist, -dec, dh))),
  vAtT = (dist, dec = 2.25, dh = 0) => (DIR > 0 ? atT(dist, dec, dh) : flip(atT(longLigne - dist, -dec, dh))),
  vVia = dist => isVia(PS(dist)),
  vG = (x, y, dist) => gA(x, y, PS(dist));
function atT(s, dec = 2.25, dh = 0) {
  if (s >= V0) return (Math.abs(dec) === 2.25 ? dec < 0 : DIR < 0) ? retour(s, dec, dh) : at(s, dec, dh);
  if (!op.stop || pli(s) < LS - 170 || pli(s) > LE + 195) return at(s, dec, dh);
  const pt = at(s, dec + DIR * 4.5 * sdg(s), dh),
    devie = DIR * (sdg(s + 1) - sdg(s - 1)) * 2.25,
    x = pt.hx + pt.hy * devie,
    y = pt.hy - pt.hx * devie,
    dist = Math.hypot(x, y);
  pt.hx = x / dist;
  pt.hy = y / dist;
  return pt;
}
