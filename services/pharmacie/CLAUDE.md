# Service pharmacie — Référentiel des officines

Gère les pharmacies : profil, géolocalisation (PostGIS), horaires, vérification.

## Routes exposées (via Gateway → strip `/pharmacies`)

| Méthode | Chemin | Auth | Description |
|---|---|---|---|
| GET  | /pharmacies | Bearer | Liste paginée des pharmacies actives |
| POST | /pharmacies | Bearer | Créer une pharmacie |
| GET  | /pharmacies/{id} | Bearer | Détails d'une pharmacie |
| PUT  | /pharmacies/{id} | Bearer | Modifier une pharmacie |
| GET  | /pharmacies/proximite?lat=X&lng=Y&rayon=Z | Bearer | Recherche par proximité (rayon en km, défaut 10) |
| GET  | /up | — | Healthcheck |

## Événements émis (RabbitMQ — exchange `pharma.events`)

| Routing key | Déclencheur | Payload clé |
|---|---|---|
| `pharmacie.maj` | POST/PUT /pharmacies | action (created/updated), pharmacie_id, nom, point {lat, lng} |

## Géolocalisation

- **PostGIS** : extension PostgreSQL pour requêtes géospatiales.
- Colonne `point` de type `GEOMETRY(POINT, 4326)` (WGS84).
- Recherche par proximité : `ST_DWithin` + index GIST.

## Stack

- **Runtime** : PHP 8.2 · Laravel 11
- **Auth** : JWT (validation locale du token signé par `auth`)
- **Messagerie** : `php-amqplib/php-amqplib` ^3.7
- **Base** : PostgreSQL 16 + PostGIS (`pharmacie_db`)

## Variables d'environnement

Passées par docker-compose. Voir `../../.env.example` (préfixe `PHARMACIE_`).

| Variable | Description |
|---|---|
| `APP_KEY` | Clé Laravel (AES-256) |
| `DB_HOST` / `DB_PASSWORD` | PostgreSQL `pharmacie_db` |
| `JWT_SECRET` | Clé HMAC partagée pour valider les tokens |
| `RABBITMQ_*` | Connexion au bus |

## Commandes utiles

```bash
docker compose exec pharmacie php artisan migrate:status
docker compose exec pharmacie php artisan tinker
docker compose logs pharmacie -f
```
