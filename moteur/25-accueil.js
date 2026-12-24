// ---------- accueil : visite ou trajet ----------
let dPlay = false;
function depOuvre() {
  if (!$('dep').hidden) return;
  if (vI >= 0) finVisite();
  if (mode === 'cine') goCine(false);
  ferme();
  dPlay = play;
  play = false;
  mark();
  $('dep').hidden = false;
  $('dx').hidden = !depOuvre.fait;
  $('vgo').focus();
}
function depFerme(part) {
  if ($('dep').hidden) return;
  depOuvre.fait = true;
  $('dep').hidden = true;
  play = part;
  mark();
}
function sens(sensDir, gare2) {
  DIR = sensDir;
  gare = gare2;
  if (gare2 === 1 && !op.stop) {
    op.stop = 1;
    $('svc').value = '1';
  }
  marche = sim(op);
  temps = T0 = 0;
  temps = T0 = tDep();
  oncS = -1e9;
  cur = pos();
  results();
  strip();
}
async function depart(gare, sensDir) {
  sens(sensDir, gare);
  await pre(cur.s);
  frame(0, true);
}
const attend = async fait => {
  const avant = $('dtx').textContent;
  $('dep').setAttribute('aria-busy', true);
  $('dtx').textContent = trad`Chargement du paysage…`;
  try {
    await fait();
  } finally {
    $('dtx').textContent = avant;
    $('dep').removeAttribute('aria-busy');
  }
};
$('dtr').onclick = evt => {
  const bouton = evt.target.closest('button');
  if (bouton)
    attend(async () => {
      await depart(+bouton.dataset.g, +bouton.dataset.d);
      setCam('chase');
      depFerme(!calme);
      $('play').focus();
    });
};
$('vgo').onclick = () =>
  attend(async () => {
    await visite(0);
    depFerme(false);
    $('vsu').focus();
  });
$('dx').onclick = () => depFerme(dPlay);
$('bdep').onclick = depOuvre;
$('dep').addEventListener('keydown', evt => {
  evt.stopPropagation();
  if (evt.key === 'Escape' && depOuvre.fait) depFerme(dPlay);
  if (evt.key === 'Tab') {
    const actifs = [...$('dep').querySelectorAll('a,button')].filter(elt => !elt.hidden),
      prem = actifs[0],
      z = actifs[actifs.length - 1];
    if (evt.shiftKey && document.activeElement === prem) {
      evt.preventDefault();
      z.focus();
    } else if (!evt.shiftKey && document.activeElement === z) {
      evt.preventDefault();
      prem.focus();
    }
  }
});
// liens qui gardent la position : page « Carte et étude » (#km=54.2) et autre langue (#km=54.2&vue=chase&sens=-1 ou #visite=3)
const garde = (sel, fait) =>
  document
    .querySelectorAll(sel)
    .forEach(lien_ =>
      lien_.addEventListener('click', () => (lien_.href = lien_.getAttribute('href').split('#')[0] + fait())),
    );
const km_ = () => '#km=' + (cur.s / 1000).toFixed(1);
garde('.vetude', () => (depOuvre.fait ? km_() : ''));
garde('.lang', () => (vI >= 0 ? '#visite=' + (vI + 1) : depOuvre.fait ? `${km_()}&vue=${mode}&sens=${DIR}` : ''));
const lien = new URLSearchParams(location.hash.slice(1));
if (VIS[lien.get('visite') - 1]) {
  depOuvre.fait = true;
  visite(lien.get('visite') - 1);
} else if (lien.get('km') > 0) {
  depOuvre.fait = true;
  if (lien.get('sens') === '-1') sens(-1, 2);
  const poursuite = lien.get('vue') === 'chase';
  voir(
    clamp(+lien.get('km') * 1000, 0, longLigne),
    poursuite ? 1 : undefined,
    poursuite ? 0 : undefined,
    0,
    poursuite ? 'chase' : 'heli',
  );
} else depOuvre();
if (location.hash) history.replaceState(null, '', location.pathname);
