# Guide de Tests Postman — PharmaSN (Architecture 4 Services)

## 🎯 Objectif
Démonstration professionnelle de 5 minutes montrant la communication entre les 4 services microservices via l'API Gateway.

## 📋 Prérequis

### 1. Démarrage de la plateforme
```bash
cd /home/sysdiego/Documents/projet/gestion_pharmacie-api
docker compose up -d
docker compose ps  # Vérifier que tous les services sont "healthy"
```

### 2. Exécuter les migrations
```bash
docker compose exec auth php artisan migrate --seed
docker compose exec referentiels php artisan migrate --seed
docker compose exec stock php artisan migrate --seed
```

### 3. Configuration Postman
- **Base URL** : `http://localhost:8080`
- **Collection** : PharmaSN Tests
- **Environment Variables** :
  - `base_url` = `http://localhost:8080`
  - `access_token` = (sera défini après login)

---

## 🔄 Scénario de Test Complet (5 minutes)

### **Phase 1 : Healthchecks — Vérifier que tous les services répondent** (30 sec)

#### Test 1.1 : Healthcheck Service Auth
```http
GET {{base_url}}/auth/up
```
**Réponse attendue** :
```json
{
  "status": "ok",
  "service": "auth"
}
```

#### Test 1.2 : Healthcheck Service Referentiels
```http
GET {{base_url}}/referentiels/up
```
**Réponse attendue** :
```json
{
  "status": "ok",
  "service": "referentiels"
}
```

#### Test 1.3 : Healthcheck Service Stock
```http
GET {{base_url}}/stock/up
```
**Réponse attendue** :
```json
{
  "status": "ok",
  "service": "stock"
}
```

#### Test 1.4 : Healthcheck Service Recherche
```http
GET {{base_url}}/recherche/up
```
**Réponse attendue** :
```json
{
  "status": "ok",
  "service": "recherche"
}
```

> ✅ **Point de présentation** : Les 4 services communiquent via la Gateway Traefik sur le port 8080.

---

### **Phase 2 : Authentification — Service Auth** (45 sec)

#### Test 2.1 : Inscription d'un pharmacien
```http
POST {{base_url}}/auth/register
Content-Type: application/json

{
  "nom": "Diallo",
  "prenom": "Fatou",
  "email": "fatou.diallo@pharmatest.sn",
  "password": "SecurePass123!",
  "password_confirmation": "SecurePass123!",
  "role": "pharmacien",
  "pharmacie_id": 1
}
```

**Réponse attendue** (201 Created) :
```json
{
  "user": {
    "id": 1,
    "nom": "Diallo",
    "prenom": "Fatou",
    "email": "fatou.diallo@pharmatest.sn",
    "role": "pharmacien",
    "pharmacie_id": 1
  },
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh_token": "a1b2c3d4e5f6...",
  "token_type": "bearer",
  "expires_in": 900
}
```

**Script Postman** (Tests tab) :
```javascript
// Sauvegarder le token dans l'environnement
if (pm.response.code === 201) {
    const response = pm.response.json();
    pm.environment.set("access_token", response.access_token);
    pm.environment.set("refresh_token", response.refresh_token);
}
```

> ✅ **Point de présentation** : Le service `auth` génère un JWT signé (TTL 15 min) contenant `pharmacie_id` pour le multi-tenancy.

#### Test 2.2 : Connexion
```http
POST {{base_url}}/auth/login
Content-Type: application/json

{
  "email": "fatou.diallo@pharmatest.sn",
  "password": "SecurePass123!"
}
```

#### Test 2.3 : Profil utilisateur (route protégée)
```http
GET {{base_url}}/auth/me
Authorization: Bearer {{access_token}}
```

**Réponse attendue** (200) :
```json
{
  "id": 1,
  "nom": "Diallo",
  "prenom": "Fatou",
  "email": "fatou.diallo@pharmatest.sn",
  "role": "pharmacien",
  "pharmacie_id": 1
}
```

