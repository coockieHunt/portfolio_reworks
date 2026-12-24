#!/usr/bin/env bash

set -euo pipefail

FRONTEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="/home/jonathan/Projets/api-portfolio"
REDIS_PID=""
API_PID=""
FRONTEND_PID=""

cleanup() {
    if [[ -n "$FRONTEND_PID" ]] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi
    if [[ -n "$API_PID" ]] && kill -0 "$API_PID" 2>/dev/null; then
        kill "$API_PID" 2>/dev/null || true
    fi
    if [[ -n "$REDIS_PID" ]] && kill -0 "$REDIS_PID" 2>/dev/null; then
        kill "$REDIS_PID" 2>/dev/null || true
    fi
}

trap cleanup EXIT INT TERM

if [[ ! -d "$API_DIR" ]]; then
    echo "API directory not found: $API_DIR"
    exit 1
fi

if [[ ! -d "$FRONTEND_DIR/node_modules" ]]; then
    echo "Installing frontend dependencies..."
    (cd "$FRONTEND_DIR" && npm install)
fi

if [[ ! -d "$API_DIR/node_modules" ]]; then
    echo "Installing API dependencies..."
    (cd "$API_DIR" && npm install)
fi

if command -v redis-cli >/dev/null 2>&1 && redis-cli -p 6379 ping >/dev/null 2>&1; then
    echo "Redis is already running on port 6379"
else
    echo "Starting local Redis on port 6379..."
    redis-server --port 6379 --save "" --appendonly no &
    REDIS_PID=$!
fi

echo "Starting API on http://localhost:3001..."
(
    cd "$API_DIR"
    npm run dev
) &
API_PID=$!

echo "Starting frontend on http://localhost:3000..."
(
    cd "$FRONTEND_DIR"
    npm run dev
) &
FRONTEND_PID=$!

wait "$FRONTEND_PID"
