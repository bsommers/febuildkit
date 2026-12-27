#!/usr/bin/env bash
# Scaffold each template into a temp dir and validate output.
# Usage: test-starter.sh [templates...]   (default: all)
# FRAMEKIT_MODE=link|git|vendor (default link). FRAMEKIT_INSTALL=1 runs npm install+verify.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd -P)"
TEMPLATES=("$@"); [ ${#TEMPLATES[@]} -gt 0 ] || TEMPLATES=(react-ts react-js chakra-ts)
MODE="${FRAMEKIT_MODE:-link}"
BASE="${TMPDIR_BASE:-/datanapps/claude-tmp}"; [ -d "$BASE" ] && [ -w "$BASE" ] || BASE="${TMPDIR:-/tmp}"
WORK="$(mktemp -d "$BASE/fk-starter.XXXXXX")"
trap 'rm -rf "$WORK"' EXIT
themes=(gis default); i=0; fail=0
for t in "${TEMPLATES[@]}"; do
  theme="${themes[$((i % 2))]}"; i=$((i+1))
  d="$WORK/app-$t"; ok=1
  flags=(--template "$t" --theme "$theme" --framekit "$MODE")
  [ "${FRAMEKIT_INSTALL:-0}" = 1 ] || flags+=(--no-install)
  "$ROOT/scripts/create-app.sh" "$d" "${flags[@]}" >"$WORK/$t.log" 2>&1 || ok=0
  ext=ts; [ "$t" = react-js ] && ext=js
  for f in package.json index.html .gitignore CODEOWNERS README.md scripts/verify.sh \
           src/App.${ext}x src/main.${ext}x src/theme.$ext tests/smoke/app.test.${ext}x; do
    [ -e "$d/$f" ] || { echo "  missing $f"; ok=0; }
  done
  grep -rIqE '__[A-Z][A-Z_]*__' "$d" 2>/dev/null && { echo "  leftover tokens"; ok=0; }
  [ "$MODE" = link ] && ! grep -q '"@bsommers/framekit": "file:' "$d/package.json" 2>/dev/null && { echo "  bad framekit spec"; ok=0; }
  if [ $ok -eq 1 ]; then echo "PASS $t ($theme, $MODE)"; else echo "FAIL $t"; cat "$WORK/$t.log"; fail=1; fi
done
exit $fail
