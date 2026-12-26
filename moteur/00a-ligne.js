// ---------- ligne : tout ce qui est propre à un tracé ----------
// abscisses en m. La cabine privée peut fournir une autre ligne (cabine/00-planches.js) ; le site public n'a que celle-ci.
const LGN = globalThis.LIGNE_CAB || {
  id: 'mo',
  gares: ['Montréal', 'Laval', 'Ottawa'],
  ville: true, // centre-ville détaillé (ride/ville.py)
  tunnel: 906, // la voie passe sous la Place Bonaventure (façade au km 0,93), derrière une galerie de béton
  galerie: 1002,
  tranchee: 16110, // fin de la tranchée murée de Laval
  sansDevers: s => s < 420 || s > 181300,
  champs: [44, 360], // tronçons de 500 m qui ont une photo aérienne
  eclaire: s => s < 34000 || s > 172000, // autoroutes éclairées
  bornes: 1100, // premier panneau kilométrique
  depart: 20300, // position au chargement
  croise: { aller: 19000, retour: 28000, visible: 17000 }, // train croisé, seulement hors de la ville
  oiseaux: 16000,
  quais: fin => [
    [10, 270],
    [fin - 330, fin - 5],
  ],
  zones: null,
  lieux: null,
};
