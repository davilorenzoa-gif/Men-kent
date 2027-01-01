#!/usr/bin/env bash
# build.sh <pasta que tem node_modules com three@0.170 e esbuild@0.24>   ->  serra.js (3D) e site.js (página)
set -e; cd "$(dirname "$0")"; B="$1/node_modules"
for e in serra site; do NODE_PATH="$B" "$B/.bin/esbuild" src/$e.js --bundle --minify --format=iife --target=es2022 --loader:.webp=binary --loader:.glb=binary --loader:.bin=binary --legal-comments=none --log-level=warning --outfile=$e.js; done
ls -la serra.js site.js | awk '{print $5,$9}'
