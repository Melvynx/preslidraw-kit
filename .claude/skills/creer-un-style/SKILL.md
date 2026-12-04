---
name: creer-un-style
description: Créer un nouveau style (thème) preslidraw à partir d’une description, d’une marque ou d’une capture d’un site. À utiliser quand on demande « un autre style », « mes couleurs », « le look de tel site ».
---

# Créer un style

Lis `docs/styles.md` (section « Créer ton propre style »).

1. Pars de ce que donne l’utilisateur : une description (« sobre, vert, moderne »), ses couleurs de marque, ou une capture. Si rien n’est clair, pose UNE question : quelle ambiance, et une couleur d’accent ?
2. Choisis :
   - UNE couleur d’accent, plus une version plus foncée (`--blue2`) ;
   - un fond (`--paper`) et un fond de carte (`--sheet`) un peu plus clair ;
   - trois niveaux de texte (`--ink`, `--ink2`, `--ink3`) ;
   - UNE paire de polices Google Fonts : une pour les titres, une pour le texte.
3. Vérifie le contraste avec un vrai calcul (formule WCAG, par exemple un petit script Node) : `--ink`, `--ink2` et `--ink3` au moins 4,5:1 sur `--paper` ; `--blue` au moins 3:1. Si ça échoue, change la luminosité en gardant la teinte.
4. Écris le thème dans `src/kit/<nom>.tsx` et exporte-le (`export const MON_STYLE = {...}`). Si le style a besoin de briques à lui (un `Title` en majuscules, un `Label`), ajoute-les dans le même fichier, sur le modèle de `src/kit/orange.tsx`.
5. Pour le montrer : crée un deck de 3 slides avec ce thème (un titre, une slide schéma avec cartes et icônes, une slide « à retenir »), lance `npm run typecheck`, et donne l’URL.
6. Explique en une phrase comment l’utiliser : `import { MON_STYLE } from '@kit/<nom>';` puis `theme: MON_STYLE`.
