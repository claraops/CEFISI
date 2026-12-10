# Backend : fonctionnement, architecture et tests

> Document de référence pour `Back/` (API Spring Boot). Il décrit les choix de l'équipe, à tenir pour tout nouveau code.

## 1. Stack

Java 21, Spring Boot 4.2, Maven (wrapper `./mvnw`), Spring Security, Spring Data JPA, H2 en développement, PostgreSQL en production.

## 2. Architecture : n-tier, découpée par fonctionnalité

Quatre couches. Chaque couche n'appelle que celle du dessous : un controller ne parle jamais directement à un repository.

| Couche | Rôle | Classes |
| --- | --- | --- |
| Présentation | Reçoit les requêtes HTTP, valide l'entrée, renvoie du JSON | `Controller`, DTO |
| Métier | Règles de gestion et droits d'accès (ex. étudiant inscrit) | `Service` |
| Accès aux données | Lecture et écriture en base | `Repository` (Spring Data JPA), entités |
| Base | Stockage | PostgreSQL (H2 en dev) |

On découpe d'abord par fonctionnalité, puis par couche à l'intérieur :

```
fr.upec.cefisi
├── auth/        connexion JWT, blocage, déblocage, mot de passe oublié, premier super admin   (fait)
├── role/        rôles, droits (matrice), mise à jour par le super admin                      (fait)
├── setting/     réglages modifiables sans redéploiement                                      (fait)
├── audit/       journal d'audit (qui a fait quoi)                                            (fait)
├── common/      sécurité, erreurs JSON, CSRF, sécurité des méthodes                          (fait)
├── user/        comptes (liste, création, activation)
├── formation/   Formation, Session
├── intranet/    Dossier, Document, stockage des fichiers
├── content/     Page, MembreEquipe
└── contact/     MessageContact
```

Chaque dossier contient ses `XxxController`, `XxxService`, `XxxRepository`, l'entité et ses DTO.

## 3. Règles de code

- **DTO** (de préférence des `record`) pour tout ce qui entre et sort de l'API. On n'expose jamais une entité JPA, notamment pour ne pas renvoyer un mot de passe haché.
- **Droits** vérifiés côté serveur, par rôle (`@PreAuthorize`). Une règle d'accès un peu complexe va dans un service dédié (ex. `DocumentAccessService`).
- **Erreurs** : un `@RestControllerAdvice` unique, format JSON commun, messages compréhensibles par le front.
- **Validation** : Bean Validation (`@Valid`) sur les DTO.
- **Stockage des PDF** : derrière une interface `FileStorage`, pour pouvoir changer l'implémentation sans toucher au métier.
- **Recherche** de formations : `Specification` JPA.
- Pas d'abstraction « au cas où » : pas d'interface `ServiceImpl` sans seconde implémentation.
- Les secrets viennent de variables d'environnement, jamais du code.

### Ce qui existe déjà dans le back

| Package | Classes principales | Rôle |
| --- | --- | --- |
| `common` | `SecurityConfig`, `CsrfCookieFilter`, `JsonErrorHandlers`, `GlobalExceptionHandler`, `ApiError`, `MethodSecurityConfig` | Chaîne de sécurité, erreurs JSON uniques (401, 403, 400, 429), `@PreAuthorize` activé |
| `auth` | `AuthController`, `AuthService`, `JwtService`, `PasswordResetService`, `ResetMailer`, `BootstrapAdminRunner`, `LoginLog` | Connexion, blocage, reset du mot de passe, création du premier super admin |
| `role` | `RoleController`, `RoleService`, `Role`, `Permission` | Matrice des droits ; seul le super admin modifie, le rôle `SUPER_ADMIN` est verrouillé |
| `setting` | `SettingController`, `PublicSettingsController`, `SettingService`, `SettingDefinition`, `KeyFigures`, `Partners` | Réglages : défaut dans `application.properties`, surcharge dans la table `setting`, validation par clé |
| `training` | `SessionController`, `SessionService`, `Training`, `TrainingSession` | Rentrées à venir de l'accueil (`GET /api/sessions/next`, public). Le catalogue des formations arrivera avec son ticket |
| `contact` (rétention) | `DataRetentionJob` | Purge quotidienne des messages de contact et des journaux de connexion de plus de 12 mois |
| `page` | `PageController`, `AdminPageController`, `PageService`, `Page` | Pages éditoriales (mentions légales, confidentialité, pages ajoutées) ; texte brut sans HTML, slug immuable, pages légales non supprimables |
| `common` (socle) | `StringListConverter`, `FileStorage`, `DiskFileStorage` | Listes de textes stockées en JSON (colonne `TEXT`) ; stockage des fichiers déposés sous un nom aléatoire (dossier `app.storage.path`, volume Docker `back-storage` monté sur `/data/storage`), jamais de chemin fourni par le client |
| `audit` | `AuditService` | `audit.record(action, type, id, détail)` à appeler pour toute action sensible |

