#!/usr/bin/env python3
"""
Script standalone : import CSV stocks → API stock
Usage: python import_csv_stocks.py <csv_file> <jwt_token>
Scheduler: cron ou Kubernetes CronJob
"""

import sys
import os
import pandas as pd
import requests
from pathlib import Path

STOCK_API_URL = os.getenv('STOCK_API_URL', 'http://localhost:8080/stock')

def import_stocks(csv_path: str, jwt_token: str):
    """Importe stocks depuis CSV vers l'API."""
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
                'quantite': int(row['quantite']),
                'prix_unitaire': float(row.get('prix_unitaire', 0))
            }
            medicament_id = int(row['medicament_id'])

            resp = requests.put(
                f"{STOCK_API_URL}/{medicament_id}",
                json=payload,
                headers=headers,
                timeout=10
            )
            resp.raise_for_status()
            success += 1
            print(f"[OK] Médicament {medicament_id}: {payload['quantite']}")
        except Exception as e:
            print(f"[ERROR] Ligne {row.to_dict()}: {e}")
            errors += 1

    print(f"\n[DONE] {success} imports OK, {errors} erreurs")
    return errors == 0

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: python import_csv_stocks.py <csv_file> <jwt_token>")
        sys.exit(1)

    csv_file = sys.argv[1]
    jwt_token = sys.argv[2]

    success = import_stocks(csv_file, jwt_token)
    sys.exit(0 if success else 1)
