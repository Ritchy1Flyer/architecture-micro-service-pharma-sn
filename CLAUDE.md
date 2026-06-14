# Plateforme PharmaSN — Architecture simplifiée (4 services)

Plateforme nationale de localisation et de gestion de la disponibilité des
médicaments dans les pharmacies du Sénégal. Architecture **microservices
équilibrée**, orchestrée par **Docker Compose** (Kubernetes prévu pour plus tard).

> Langue du projet : **français** (UI, libellés, messages, commentaires métier).
> Le code (classes, variables, routes) reste en anglais selon les conventions
> Laravel.

> **Refactorisation** : architecture simplifiée de 7 → 4 services en suivant le
> principe "Démarrer grossier, ne PAS sur-découper".

---

## Principes d'architecture

- **Microservices équilibrés** : isoler ce qui doit l'être (charge, stack,
  sécurité), regrouper ce qui peut l'être (référentiels, workers).
- **Database-per-service** : un service n'accède **JAMAIS** à la base d'un autre.
  Toute donnée d'un autre service passe par son **API** ou par un **événement**.
- **Communication** :
  - **Synchrone** (REST via la Gateway) pour les requêtes à réponse immédiate.
  - **Asynchrone** (événements via le bus) pour la propagation et les réactions.
- **Démarrer grossier** : peu de services bien délimités. Ne PAS sur-découper —
  éviter le « monolithe distribué » (toute la complexité, aucun bénéfice).
- **Compose d'abord, K8s ensuite** : on valide l'architecture en Docker Compose ;
  migration vers Kubernetes une fois le système stable.

---

## Orchestration

- **Docker Compose** orchestre tout : les services (chacun avec sa base
  PostgreSQL), l'**API Gateway**, le **bus de messages** et **Elasticsearch**.
- **Moindre privilège** : conteneurs **non-root**, `no-new-privileges:true`,
  réseau interne. **Seule la Gateway expose un port** vers l'hôte.
- **Kubernetes** : phase ultérieure (manifests / Helm). Pas maintenant.

---

## Les 4 services

### 1. **auth** — Comptes et authentification

Comptes (pharmaciens, admins, patients), login, tokens JWT, rôles.

- **Pourquoi isolé** : sécurité critique + service transverse
- Base : `auth_db`. Expose : `/auth/*`. Émet : `utilisateur_cree`.
- **Stack : Laravel + JWT · PostgreSQL**

---

### 2. **referentiels** — Pharmacies + Médicaments (fusionnés)

Référentiels nationaux : officines (géoloc, horaires) + catalogue médicaments
(DCI, forme, dosage).

- **Pourquoi fusionnés** : même stack, même pattern (lecture intensive), aucune
  justification de scaling différencié. Frontière artificielle.
- Base : `referentiels_db` (PostgreSQL + PostGIS + Redis partagé)
- Expose : `/referentiels/pharmacies/*` + `/referentiels/medicaments/*`
- Émet : `pharmacie.maj`
- **Stack : Laravel · PostgreSQL + PostGIS · Redis**

---

### 3. **stock** — Disponibilité + Notifications (intégrées)

Disponibilité et quantités par pharmacie. **Le service le plus sollicité.**
Notifications (email/SMS) intégrées comme librairie.

- **Pourquoi isolé** : haute charge, scaling indépendant nécessaire
- **Pourquoi notifications intégrées** : latence réduite (pas de hop RabbitMQ),
  overhead microservice injustifié pour job simple
- Base : `stock_db`. Expose : `/stock/*`. Émet : `stock_modifie`.
- **Stack : Laravel · PostgreSQL + Redis · Nodemailer (SMTP) · Twilio (SMS)**

---

### 4. **recherche** — Géolocalisation + disponibilité

« Quelle pharmacie près de moi a ce médicament ? » Index dénormalisé pour
performances.

