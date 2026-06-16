#!/bin/bash

# ─────────────────────────────────────────────────────────────────────────────
# Script de vérification — Démo PharmaSN prête ?
# Usage: ./scripts/check-demo-ready.sh
# ─────────────────────────────────────────────────────────────────────────────

set -e

GATEWAY_URL="${GATEWAY_URL:-http://localhost:8080}"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🔍 Vérification de l'état de la plateforme PharmaSN..."
echo ""

# ── 1. Docker Compose ───────────────────────────────────────────────────────
echo "📦 1. Services Docker Compose"

if ! docker compose ps > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker Compose non démarré${NC}"
    echo "   Lancer: docker compose up -d"
    exit 1
fi

SERVICES=("gateway" "rabbitmq" "elasticsearch" "auth" "referentiels" "stock" "recherche")
UNHEALTHY=0

for service in "${SERVICES[@]}"; do
    STATUS=$(docker compose ps --filter "name=pharma-${service}" --format "{{.State}}" 2>/dev/null || echo "missing")

    if [ "$STATUS" = "running" ]; then
        # Vérifier healthcheck
        HEALTH=$(docker inspect --format='{{.State.Health.Status}}' "pharma-${service}" 2>/dev/null || echo "none")
        if [ "$HEALTH" = "healthy" ] || [ "$HEALTH" = "none" ]; then
            echo -e "   ${GREEN}✅ ${service}${NC} (${STATUS})"
        else
            echo -e "   ${YELLOW}⚠️  ${service}${NC} (${STATUS}, health: ${HEALTH})"
            UNHEALTHY=$((UNHEALTHY + 1))
        fi
    else
        echo -e "   ${RED}❌ ${service}${NC} (${STATUS})"
        UNHEALTHY=$((UNHEALTHY + 1))
    fi
done

if [ $UNHEALTHY -gt 0 ]; then
    echo ""
    echo -e "${YELLOW}⚠️  ${UNHEALTHY} service(s) non prêt(s). Attendre ou redémarrer:${NC}"
    echo "   docker compose restart <service>"
    echo ""
fi

# ── 2. Healthchecks API ─────────────────────────────────────────────────────
echo ""
echo "🌐 2. Endpoints API (via Gateway)"

API_SERVICES=("auth" "referentiels" "stock" "recherche")
API_FAILED=0

for service in "${API_SERVICES[@]}"; do
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${GATEWAY_URL}/${service}/up" || echo "000")

    if [ "$HTTP_CODE" = "200" ]; then
        echo -e "   ${GREEN}✅ /${service}/up${NC} (200 OK)"
    else
        echo -e "   ${RED}❌ /${service}/up${NC} (HTTP ${HTTP_CODE})"
        API_FAILED=$((API_FAILED + 1))
    fi
done

if [ $API_FAILED -gt 0 ]; then
    echo ""
    echo -e "${RED}❌ ${API_FAILED} service(s) ne répondent pas via la Gateway${NC}"
    echo "   Vérifier : docker compose logs gateway"
    exit 1
fi

# ── 3. Bases de données ─────────────────────────────────────────────────────
echo ""
echo "🗄️  3. Bases de données (migrations)"

DB_SERVICES=("auth" "referentiels" "stock")
MIGRATIONS_MISSING=0

for service in "${DB_SERVICES[@]}"; do
    MIGRATION_COUNT=$(docker compose exec -T ${service} php artisan migrate:status 2>/dev/null | grep -c "Ran" || echo "0")

    if [ "$MIGRATION_COUNT" -gt 0 ]; then
        echo -e "   ${GREEN}✅ ${service}_db${NC} (${MIGRATION_COUNT} migrations)"
    else
        echo -e "   ${YELLOW}⚠️  ${service}_db${NC} (aucune migration)"
        MIGRATIONS_MISSING=$((MIGRATIONS_MISSING + 1))
    fi
done

if [ $MIGRATIONS_MISSING -gt 0 ]; then
    echo ""
    echo -e "${YELLOW}⚠️  Exécuter les migrations :${NC}"
    echo "   docker compose exec auth php artisan migrate"
    echo "   docker compose exec referentiels php artisan migrate"
    echo "   docker compose exec stock php artisan migrate"
    echo ""
fi

# ── 4. RabbitMQ ─────────────────────────────────────────────────────────────
echo ""
echo "🐰 4. RabbitMQ (bus de messages)"

RABBITMQ_READY=$(docker compose exec -T rabbitmq rabbitmq-diagnostics ping 2>/dev/null | grep -c "Ping succeeded" || echo "0")

if [ "$RABBITMQ_READY" = "1" ]; then
    echo -e "   ${GREEN}✅ RabbitMQ opérationnel${NC}"

    # Vérifier exchange
    EXCHANGE_EXISTS=$(docker compose exec -T rabbitmq rabbitmqctl list_exchanges 2>/dev/null | grep -c "pharma.events" || echo "0")
    if [ "$EXCHANGE_EXISTS" = "1" ]; then
        echo -e "   ${GREEN}✅ Exchange 'pharma.events' présent${NC}"
    else
        echo -e "   ${YELLOW}⚠️  Exchange 'pharma.events' absent (sera créé au premier événement)${NC}"
    fi

    # Vérifier queue
    QUEUE_EXISTS=$(docker compose exec -T rabbitmq rabbitmqctl list_queues 2>/dev/null | grep -c "recherche.indexation" || echo "0")
    if [ "$QUEUE_EXISTS" = "1" ]; then
        echo -e "   ${GREEN}✅ Queue 'recherche.indexation' présente${NC}"
    else
        echo -e "   ${YELLOW}⚠️  Queue 'recherche.indexation' absente (sera créée par service recherche)${NC}"
    fi
