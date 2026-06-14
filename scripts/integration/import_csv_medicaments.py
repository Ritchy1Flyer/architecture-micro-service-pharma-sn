#!/usr/bin/env python3
"""
Script standalone : import CSV médicaments → API catalogue
Usage: python import_csv_medicaments.py <csv_file> <jwt_token>
Scheduler: cron ou Kubernetes CronJob
"""

import sys
import os
import pandas as pd
import requests
from pathlib import Path

CATALOGUE_API_URL = os.getenv('CATALOGUE_API_URL', 'http://localhost:8080/referentiels/medicaments')

def import_medicaments(csv_path: str, jwt_token: str):
    """Importe médicaments depuis CSV vers l'API."""
    if not Path(csv_path).exists():
        print(f"[ERROR] Fichier introuvable: {csv_path}")
        sys.exit(1)

    print(f"[INFO] Lecture {csv_path}...")
    df = pd.read_csv(csv_path)

    headers = {'Authorization': f'Bearer {jwt_token}'}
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
                CATALOGUE_API_URL,
                json=payload,
                headers=headers,
                timeout=10
            )
            resp.raise_for_status()
            success += 1
            print(f"[OK] {payload['dci']} - {payload['nom_commercial']}")
        except Exception as e:
            print(f"[ERROR] Ligne {row.to_dict()}: {e}")
            errors += 1

    print(f"\n[DONE] {success} imports OK, {errors} erreurs")
    return errors == 0

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: python import_csv_medicaments.py <csv_file> <jwt_token>")
        sys.exit(1)

    csv_file = sys.argv[1]
    jwt_token = sys.argv[2]

    success = import_medicaments(csv_file, jwt_token)
    sys.exit(0 if success else 1)