- **Pourquoi isolé** : stack différente justifiée (Elasticsearch), pattern CQRS
  (lecture optimisée séparée de l'écriture)
- Stockage : **Elasticsearch** (lecture optimisée + géoloc + full-text)
- Consomme `stock_modifie` et `pharmacie_maj` pour réindexer
- Expose : `/recherche?medicament_id=X&lat=Y&lng=Z&rayon=R`
- **Stack : Node.js · Elasticsearch · RabbitMQ (consumer)**

---

## Éliminé comme service : integration

Import CSV + adaptateurs API externes → **scripts Python autonomes** exécutés via
**cron** (serveur) ou **Kubernetes CronJob**.

- Localisation : `scripts/integration/`
- Scheduler : `0 */6 * * *` (toutes les 6h)
- Pas de conteneur dédié = moins d'overhead

---

## Infra transverse

- **API Gateway (Traefik v2.11)** — point d'entrée unique, routage, strip prefix.
  **Seul composant exposé** (ports 8080, 8081).
- **RabbitMQ** — bus de messages asynchrones (exchange topic `pharma.events`)
- **Elasticsearch** — datastore pour service recherche

---

## Structure du dépôt (monorepo)

```
pharma-platform/
├── CLAUDE.md                   # ce fichier (vue plateforme)
├── ANALYSE_ARCHITECTURE.md     # justification refactorisation 7→4 services
├── docker-compose.yml          # orchestre les 4 services + infra
├── .env.example
├── gateway/
│   └── traefik.yml
├── services/
│   ├── auth/                   # Service 1 (Laravel)
│   ├── referentiels/           # Service 2 (Laravel, fusion pharmacie+catalogue)
│   ├── stock/                  # Service 3 (Laravel, notifications intégrées)
│   └── recherche/              # Service 4 (Node.js + Elasticsearch)
├── scripts/
│   └── integration/            # Scripts Python standalone (non conteneurisés)
│       ├── import_csv_stocks.py
│       ├── import_csv_medicaments.py
│       └── README.md
└── docker/
    └── rabbitmq/
```

Chaque service dans `services/<nom>/` possède son `CLAUDE.md` détaillé.

---

## Conventions par service (Laravel)

- Contrôleurs **fins** → logique métier dans les **services** (`app/Services/`).
- Validation via **Form Requests**, sérialisation via **API Resources**.
- Auth API : **JWT** — tokens courts (15 min) signés par `auth`, validés
  localement par la Gateway (stateless). Jamais de proxy vers `auth` à chaque
  requête.
- Multi-tenancy : `pharmacie_id` + **global scopes** pour isoler les données par
  pharmacie.
- Événements : publiés / consommés via le bus. **Un contrat d'événement est
  stable** — le casser casse les consommateurs.

---

## Communication — règles d'or

- **Jamais** d'accès direct à la base d'un autre service.
- Requête à réponse immédiate → **API** du service (via la Gateway).
- Propagation / réaction → **événement** sur le bus.
- Exemple concret :
  > `stock` publie `stock_modifie` → `recherche` réindexe dans Elasticsearch

---

## Commandes

```bash
# Démarrage
docker compose up -d

# Logs
docker compose logs -f stock

# Migrations
docker compose exec auth php artisan migrate
docker compose exec referentiels php artisan migrate
docker compose exec stock php artisan migrate

# Scripts integration (standalone)
cd scripts/integration
pip install -r requirements.txt
python import_csv_stocks.py data/stocks.csv <JWT_TOKEN>
```

---

## Stack (4 services)

| Service | Stack | Données | Justification isolation |
|---|---|---|---|
| **auth** | Laravel + JWT | PostgreSQL | Sécurité critique + transverse |
| **referentiels** | Laravel | PostgreSQL + PostGIS + Redis | Référentiels fusionnés (même pattern) |
| **stock** | Laravel + Notifications | PostgreSQL + Redis | Haute charge + scaling |
| **recherche** | Node.js | Elasticsearch | Stack différente + CQRS |

**Infra** : Traefik · RabbitMQ · Elasticsearch · Docker Compose (→ Kubernetes)

---

## Refactorisation 7 → 4 services

**Avant** : 7 services (auth, pharmacie, catalogue, stock, recherche,
integration, notifications)

**Après** : 4 services

**Changements** :
- ✅ **pharmacie + catalogue → referentiels** (fusion référentiels nationaux)
- ✅ **notifications → intégré dans stock** (librairie, pas microservice)
- ✅ **integration → scripts externes** (cron/K8s CronJob)

**Bénéfices** :
- 40% moins de containers (7 → 4)
- Déploiements simplifiés
- Latence réduite (pas de hop réseau entre référentiels)
- Mêmes fonctionnalités

Voir `ANALYSE_ARCHITECTURE.md` pour justification détaillée.

---

## À faire / à ne pas faire

**Faire**
- Une base par service ; communiquer par API ou événements.
- Garder des contrats (API + événements) stables.
- Regrouper ce qui a le même pattern (référentiels).
- Isoler ce qui a besoin de scaling (stock, recherche).
- Conteneurs non-root, seule la Gateway exposée.

**Ne pas faire**
- Pas de base partagée entre services.
- Pas d'accès à la base d'un autre service.
- Pas de sur-découpage (7 services pour un MVP = trop).
- Pas de microservice pour un job périodique (use cron).
- Pas de secrets en dur dans le code ou les images.
