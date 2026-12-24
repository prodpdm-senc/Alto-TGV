const got = [0, 0, 0, 0, 0],
  tot = 3.3e6,
  pr = i => octetsLus => {
    got[i] = octetsLus;
    $('lb').style.width = Math.min(100, ((got[0] + got[1] + got[2] + got[3] + got[4]) / tot) * 100) + '%';
    $('lm').textContent = trad`Chargement du relief… ${fr((got[0] + got[1] + got[2] + got[3] + got[4]) / 1e6, 1)} Mo`;
  };
let trace, land, elev, reseau, TR;
let NF;
try {
  NF = await (await charge('infra.json')).json();
  const recus = await Promise.all([
    get('route.json', pr(0)),
    get('land.webp', pr(1)),
    get('elev.webp', pr(2)),
    get('roads.json', pr(3)),
    get('pk/terr.webp', pr(4)),
  ]);
  {
    const terr = await pixels(recus[4], 3);
    TR = new Float32Array(terr.W * terr.H);
    for (let i = 0; i < TR.length; i++) TR[i] = (terr.d[i * 3] * 256 + terr.d[i * 3 + 1]) / 20 - 100;
  }
  reseau = JSON.parse(await recus[3].text());
  trace = JSON.parse(await recus[0].text());
  land = await pixels(recus[1], 1);
  elev = await pixels(recus[2], 3);
} catch (err) {
  panne(trad`Le relief n’a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.`);
  throw err;
}
for (let i = 0; i < land.d.length; i++) land.d[i] = Math.round(land.d[i] / 30);
const AG = (await charge('agri.json')
  .then(rep => rep.json())
  .catch(() => null)) || { p: [], ch: '', st: null };
for (const passage of AG.p) if (passage.k === 'p') NF.ov.push([passage.s, 4]); // passages agricoles (agri.py)
const nbPts = trace.n,
  DS = trace.ds,
  longLigne = (nbPts - 1) * DS,
  LAV = trace.lav,
  LS = trace.ls,
  LE = trace.le,
  LP = trace.lp,
  E2 = trace.C * trace.h;
const cls = (x, y) => {
  const i = ((x - trace.x0) / trace.C) | 0,
    j = ((y - trace.y0) / trace.C) | 0;
  return i < 0 || j < 0 || i >= land.W || j >= land.H ? 0 : land.d[j * land.W + i];
};
const ev = (i, j) => {
  i = clamp(i, 0, elev.W - 1);
  j = clamp(j, 0, elev.H - 1);
  const idx = (j * elev.W + i) * 3;
  return (elev.d[idx] * 256 + elev.d[idx + 1]) / 10 - 100;
};
const el = (x, y) => {
  const gx = (x - trace.x0) / E2 - 0.5,
    gy = (y - trace.y0) / E2 - 0.5,
    i = Math.floor(gx),
    j = Math.floor(gy),
    fx = gx - i,
    fy = gy - j;
  return mix(mix(ev(i, j), ev(i + 1, j), fx), mix(ev(i, j + 1), ev(i + 1, j + 1), fx), fy);
};