> ✅ **Point de présentation** : JWT validé localement par chaque service (pas de call `auth` à chaque requête).

---

### **Phase 3 : Référentiels — Service Referentiels** (1 min)

#### Test 3.1 : Créer une pharmacie
```http
POST {{base_url}}/referentiels/pharmacies
Authorization: Bearer {{access_token}}
Content-Type: application/json

{
  "nom": "Pharmacie du Plateau",
  "adresse": "Avenue Léopold Sédar Senghor, Dakar",
  "telephone": "+221 33 123 45 67",
  "email": "plateau@pharma.sn",
  "lat": 14.6937,
  "lng": -17.4441,
  "horaires": {
    "lundi": "08:00-20:00",
    "mardi": "08:00-20:00",
    "mercredi": "08:00-20:00",
    "jeudi": "08:00-20:00",
    "vendredi": "08:00-20:00",
    "samedi": "09:00-18:00",
    "dimanche": "fermé"
  }
}
```

**Réponse attendue** (201) :
```json
{
  "id": 1,
  "nom": "Pharmacie du Plateau",
  "adresse": "Avenue Léopold Sédar Senghor, Dakar",
  "telephone": "+221 33 123 45 67",
  "email": "plateau@pharma.sn",
  "point": {
    "lat": 14.6937,
    "lng": -17.4441
  },
  "horaires": { ... },
  "actif": true,
  "created_at": "2026-06-16T10:30:00.000000Z"
}
```

**Script Postman** :
```javascript
if (pm.response.code === 201) {
    const response = pm.response.json();
    pm.environment.set("pharmacie_id", response.id);
}
```

> ✅ **Point de présentation** : Émet événement `pharmacie.maj` sur RabbitMQ → consommé par le service `recherche`.

#### Test 3.2 : Créer un médicament
```http
POST {{base_url}}/referentiels/medicaments
Authorization: Bearer {{access_token}}
Content-Type: application/json

{
  "dci": "Paracétamol",
  "nom_commercial": "Doliprane",
  "dosage": "1000mg",
  "forme": "comprimé",
  "categorie": "antalgique",
  "code_cip": "3400930001738",
  "actif": true
}
```

**Réponse attendue** (201) :
```json
{
  "id": 1,
  "dci": "Paracétamol",
  "nom_commercial": "Doliprane",
  "dosage": "1000mg",
  "forme": "comprimé",
  "categorie": "antalgique",
  "code_cip": "3400930001738",
  "actif": true
}
```

**Script Postman** :
```javascript
if (pm.response.code === 201) {
    pm.environment.set("medicament_id", pm.response.json().id);
}
```

#### Test 3.3 : Lister les médicaments (cache Redis 1h)
```http
GET {{base_url}}/referentiels/medicaments?per_page=10
```

#### Test 3.4 : Rechercher des pharmacies par proximité (PostGIS)
```http
GET {{base_url}}/referentiels/pharmacies/proximite?lat=14.6937&lng=-17.4441&rayon=5
Authorization: Bearer {{access_token}}
```

**Réponse attendue** :
```json
[
  {
    "pharmacie": {
      "id": 1,
      "nom": "Pharmacie du Plateau",
      "adresse": "Avenue Léopold Sédar Senghor, Dakar",
      "point": {
        "lat": 14.6937,
        "lng": -17.4441
      }
    },
    "distance_km": 0.05
  }
]
```

> ✅ **Point de présentation** : PostGIS pour recherche géographique + cache Redis pour optimiser les lectures.

---

### **Phase 4 : Stock — Service Stock (avec multi-tenancy)** (1 min)

#### Test 4.1 : Mettre à jour le stock (pharmacien)
```http
PUT {{base_url}}/stock/{{medicament_id}}
Authorization: Bearer {{access_token}}
Content-Type: application/json

{
  "quantite": 150,
  "prix_unitaire": 2500
}
```

