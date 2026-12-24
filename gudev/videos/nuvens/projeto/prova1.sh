#!/bin/bash
# prova1.sh <pasta> "plano batida" ... : quadros soltos 360x640 sem composição
D=$1;shift;printf '%s\n' "$@" | xargs -P2 -L1 sh -c 'timeout 170 blender -b -P mundos.py -- $1 '$D' 360 640 8 $2 2>&1 | grep -E "Error|error:|line [0-9]+, in|^LAV" | head -6 | sed "s/^/$1: /"' _