### Ajouter une route (marche à suivre)

1. Créer le DTO en `record` avec ses contraintes Bean Validation.
2. Le service porte la règle de gestion ; il lève `ResponseStatusException(HttpStatus.X, "message anglais")`, le `GlobalExceptionHandler` fabrique le JSON.
3. Le controller déclare le rôle autorisé avec `@PreAuthorize("hasRole('ADMIN')")` ou `hasAnyRole(...)`. Une route publique doit être ajoutée explicitement dans `SecurityConfig` ; tout le reste exige une connexion.
4. Une action sensible appelle `AuditService.record(...)`.
5. Écrire les tests : service (Mockito), puis MockMvc avec un utilisateur autorisé, un interdit (403) et sans connexion (401). Les écritures utilisent `CsrfTestSupport.withCsrf`.
6. Ajouter la route à `Docs/04-architecture.md`.

### Sécurité en bref

- JWT HS512 dans le cookie HttpOnly `CEFISI_TOKEN`, CSRF par double cookie (`XSRF-TOKEN` et en-tête `X-XSRF-TOKEN`), sessions sans état. Le détail est dans `Docs/04-architecture.md`.
- Pièges connus : `oauth2ResourceServer()` désactive le CSRF pour toute requête portant un jeton, d'où le filtre `BearerTokenAuthenticationFilter` ajouté à la main dans `SecurityConfig`. Ne pas le remplacer. Le `csrf()` de Spring Test pollue le contexte partagé : utiliser `CsrfTestSupport`.
- Le back refuse de démarrer sans `JWT_SECRET` d'au moins 64 caractères.
- Un compte inconnu, un mauvais mot de passe et un compte inactif renvoient la même réponse 401 ; le temps de réponse est égalisé par un hachage factice.
- Coordonnées du site : une seule source, les réglages `site.*` (`application.properties` pour les valeurs par défaut, table `setting` ensuite). L'expéditeur des e-mails (`MAIL_FROM`) vaut `no-reply@cefisi.com` par défaut.
- Variables : `JWT_SECRET`, `COOKIE_SECURE`, `PUBLIC_URL`, `MAIL_FROM`, `SMTP_*`, `BOOTSTRAP_ADMIN_*` (voir `Docker/.env.example`).

## 4. Tests

| Type | Outil | Usage |
| --- | --- | --- |
| Service (logique métier) | JUnit + Mockito (`@ExtendWith(MockitoExtension.class)`, `@Mock`, `@InjectMocks`) | Sans démarrer Spring : rapide. Les repositories sont simulés avec des mocks. |
| Controller et droits par rôle | `@SpringBootTest` + `@AutoConfigureMockMvc` + `@WithMockUser(roles = "...")` | Exemple : `SecurityTests`. |
| Repository | `@DataJpaTest` | Requêtes et mappings sur H2. |
| Couverture | JaCoCo | Rapport dans `Back/target/site/jacoco/index.html`. |

Conventions :
- Une classe de test par classe testée, dans le même package, suffixe `Tests`.
- Un test par comportement, nom en anglais qui se lit comme une phrase (`requestWithoutAuthenticationIsRejected`).
- Chaque règle d'accès du cahier des charges (F8 à F14) a au moins un test par rôle.

Tests d'API avec la vraie chaîne de sécurité : envoyer le CSRF avec `CsrfTestSupport.withCsrf(...)` (cookie et en-tête, comme le front) et non `csrf()` de Spring Test, qui remplace le dépôt de jetons du contexte partagé. Les tests ont leur propre `src/test/resources/application.properties` (secret JWT de test).

Commandes (depuis `Back/`) :

```bash
./mvnw test      # lance les tests
./mvnw verify    # tests + rapport JaCoCo
```

Aucun seuil de couverture n'est imposé pour l'instant : à fixer quand il y aura du code métier.

## 5. Docker

- Le `Dockerfile` du backend est dans `Back/` (build multi-étapes JDK 21 puis JRE 21, utilisateur non root, port 8080).
- Une copie identique est dans `Docker/back/Dockerfile`, utilisée par `Docker/docker-compose.yml`.
- Après toute modification de `Back/Dockerfile`, lancer `Docker/sync.sh` : la CI échoue si les deux fichiers diffèrent.

L'API ne démarre pas seule : elle a besoin de la base et de `JWT_SECRET` (64 caractères minimum). La façon de lancer l'ensemble est décrite dans le `README.md` (Docker Compose, ou base seule dans Docker et `./mvnw spring-boot:run`). Une réponse 401 sur <http://localhost:8080> est normale : Spring Security protège les routes.

## 6. CI

Le job `back` de `.github/workflows/ci.yml` s'exécute à chaque push et pull request : vérification de la copie du Dockerfile, puis `mvn -B verify` sur Java 21. Le rapport JaCoCo est publié en artefact.

