#!/usr/bin/env bash
# create-app.sh — scaffold a framekit app from starter/ (BUILD-SPEC §13.2)
# Exit: 0 success, 1 failure (incl. verify gate, non-empty target), 2 usage error.
set -u

SELF="$(readlink -f "${BASH_SOURCE[0]}")"
ROOT="$(cd "$(dirname "$SELF")/.." && pwd -P)"

usage() {
  cat <<'USAGE'
Usage: create-app.sh <dir> [options]

Options:
  --template react-ts|react-js|chakra-ts   Template (default: react-ts)
  --theme default|gis                      Theme (default: default)
  --name NAME                              Package name (default: dir basename, sanitized)
  --title TITLE                            App title (default: derived from name)
  --framekit link|git|vendor               How to depend on framekit (default: link)
  --remote owner/repo                      Create private GitHub repo and push (needs gh; implies --git)
  --git                                    git init -b main + initial commit
  --no-install                             Skip npm install and verify
  --dry-run                                Print the plan; write nothing
  -h, --help                               Show this help

Env: FRAMEKIT_GIT_URL (default https://github.com/bsommers/febuildkit.git),
     FRAMEKIT_GIT_REF (default main)
USAGE
}
die_usage() { echo "create-app: $*" >&2; echo "Try --help." >&2; exit 2; }
die() { echo "create-app: $*" >&2; exit 1; }

DIR=""; TEMPLATE="react-ts"; THEME="default"; NAME=""; TITLE=""
FKMODE="link"; REMOTE=""; DRY=0; GIT=0; INSTALL=1

while [ $# -gt 0 ]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --template|--theme|--name|--title|--framekit|--remote)
      [ $# -ge 2 ] || die_usage "$1 requires a value"
      case "$1" in
        --template) TEMPLATE="$2" ;; --theme) THEME="$2" ;; --name) NAME="$2" ;;
        --title) TITLE="$2" ;; --framekit) FKMODE="$2" ;; --remote) REMOTE="$2" ;;
      esac
      shift ;;
    --template=*) TEMPLATE="${1#*=}" ;; --theme=*) THEME="${1#*=}" ;;
    --name=*) NAME="${1#*=}" ;; --title=*) TITLE="${1#*=}" ;;
    --framekit=*) FKMODE="${1#*=}" ;; --remote=*) REMOTE="${1#*=}" ;;
    --dry-run) DRY=1 ;;
    --git) GIT=1 ;;
    --no-install) INSTALL=0 ;;
    -*) die_usage "unknown option: $1" ;;
    *) [ -z "$DIR" ] || die_usage "unexpected argument: $1"; DIR="$1" ;;
  esac
  shift
done

[ -n "$DIR" ] || die_usage "missing <dir>"
case "$TEMPLATE" in react-ts|react-js|chakra-ts) ;; *) die_usage "invalid --template: $TEMPLATE" ;; esac
case "$THEME" in default|gis) ;; *) die_usage "invalid --theme: $THEME" ;; esac
case "$FKMODE" in link|git|vendor) ;; *) die_usage "invalid --framekit: $FKMODE" ;; esac
if [ -n "$REMOTE" ]; then
  [[ "$REMOTE" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]] || die_usage "invalid --remote (want owner/repo): $REMOTE"
  GIT=1
fi

if [ -z "$NAME" ]; then
  NAME="$(basename "$DIR")"
  NAME="$(printf '%s' "$NAME" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9._-]/-/g')"
fi
[[ "$NAME" =~ ^[a-z0-9][a-z0-9._-]*$ ]] || die_usage "invalid package name: $NAME"
if [ -z "$TITLE" ]; then
  TITLE="$(printf '%s' "$NAME" | sed 's/[-_.]/ /g' | perl -pe 's/\b(\w)/\U$1/g')"
fi

# Target must not exist non-empty.
if [ -e "$DIR" ] && { [ ! -d "$DIR" ] || [ -n "$(ls -A "$DIR" 2>/dev/null)" ]; }; then
  die "target exists and is not empty: $DIR"
fi

TARGET="$(realpath -m "$DIR")"
case "$TEMPLATE" in
  react-ts) LABEL="React + TypeScript"; EXT=ts ;;
  react-js) LABEL="React + JavaScript"; EXT=js ;;
  chakra-ts) LABEL="React + Chakra UI + TypeScript"; EXT=ts ;;
esac

OWNER="${USER:-owner}"
if [ "$DRY" -eq 0 ] && command -v gh >/dev/null 2>&1; then
  o="$(timeout 5 gh api user --jq .login 2>/dev/null || true)"
  [ -n "$o" ] && OWNER="$o"
