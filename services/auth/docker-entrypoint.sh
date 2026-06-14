#!/bin/sh
set -e

DB_HOST="${DB_HOST:-auth_db}"
DB_PORT="${DB_PORT:-5432}"

# Attente de la base de données
echo "[auth] Attente de la base de données ${DB_HOST}:${DB_PORT}..."
until nc -z "$DB_HOST" "$DB_PORT" 2>/dev/null; do
    sleep 1
done
echo "[auth] Base de données disponible."

# Migrations
php artisan migrate --force
echo "[auth] Migrations appliquées."

# Démarrage du serveur
exec php artisan serve --host=0.0.0.0 --port=8000
