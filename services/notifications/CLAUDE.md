# Service notifications — Alertes email/SMS

Envoie alertes aux patients quand médicament recherché devient disponible. Consomme événements `stock.modifie`.

## Routes (via Gateway → strip `/notifications`)

| Méthode | Chemin | Auth | Description |
|---|---|---|
| POST | /alertes | Bearer | Créer alerte (body: medicament_id, lat, lng, rayon) |
| GET | /alertes | Bearer | Liste des alertes du patient |
| DELETE | /alertes/{medicament_id} | Bearer | Supprimer alerte |
| GET | /up | — | Healthcheck |

## Consommateur RabbitMQ

Queue `notifications.alertes` bindée à `stock.modifie` → vérifie si un patient attend ce médicament, envoie email + SMS.

## Canaux

- **Email** : Nodemailer (SMTP)
- **SMS** : Twilio (optionnel)

## Stack

Node.js 20 · RabbitMQ · Nodemailer · Twilio

## Variables

`RABBITMQ_*`, `JWT_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM`

## Note

Stockage en mémoire (Map) pour MVP. En production → PostgreSQL avec table `alertes`.
