# Architecture technique

> Proposition de l'équipe (à valider par la cliente). Source : cahier des charges, sections 7 et 6.

## 1. Principe directeur

Le navigateur ne parle **jamais** à la base de données ni aux fichiers. Il parle à une **API Spring Boot** qui est le seul point d'accès, vérifie les droits à chaque requête et sert les PDF via des URLs protégées.

```mermaid
flowchart TB
  subgraph Browser["Navigateur"]
    UI["React SPA<br/>(ce dépôt)"]
  end
  subgraph Server["Serveur"]
    API["API Spring Boot 4 / Java 21<br/>Spring Security + JPA"]
    DB[("PostgreSQL<br/>(H2 en dev)")]
    FS[("Stockage disque<br/>PDF / images")]
  end
  EXT[["Plateforme de candidatures<br/>(hors périmètre)"]]

  UI -->|"HTTPS / JSON + cookie JWT"| API
  API --> DB
  API --> FS
  UI -.->|"lien configurable uniquement"| EXT
```

## 2. Couches du front (structure cible, à créer)

```
Front/src/
├── app/          # composition : routeur, layouts, providers
├── components/   # composants partagés (layout + ui)
├── features/     # découpages métier (formations, contact, auth, intranet, admin)
├── pages/        # pages routées, fines, qui assemblent les features
├── data/         # données de démonstration (remplacées par l'API)
├── lib/          # client API, utilitaires
├── config/       # variables d'environnement typées
├── types/        # modèle de données TypeScript (12 entités)
└── styles/       # Tailwind + thème daisyUI « cefisi »
```

Règles :

- Une page ne contient **pas** de logique métier lourde : elle assemble des composants de `features/`.
- Les appels API passent par `Front/src/lib/api.ts` : aucun `fetch` éparpillé dans les composants.
- Les données affichées aujourd'hui viennent de `Front/src/data/` ; elles seront remplacées par les endpoints sans changer les composants (contrats typés dans `Front/src/types/domain.ts`).
- Variables d'environnement lues uniquement via `Front/src/config/env.ts` (avec valeurs par défaut sûres).

## 3. Modèle de données côté front

Les 12 entités du cahier des charges sont typées dans `Front/src/types/domain.ts` : `Utilisateur`, `Role`, `Formation`, `Session`, `Inscription`, `Dossier`, `Document`, `Page`, `MessageContact`, `MembreEquipe`, `Parametre`, `JournalConnexion`.

```mermaid
erDiagram
  UTILISATEUR }o--|| ROLE : "a"
  UTILISATEUR }o--o{ INSCRIPTION : "inscrit à"
  SESSION ||--o{ INSCRIPTION : "contient"
  FORMATION ||--o{ SESSION : "propose"
  FORMATION ||--o{ DOSSIER : "possède"
  DOSSIER ||--o{ DOCUMENT : "contient"
  DOSSIER ||--o{ DOSSIER : "sous-dossiers"
  UTILISATEUR ||--o{ DOCUMENT : "auteur"
```

## 4. Règles de sécurité à respecter

| Règle                     | Responsable | Détail                                                                                         |
| ------------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| Rôle vérifié côté serveur | API         | Le front peut masquer un bouton, **jamais** servir de justification de sécurité.               |
| Documents protégés        | API         | `GET /api/documents/{id}/download` vérifie rôle + inscription ; pas de fichier dans `public/`. |
| Consentement RGPD         | Front + API | Case à cocher obligatoire, horodatage stocké avec le message.                                  |
| Anti-spam                 | Front + API | Champ honeypot masqué + validation serveur.                                                    |
| Anti force brute          | API         | Compteur par utilisateur/IP, blocage temporaire, déblocage admin.                              |
| Mots de passe             | API         | Hachage (bcrypt/Argon2), jamais stockés en clair, jamais loggés.                               |
| XSS/CSRF/injection        | Les deux    | Échappement React, requêtes préparées, jeton CSRF si session, en-têtes de sécurité.            |
| HTTPS                     | Déploiement | Redirection HTTP → HTTPS, HSTS.                                                                |

## 5. Contrat API proposé (à confirmer avec le lot 3)

### Conventions

