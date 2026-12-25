// ---------- arrêts de la visite guidée ----------
// s : abscisse en m (négative : depuis Ottawa). zoom, haut : distance et hauteur du drone. tour : angle autour de la rame (3,14 : vue de l'avant).
// {…} : chiffres calculés, voir CHIFFRES dans moteur/24-visite.js. `verif` : ce que `atelier.py test` contrôle dans les données.
const ARRETS = [
  {
    s: 420,
    zoom: 0.7,
    haut: 0.1,
    titre: 'Départ au bassin Peel',
    texte:
      'La ligne quitte Montréal sur un viaduc de 1 km, puis passe en tunnel. Ottawa est à 185 km.',
    verif: { viaducKm: 1 },
  },
  {
    s: 3300,
    zoom: 5.2,
    haut: -0.24,
    tour: 3.24,
    titre: 'Sous le mont Royal',
    texte:
      'Du km 1 au km {finTunnel}, la voie est en tunnel : {kmTunnel} km sans occuper la surface. Ici, elle passe jusqu’à {profMont} m sous le flanc du mont Royal.',
  },
  {
    s: 15640,
    zoom: 0.6,
    haut: 0.15,
    titre: 'Une gare au milieu de l’autoroute',
    texte:
      'La gare de Laval tient dans le terre-plein de l’autoroute 15. Chaque chaussée s’écarte d’environ 2 m pour lui faire place.',
  },
  {
    s: 49925,
    zoom: 0.5,
    haut: 0.2,
    titre: 'Relier les champs coupés en deux',
    texte:
      'À Mirabel, le tracé suit les limites de champs quand la courbe le permet. Là où il coupe un champ, un pont agricole laisse passer la machinerie.',
    verif: { passage: 'p' },
  },
  {
    s: 54375,
    zoom: 0.36,
    haut: 0.05,
    titre: 'Un boviduc sous la voie',
    texte:
      'Quand le remblai est assez haut, le passage se fait en dessous. Celui-ci mesure 5 m de large et 4,5 m de haut, pour les animaux et une partie de la machinerie.',
    verif: { passage: 'b', l: 5, h: 4.5 },
  },
  {
    s: 75475,
    zoom: 1.2,
    haut: 0.1,
    titre: 'Traverser l’Outaouais',
    texte: 'Un viaduc de 2 km franchit la rivière des Outaouais et ses abords, puis la ligne entre en Ontario.',
    verif: { viaducKm: 2 },
  },
  {
    s: 123525,
    zoom: 0.8,
    haut: 0.2,
    titre: 'La plaine de l’Est ontarien',
    texte:
      'C’est ici que l’agriculture est la plus touchée. Avec les {passages} passages de la ligne, un champ coupé est en moyenne à {accesApres} m d’un accès, au lieu de {accesAvant} m.',
    verif: { passage: 'p' },
  },
  {
    s: -260,
    zoom: 0.8,
    haut: 0.2,
    titre: 'Ottawa en {minutes} minutes',
    texte:
      'La ligne rejoint la voie de VIA Rail jusqu’à la gare d’Ottawa. Vous pouvez maintenant faire le trajet, ou consulter l’impact en chiffres.',
  },
];
