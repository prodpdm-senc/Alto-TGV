'use strict';
// Page « Carte et étude ». Données : donnees.json, fabriqué par atelier.py (etude_donnees)
const $ = i => document.getElementById(i),
  EN = document.documentElement.lang === 'en',
  MOTS = {"En tunnel":"In tunnel","Sur viaduc ou pont":"On viaduct or bridge","Au sol":"At ground level","La carte n’a pas pu être chargée. Rechargez la page.":"The map could not be loaded. Reload the page.","{0} à {1} km/h":"{0} to {1} km/h","Jusqu’à {0} km/h":"Up to {0} km/h","Corridor étudié":"Study corridor","Pointillé : tunnel":"Dashed: tunnel",", express à {0} km/h pour une limite de {1} km/h":", express at {0} km/h where the limit is {1} km/h",", courbe de {0} m":", {0} m curve","Distance":"Distance","Rayon":"Radius","Limite":"Limit","Hypothèse":"Assumption","Longueur":"Length","Rayon min.":"Min. radius","Express":"Express","Omnibus":"Stopping","Longueur Montréal–Ottawa":"Montréal–Ottawa length","dont voies VIA Bassin Peel → Gare Centrale":"of which VIA tracks, Peel Basin → Central Station","dont tunnel":"of which tunnel","dont voie VIA existante (Alexandria)":"of which existing VIA track (Alexandria)","Rayon minimal (hors tunnel)":"Minimum radius (outside tunnel)","Express (sans arrêt)":"Express (non-stop)","Omnibus (5 min à Laval)":"Stopping train (5 min at Laval)","Montréal → Laval (omnibus)":"Montréal → Laval (stopping train)","Vitesse moyenne express":"Express average speed","Scénario avis au marché, sans marge (express / omnibus)":"Market notice scenario, no margin (express / stopping)","Retenu: lissage de la courbe dessinée 250 m, rayon minimal 625 m":"Selected: drawn curve smoothed over 250 m, minimum radius 625 m","Lissage 150 m":"150 m smoothing","Lissage 400 m":"400 m smoothing","Rayon minimal 600 m (limite de la classe 120 km/h)":"Minimum radius 600 m (limit of the 120 km/h class)","Rayon minimal 800 m":"Minimum radius 800 m","Pire cas: vitesse limitée à 300 km/h, marge 20 km/h (280 km/h réels)":"Worst case: speed limited to 300 km/h, 20 km/h margin (280 km/h actual)","Pire cas: limitée à 300 km/h, marge 40 km/h":"Worst case: limited to 300 km/h, 40 km/h margin","Limitée à 300 km/h, sans marge (300 km/h réels)":"Limited to 300 km/h, no margin (300 km/h actual)","Montréal, bassin Peel":"Montréal, Peel Basin","Laval, autoroute 15":"Laval, Highway 15","Ottawa, gare VIA":"Ottawa, VIA station","Au-dessus du bassin Peel : 6 voies, 3 quais centraux de 260 m, station REM à l’ouest":"Above Peel Basin: 6 tracks, three 260 m island platforms, REM station to the west","Comme Aix-en-Provence TGV : 2 voies à quai et 2 voies centrales pour les express à 200 km/h. En tranchée d’environ 8 m dans le terre-plein de l’A-15, dont chaque chaussée s’écarte d’environ 2 m":"Like Aix-en-Provence TGV: 2 platform tracks and 2 centre tracks for express trains at 200 km/h. In a cut about 8 m deep in the A-15 median, with each roadway shifted by about 2 m","Gare VIA existante : 2 voies à quai et 2 voies centrales ; les voies se prolongent vers Toronto":"Existing VIA station: 2 platform tracks and 2 centre tracks; the tracks continue toward Toronto"}, // sim/anglais.json, section « etude »
  dico = k => {
    if (!EN) return k;
    if (MOTS[k] == null) console.error('sans traduction : ' + k);
    return MOTS[k] ?? k;
  },
  trad = (t, ...v) => dico(t.reduce((a, x, i) => a + `{${i - 1}}` + x)).replace(/\{(\d)\}/g, (m, i) => v[i]),
  // texte des données : un nombre seul n'a besoin que du point décimal
  dit = t => (/^[\d\s,.–—/]*(km|m|min|km\/h)?$/.test(t) ? (EN ? t.replace(/(\d),(?=\d)/g, '$1.').replace(/(\d) (?=\d{3})/g, '$1,') : t) : dico(t)),
  fr = (x, d = 1) => (EN ? x.toFixed(d) : x.toFixed(d).replace('.', ','));
