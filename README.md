# UNIE

Site bilingue du comité étudiant UNIE : accueil, soutien (notes 1–5), idées d'activités, avis et candidatures.

## Lancer le site

Prérequis : **Node.js 22.5 ou plus** (le module SQLite intégré est utilisé, aucune dépendance à installer).

```bash
npm start
# ou
node server.js
```

Ouvrez ensuite <http://localhost:3000>.

Variables d'environnement utiles :

| Variable      | Rôle                                              | Défaut   |
| ------------- | ------------------------------------------------- | -------- |
| `PORT`        | Port du serveur                                   | `3000`   |
| `HOST`        | Interface réseau                                  | `0.0.0.0`|
| `ADMIN_TOKEN` | Secret pour la modération et la liste des candidatures | vide (désactivé) |

Exemple :

```bash
PORT=8080 ADMIN_TOKEN=mon-secret npm start
```

## Base de données

Les données sont stockées dans **`data/unie.db`** (SQLite), créée automatiquement au premier démarrage.

Tables :

- `people` : note et idées soutenues par visiteur (identifiant anonyme local).
- `ideas` : idées d'activités proposées.
- `feedback` : avis laissés sur le site.
- `signups` : candidatures déposées.

Sauvegarde : copiez simplement le fichier `data/unie.db` (ou `data/`).

## Modération

Avec `ADMIN_TOKEN`, ouvrez par exemple :

```text
http://localhost:3000/join.html?admin=mon-secret
```

Le jeton est mémorisé dans le navigateur. Il débloque la liste des candidatures et les boutons de suppression des idées et avis.

## Structure

```text
server.js       serveur HTTP + API JSON + SQLite
index.html      accueil
rating.html     soutien
ideas.html      idées
feedback.html   avis
join.html       candidature
css/            styles
js/             scripts du site (i18n, logique partagée, pages)
data/unie.db    base SQLite (créée au démarrage, non versionnée)
```
