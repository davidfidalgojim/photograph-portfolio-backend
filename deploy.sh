#!/usr/bin/env bash

set -Eeuo pipefail

BRANCH="${1:-main}"
SERVICE="backend"
CONTAINER="javier-api"

echo "========================================"
echo " Deploy Javier Fidalgo API"
echo "========================================"
echo ""

# ---------------------------------------------------------
# Comprobar que estamos dentro de un repositorio Git
# ---------------------------------------------------------

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "ERROR: No estás dentro de un repositorio Git."
    exit 1
fi


# ---------------------------------------------------------
# Evitar pisar cambios locales
# ---------------------------------------------------------

if [[ -n "$(git status --porcelain)" ]]; then
    echo "ERROR: Hay cambios locales sin guardar:"
    echo ""
    git status --short
    echo ""
    echo "Haz commit/stash antes de desplegar."
    exit 1
fi


# ---------------------------------------------------------
# Descargar cambios
# ---------------------------------------------------------

echo "→ Descargando cambios de origin/${BRANCH}..."

git fetch origin "$BRANCH"
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

echo "✓ Código actualizado"
echo ""


# ---------------------------------------------------------
# Validar Docker Compose
# ---------------------------------------------------------

echo "→ Validando docker compose..."

docker compose config --quiet

echo "✓ Docker Compose válido"
echo ""


# ---------------------------------------------------------
# Construir nueva imagen
# ---------------------------------------------------------

echo "→ Construyendo backend..."

docker compose build --pull "$SERVICE"

echo "✓ Backend construido"
echo ""


# ---------------------------------------------------------
# Recrear backend
# ---------------------------------------------------------

echo "→ Recreando contenedor..."

docker compose up \
    -d \
    --no-deps \
    --force-recreate \
    "$SERVICE"

echo "✓ Contenedor recreado"
echo ""


# ---------------------------------------------------------
# Comprobar contenedor
# ---------------------------------------------------------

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

    docker logs --tail 30 "$CONTAINER"

else
    echo ""
    echo "ERROR: El contenedor no está ejecutándose."
    echo ""
    echo "Logs:"
    echo ""

    docker logs --tail 100 "$CONTAINER" || true

    exit 1
fi
