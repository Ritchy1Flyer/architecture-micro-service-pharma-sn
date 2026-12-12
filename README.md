# PharmaSN : Architecture Microservices

Plateforme distribuée de recherche et de suivi de disponibilité des médicaments en pharmacie au Sénégal, conçue selon une architecture **microservices (4 services)** orchestrée par **Docker Compose**, **Traefik**, **RabbitMQ** et **Elasticsearch**.

---

## Architecture

| Composant | Rôle | Stack |
| :--- | :--- | :--- |
| **API Gateway (`gateway`)** | Routage HTTP et exposition unifiée (`:8080`, dashboard `:8081`) | Traefik v2.11 |
| **Bus événementiel (`rabbitmq`)** | Communication asynchrone entre microservices | RabbitMQ 3.13 |
| **Moteur de recherche (`elasticsearch`)** | Recherche géolocalisée et plein texte (pattern CQRS) | Elasticsearch 8.15 |
| **Service `auth`** | Gestion des comptes, rôles et authentification JWT | PHP / Laravel, PostgreSQL |
| **Service `referentiels`** | Référentiel des pharmacies (géolocalisation) et catalogue médicaments | PHP / Laravel, PostGIS, Redis |
| **Service `stock`** | Disponibilité temps réel par officine et notifications | PHP / Laravel, Redis |
| **Service `recherche`** | Index dénormalisé et requêtes utilisateurs haute fréquence | Node.js, Elasticsearch |

Pour les choix de découpage (passage de 7 à 4 services et justification DDD/CQRS), consultez [`ANALYSE_ARCHITECTURE.md`](./ANALYSE_ARCHITECTURE.md).
La référence complète des endpoints est disponible dans [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md) et la collection [`postman/`](./postman/).

---

## Démarrage rapide

### Prérequis
* **Docker** et **Docker Compose**

### Lancement
```bash
git clone https://github.com/Ritchy1Flyer/architecture-micro-service-pharma-sn.git
cd architecture-micro-service-pharma-sn
cp .env.example .env
# Renseignez vos secrets (JWT_SECRET, mots de passe DB et RabbitMQ) dans .env
docker compose up -d --build
```

### Accès locaux
* **API Gateway (Traefik) :** `http://localhost:8080`
* **Dashboard Traefik :** `http://localhost:8081`
* **Interface RabbitMQ :** `http://localhost:8080/rabbitmq`