- **Langue** : routes, champs JSON, tables et code en anglais ; la documentation et les textes de l'interface restent en français.
- **Forme des routes** : préfixe `/api`, noms de ressources au pluriel en minuscules avec tirets (`/api/contact-messages`), identifiants dans le chemin, filtres et pagination en query (`?q=&level=&page=&size=`). Le préfixe `/api/admin` regroupe le back-office.
- **Données** : l'API renvoie des DTO (records Java), jamais des entités JPA. Dates au format ISO 8601.
- **Erreurs** : un format JSON unique pour toutes les erreurs (code HTTP, message, détail par champ pour les 400), sans trace technique. 401 si non connecté, 403 si le rôle ne suffit pas, 404 si la ressource n'existe pas ou n'est pas visible, 409 en cas de doublon, 429 si trop de tentatives.
- **Accès** : chaque route déclare son rôle minimal (`@PreAuthorize`) ; le front n'est jamais la source de sécurité. Les routes non listées comme publiques exigent une connexion.
- **Comment on avance** : un endpoint et son écran sont développés ensemble (un ticket Back et un ticket Front liés). On met d'abord cette table à jour, puis le Back publie l'endpoint avec ses tests, puis le Front le branche. Le Front peut utiliser des données de test en attendant.

### Routes

| Méthode  | Route                                  | Rôle minimal                          | Usage                              |
| -------- | -------------------------------------- | ------------------------------------- | ---------------------------------- |
| `GET`    | `/api/auth/csrf`                       | public                                | N3 (pose le cookie XSRF-TOKEN)     |
| `POST`   | `/api/auth/login`                      | public                                | F8, F10                            |
| `POST`   | `/api/auth/logout`                     | authentifié                           | F8                                 |
| `POST`   | `/api/auth/forgot-password`            | public                                | F8                                 |
| `POST`   | `/api/auth/reset-password`             | public (jeton)                        | F8                                 |
| `GET`    | `/api/me`                              | authentifié                           | Profil                             |
| `PUT`    | `/api/me/password`                     | authentifié                           | Profil                             |
| `GET`    | `/api/trainings`                       | public                                | F2 (recherche `q`, filtre `level`) |
| `GET`    | `/api/trainings/{slug}`                | public                                | F3                                 |
| `GET`    | `/api/trainings/{slug}/brochure`       | public                                | F3 (plaquette PDF)                 |
| `GET`    | `/api/team-members`                    | public                                | F4                                 |
| `GET`    | `/api/pages`, `/api/pages/{slug}`      | public                                | F4, pages légales, plan du site    |
| `POST`   | `/api/contact-messages`                | public                                | F5                                 |
| `GET`    | `/api/settings/public`                 | public                                | F1, F6, F7 (liens, chiffres clés)  |
| `GET`    | `/api/sessions/next`                   | public                                | F1                                 |
| `GET`    | `/api/folders/mine`                    | étudiant / enseignant / admin         | F12 à F14                          |
| `GET`    | `/api/folders/{id}`                    | étudiant inscrit / enseignant / admin | F13                                |
| `POST`   | `/api/folders`                         | enseignant / admin                    | F12                                |
| `DELETE` | `/api/folders/{id}`                    | admin                                 | F12                                |
| `POST`   | `/api/documents`                       | enseignant / admin                    | F12                                |
| `PUT`    | `/api/documents/{id}`                  | enseignant (les siens) / admin        | F12                                |
| `DELETE` | `/api/documents/{id}`                  | enseignant (les siens) / admin        | F12                                |
| `GET`    | `/api/documents/{id}/download`         | étudiant inscrit / enseignant / admin | F13, F14                           |
| `GET`    | `/api/admin/dashboard`                 | admin                                 | F15                                |
| `GET`    | `/api/admin/users` (liste, création)   | admin                                 | F11                                |
| `PATCH`  | `/api/admin/users/{id}` (activer, désactiver) | admin                          | F11                                |
| `POST`   | `/api/admin/users/{id}/unlock`         | admin                                 | F10                                |
| `GET`    | `/api/admin/security/blocked-logins`   | super admin                           | F10                                |
| `GET`    | `/api/admin/enrollments` (CRUD)        | admin                                 | F11                                |
| `GET`    | `/api/admin/pages` (CRUD)              | admin                                 | F16                                |
| `GET`    | `/api/admin/trainings` (CRUD)          | admin                                 | F16                                |
| `GET`    | `/api/admin/sessions` (CRUD)           | admin                                 | F1, F16                            |
| `GET`    | `/api/admin/team-members` (CRUD)       | admin                                 | F16                                |
| `GET`    | `/api/admin/pages` (CRUD)              | admin                                 | F19, pages et contenus             |
| `GET`    | `/api/admin/media` (liste, dépôt, suppression) | admin                         | F17                                |
| `GET`    | `/api/admin/contact-messages`          | enseignant / admin                    | F18                                |
| `PATCH`  | `/api/admin/contact-messages/{id}`     | enseignant / admin                    | F18                                |
| `DELETE` | `/api/admin/contact-messages/{id}`     | enseignant / admin                    | F18, N4                            |
| `GET`    | `/api/admin/audit-logs` (liste, filtres, pages) | admin                        | F19                                |
| `GET`    | `/api/admin/audit-logs/{id}` (avant et après)   | admin                        | F19                                |
| `GET`    | `/api/admin/dashboard` (compteurs, prochaines rentrées, dernières modifications) | admin | F15 |
| `GET`    | `/api/admin/roles`                     | admin (lecture) / super admin         | F9                                 |
| `PUT`    | `/api/admin/roles/{id}/permissions`    | super admin                           | F9                                 |
| `GET`    | `/api/admin/settings`                  | super admin                           | F6, N2                             |
| `PUT`    | `/api/admin/settings/{key}`            | super admin                           | F6, N2                             |

