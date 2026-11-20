#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

LOG_DIR="$REPO_DIR/deploy/logs"
mkdir -p "$LOG_DIR"

log() { printf '[%s] %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

if [[ -z "${DEPLOY_LOG_FILE:-}" ]]; then
  export DEPLOY_LOG_FILE="$LOG_DIR/deploy-$(date -u +%Y%m%dT%H%M%SZ).log"
  exec > >(tee -a "$DEPLOY_LOG_FILE") 2>&1
  log "Writing log to $DEPLOY_LOG_FILE"
  log "=== Direct deployment started ==="
fi

log "=== Deploy started ==="
log "Validating Caddyfile"
if ! docker compose -f deploy/docker-compose.yml run --rm --no-deps --entrypoint caddy caddy \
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
old_logs=()
while IFS= read -r old_log; do old_logs+=("$old_log"); done < <(
  find "$LOG_DIR" -maxdepth 1 -type f \( -name 'deploy-*.log' -o -name 'update-*.log' \) \
    -printf '%T@\t%p\n' | sort -rn | tail -n +$((KEEP_LOGS + 1)) | cut -f2-
)
if ((${#old_logs[@]})); then
  log "Removing ${#old_logs[@]} old log file(s)"
  if ! rm -f -- "${old_logs[@]}"; then
    log "WARNING: Failed to clean up old deploy logs"
  fi
fi

log "=== Deploy finished ==="
docker compose -f deploy/docker-compose.yml ps
