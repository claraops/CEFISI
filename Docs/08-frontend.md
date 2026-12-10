# Front : guide de développement

Application React 19, Vite, Tailwind 4 et daisyUI 5 (thème `cefisi`). Code en anglais, textes de l'interface en français. Alias d'import `@/` vers `src/`.

## 1. Organisation

```
Front/src
├── app/          routes (App.tsx) et gardes
├── components/   ui (génériques), layout, admin, auth, home, formations, contact, site
├── pages/        pages publiques ; pages/admin pour le back-office et l'intranet
├── lib/
│   ├── api.ts            client unique de l'API
│   ├── auth/             session, rôles, mot de passe, erreurs
│   ├── settings.ts       réglages (types et validation côté client)
│   └── db/               faux store local (encore utilisé par les pages non branchées)
├── config/       env.ts (variables VITE_*, publiques) et assets
└── data/         contenus statiques du site public
```

## 2. Parler au back : `lib/api.ts`

Tous les appels passent par `api.get`, `api.post`, `api.put` : jamais de `fetch` direct dans une page.

- **Cookie HttpOnly** : le jeton JWT n'est jamais visible du JavaScript. Les requêtes partent avec `credentials: 'same-origin'` (le proxy Vite et nginx envoient `/api` vers le back sur la même origine).
- **CSRF** : avant la première écriture, le client appelle `GET /api/auth/csrf`, lit le cookie `XSRF-TOKEN` et le renvoie dans `X-XSRF-TOKEN` sur chaque `POST`, `PUT`, `PATCH`, `DELETE`.
- **Erreurs** : toute réponse non réussie lève une `ApiError` (`status`, `message`, `retryAfterSeconds`, `fields`). Serveur injoignable : `status` 0.
- **Événements globaux** : un 401 émet `SESSION_EXPIRED_EVENT` (redirection vers « Session expirée »), un 403 sur une lecture émet `FORBIDDEN_EVENT` (page 403), un 5xx émet `SERVER_ERROR_EVENT` (page 500). `RouteErrorListener` fait les redirections. Une vérification silencieuse passe `{ quiet401: true }`.

## 3. Session et rôles

- `AuthProvider` (`lib/auth/AuthProvider.tsx`) charge la session au démarrage avec `GET /api/me`. `useAuth()` donne `user`, `ready`, `sessionExpired`, `login`, `logout`, `hasRole`.
- Les rôles du back (`SUPER_ADMIN`, `ADMIN`, `TEACHER`, `STUDENT`) sont traduits en rôles du front (`super_admin`, `admin`, `enseignant`, `etudiant`) par `lib/auth/roles.ts`.
- `RequireRole` (`lib/auth/RequireRole.tsx`) protège une route : skeleton pendant la vérification, redirection vers la connexion si pas connecté, vers `/session-expiree` si le jeton a expiré, vers `/403` si le rôle ne convient pas.
- Ces gardes sont du confort : la sécurité est faite par le back à chaque requête.

### Protéger une nouvelle page

```tsx
<Route
  path="ma-page"
  element={
    <RequireRole roles={['super_admin', 'admin']}>
      <MaPage />
    </RequireRole>
  }
/>
```

Puis ajouter l'entrée de menu dans `components/admin/AdminLayout.tsx` pour les mêmes rôles, et vérifier que la route du back porte le même rôle.

## 4. Écrans de compte

| Route | Page | Rôle |
| --- | --- | --- |
| `/admin/login` | `LoginPage` | Mot de passe masquable, erreur, blocage avec décompte (`retryAfterSeconds`), retour vers la page demandée |
| `/admin/mot-de-passe-oublie` | `ForgotPasswordPage` | Demande par e-mail ; même écran de confirmation que le compte existe ou non |
| `/admin/reinitialiser-mot-de-passe?token=...` | `ResetPasswordPage` | Jauge de force (`lib/auth/password.ts`, même règle que le back), états lien expiré et succès |
| `/403`, `/500`, `/session-expiree` | `ErrorPages` | Pages d'erreur ; la 404 est `NotFoundPage` |

## 5. Paramètres et sécurité

`/admin/securite` (super admin) : `SecuritySettingsPage` lit `GET /api/admin/settings` et enregistre chaque réglage modifié par `PUT /api/admin/settings/{key}`. La validation côté client (`lib/settings.ts`) reprend celle du back pour afficher l'erreur avant l'envoi ; le back reste la référence. La liste des comptes bloqués vient de `GET /api/admin/security/blocked-logins`, le déblocage de `POST /api/admin/users/{id}/unlock`.

