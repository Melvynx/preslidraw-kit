# preslidraw

Des présentations écrites en React par l’IA, que tu annotes ensuite à la main comme sur Excalidraw.
Vite + React 19 + `motion`. Le serveur tourne sur le port **4810** (`npm run dev`).

Avant d’écrire ou de modifier un deck, lis aussi :
- `docs/logique-de-slide.md` : comment on pense une présentation (combien de slides, une idée par slide, les notes).
- `docs/styles.md` : les styles visuels disponibles et comment en créer un.

Les skills dans `.claude/skills/` déroulent les tâches courantes : `setup` (première installation), `creer-presentation`, `corriger-retours`, `verifier-deck`, `creer-un-style`.

## Lancer, sauvegarder, mettre à jour

- **Lancer** (« lance preslidraw ») : si `curl -s -o /dev/null -w '%{http_code}' http://localhost:4810` ne répond pas `200`, lance `npm run dev` en arrière-plan dans ce dossier (`npm install` d’abord si `node_modules` manque), attends le `200`, puis donne http://localhost:4810.
- **Sauvegarder** (« sauvegarde mes présentations ») : `git add -A && git commit -m "<ce qui a changé>"`, puis `git push origin HEAD`. `origin` est le repo privé de l’élève. Ne pousse jamais vers le remote `melvyn`.
- **Mettre à jour** (« mets preslidraw à jour ») : sauvegarde d’abord, puis `git pull --no-rebase melvyn main`. Les mises à jour de Melvyn touchent l’app, les docs, les skills et les decks d’exemple, jamais les decks de l’élève. En cas de conflit, garde la version de l’élève pour ses decks et celle de Melvyn pour le reste, puis `npm install` et `npm run typecheck`.
- Pas encore de remote `melvyn` (installation faite avant ce skill) : suis l’étape 3 du skill `setup`.

## Interface de l’app

Style Vercel + Geist, clair et sombre (System / Light / Dark dans le menu ⋯). Les pièces partagées sont dans `src/ui.tsx` (`IconButton`, `Modal`, `Menu`…), les couleurs de l’app dans les variables `--ui-*` de `src/styles.css` : elles ne touchent jamais les slides, qui gardent leur thème. Barre du haut d’un deck : 3 boutons icône au plus (Grid, Feedback, ⋯) puis Present ; une nouvelle action va dans le menu ⋯.

## Où sont les choses

```
projects/<NN-slug>/deck.tsx    un deck par projet (écrit par l’IA)
projects/<NN-slug>/TRAME.md    le plan validé avant d’écrire le deck
projects/<NN-slug>/assets/     images du deck, servies à /projects/<NN-slug>/assets/<fichier>
projects/<NN-slug>/board.json  couche dessinée (écrite par l’app : dessins, textes, commentaires, slides vides)
projects/01..03-exemple-*      trois decks d’exemple, un par style : à lire, à copier, ne pas les modifier
src/kit/                       l’API des slides, importée avec `@kit` et `@kit/orange`
src/deck-template.tsx.txt      le modèle copié pour chaque nouveau projet
public/logos/*.svg             vrais logos (ne jamais les redessiner)
scripts/ctl.mjs                télécommande de la présentation ouverte (npm run ctl -- ...)
```

Créer un projet : bouton « New project » sur l’accueil, ou `POST http://localhost:4810/api/projects {"title": "..."}`. La réponse donne le slug `NN-slug`. Le dossier est copié depuis `src/deck-template.tsx.txt` (style orange).

## Écrire un deck

```tsx
import { deck, Frame, Row, Step, Card, Sub } from '@kit';
import { ORANGE, Title, Label, Glyph } from '@kit/orange';

export default deck({
  title: 'Mon sujet',
  number: 4,
  folder: 'Mes présentations',
  theme: ORANGE,
  slides: [
    {
      id: 'titre',            // stable : les dessins et commentaires de board.json y sont rattachés, ne jamais le renommer
      title: 'Titre',         // unique, affiché dans la grille
      steps: 1,               // nombre de clics sur cette slide (0 = tout visible d’un coup)
      notes: `Ce que je dis.
Clic : ce que je dis quand l’étape 1 apparaît.`,
      bg: 'paper',            // 'paper' | 'ink' | 'blue'
      Component: () => (
        <Frame gap={40}>
          <Title size={150}>Mon sujet</Title>
          <Step at={1}><Card><Sub>La suite</Sub></Card></Step>
        </Frame>
      ),
    },
  ],
});
```

La slide fait toujours **1920×1080**. Toutes les coordonnées sont en pixels de slide.

### Les étapes (clics)

- `steps: n` : la slide va de l’étape 0 à l’étape n. Flèche droite, Espace ou clic = une étape de plus, puis la slide suivante.
- `<Step at={k} until={j} fx="rise|fade|pop|left|right|down|none" delay={s}>` : visible à partir de l’étape k (jusqu’à j). La place est réservée, rien ne saute.
- `<Stagger at={k} gap={0.07}>` : ses enfants arrivent l’un après l’autre.
- Prennent aussi `at` : `Arrow`, `Check`, `Cross`, `Counter`, `Typed`, `Accent`, `Strike`, `LineChart`.
- Animation sur mesure : `useVisible(at)` renvoie `{ visible, instant }`. Si `instant` est vrai (retour en arrière, vue grille), affiche l’état final sans animer.

### Le kit de base (`@kit`)

