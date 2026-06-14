# Service stock — Disponibilité et quantités par pharmacie

Le service le plus sollicité. Gère les stocks (quantité, prix) avec multi-tenancy (un pharmacien ne voit que son stock).

## Routes (via Gateway → strip `/stock`)

| Méthode | Chemin | Auth | Description |
|---|---|---|---|
| GET | /stock | Bearer | Liste du stock de la pharmacie connectée (cache 5min) |
| PUT | /stock/{medicament_id} | Bearer | Mise à jour quantité + prix (émet `stock.modifie`) |
| GET | /up | — | Healthcheck |

## Événements (RabbitMQ — `pharma.events`)

| Routing key | Déclencheur | Payload |
|---|---|---|
| `stock.modifie` | PUT /stock/{id} | pharmacie_id, medicament_id, quantite, timestamp |

## Multi-tenancy

Global scope `pharmacie` : filtre automatique sur `pharmacie_id` extrait du JWT.

## Stack

PHP 8.2 · Laravel 11 · PostgreSQL 16 · Redis (cache) · RabbitMQ

## Variables

`APP_KEY`, `DB_HOST`, `DB_PASSWORD`, `REDIS_HOST`, `JWT_SECRET`, `RABBITMQ_*`
