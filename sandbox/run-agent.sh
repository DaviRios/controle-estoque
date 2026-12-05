#!/bin/sh
set -eu

case "${1:-}" in
  codex|claude) ;;
  *) printf '%s\n' 'Usage: sh sandbox/run-agent.sh codex|claude [args...]' >&2; exit 64 ;;
esac
test -f AGENTS.md && test -f sandbox/run-agent.sh || {
  printf '%s\n' 'Run from the project root.' >&2
  exit 64
}
command -v flock >/dev/null
command -v "$1" >/dev/null
umask 077
mkdir -p .scratch
exec flock --nonblock --conflict-exit-code 75 --close .scratch/agent.lock "$@"
