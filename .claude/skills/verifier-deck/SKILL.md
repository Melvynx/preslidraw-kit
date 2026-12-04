---
name: verifier-deck
description: Vérifier une présentation preslidraw avant de la rendre (typecheck, règles de slide, rendu de chaque slide). À utiliser à la fin de chaque création ou modification de deck.
---

# Vérifier un deck

## 1. Le code

- `npm run typecheck` doit passer.
- Ids de slide uniques, titres uniques.
- Chaque slide qui a `steps: n` a exactement n lignes `Clic :` dans ses notes.

## 2. Les règles

Relis le deck avec cette liste :
- [ ] Nombre de slides cohérent avec la durée (mots des notes ÷ 150 ≈ minutes).
- [ ] Chaque concept montre son mécanisme (schéma, étapes), pas juste son nom.
- [ ] Pas plus de 3 mots par élément à l’écran (sauf la légende `Beats`).
- [ ] Chaque clic ajoute quelque chose ; aucune étape vide.
- [ ] Pas de titre de slide en haut, pas d’emoji, pas de décoration sans sens.
- [ ] Vrais logos, vraies captures, interfaces fidèles.
- [ ] Mouvement sobre (opacité, petites translations), pas de flou ni d’ombre animés.
- [ ] Aucun chiffre inventé ; les `[À DONNER]` sont listés.

## 3. Le rendu

Ouvre le deck : `npm run ctl -- open <NN-slug> 1`, puis `npm run ctl -- grid on` pour la vue grille (chaque slide à sa dernière étape).

Si tu as un outil de navigateur (Claude in Chrome, Playwright…), prends une capture de la grille et de chaque slide à sa dernière étape, et regarde-les vraiment : texte coupé, éléments qui se chevauchent, débordement, mauvais alignement, contraste faible. Corrige et recommence.

Sans navigateur, demande à l’utilisateur de passer la vue grille (touche G) et de te signaler ce qui dépasse.

## 4. Finir

Donne l’URL `http://localhost:4810/#/p/<NN-slug>/1` et la liste de ce qui reste à confirmer.
