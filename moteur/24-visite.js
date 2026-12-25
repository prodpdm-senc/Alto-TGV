// ---------- visite guidée : arrêts dans sim/visite.js ----------
const CHIFFRES = {
  finTunnel: fr(LAV / 1000, 1),
  kmTunnel: fr((LAV - 20 - TM) / 1000, 1),
  profMont: Math.round(Math.max(...Array.from({ length: 81 }, (_, i) => prof(2300 + i * 25)))), // le point le plus profond sous la montagne
  passages: AG.p.length,
  accesApres: AG.st && AG.st.ap[0],
  accesAvant: AG.st && AG.st.av[0],
  minutes: Math.round(sim({ stop: 1, vmax: 320, rel: 1 }).T / 60),
};
const rempli = texte => texte.replace(/\{(\w+)\}/g, (motif, cle) => CHIFFRES[cle] ?? motif);
const VIS = ARRETS.map(arret => ({
  ...arret,
  s: arret.s < 0 ? longLigne + arret.s : arret.s,
  titre: rempli(dico(arret.titre)),
  texte: rempli(dico(arret.texte)),
}));
async function visite(i) {
  const appel = ++vP,
    arret = VIS[i];
  if (vI < 0) {
    ferme();
    document.body.classList.add('vis');
    if (DIR < 0 || gare) sens(1, 0);
  }
  vI = i;
  $('vis').hidden = false;
  $('vn').textContent = trad`Arrêt ${i + 1} sur ${VIS.length} · km ${fr(arret.s / 1000, 1)}`;
  $('vt').textContent = arret.titre;
  $('vx').textContent = arret.texte;
  $('vav').disabled = !i;
  $('vsu').textContent = i < VIS.length - 1 ? trad`Suivant` : trad`Terminer`;
  resize();
  await pre(arret.s);
  if (appel !== vP) return;
  voir(arret.s, arret.zoom, arret.haut, arret.tour);
  frame(0, true);
}
function finVisite() {
  vP++;
  vI = -1;
  $('vis').hidden = true;
  document.body.classList.remove('vis');
  setCam('chase');
  resize();
}
$('vsu').onclick = () => {
  if (vI < VIS.length - 1) visite(vI + 1);
  else {
    finVisite();
    depOuvre();
  }
};
$('vav').onclick = () => visite(vI - 1);
$('vfin').onclick = finVisite;
addEventListener('keydown', evt => {
  if (vI < 0 || !$('dep').hidden) return;
  if (evt.key === 'Escape') finVisite();
  if (evt.key === 'ArrowRight' && vI < VIS.length - 1) visite(vI + 1);
  if (evt.key === 'ArrowLeft' && vI) visite(vI - 1);
});
$('vgn').textContent = trad`${VIS.length} arrêts, environ 3 minutes`;