| Groupe | Composants |
|---|---|
| Mise en page | `Frame` (slide entière, flex centré ; `row`, `gap`, `pad`), `Abs` (x, y, `center`), `Row`, `Col` |
| Texte | `Big` (168), `Title` (92), `Sub`, `Small`, `Mono`, `Accent` (bloc de couleur), `Strike` |
| Surfaces | `Card` (`tone` sheet / ink / blue / tint), `Chip`, `Logo` (`src="claude"` → /logos/claude.svg), `Img` |
| Marques | `Arrow` (from / to en px, `curve`), `Check`, `Cross` |
| Vivant | `Counter`, `Typed`, `Terminal`, `Tweet`, `LineChart` |
| Jetons | `C` (couleurs), `SPRING`, `SPRING_FAST`, `OUT`, `EASE_OUT`, `W`, `H`, `HAND` (thème dessiné) |

### Le kit orange (`@kit/orange`)

| Composant | Rôle |
|---|---|
| `ORANGE` | le thème complet (polices Oswald + Inter, couleurs) à mettre dans `theme:` |
| `Title`, `Label` | titre Oswald majuscule ; petit label doré « / … » |
| `Glyph n="brain"`, `IconTile n="brain"` | icône Phosphor duotone (nom court ou n’importe quel nom de https://phosphoricons.com, ex. `Rocket`), seule ou dans une tuile |
| `Stage w h` + `At x y` | une scène où on place les éléments en absolu (centrés sur x, y) |
| `Wire from to at until w h` | flèche qui se dessine au clic `at` et s’efface à `until` |
| `Focus at until` | contour orange autour de ce dont on parle (dans un parent `position: relative`) |
| `Glide boxes` | un seul contour qui glisse d’une zone à l’autre |
| `Dim at` | grise ses enfants à partir du clic `at` (ce qui est déjà expliqué) |
| `Beats items` | légende numérotée qui change à chaque clic, toujours au même endroit |
| `Num`, `Stamp`, `Chip` | pastille numérotée, mot-clé posé sur un schéma, puce |
| `MiniChat`, `Bubble`, `BubbleAt` | petite conversation avec une IA |
| `ToolCall` | appel d’outil façon Claude Code |
| `Code`, `L`, `H` | bloc de code, ligne, ligne surlignée |
| `FileCard`, `TreeRow`, `PromptCard` | fichier, arborescence, carte « prompt à copier » |

Le deck `projects/01-exemple-orange` utilise presque tout : c’est la meilleure référence.

Tu peux écrire des petits composants en haut de `deck.tsx` quand une forme revient plusieurs fois.

## Les règles qui ne bougent pas

- Une slide = une idée entière. 1 à 3 mots par élément à l’écran, la phrase complète va dans `notes`.
- Pas de titre de slide en haut, pas d’eyebrow, pas d’emoji, pas de texte penché, pas de badges décoratifs.
- Un concept en plusieurs étapes se construit sur UNE slide (`Step`, `Dim`, `Focus`, `Wire`), pas sur cinq slides.
- Notes en français, au tutoiement, une ligne `Clic : …` par clic.
- Vrais logos (`public/logos/`), vraies captures (dans `assets/`), icônes Phosphor. Jamais de dessin maison d’un logo.
- Mouvement sobre : seulement opacité et petites translations (y ≤ 24 px, x ≤ 30 px, scale ≥ 0.96), décalage ≤ 0,07 s. Jamais de flou ni d’ombre animés.
- Jamais de chiffre, citation, témoignage ou pseudo inventé. S’il manque : `[À DONNER]`, et liste-le à la fin.
- Modifier le deck existant, ne jamais en créer une copie.
- Toujours finir par l’URL de revue : `http://localhost:4810/#/p/<NN-slug>/1`.

## Couche dessinée (board.json)

```json
{ "slides": { "<slideId>": { "els": [El], "steps": 3, "comments": [...] } },
  "inserted": [{ "id": "blank-xxx", "after": "<slideId>|__start", "title": "Slide libre" }] }
```

- `El = { id, type: pen|marker|rect|ellipse|arrow|line|text, color, size, step, seed, rough?, fill?, points?, x?, y?, w?, h?, text? }`, en pixels de slide. Un élément apparaît à partir de son `step`.
- L’IA peut modifier board.json. L’app le sauvegarde 400 ms après chaque changement, donc lance `npm run ctl -- reload` juste après l’avoir modifié (sinon un onglet ouvert l’écrase).

## Retours (Feedback)

Le bouton « Feedback » (touche C) ouvre un panneau où on écrit des commentaires sur la slide (et l’étape) en cours. « Mark area » entoure une zone, on peut coller des images. « Copy for Claude » copie un seul message avec tous les commentaires, à coller dans Claude. Le skill `corriger-retours` dit quoi en faire.

Les commentaires vivent dans board.json : `slides[<id>].comments = [{ id, text, step, sent?, done?, area?: {x,y,w,h}, images?: [...] }]`. Mettre `done: true` sur un commentaire le montre comme réglé.

## Présenter

- `P` ou `F` présenter, `G` grille, `N` notes, `C` feedback, `?` tous les raccourcis.
- ⇧N ouvre la vue présentateur dans un autre onglet (notes, chrono, slides suivantes), pour le deuxième écran. Ce qu’on y dessine s’affiche en direct sur l’autre onglet.
- La barre d’outils de dessin apparaît quand la souris touche le bord gauche.

## Télécommande

```bash
npm run ctl -- state             # projet, slide, étape, mode en cours
npm run ctl -- next | prev
npm run ctl -- goto 5 2          # slide 5, étape 2
npm run ctl -- grid on|off
npm run ctl -- present on|off
npm run ctl -- open 04-mon-sujet 1
npm run ctl -- reload | home
```

## Vérifier

- `npm run typecheck` doit passer.
- Ouvrir le deck, passer chaque slide et chaque étape dans les deux sens, puis la vue grille : rien de coupé, rien qui se chevauche.

## Langue

L’interface de l’app est en anglais. Le contenu des slides et les notes sont dans la langue du deck.
