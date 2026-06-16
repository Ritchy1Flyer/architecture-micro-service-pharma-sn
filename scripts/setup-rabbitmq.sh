#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Configuration RabbitMQ pour PharmaSN
# ─────────────────────────────────────────────────────────────────────────────

set -e

# Couleurs pour l'affichage
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}Configuration de RabbitMQ pour PharmaSN...${NC}\n"

# Charger les variables d'environnement
if [ -f .env ]; then
    export $(grep -v '^#' .env | xargs)
fi

RABBITMQ_USER=${RABBITMQ_USER:-pharma}
RABBITMQ_PASS=${RABBITMQ_PASS:-pharma123}

echo "1️⃣  Création de l'exchange principal..."
docker compose exec rabbitmq rabbitmqadmin declare exchange \
    name=pharma.events \
    type=topic \
    durable=true \
    -u ${RABBITMQ_USER} \
    -p ${RABBITMQ_PASS}

echo -e "${GREEN}✓${NC} Exchange pharma.events créé\n"

echo "2️⃣  Création des queues..."

# Queue pour le service recherche (stock_modifie)
docker compose exec rabbitmq rabbitmqadmin declare queue \
    name=recherche.stock_modifie \
    durable=true \
    -u ${RABBITMQ_USER} \
    -p ${RABBITMQ_PASS}

# Queue pour le service recherche (pharmacie.maj)
docker compose exec rabbitmq rabbitmqadmin declare queue \
    name=recherche.pharmacie_maj \
    durable=true \
    -u ${RABBITMQ_USER} \
    -p ${RABBITMQ_PASS}

echo -e "${GREEN}✓${NC} Queues créées\n"

echo "3️⃣  Création des bindings (exchange → queues)..."

# Binding stock_modifie → queue recherche
docker compose exec rabbitmq rabbitmqadmin declare binding \
    source=pharma.events \
    destination=recherche.stock_modifie \
    routing_key=stock.modifie \
    -u ${RABBITMQ_USER} \
    -p ${RABBITMQ_PASS}

# Binding pharmacie.maj → queue recherche
docker compose exec rabbitmq rabbitmqadmin declare binding \
    source=pharma.events \
    destination=recherche.pharmacie_maj \
    routing_key=pharmacie.maj \
    -u ${RABBITMQ_USER} \
    -p ${RABBITMQ_PASS}

echo -e "${GREEN}✓${NC} Bindings créés\n"

echo -e "${GREEN}✅ Configuration RabbitMQ terminée !${NC}\n"

echo "📊 Vérification :"
echo "   • Exchange : pharma.events (topic)"
echo "   • Queues   : recherche.stock_modifie, recherche.pharmacie_maj"
echo "   • Routing  : stock.modifie → recherche.stock_modifie"
echo "   •            pharmacie.maj → recherche.pharmacie_maj"
echo ""
echo "🌐 Management UI : http://localhost:8080/rabbitmq/"
echo "   User: ${RABBITMQ_USER}"
echo ""
