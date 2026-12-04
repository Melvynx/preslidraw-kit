# La logique d’une slide

Ce qui suit vient de plusieurs mois de présentations construites avec Claude : vidéos YouTube, formations, lives, pages de vente en vidéo. Chaque règle a été corrigée plusieurs fois avant d’être écrite ici.

## 1. Avant tout : la phrase fil rouge

Écris en une phrase ce que la personne doit avoir compris à la fin.

> « Un VPS, c’est un ordinateur à toi, allumé 24 h/24, loué dans un data center. »

Chaque partie de la présentation prépare la suivante. On ne passe à la partie 2 que si la partie 1 en a créé le besoin.

## 2. Combien de slides

Le défaut numéro un d’une IA : **un deck trop court et trop superficiel**. Pars toujours de la durée.

| Type de présentation | Durée | Slides | Clics par slide | Structure |
|---|---|---|---|---|
| « C’est quoi X ? » | 5-8 min | 10-12 | 1-3 | Question → situation connue → métaphore → décomposition → ce que ça t’apporte → à retenir |
| Vidéo courte, style dense | 10 min | 8-15 | 0-2 | Accroche → problème → mécanisme → exemples → règle |
| Vidéo longue / analyse | 20 min | 25-35 | 1-3 | Accroche → contexte → 3 à 5 parties → verdict |
| Formation (« un clic = une idée ») | 30-60 min | 60-110 | 1 | Intro → chapitres (une slide de chapitre chacun) → bonus |
| Live / atelier | 60 min + questions | 60-90 | 1-3 | Accueil → rappel → piliers → démo → questions |
| Vidéo de vente (VSL) | 6-10 min | 15-20 | 1-2 | Pour qui → ancienne croyance → mécanisme → preuves → offre → risque → appel |

Deux styles qui ne se mélangent pas :
- **Dense** (vidéo enregistrée où tu parles par-dessus) : environ 1 slide par minute, chaque slide porte une idée entière (un schéma + les mots-clés côte à côte), 0 ou 1 clic.
- **Formation** (on construit pas à pas) : 1,5 à 2 slides par minute, une idée par clic.

Vérification à la fin : **nombre de mots des notes ÷ 150 ≈ durée en minutes.** Si c’est trop court, ajoute du fond (un mécanisme, un exemple), pas du remplissage.

## 3. Un concept = question → mécanisme → exemple → règle

Dire « on utilise X » ne suffit pas. Montre **comment ça marche dedans** :
1. la question que la personne se pose ;
2. le mécanisme, en schéma animé ;
3. un exemple concret ;
4. la règle à retenir.

## 4. Un concept en plusieurs étapes se construit sur UNE slide

C’est la règle de mise en scène la plus importante.

- Étape 1 la boîte A, étape 2 la flèche et la boîte B, étape 3 la boîte C…
- Ce qui est déjà expliqué reste visible mais **grisé** (`Dim`). Ce qui est nouveau est entouré (`Focus` ou `Glide`).
- Les flèches qui ne servent plus disparaissent (`Wire` avec `until`).
- Une légende numérotée (`Beats`) change à chaque clic, toujours au même endroit, 45 caractères maximum.

```tsx
{
  id: 'memoire',
  title: 'La mémoire de l’IA',
  steps: 3,
  notes: `Clic : tout est dans ta tête, mais l’IA n’y a pas accès.
Clic : on le pose dans un fichier que l’IA lit à chaque conversation.
Clic : résultat, tu peux changer d’IA sans rien perdre.`,
  Component: () => (
    <Frame gap={60}>
      <Stage w={1500} h={360}>
        <Wire w={1500} h={360} from={[330, 180]} to={[600, 180]} at={2} />
        <Wire w={1500} h={360} from={[900, 180]} to={[1170, 180]} at={3} />
        <At x={180} y={180}><Step at={1}><Dim at={2}><IconTile n="brain" size={200} /></Dim></Step></At>
        <At x={750} y={180}><Step at={2}><div style={{ position: 'relative' }}><Dim at={3}><IconTile n="file" size={200} tone="tint" /></Dim><Focus at={2} until={3} radius={70} /></div></Step></At>
        <At x={1320} y={180}><Step at={3} fx="pop"><Row gap={20}><Logo src="claude" size={110} /><Logo src="openai" size={110} /></Row></Step></At>
      </Stage>
      <Beats items={[
        { at: 1, until: 2, text: 'Tout est dans ta tête' },
        { at: 2, until: 3, text: 'On le pose dans un fichier' },
        { at: 3, text: 'Tu changes d’IA, rien ne se perd' },
      ]} />
    </Frame>
  ),
},
```

