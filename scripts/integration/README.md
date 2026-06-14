# Scripts integration — Import CSV standalone

Scripts Python autonomes pour import CSV → API PharmaSN. À exécuter via **cron** ou **Kubernetes CronJob**.

## Installation

```bash
pip install -r requirements.txt
```

## Usage

### Import stocks

```bash
python import_csv_stocks.py data/stocks.csv <JWT_TOKEN_PHARMACIEN>
```

Format CSV attendu :
```csv
medicament_id,quantite,prix_unitaire
1,50,2500
2,120,1800
```

### Import médicaments

```bash
python import_csv_medicaments.py data/medicaments.csv <JWT_TOKEN_ADMIN>
```

Format CSV attendu :
```csv
dci,nom_commercial,dosage,forme,categorie,code_cip,description
Paracétamol,Doliprane,500mg,Comprimé,Antalgique,3400930001234,Contre douleur et fièvre
```

## Scheduling

### Crontab

```cron
# Import stocks toutes les 6h
0 */6 * * * cd /path/to/scripts/integration && python import_csv_stocks.py /data/stocks.csv $JWT_TOKEN
```

### Kubernetes CronJob

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: import-stocks
spec:
  schedule: "0 */6 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: import
            image: python:3.11-slim
            command: ["python", "/scripts/import_csv_stocks.py", "/data/stocks.csv"]
            env:
            - name: JWT_TOKEN
              valueFrom:
                secretKeyRef:
                  name: pharma-secrets
                  key: integration-jwt-token
            volumeMounts:
            - name: scripts
              mountPath: /scripts
            - name: data
              mountPath: /data
          volumes:
          - name: scripts
            configMap:
              name: integration-scripts
          - name: data
            persistentVolumeClaim:
              claimName: pharma-data
          restartPolicy: OnFailure
```

## Variables d'environnement

- `STOCK_API_URL` : URL API stock (défaut: `http://localhost:8080/stock`)
- `CATALOGUE_API_URL` : URL API catalogue (défaut: `http://localhost:8080/referentiels/medicaments`)

## Adaptateurs API externes

Pour connecter une pharmacie avec API existante, créer un adaptateur spécifique :

```python
# adapters/pharmacie_xyz.py
def sync_from_pharmacie_xyz():
    """Anti-corruption layer pour API externe."""
    external_data = requests.get('https://pharmacie-xyz.sn/api/stocks')
    
    # Transformation vers notre format
    for item in external_data.json():
        our_format = {
            'quantite': item['stock_quantity'],  # mapping
            'prix_unitaire': item['price']
        }
        # Appel API stock PharmaSN
        ...
```