`/admin/parametres` (« Configuration du site », super admin) lit `GET /api/admin/settings` et enregistre chaque réglage modifié par `PUT /api/admin/settings/{key}` (clés `site.*`, historisé `SETTING_UPDATED`) : identité, coordonnées, carte, bandeau, maintenance. C'est la **source unique** des coordonnées (e-mail, téléphone, WhatsApp, adresse, latitude, longitude, LinkedIn, lien de candidature) : l'en-tête, le pied de page, la page Contact, la FAQ, la réunion d'information et l'accueil de l'intranet les lisent par `useSiteSettings` (`lib/siteSettings.ts`, appui sur `GET /api/settings/public`). Pendant le chargement ou si l'API échoue, `useSiteSettings` affiche les valeurs par défaut de `contactDetails` (`data/home.ts`), identiques aux réglages par défaut du back (`contact@cefisi.com`, 01 48 98 94 82, 06 51 14 85 32, 1 voie Félix Éboué, 94000 Créteil). Les mentions légales et la politique de confidentialité sont des pages éditoriales : si les coordonnées changent, les y reporter aussi.

La même page édite aussi les chiffres clés et les partenaires de l'accueil (`site.key-figures`, `site.partners`). Un partenaire est un nom et un logo : clé d'image du front (`franceTravail`, `regionIleDeFrance`, `afmTelethon`, `yogosha`, voir `config/assets.ts`) ou URL https.

### Page d'accueil

`HomePage` lit deux routes publiques : `GET /api/sessions/next` (`SessionsTable` et la carte du `Hero`, via `lib/useAsync.ts`) et `GET /api/settings/public` (`lib/publicSettings.ts`, une seule requête partagée par `StatsSection`, `PartnersSection`, `Hero`, `InfoMeetingSection` et la FAQ). Chaque section a un skeleton, une erreur avec « Réessayer » et un état vide. Les types et les helpers (`sessionStatusLabel`, `partnerLogos`) sont dans `lib/home.ts`. Restent statiques : financement, modules, labels Qualiopi et Datadock, présentation. Les rentrées ne sont éditables que par la base tant que le back-office Formations et sessions (F16) n'existe pas.

## 6. Historique des modifications

`/admin/historique` (admin et super admin) : `JournalAdminPage` lit `GET /api/admin/audit-logs` avec filtres (acteur, type d'élément, dates), pagination de 20 et détail en fenêtre avec comparaison avant, après et différences (`lib/audit.ts`). Les libellés des actions et des types sont dans `lib/audit.ts` : ajouter une ligne quand un nouveau service du back appelle `AuditService.record`. Le journal est en lecture seule (pas d'export ni de purge).

## 7. Règles d'interface

- Mobile d'abord (375, 768, 1280 px), `flex-col` puis `sm:flex-row`.
- Unités en `rem` ou classes Tailwind ; les valeurs arbitraires en pixels seulement pour les zones tactiles de 44 px ou les micro-tailles.
- Chargement : skeleton qui reprend la mise en page cible. Erreur : message explicite avec action « Réessayer ». État vide : texte qui dit pourquoi. Action : retour visuel immédiat.
- Classes daisyUI (`alert`, `btn`, `table`, `progress`, `skeleton`) avant tout CSS sur mesure.

## 8. Tests et commandes (depuis `Front/`)

```bash
npm run dev        # Vite sur :5173, proxy /api vers http://localhost:8080
npm run check      # typecheck + lint + tests + build
npx vitest run src/lib/api.test.ts
```

Les tests Vitest tournent en environnement node (`src/**/*.test.ts`) : on teste la logique pure (client API, correspondance des rôles, règle de mot de passe, validation des réglages), pas les composants. La CI exécute typecheck, lint et build.

## 9. Outils communs pour brancher une page

`lib/useAsync.ts` (chargement avec `retry`), `components/ui/AsyncBoundary.tsx` (squelette, erreur avec Réessayer, état vide au même endroit), `lib/useMutation.ts` (écriture qui attend la réponse du serveur, affiche l'erreur lisible, aucune mise à jour optimiste), `lib/mappers.ts` (vocabulaire de l'API vers les libellés, places restantes, identifiants en chaîne).

### Formations (catalogue, fiche, back-office)

