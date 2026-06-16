# Collections Postman — PharmaSN

## 📦 Contenu

- **`PharmaSN_Tests.postman_collection.json`** : Collection complète de tests (50+ requêtes)
- **`PharmaSN.postman_environment.json`** : Variables d'environnement (base_url, tokens)

---

## 🚀 Import dans Postman

### Méthode 1 : Interface graphique

1. Ouvrir Postman
2. **Collections** → Import → Upload files
3. Sélectionner `PharmaSN_Tests.postman_collection.json`
4. **Environments** → Import → Upload files
5. Sélectionner `PharmaSN.postman_environment.json`
6. Activer l'environnement "PharmaSN Local" (coin supérieur droit)

### Méthode 2 : Ligne de commande (Newman)

```bash
# Installer Newman
npm install -g newman

# Exécuter toute la collection
newman run PharmaSN_Tests.postman_collection.json \
  -e PharmaSN.postman_environment.json \
  --delay-request 500

# Exécuter un dossier spécifique
newman run PharmaSN_Tests.postman_collection.json \
  -e PharmaSN.postman_environment.json \
  --folder "Phase 1 - Healthchecks"
```

---

## 🎯 Structure de la Collection

### Phase 1 : Healthchecks (4 requêtes)
Vérifier que les 4 services répondent via la Gateway.

### Phase 2 : Authentification (5 requêtes)
- Inscription pharmacien
- Login
- Profil (protected)
- Refresh token
- Logout

### Phase 3 : Référentiels (7 requêtes)
- CRUD Pharmacies (PostGIS)
- CRUD Médicaments (cache Redis)
- Recherche proximité

### Phase 4 : Stock (3 requêtes)
- Mise à jour stock (multi-tenancy)
- Liste stock (cache 5 min)
- Test notifications

### Phase 5 : Recherche (2 requêtes)
- Recherche géographique Elasticsearch
- Test différents rayons

### Scénario Complet : Bout en bout
Workflow guidé pour exécuter les étapes dans l'ordre.

---

## ⚙️ Variables d'Environnement

