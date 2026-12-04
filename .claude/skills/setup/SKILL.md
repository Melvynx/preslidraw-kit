---
name: setup
description: Installer preslidraw sur l'ordinateur de l'élève, de bout en bout - outils (Node, gh), copie du code dans SON repo GitHub privé, installation, lancement, tour de l'app, puis sa première présentation. À utiliser quand l'élève dit « installe preslidraw », « lance le setup », ou juste après avoir cloné Melvynx/preslidraw-kit.
---

# Installer preslidraw

preslidraw tourne sur l'ordinateur de l'élève : un petit serveur local (`npm run dev`, port 4810) et son navigateur. Pas de serveur, pas de compte à créer en dehors de GitHub. Ce skill l'installe, le lance et l'amène jusqu'à sa première présentation.

Lis d'abord `AGENTS.md` et `README.md` de ce dossier.

## Comment parler

- Tutoie l'élève, en français, phrases courtes, sans jargon. Explique un mot technique la première fois (« Node, c'est le moteur qui fait tourner l'app »).
- Fais chaque étape toi-même. Arrête-toi seulement pour ce que l'élève doit faire : se connecter à GitHub, taper le mot de passe de son ordinateur, cliquer dans une fenêtre, faire un choix. Dis-lui exactement quoi cliquer.
- Une question à la fois. Dis où tu en es : « Étape 2 sur 6 ».
- Vérifie avant de supposer (`node -v`, `gh auth status`, `ls`).
- Travaille avec des chemins absolus vers le dossier du projet (`~/Developer/preslidraw` par défaut) : ton agent a peut-être été ouvert ailleurs.
- Une commande qui ne s'arrête jamais (`npm run dev`) se lance en arrière-plan (le mode arrière-plan de ton outil), jamais au premier plan.
- Une commande qui demande l'élève (connexion GitHub, mot de passe) se lance dans SON Terminal : donne-lui la ligne exacte à coller.
- N'affiche jamais un jeton ou un mot de passe.

## Étape 1 sur 6 : les outils

Vérifie un par un, installe ce qui manque, puis revérifie.