### Authentification : JWT dans un cookie HttpOnly, avec CSRF (F8, F10)

- **Connexion** : `POST /api/auth/login` avec `{"identifier", "password"}` (identifiant ou e-mail). Le back renvoie le profil (`id`, `username`, `firstName`, `lastName`, `email`, `role`) et pose le cookie `CEFISI_TOKEN` : JWT signé HS512 par Spring Security, `HttpOnly`, `SameSite=Strict`, chemin `/api`, durée 30 minutes (`app.security.jwt-expiration-minutes`), `Secure` derrière HTTPS (`COOKIE_SECURE=true`). Le jeton n'est jamais dans le corps de la réponse : le JavaScript de la page ne peut pas le lire.
- **CSRF** (double cookie) : avant la première écriture, le front appelle `GET /api/auth/csrf` qui pose le cookie `XSRF-TOKEN` (lisible) ; chaque `POST`, `PUT`, `PATCH`, `DELETE` renvoie sa valeur dans l'en-tête `X-XSRF-TOKEN`. Sans cela : 403. Le Front le fait dans `src/lib/api.ts`.
- **Mots de passe** : hachés en Argon2id. Compte inconnu et mauvais mot de passe renvoient la même réponse 401 (pas d'énumération), compte inactif refusé de la même façon.
- **Blocage** (F10) : chaque tentative est écrite dans `login_log`. Après `login.max-failures` échecs dans `login.failure-window-minutes`, le compte est bloqué `login.lockout-minutes` : réponse 429 avec `Retry-After` et `retryAfterSeconds`. Les trois valeurs se surchargent dans la table `setting`. `POST /api/admin/users/{id}/unlock` (admin) lève le blocage.
- **Déconnexion** : `POST /api/auth/logout` efface le cookie. `GET /api/me` renvoie l'utilisateur courant (401 si pas de cookie valide ou expiré).
- **Limites connues** : pas de jeton de rafraîchissement (après 30 minutes, reconnexion) ; un compte désactivé garde son jeton jusqu'à expiration ; le rôle est lu dans le jeton.
- **Mise en place** : `JWT_SECRET` (au moins 64 caractères, aléatoire) est obligatoire, jamais dans le dépôt. `BOOTSTRAP_ADMIN_USERNAME`, `BOOTSTRAP_ADMIN_EMAIL` et `BOOTSTRAP_ADMIN_PASSWORD` créent un premier super admin si la table des comptes est vide.

### Mot de passe oublié (F8)

- `POST /api/auth/forgot-password` `{"email"}` répond toujours 204, que l'adresse existe ou non (pas d'énumération). Si le compte existe et est actif, un jeton aléatoire de 256 bits est créé : seul son SHA-256 est stocké (table `password_reset_token`), valable 1 heure, à usage unique. Une nouvelle demande annule les liens précédents.
- Le lien envoyé est `PUBLIC_URL/admin/reinitialiser-mot-de-passe?token=...`. Avec `SMTP_HOST` renseigné l'e-mail part en SMTP ; sans SMTP (développement) le lien est écrit dans le journal du back.
- `POST /api/auth/reset-password` `{"token", "password"}` : 400 si le jeton est inconnu, expiré ou déjà utilisé, ou si le mot de passe est trop faible (12 caractères minimum avec minuscule, majuscule et chiffre). Un reset réussi lève aussi un éventuel blocage de connexion.
- Pas de limitation de débit sur la demande : à ajouter si l'envoi d'e-mails devient un risque.

