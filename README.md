# preslidraw

Fais tes présentations avec Claude : tu décris ton sujet, Claude écrit les slides, tu dessines et tu commentes dessus, Claude corrige.

Gratuit. Tout tourne sur ton ordinateur : pas de compte, pas d’abonnement.

- Les slides sont du code React (`projects/<ton-deck>/deck.tsx`), donc l’IA peut tout faire : schémas animés, vraies interfaces, logos, étapes au clic.
- Tu annotes à la main comme sur Excalidraw (stylo, flèches, texte, laser) et tu présentes directement depuis le navigateur.
- Le repo contient tout ce qu’on a appris en faisant des dizaines de présentations avec l’IA : les règles, les styles et des skills prêts à l’emploi.

## Installer

Le plus simple : ouvre Claude Code (ou Codex) dans un dossier vide et écris :

> Clone https://github.com/Melvynx/preslidraw-kit dans ~/Developer/preslidraw, puis lis et suis .claude/skills/setup/SKILL.md de ce dossier.

L’IA installe ce qui manque (Node, Git, gh), copie le code dans **ton** repo GitHub privé, lance l’app et te fait faire le tour. Si tu as déjà le dossier, ouvre ton IA dedans et dis `lance le skill setup`.

À la main, si tu préfères : il te faut [Node.js](https://nodejs.org) 22 ou plus.

```bash
git clone https://github.com/Melvynx/preslidraw-kit.git preslidraw && cd preslidraw
```

```bash
npm install
```

```bash
npm run dev
```

Puis ouvre http://localhost:4810. Tu vois trois présentations d’exemple, une par style.

## Au quotidien

- **Relancer** : ouvre ton IA dans `~/Developer/preslidraw` et dis « lance preslidraw ».
- **Sauvegarder** : « sauvegarde mes présentations » (elles partent sur ton repo GitHub privé).
- **Mettre à jour** : « mets preslidraw à jour » (tu récupères les nouveautés de l’app sans toucher à tes présentations).

## Créer ta première présentation

Ouvre Claude Code dans ce dossier et demande par exemple :

> Fais-moi une présentation de 10 minutes pour expliquer à des débutants ce qu’est une API.

Claude va :
1. te poser quelques questions (public, durée, phrase à retenir) ;
2. écrire une trame (`TRAME.md`) et attendre ton OK ;
3. écrire les slides, les vérifier, et te donner le lien.

Tu peux aussi lui donner ton script, tes notes ou la transcription d’une vidéo.

## Corriger avec tes retours

1. Sur une slide, appuie sur **C** (Feedback) et écris ce qui ne va pas. « Mark area » entoure une zone, tu peux coller une image.
2. Clique **Copy for Claude**.
3. Colle dans Claude Code. Il corrige et marque chaque retour comme fait.

## Présenter

| Touche | Action |
|---|---|
| → ou Espace | Étape suivante |
| P ou F | Présenter (plein écran) |
| G | Toutes les slides |
| N | Notes |
| ⇧N | Vue présentateur dans un autre onglet (pour ton 2e écran) |
| C | Feedback |
| ? | Tous les raccourcis |

La barre de dessin apparaît quand ta souris touche le bord gauche.

## Ce qu’il y a dans le repo

| Où | Quoi |
|---|---|
| `docs/logique-de-slide.md` | Comment penser une présentation : combien de slides, une idée par slide, les notes, les erreurs à éviter |
| `docs/styles.md` | Les 3 styles (orange, classique, dessin) et comment créer le tien |
| `.claude/skills/` | `setup`, `creer-presentation`, `corriger-retours`, `verifier-deck`, `creer-un-style` |
| `projects/01..03-exemple-*` | Un deck d’exemple par style, à copier |
| `AGENTS.md` | Les instructions que lit Claude (l’API des slides) |

## Les skills

Claude les utilise tout seul quand ta demande correspond. Tu peux aussi les appeler :

- `/setup` : la première installation, pas à pas.
- `/creer-presentation` : d’un sujet ou d’un script à un deck complet.
- `/corriger-retours` : appliquer ce que tu as copié avec « Copy for Claude ».
- `/verifier-deck` : relire un deck avec la checklist avant de présenter.
- `/creer-un-style` : ton propre thème (tes couleurs, tes polices).
