# Les styles de slides

Chaque deck choisit son look avec `theme:` dans `deck.tsx`. Le thème change les polices et les couleurs de tout : slides, grille, miniatures, vue présentateur. Les composants du kit lisent les variables CSS du thème, donc ils suivent tout seuls.

Il y a trois styles prêts, chacun avec un deck d’exemple à ouvrir et à copier.

## 1. Orange (le style par défaut)

`theme: ORANGE` (depuis `@kit/orange`). Exemple : `projects/01-exemple-orange`.

- Papier crème `#F6F1E7`, encre bleu nuit `#0F2F38`, accent orange `#E0663D`, vert de validation `#2F9E6B`.
- Titres en **Oswald majuscule** (`Title` de `@kit/orange`), texte en Inter.
- Petit label doré « / … » (`Label`) pour nommer une zone.
- Icônes Phosphor duotone (`Glyph`, `IconTile`), cartes « soulevées » (fond clair, bordure fine, ombre douce).
- Contour de focus : rayon = rayon de la carte + 14 (carte 28 → focus 42, carte 32 → focus 46).

Quand l’utiliser : presque tout. Vidéos, formations, ateliers. C’est le style le plus travaillé et celui qui a le plus de briques prêtes.

> Les variables gardent le nom `--blue` pour rester compatibles avec le kit, mais leur valeur est orange.

## 2. Classique (blanc et bleu)

Pas de `theme:` du tout. Exemple : `projects/02-exemple-classique`.

- Papier blanc cassé, encre presque noire, UN seul accent bleu `#258EFF`.
- Titres et texte dans la police système, très gras.
- Composants du kit de base : `Big`, `Title`, `Card`, `Chip`, `Accent`.

Quand l’utiliser : un look neutre, sobre, « produit tech ».

## 3. Dessin (tableau blanc)

`theme: HAND` (depuis `@kit`). Exemple : `projects/03-exemple-dessin`.

- Tout en Excalifont, comme Excalidraw. Les dessins faits à la main sur la slide se fondent dedans.

Quand l’utiliser : expliquer un concept comme au tableau, ton détendu, schémas.

## Règles valables pour tous les styles

- Pas de titre de slide en haut, pas d’eyebrow, pas d’emoji, pas de texte penché.
- Un label de zone = 1 à 3 mots (`Title size={34} color={C.ink3}`, ou `Label` en orange).
- Pas de décoration sans sens : pas de tampons, badges, étoiles ou pastilles « pour faire joli ».
- Contraste suffisant entre les boîtes et le fond. Jamais de cartes grises plates.
- Une police par rôle : une pour les titres, une pour le texte. Pas de serif en italique pour du texte courant.
- Le rouge seulement pour une erreur ou un « non ».

## Créer ton propre style

Un thème, c’est un objet :

```tsx
const MON_STYLE = {
  fonts: ['https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter:wght@400..800&display=swap'],
  display: '"Instrument Serif", Georgia, serif', // police de Big et Title
  displayWeight: 400,
  displayTracking: '-0.015em',
  text: 'Inter, system-ui, sans-serif',          // police de Sub et Small
  vars: {
    '--paper': '#F4F0E8', // fond de slide
    '--sheet': '#FFFDF8', // fond des cartes
    '--ink': '#1E1B16',   // texte principal
    '--ink2': '#55504A',  // texte secondaire
    '--ink3': '#6F6A62',  // labels discrets
    '--line': '#E3DCCD',  // bordures
    '--dim': '#D5CCBA',   // éléments grisés
    '--tint': '#F3E8D2',  // fond teinté de l’accent
    '--blue': '#A8813F',  // L’ACCENT (même s’il s’appelle blue)
    '--blue2': '#86652D', // accent plus foncé (texte sur fond clair)
    '--blue-hi': '#C9A25E',
    '--blue-shadow': 'rgba(168,129,63,.25)',
    '--blue-glow': 'rgba(168,129,63,.45)',
  },
};
```

Étapes :
1. Choisis UNE couleur d’accent et UNE paire de polices (Google Fonts).
2. Copie l’objet ci-dessus dans `src/kit/` (par exemple `src/kit/mon-style.tsx`) et exporte-le, pour le réutiliser dans tous tes decks.
3. Vérifie le contraste : le texte (`--ink`, `--ink2`, `--ink3`) doit faire au moins 4,5:1 sur `--paper`, l’accent au moins 3:1. Un outil : https://webaim.org/resources/contrastchecker/
4. Mets `theme: MON_STYLE` dans un deck et regarde la vue grille.

Le skill `creer-un-style` fait tout ça pour toi à partir d’une description ou d’une capture d’un site que tu aimes.
