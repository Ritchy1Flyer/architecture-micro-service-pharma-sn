# Analyse architecture — regroupement vs isolation

## État actuel : 7 services

| Service | Fonction | Stack | Charge attendue |
|---|---|---|---|
| **auth** | Comptes, JWT, rôles | Laravel + PostgreSQL | Moyenne (1x par session) |
| **pharmacie** | Référentiel officines + géoloc | Laravel + PostGIS + Redis | Faible (lecture, change peu) |
| **catalogue** | Référentiel médicaments | Laravel + PostgreSQL + Redis | Faible (lecture, change peu) |
| **stock** | Disponibilité par pharmacie | Laravel + Redis | **FORTE** (lecture/écriture intensive) |
| **recherche** | Géoloc + disponibilité | Node.js + Elasticsearch | Forte (requêtes utilisateurs) |
| **integration** | Import CSV + API externes | Python | Très faible (jobs périodiques) |
| **notifications** | Alertes email/SMS | Node.js | Faible (événementiel) |

---

## Critères de séparation (quand isoler ?)

✅ **ISOLER si :**
- Charge très différente → scaling indépendant nécessaire
- Stack technique différente (justifiée par usage)
- Frontière métier forte (bounded context DDD)
- Équipe distincte
- Criticité sécurité

❌ **REGROUPER si :**
- Même stack, même pattern d'usage
- Charge similaire et faible
- Frontière artificielle
- Complexité opérationnelle > bénéfice

---

## Services à **ISOLER** (justification forte)

### 1. **auth** — ISOLER ✓

**Pourquoi :**
- Préoccupation transverse (tous dépendent de lui)
- Sécurité critique
- Peut devenir service externe (Keycloak) plus tard
- Pattern : Gateway SSO

**Décision : GARDER séparé**

---

### 2. **stock** — ISOLER ✓

**Pourquoi :**
- "Le service le plus sollicité" (CLAUDE.md)
- Lecture/écriture intensive (pharmaciens mettent à jour plusieurs fois/jour)
- Besoin de scaling horizontal indépendant
- Cache Redis dédié pour performances
- Peut migrer vers Go si Laravel insuffisant

**Décision : GARDER séparé**

---

### 3. **recherche** — ISOLER ✓

