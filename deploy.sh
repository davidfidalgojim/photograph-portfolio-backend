#!/usr/bin/env bash

set -Eeuo pipefail

BRANCH="${1:-main}"

COMPOSE_FILE="docker-compose.prod.yml"
SERVICE="backend"
CONTAINER="javier-api"

echo "========================================"
echo " Deploy Javier Fidalgo API"
echo "========================================"
echo ""

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "ERROR: No estás dentro de un repositorio Git."
    exit 1
fi

if ! git diff --quiet || ! git diff --cached --quiet; then
    echo "ERROR: Hay cambios locales sin guardar:"
    echo ""
    git status --short
    echo ""
    echo "Haz commit/stash antes de desplegar."
    exit 1
fi

echo "→ Descargando cambios de origin/${BRANCH}..."

git fetch origin "$BRANCH"
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

echo "✓ Código actualizado"
echo ""

echo "→ Validando docker compose..."

docker compose \
    -f "$COMPOSE_FILE" \
    config --quiet

echo "✓ Docker Compose válido"
echo ""

echo "→ Construyendo backend..."

docker compose \
    -f "$COMPOSE_FILE" \
    build \
    --pull \
    "$SERVICE"

echo "✓ Backend construido"
echo ""

echo "→ Recreando backend..."

docker compose \
    -f "$COMPOSE_FILE" \
    up \
    -d \
    --no-deps \
    --force-recreate \
    "$SERVICE"

echo "✓ Contenedor recreado"
echo ""

sleep 3

if docker ps \
    --filter "name=^/${CONTAINER}$" \
    --filter "status=running" \
    --format '{{.Names}}' \
    | grep -q "^${CONTAINER}$"; then

    echo "========================================"
    echo " ✓ Deploy completado correctamente"
    echo "========================================"
    echo ""

    docker ps \
        --filter "name=^/${CONTAINER}$" \
        --format "table {{.Names}}\t{{.Status}}\t{{.Image}}"

    echo ""
    echo "Últimos logs:"
    echo ""

    docker logs --tail 50 "$CONTAINER"

else
    echo ""
    echo "ERROR: El contenedor no está ejecutándose."
    echo ""
    echo "Logs:"
    echo ""

    docker logs --tail 100 "$CONTAINER" || true

    exit 1
fi
