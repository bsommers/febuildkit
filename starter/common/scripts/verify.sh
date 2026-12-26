#!/usr/bin/env bash
# Minimal tiered verify runner. Usage:
#   verify.sh [--quick] [--tier NAME]... [--only NAME]... [--match PATTERN] [--failed]
#   verify.sh --list | --status | --report
#   --tier picks tiers; --only narrows the picked tiers; --match filters test names;
#   --failed reruns the tiers that failed last time.
# Output: target/verify/{STATUS,summary.tsv,report.md,junit.xml,<stage>/{status,log,fail.txt}}
set -u
cd "$(dirname "$0")/.."
OUT=target/verify
ALL_TIERS=(lint smoke unit integration system perf stress torture security)
QUICK_TIERS=(lint smoke unit)
tiers=(); only=(); match=""; quick=0; list=0; status=0; report=0; failed=0
while [ $# -gt 0 ]; do
  case "$1" in
    --quick) quick=1 ;;
    --tier) shift; tiers+=("${1:?--tier needs a value}") ;;
    --only) shift; only+=("${1:?--only needs a value}") ;;
    --match) shift; match="${1:?--match needs a value}" ;;
    --failed) failed=1 ;;
    --list) list=1 ;;
    --status) status=1 ;;
    --report) report=1 ;;
    -h|--help) sed -n '2,7p' "$0"; exit 0 ;;
    *) echo "verify: unknown option $1" >&2; exit 2 ;;
  esac
  shift
done
if [ $status -eq 1 ]; then cat "$OUT/STATUS" 2>/dev/null || echo "no run"; exit 0; fi
if [ $report -eq 1 ]; then cat "$OUT/report.md" 2>/dev/null || echo "no run"; exit 0; fi
if [ ${#tiers[@]} -eq 0 ]; then
  if [ $failed -eq 1 ]; then
    [ -f "$OUT/summary.tsv" ] || { echo "verify: no previous run" >&2; exit 2; }
    while IFS=$'\t' read -r t s; do [ "$s" = FAIL ] && tiers+=("$t"); done < "$OUT/summary.tsv"
    [ ${#tiers[@]} -gt 0 ] || { echo "nothing failed last run"; exit 0; }
  elif [ $quick -eq 1 ]; then tiers=("${QUICK_TIERS[@]}")
  else tiers=("${ALL_TIERS[@]}")
  fi
fi
if [ ${#only[@]} -gt 0 ]; then
  picked=()
  for t in "${tiers[@]}"; do
    for o in "${only[@]}"; do [ "$t" = "$o" ] && picked+=("$t"); done
  done
  [ ${#picked[@]} -gt 0 ] || { echo "verify: --only matched no tier" >&2; exit 2; }
  tiers=("${picked[@]}")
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
fail=0; total=0; failures=0; rows=""; cases=""
for t in "${tiers[@]}"; do
  has_stage "$t" || continue
  mkdir -p "$OUT/$t"
  if [ "$t" = lint ]; then cmd=(npx tsc --noEmit)
  else cmd=(npx vitest run "tests/$t"); [ -n "$match" ] && cmd+=(-t "$match")
  fi
  total=$((total + 1))
  if "${cmd[@]}" >"$OUT/$t/log" 2>&1; then
    s=PASS; cases+="  <testcase classname=\"verify\" name=\"$t\"/>"$'\n'
  else
    s=FAIL; fail=1; failures=$((failures + 1))
    tail -n 40 "$OUT/$t/log" > "$OUT/$t/fail.txt"
    cases+="  <testcase classname=\"verify\" name=\"$t\"><failure message=\"see $OUT/$t/log\"/></testcase>"$'\n'
  fi
  echo "$s" > "$OUT/$t/status"
  printf '%s\t%s\n' "$t" "$s" >> "$OUT/summary.tsv"
  rows+="| $t | $s |"$'\n'
  echo "[$s] $t"
done
if [ $fail -eq 0 ]; then verdict=PASS; else verdict=FAIL; fi
echo "$verdict" > "$OUT/STATUS"
printf '# Verify report: %s\n\n| stage | status |\n| --- | --- |\n%s' "$verdict" "$rows" > "$OUT/report.md"
printf '<?xml version="1.0" encoding="UTF-8"?>\n<testsuite name="verify" tests="%d" failures="%d">\n%s</testsuite>\n' \
  "$total" "$failures" "$cases" > "$OUT/junit.xml"
exit $fail