## 5. L’écran montre, toi tu parles

- **1 à 3 mots par élément.** La phrase complète va dans les notes.
- Remplace chaque phrase par un schéma, un avant / après, une vraie capture, un logo, un chiffre animé.
- **Montre le vrai** : vraies captures d’écran, vrais logos, vraie interface recréée fidèlement. Une fausse fenêtre sombre avec du faux texte se voit tout de suite.
- Une démo faite en direct = une slide qui affiche juste « Démo ». Pas de pas-à-pas inventé autour.

## 6. Chaque clic doit apporter quelque chose

- Un clic qui affiche juste un « 1 » ou une carte vide : supprime-le.
- Pas tout d’un coup non plus : si quatre cartes arrivent ensemble, c’est souvent un `Stagger` ou des étapes qui manquent.

## 7. Le mouvement

- Seulement opacité et petites translations : y ≤ 24 px, x ≤ 30 px, scale ≥ 0.96.
- Décalage entre éléments ≤ 0,07 s.
- Jamais de flou animé, jamais d’ombre animée, pas de gros zoom, rien qui avance tout seul.

## 8. Les notes

- En français, au tutoiement, comme on parle (pas comme on écrit).
- Une ligne `Clic : …` par clic, dans l’ordre.
- Elles ne répètent pas le texte de l’écran : elles le disent en entier.
- Environ 150 mots par minute d’oral.
- Indique ce qui se passe hors slide : « Démo sur l’ordi », « Question au chat ».

Bon exemple (1 slide, 2 clics, ~30 secondes) :

```
Tu connais ce moment : tu ouvres une nouvelle conversation et l’IA a tout oublié.
Clic : du coup tu gardes la même conversation pendant des semaines, et elle devient lente.
Clic : le vrai problème, ce n’est pas l’IA, c’est que sa mémoire ne t’appartient pas.
```

## 9. Le public

- Souvent pas développeur. Parle du **résultat** et de la **valeur**, pas de l’histoire de l’outil.
- En live, prévois des slides de question au public (d’où tu regardes, quel métier), des questions auxquelles on répond « oui » ou qui font parler.

## 10. La vérité

- Jamais de chiffre, de citation, de témoignage ou de pseudo inventé. Écris `[À DONNER]` et liste-le à la fin.
- Jamais parler d’une fonctionnalité ou d’un bonus qui n’existe pas : demande d’abord.
- Si tu refais la vidéo de quelqu’un d’autre : même structure possible, mais jamais sa vidéo à l’écran.

## 11. La trame avant le code

Avant d’écrire `deck.tsx`, l’IA écrit `projects/<NN-slug>/TRAME.md` et attend ton OK :

```md
# Titre du deck

Fil rouge : « une phrase ».
Durée visée : 10 min (≈ 10 slides, style dense).
Style : orange.

## 1. Nom de la partie

| # | Slide (id) | Ce qu’on comprend | À l’écran | Motion |
|---|---|---|---|---|
| 1 | `accroche` | La promesse en une ligne | 3 logos | les 3 cartes montent une par une |

## À confirmer
- les chiffres et faits marqués [À DONNER]
```

## Les erreurs à ne jamais refaire

1. Mur de texte → mots-clés à l’écran, phrase dans les notes.
2. Deck squelette (10 slides pour 20 minutes) → calcule depuis la durée.
3. Nom sans mécanisme → question, schéma animé, exemple, règle.
4. Un concept éclaté sur 5 slides → une slide par étapes avec `Dim` et `Focus`.
5. Fausse interface ou image de robot → vraie capture, vrai logo, vraie personne.
6. Chiffre inventé → `[À DONNER]`.
7. Décoration inutile : badges, tampons, emojis, titres de slide redondants.
8. Cartes grises plates, faible contraste entre la boîte et le fond.
9. Animations lourdes → opacité et petites translations.
10. Jargon pour un public non technique.
11. Deux copies du même deck → on modifie l’existant.
12. Finir sans relire chaque slide, ni donner l’URL de revue.
