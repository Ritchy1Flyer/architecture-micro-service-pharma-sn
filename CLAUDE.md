# Plateforme PharmaSN — multi-pharmacies, architecture microservices

Plateforme nationale de localisation et de gestion de la disponibilité des
médicaments dans les pharmacies du Sénégal. Architecture **microservices**,
orchestrée par **Docker Compose** (Kubernetes prévu pour plus tard).

> Langue du projet : **français** (UI, libellés, messages, commentaires métier).
> Le code (classes, variables, routes) reste en anglais selon les conventions
> Laravel.

---

## Principes d'architecture

- **Microservices** : chaque service est autonome, possède **sa propre base** et
  expose **sa propre API**.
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
  `cap_drop: ALL` (sauf images qui changent d'utilisateur au démarrage),
  réseau interne. **Seule la Gateway expose un port** vers l'hôte.
- **Kubernetes** : phase ultérieure (manifests / Helm). Pas maintenant.

---

## Les services

### Cœur

**auth** — comptes (pharmaciens, admins, patients), login, tokens, rôles.
- Base : `auth_db`. Expose : `/auth/*`. Émet : `utilisateur_cree`.
- **Techno : Laravel + JWT · PostgreSQL.** (Alternative clé en main : Keycloak.)

**pharmacie** — référentiel des officines : profil, géolocalisation, horaires,
vérification.
- Base : `pharmacie_db`. Expose : `/pharmacies/*`. Émet : `pharmacie_maj`.
- **Techno : Laravel · PostgreSQL + PostGIS** (requêtes géo « rayon de X km »).

**catalogue** — référentiel **national** des médicaments (DCI, catégorie,
dosage, forme). Change peu, très lu.
- Base : `catalogue_db`. Expose : `/medicaments/*`.
- **Techno : Laravel · PostgreSQL + cache Redis.**

**stock** — disponibilité et quantités par pharmacie. **Le service le plus
sollicité.**
- Base : `stock_db`. Expose : `/stock/*`. Émet : `stock_modifie`.
- **Techno : Laravel · PostgreSQL + Redis.** (Option perf : réécrire en **Go**
  plus tard si le débit l'exige.)

**recherche** — « quelle pharmacie près de moi a ce médicament ? ».
- Stockage : **Elasticsearch** (lecture optimisée + géoloc).
- Consomme `stock_modifie` et `pharmacie_maj` pour réindexer. Expose : `/recherche`.
- **Techno : Elasticsearch (datastore) · service en Node.js** (bien adapté aux
  requêtes I/O vers ES).

### Support

**integration** — import CSV **+** consommation des API externes des pharmacies
qui ont déjà un système. Couche d'adaptation (anti-corruption).
- Alimente `stock` et `catalogue` via leurs API / événements.
- **Techno : Python** (pandas pour le CSV, requests, scheduling) — prépare aussi
  le terrain ML.

**notifications** — alertes (rupture de stock, disponibilité d'un médicament
recherché).
- Consomme `stock_modifie`. Envoie email / SMS / push.
- **Techno : Node.js** (modèle événementiel non-bloquant, idéal pour le fan-out
  de messages).

---

## Infra transverse

- **API Gateway** — point d'entrée unique. Le mobile et le web admin ne parlent
  qu'à elle. Routage, auth en façade, rate-limiting. **Seul composant exposé.**
- **Bus de messages (RabbitMQ)** — événements asynchrones entre services.
- **Observabilité** — logs centralisés + traçage distribué (à mettre tôt, sinon
  débogage à l'aveugle).

---

## Structure du dépôt (monorepo)

```
pharma-platform/
├── CLAUDE.md                   # ce fichier (vue plateforme)
├── docker-compose.yml          # orchestre tous les services + l'infra
├── gateway/                    # config de l'API Gateway
├── services/
│   ├── auth/                   # app Laravel autonome (+ Dockerfile + sa base)
│   ├── pharmacie/
│   ├── catalogue/
│   ├── stock/
│   ├── recherche/
│   ├── integration/
│   └── notifications/
└── docker/                     # configs partagées (nginx, etc.)
```

Chaque service dans `services/<nom>/` est une app Laravel **autonome** avec son
propre `Dockerfile`, sa base et son API. Un `CLAUDE.md` **propre à chaque
service** sera ajouté au fur et à mesure de sa construction.

---

## Conventions par service (Laravel)

- Contrôleurs **fins** → logique métier dans les **services** (`app/Services/`).
- Validation via **Form Requests**, sérialisation via **API Resources**
  (jamais de modèle Eloquent brut).
- Auth API : **JWT** — tokens courts (15 min) signés par `auth`, validés
  localement par la Gateway (stateless). Révocation via refresh tokens longue
  durée. Jamais de proxy vers `auth` à chaque requête.
- Multi-tenancy : `pharmacie_id` + **global scopes** là où c'est pertinent, pour
  qu'une pharmacie ne voie jamais les données d'une autre.
- Événements : publiés / consommés via le bus. **Un contrat d'événement est
  stable** — le casser casse les consommateurs.

---

## Communication — règles d'or

- **Jamais** d'accès direct à la base d'un autre service.
- Requête à réponse immédiate → **API** du service (via la Gateway).
- Propagation / réaction → **événement** sur le bus.
- Exemple concret :
  > `stock` publie `stock_modifie` → `recherche` réindexe **+**
  > `notifications` prévient les patients qui cherchaient ce médicament.

---

## Ordre de construction (par vagues)

1. **auth** + **pharmacie** + **catalogue** — le socle (les référentiels).
2. **stock** + **recherche** — le cœur de valeur pour le mobile.
3. **integration** + **notifications** — l'enrichissement.

Ne PAS tout construire d'un coup. Un service **livré et testé** avant le suivant.

---

## Commandes

```bash
docker compose up -d                    # tout démarrer
docker compose up -d auth pharmacie     # démarrer un sous-ensemble
docker compose logs gateway -f
docker compose exec auth php artisan migrate
```

---

## Stack (polyglotte par service)

| Service | Langage / runtime | Données |
|---|---|---|
| auth | Laravel + JWT | PostgreSQL |
| pharmacie | Laravel | PostgreSQL + PostGIS |
| catalogue | Laravel | PostgreSQL + Redis |
| stock | Laravel (option Go) | PostgreSQL + Redis |
| recherche | Node.js | Elasticsearch |
| integration | Python | (lit/écrit via les API des autres) |
| notifications | Node.js | RabbitMQ (consommateur) |
| *(futur)* prédiction | Python / ML | — |

Transverse : **API Gateway** · **RabbitMQ** (bus) · **Docker Compose**
(orchestration actuelle) · **Kubernetes** (plus tard).

### Règle : homogène par défaut, polyglotte par exception
On ne change de techno que lorsque le gain est **décisif** (Elasticsearch pour la
recherche, Python pour l'ingestion/ML, Node pour le fan-out de notifications).
**Le socle reste en Laravel** (auth, pharmacie, catalogue) pour avancer vite.
Ne pas multiplier les langages sans raison : chaque stack en plus = une
expertise et des ops en plus.

Ce qui rend le polyglottisme gérable : **Docker** (chaque service est un
conteneur, peu importe la langue) + des **contrats stables** (API REST +
événements) qui découplent totalement les langages.

---

## À faire / à ne pas faire

**Faire**
- Une base par service ; communiquer par API ou événements.
- Garder des contrats (API + événements) stables.
- Démarrer par le socle, vague par vague.
- Conteneurs non-root, seule la Gateway exposée.

**Ne pas faire**
- Pas de base partagée entre services.
- Pas d'accès à la base d'un autre service.
- Pas de découpage de tous les services d'un coup.
- Pas d'autre port exposé que la Gateway.
- Pas de secrets en dur dans le code ou les images.