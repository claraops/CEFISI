# 9. Déploiement sur un serveur

Le serveur met lui-même le projet à jour depuis une branche du dépôt public, avec une seule commande. Aucun secret, aucune clé SSH et aucune adresse de serveur n'est stockée dans le dépôt ni dans GitHub.

## Principe

- `Deploy/cefisi-deploy` est lancé sur le serveur. Il clone le dépôt public en lecture seule (HTTPS, sans jeton), récupère la branche demandée, construit les images Docker sur place et relance la pile.
- Rien n'entre dans le serveur depuis GitHub : pas de webhook, pas de clé de déploiement, pas de port ouvert en plus.
- `Docker/docker-compose.prod.yml` complète `docker-compose.yml` : seul le front est publié, sur la boucle locale (`127.0.0.1`), derrière le reverse proxy qui gère HTTPS. La base et le back restent sur le réseau interne de Docker, avec une limite de mémoire chacun.
- Les images sont étiquetées avec le commit (`cefisi-back:<sha>`, `cefisi-front:<sha>`) : un retour arrière est immédiat.

## Commandes

| Commande | Effet |
|---|---|
| `cefisi-deploy` | Déploie `main` |
| `cefisi-deploy <branche>` | Déploie la branche donnée (`dev`, `feat/...`) |
| `cefisi-deploy <branche> --force` | Reconstruit même si la version est déjà déployée ou si la CI n'est pas verte |
| `cefisi-deploy set-admin` | Demande en saisie masquée l'identifiant, l'e-mail et le mot de passe du premier super admin |
| `cefisi-deploy rollback` | Revient à la version précédente |
| `cefisi-deploy status` | Version déployée, conteneurs, santé |

Pour `set-admin`, ouvrir un terminal (`ssh -t serveur ...`) : le mot de passe n'apparaît ni à l'écran, ni dans l'historique du shell, ni dans la liste des processus.

## Ce que fait un déploiement

1. Verrou : un seul déploiement à la fois.
2. Contrôle du fichier de secrets et de la longueur de `JWT_SECRET` (64 caractères minimum).
3. Récupération de la branche. Le commit doit avoir une CI verte (API publique de GitHub), sinon le déploiement est refusé, sauf `--force`.
4. Alerte si `Database/init` a changé depuis la version déployée : une base existante n'est pas migrée automatiquement (voir plus bas).
5. Sauvegarde `pg_dump` compressée (14 dernières conservées).
6. Construction des images à basse priorité (`nice`, `ionice`) pour ne pas gêner les autres services du serveur.
7. `docker compose up -d`, puis attente de la réponse de `/api/settings/public`.
8. Si la nouvelle version ne répond pas : affichage des derniers journaux du back et retour automatique à la version précédente.
9. Nettoyage : les 3 dernières images sont gardées.

À déployer uniquement des branches de confiance : la construction exécute les `Dockerfile` du dépôt.

## Installation initiale (une fois)

Prérequis : Docker avec Compose v2.24 ou plus, `git`, `curl`, `python3`, un reverse proxy qui fait le HTTPS.

1. Créer le dossier de l'application, puis `deploy.conf` à sa racine :
   ```
   APP_DIR=<dossier de l'application>
   REPO=<propriétaire>/<dépôt>
   FRONT_PORT=<port libre sur 127.0.0.1>
   ```
2. Copier `Deploy/cefisi-deploy` dans `<dossier>/bin/` (`chmod 750`).
3. Créer `<dossier>/.env` (mode 600, lisible par le seul utilisateur de déploiement) :
   ```
   POSTGRES_USER=...
   POSTGRES_PASSWORD=...
   POSTGRES_DB=CEFISI
   JWT_SECRET=...            (aléatoire, 64 caractères ou plus : openssl rand -base64 64 | tr -d '\n')
   COOKIE_SECURE=true
   PUBLIC_URL=https://<domaine>
   MAIL_FROM=no-reply@<domaine>
   ```
   Les valeurs contenant `$` ou `!` se mettent entre apostrophes simples.
4. `cefisi-deploy set-admin`, puis `cefisi-deploy`.
5. Router `<domaine>` vers `http://127.0.0.1:<FRONT_PORT>` dans le reverse proxy.

Sans SMTP (`SMTP_HOST` vide), le lien de réinitialisation de mot de passe est écrit dans le journal du back (`docker logs cefisi-back`).

## Base de données

- `Database/init` n'est joué qu'au premier démarrage, sur un volume vide. Le compte super admin n'est créé qu'à ce moment-là (`BOOTSTRAP_ADMIN_*`). Après, son mot de passe se change dans l'application.
- Il n'y a pas d'outil de migration : quand `Database/init` change, appliquer le `ALTER` correspondant à la main avant ou juste après le déploiement. Le back valide le schéma au démarrage (`ddl-auto=validate`) : un schéma incompatible fait échouer la vérification de santé, et le retour arrière automatique rétablit l'ancienne version.
- Restauration : `gunzip -c <sauvegarde>.sql.gz | docker exec -i cefisi-db psql -U <utilisateur> -d CEFISI`.

## Sécurité

- Secrets uniquement dans `.env` sur le serveur (mode 600), jamais dans le dépôt, ni dans GitHub, ni dans les journaux du script.
- Le script ne lit pas `.env` comme du code : les valeurs sont extraites comme des données.
- La branche est validée (`^[A-Za-z0-9][A-Za-z0-9._/-]*$`, sans `..`) avant tout usage.
- Cookies `Secure` et en-têtes de sécurité : le proxy transmet `X-Forwarded-Proto: https` au back (voir `Front/nginx.conf`).
- Sauvegardes : elles contiennent les données personnelles, garder le dossier en mode 600 et les purger selon la politique de conservation.
- Vérifier le script : `bash Deploy/test.sh` (aides pures, sans serveur ni Docker).