// [vitesse maximale de la classe, couleur], de la plus lente à la plus rapide
const CLASSES = [
  [100, '#f4a300'],
  [160, '#e4572e'],
  [220, '#a4243b'],
  [300, '#2a7f9e'],
  [320, '#0b3c5d'],
];
const TYPES = { t: [trad`En tunnel`, '#8a97a0'], v: [trad`Sur viaduc ou pont`, '#ffd23f'], s: [trad`Au sol`, '#5f8f6b'] };
const Z = 10, // l'unité de la carte est le pixel d'une tuile de niveau 10
  PX = 256 * 2 ** Z;
const px = (la, lo) => [((lo + 180) / 360) * PX, ((1 - Math.asinh(Math.tan((la * Math.PI) / 180)) / Math.PI) / 2) * PX];
const classe = v => Math.max(0, CLASSES.findIndex(c => v <= c[0]));

(async () => {
  let D;
  try {
    // deux nouvelles tentatives si le réseau flanche, comme dans le simulateur
    for (let n = 0; !D; n++)
      try {
        const r = await fetch('donnees.json?v=906a7de8');
        if (!r.ok) throw Error(r.status);
        D = await r.json();
      } catch (e) {
        if (n === 2) throw e;
        await new Promise(f => setTimeout(f, 700 * (n + 1)));
      }
  } catch (e) {
    $('lk').textContent = trad`La carte n’a pas pu être chargée. Rechargez la page.`;
    $('voir').hidden = true;
    throw e;
  }
  Object.assign(TYPES, D.sortes);
  const P = D.ligne.map(p => px(...p)), // un point aux D.pas mètres
    KM = ((P.length - 1) * D.pas) / 1000,
    xy = km => P[Math.max(0, Math.min(P.length - 1, Math.round((km * 1000) / D.pas)))],
    pts = q => q.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' '),
    entre = (a, b) => P.slice(Math.round((a * 1000) / D.pas), Math.round((b * 1000) / D.pas) + 1);

  // ---------- carte ----------
  const svg = $('map'),
    trait = (q, c, w, x = '') =>
      `<polyline points="${pts(q)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" vector-effect="non-scaling-stroke" ${x}/>`;
  svg.innerHTML =
    '<g id="fond"></g><g id="cor">' +
    D.emp
      .map(r => `<polygon points="${pts(r.map(p => px(...p)))}" fill="#6b5b95" fill-opacity=".2" stroke="#6b5b95" vector-effect="non-scaling-stroke"/>`)
      .join('') +
    '</g><g id="lig">' +
    trait(P, '#fff', 9) +
    D.secs.map(s => trait(entre(s.a, s.b), CLASSES[classe(s.v)][1], 5, s.t ? 'stroke-dasharray="8 5"' : '')).join('') +
    '<g id="quais"></g></g>' +
    D.gares.map((g, i) => `<g class="pt" data-i="${i}"><circle r="7" fill="#fff" stroke="#12262c" stroke-width="3"/><text x="${g.dx}" y="${g.dy}" text-anchor="${g.an}">${g.court}</text></g>`).join('') +
    '<g id="ici"><circle r="11" fill="#ffd23f" stroke="#12262c" stroke-width="3"/></g>';
  let cx, cy, k, cw, ch, KMIN;
  const G = D.gares.map(g => px(...g.ll)),
    MPU = (40075016 * Math.cos(((D.lat ?? 45.5) * Math.PI) / 180)) / PX; // mètres par unité
  // le zoom de rue est réservé aux gares ; ailleurs, l'échelle reste celle d'un quartier
  const kmax = () => {
    const d = (Math.min(...G.map(g => Math.hypot(g[0] - cx, g[1] - cy))) * MPU) / 1000;
    return 20 * 5 ** Math.max(0, Math.min(1, (2.5 - d) / 1.2));
  };
  const boite = q => {
    const x = q.map(p => p[0]),
      y = q.map(p => p[1]);
    return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  };
  function cadre([a, b, c, d], m = 1.15) {
    cx = (a + c) / 2;
    cy = (b + d) / 2;
    k = Math.min(cw / ((c - a) * m), ch / ((d - b) * m));
    vue();
  }
  const F = new Map();
  // n'affiche que les fonds utiles à ce zoom : ils se chargent à la demande
  function fonds(x0, y0, x1, y1) {
    const zt = Z + Math.log2(k) + 0.35,
      veut = new Map(),
      met = (n, z, x, y, w, h) => {
        const s = 2 ** (Z - z) * 256;
        if (x * s < x1 && (x + w) * s > x0 && y * s < y1 && (y + h) * s > y0) veut.set(n, [z, x * s, y * s, w * s, h * s]);
      };
    for (const l of D.fonds) if (l.z <= Math.max(D.zmin ?? 10, zt + 0.6)) met(l.n, l.z, l.x, l.y, l.w / 256, l.h / 256);
    const z10 = D.fonds.find(l => l.z === 10);
    if (veut.has(z10.n) && x0 >= z10.x * 256 && y0 >= z10.y * 256 && x1 <= z10.x * 256 + z10.w && y1 <= z10.y * 256 + z10.h)
      for (const l of D.fonds) if (l.z < 10) veut.delete(l.n);
    for (const z in D.tuiles) if (+z <= zt + Math.min(1, Math.log2(devicePixelRatio || 1))) for (const [x, y] of D.tuiles[z]) met(`${z}_${x}_${y}`, +z, x * 4, y * 4, 4, 4);
    for (const [n, e] of F)
      if (!veut.has(n)) {
        e.remove();
        F.delete(n);
      }
    for (const [n, [z, x, y, w, h]] of veut) {
      if (F.has(n)) continue;
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      for (const [a, v] of Object.entries({ href: `cartes/${n}.webp`, x, y, width: w, height: h, preserveAspectRatio: 'none' })) e.setAttribute(a, v);
      e.z = z;
      const apres = [...$('fond').children].find(o => o.z > z);
      $('fond').insertBefore(e, apres || null);
      F.set(n, e);
    }
  }
  let att = 0;
  function vue() {
    k = Math.max(KMIN || 0, Math.min(kmax(), k));
    if (att) return;
    att = requestAnimationFrame(() => {
      att = 0;
      const w = cw / k,
        h = ch / k;
      svg.setAttribute('viewBox', `${cx - w / 2} ${cy - h / 2} ${w} ${h}`);
      fonds(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
      svg.querySelectorAll('.pt').forEach(g => g.setAttribute('transform', `translate(${G[g.dataset.i]}) scale(${1 / k})`));
      $('ici').setAttribute('transform', `translate(${xy(km)}) scale(${1 / k})`);
      $('quais').style.display = k > 25 ? '' : 'none';
      const m = MPU / k,
        L = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].find(v => v / m >= 60) || 50000;
      $('ech').innerHTML = `<i style="width:${L / m}px"></i>${L < 1000 ? L + ' m' : L / 1000 + ' km'}`;
    });
  }
  function zoom(f, x = cw / 2, y = ch / 2) {
    const mx = cx + (x - cw / 2) / k,
      my = cy + (y - ch / 2) / k;
    const v = Math.max(KMIN, Math.min(kmax(), k * f));
    k = v;
    cx = mx - (x - cw / 2) / k;
    cy = my - (y - ch / 2) / k;
    vue();
  }
  const VUES = { tout: () => cadre(boite(P)) };
  (D.vues || ['mtl', 'lav', 'ott']).forEach((v, i) => (VUES[v] = () => (([cx, cy] = G[i]), (k = Math.min(cw, ch * 1.6) / (900 / MPU)), vue())));
  document.querySelectorAll('[data-v]').forEach(b => (b.onclick = VUES[b.dataset.v]));
  // bouton sur une partie de la ligne : data-km="début,fin"
  document.querySelectorAll('[data-km]').forEach(b => (b.onclick = () => cadre(boite(entre(...b.dataset.km.split(',').map(Number))))));
  $('emp').onchange = e => ($('cor').style.display = e.target.checked ? '' : 'none');
  // sans le tracé, on voit le fond de carte et le corridor dessous ; les gares restent comme repères
  $('tra').onchange = e => ($('lig').style.display = $('ici').style.display = e.target.checked ? '' : 'none');
  $('zi').onclick = () => zoom(1.7);
  $('zo').onclick = () => zoom(1 / 1.7);
  svg.addEventListener('wheel', e => (e.preventDefault(), zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), e.offsetX, e.offsetY)), { passive: false });
  const doigts = new Map();
  let ecart = 0,
    bouge = 0;
  svg.onpointerdown = e => {
    svg.setPointerCapture(e.pointerId);
    if (!doigts.size) bouge = 0;
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    ecart = 0;
  };
  svg.onpointermove = e => {
    const o = doigts.get(e.pointerId);
    if (!o) return;
    const dx = e.clientX - o[0],
      dy = e.clientY - o[1],
      n = doigts.size;
    bouge += Math.hypot(dx, dy);
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    cx -= dx / k / n;
    cy -= dy / k / n;
    if (n === 2) {
      const [a, b] = [...doigts.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]),
        r = svg.getBoundingClientRect();
      if (ecart) zoom(d / ecart, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      ecart = d;
    }
    vue();
  };
  svg.onpointerup = svg.onpointercancel = e => {
    // toucher sans glisser : choisit le point de la ligne le plus proche
    if (e.type === 'pointerup' && doigts.size === 1 && bouge < 8 && $('tra').checked) {
      const r = svg.getBoundingClientRect(),
        x = cx + (e.clientX - r.left - cw / 2) / k,
        y = cy + (e.clientY - r.top - ch / 2) / k;
      let b = 0,
        m = 1e9;
      P.forEach((p, i) => {
        const d = Math.hypot(p[0] - x, p[1] - y);
        if (d < m) [m, b] = [d, i];
      });
      if (m * k < 44) choisir((b * D.pas) / 1000);
    }
    doigts.delete(e.pointerId);
    ecart = 0;
  };
  // quais et voies des gares, visibles de près
  $('quais').innerHTML = D.gares
    .map(g => {
      const A = g.axe.map(p => px(...p)),
        c = [0];
      for (let i = 1; i < A.length; i++) c.push(c[i - 1] + Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]) * MPU);
      const dec = (o, a, b) =>
        A.flatMap((p, i) => {
          if (c[i] < a || c[i] > b) return [];
          const q = A[Math.max(i - 3, 0)],
            r = A[Math.min(i + 3, A.length - 1)],
            l = Math.hypot(r[0] - q[0], r[1] - q[1]);
          return [[p[0] - (((r[1] - q[1]) / l) * o) / MPU, p[1] + (((r[0] - q[0]) / l) * o) / MPU]];
        });
      const T = [],
        Q = [],
        { tracks: n, spc, pw } = g.cfg;
      if (g.cfg.disp === 'isl') {
        const m = n / 2,
          j = pw + 3.4;
        let y = -(m * j + (m - 1) * spc) / 2;
        for (let i = 0; i < m; i++, y += j + spc) {
          T.push(y, y + j);
          Q.push([y + 1.7, y + 1.7 + pw]);
        }
      } else {
        for (let i = 0; i < n; i++) T.push((i - (n - 1) / 2) * spc);
        const m = T[n - 1] + 1.7;
        Q.push([m, m + pw], [-m - pw, -m]);
      }
      const a = g.off,
        b = g.off + g.cfg.len;
      return (
        T.map(t => trait(dec(t, a - 30, b + 30), '#12262c', 2)).join('') +
        Q.map(([u, v]) => `<polygon points="${pts([...dec(u, a, b), ...dec(v, a, b).reverse()])}" fill="#ffd23f" stroke="#12262c" vector-effect="non-scaling-stroke"/>`).join('')
      );
    })
    .join('');
  $('leg').innerHTML =
    CLASSES.map((c, i) => `<span style="--c:${c[1]}">${i ? trad`${CLASSES[i - 1][0] + 1} à ${c[0]} km/h` : trad`Jusqu’à ${c[0]} km/h`}</span>`).join('') + `<span style="--c:#6b5b95">${trad`Corridor étudié`}</span>${D.types.some(t => t[2] === 't') ? trad`Pointillé : tunnel` : ''}`;

  // ---------- profil de vitesse ----------
  const lire = (A, x) => {
      let i = D.d.findIndex(v => v >= x);
      if (i < 1) return A[i < 0 ? A.length - 1 : 0];
      const u = (x - D.d[i - 1]) / (D.d[i] - D.d[i - 1] || 1);
      return A[i - 1] + u * (A[i] - A[i - 1]);
    },
    type = x => D.types.find(t => x <= t[1]) || D.types[D.types.length - 1];
  let X, Y;
  function profil() {
    const W = $('prof').clientWidth,
      H = 250,
      g = 36,
      bas = H - 44;
    X = v => g + (v / KM) * (W - g - 10);
    Y = v => 10 + (1 - v / 330) * (bas - 10);
    const c = A => D.d.map((d, i) => X(Math.min(d, KM)).toFixed(1) + ',' + Y(A[i]).toFixed(1)).join(' ');
    let h = [0, 100, 200, 300].map(v => `<line x1="${g}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ffffff2b"/><text x="${g - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('');
    for (const [a, b, t] of D.types) h += `<rect x="${X(a)}" width="${Math.max(X(b) - X(a), 0.6)}" y="${bas + 5}" height="9" fill="${TYPES[t][1]}"/>`;
    for (const g of D.gares) h += `<text x="${X(g.km)}" y="${H - 8}" text-anchor="${g.km < 1 ? 'start' : g.km > KM - 15 ? 'end' : 'middle'}">${g.km > 1 && g.km < 20 && X(g.km) - X(0) < 80 ? '' : g.court}</text>`;
    h += `<polyline points="${c(D.om)}" fill="none" stroke="#7cc4ff" stroke-width="2.5" stroke-dasharray="6 4"/><polyline points="${c(D.ex)}" fill="none" stroke="#ffd23f" stroke-width="2.5"/><line id="cur" y1="6" y2="${bas + 14}" stroke="#fff" stroke-width="2"/><circle id="cup" r="5" fill="#fff"/>`;
    $('prof').innerHTML = h;
    $('pos').style.cssText = `margin-left:${g - 8}px;width:calc(100% - ${g - 6}px)`;
  }
  const vers = e => (e.buttons || e.type === 'click') && choisir(((e.offsetX - X(0)) / (X(KM) - X(0))) * KM);
  $('prof').onclick = $('prof').onpointermove = vers;
  $('types').innerHTML = Object.entries(TYPES)
    .filter(([t]) => D.types.some(q => q[2] === t))
    .map(([t, [n, c]]) => `<span style="--c:${c}">${n}${EN ? '' : ' '}: ${fr(D.types.reduce((s, q) => s + (q[2] === t ? q[1] - q[0] : 0), 0))} km</span>`)
    .join('');

  // ---------- position choisie, commune à la carte et au profil ----------
  let km = D.km ?? 54.2;
  function choisir(v) {
    km = Math.max(0, Math.min(KM, v));
    const s = D.secs.find(s => km <= s.b) || D.secs[D.secs.length - 1];
    $('lk').textContent = `Km ${fr(km)}`;
    $('lt').textContent = TYPES[type(km)[2]][0].toLowerCase() + trad`, express à ${Math.round(lire(D.ex, km))} km/h pour une limite de ${s.v} km/h` + (s.r && s.r < 6000 ? trad`, courbe de ${s.r.toLocaleString(EN ? 'en-CA' : 'fr-CA')} m` : '');
    $('voir').href = $('sim').getAttribute('href') + `#km=${km.toFixed(1)}`;
    $('langue').href = $('langue').getAttribute('href').split('#')[0] + `#km=${km.toFixed(1)}`;
    $('pos').value = km;
    $('pos').setAttribute('aria-valuetext', $('lk').textContent + ', ' + $('lt').textContent);
    const x = X(km);
    $('cur').setAttribute('x1', x);
    $('cur').setAttribute('x2', x);
    $('cup').setAttribute('cx', x);
    $('cup').setAttribute('cy', Y(lire(D.ex, km)));
    $('ici').setAttribute('transform', `translate(${xy(km)}) scale(${1 / k})`);
    history.replaceState(null, '', location.pathname + `#km=${km.toFixed(1)}`);
    dispatchEvent(new CustomEvent('km', { detail: km }));
  }
  $('pos').max = KM;
  $('pos').oninput = e => choisir(+e.target.value);

  // ---------- tableaux ----------
  const lignes = (T, tete) => (tete ? `<tr>${tete.map(t => `<th>${t}</th>`).join('')}</tr>` : '') + T.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
  $('cmp').innerHTML = lignes(D.chiffres.map(r => r.map(dit)));
  $('gares').innerHTML = lignes(D.gares.map(g => [`<b>${dico(g.nom)}</b><small>${dico(g.status)}</small>`]));
  $('courbes').innerHTML = lignes(D.courbes.map(r => r.map(dit)), [trad`Distance`, trad`Rayon`, trad`Limite`]);
  $('sens').innerHTML = lignes(D.sens.map(r => r.map(dit)), [trad`Hypothèse`, trad`Longueur`, trad`Rayon min.`, trad`Express`, trad`Omnibus`]);

  const taille = () => {
    cw = $('carte').clientWidth;
    ch = $('carte').clientHeight;
  };
  taille();
  k = 1;
  const h = /km=([\d.]+)/.exec(location.hash);
  if (h) km = +h[1];
  VUES.tout();
  KMIN = k * 0.6;
  if (h) {
    [cx, cy] = xy(km);
    k = 6;
    vue();
  }
  profil();
  choisir(km);
  addEventListener('resize', () => {
    taille();
    vue();
    profil();
    choisir(km);
  });
  document.body.dataset.pret = 1;
})();