**Pourquoi :**
- Stack différente justifiée (Elasticsearch pour géo + full-text)
- Pattern CQRS (lecture optimisée, séparée de l'écriture)
- Index dénormalisé (pharmacie + médicament + stock fusionnés)
- Scaling lecture indépendant

**Décision : GARDER séparé**

---

## Services à **REGROUPER** (faible justification)

### GROUPE A : "Référentiels" → **pharmacie + catalogue**

**Problème actuel :**
- 2 services Laravel quasi-identiques
- 2 bases PostgreSQL séparées
- Même pattern : lecture intensive, écriture rare
- Aucune justification de scaling différencié
- Frontière artificielle : les deux sont des RÉFÉRENTIELS nationaux

**Proposition : fusionner en service "referentiels"**

```
referentiels/
├── app/Models/
│   ├── Pharmacie.php
│   └── Medicament.php
├── routes/api.php
│   ├── /pharmacies/*
│   └── /medicaments/*
└── database/
    └── referentiels_db (1 seule base)
```

**Avantages :**
- 1 seul container au lieu de 2
- 1 seule base PostgreSQL (avec PostGIS)
- 1 seul Redis partagé
- Transactions possibles entre pharmacie et médicament si besoin
- Déploiements groupés (ils changent rarement, ensemble)
- Moins de latence (pas de hop réseau si on joint les données)

**Inconvénients :**
- Service "plus gros" (mais reste petit : 2 ressources REST)
- Perd flexibilité théorique (mais pas de besoin réel)

---

### GROUPE B : "Workers" → **integration + notifications**

**Problème actuel :**
- Jobs asynchrones périodiques (pas d'API critique)
- Charge très faible
- Overhead microservice injustifié

**Option 1 : fusionner en service "workers"**

```python
workers/
├── jobs/
│   ├── csv_import.py         # ex-integration
│   ├── api_sync.py            # ex-integration
│   └── send_notifications.py  # ex-notifications
└── scheduler.py
```

**Option 2 : ÉLIMINER comme services (recommandé)**

- **integration** → scripts cron sur hôte OU Kubernetes CronJob
  ```yaml
  # k8s-cronjob-import.yaml
  schedule: "0 */6 * * *"  # toutes les 6h
  image: python:3.11
  command: ["python", "import_csv.py"]
  ```

- **notifications** → librairie intégrée dans **stock**
  ```php
  // stock/app/Services/StockService.php
  public function update($medicament_id, $quantite) {
      // ... mise à jour stock
      EventPublisher::publish('stock.modifie', ...);
      NotificationService::checkAndSend($medicament_id, $quantite); // ← intégré
  }
  ```

**Avantages :**
- Supprime 2 services (moins de containers)
- Simplifie l'architecture
- Notifications plus rapides (pas de RabbitMQ hop)
- Integration devient des jobs externes (pattern standard)

---

## Architectures proposées

### Option 1 : **MVP simplifié (3 services)**

```
┌─────────────────────────────────────────────┐
│         API GATEWAY (Traefik)               │
└─────────────────────────────────────────────┘
      │              │              │
┌─────▼─────┐  ┌────▼──────┐  ┌────▼──────┐
│   AUTH    │  │ PHARMA-   │  │ RECHERCHE │
│   (JWT)   │  │   CORE    │  │ (Elastic) │
│           │  │ (tout le  │  │           │
│           │  │  métier)  │  │           │
└───────────┘  └───────────┘  └───────────┘
     PG         PG+PostGIS         ES
                 +Redis
```

**pharma-core** regroupe : pharmacie + catalogue + stock + notifications intégrées

**Quand :** Démarrage MVP, < 100 pharmacies, charge faible

---

### Option 2 : **Architecture équilibrée (4 services)** ⭐ RECOMMANDÉ

```
┌──────────────────────────────────────────────────────┐
│              API GATEWAY (Traefik)                   │
└──────────────────────────────────────────────────────┘
     │           │              │              │
┌────▼────┐ ┌───▼──────┐ ┌─────▼──────┐ ┌────▼──────┐
│  AUTH   │ │RÉFÉREN-  │ │   STOCK    │ │ RECHERCHE │
│  (JWT)  │ │  TIELS   │ │  (dispo +  │ │ (Elastic) │
│         │ │(pharmac  │ │   notifs)  │ │           │
│         │ │+ médics) │ │            │ │           │
└─────────┘ └──────────┘ └────────────┘ └───────────┘
    PG       PG+PostGIS     PG+Redis         ES
              +Redis
```

- **auth** : isolé (sécurité)
- **referentiels** : pharmacie + catalogue fusionnés (même pattern)
- **stock** : isolé (haute charge, scaling indépendant)
- **recherche** : isolé (stack différente, CQRS)
- **integration** : éliminé → CronJobs externes
- **notifications** : intégré dans stock (librairie)

**Quand :** Production, 100-1000 pharmacies, scaling nécessaire

---

### Option 3 : **Architecture actuelle maintenue (7 services)**

Garder tel quel **SI** :
- Équipes distinctes par service (org Conway's law)
- Scaling différencié déjà nécessaire
- Complexité opérationnelle maîtrisée (équipe SRE dédiée)

**Mais** : selon CLAUDE.md "Démarrer grossier" → pas recommandé pour MVP

---

## Recommandation finale

### Phase 1 (maintenant) : **Option 2 — 4 services**

1. **Fusionner pharmacie + catalogue** → service "referentiels"
2. **Intégrer notifications dans stock** (librairie)
3. **Éliminer integration** → scripts cron externes
4. **Garder auth, stock, recherche isolés**

### Phase 2 (si scaling nécessaire) :

- Re-séparer référentiels si catalogue devient très sollicité (peu probable)
- Migrer stock vers Go si Laravel insuffisant
- Externaliser auth vers Keycloak

---

## Tableau de décision

| Service | Isolation | Justification |
|---|---|---|
| **auth** | ✅ OUI | Sécurité + transverse |
| **pharmacie** | ❌ NON | → fusionner avec catalogue |
| **catalogue** | ❌ NON | → fusionner avec pharmacie |
| **stock** | ✅ OUI | Haute charge + scaling |
| **recherche** | ✅ OUI | Stack différente + CQRS |
| **integration** | ❌ NON | → scripts externes |
| **notifications** | ❌ NON | → intégrer dans stock |

**Résultat : 4 services au lieu de 7**

---

## Prochaines étapes si validation

1. Créer service **referentiels** (fusion pharmacie + catalogue)
2. Intégrer NotificationService dans **stock**
3. Créer scripts standalone pour **integration**
4. Supprimer services pharmacie, catalogue, integration, notifications
5. Mettre à jour docker-compose.yml
6. Tester

**Effort estimé : 2-3h de refactoring**
**Gain : 40% moins de containers, déploiements simplifiés, même fonctionnalités**
