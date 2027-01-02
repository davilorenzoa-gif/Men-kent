#!/bin/sh
# uso: NM=/pasta/com/node_modules sh build.sh   (precisa de three e esbuild)
NODE_PATH=$NM/node_modules $NM/node_modules/.bin/esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=cena.js
