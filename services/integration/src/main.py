#!/usr/bin/env python3
"""
Service integration PharmaSN
- Import CSV stocks/médicaments
- Adaptateurs API externes pharmacies
- Scheduling périodique
"""

import os
import time
import pandas as pd
import requests
import schedule
from pathlib import Path

STOCK_API = os.getenv('STOCK_API_URL', 'http://stock:8000/stock')
CATALOGUE_API = os.getenv('CATALOGUE_API_URL', 'http://catalogue:8000/medicaments')
JWT_TOKEN = os.getenv('JWT_TOKEN', '')  # Token admin pour les imports
DATA_DIR = Path('/app/data')

def import_csv_stocks():
    """Importe les stocks depuis CSV vers l'API stock."""
    csv_path = DATA_DIR / 'import_stocks.csv'
    if not csv_path.exists():
        print(f"[INFO] Pas de fichier {csv_path}")
        return

    print(f"[CSV] Lecture {csv_path}...")
    df = pd.read_csv(csv_path)

    headers = {'Authorization': f'Bearer {JWT_TOKEN}'}
    success = 0
    errors = 0

    for _, row in df.iterrows():
        try:
            payload = {
                'quantite': int(row['quantite']),
                'prix_unitaire': float(row.get('prix_unitaire', 0))
            }
            medicament_id = int(row['medicament_id'])

            resp = requests.put(
                f"{STOCK_API}/{medicament_id}",
                json=payload,
                headers=headers,
                timeout=10
            )
            resp.raise_for_status()
            success += 1
        except Exception as e:
            print(f"[ERREUR] Ligne {row.to_dict()}: {e}")
            errors += 1

    print(f"[CSV] Import terminé : {success} OK, {errors} erreurs")

def import_csv_medicaments():
    """Importe les médicaments depuis CSV vers l'API catalogue."""
    csv_path = DATA_DIR / 'import_medicaments.csv'
    if not csv_path.exists():
        print(f"[INFO] Pas de fichier {csv_path}")
        return

    print(f"[CSV] Lecture {csv_path}...")
    df = pd.read_csv(csv_path)

    headers = {'Authorization': f'Bearer {JWT_TOKEN}'}
    success = 0
    errors = 0

    for _, row in df.iterrows():
        try:
            payload = {
                'dci': row['dci'],
                'nom_commercial': row.get('nom_commercial'),
                'dosage': row['dosage'],
                'forme': row['forme'],
                'categorie': row.get('categorie'),
                'code_cip': row.get('code_cip'),
                'description': row.get('description')
            }

            resp = requests.post(
                CATALOGUE_API,
                json=payload,
                headers=headers,
                timeout=10
            )
            resp.raise_for_status()
            success += 1
        except Exception as e:
            print(f"[ERREUR] Ligne {row.to_dict()}: {e}")
            errors += 1

    print(f"[CSV] Import terminé : {success} OK, {errors} erreurs")

def sync_external_api():
    """
    Adaptateur pour API externe d'une pharmacie.
    Exemple : récupère stocks depuis leur système et pousse vers notre API.
    """
    print("[API] Sync API externes (placeholder)")
    # TODO: implémenter adaptateurs spécifiques par pharmacie

def run_scheduler():
    """Scheduler périodique pour les imports."""
    print("[Scheduler] Démarrage...")

    # Import CSV toutes les 6h
    schedule.every(6).hours.do(import_csv_stocks)
    schedule.every(6).hours.do(import_csv_medicaments)

    # Sync API externes toutes les heures
    schedule.every().hour.do(sync_external_api)

    # Import initial au démarrage (après 30s pour laisser les services démarrer)
    time.sleep(30)
    import_csv_medicaments()
    import_csv_stocks()

    while True:
        schedule.run_pending()
        time.sleep(60)

if __name__ == '__main__':
    print("[Integration] Démarrage service...")
    print(f"[Config] STOCK_API={STOCK_API}, CATALOGUE_API={CATALOGUE_API}")
    run_scheduler()