### Rôles et droits (F9)

`GET /api/admin/roles` renvoie la matrice : `permissions` (liste des droits, colonnes) et `roles` (`id`, `label`, `editable`, `permissions` = codes). `PUT /api/admin/roles/{id}/permissions` remplace les droits d'un rôle (corps `{"permissions": ["CODE", ...]}`) : 404 rôle inconnu, 400 code inconnu, 409 si le rôle n'est pas modifiable (`SUPER_ADMIN`, qui garde tous les droits). Lecture : admin et super admin ; modification : super admin. Chaque modification est écrite dans `audit_log` (acteur, action, cible, avant et après). Les quatre rôles ne sont pas supprimables (aucune route de suppression). Un droit est un code `FONCTIONNALITE:ACTION` (`DOCUMENTS:T`, `ROLES:M`…) avec V voir, T télécharger, C créer, M modifier, S supprimer : ce sont les lignes et les lettres du tableau de la section 3 du cahier des charges. La colonne « visiteur » n'est pas un rôle de compte et n'est pas modifiable. « Les siens » pour l'enseignant n'est pas un droit : c'est une règle des services. Codes et matrice par défaut (hypothèses à confirmer) : `Database/init/03-seed.sql`.

### Appliquer les rôles : guide pour les développeurs

Un rôle se vérifie **deux fois** : côté Back (la vraie sécurité) et côté Front (confort : ne pas montrer ce qui sera refusé). Le Front seul ne protège rien.

**Côté Back, pour chaque nouvelle route :**
1. Ajouter la route et son rôle minimal à la table « Routes » ci-dessus, avant de coder.
2. Poser `@PreAuthorize` sur la méthode du controller (exemples : `hasRole('SUPER_ADMIN')`, `hasAnyRole('ADMIN', 'SUPER_ADMIN')`). Une route publique doit être ouverte explicitement dans la configuration de sécurité ; sans cela elle exige une connexion (401).
3. Les règles qui dépendent des données (« les siens », « étudiant inscrit ») vont dans un service dédié (ex. `DocumentAccessService`), pas dans le controller. Une ressource non visible renvoie 404, pas 403.
4. Ne jamais déduire un droit d'un champ envoyé par le client : le rôle et l'identité viennent de l'authentification.
5. Écrire les tests (modèle : `RoleControllerTests`) : sans connexion (401), puis chaque rôle interdit (403) et chaque rôle autorisé (200), avec `@WithMockUser(roles = "...")`. Les écritures ajoutent `.with(csrf())` tant que le CSRF est actif.
6. Une modification sensible (droits, comptes, paramètres) appelle `AuditService.record(...)`.

Les rôles Spring sont `SUPER_ADMIN`, `ADMIN`, `TEACHER`, `STUDENT` (`hasRole` ajoute le préfixe `ROLE_` tout seul). Les droits fins (table `permission`, matrice de `Database/init/03-seed.sql`) sont modifiables par le super admin ; tant que le contrôle se fait par rôle, ils servent d'affichage. Les brancher sur `@PreAuthorize` (ex. `hasAuthority('DOCUMENTS:S')`) demandera d'ajouter les droits du rôle dans le jeton ou de les charger à chaque requête.

**Côté Front, pour chaque nouvelle page :**
1. La déclarer dans `src/app/App.tsx` sous un `RequireRole` avec la liste des rôles autorisés. Le groupe `/admin` est ouvert à `super_admin` et `admin`, `/intranet` aux quatre rôles ; une page plus restreinte ajoute son propre `RequireRole` (exemple : `parametres` réservé à `super_admin`).
2. Ne montrer dans le menu (`buildNavItems` de `AdminLayout`) que ce que le rôle peut ouvrir.
3. Masquer ou désactiver les actions interdites dans la page (boutons de modification, suppression), sans les retirer du Back.
4. Un 401 renvoie vers `/admin/login`, un 403 vers l'espace du rôle (`landingForRole`). À brancher sur les réponses de l'API quand le Front sera connecté.
5. Les rôles du Front sont en minuscules et français (`super_admin`, `admin`, `enseignant`, `etudiant`) ; ceux du Back en anglais (`SUPER_ADMIN`, `ADMIN`, `TEACHER`, `STUDENT`). Garder une seule table de correspondance lors du branchement.