| Quoi | Vérifier | Si ça manque (Mac) | Si ça manque (Windows) |
| --- | --- | --- | --- |
| Node 22 ou plus | `node -v` | `brew install node` | `winget install OpenJS.NodeJS.LTS` |
| Git | `git --version` | `xcode-select --install` (l'élève clique « Installer ») | `winget install Git.Git` |
| GitHub CLI | `gh --version` | `brew install gh` | `winget install GitHub.cli` |
| gh connecté | `gh auth status` | l'élève lance `gh auth login` dans son Terminal (GitHub.com, HTTPS, connexion par le navigateur) | pareil |

- Pas de Homebrew sur le Mac : l'élève colle la ligne d'installation de https://brew.sh dans Terminal (elle demande le mot de passe du Mac). Autre option pour Node seul : l'installateur de https://nodejs.org (version LTS).
- Sous Windows, après une installation `winget`, ferme et rouvre le terminal (ou ton agent) pour que la commande soit trouvée.
- Node plus vieux que 22 : mets-le à jour de la même façon.

## Étape 2 sur 6 : le code

La leçon a peut-être déjà fait cloner le repo. Saute ce qui est fait (si tu es déjà dans un dossier qui contient ce fichier, va à l'étape 3).

1. `mkdir -p ~/Developer && git clone https://github.com/Melvynx/preslidraw-kit.git ~/Developer/preslidraw` (le repo est public : pas besoin d'être connecté pour le cloner).
2. À partir de là, suis la copie de ce fichier qui est dans `~/Developer/preslidraw`.

## Étape 3 sur 6 : son propre repo privé

Le dossier vient du repo de Melvyn. On le branche sur un repo privé à l'élève : ses présentations y sont sauvegardées, et il ne pousse jamais rien chez Melvyn par erreur.

Dans `~/Developer/preslidraw` :

```bash
git remote rename origin melvyn
git remote set-url --push melvyn PAS_DE_PUSH_ICI   # rend impossible un push vers le repo de Melvyn
gh repo create preslidraw --private --source . --remote origin --push
```

- Le nom `preslidraw` est déjà pris sur son compte : demande-lui un autre nom (par exemple `mes-presentations`).
- Vérifie : `git remote -v` montre `origin` vers SON compte et `melvyn` avec `PAS_DE_PUSH_ICI` en push.
- Si `git config user.name` ou `git config user.email` est vide, règle-les (son nom, et l'email `<id>+<login>@users.noreply.github.com` que donne `gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"'`), sinon les sauvegardes échoueront plus tard.
- L'élève ne veut pas de repo GitHub à lui : saute cette étape, mais garde `git remote rename origin melvyn` et le `set-url --push`.

## Étape 4 sur 6 : installer et lancer

1. `npm install` dans `~/Developer/preslidraw` (une à deux minutes).
2. `npm run typecheck` doit passer.
3. Regarde si le port est libre : `curl -s -o /dev/null -w '%{http_code}' http://localhost:4810`.
   - `000` : libre. Lance `npm run dev` en arrière-plan dans `~/Developer/preslidraw`, puis attends que la même commande réponde `200` (quelques secondes).
   - `200` : quelque chose tourne déjà. Si c'est une copie de preslidraw (la page parle de preslidraw), garde-la. Sinon, dis-le à l'élève et demande-lui s'il veut l'arrêter avant d'y toucher.
4. Ouvre http://localhost:4810 dans son navigateur (`open http://localhost:4810` sur Mac, `start http://localhost:4810` sous Windows).

## Étape 5 sur 6 : le tour de l'app

Il voit trois présentations d'exemple, une par style (orange, classique, dessin). Fais-lui essayer, une chose à la fois :

1. Ouvrir `01-exemple-orange`, avancer avec → ou Espace, revenir avec ←.
2. `G` : toutes les slides. `N` : les notes de ce qu'on dit. `P` : présenter en plein écran, `Esc` pour sortir.
3. Approcher la souris du bord gauche : la barre de dessin apparaît. Dessiner une flèche, écrire un mot (double-clic).
4. `C` : écrire un retour sur une slide (c'est comme ça qu'il corrigera ses présentations avec toi).
5. `⇧N` : la vue présentateur dans un autre onglet, pour son deuxième écran.

Dis-lui que ses dessins sont enregistrés tout seuls dans le dossier du projet.

## Étape 6 sur 6 : sa première présentation

Demande : « Sur quoi tu veux ta première présentation ? Pour qui, et combien de temps ? » Puis suis le skill `creer-presentation` avec sa réponse.

## À la fin, dis-lui

- **Relancer plus tard** : ouvrir Claude Code (ou Codex) dans `~/Developer/preslidraw` et écrire « lance preslidraw ». Ou dans un Terminal : `cd ~/Developer/preslidraw && npm run dev`, puis http://localhost:4810.
- **Sauvegarder ses présentations** : écrire « sauvegarde mes présentations » à son IA (elle fait un commit et l'envoie sur SON repo privé).
- **Recevoir les mises à jour de Melvyn** : écrire « mets preslidraw à jour » (voir « Mises à jour » dans `AGENTS.md`).

## Si ça bloque

- `npm install` échoue : vérifie `node -v` (22 ou plus), relance une fois. Sous Windows, relance le terminal après avoir installé Node.
- Le port 4810 est pris par autre chose : `lsof -i :4810` (Mac) ou `netstat -ano | findstr 4810` (Windows) pour voir quoi. Ne tue rien sans l'accord de l'élève.
- La page est blanche : lis la console du serveur (`npm run dev`) et lance `npm run typecheck`, puis corrige.
- Toujours bloqué : l'élève ouvre une issue sur https://github.com/Melvynx/preslidraw-kit/issues avec une capture d'écran et le message d'erreur.
