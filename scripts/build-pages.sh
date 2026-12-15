#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
rsync -a --prune-empty-dirs --delete-excluded \
  --exclude='/.git/' --exclude='/.wrangler/' --exclude='/dist/' \
  --include='/assets/***' --include='/images/***' \
  --include='/404.html' --include='/CNAME' --include='/favicon.ico' \
  --include='/robots.txt' --include='/sitemap.xml' --include='/_routes.json' \
  --include='/_headers' --include='/_redirects' --include='*/' --include='index.html' \
  --exclude='*' ./ dist/
