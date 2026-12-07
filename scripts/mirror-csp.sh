#!/bin/sh
set -e

dist=${1:-dist}
policy="default-src 'none'; script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com; style-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://api.bichig.dev https://texlive-packages.bataak.workers.dev https://gitlab.com https://api.github.com https://git-auth.bataak.workers.dev wss://collab.bichig.dev https://raw.githubusercontent.com https://gist.githubusercontent.com; worker-src 'self'; manifest-src 'self'; frame-src https://challenges.cloudflare.com blob:; base-uri 'self'; form-action 'self'; object-src 'none'"
tag="<meta http-equiv=\"Content-Security-Policy\" content=\"$policy\" />"

find "$dist" -name '*.html' | while read -r file; do
  grep -q 'http-equiv="Content-Security-Policy"' "$file" && continue
  sed -i "0,/<meta charset=\"utf-8\"[^>]*>/s##&$tag#" "$file"
  if ! grep -q 'http-equiv="Content-Security-Policy"' "$file"; then
    echo "mirror-csp: <meta charset> олдсонгүй: $file" >&2
    exit 1
  fi
done
