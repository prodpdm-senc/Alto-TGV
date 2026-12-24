// Les quatre pages s'ouvrent dans un vrai navigateur, sans erreur, et les boutons principaux répondent
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const racine = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
let serveur, navigateur, adresse;

before(async () => {
  serveur = createServer(async (demande, reponse) => {
    let chemin = normalize(decodeURIComponent(demande.url.split('?')[0]));
    if (chemin.endsWith('/')) chemin += 'index.html';
    try {
      const contenu = await readFile(join(racine, chemin));
      reponse.writeHead(200, { 'Content-Type': TYPES[extname(chemin)] ?? 'application/octet-stream' }).end(contenu);
    } catch {
      reponse.writeHead(404).end();
    }
  });
  await new Promise(fini => serveur.listen(0, '127.0.0.1', fini));
  adresse = `http://127.0.0.1:${serveur.address().port}/`;
  navigateur = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
});
after(async () => {
  await navigateur?.close();
  serveur?.close();
});

async function ouvre(chemin) {
  const page = await navigateur.newPage({ viewport: { width: 402, height: 874 } });
  const erreurs = [];
  page.on('pageerror', erreur => erreurs.push(erreur.message));
  page.on('console', message => message.type() === 'error' && erreurs.push(message.text()));
  page.on('response', rep => rep.status() >= 400 && erreurs.push(`${rep.status()} ${rep.url()}`));
  // sans carte graphique, l'animation continue occuperait tout le processeur : on ne dessine que les images demandées
  await page.addInitScript(() => (window.__noloop = 1));
  await page.goto(adresse + chemin);
  return { page, erreurs };
}

describe('pages', { concurrency: 2 }, () => {
  for (const [chemin, langue] of [
    ['', 'fr'],
    ['en/', 'en'],
  ])
    test(`simulateur (${langue}) : accueil puis visite`, { timeout: 240000 }, async () => {
      const { page, erreurs } = await ouvre(chemin);
      await page.waitForSelector('#dep:not([hidden])', { timeout: 120000 });
      assert.equal(await page.getAttribute('html', 'lang'), langue);
      await page.click('#vgo');
      await page.waitForSelector('#dep', { state: 'hidden', timeout: 100000 });
      assert.ok(await page.isVisible('#vsu'));
      assert.deepEqual(erreurs, []);
      await page.close();
    });

  for (const chemin of ['etude/', 'en/etude/'])
    test(`${chemin} : la carte se dessine`, { timeout: 60000 }, async () => {
      const { page, erreurs } = await ouvre(chemin);
      await page.waitForSelector('#map polyline', { state: 'attached', timeout: 30000 });
      await page.waitForSelector('#map image', { state: 'attached', timeout: 30000 });
      await page.waitForLoadState('networkidle');
      assert.deepEqual(erreurs, []);
      await page.close();
    });
});