## 7. Base de données

Le docker PostgreSQL est dans `Database/`. Les scripts de `Database/init/` s'exécutent dans l'ordre à la création du volume : `01-schema.sql` (12 tables, clés auto-générées, valeurs par défaut), `02-indexes.sql` (index des clés étrangères), `03-seed.sql` (les 4 rôles, 41 permissions et leurs octrois, quatre formations, trois rentrées et l'équipe issues du contenu de démonstration).

Le schéma de base (fourni par Edmilson, en français) a été repris en anglais, comme le reste du code : tables en `snake_case`, clés `id_<entité>`.

| Table | Contenu |
|---|---|
| `role` | les 4 rôles (`SUPER_ADMIN`, `ADMIN`, `TEACHER`, `STUDENT`) |
| `app_user` | comptes (`user` est un mot réservé de PostgreSQL) |
| `training`, `training_session` | formations (avec `slug`, utilisé dans les liens `/formations/:slug`) et sessions de recrutement (`OPEN`, `WAITLIST`, `FULL`) |
| `enrollment` | inscriptions d'un utilisateur à une session |
| `folder`, `document` | dossiers (hiérarchiques) et documents PDF de l'intranet |
| `page` | pages éditables du site |
| `contact_message` | messages du formulaire de contact |
| `team_member` | membres de l'équipe affichés sur le site |
| `setting` | paramètres clé/valeur |
| `login_log` | journal des connexions (blocage après échecs) |

Compléments par rapport au schéma d'origine : clés en `GENERATED BY DEFAULT AS IDENTITY`, valeurs par défaut (dates, `active`, `published`, `blocked`), index sur les clés étrangères.

```bash
cd Database
cp .env.example .env        # puis renseigner POSTGRES_USER et POSTGRES_PASSWORD
docker compose up -d
```

Le `.env` n'est jamais versionné et la base n'écoute que sur `127.0.0.1`. Des identifiants simples (par exemple `admin`) ne conviennent qu'en local : en production, il faut des identifiants forts fournis par l'environnement.

Le port de l'hôte se règle avec `POSTGRES_PORT` (5432 par défaut) si un PostgreSQL local l'occupe. Pour repartir d'une base vide : `docker compose down -v`.

Lancer le back sur cette base avec le profil `dev` (identifiants par variables d'environnement, jamais dans le dépôt) :

```bash
export SPRING_PROFILES_ACTIVE=dev DB_USER=... DB_PASSWORD=... DB_PORT=5432
cd Back && ./mvnw spring-boot:run
```

Sans profil, le back utilise H2 en mémoire : c'est le cas des tests et de la CI. Le schéma appartient à `Database/init/` : Hibernate ne fait que le vérifier (`ddl-auto=validate`).

### Package `training`

`Training` (colonnes de contenu, listes en JSON via `StringListConverter`, programme via `FormationBlockListConverter`), `TrainingService` (catalogue public, CRUD admin, slug, statut `OPEN`/`SOON` dérivé des rentrées, audit avant et après), `TrainingController` (public) et `AdminTrainingController` (`@PreAuthorize` ADMIN et SUPER_ADMIN). Les DTO d'écriture utilisent des `Boolean` pour que `featured` et `published` absents valent faux.

### Package `team`

`TeamMember` (table `team_member`, expertises en JSON), `TeamService` (liste publique, CRUD, réordonnancement atomique qui exige la liste complète, audit avant et après), `TeamController` (public) et `AdminTeamController` (ADMIN, SUPER_ADMIN). Le portrait est validé par expression régulière : clé ou `https://` uniquement.

### Package `contact`

`ContactService` (envoi public avec champ piège, limiteur par IP `ContactRateLimiter`, liste blanche d'objets, administration), `ContactController` (public) et `AdminContactController` (TEACHER, ADMIN, SUPER_ADMIN). `server.forward-headers-strategy=native` fait lire l'adresse réelle du client derrière le nginx du front.

### Package `user`

`UserService` (liste, création sans mot de passe, modification avec garde-fous de rôle, profil), `EnrollmentService` (inscription avec capacité et rôle), `AdminUserController` (ADMIN, SUPER_ADMIN, et `PATCH /api/me` pour tout compte connecté). `AuthService` enregistre `last_login_at` à chaque connexion réussie.

## 8. Décisions encore ouvertes

- Limitation de débit sur `forgot-password` : pas faite, à ajouter si l'envoi d'e-mails devient un risque.
- Jeton de rafraîchissement : pas fait, la session dure 30 minutes puis le front demande de se reconnecter.
- ~~Session ou JWT~~ : tranché, JWT (HS512, Spring Security) dans un cookie HttpOnly avec CSRF, voir [Architecture](./04-architecture.md).
- Seuil de couverture de tests.
- Migrations de base (Flyway) : à décider avec le responsable `Database/`.
