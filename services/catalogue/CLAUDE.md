# Service catalogue — Référentiel national des médicaments

Gère le catalogue des médicaments : DCI, dosage, forme, catégorie. Données peu modifiées, très lues → cache Redis.

## Routes exposées (via Gateway → strip `/medicaments`)

| Méthode | Chemin | Auth | Description |
|---|---|---|---|
| GET  | /medicaments | Bearer | Liste paginée (50/page, cache 1h) |
| GET  | /medicaments/{id} | Bearer | Détails d'un médicament (cache 1h) |
| POST | /medicaments | Bearer | Créer un médicament (invalide cache) |
| PUT  | /medicaments/{id} | Bearer | Modifier un médicament (invalide cache) |
| GET  | /medicaments/recherche?q=X | Bearer | Recherche par DCI, nom commercial, catégorie (cache 1h) |
| GET  | /up | — | Healthcheck |

## Cache Redis

- **TTL** : 1 heure (données stables)
- **Clés** :
  - `medicaments:list:{page}` → liste paginée
  - `medicaments:{id}` → détail
  - `medicaments:search:{hash}` → recherche
- **Invalidation** : flush complet sur POST/PUT (simple et efficace pour ce service)

## Stack

- **Runtime** : PHP 8.2 · Laravel 11
- **Auth** : JWT (validation locale)
- **Cache** : Redis (Predis ^2.2)
- **Base** : PostgreSQL 16 (`catalogue_db`)

## Variables d'environnement

| Variable | Description |
|---|---|
| `APP_KEY` | Clé Laravel |
| `DB_HOST` / `DB_PASSWORD` | PostgreSQL `catalogue_db` |
| `REDIS_HOST` | Redis dédié `catalogue_redis` |
| `JWT_SECRET` | Clé HMAC partagée |

## Commandes

```bash
docker compose exec catalogue php artisan migrate:status
docker compose exec catalogue php artisan cache:clear
docker compose logs catalogue -f
```
