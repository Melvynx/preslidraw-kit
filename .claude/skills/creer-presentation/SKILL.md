---
name: creer-presentation
description: Créer une présentation preslidraw à partir d’un sujet, d’un script, de notes ou d’une vidéo à refaire. À utiliser dès qu’on demande « une présentation », « des slides », « un deck ».
---

# Créer une présentation

Lis d’abord `AGENTS.md`, `docs/logique-de-slide.md` et `docs/styles.md`.

## 1. Le serveur

Regarde si http://localhost:4810 répond (`curl -s -o /dev/null -w '%{http_code}' http://localhost:4810`). Sinon, lance `npm run dev` en arrière-plan (installe d’abord avec `npm install` si `node_modules` manque).

## 2. Comprendre la demande

S’il manque une info importante, pose les questions **une par une** et attends la réponse :
- Pour qui ? (débutants, développeurs, entrepreneurs…)
- Combien de temps ? (c’est ce qui donne le nombre de slides)
- Quel format ? (vidéo enregistrée dense, formation pas à pas, live)
- Quelle est la phrase à retenir à la fin ?
- Quel style ? (orange par défaut)

Si l’utilisateur donne un script, suis-le : ne le réécris pas, découpe-le en slides.

## 3. La trame

Écris `projects/<NN-slug>/TRAME.md` (format dans `docs/logique-de-slide.md`, section 11) :
- la phrase fil rouge, la durée, le nombre de slides visé (tableau section 2) ;
- une ligne par slide : id, ce qu’on comprend, ce qu’on voit, l’animation ;
- la liste des chiffres et faits à confirmer.

Montre la trame et **attends l’OK** avant d’écrire le code.

Pour créer le dossier : `curl -s -X POST http://localhost:4810/api/projects -H 'Content-Type: application/json' -d '{"title":"Mon sujet"}'`. La réponse donne le slug.

## 4. Le deck

- Écris `projects/<NN-slug>/deck.tsx` en partant du modèle créé (style orange).
- Copie les briques du deck d’exemple du style choisi (`projects/01-exemple-orange` pour l’orange) au lieu de tout réinventer.
- Un concept en plusieurs étapes = UNE slide construite au fil des clics (`Stage`, `At`, `Step`, `Dim`, `Focus`, `Wire`, `Beats`).
- 1 à 3 mots par élément. Les phrases dans `notes`, avec une ligne `Clic : …` par clic.
- Logos : `<Logo src="nom" />` si `public/logos/nom.svg` existe. Sinon, télécharge le vrai SVG depuis https://svgl.app (ou le site officiel) dans `public/logos/`.
- Captures : dans `projects/<NN-slug>/assets/`, affichées avec `<Img src="/projects/<NN-slug>/assets/fichier.webp" />`.
- Chiffre inconnu : `[À DONNER]`, jamais inventé.

Pour un gros deck (plus de 30 slides) : fais d’abord 5 slides, montre-les, attends l’OK sur le style, puis fais le reste.

## 5. Vérifier

Utilise le skill `verifier-deck`.

## 6. Finir

Réponds avec :
- le nombre de slides et la durée estimée (mots des notes ÷ 150) ;
- la liste des `[À DONNER]` et des faits à confirmer ;
- l’URL : `http://localhost:4810/#/p/<NN-slug>/1`.

Rappelle comment faire des retours : touche C sur une slide, écrire le commentaire, puis « Copy for Claude » et coller ici.
