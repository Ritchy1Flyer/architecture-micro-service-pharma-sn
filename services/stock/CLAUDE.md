# Service stock — Disponibilité, quantités et notifications

Le service le plus sollicité. Gère les stocks (quantité, prix) avec multi-tenancy (un pharmacien ne voit que son stock). **Intègre les notifications** (email/SMS) lors de changements de stock.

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

## Notifications (intégrées)

Quand un stock passe de 0 à > 0 :
- Email envoyé via SMTP (`SMTP_HOST`, `SMTP_PORT`)
- SMS envoyé via Twilio si configuré (`TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM`)

À implémenter : table `alertes` (patient_id, medicament_id, lat, lng, rayon) pour cibler les patients.

## Variables

`APP_KEY`, `DB_HOST`, `DB_PASSWORD`, `REDIS_HOST`, `JWT_SECRET`, `RABBITMQ_*`, `SMTP_HOST`, `SMTP_PORT`, `TWILIO_*`
