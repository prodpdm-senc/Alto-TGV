// ---------- qualité d'image : paliers [pixels par point, lissage, ombrage de contact, ombres] ; en automatique, monte et descend selon la cadence mesurée ----------
const QN = [
  [0.75, 2, 0, 0],
  [1, 2, 0, 2048],
  [1.25, 2, 1, 2048],
  [1.5, 4, 1, 2048],
  [2, 4, 1, 2048],
  [3, 2, 1, 3072],
];
// « Élevée » : tous les effets restent ; seule la densité de pixels suit la cadence
const QH = [1.75, 2, 2.3, 2.6, 3].map(dens => [dens, devicePixelRatio > 2 ? 2 : 4, 1, 3072]);
let QT = QN;
let qN = -1,
  qK = '',
  qV = 'a',
  qC = 5,
  qH = 0,
  qW = 9e4, // attente avant de réessayer un palier abandonné, doublée à chaque échec
  qT = [],
  qB = 0,
  q30 = false,
  qP = null,
  qF = 0,
  qR = -1; // palier à reprendre à la sortie du repos
const qCfg = niv => {
  const [dens, ms, ao, om] = QT[niv];
  return [
    Math.min(dens, devicePixelRatio || 1, Math.max(1, Math.sqrt(6.2e6 / (innerWidth * innerHeight)))),
    ms,
    ao,
    om,
  ];
};
function niveau(niv) {
  const conf = qCfg(niv);
  qN = niv;
  qT = [];
  if (String(conf) === qK) return;
  qK = String(conf);
  qual.ms = conf[1];
  qual.ao = !!conf[2];
  shOn = !!conf[3];
  if (conf[3] && sun.shadow.mapSize.x !== conf[3]) {
    sun.shadow.mapSize.set(conf[3], conf[3]);
    sun.shadow.normalBias = (0.35 * conf[3]) / 2048;
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
  }
  rn.setPixelRatio(conf[0]);
  resize();
}
const qPas = delta => {
  let niv = qN + delta;
  while (niv > 0 && niv < QT.length - 1 && String(qCfg(niv)) === qK) niv += delta;
  return niv >= 0 && niv < QT.length && String(qCfg(niv)) !== qK ? niv : -1;
};
function qTic(raw, temps) {
  if (raw >= 250 || document.hidden) {
    qT = [];
    return;
  }
  qT.push(raw);
  if (qT.length < 45) return;
  const mediane = qT.sort((prem, suiv) => prem - suiv)[22],
    rate_ = qT.filter(duree => duree > 25).length / 45; // part d'images manquées : la médiane seule ne voit pas les saccades
  qT = [];
  qF = mediane;
  if (qV === 'b') return;
  if (qP && !q30) {
    if (mediane > 31 && mediane < 36) {
      if (++qP.k >= 3 || qPas(-1) < 0) {
        q30 = true;
        qC = 5;
        qB = 0;
        const avant = qP.n;
        qP = null;
        niveau(avant);
        return;
      }
    } else qP = null;
  } // trois baisses sans effet, cadence collée à 30 : c'est l'appareil qui la plafonne (économie d'énergie)
  if (mediane > (q30 ? 40 : 25) || (!q30 && rate_ > 0.25 && (qV === 'h' || qN > 3))) {
    qB = 0;
    const baisse = qPas(-1);
    if (baisse >= 0) {
      if (qH && qC === 5) qW *= 2;
      qC = qN - 1;
      qH = temps;
      if (!qP && mediane > 31 && mediane < 36) qP = { n: qN, k: 0 };
      niveau(baisse);
    }
  } else if (mediane < (q30 ? 36 : 19) && (q30 || rate_ < 0.1)) {
    if (q30 && mediane < 25) q30 = false;
    if (qC < 5 && temps - qH > qW) qC = 5;
    if (++qB >= 3) {
      qB = 0;
      const monte = qPas(1);
      if (monte >= 0 && monte <= qC) niveau(monte);
    }
  } else qB = 0;
}
const qSet = val => {
  qV = val;
  qC = 5;
  qB = 0;
  qP = null;
  qH = 0;
  qW = 9e4;
  q30 = false;
  QT = val === 'h' ? QH : QN;
  qR = -1;
  niveau(val === 'h' ? 4 : val === 'b' ? 1 : (navigator.hardwareConcurrency || 8) <= 2 ? 1 : TAC.matches ? 3 : 4);
};
{
  let val = 'a';
  try {
    val = localStorage.getItem('qualite') || 'a';
  } catch (err) {}
  $('qlt').value = val;
  qSet($('qlt').value || 'a');
  $('qlt').onchange = evt => {
    try {
      localStorage.setItem('qualite', evt.target.value);
    } catch (_) {}
    qSet(evt.target.value);
  };
  setInterval(() => {
    if (!$('pset').hidden)
      $('qin').textContent =
        trad`Image calculée : ${rn.domElement.width} × ${rn.domElement.height} pixels` +
        (qF ? trad`, ${fr(1000 / qF)} images/s` : '');
  }, 500);
}
// au repos (train arrêté, hors visite, aucun geste depuis 1,5 s), 10 images/s suffisent : l'appareil chauffe moins et la batterie dure plus
let geste = 0,
  repos = false,
  nImg = 0;
for (const nomEvt of [
  'pointerdown',
  'pointermove',
  'pointerup',
  'wheel',
  'keydown',
  'click',
  'input',
  'change',
  'resize',
])
  addEventListener(nomEvt, () => (geste = performance.now()), { capture: true, passive: true });
