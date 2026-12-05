#!/bin/sh
set -eu

test "$(id -u)" -ne 0
test -r /workspace/AGENTS.md
test -w /tmp
awk '$1 == "CapEff:" { found = 1; if ($2 !~ /^0+$/) exit 1 } END { if (!found) exit 1 }' /proc/self/status
awk '$1 == "NoNewPrivs:" { found = 1; if ($2 != 1) exit 1 } END { if (!found) exit 1 }' /proc/self/status
awk '$2 == "/workspace" { split($4, options, ","); for (i in options) if (options[i] == "ro") found = 1 } END { exit !found }' /proc/mounts
awk 'NR > 2 { sub(/^[[:space:]]+/, "", $0); if ($0 !~ /^lo:/) exit 1 }' /proc/net/dev
printf '%s\n' 'Isolation checks passed'