fi

FK_VERSION="$(node -p "require('$ROOT/package.json').version" 2>/dev/null || echo 0.0.0)"
case "$FKMODE" in
  link)
    REL="$(realpath -m --relative-to="$TARGET" "$(readlink -f "$ROOT")")"
    SPEC="file:$REL" ;;
  git) SPEC="git+${FRAMEKIT_GIT_URL:-https://github.com/bsommers/febuildkit.git}#${FRAMEKIT_GIT_REF:-main}" ;;
  vendor) SPEC="file:vendor/bsommers-framekit-$FK_VERSION.tgz" ;;
esac

echo "create-app plan:"
echo "  target:    $TARGET"
echo "  template:  $TEMPLATE ($LABEL)"
echo "  theme:     $THEME"
echo "  name:      $NAME"
echo "  title:     $TITLE"
echo "  owner:     $OWNER"
echo "  framekit:  $FKMODE -> $SPEC"
echo "  install:   $([ $INSTALL -eq 1 ] && echo yes || echo no)  git: $([ $GIT -eq 1 ] && echo yes || echo no)  remote: ${REMOTE:-none}"

if [ "$DRY" -eq 1 ]; then
  echo "dry-run: nothing written"
  exit 0
fi

[ -d "$ROOT/starter/common" ] && [ -d "$ROOT/starter/$TEMPLATE" ] || die "starter files missing under $ROOT/starter"

mkdir -p "$TARGET" || die "cannot create $TARGET"
cp -a "$ROOT/starter/common/." "$TARGET/" || die "copy common failed"
[ -f "$TARGET/gitignore" ] && mv "$TARGET/gitignore" "$TARGET/.gitignore"
cp -a "$ROOT/starter/$TEMPLATE/." "$TARGET/" || die "copy template failed"

# src/theme.{ts,js}
if [ "$THEME" = default ]; then
  if [ "$EXT" = ts ]; then
    printf 'import type { FramekitTheme } from "@bsommers/framekit";\n\nexport const theme: FramekitTheme | undefined = undefined;\n' > "$TARGET/src/theme.ts"
  else
    printf 'export const theme = undefined;\n' > "$TARGET/src/theme.js"
  fi
else
  printf 'import { %sTheme } from "@bsommers/framekit";\n\nexport const theme = %sTheme;\n' "$THEME" "$THEME" > "$TARGET/src/theme.$EXT"
fi

# Token substitution
export APP_NAME="$NAME" APP_TITLE="$TITLE" APP_OWNER="$OWNER" APP_SPEC="$SPEC" \
       APP_THEME="$THEME" APP_LABEL="$LABEL" APP_DATE="$(date +%F)"
find "$TARGET" -type f -not -path '*/node_modules/*' -not -path '*/.git/*' -print0 |
  xargs -0 perl -pi -e '
    s/__APP_NAME__/$ENV{APP_NAME}/g; s/__APP_TITLE__/$ENV{APP_TITLE}/g;
    s/__OWNER__/$ENV{APP_OWNER}/g; s/__FRAMEKIT_SPEC__/$ENV{APP_SPEC}/g;
    s/__THEME__/$ENV{APP_THEME}/g; s/__TEMPLATE_LABEL__/$ENV{APP_LABEL}/g;
    s/__DATE__/$ENV{APP_DATE}/g;' || die "token substitution failed"

left="$(grep -rIlE '__[A-Z][A-Z_]*__' "$TARGET" --exclude-dir=node_modules --exclude-dir=.git || true)"
[ -z "$left" ] || die "unreplaced tokens remain in: $left"

# vendor/
if [ "$FKMODE" = vendor ]; then
  (cd "$ROOT" && npm pack --pack-destination "$TARGET/vendor" >/dev/null) || die "npm pack failed"
else
  rm -rf "$TARGET/vendor"
fi
chmod +x "$TARGET/scripts/verify.sh"

if [ "$INSTALL" -eq 1 ]; then
  (cd "$TARGET" && npm install) || die "npm install failed"
  (cd "$TARGET" && npm run verify) || die "verify gate failed"
fi

if [ "$GIT" -eq 1 ]; then
  (cd "$TARGET" && git init -q -b main && git add -A && git commit -q -m "Initial scaffold from framekit starter") || die "git init/commit failed"
  if [ -n "$REMOTE" ]; then
    command -v gh >/dev/null 2>&1 || die "gh not found for --remote"
    (cd "$TARGET" && gh repo create "$REMOTE" --private --source=. --push) || die "gh repo create failed"
  fi
fi

echo "created $TARGET"
exit 0
