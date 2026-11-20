#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

LOG_DIR="$REPO_DIR/deploy/logs"
mkdir -p "$LOG_DIR"
LOG_FILE="$LOG_DIR/update-$(date -u +%Y%m%dT%H%M%SZ).log"
exec > >(tee -a "$LOG_FILE") 2>&1

export GIT_TERMINAL_PROMPT=0

log() { printf '[%s] %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

log "Writing log to $LOG_FILE"
log "Pulling updates in $REPO_DIR"
git pull --ff-only

log "Validating Caddyfile"
if ! docker compose -f deploy/docker-compose.yml run --rm --no-deps caddy \
  validate --config /etc/caddy/Caddyfile --adapter caddyfile; then
  log "ERROR: Caddyfile validation failed, aborting deploy"
  exit 1
fi

log "Building images"
docker compose -f deploy/docker-compose.yml build

log "Starting stack"
docker compose -f deploy/docker-compose.yml up -d --remove-orphans --wait --wait-timeout 180

log "Removing old images"
docker image prune -f

KEEP_LOGS=20
log "Keeping last $KEEP_LOGS deploy logs"
if ! ls -1t "$LOG_DIR"/update-*.log 2>/dev/null |
  tail -n +$((KEEP_LOGS + 1)) |
  xargs -r rm -f; then
  log "WARNING: Failed to clean up old deploy logs"
fi

log "Done"
docker compose -f deploy/docker-compose.yml ps