const loop = temps => {
  window.__noloop || requestAnimationFrame(loop);
  const avant = repos;
  repos = !play && vI < 0 && temps - geste > 1500;
  // image arrêtée : belle définition tout de suite ; au premier geste, retour au palier que l'appareil tient
  if (repos !== avant && qV !== 'b') {
    if (repos) {
      qR = qN;
      if (qN < 4) niveau(4);
    } else if (qR >= 0 && qR !== qN) niveau(qR);
  }
  if (repos && temps - last < 95) return;
  const raw = temps - last,
    dt = Math.min(raw / 1000 || 0, 0.1);
  last = temps;
  if (!repos && !avant) qTic(raw, temps); // les images espacées du repos ne disent rien de la cadence
  nImg++;
  frame(dt);
};
window.__noloop || requestAnimationFrame(loop);
// commandes pour les tests et les images (atelier.py)
window.__ride = {
  pas: frame,
  // contrôle : morceaux de route, talus ou pont dessinés dans le gabarit de la voie (±4,2 m, de 0,3 à 5,6 m au-dessus du rail)
  async gabarit(c0, c1) {
    const trouves = [];
    for (let ci = c0; ci < c1; ci++) {
      await ready(ci);
      const groupe = build(ci),
        origine = groupe.userData.o,
        vu = new Set();
      for (const objet of groupe.children) {
        if (objet.material !== matieres.bank && objet.material !== matieres.road && objet.material !== matieres.chem)
          continue;
        const positions = objet.geometry.attributes.position.array,
          idx = objet.geometry.index ? objet.geometry.index.array : null,
          nb = idx ? idx.length : positions.length / 3;
        for (let i = 0; i < nb; i += 3) {
          const [ia, ib, ic] = [0, 1, 2].map(coin => (idx ? idx[i + coin] : i + coin) * 3),
            taille = Math.max(
              ...[0, 2].map(
                axe =>
                  Math.max(positions[ia + axe], positions[ib + axe], positions[ic + axe]) -
                  Math.min(positions[ia + axe], positions[ib + axe], positions[ic + axe]),
              ),
            ),
            N_ = clamp(Math.ceil(taille / 1.5), 2, 40);
          // triangle loin de la voie : rien à vérifier
          const px = (positions[ia] + positions[ib] + positions[ic]) / 3 + origine.x,
            py = origine.y - (positions[ia + 2] + positions[ib + 2] + positions[ic + 2]) / 3;
          let s0 = (ci + 0.5) * CL,
            p0;
          for (let k = 0; k < 3; k++) {
            p0 = at(s0);
            s0 = clamp(s0 + (px - p0.x) * p0.hx + (py - p0.y) * p0.hy, 0, longLigne - 1);
          }
          p0 = at(s0);
          if (Math.hypot(px - p0.x, py - p0.y) > 6 + 1.5 * taille) continue;
          for (let pu = 0; pu <= N_; pu++)
            for (let pv = 0; pv <= N_ - pu; pv++) {
              const interp = axe =>
                  positions[ic + axe] +
                  ((positions[ia + axe] - positions[ic + axe]) * pu) / N_ +
                  ((positions[ib + axe] - positions[ic + axe]) * pv) / N_,
                x = interp(0) + origine.x,
                y = origine.y - interp(2),
                z = interp(1) + origine.z;
              let s = (ci + 0.5) * CL;
              for (let k = 0; k < 3; k++) {
                const pt = at(s);
                s = clamp(s + (x - pt.x) * pt.hx + (y - pt.y) * pt.hy, 0, longLigne - 1);
              }
              const pt = at(s);
              if (Math.hypot(x - pt.x, y - pt.y) < 4.2 && z > pt.z + 0.3 && z < pt.z + 5.6 && !inTun(s))
                vu.add(Math.round(s / 10) * 10);
            }
        }
      }
      kill(groupe);
      if (vu.size) trouves.push([ci, Math.min(...vu), Math.max(...vu), vu.size]);
    }
    return trouves;
  },
  joue: val => (play = !!val),
  async shot(s, plan, part) {
    depFerme(true);
    seek(s);
    if (mode !== 'cine') goCine(true);
    SEQ.fill(plan);
    sh_ = null;
    await pre(s);
    frame(0, true);
    sh_.t = wall - sh_.d * part;
    frame(0, true);
  },
  visite,
  VIS,
  qTic,
  qE: () => [qN, qK, qC, q30],
  nImg: () => nImg,
  qSet,
  d: () => ({ nc: window.__nc, bt: window.__bt }),
  depart,
  async go(s, vue, opts = {}) {
    depFerme(true);
    if (opts.dir && opts.dir !== DIR) sens(opts.dir, opts.dir > 0 ? 0 : 2);
    seek(s);
    if (vue) setCam(vue);
    if (opts.sea != null) {
      $('sea').value = opts.sea;
      $('sea').onchange({ target: $('sea') });
    }
    if (opts.h) {
      hour = opts.h;
      light();
    }
    if (opts.yaw) yaw = opts.yaw;
    if (opts.pit) pit = opts.pit;
    if (opts.z) zoom = opts.z;
    await pre(s);
    frame(0, true);
    frame(0, true);
  },
  S: () => marche,
  devers,
  rame: () =>
    train.userData.cars.slice(0, 11).map(voiture => [voiture.position.toArray(), voiture.quaternion.toArray()]),
  sim,
  info: () => rn.info.render,
};
