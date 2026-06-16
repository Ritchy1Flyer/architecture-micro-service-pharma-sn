# API PharmaSN - Documentation Frontend

Documentation complète de l'API PharmaSN pour le développement frontend.

## 📋 Table des matières

- [Informations générales](#informations-générales)
- [Service Référentiels](#service-référentiels)
- [Service Stock](#service-stock)
- [Service Recherche](#service-recherche)
- [Modèles de données](#modèles-de-données)
- [Codes d'erreur](#codes-derreur)

---

## Informations générales

### URL de base

```
http://localhost:8080
```

### Format des données

- **Content-Type**: `application/json`
- **Encodage**: UTF-8
- Toutes les dates sont au format ISO 8601 : `2026-06-16T15:00:00+00:00`

### Authentification (TODO)

> ⚠️ **En développement** : L'authentification JWT n'est pas encore activée.
> 
> Pour l'instant, utilisez le header temporaire :
> ```
> X-Pharmacie-ID: 1
> ```

Une fois JWT activé :
```
Authorization: Bearer <token>
```

---

## Service Référentiels

Gestion des pharmacies et du catalogue de médicaments.

### 🏥 Pharmacies

#### Lister les pharmacies

```http
GET /referentiels/pharmacies
```

**Réponse (200)**
```json
[
  {
    "id": 1,
    "nom": "Pharmacie du Plateau",
    "adresse": "Avenue Léopold Sédar Senghor, Dakar",
    "telephone": "+221 33 123 45 67",
    "email": "plateau@pharma.sn",
    "horaires": {
      "lundi": "08:00-20:00",
      "mardi": "08:00-20:00",
      "mercredi": "08:00-20:00",
      "jeudi": "08:00-20:00",
      "vendredi": "08:00-20:00",
      "samedi": "09:00-18:00",
      "dimanche": "fermé"
    },
    "statut_verification": "en_attente",
    "actif": true,
    "point": {
      "lat": 14.6937,
      "lng": -17.4441
    },
    "created_at": "2026-06-16T14:23:04+00:00",
    "updated_at": "2026-06-16T14:23:04+00:00"
  }
]
```

---

#### Récupérer une pharmacie

```http
GET /referentiels/pharmacies/{id}
```

**Paramètres**
- `id` (integer, requis) : ID de la pharmacie

**Réponse (200)** : Objet pharmacie (voir format ci-dessus)

---

#### Recherche par proximité

```http
GET /referentiels/pharmacies/proximite
```

**Query Parameters**
- `lat` (float, requis) : Latitude
- `lng` (float, requis) : Longitude  
- `rayon` (float, optionnel) : Rayon de recherche en km (défaut: 10)

**Exemple**
```http
GET /referentiels/pharmacies/proximite?lat=14.6937&lng=-17.4441&rayon=5
```

**Réponse (200)**
```json
[
  {
    "pharmacie": {
      "id": 1,
      "nom": "Pharmacie du Plateau",
      "adresse": "Avenue Léopold Sédar Senghor, Dakar",
      "telephone": "+221 33 123 45 67",
      "email": "plateau@pharma.sn",
      "point": {
        "lat": 14.6937,
        "lng": -17.4441
      }
    },
    "distance_km": 0
  },
  {
    "pharmacie": { ... },
    "distance_km": 3.6
  }
]
```

---

#### Créer une pharmacie

```http
POST /referentiels/pharmacies
```

**Body (JSON)**
```json
{
  "nom": "Pharmacie Exemple",
  "adresse": "Adresse complète",
  "telephone": "+221 33 XXX XX XX",
  "email": "contact@exemple.sn",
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
  },
  "actif": true
}
```

**Format alternatif pour horaires** (également supporté)
```json
{
  "horaires": [
    {"jour": "lundi", "ouverture": "08:00", "fermeture": "20:00"},
    {"jour": "mardi", "ouverture": "08:00", "fermeture": "20:00"}
  ]
}
```

**Champs obligatoires**
- `nom`, `adresse`, `telephone`, `lat`, `lng`

**Champs optionnels**
- `email`, `horaires`, `actif`

**Réponse (201)** : Objet pharmacie créée

---

#### Mettre à jour une pharmacie

```http
PUT /referentiels/pharmacies/{id}
```

**Body** : Mêmes champs que la création (tous optionnels pour mise à jour partielle)

**Réponse (200)** : Objet pharmacie mise à jour

---

### 💊 Médicaments

#### Lister les médicaments

```http
GET /referentiels/medicaments
```

**Réponse (200)**
```json
[
  {
    "id": 1,
    "dci": "Paracétamol",
    "nom_commercial": "Doliprane",
    "dosage": "500mg",
    "forme": "Comprimé",
    "categorie": "Antalgique",
    "code_cip": "3400930000000",
    "description": "Médicament contre la douleur et la fièvre",
    "actif": true,
    "created_at": "2026-06-16T14:40:44+00:00",
    "updated_at": "2026-06-16T14:40:44+00:00"
  }
]
```

---

#### Récupérer un médicament

```http
GET /referentiels/medicaments/{id}
```

**Paramètres**
- `id` (integer, requis) : ID du médicament

**Réponse (200)** : Objet médicament

---

#### Rechercher des médicaments

```http
GET /referentiels/medicaments/recherche
```

**Query Parameters**
- `q` (string, requis) : Terme de recherche (min 2 caractères)
- `categorie` (string, optionnel) : Filtrer par catégorie

**Exemple**
```http
GET /referentiels/medicaments/recherche?q=paracetamol&categorie=antalgique
```

**Notes**
- Recherche insensible à la casse
- Recherche insensible aux accents (`paracetamol` trouve `Paracétamol`)
- Recherche dans : DCI, nom commercial, catégorie

**Réponse (200)** : Tableau de médicaments

---

#### Créer un médicament

```http
POST /referentiels/medicaments
```

**Body (JSON)**
```json
{
  "dci": "Ibuprofène",
  "nom_commercial": "Advil",
  "dosage": "400mg",
  "forme": "Comprimé",
  "categorie": "Anti-inflammatoire",
  "code_cip": "3400930000001",
  "description": "Anti-inflammatoire non stéroïdien",
  "actif": true
}
```

**Champs obligatoires**
- `dci`

**Champs optionnels**
- `nom_commercial`, `dosage`, `forme`, `categorie`, `code_cip`, `description`, `actif`

**⚠️ Contraintes**
- Le `code_cip` doit être unique (erreur 422 si doublon)

**Réponse (201)** : Objet médicament créé

---

#### Mettre à jour un médicament

```http
PUT /referentiels/medicaments/{id}
```

**Body** : Mêmes champs que la création (tous optionnels)

**Réponse (200)** : Objet médicament mis à jour

---

## Service Stock

Gestion des stocks et disponibilités par pharmacie.

### 📦 Stocks

#### Lister les stocks d'une pharmacie

```http
GET /stock
```

**Headers**
```
X-Pharmacie-ID: 1
```

**Réponse (200)**
```json
[
  {
    "id": 1,
    "pharmacie_id": 1,
    "medicament_id": 1,
    "quantite": 50,
    "prix_unitaire": "1500.00",
    "created_at": "2026-06-16T14:58:31.000000Z",
    "updated_at": "2026-06-16T14:58:31.000000Z"
  },
  {
    "id": 2,
    "pharmacie_id": 1,
    "medicament_id": 2,
    "quantite": 30,
    "prix_unitaire": "800.00",
    "created_at": "2026-06-16T14:58:35.000000Z",
    "updated_at": "2026-06-16T14:58:35.000000Z"
  }
]
```

---

#### Récupérer un stock spécifique

```http
GET /stock/{medicament_id}
```

**Headers**
```
X-Pharmacie-ID: 1
```

**Paramètres**
- `medicament_id` (integer, requis) : ID du médicament

**Réponse (200)** : Objet stock

**Réponse (404)** si stock non trouvé
```json
{
  "message": "Stock non trouvé pour ce médicament",
  "pharmacie_id": 1,
  "medicament_id": 99
}
```

---

#### Créer ou mettre à jour un stock

```http
PUT /stock/{medicament_id}
```

**Headers**
```
X-Pharmacie-ID: 1
```

**Body (JSON)**
```json
{
  "quantite": 50,
  "prix_unitaire": 1500
}
```

**Champs obligatoires**
- `quantite` (integer >= 0)

**Champs optionnels**
- `prix_unitaire` (decimal >= 0)

**Comportement**
- Si le stock existe : mise à jour
- Si le stock n'existe pas : création
- Publie un événement `stock.modifie` sur RabbitMQ
- Invalide le cache

**Réponse (200)** : Objet stock créé/mis à jour

---

## Service Recherche

Recherche géolocalisée de disponibilité de médicaments.

### 🔍 Recherche de disponibilité

```http
GET /recherche
```

**Query Parameters**
- `medicament_id` (integer, requis) : ID du médicament recherché
- `lat` (float, requis) : Latitude de l'utilisateur
- `lng` (float, requis) : Longitude de l'utilisateur
- `rayon` (float, optionnel) : Rayon de recherche en km (défaut: 10)

**Exemple**
```http
GET /recherche?medicament_id=1&lat=14.6937&lng=-17.4441&rayon=10
```

**Réponse (200)**
```json
[
  {
    "pharmacie_id": 1,
    "medicament_id": 1,
    "quantite": 50,
    "nom_pharmacie": "Pharmacie du Plateau",
    "geo_point": {
      "lat": 14.6937,
      "lon": -17.4441
    },
    "updated_at": "2026-06-16T15:00:00.000Z",
    "distance_km": 0
  },
  {
    "pharmacie_id": 2,
    "medicament_id": 1,
    "quantite": 30,
    "nom_pharmacie": "Pharmacie Point E",
    "geo_point": {
      "lat": 14.7167,
      "lon": -17.4677
    },
    "updated_at": "2026-06-16T14:55:00.000Z",
    "distance_km": 3.6
  }
]
```

**Notes**
- Les résultats sont triés par distance (plus proche en premier)
- Seuls les stocks avec `quantite > 0` sont retournés
- Les pharmacies sont dans le rayon spécifié

---

## Modèles de données

### Pharmacie

| Champ | Type | Description |
|-------|------|-------------|
| id | integer | Identifiant unique |
| nom | string | Nom de la pharmacie |
| adresse | string | Adresse complète |
| telephone | string | Numéro de téléphone |
| email | string\|null | Email de contact |
| horaires | object\|null | Horaires d'ouverture (format clé-valeur) |
| statut_verification | enum | `en_attente`, `verifie`, `refuse` |
| actif | boolean | Pharmacie active ou non |
| point | object | Coordonnées GPS : `{lat, lng}` |
| created_at | datetime | Date de création |
| updated_at | datetime | Dernière mise à jour |

### Médicament

| Champ | Type | Description |
|-------|------|-------------|
| id | integer | Identifiant unique |
| dci | string | Dénomination Commune Internationale |
| nom_commercial | string\|null | Nom commercial |
| dosage | string\|null | Dosage (ex: "500mg") |
| forme | string\|null | Forme galénique (comprimé, sirop, etc.) |
| categorie | string\|null | Catégorie thérapeutique |
| code_cip | string\|null | Code CIP unique |
| description | string\|null | Description |
| actif | boolean | Médicament actif ou non |
| created_at | datetime | Date de création |
| updated_at | datetime | Dernière mise à jour |

### Stock

| Champ | Type | Description |
|-------|------|-------------|
| id | integer | Identifiant unique |
| pharmacie_id | integer | ID de la pharmacie |
| medicament_id | integer | ID du médicament |
| quantite | integer | Quantité en stock |
| prix_unitaire | decimal\|null | Prix unitaire en FCFA |
| created_at | datetime | Date de création |
| updated_at | datetime | Dernière mise à jour |

**Contrainte** : Un couple `(pharmacie_id, medicament_id)` est unique

---

## Codes d'erreur

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Succès |
| 201 | Ressource créée |
| 400 | Requête invalide (paramètres manquants ou invalides) |
| 401 | Non authentifié (token manquant ou invalide) |
| 404 | Ressource non trouvée |
| 422 | Erreur de validation (champs invalides) |
| 500 | Erreur serveur |

### Format des erreurs de validation (422)

```json
{
  "message": "The nom field is required. (and 2 more errors)",
  "errors": {
    "nom": ["Le nom de la pharmacie est obligatoire."],
    "lat": ["La latitude est obligatoire."],
    "lng": ["La longitude est obligatoire."]
  }
}
```

### Format des erreurs générales

```json
{
  "message": "Description de l'erreur",
  "error": "Code d'erreur optionnel"
}
```

---

## Exemples de flux frontend

### 1. Recherche de médicament disponible près de l'utilisateur

```javascript
// 1. Obtenir la position de l'utilisateur
navigator.geolocation.getCurrentPosition(async (position) => {
  const { latitude, longitude } = position.coords;
  
  // 2. Rechercher le médicament souhaité
  const searchResponse = await fetch(
    `/referentiels/medicaments/recherche?q=paracetamol`
  );
  const medicaments = await searchResponse.json();
  const medicamentId = medicaments[0].id;
  
  // 3. Trouver les pharmacies avec ce médicament
  const rechercheResponse = await fetch(
    `/recherche?medicament_id=${medicamentId}&lat=${latitude}&lng=${longitude}&rayon=10`
  );
  const pharmacies = await rechercheResponse.json();
  
  // 4. Afficher les résultats triés par distance
  pharmacies.forEach(result => {
    console.log(`${result.nom_pharmacie} - ${result.distance_km} km - ${result.quantite} en stock`);
  });
});
```

### 2. Mise à jour du stock par un pharmacien

```javascript
// Headers avec identification pharmacie
const headers = {
  'Content-Type': 'application/json',
  'X-Pharmacie-ID': '1'  // TODO: remplacer par JWT
};

// Mettre à jour le stock
const response = await fetch(`/stock/1`, {
  method: 'PUT',
  headers,
  body: JSON.stringify({
    quantite: 50,
    prix_unitaire: 1500
  })
});

const stock = await response.json();
console.log('Stock mis à jour:', stock);
```

### 3. Afficher les pharmacies à proximité

```javascript
// Obtenir position utilisateur
const position = await getCurrentPosition();

// Rechercher pharmacies proches
const response = await fetch(
  `/referentiels/pharmacies/proximite?lat=${position.lat}&lng=${position.lng}&rayon=5`
);

const results = await response.json();

// Afficher sur une carte
results.forEach(result => {
  const marker = addMarkerToMap(
    result.pharmacie.point.lat,
    result.pharmacie.point.lng,
    result.pharmacie.nom,
    `${result.distance_km} km`
  );
});
```

---

## Architecture et événements

### Architecture microservices

L'API est composée de 4 services :

1. **referentiels** : Pharmacies + Médicaments (Laravel + PostgreSQL + PostGIS)
2. **stock** : Disponibilités + Notifications (Laravel + PostgreSQL + Redis)
3. **recherche** : Recherche géolocalisée (Node.js + Elasticsearch)
4. **Gateway** : Traefik (point d'entrée unique)

### Événements RabbitMQ

Les services communiquent via des événements asynchrones :

**Événements publiés :**
- `pharmacie.maj` : Pharmacie créée/modifiée → réindexation dans Elasticsearch
- `stock.modifie` : Stock mis à jour → réindexation dans Elasticsearch

**Consommateurs :**
- Service **recherche** écoute les deux événements pour maintenir l'index Elasticsearch à jour

---

## Points d'attention pour le frontend

### ⚠️ Temporaire

1. **Authentification** : Utilisez `X-Pharmacie-ID: 1` en attendant JWT
2. **CORS** : Configuré pour accepter toutes les origines en dev
3. **Cache** : Les médicaments sont cachés 1h, les stocks 5 min

### ✅ Prêt pour production

1. **Validation** : Tous les endpoints valident les données entrantes
2. **Géolocalisation** : PostGIS pour calculs précis de distance
3. **Performance** : Cache Redis + Elasticsearch pour recherches rapides
4. **Événements** : Architecture asynchrone pour scalabilité

---

## Support et contact

Pour toute question ou problème :
- Documentation technique : `/CLAUDE.md` (racine projet)
- Architecture : `/ANALYSE_ARCHITECTURE.md`
- Issues : GitHub (à configurer)

---

**Version** : 1.0.0  
**Dernière mise à jour** : 16 juin 2026