**Accès actuels des pages du Front (à jour)**

| Page | Rôles |
|---|---|
| Site public, connexion | tous |
| `/intranet`, `/intranet/documents` | super admin, admin, enseignant, étudiant |
| `/admin` (vue d'ensemble, contenus, documents, messages, utilisateurs, équipe, médias) | super admin, admin |
| `/intranet/messages` (même page que `/admin/messages`) | enseignant |
| `/admin/historique` | super admin, admin (lecture, `GET /api/admin/audit-logs`) |
| `/admin/parametres` | super admin |
| `/admin/roles` (matrice des droits) | admin en lecture seule, super admin en modification |

La session du Front vient du back (`GET /api/me` au démarrage, cookie HttpOnly) : les gardes `RequireRole` sont du confort, le Back reste la source de sécurité. Les autres pages (contenus, documents, messages, utilisateurs) lisent encore le faux store local en attendant leurs tickets.

### Droits de l'enseignant (hypothèse du cahier des charges, à confirmer par la cliente)

- Documents : voir, télécharger, créer, modifier et supprimer **les siens** uniquement.
- Dossiers : voir, créer et modifier **les siens** ; la suppression d'un dossier est réservée à l'admin.
- Messages de contact : voir et supprimer (cahier des charges, section 3, à confirmer par la cliente). Pas d'accès aux utilisateurs, aux inscriptions, aux rôles ni aux paramètres. Profil personnel : voir et modifier.
- L'admin a les mêmes droits sur tout le contenu et voit les rôles en lecture seule ; le super admin gère en plus les rôles, les paramètres et la sécurité (dont les IP bloquées).

### Données de la page d'accueil (F1, F6, F7)

Deux routes publiques, sans connexion, identiques pour tous les rôles :

- `GET /api/sessions/next?limit=6` : prochaines rentrées, aujourd'hui compris, de la plus proche à la plus lointaine, jamais de session passée. `limit` entre 1 et 20 (6 par défaut), sinon 400. Liste vide `[]` quand aucune rentrée n'est programmée. Réponse : `[{"id", "startDate", "endDate", "location", "status", "training": {"id", "slug", "title", "level"}}]` avec `status` valant `OPEN`, `WAITLIST` ou `FULL` (colonne `recruitment_status`). Aucune donnée personnelle (pas d'inscrit).
- `GET /api/settings/public` : `{"site": {name, tagline, email, phone, whatsapp, address, latitude, longitude, linkedinUrl, bannerActive, bannerText, maintenance}, "applicationUrl", "infoMeetingUrl", "keyFigures": [{"value", "label", "detail"}], "partners": [{"name", "logo"}]}`. Liste blanche : les réglages `login.*` et `upload.*` ne sont jamais exposés. Un JSON mal formé en base donne une liste vide, jamais une erreur 500.

### Utilisateurs, inscriptions et profil (F9, F10, F17)

- `GET /api/admin/users?role=&q=&page=&size=` (taille bornée à 100), `POST /api/admin/users`, `PUT /api/admin/users/{id}` : ADMIN et SUPER_ADMIN. La création n'a pas de mot de passe : le compte reçoit un mot de passe inutilisable et un lien de définition par e-mail (même mécanisme que le mot de passe oublié). Règles : seul un super admin crée, modifie ou promeut un administrateur ou un super admin (403) ; personne ne change son propre rôle ni ne se désactive (409) ; le dernier super admin actif ne peut être ni rétrogradé ni désactivé (409) ; identifiant et e-mail uniques (409). Historisé (`USER_CREATED`, `USER_UPDATED`, avant et après, jamais le hash).
- `GET /api/admin/users/{id}/enrollments`, `POST /api/admin/enrollments` (`userId`, `sessionId`), `DELETE /api/admin/enrollments/{userId}/{sessionId}` : seul un étudiant peut être inscrit, refus si doublon actif ou rentrée complète (409). Statuts `ACTIVE` et `WITHDRAWN` : retirer une inscription la passe en `WITHDRAWN` (la ligne est conservée, la ré-inscription la réactive) et seules les inscriptions actives donnent accès aux documents. `GET /api/admin/users` accepte `blocked=true` (comptes verrouillés) et renvoie un champ `blocked`.
- `PATCH /api/me` : prénom, nom, téléphone, poste du compte connecté ; l'identifiant vient de la session, rôle et e-mail ne sont pas modifiables ici.

- `GET /api/me/profile` : identité, inscriptions (étudiant) ou formations animées (enseignant, via les dossiers qu'il a créés). `POST /api/me/password` : ancien mot de passe obligatoire, politique de mot de passe (12 caractères, minuscule, majuscule, chiffre), nouveau différent de l'ancien ; 5 erreurs en 15 minutes bloquent le changement (429). Historisé (`PASSWORD_CHANGED`, `PASSWORD_CHANGE_REFUSED`), jamais de mot de passe dans le journal.

### Documents, dossiers et médias (F12 à F14, F17)

- `GET /api/folders` : dossiers que l'appelant peut ouvrir (étudiant : formations où il a une inscription active ; enseignant : formations où il a créé un dossier ; admin : tous). `GET /api/folders/{id}` : chemin, sous-dossiers, documents visibles et `canManage` ; 403 si non autorisé, 404 si inexistant. `POST /api/folders` (enseignant, admin) avec `parentId` optionnel : un sous-dossier reste dans la formation de son parent et un enseignant ne crée que dans ses propres dossiers.
- `GET /api/documents` (documents visibles de l'appelant), `POST /api/documents` (multipart : partie JSON `data` et partie `file`), `PUT` et `DELETE /api/documents/{id}`, `GET /api/documents/{id}/download` (flux protégé, `Content-Disposition: attachment`, `nosniff`, compteur incrémenté côté serveur, historisé). Un enseignant dépose et modifie uniquement dans ses dossiers et sur ses documents ; document non visible : 404.
- Contrôles d'envoi : extensions pdf, docx, xlsx, pptx, signature du contenu vérifiée, taille limitée par `upload.max-file-size-mb` (plafond 25 Mo), nom d'origine nettoyé, nom stocké aléatoire hors dossier public.
- Médias, ADMIN et SUPER_ADMIN seulement : `GET/POST /api/admin/media`, `PUT` et `DELETE /api/admin/media/{id}`, `GET /api/admin/media/{id}/file`. Images png, jpg, webp et PDF (plaquettes) de 5 Mo maximum, SVG refusé. Un média est privé par défaut ; l'admin peut le rendre public (`publicAccess`), il est alors servi sans connexion par `GET /api/media/{id}` (404 sinon). Seul un média public se lie à un portrait d'équipe (`photo` = `media:{id}`) ou à une plaquette de formation (`brochure` = `media:{id}`, PDF) ; un média lié ne peut ni être supprimé ni repasser en privé (409).

### Contact et messages (F5, F18)

- `POST /api/contact-messages` : publique. Corps `name`, `email`, `phone` (facultatif), `subject` (liste blanche des 5 objets du formulaire), `message` (20 à 4000 caractères), `consent` (doit valoir vrai, sinon 400) et `website` (champ piège : rempli, rien n'est enregistré mais la réponse reste 201). Statut, date et identifiant ne sont jamais pilotables. Limite de 5 messages par heure et par adresse IP (429 avec `Retry-After`, mémoire du serveur, perdue au redémarrage). Historisé sans le contenu ni l'identité de l'expéditeur.
- `GET /api/admin/contact-messages?status=&q=&page=&size=` (taille bornée à 100, réponse avec `unread`), `GET .../unread-count`, `PATCH .../{id}` (`NEW`, `READ`, `HANDLED`), `DELETE .../{id}` : rôles TEACHER, ADMIN, SUPER_ADMIN. Aucune réponse n'est stockée : le bouton Répondre ouvre le client e-mail. Décision à confirmer par la cliente : durée de conservation des messages (non implémentée).

### Équipe (F4, F16)

- `GET /api/team-members` : publique, membres publiés dans l'ordre d'affichage (`sortOrder`).
- `GET/POST /api/admin/team-members`, `PUT/DELETE /api/admin/team-members/{id}`, `PUT /api/admin/team-members/order` (corps `{"ids": [...]}`, liste complète sans doublon sinon 400) : ADMIN et SUPER_ADMIN. Le portrait est une clé d'image livrée avec le site ou une URL `https://` ; `javascript:`, `data:` et `http:` sont refusés (400). Historisé (`TEAM_*`).
- `GET /api/pages` (liens des pages publiées) et `GET /api/pages/{slug}` : publics, une page non publiée répond 404. `GET/POST /api/admin/pages`, `PUT/DELETE /api/admin/pages/{id}` : ADMIN et SUPER_ADMIN. Le contenu est du texte brut (`## titre`, `- puce`, paragraphes) : les balises HTML sont retirées à l'écriture et le front le rend avec des composants React, jamais en HTML. L'adresse (`slug`, minuscules, chiffres, tirets) est unique (409) et ne change plus. Les pages `legal-notice` et `privacy-policy` (mentions légales, confidentialité) sont fournies par le seed : modifiables et dépubliables, jamais supprimables (409). Historisé (`PAGE_CREATED`, `PAGE_UPDATED`, `PAGE_PUBLISHED`, `PAGE_UNPUBLISHED`, `PAGE_DELETED`).
- RGPD et cookies : le site ne dépose que deux cookies techniques (`CEFISI_TOKEN` de connexion, cookie CSRF), exemptés de consentement, donc pas de bandeau. La carte OpenStreetMap de la page Contact ne se charge qu'après un clic (service tiers, adresse IP transmise). `DataRetentionJob` supprime chaque nuit à 3 h 30 les messages de contact et les journaux de connexion de plus de 12 mois (`retention.contact-months`, `retention.login-log-months`). La politique de confidentialité et les mentions légales (pages `privacy-policy` et `legal-notice`) décrivent ces points ; l'hébergeur et l'immatriculation de l'éditeur restent à renseigner par la cliente avant la mise en production.

### Rentrées, back-office (F16)

`GET/POST /api/admin/sessions`, `PUT/DELETE /api/admin/sessions/{id}` : ADMIN et SUPER_ADMIN. Champs : `trainingSlug`, `startDate`, `endDate`, `location`, `status` (`OPEN`, `WAITLIST`, `FULL`), `mode` (`ONSITE`, `HYBRID`, `REMOTE`), `capacity` (0 à 500), `note`, `published`. Règles : fin après le début (400), formation inconnue (400), capacité inférieure aux inscrits (409), suppression refusée s'il existe des inscriptions (409). Le nombre d'inscrits (`enrolled`) est calculé, jamais saisi. Historisé (`SESSION_*`).

### Catalogue des formations (F2, F3, F16)

- `GET /api/trainings?q=&level=` et `GET /api/trainings/{slug}` : publiques, uniquement les formations publiées (une formation non publiée ou inconnue donne 404). Chaque formation porte ses champs d'affichage (listes `objectives`, `targetAudience`, `prerequisites`, `outcomes`, `evaluation`, `blocks`), son `status` (`OPEN` s'il existe une rentrée publiée à venir, sinon `SOON`) et ses rentrées à venir avec `placesLeft` calculé (capacité moins inscrits non annulés), sans aucun inscrit.
- `GET/POST /api/admin/trainings`, `PUT/DELETE /api/admin/trainings/{slug}`, `PATCH /api/admin/trainings/{slug}/published` : rôles ADMIN et SUPER_ADMIN. Le `slug` est généré depuis le titre s'il est vide, unique (409) et immuable. La suppression est refusée (409) tant qu'une rentrée existe. Chaque écriture est historisée (`TRAINING_*`, avant et après).

Les liens, les chiffres clés et les partenaires sont des réglages (`site.application-url`, `site.info-meeting-url`, `site.key-figures`, `site.partners`) que le super admin modifie dans Paramètres et sécurité. Le `logo` d'un partenaire est une clé d'image du front (`franceTravail`, `regionIleDeFrance`, `afmTelethon`, `yogosha`) ou une URL https. Les rentrées viennent des tables `training` (avec `slug`) et `training_session`, remplies par le seed d'exemple puis par le back-office Formations. Le financement, les modules et les labels Qualiopi et Datadock restent des contenus statiques du front.

### Historique des modifications (F19)

`GET /api/admin/audit-logs` (admin et super admin) renvoie une page `{content, page, size, totalElements, totalPages}`, de la plus récente à la plus ancienne. Filtres optionnels : `actor` (contient, sans casse), `action`, `targetType`, `from` et `to` (dates `AAAA-MM-JJ`, bornes incluses), `page` (0 par défaut), `size` (20 par défaut, 100 maximum ; sinon 400). `GET /api/admin/audit-logs/{id}` renvoie une entrée avec `before` et `after` (404 si inconnue) pour la comparaison avant et après. Le journal est en lecture seule : aucune route de modification ni de purge.

Pour alimenter l'historique, un service appelle `AuditService.record(action, targetType, targetId, detail, before, after)` ; `before` et `after` sont du texte (une valeur, ou une valeur par ligne pour une liste). Déjà branchés : droits des rôles, réglages, déblocage d'un compte, réinitialisation d'un mot de passe. Les futurs services du back-office (contenus, documents, comptes) doivent faire de même.

### Réglages modifiables sans redéploiement

Ces valeurs ont un défaut dans `application.properties` et sont surchargées par la table `setting`, modifiable par le super admin (`PUT /api/admin/settings/{key}`, validation par clé) :

| Clé                            | Défaut | Rôle                                                           |
| ------------------------------ | ------ | -------------------------------------------------------------- |
| `login.max-failures`           | 5      | Échecs de connexion avant blocage                              |
| `login.failure-window-minutes` | 15     | Fenêtre dans laquelle les échecs sont comptés                  |
| `login.lockout-minutes`        | 15     | Durée du blocage (un admin peut débloquer avant)               |
| `upload.max-file-size-mb`      | 20     | Taille maximale d'un PDF déposé (valeur provisoire, à valider) |
| `site.application-url`         | URL    | Lien Candidater (https obligatoire)                            |
| `site.info-meeting-url`        | URL    | Lien de la réunion d'information (https obligatoire)           |
| `site.key-figures`             | JSON   | Chiffres clés de l'accueil : 1 à 6 objets `{value, label, detail}` |
| `site.partners`                | JSON   | Partenaires de l'accueil : 1 à 12 objets `{name, logo}` (clé d'image ou URL https) |
| `site.name`, `site.tagline`, `site.email`, `site.phone`, `site.whatsapp`, `site.address`, `site.banner-text` | texte | Identité et coordonnées du site (longueur bornée) |
| `site.latitude`, `site.longitude` | décimal | Coordonnées de la carte (entre -90 et 90, entre -180 et 180) |
| `site.linkedin-url`            | URL    | Page LinkedIn (https) |
| `site.banner-active`, `site.maintenance` | booléen | Bandeau d'annonce et mode maintenance (`true` ou `false`) |

La limite Spring (`spring.servlet.multipart.max-file-size`, 25 Mo, repris par `app.upload.ceiling-mb`) est un plafond technique fixe, supérieur à `upload.max-file-size-mb` ; la valeur modifiable est contrôlée par l'API et ne peut pas dépasser ce plafond.

`GET /api/admin/settings` renvoie chaque réglage avec sa valeur courante, son défaut, son groupe (`links`, `figures`, `security`, `uploads`) et ses bornes. `PUT /api/admin/settings/{key}` `{"value"}` : 404 clé inconnue, 400 valeur invalide, 403 pour un ADMIN ; chaque changement est écrit dans le journal d'audit et s'applique à la tentative de connexion suivante. `GET /api/admin/security/blocked-logins` (super admin) liste les comptes bloqués avec l'adresse IP de l'échec bloquant ; le déblocage utilise `POST /api/admin/users/{id}/unlock`. Le blocage est par compte, l'IP est une information pour l'administrateur.

## 6. Configuration (variables d'environnement)

| Variable               | Défaut                         | Rôle                                                            |
| ---------------------- | ------------------------------ | --------------------------------------------------------------- |
| `VITE_API_BASE_URL`    | `/api`                         | Base de l'API (proxy Vite en dev).                              |
| `VITE_CANDIDATURE_URL` | URL de la plateforme existante | Repli si le paramètre back-office n'est pas encore chargé (F6). |
| `VITE_SITE_NAME`       | `CEFISI`                       | Nom affiché dans l'interface.                                   |

> `VITE_*` est exposé au navigateur : **aucun secret** ne doit y être placé. Les secrets restent côté API.

## 7. Déploiement

- **Dev** : `npm run dev` (Vite, proxy `/api` vers Spring Boot) + H2.
- **Demo** : `docker compose up` (API + base + fichiers + front statique servi par un reverse proxy).
- **CI** : GitHub Actions → `cd Front && npm ci`, typecheck, lint, build à chaque push.
- `main` = branche principale et stable ; `dev` = branche d'intégration de groupe. Pas de PR pour l'instant : on pousse sur sa branche, on teste, puis on valide.

## 8. Décisions

Voir [`adr/0001-frontend-stack.md`](./adr/0001-frontend-stack.md) pour le choix React/TypeScript/Vite/Tailwind/DaisyUI.
