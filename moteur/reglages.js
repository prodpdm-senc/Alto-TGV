// ---------- réglages : tout ce qui se change souvent, au même endroit ----------
const REG = {
  livree: {
    caisse: '#01382e', // vert principal du site d'Alto, décision d'Alex
    grille: '#003229',
    filets: '#efe9d6', // filets et portes
    bande: '#0f1a17', // bande vitrée
    toit: '#e4dfce',
    feuille: '#d80621',
  },
  depart: { omnibus: 1, vitesseMax: 320, saison: 1, heure: 16.75 }, // saison : 0 été, 1 automne, 2 hiver
  accelerations: [1, 5, 20, 60],
  vues: [
    ['chase', 'Poursuite'],
    ['heli', 'Drone'],
    ['cine', 'Cinéma'],
  ],
  // dévers : rail extérieur surélevé dans les courbes. part : fraction du dévers qui annulerait toute poussée latérale à la
  // vitesse de l'express ; max et min en mm (en dessous de min, la voie reste à plat) ; variation en mm par seconde de trajet
  devers: { part: 0.7, max: 180, min: 20, variation: 60 },
  // distance en m, angle vers le bas en radians ; on peut reculer jusqu'à 3 fois la distance
  // Poursuite : aussi loin que Drone, mais derrière la rame ; angle de près, puis à pleine distance
  poursuite: { distance: 430, pres: 0.17, angle: 0.3, ville: 0.5 },
  drone: { distance: 430, angle: 0.36 },
  // tunnel vu en coupe : durée de la montée (s), part d'opacité de la coupe (1 = ville effacée)
  tunnel: { montee: 2.5, distance: 225, angle: 0.78, sol: 0.86, batiments: 0.72 },
};