**Réponse attendue** (200) :
```json
{
  "id": 1,
  "pharmacie_id": 1,
  "medicament_id": 1,
  "quantite": 150,
  "prix_unitaire": 2500,
  "updated_at": "2026-06-16T10:35:00.000000Z"
}
```

> ✅ **Point de présentation** : 
> - **Multi-tenancy** : le `pharmacie_id` est extrait du JWT, pas envoyé par le client.
> - **Événement RabbitMQ** : `stock.modifie` publié automatiquement.
> - **Cache invalidé** : Redis cache du stock est vidé.
> - **Notifications intégrées** : Si stock passe de 0 à > 0, email/SMS envoyés.

#### Test 4.2 : Lister le stock de ma pharmacie (cache 5 min)
```http
GET {{base_url}}/stock
Authorization: Bearer {{access_token}}
```

**Réponse attendue** :
```json
[
  {
    "id": 1,
    "pharmacie_id": 1,
    "medicament_id": 1,
    "quantite": 150,
    "prix_unitaire": 2500
  }
]
```

> ✅ **Point de présentation** : Global scope Laravel filtre automatiquement par `pharmacie_id` (isolation).

---

### **Phase 5 : Recherche — Service Recherche (Elasticsearch + RabbitMQ Consumer)** (1 min 30 sec)

#### Test 5.1 : Attendre l'indexation (15 secondes)
```bash
# Dans un terminal séparé, vérifier les logs
docker compose logs recherche -f
```

**Log attendu** :
```
[Event] stock.modifie { pharmacie_id: 1, medicament_id: 1, quantite: 150 }
[ES] Stock indexé: 1_1
```

> ✅ **Point de présentation** : Communication asynchrone via RabbitMQ (pattern Event-Driven).

#### Test 5.2 : Rechercher une pharmacie avec du stock disponible
```http
GET {{base_url}}/recherche?medicament_id={{medicament_id}}&lat=14.6937&lng=-17.4441&rayon=10
Authorization: Bearer {{access_token}}
```

**Réponse attendue** (200) :
```json
[
  {
    "pharmacie_id": 1,
    "medicament_id": 1,
    "quantite": 150,
    "nom_pharmacie": "Pharmacie du Plateau",
    "geo_point": {
      "lat": 14.6937,
      "lon": -17.4441
    },
    "distance_km": 0.05,
    "updated_at": "2026-06-16T10:35:00.000Z"
  }
]
```

> ✅ **Point de présentation** : 
> - **Elasticsearch** : recherche géographique optimisée (geo_distance).
> - **Index dénormalisé** : données de `stock` + `pharmacie` combinées pour performances.
> - **CQRS** : lecture séparée de l'écriture.

---

### **Phase 6 : Communication asynchrone — Vérifier RabbitMQ** (30 sec)

#### Test 6.1 : Accéder au management RabbitMQ
```
URL: http://localhost:8080/rabbitmq
User: pharma
Pass: (voir .env RABBITMQ_PASS)
```

**Vérifications** :
1. **Exchange** : `pharma.events` (type: topic)
2. **Queues** :
   - `recherche.indexation` (binding: `stock.modifie`, `pharmacie.maj`)
3. **Messages** : Voir historique des événements

> ✅ **Point de présentation** : Bus de messages centralisé pour la communication inter-services.

---

## 📊 Architecture testée (Résumé)

```
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway (Traefik)                    │
│                   http://localhost:8080                     │
└─────────────────────────────────────────────────────────────┘
         │                │                │                │
    ┌────▼────┐     ┌────▼─────┐    ┌────▼────┐     ┌────▼────┐
    │  auth   │     │referentiels│   │  stock  │     │recherche│
    │ (Laravel)│    │ (Laravel) │    │(Laravel)│     │(Node.js)│
    │ JWT + DB │    │PostGIS+Redis│  │Redis+Events│   │   ES    │
    └────┬────┘     └────┬──────┘    └────┬────┘     └────▲────┘
         │               │                │               │
         └───────────────┴────────────────┴───────────────┘
                         RabbitMQ Events
```

