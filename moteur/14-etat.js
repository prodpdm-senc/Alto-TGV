// ---------- état ----------
const op = { stop: REG.depart.omnibus, vmax: REG.depart.vitesseMax, rel: 1 };
let marche = sim(op),
  temps = tAt(marche, LGN.depart),
  T0 = 0,
  play = !matchMedia('(prefers-reduced-motion:reduce)').matches,
  rate = 1,
  mode = 'chase',
  yaw = 0,
  dansAxe = false, // drone derrière la rame, dans l'axe de la voie (écran vertical)
  pit = 0,
  zoom = 1,
  hour = REG.depart.heure,
  wall = 0;
let CAB = null; // jeu de conduite (cabine/), absent du site public
let vI = -1,
  vP = 0;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const RAT = REG.accelerations,
  CAMS = REG.vues;
const TAC = matchMedia('(max-width:760px),(pointer:coarse)'); // téléphone et iPad, même condition que dans page/style.css
$('crt').innerHTML = RAT.map(vit => `<option value="${vit}">${vit}×</option>`).join('');
$('ccm').innerHTML = CAMS.map(nom => `<option value="${nom[0]}">${dico(nom[1])}</option>`).join('');
$('sea').value = season;
$('hr').value = hour;
$('crt').onchange = evt => {
  rate = +evt.target.value;
  mark();
};
$('ccm').onchange = evt => (evt.target.value === 'cine' ? goCine(true) : setCam(evt.target.value));
const menu = ouvre => {
  $('bmen').parentNode.classList.toggle('open', ouvre);
  $('bmen').setAttribute('aria-expanded', ouvre);
};
$('bmen').onclick = () => menu($('bmen').getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', evt => {
  if (evt.target !== $('bmen')) menu(false);
});
const ferme = () => {
  $('pset').hidden = $('pres').hidden = true;
  for (const id of ['bset', 'bres']) $(id).setAttribute('aria-pressed', false);
};
for (const bouton of document.querySelectorAll('.fer')) bouton.onclick = ferme;
const mark = () => {
  $('play').innerHTML =
    `<svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${play ? 'M4 2h4.5v16H4zM11.5 2H16v16h-4.5z' : 'M5 2l13 8-13 8z'}"/></svg>`;
  $('play').setAttribute('aria-label', play ? trad`Pause` : trad`Rouler`);
  $('crt').value = rate;
  $('ccm').value = mode;
};
// à bord : la caméra est dans la rame (cabine ou siège de passager, copie privée seulement)
const aBord = () => mode === 'cab' || mode === 'pass';
function setCam(vue) {
  mode = vue;
  yaw = pit = 0;
  dansAxe = false;
  zoom = 1;
  mark();
}
$('play').onclick = () => {
  if (temps >= marche.T - 0.1) temps = T0;
  play = !play;
  mark();
};
addEventListener('keydown', evt => {
  if (/INPUT|SELECT|BUTTON|SUMMARY/.test(evt.target.tagName) || vI >= 0) return;
  if (evt.key === ' ') {
    evt.preventDefault();
    $('play').click();
  }
  const chiffre = +evt.key;
  if (chiffre === 1 || chiffre === 2) setCam(CAMS[chiffre - 1][0]);
  if (evt.key === 'ArrowRight' || evt.key === 'ArrowLeft') {
    evt.preventDefault();
    seek(cur.s + DIR * (evt.key === 'ArrowRight' ? 1000 : -1000));
  }
});
const pan = (bouton, panneau, ob, op2) =>
  ($(bouton).onclick = () => {
    const ouvre = !$(panneau).hidden;
    $(panneau).hidden = ouvre;
    $(bouton).setAttribute('aria-pressed', !ouvre);
    $(op2).hidden = true;
    $(ob).setAttribute('aria-pressed', false);
  });
pan('bset', 'pset', 'bres', 'pres');
pan('bres', 'pres', 'bset', 'pset');
function re() {
  const avant = avi(cur.p);
  marche = sim(op);
  temps = tAt(marche, avant);
  T0 = Math.min(tDep(), temps);
  results();
  strip();
}
$('svc').onchange = evt => {
  op.stop = +evt.target.value;
  re();
};
$('sea').onchange = evt => {
  season = +evt.target.value;
  for (const [cle, groupe] of chunks) {
    kill(groupe);
    chunks.delete(cle);
  }
  light();
};
$('hr').oninput = evt => {
  hour = +evt.target.value;
  light();
};
function results() {
  const essai = sim(op);
  $('rT').innerHTML = fr(essai.T / 60, 0) + ` <small>${trad`minutes`}</small>`;
  $('rC').textContent = op.stop
    ? trad`De Montréal à Ottawa, avec 5 min d’arrêt à Laval, à ${op.vmax} km/h au plus.`
    : trad`De Montréal à Ottawa, sans arrêt, à ${op.vmax} km/h au plus.`;
  let via = 0,
    sol = 0;
  for (let i = 0; i < nbPts; i++) if (!inTun(i * DS)) trace.via[i] === '1' ? via++ : sol++;
  const x = reseau.x.filter(x => x[2] === 'under' || x[2] === 'over').length;
  $('rtab').innerHTML = [
    [trad`Ligne en tunnel`, fr((LAV - 1022) / 1000, 1) + ' km'],
    [trad`Ligne sur viaducs et ponts`, fr((via * DS) / 1000, 1) + ' km'],
    [trad`Ligne au sol`, fr((sol * DS) / 1000, 1) + ' km'],
    [trad`Croisements de routes avec un pont`, trad`${x} sur ${reseau.x.length}`],
  ]
    .map(rangee => `<tr><td>${rangee[0]}</td><td>${rangee[1]}</td></tr>`)
    .join('');
}
