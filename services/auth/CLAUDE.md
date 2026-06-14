# Service auth — Authentification & Identités

Gère les comptes utilisateurs, l'authentification JWT et les rôles de la plateforme.

## Routes exposées (via Gateway → strip `/auth`)

| Méthode | Chemin | Auth | Description |
|---|---|---|---|
| POST | /auth/register | — | Inscription (retourne access + refresh token) |
| POST | /auth/login | — | Connexion |
| POST | /auth/logout | Bearer | Déconnexion (invalide le token dans la blacklist) |
| POST | /auth/refresh | refresh_token (body) | Rotation du refresh token → nouvel access token |
| GET  | /auth/me | Bearer | Profil de l'utilisateur connecté |
| GET  | /up | — | Healthcheck |

## Événements émis (RabbitMQ — exchange `pharma.events`)

| Routing key | Déclencheur | Payload clé |
|---|---|---|
| `utilisateur.cree` | POST /register | id, email, role, pharmacie_id |

## Tokens

- **Access token** (JWT, HS256) : TTL via `JWT_TTL` (minutes). Claims : `sub`, `role`, `pharmacie_id`. Validé localement par chaque service consommateur.
- **Refresh token** : 80 caractères hex, stocké haché (SHA-256) en base, rotation à chaque refresh, expiration 30 jours.

## Rôles

`admin` · `pharmacien` · `patient`

## Stack

- **Runtime** : PHP 8.2 · Laravel 11
- **Auth** : `php-open-source-saver/jwt-auth` ^2.3
- **Messagerie** : `php-amqplib/php-amqplib` ^3.7
- **Base** : PostgreSQL 16 (`auth_db`)
- **Cache** (JWT blacklist) : fichier (`storage/framework/cache/data/`)

## Variables d'environnement

Passées par docker-compose. Voir `../../.env.example` (préfixe `AUTH_`).

| Variable | Description |
|---|---|
| `APP_KEY` | Clé Laravel (AES-256) |
| `DB_HOST` / `DB_PASSWORD` | PostgreSQL `auth_db` |
| `JWT_SECRET` | Clé HMAC partagée avec les autres services |
| `JWT_TTL` | Durée access token (minutes, défaut 15) |
| `RABBITMQ_*` | Connexion au bus |

## Commandes utiles

```bash
docker compose exec auth php artisan migrate:status
docker compose exec auth php artisan tinker
docker compose logs auth -f
```
