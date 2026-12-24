# Tracé Alto TGV Montréal Ottawa

Visite 3D de ce que 185 km de TGV changeraient entre Montréal et Ottawa : tunnel, gare, routes et terres agricoles, sur un tracé hypothétique.

**Essayer : https://prodpdm-senc.github.io/Alto-TGV/**

**English version: https://prodpdm-senc.github.io/Alto-TGV/en/** (independent, hypothetical study, not affiliated with Alto or VIA Rail)

Étude hypothétique et indépendante, sans lien avec Alto ni VIA Rail. Le tracé n'est pas un tracé officiel.

## Utilisation

À l'ouverture, choisir la visite guidée (8 arrêts) ou un trajet en train : Montréal, Laval ou Ottawa, dans un sens ou dans l'autre. « Accueil » y ramène.

« Impact en chiffres » résume le temps de parcours, les ouvrages et les terres agricoles. Vues : poursuite, drone et cinéma. Les réglages changent la saison, l'heure, le ciel, le service et la qualité d'image.

`etude/` est la carte et l'étude à l'origine du simulateur : vitesses, gares et hypothèses.

## Lancer sur son ordinateur

Le navigateur refuse de lire les données si on ouvre `index.html` directement. Dans ce dossier :

    python3 -m http.server 8000

Puis ouvrir http://localhost:8000.

## Contenu

Site statique, sans compilation ni serveur.

Ce dépôt est assemblé par un outil à partir d'un atelier séparé : les pages française et anglaise viennent d'une seule source, et `ride.js` est la réunion des fichiers de `moteur/`. Une correction faite ici serait donc écrasée à la publication suivante ; signaler plutôt un problème dans « Issues ».

- `index.html`, `ride.js` : page et moteur 3D
- `moteur/` : le même moteur, un sujet par fichier, à lire de préférence à `ride.js` ; `ordre.json` donne l'ordre d'assemblage
- `tests/` : contrôles des données, des versions et des pages
- `route.json`, `infra.json`, `roads.json` : tracé, ouvrages et routes
- `agri.json` : passages agricoles et chemins de desserte
- `land.webp`, `elev.webp`, `pk/` : occupation du sol, relief, bâtiments et images satellite
- `en/` : pages en anglais, avec le même moteur et les mêmes données
- `lib/` : three.js et police Overpass

## Vérifier

Avec Node 22 ou plus récent :

    npm ci
    npm run lint
    npm test
    npx playwright install chromium
    npm run test:page

Les mêmes contrôles passent sur GitHub à chaque envoi.

## Sources et licences

- Relief et hauteurs : LiDAR MNEHR, Ressources naturelles Canada ; Terrain Tiles (AWS) au loin
- Routes : Réseau routier national, Statistique Canada (Licence du gouvernement ouvert – Canada)
- Bâtiments : Canadian Building Footprints, Microsoft (ODbL) ; centre-ville de Montréal : volumes calculés à partir du LiDAR MNEHR à 1 m, façades illustratives
- Détail des champs : photos aériennes, ministère des Ressources naturelles et des Forêts du Québec, 2018 (CC BY 4.0), et DRAPE 2019-2020, Licence du gouvernement ouvert – Ontario, modifiées
- Cultures : parcelles déclarées 2026, La Financière agricole du Québec (CC BY 4.0) ; Inventaire annuel des cultures 2025, Agriculture et Agroalimentaire Canada (Licence du gouvernement ouvert – Canada)
- Couleurs du sol : contient des données Copernicus Sentinel modifiées, 2025
- Occupation du sol : © projet ESA WorldCover 2021, contient des données Copernicus Sentinel modifiées (CC BY 4.0)
- three.js r160 (MIT) ; police Overpass (SIL Open Font License 1.1)

La gare, les ouvrages, les façades et les équipements sont des interprétations.
