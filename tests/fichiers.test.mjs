// Contrôles sans navigateur : sources, données, versions et liens
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const racine = new URL('..', import.meta.url).pathname;
const lire = nom => readFileSync(join(racine, nom), 'utf8');
const json = nom => JSON.parse(lire(nom));
const present = nom => existsSync(join(racine, nom));
const empreinte = octets => createHash('sha1').update(octets).digest('hex').slice(0, 8);

const moteur = lire('ride.js');
const versionDonnees = moteur.match(/const VDON = '(\w{8})'/)[1];
const PAGES = ['index.html', 'en/index.html', 'etude/index.html', 'en/etude/index.html'];

test('ride.js est bien l’assemblage des fichiers de moteur/', () => {
  const [base, ...suite] = json('moteur/ordre.json');
  const corps = suite.map(nom => lire('moteur/' + nom)).join('\n');
  const assemble = (lire('moteur/' + base) + '(async () => {\n' + corps + '})();\n')
    .replace('{ANGLAIS}', () => JSON.stringify(json('moteur/anglais.json')))
    .replace('{VERSION_DONNEES}', versionDonnees);
  assert.ok(assemble === moteur, 'ride.js et moteur/ diffèrent');
});

test('les fichiers JSON sont valides', () => {
  const noms = readdirSync(join(racine, 'pk')).filter(nom => nom.endsWith('.json'));
  for (const nom of [
    ...noms.map(n => 'pk/' + n),
    'route.json',
    'roads.json',
    'infra.json',
    'agri.json',
    'etude/donnees.json',
  ])
    assert.doesNotThrow(() => json(nom), nom);
});

test('les données demandées par le moteur sont toutes là', () => {
  const trace = json('route.json');
  const longueur = (trace.n - 1) * trace.ds;
  const attendus = ['land.webp', 'elev.webp', 'pk/terr.webp', 'pk/v.json', 'pk/vs.jpg'];
  for (const [x, y] of trace.tl) attendus.push(`pk/ete${x}_${y}.jpg`, `pk/aut${x}_${y}.jpg`, `pk/m${x}_${y}.webp`);
  for (let s = 0; s < longueur; s += 500) attendus.push(`pk/b${Math.floor(s / 5000)}.json`);
  for (let s = 0; s < longueur - 8; s += 8) if (s % 20000 === 0) attendus.push(`pk/c${s / 20000}.webp`);
  for (let i = 44; i < 360; i++) attendus.push(`pk/he${i}.jpg`, `pk/ha${i}.jpg`, `pk/k${Math.floor(i / 40)}.webp`);
  assert.deepEqual(
    [...new Set(attendus)].filter(nom => !present(nom)),
    [],
  );
});

test('le tracé est cohérent', () => {
  const trace = json('route.json');
  for (const cle of ['x', 'y', 'z']) assert.equal(trace[cle].length, trace.n, cle);
  for (let i = 1; i < trace.n; i++) {
    const pas = Math.hypot(trace.x[i] - trace.x[i - 1], trace.y[i] - trace.y[i - 1]);
    assert.ok(Math.abs(pas - trace.ds) < 1, `pas de ${pas.toFixed(2)} m au point ${i}`);
  }
});

test('les numéros de version suivent le contenu (sinon le navigateur garde l’ancien)', () => {
  for (const page of ['index.html', 'en/index.html'])
    assert.equal(lire(page).match(/ride\.js\?v=(\w{8})/)[1], empreinte(moteur), page);
  const noms = ['agri.json', 'elev.webp', 'infra.json', 'land.webp', 'roads.json', 'route.json'];
  noms.push(...readdirSync(join(racine, 'pk')).map(nom => 'pk/' + nom));
  const total = createHash('sha1');
  for (const nom of noms.sort()) total.update(readFileSync(join(racine, nom)));
  assert.equal(versionDonnees, total.digest('hex').slice(0, 8));
});

test('les liens et fichiers cités dans les pages existent', () => {
  for (const page of PAGES) {
    const html = lire(page);
    const base = new URL(html.match(/<base href="([^"]+)"/)?.[1] ?? '.', 'http://x/' + page);
    for (const [, lien] of html.replace(/<script>[\s\S]*?<\/script>/g, '').matchAll(/(?:href|src)="([^"#]+)[^"]*"/g)) {
      const url = new URL(lien, base);
      if (url.host !== 'x') continue;
      const chemin = decodeURIComponent(url.pathname.slice(1));
      assert.ok(present(chemin === '' || chemin.endsWith('/') ? chemin + 'index.html' : chemin), `${page} : ${lien}`);
    }
  }
});

test('les pages française et anglaise ont la même structure', () => {
  const ids = page => [...lire(page).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids('en/index.html'), ids('index.html'));
  assert.deepEqual(ids('en/etude/index.html'), ids('etude/index.html'));
});
