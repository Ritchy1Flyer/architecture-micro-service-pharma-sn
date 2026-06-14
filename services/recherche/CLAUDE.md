# Service recherche — Elasticsearch + indexation temps réel

Répond à « quelle pharmacie près de moi a ce médicament ? ». Consomme événements `stock.modifie` et `pharmacie.maj` pour réindexer.

## Routes (via Gateway → strip `/recherche`)

| Méthode | Chemin | Auth | Description |
|---|---|---|
| GET | /recherche?medicament_id=X&lat=Y&lng=Z&rayon=R | Bearer | Recherche proximité (défaut 10km) |
| GET | /up | — | Healthcheck |

## Consommateur RabbitMQ

Queue `recherche.indexation` bindée à :
- `stock.modifie` → met à jour quantité
- `pharmacie.maj` → met à jour nom + geo_point

## Index Elasticsearch

`disponibilite` : pharmacie_id, medicament_id, quantite, nom_pharmacie, geo_point, updated_at

## Stack

Node.js 20 · Elasticsearch 8 · RabbitMQ

## Variables

`ES_HOST`, `RABBITMQ_*`, `JWT_SECRET`
