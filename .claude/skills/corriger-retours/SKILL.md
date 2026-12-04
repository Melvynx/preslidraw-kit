---
name: corriger-retours
description: Appliquer les retours copiés depuis preslidraw avec « Copy for Claude » (commentaires sur des slides, zones marquées, images). À utiliser quand un message contient des commentaires de slides preslidraw ou un chemin vers board.json.
---

# Corriger les retours

Le message collé donne : le fichier du deck, le `board.json`, et pour chaque commentaire le numéro de slide, son id, l’étape, la zone visée ([zone] en pixels 1920×1080) et les images jointes.

1. Lis chaque commentaire. Ouvre les images jointes (ce sont des fichiers à lire).
2. Pour chaque slide citée, lis son code dans `deck.tsx`. Si elle a des dessins dans board.json (`slides[<id>].els`), ils montrent ce que l’utilisateur a entouré ou barré : tiens-en compte.
3. Corrige le deck. Respecte toujours `docs/logique-de-slide.md` (1 à 3 mots, notes `Clic :`, pas de chiffre inventé). Ne change jamais l’`id` d’une slide.
4. Lance `npm run typecheck`.
5. Dans board.json, mets `"done": true` sur chaque commentaire réglé. Puis lance tout de suite `npm run ctl -- reload` (sinon l’onglet ouvert réécrit l’ancien fichier).
6. Réponds avec une liste courte : numéro de slide → ce qui a changé → quel commentaire ça règle. Signale ce que tu n’as pas pu faire et pourquoi.

S’il y a beaucoup de retours, fais à la fin une relecture de tout le deck : les slides s’enchaînent-elles toujours logiquement ?
