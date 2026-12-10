# CEFISI Refonte du site web

[![CI](https://github.com/claraops/CEFISI/actions/workflows/ci.yml/badge.svg)](https://github.com/claraops/CEFISI/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Licence](https://img.shields.io/badge/licence-Usage%20p%C3%A9dagogique-lightgrey)](./LICENSE.md)

> Socle initial du frontend de la refonte du site **CEFISI** (organisme de formation en informatique, reconversion et alternance).
> Projet de Master 1 Informatique : MOA = l'enseignante (la cliente), MOE = l'équipe (nous).
> Dépôt : [github.com/claraops/CEFISI](https://github.com/claraops/CEFISI)
>
> État actuel : site public, comptes et rôles, back-office et API en place (voir `Docs/`). Les écrans non encore branchés à l'API utilisent un jeu de données local de démonstration.

---

## Périmètre

| Dans le périmètre                                            | Hors périmètre                            |
| ------------------------------------------------------------ | ----------------------------------------- |
| Site public : accueil, formations, approche, équipe, contact | Formulaire et suivi de candidatures       |
| Lien « Candidater » vers la plateforme existante             | Plateforme de candidatures (inchangée)    |
| Intranet : dossiers et PDF protégés par rôle/inscription     | Wiki, messagerie, groupes, offres d'emploi |
| Back-office : pages, contenus, comptes, messages             | SSO avec la plateforme de candidatures    |

Échéance : 11 décembre 2026 — cahier des charges, WBS, solution déployable et démonstration.

## Structure du dépôt

```
.
├── Docs/                  # Documentation, comptes rendus (comptes-rendus/), livrables (livrables/)
├── Front/                 # Application React/TypeScript/Vite
├── Back/                  # API Spring Boot
├── Docker/                # Compose complet (base, API, site) et surcharge de production
├── Database/              # Scripts SQL d'initialisation (et base seule pour le développement)
├── Deploy/                # Script de mise à jour du serveur (voir Docs/09-deploiement.md)
├── .github/               # CI, templates d'issues et de PR, CODEOWNERS
├── LICENSE.md             # Licence d'utilisation pédagogique
└── README.md
```

## Branches et organisation

| Branche    | Rôle                                 | Responsable                    |
| ---------- | ------------------------------------ | ------------------------------ |
| `main`     | Branche principale, référence stable | Équipe (validation uniquement) |
| `dev`      | Intégration et tests communs         | Équipe                         |
| `docs`     | Dossier `Docs/`                      | Responsable documentation      |
| `front`    | Dossier `Front/`                     | Responsable frontend           |
| `backend`  | Dossier `Back/`                      | Responsable API                |
| `database` | Dossier `Database/`                  | Responsable base de données    |
| `docker`   | Dossier `Docker/`                    | Responsable déploiement        |

Régime actuel : chaque évolution part d'une branche créée depuis `dev` (`feat/...`, `fix/...`, `chore/...`), puis une pull request vers `dev` (CI verte obligatoire). `main` ne reçoit que des pull requests de `dev`, jamais de push direct.

## Stack (proposition de l'équipe, à valider par la cliente)

| Couche          | Choix                                                    |
| --------------- | -------------------------------------------------------- |
| Frontend        | React 19, TypeScript 5.9, Vite 8, React Router 7         |
| Interface       | Tailwind CSS 4, daisyUI 5, thème `cefisi` (bleu ciel)    |
| Qualité         | ESLint, Prettier, Vitest, GitHub Actions                 |
| Backend (lot 3) | Java 21, Spring Boot 4, Spring Security, Spring Data JPA |
| Base (lot 3)    | PostgreSQL 16 (H2 en mémoire pour les tests)             |
| Déploiement     | Docker Compose, GitHub                                   |

Voir [ADR-0001](./Docs/adr/0001-frontend-stack.md).

## Démarrage rapide (tout lancer avec Docker Compose)

Prérequis : Docker (avec Docker Compose) et Git. Sous Windows, utiliser Git Bash pour les commandes ci-dessous.

```bash
git clone https://github.com/claraops/CEFISI.git
cd CEFISI/Docker
cp .env.example .env
```

Ouvrir `Docker/.env` et renseigner au minimum :

| Variable | Valeur |
|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD` | au choix (identifiants de la base, utilisés par la base et par l'API) |
| `JWT_SECRET` | chaîne aléatoire de 64 caractères ou plus : `openssl rand -base64 64` |
| `BOOTSTRAP_ADMIN_USERNAME`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` | premier super admin, créé seulement si aucun compte n'existe. Mot de passe : 12 caractères minimum avec une minuscule, une majuscule et un chiffre |

Les autres variables ont une valeur par défaut (ports, SMTP, URL publique). Sans SMTP, le lien de réinitialisation de mot de passe est écrit dans les logs de l'API (`docker compose logs back`).

```bash
docker compose up -d --build
docker compose ps        # les 3 services doivent être "Up", la base "healthy"
```

- Site : <http://localhost:8081> (connexion avec le super admin du `.env`, page `/connexion`).
- API : <http://localhost:8080> (401 sans connexion, c'est normal : Spring Security protège les routes).
- Les ports se changent dans `Docker/.env` (`FRONT_PORT`, `BACK_PORT`, `POSTGRES_PORT`) si un port est déjà utilisé.
- Voir les logs : `docker compose logs -f back`. Arrêter : `docker compose down` (ajouter `-v` pour effacer aussi la base, par exemple pour rejouer les scripts de `Database/init/`).
- Les scripts de `Database/init/` ne s'exécutent qu'à la création d'un volume vide : après les avoir modifiés, faire `docker compose down -v`.
- Après une modification de `Back/Dockerfile`, `Front/Dockerfile` ou `Front/nginx.conf`, lancer `Docker/sync.sh` (la CI vérifie que les copies de `Docker/` sont identiques).

Erreur « required variable POSTGRES_USER is missing » : le fichier `Docker/.env` n'existe pas ou la variable est vide. La commande `docker compose` doit être lancée depuis le dossier `Docker/`.

## Développer sans Docker pour le code (base seule dans Docker)

Prérequis : Java 21, Node.js 22+, Docker pour la base.

```bash
# 1. La base (depuis la racine du dépôt)
cd Database && cp .env.example .env     # renseigner POSTGRES_USER et POSTGRES_PASSWORD
docker compose up -d && cd ..

# 2. L'API (Back/), avec les mêmes identifiants que ci-dessus
cd Back
export SPRING_PROFILES_ACTIVE=dev DB_USER=<POSTGRES_USER> DB_PASSWORD=<POSTGRES_PASSWORD>
export JWT_SECRET="$(openssl rand -base64 64 | tr -d '\n')"
export BOOTSTRAP_ADMIN_USERNAME=admin BOOTSTRAP_ADMIN_EMAIL=admin@cefisi.local BOOTSTRAP_ADMIN_PASSWORD=<mot de passe de 12 caracteres ou plus>
./mvnw spring-boot:run

# 3. Le site (Front/), voir la section suivante
```

Les conteneurs de `Docker/` et de `Database/` s'appellent tous deux `cefisi-db` et utilisent le port 5432 : ne pas lancer les deux en même temps (`docker compose down` dans l'un avant de lancer l'autre).

Les tests du backend n'ont besoin ni de Docker ni de base : `cd Back && ./mvnw verify`.

## Démarrage rapide (frontend)

Prérequis : Node.js 22+ et npm 10+ (fichier `Front/.nvmrc`).

```bash
git clone https://github.com/claraops/CEFISI.git
cd CEFISI/Front
npm ci
cp .env.example .env
npm run dev
```

Ouvrir <http://localhost:5173>. Le proxy Vite redirige `/api` vers `http://localhost:8080` : sans API démarrée (Docker Compose ou `./mvnw spring-boot:run`), les pages qui appellent l'API affichent une erreur.

```bash
npm run check        # typecheck + lint + tests + build
npm run typecheck    # vérification des types
npm run lint         # ESLint
npm run format       # Prettier
npm test             # Vitest
npm run build        # build de production dans Front/dist/
npm run preview      # prévisualiser le build
```

## Documentation

| Document                                                       | Contenu                                                                 |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [Cahier des charges](./Docs/01-cahier-des-charges.md)          | Contexte, périmètre, acteurs, besoins F1–F19, exigences N1–N10, recette |
| [WBS](./Docs/02-wbs.md)                                        | 7 lots + livraison, échéances, dépendances                              |
| [Plan de tests](./Docs/03-plan-de-tests.md)                    | Tests par rôle, traçabilité, checklist de recette                       |
| [Architecture](./Docs/04-architecture.md)                      | Flux front/API/base/fichiers, contrat API proposé                       |
| [Charte graphique](./Docs/05-charte-graphique.md)              | Palette bleu ciel, typographie, responsive, accessibilité               |
| [Hypothèses & questions](./Docs/06-hypotheses-et-questions.md) | Points à valider par la cliente, registre de décisions                  |
| [Backend](./Docs/07-backend.md)                                | Architecture n-tier, structure, règles de code, tests, Docker, CI       |
| [Frontend](./Docs/08-frontend.md)                              | Client API, session et rôles, écrans de compte, paramètres, règles UI   |
| [Déploiement](./Docs/09-deploiement.md)                        | Mise à jour du serveur depuis une branche, secrets, sauvegardes, retour arrière|
| [Comptes rendus](./Docs/comptes-rendus/)                       | Comptes rendus de projet n°01 à n°06 (Word)                             |
| [Livrables](./Docs/livrables/)                                 | Cahier des charges (Word), planning Gantt (XML, importable dans ProjectLibre), support de soutenance (PDF) |

## Données et confidentialité

Le code est destiné au projet de cours. Les documents réels de CEFISI, les comptes et les données personnelles ne doivent jamais être commités. Le formulaire de contact et l'intranet seront implémentés avec un consentement RGPD et des PDF servis exclusivement par l'API protégée.



Maintenu par l'équipe CEFISI :  [@claraops](https://github.com/claraops), [@Gaspard4i](https://github.com/Gaspard4i), [@edmilson9](https://github.com/edmilson9)