`lib/trainings.ts` charge `GET /api/trainings` (une requête partagée par le menu, l'accueil, la recherche et le catalogue) et `GET /api/trainings/{slug}`, puis `toFormation` adapte la réponse au type d'affichage `Formation` (statut `open` ou `soon`, prochaine rentrée, places restantes). Le catalogue, l'accueil et la fiche affichent un squelette, une erreur avec Réessayer ou un état vide. `components/admin/TrainingsAdmin.tsx` (onglet Formations de `/admin/contenus`) crée, modifie, publie, met à la une et supprime via `/api/admin/trainings` : l'écran attend la réponse du serveur avant de se rafraîchir.

### Rentrées (back-office)

`lib/pages.ts` et `pages/PublicPage.tsx` affichent une page publiée (`GET /api/pages/{slug}`) : `/mentions-legales` et `/politique-de-confidentialite` lisent `legal-notice` et `privacy-policy`, les autres pages vivent sous `/pages/{slug}` et une page absente ou non publiée affiche la page 404. `components/ui/PageContent.tsx` rend le texte (titres, puces, paragraphes) sans jamais injecter de HTML. `components/admin/PagesAdmin.tsx` (onglet Pages de `/admin/contenus`) liste, crée, modifie, publie et supprime via `/api/admin/pages`, avec aperçu et confirmation de suppression ; le plan du site lit `GET /api/pages`.

`components/admin/SessionsAdmin.tsx` (onglet Rentrées de `/admin/contenus`) liste, crée, modifie et supprime via `/api/admin/sessions`. Les erreurs du serveur (capacité inférieure aux inscrits, dates incohérentes, rentrée avec inscrits) s'affichent dans la fenêtre. `ContentAdminPage` ne contient plus que les deux onglets.

### Équipe

`lib/team.ts` charge `GET /api/team-members` (requête partagée par l'accueil, la recherche et la page Équipe) et résout le portrait (clé `teamPhotos`, URL https, sinon logo). `pages/admin/TeamAdminPage.tsx` gère les membres avec des composants daisyUI (`card`, `badge`, `toggle`, `modal`) : publication, flèches d'ordre (enregistrées par `PUT .../order`), ajout, modification et retrait avec confirmation.

### Contact et messages

`ContactForm` envoie `POST /api/contact-messages` (envoi en cours, erreur explicite, message dédié au 429). `pages/admin/MessagesAdminPage.tsx` (admin et intranet enseignant) liste avec onglets de statut, recherche et pagination, ouvre le message (marqué lu), archive, remet non lu, supprime avec confirmation, et répond par e-mail. Le badge de non lus de `AdminLayout` vient de `lib/messages.ts` (`useUnreadCount`) et se met à jour à chaque changement. `pages/admin/DashboardPage.tsx` lit `GET /api/admin/dashboard` (`lib/dashboard.ts`) : compteurs (messages non lus, utilisateurs actifs et bloqués, documents), prochaines rentrées et dernières modifications, avec squelette, erreur Réessayer et états vides.

### Utilisateurs et profil

`pages/admin/UsersAdminPage.tsx` : tableau daisyUI avec filtre par rôle, recherche, pagination, activation par interrupteur, création et modification en fenêtre, inscriptions d'un étudiant à une rentrée (la liste des rôles proposés exclut Super administrateur pour un admin). `pages/admin/ProfilePage.tsx` (`/admin/profil`, `/intranet/profil`, lien dans la barre latérale) modifie le profil via `PATCH /api/me` et met à jour l'identité affichée (`applyApiUser`).

`ProfilePage` affiche la carte d'identité, les inscriptions (étudiant) ou les formations animées (enseignant), le formulaire d'informations et le changement de mot de passe avec confirmation et règles visibles.

### Documents, dossiers et médias

`DossiersPage` (`/intranet/dossiers`) liste les dossiers par formation, avec état vide expliqué pour un étudiant sans inscription. `DossierPage` (`/intranet/dossiers/:id`) affiche fil d'Ariane, sous-dossiers et tableau des documents (type, auteur, date) avec téléchargement et indicateur. `DocumentsAdminPage` gère l'envoi (contrôle du format et de la taille côté navigateur, le serveur refait les contrôles), `MediaAdminPage` la bibliothèque. Composants partagés convertis en daisyUI : `Button`, `Card`, `Badge`, `Tabs`, `Breadcrumbs`, `Panel`, `StatCard`, `EmptyState`.

## 10. Reste à brancher sur l'API

Contenus, documents et médias lisent encore le faux store (`lib/db`). Pour brancher une page : remplacer l'appel au store par `api.get` dans un `useEffect`, gérer chargement (skeleton), erreur et état vide comme dans `RolesAdminPage` ou `SecuritySettingsPage`, puis supprimer la partie correspondante du store et de `seed.ts`.
