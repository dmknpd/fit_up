#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

LOG_DIR="$REPO_DIR/deploy/logs"
mkdir -p "$LOG_DIR"
export DEPLOY_LOG_FILE="$LOG_DIR/deploy-$(date -u +%Y%m%dT%H%M%SZ).log"
exec > >(tee -a "$DEPLOY_LOG_FILE") 2>&1

export GIT_TERMINAL_PROMPT=0

log() { printf '[%s] %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

log "=== Update started ==="
log "Writing log to $DEPLOY_LOG_FILE"
log "Pulling updates in $REPO_DIR"
git pull --ff-only

exec bash "$REPO_DIR/deploy/deploy.sh"
