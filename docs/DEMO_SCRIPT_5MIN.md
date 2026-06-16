# Script de Démo 5 Minutes — PharmaSN Microservices

## 🎬 Préparation (Avant la démo)

### 1. Démarrer l'infrastructure
```bash
cd /home/sysdiego/Documents/projet/gestion_pharmacie-api
docker compose up -d
docker compose ps  # Attendre que tous soient "healthy"
```

### 2. Exécuter les migrations
```bash
docker compose exec auth php artisan migrate:fresh
docker compose exec referentiels php artisan migrate:fresh
docker compose exec stock php artisan migrate:fresh
```

### 3. Configuration écrans
- **Écran 1** : Postman (collection PharmaSN chargée)
- **Écran 2** : Terminal avec logs recherche
  ```bash
  docker compose logs recherche -f
  ```
- **Onglet navigateur** : RabbitMQ Management
  ```
  http://localhost:8080/rabbitmq
  User: pharma
  Pass: (voir .env)
  ```

### 4. Architecture visible
Avoir le schéma sous les yeux :
```
Gateway (Traefik :8080)
    │
    ├── /auth         → Service Auth (Laravel + PostgreSQL)
    ├── /referentiels → Service Referentiels (Laravel + PostGIS + Redis)
    ├── /stock        → Service Stock (Laravel + PostgreSQL + Redis)
    └── /recherche    → Service Recherche (Node.js + Elasticsearch)
                            ↑
                        RabbitMQ (Events)
```

---

## ⏱️ Chronomètre — 5 Minutes

### **00:00 - 00:45 | Introduction + Healthchecks**

**Dire** :
> "Bonjour, je vais démontrer l'architecture microservices de PharmaSN. 4 services isolés communiquant via une API Gateway unique. Architecture simplifiée de 7 → 4 services. Commençons par vérifier que tout fonctionne."

**Action** :
1. Postman : Dossier "Phase 1 - Healthchecks"
2. Runner → Run folder (les 4 healthchecks en parallèle)
3. Montrer : 4/4 tests passés ✅

**Point clé** :
> "Les 4 services répondent via le même port 8080 grâce à Traefik qui route selon le préfixe d'URL."

---

### **00:45 - 01:30 | Service Auth — JWT + Multi-tenancy**

**Dire** :
> "Service Auth : gestion des comptes. Le JWT contient le `pharmacie_id` pour isoler les données — c'est la base du multi-tenancy."

**Actions** :
1. **2.1 - Inscription Pharmacien**
   - Envoyer la requête
   - Montrer la réponse : `access_token` + `refresh_token`
   - Console Postman : "Token enregistré"

2. **2.3 - Profil Utilisateur**
   - Montrer l'en-tête `Authorization: Bearer ...`
   - Réponse : `pharmacie_id: 1`

**Point clé** :
> "Token JWT signé avec HMAC. Durée 15 minutes. Chaque service valide localement — pas d'appel réseau vers Auth à chaque requête."

---

### **01:30 - 02:30 | Service Referentiels — PostGIS + Événements**

**Dire** :
> "Service Referentiels : pharmacies et médicaments fusionnés. PostGIS pour géolocalisation, Redis pour cache 1h."

**Actions** :
1. **3.1 - Créer Pharmacie**
   - Montrer le body : `lat`, `lng`, horaires
   - Envoyer
   - Console : "Pharmacie créée, ID: 1"
   - Console : "Événement 'pharmacie.maj' émis sur RabbitMQ"

2. **3.5 - Créer Médicament**
   - Body : DCI "Paracétamol", code CIP
   - Console : "Médicament créé, ID: 1"

3. **3.4 - Recherche Proximité**
   - Query params : `lat=14.6937&lng=-17.4441&rayon=5`
   - Réponse : pharmacie + `distance_km: 0.05`

**Point clé** :
> "PostGIS calcule la distance géographique en temps réel. La pharmacie créée a émis un événement — le service Recherche l'écoute."

---

### **02:30 - 03:30 | Service Stock — Multi-tenancy + Événements**

**Dire** :
> "Service Stock : le plus chargé. Multi-tenancy avec global scope Laravel. Notifications intégrées."

**Actions** :
1. **Passer sur le terminal "logs recherche"**
   - Montrer qu'il attend des événements

2. **4.1 - Mettre à Jour Stock**
   - Body : `quantite: 150`, `prix_unitaire: 2500`
   - Envoyer
   - Console Postman : "Événement 'stock.modifie' émis"