### Flux testé :
1. ✅ **Auth** : Register → Login → JWT (15 min)
2. ✅ **Referentiels** : Create Pharmacie → Émet `pharmacie.maj`
3. ✅ **Referentiels** : Create Médicament → Cache Redis
4. ✅ **Stock** : Update Stock → Émet `stock.modifie` → Notifications
5. ✅ **Recherche** : Consomme événements → Index Elasticsearch → Query géographique

---

## 🎬 Script de Présentation (5 minutes)

### **Minute 1 : Introduction**
> "Je vais démontrer la communication entre les 4 microservices de PharmaSN via Postman. Architecture simplifiée de 7→4 services avec Gateway unique."

**Action** : Exécuter les 4 healthchecks en parallèle (folder run).

---

### **Minute 2 : Authentification (Service 1)**
> "Service `auth` gère les comptes. JWT signé avec HMAC contenant le `pharmacie_id` pour le multi-tenancy."

**Actions** :
1. Register pharmacien
2. Login → Token copié automatiquement
3. GET /me → Valide le token

---

### **Minute 3 : Référentiels (Service 2)**
> "Service `referentiels` : pharmacies + médicaments fusionnés. PostGIS pour géolocalisation + Redis cache 1h."

**Actions** :
1. POST pharmacie → Point GPS stocké
2. POST médicament → Catalogue national
3. GET proximité → Recherche dans 5km

---

### **Minute 4 : Stock (Service 3) + Événements**
> "Service le plus chargé. Multi-tenancy avec global scope. Émet événements sur RabbitMQ."

**Actions** :
1. PUT stock → Quantité mise à jour
2. Montrer logs `recherche` → Consommation événement
3. GET stock → Cache 5 min

---

### **Minute 5 : Recherche (Service 4) + Conclusion**
> "Service `recherche` : Elasticsearch indexé en temps réel via RabbitMQ. CQRS : lecture optimisée."

**Actions** :
1. GET recherche → Résultat avec distance
2. Dashboard RabbitMQ → Exchange + queue
3. Conclusion : "4 services, 1 Gateway, communication sync + async, database-per-service respectée."

---

## 🔧 Dépannage

### Service ne répond pas
```bash
docker compose ps
docker compose logs <service> --tail=50
```

### Elasticsearch non prêt
```bash
curl http://localhost:9200/_cluster/health
docker compose restart recherche
```

### RabbitMQ non accessible
```bash
docker compose exec rabbitmq rabbitmq-diagnostics ping
```

### Token expiré (après 15 min)
```http
POST {{base_url}}/auth/refresh
Content-Type: application/json

{
  "refresh_token": "{{refresh_token}}"
}
```

---

## 📦 Collection Postman Exportée

Importer la collection JSON générée automatiquement :
```bash
# Générer la collection depuis ce guide
node scripts/generate-postman-collection.js
```

**Fichier** : `postman/PharmaSN_Tests.postman_collection.json`

---

## ✅ Checklist de Présentation

- [ ] Docker Compose démarré (`docker compose ps` → tous "healthy")
- [ ] Migrations exécutées (3 services Laravel)
- [ ] Postman ouvert avec collection importée
- [ ] Variables d'environnement configurées (`base_url`)
- [ ] Terminal avec logs `recherche` visible (`docker compose logs recherche -f`)
- [ ] RabbitMQ Management ouvert dans un onglet
- [ ] Ce guide imprimé ou sur écran secondaire

---

## 📖 Ressources

- **Architecture** : [CLAUDE.md](../CLAUDE.md)
- **Analyse refactorisation** : [ANALYSE_ARCHITECTURE.md](../ANALYSE_ARCHITECTURE.md)
- **Gateway config** : [gateway/traefik.yml](../gateway/traefik.yml)
- **Docker Compose** : [docker-compose.yml](../docker-compose.yml)

---

**Auteur** : PharmaSN Team  
**Version** : 1.0 (Architecture 4 services)  
**Date** : 2026-06-16
