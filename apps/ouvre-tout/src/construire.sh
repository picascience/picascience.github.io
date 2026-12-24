#!/bin/sh
# Reconstruire : npm i esbuild three@0.170 pdfjs-dist@4 jszip mammoth xlsx highlight.js utif2 dompurify marked libarchive.js ag-psd fzstd   puis   NODE_PATH=…/node_modules sh src/construire.sh
cd "$(dirname "$0")/.." && rm -rf dist && "$NODE_PATH/.bin/esbuild" src/main.js --bundle --splitting --format=esm --minify --target=safari16 --outdir=dist --define:global=globalThis --external:fs --external:crypto --external:stream --external:path --log-level=warning --legal-comments=none
