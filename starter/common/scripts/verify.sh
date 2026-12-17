#!/usr/bin/env bash
# Minimal tiered verify runner. Usage:
#   verify.sh [--quick] [--tier NAME]... [--list] [--status]
# Output: target/verify/{STATUS,summary.tsv,<stage>/{status,log}}
set -u
cd "$(dirname "$0")/.."
OUT=target/verify
ALL_TIERS=(lint smoke unit integration system perf stress torture security)
QUICK_TIERS=(lint smoke unit)
tiers=(); quick=0; list=0; status=0
while [ $# -gt 0 ]; do
  case "$1" in
    --quick) quick=1 ;;
    --tier) shift; tiers+=("${1:?--tier needs a value}") ;;
    --list) list=1 ;;
    --status) status=1 ;;
    -h|--help) sed -n '2,5p' "$0"; exit 0 ;;
    *) echo "verify: unknown option $1" >&2; exit 2 ;;
  esac
  shift
done
if [ $status -eq 1 ]; then cat "$OUT/STATUS" 2>/dev/null || echo "no run"; exit 0; fi
if [ ${#tiers[@]} -eq 0 ]; then
  if [ $quick -eq 1 ]; then tiers=("${QUICK_TIERS[@]}"); else tiers=("${ALL_TIERS[@]}"); fi
fi
has_stage() {
  case "$1" in
    lint) [ -f tsconfig.json ] ;;
    *) [ -d "tests/$1" ] && ls "tests/$1"/* >/dev/null 2>&1 ;;
  esac
}
if [ $list -eq 1 ]; then
  for t in "${tiers[@]}"; do has_stage "$t" && echo "$t"; done
  exit 0
fi
rm -rf "$OUT"; mkdir -p "$OUT"
printf 'stage\tstatus\n' > "$OUT/summary.tsv"
fail=0
for t in "${tiers[@]}"; do
  has_stage "$t" || continue
  mkdir -p "$OUT/$t"
  if [ "$t" = lint ]; then cmd=(npx tsc --noEmit); else cmd=(npx vitest run "tests/$t"); fi
  if "${cmd[@]}" >"$OUT/$t/log" 2>&1; then s=PASS; else s=FAIL; fail=1; fi
  echo "$s" > "$OUT/$t/status"
  printf '%s\t%s\n' "$t" "$s" >> "$OUT/summary.tsv"
  echo "[$s] $t"
done
if [ $fail -eq 0 ]; then echo PASS > "$OUT/STATUS"; else echo FAIL > "$OUT/STATUS"; fi
exit $fail
