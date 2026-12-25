// ---------- impact : terres agricoles et listes ----------
// sur un écran vertical, le drone se place dans l'axe de la voie : de biais, la rame sortirait du cadre
const voir = (s, z = 0.62, angle = 0.25, y = 0, vue = 'heli') => {
  play = false;
  setCam(vue);
  dansAxe = vue === 'heli' && innerHeight > innerWidth;
  zoom = z;
  pit = angle;
  yaw = y;
  seek(s);
};
if (AG.st) {
  const stats = AG.st,
    nb = AG.p.filter(passage => passage.k === 'b').length,
    np = AG.p.length - nb;
  $('agt').textContent =
    trad`La voie coupe des champs en deux sur ${fr(stats.coupe, 1)} km, entre Mirabel et l’Est ontarien. ${nb} boviducs, ${np} ponts agricoles et ${fr(stats.ch, 0)} km de chemins les relient. Un champ coupé est en moyenne à ${stats.ap[0]} m d’un passage, contre ${stats.av[0]} m avec les routes seules. La ligne occupe environ ${stats.ha} ha de terres agricoles. Le tracé a été décalé de 147 m au plus pour suivre les limites de champs là où les courbes le permettent : environ un quart de terres séparées en moins.`;
  $('ags').textContent = trad`Voir les ${AG.p.length} passages agricoles`;
  $('agl').innerHTML = AG.p
    .map(
      (passage, i) =>
        (i && AG.p[i - 1].z === passage.z ? '' : `<h4>${dico(passage.z)}</h4>`) +
        `<button data-i="${i}"><b>km ${fr(passage.s / 1000, 1)}</b><span>${passage.k === 'p' ? trad`Pont agricole de 5 m` : trad`Boviduc de ${passage.l} m, hauteur libre ${fr(passage.h, 1)} m`}</span></button>`,
    )
    .join('');
  $('agl').onclick = evt => {
    const bouton = evt.target.closest('button');
    if (!bouton) return;
    if (vI >= 0) finVisite();
    voir(AG.p[+bouton.dataset.i].s + DIR * 15);
    if (TAC.matches) ferme();
  };
} else document.querySelectorAll('.agr').forEach(elt => (elt.hidden = true));