else
    echo -e "   ${RED}❌ RabbitMQ non opérationnel${NC}"
    API_FAILED=$((API_FAILED + 1))
fi

# ── 5. Elasticsearch ────────────────────────────────────────────────────────
echo ""
echo "🔎 5. Elasticsearch (moteur de recherche)"

ES_HEALTH=$(curl -s http://localhost:9200/_cluster/health 2>/dev/null | grep -o '"status":"[^"]*"' | cut -d'"' -f4 || echo "unavailable")

if [ "$ES_HEALTH" = "green" ] || [ "$ES_HEALTH" = "yellow" ]; then
    echo -e "   ${GREEN}✅ Elasticsearch${NC} (status: ${ES_HEALTH})"

    # Vérifier index
    INDEX_EXISTS=$(curl -s http://localhost:9200/_cat/indices 2>/dev/null | grep -c "disponibilite" || echo "0")
    if [ "$INDEX_EXISTS" = "1" ]; then
        DOC_COUNT=$(curl -s http://localhost:9200/disponibilite/_count 2>/dev/null | grep -o '"count":[0-9]*' | cut -d':' -f2 || echo "0")
        echo -e "   ${GREEN}✅ Index 'disponibilite'${NC} (${DOC_COUNT} documents)"
    else
        echo -e "   ${YELLOW}⚠️  Index 'disponibilite' absent (sera créé par service recherche)${NC}"
    fi
elif [ "$ES_HEALTH" = "red" ]; then
    echo -e "   ${RED}❌ Elasticsearch en erreur (status: red)${NC}"
    API_FAILED=$((API_FAILED + 1))
else
    echo -e "   ${RED}❌ Elasticsearch non accessible${NC}"
    API_FAILED=$((API_FAILED + 1))
fi

# ── 6. Postman ──────────────────────────────────────────────────────────────
echo ""
echo "📬 6. Collection Postman"

if [ -f "postman/PharmaSN_Tests.postman_collection.json" ]; then
    echo -e "   ${GREEN}✅ Collection Postman présente${NC}"
else
    echo -e "   ${RED}❌ Collection Postman manquante${NC}"
    echo "   Fichier attendu: postman/PharmaSN_Tests.postman_collection.json"
fi

if [ -f "postman/PharmaSN.postman_environment.json" ]; then
    echo -e "   ${GREEN}✅ Environment Postman présent${NC}"
else
    echo -e "   ${RED}❌ Environment Postman manquant${NC}"
    echo "   Fichier attendu: postman/PharmaSN.postman_environment.json"
fi

# ── 7. Documentation ────────────────────────────────────────────────────────
echo ""
echo "📚 7. Documentation"

DOCS=("GUIDE_TESTS_POSTMAN.md" "DEMO_SCRIPT_5MIN.md")
for doc in "${DOCS[@]}"; do
    if [ -f "docs/${doc}" ]; then
        echo -e "   ${GREEN}✅ ${doc}${NC}"
    else
        echo -e "   ${YELLOW}⚠️  ${doc} manquant${NC}"
    fi
done

# ── Résumé ──────────────────────────────────────────────────────────────────
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $UNHEALTHY -eq 0 ] && [ $API_FAILED -eq 0 ] && [ $MIGRATIONS_MISSING -eq 0 ]; then
    echo -e "${GREEN}✅ Plateforme prête pour la démo !${NC}"
    echo ""
    echo "📋 Prochaines étapes :"
    echo "   1. Ouvrir Postman et importer la collection"
    echo "   2. Activer l'environnement 'PharmaSN Local'"
    echo "   3. Lancer le terminal : docker compose logs recherche -f"
    echo "   4. Ouvrir RabbitMQ Management : ${GATEWAY_URL}/rabbitmq"
    echo "   5. Suivre le script : docs/DEMO_SCRIPT_5MIN.md"
    echo ""
    exit 0
else
    echo -e "${YELLOW}⚠️  Plateforme partiellement prête${NC}"
    echo ""
    echo "🔧 Actions recommandées :"

    if [ $UNHEALTHY -gt 0 ]; then
        echo "   - Attendre que tous les services soient 'healthy'"
        echo "     docker compose ps"
    fi

    if [ $API_FAILED -gt 0 ]; then
        echo "   - Vérifier les logs des services en erreur"
        echo "     docker compose logs <service>"
    fi

    if [ $MIGRATIONS_MISSING -gt 0 ]; then
        echo "   - Exécuter les migrations manquantes"
        echo "     docker compose exec auth php artisan migrate"
        echo "     docker compose exec referentiels php artisan migrate"
        echo "     docker compose exec stock php artisan migrate"
    fi

    echo ""
    echo "   Puis relancer ce script : ./scripts/check-demo-ready.sh"
    echo ""
    exit 1
fi
