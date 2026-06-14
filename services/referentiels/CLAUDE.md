# Service referentiels — Pharmacies + Médicaments

Service fusionné regroupant les référentiels nationaux : officines et catalogue médicaments.

## Routes (via Gateway → strip `/referentiels`)

### Pharmacies

| Méthode | Chemin | Auth | Description |
|---|---|---|
| GET | /pharmacies | Bearer | Liste paginée |
| GET | /pharmacies/{id} | Bearer | Détail officine |
| GET | /pharmacies/proximite?lat=X&lng=Y&rayon=Z | Bearer | Recherche géographique (défaut 10km) |
| POST | /pharmacies | Bearer (pharmacien/admin) | Créer officine |
| PUT | /pharmacies/{id} | Bearer (pharmacien) | Modifier (avec multi-tenancy) |

### Médicaments

| Méthode | Chemin | Auth | Description |
|---|---|---|
| GET | /medicaments | — | Liste paginée (cache 1h) |
| GET | /medicaments/{id} | — | Détail médicament |
| GET | /medicaments/recherche?q=X&categorie=Y | — | Recherche par DCI/nom/catégorie |
| POST | /medicaments | Bearer (admin) | Créer médicament |
| PUT | /medicaments/{id} | Bearer (admin) | Modifier |

## Événements RabbitMQ

- `pharmacie.maj` : {pharmacie_id, nom, point, action}

## Base de données

`referentiels_db` (PostgreSQL + PostGIS + Redis)

Tables :
- `pharmacies` : id, nom, adresse, telephone, email, point (GEOMETRY), horaires, verified_at
- `medicaments` : id, dci, nom_commercial, dosage, forme, categorie, code_cip, actif

## Stack

Laravel 11 · PostgreSQL 16 + PostGIS · Redis 7

## Variables

`APP_KEY`, `DB_*`, `REDIS_HOST`, `JWT_SECRET`, `RABBITMQ_*`

## Pourquoi fusion ?

- Même stack, même pattern (lecture intensive, référentiels nationaux)
- Aucune justification de scaling différencié
- Simplifie architecture (1 service au lieu de 2)
- Permet transactions entre pharmacie et médicament si besoin futur