| Variable | Description | Auto-remplie |
|---|---|---|
| `base_url` | URL Gateway (défaut: http://localhost:8080) | Non |
| `access_token` | JWT access token (TTL 15 min) | Oui (après login) |
| `refresh_token` | Refresh token (TTL 30 jours) | Oui (après login) |
| `pharmacie_id` | ID pharmacie créée | Oui (après création) |
| `medicament_id` | ID médicament créé | Oui (après création) |

Les variables marquées "Auto-remplie" sont définies par les scripts Postman (onglet Tests).

---

## 🧪 Tests Automatisés

Chaque requête contient des tests automatiques (onglet Tests) :

```javascript
// Exemple : test status code + sauvegarde token
pm.test("Status code is 201", function () {
    pm.response.to.have.status(201);
});

pm.test("Access token saved", function () {
    const response = pm.response.json();
    pm.expect(response.access_token).to.be.a('string');
    pm.environment.set("access_token", response.access_token);
});
```

**Voir les résultats** : Onglet "Test Results" après chaque requête.

---

## 📖 Utilisation Recommandée

### 1. Première fois (Setup complet)

```bash
# Démarrer infrastructure
cd /home/sysdiego/Documents/projet/gestion_pharmacie-api
docker compose up -d

# Migrations
docker compose exec auth php artisan migrate:fresh
docker compose exec referentiels php artisan migrate:fresh
docker compose exec stock php artisan migrate:fresh
```

**Dans Postman** :
1. Phase 1 → Runner (vérifier healthchecks)
2. Phase 2 → 2.1 Register (crée utilisateur + sauvegarde token)
3. Phase 3 → 3.1 + 3.5 (crée pharmacie + médicament)
4. Phase 4 → 4.1 (met à jour stock → émet événement)
5. **Attendre 15 secondes** (indexation Elasticsearch)
6. Phase 5 → 5.1 (recherche disponibilité)

### 2. Tests quotidiens (Déjà setup)

Si les données existent déjà :
1. Phase 2 → 2.2 Login (obtenir nouveau token)
2. Exécuter les tests souhaités

### 3. Démo 5 minutes

Suivre le script : [`../docs/DEMO_SCRIPT_5MIN.md`](../docs/DEMO_SCRIPT_5MIN.md)

---

## 🔍 Troubleshooting

### Erreur 401 Unauthorized
```
Cause : Token expiré (> 15 min)
Solution : Exécuter "2.4 - Refresh Token" ou re-login "2.2"
```

### Erreur 404 Not Found
```
Cause : Variable {{pharmacie_id}} ou {{medicament_id}} vide
Solution : Exécuter d'abord 3.1 (pharmacie) et 3.5 (médicament)
```

### Recherche retourne []
```
Cause : Elasticsearch pas encore indexé
Solution : Attendre 10-15 sec après mise à jour stock (4.1)
         Vérifier logs : docker compose logs recherche -f
```

### Service ne répond pas
```bash
# Vérifier statut
docker compose ps

# Redémarrer un service
docker compose restart auth

# Logs
docker compose logs auth --tail=50
```

---

## 🧩 Extension de la Collection

### Ajouter une nouvelle requête

1. Créer la requête dans Postman
2. Ajouter des tests (onglet Tests) :
   ```javascript
   pm.test("Status OK", () => {
       pm.response.to.have.status(200);
   });
   ```
3. Exporter la collection mise à jour

### Ajouter une variable

1. Environments → PharmaSN Local → Add variable
2. Utiliser dans requêtes : `{{ma_variable}}`
3. Sauvegarder via script :
   ```javascript
   pm.environment.set("ma_variable", valeur);
   ```

---

## 📊 Tests de Performance (Newman)

### Test de charge basique

```bash
# 10 itérations
newman run PharmaSN_Tests.postman_collection.json \
  -e PharmaSN.postman_environment.json \
  -n 10 \
  --delay-request 200

# Avec rapport HTML
newman run PharmaSN_Tests.postman_collection.json \
  -e PharmaSN.postman_environment.json \
  -n 10 \
  --reporters cli,html \
  --reporter-html-export report.html
```

### CI/CD Integration

```yaml
# Exemple GitLab CI
test:postman:
  stage: test
  image: postman/newman:alpine
  script:
    - newman run postman/PharmaSN_Tests.postman_collection.json \
        -e postman/PharmaSN.postman_environment.json \
        --bail
```

---

## 📚 Ressources

- **Guide complet** : [`../docs/GUIDE_TESTS_POSTMAN.md`](../docs/GUIDE_TESTS_POSTMAN.md)
- **Script démo 5 min** : [`../docs/DEMO_SCRIPT_5MIN.md`](../docs/DEMO_SCRIPT_5MIN.md)
- **Architecture** : [`../CLAUDE.md`](../CLAUDE.md)
- **Newman docs** : https://learning.postman.com/docs/running-collections/using-newman-cli/

---

## 🎓 Apprendre avec la Collection

### Patterns démontrés

1. **JWT Authentication** : Phase 2
2. **Bearer Token** : Toutes les requêtes protégées
3. **Multi-tenancy** : Phase 4 (pharmacie_id extrait du JWT)
4. **PostGIS** : Phase 3.4 (recherche proximité)
5. **Event-Driven** : Phase 4.1 (stock) → Phase 5.1 (recherche)
6. **Cache Redis** : Phase 3.6 (médicaments cache 1h)
7. **CQRS** : Stock (écriture) vs Recherche (lecture optimisée)
8. **API Gateway** : Toutes les routes via :8080

---

**Maintenu par** : PharmaSN Team  
**Version** : 1.0  
**Dernière mise à jour** : 2026-06-16
