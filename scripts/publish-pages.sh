#!/usr/bin/env bash
# Build the playground gallery into docs/gallery for GitHub Pages.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/examples/playground"
npm install
npm run build
echo "Published static gallery → $ROOT/docs/gallery"
echo "Serve with: npx serve $ROOT/docs/gallery"