3. **Basculer sur terminal logs**
   - Apparaît : `[Event] stock.modifie { pharmacie_id: 1, medicament_id: 1, quantite: 150 }`
   - Puis : `[ES] Stock indexé: 1_1`

**Point clé** :
> "Communication asynchrone. Le service Stock ne connaît pas Recherche. Il publie sur RabbitMQ, Recherche consomme et indexe dans Elasticsearch automatiquement."

**Bonus** :
- Montrer RabbitMQ Management → Exchange `pharma.events` → Queue `recherche.indexation`

---

### **03:30 - 04:30 | Service Recherche — Elasticsearch + CQRS**

**Dire** :
> "Service Recherche : Elasticsearch pour recherche géographique optimisée. Index dénormalisé mis à jour en temps réel via événements."

**Actions** :
1. **Attendre 5 secondes** (pour être sûr de l'indexation)

2. **5.1 - Rechercher Pharmacie avec Stock**
   - Query : `medicament_id=1&lat=14.6937&lng=-17.4441&rayon=10`
   - Envoyer
   - Réponse :
     ```json
     {
       "pharmacie_id": 1,
       "medicament_id": 1,
       "quantite": 150,
       "nom_pharmacie": "Pharmacie du Plateau",
       "geo_point": { "lat": 14.6937, "lon": -17.4441 },
       "distance_km": 0.05
     }
     ```
   - Console : "Plus proche: Pharmacie du Plateau - 0.05 km"

**Point clé** :
> "Pattern CQRS : écriture dans Stock (PostgreSQL), lecture optimisée dans Recherche (Elasticsearch). Un seul appel retourne pharmacie + stock + distance."

---

### **04:30 - 05:00 | Conclusion + Architecture**

**Dire** :
> "Récapitulatif : 4 services, 1 Gateway, communication synchrone (REST) et asynchrone (RabbitMQ), database-per-service respectée."

**Montrer** :
1. **Architecture testée** :
   ```
   ✅ Auth : JWT + multi-tenancy
   ✅ Referentiels : PostGIS + Redis + événements
   ✅ Stock : Global scope + RabbitMQ publisher + notifications
   ✅ Recherche : Elasticsearch + RabbitMQ consumer + CQRS
   ```

2. **Bénéfices** :
   - Isolation des services (base de données séparées)
   - Scaling indépendant possible (Stock haute charge)
   - Événements asynchrones pour découplage
   - Stack différentes selon besoin (Laravel vs Node.js)

**Point final** :
> "Architecture simplifiée de 7 → 4 services. Même fonctionnalités, 40% moins de containers, latence réduite. Questions ?"

---

## 📊 Checklist Finale

Avant de commencer :
- [ ] Docker Compose démarré (tous "healthy")
- [ ] Migrations exécutées (3 services Laravel)
- [ ] Postman collection + environment importés
- [ ] Terminal logs `recherche` ouvert
- [ ] RabbitMQ Management accessible
- [ ] Ce script imprimé ou sur écran secondaire
- [ ] Chronomètre lancé

---

## 🔧 Plan B (En cas de problème)

### Service ne répond pas
```bash
docker compose restart <service>
docker compose logs <service> --tail=50
```

### Elasticsearch lent
```bash
curl http://localhost:9200/_cluster/health
# Si yellow/red : attendre 30 sec puis réessayer
```

### Token expiré (> 15 min)
- Exécuter **2.4 - Refresh Token**
- Ou re-login avec **2.2**

### Événement non consommé
```bash
# Redémarrer le consumer
docker compose restart recherche
# Vérifier RabbitMQ Management → Queue messages
```

---

## 🎯 Messages Clés à Retenir

1. **Gateway unique** : Point d'entrée centralisé (Traefik)
2. **Database-per-service** : Chaque service a sa base
3. **Communication mixte** : REST (sync) + RabbitMQ (async)
4. **Multi-tenancy** : JWT contient `pharmacie_id` → isolation automatique
5. **Événements** : Stock publie → Recherche indexe (découplage)
6. **CQRS** : Écriture (Stock) séparée lecture (Recherche/Elasticsearch)
7. **Simplification** : 7 → 4 services sans perte de fonctionnalités

---

**Temps total** : 5 minutes  
**Requêtes Postman** : 10-12  
**Services testés** : 4/4  
**Patterns démontrés** : JWT, Multi-tenancy, PostGIS, Events, CQRS, Gateway

Bonne démo ! 🚀
