## Peerow

**Peerow** is a B2B fund transfer and remittance platform.

This project is structured as:
- `frontend`: React + Vite single-page app.
- `backend`: Node.js + TypeScript + Express API backed by MongoDB.

### Prerequisites

- Node.js 18+
- A running MongoDB instance (local or cloud).

### Backend setup

```bash
cd peerow/backend
cp .env.example .env   # adjust values as needed
npm install
npm run dev
```

Backend runs by default on `http://localhost:5000`.

### Frontend setup

```bash
cd peerow/frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` by default (Vite dev server).

### Docker (Mongo + API + interface)

Depuis la racine `peerow/` :

```bash
docker compose up --build
```

- **Application** : [http://localhost:8080](http://localhost:8080) (Nginx sert le build Vite et proxifie `/api/*` vers le backend).
- **API directe** (Swagger, santé) : [http://localhost:5000](http://localhost:5000) — ex. `/api/docs`, `/health`.
- **MongoDB** : `localhost:27017` (utilisateur `root` / mot de passe `example`, base `peerow`).

Variables utiles : définir `JWT_SECRET` avant le premier lancement, par exemple  
`JWT_SECRET=votre_secret docker compose up --build`.

En build Docker, `VITE_API_URL` est vide : les requêtes API partent en relatif (`/api/...`) via le même hôte que l’interface.

### Docker Hub + Portainer

Un **`Makefile`** à la racine de `peerow/` permet de **construire et pousser** les images applicatives :

```bash
cd peerow
make login DOCKERHUB_USER=votre_compte          # une fois
make build-push DOCKERHUB_USER=votre_compte     # backend + frontend :latest
make build-push DOCKERHUB_USER=votre_compte TAG=1.2.3
```

Images produites : **`$(DOCKERHUB_USER)/peerow-backend:$(TAG)`** et **`$(DOCKERHUB_USER)/peerow-frontend:$(TAG)`**.  
MongoDB reste l’image officielle **`mongo:7`** (pas de build Peerow).

**Portainer** : le Nginx du frontend proxifie vers le hostname Docker **`backend`**. Sur un réseau utilisateur, nommez le conteneur API **`backend`** (ou ajoutez un **alias réseau** `backend` pointant vers le service API) pour que `/api/*` fonctionne. Sinon, reconstruisez le frontend avec une API absolue :  
`make build-frontend DOCKERHUB_USER=… VITE_API_URL=https://votre-api.example.com`.

Connexion non interactive (CI) : `echo "$DOCKERHUB_TOKEN" | docker login -u "$DOCKERHUB_USER" --password-stdin`.

**Erreur Portainer** : `no matching manifest for linux/amd64` — les images ont été buildées sur une autre arch (souvent **arm64**, Mac Apple Silicon). Rebuild et repoussez avec le Makefile : la cible par défaut utilise **`PLATFORM=linux/amd64`**. Pour un serveur ARM : `make build-push DOCKERHUB_USER=… PLATFORM=linux/arm64`.

### CI/CD (GitHub Actions → serveur dédié)

Le workflow [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) :

- sur **chaque push / PR** vers `main` : build Node (backend + frontend) et build des **images Docker** (cache GitHub Actions) ;
- sur **push** vers `main` uniquement : **déploiement SSH** sur votre machine ( `git pull` + `docker compose up -d --build` + contrôle `/health` ).

**Racine du dépôt Git** : le workflow suppose que la racine du clone contient `backend/`, `frontend/` et `docker-compose.yml` (dossier `peerow/` seul versionné). Dans un monorepo, adaptez les chemins dans le fichier YAML.

#### Secrets GitHub (Settings → Secrets and variables → Actions)

| Secret | Description |
|--------|-------------|
| `DEPLOY_HOST` | IP ou hostname du serveur |
| `DEPLOY_USER` | Utilisateur SSH (ex. `deploy`) |
| `DEPLOY_SSH_KEY` | Clé **privée** SSH (PEM), en entier |
| `DEPLOY_PATH` | Chemin absolu du dépôt sur le serveur (ex. `/opt/peerow`) |
| `DEPLOY_PORT` | *(optionnel)* Port SSH, défaut **22** |

#### Préparation du serveur

1. Installer **Docker** et le plugin **Docker Compose v2**.
2. Cloner ce dépôt vers `DEPLOY_PATH` (ex. `sudo mkdir -p /opt/peerow && sudo chown deploy:deploy /opt/peerow` puis `git clone …`).
3. Placer un fichier **`.env`** à la racine du projet (à côté de `docker-compose.yml`) avec au minimum un **`JWT_SECRET`** fort ; le compose interpolera les variables (voir `docker-compose.yml`).
4. Première fois : `docker compose up -d --build` manuellement pour vérifier ports **8080**, **5000**, **27017** et pare-feu.
5. Ajouter la **clé publique** correspondant à `DEPLOY_SSH_KEY` dans `~/.ssh/authorized_keys` de `DEPLOY_USER`. L’utilisateur doit pouvoir exécuter `docker` sans sudo (groupe `docker`).

Dépôt **privé** : une clé de déploiement (read-only) sur le serveur pour `git fetch` est recommandée.

Pour exiger une **approbation manuelle** avant mise en prod : dans GitHub, créez un environnement `production` avec « required reviewers », puis décommentez `environment: production` dans le job `deploy`.

