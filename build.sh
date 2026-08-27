#!/bin/sh
# Ensambla index.html a partir de las piezas de src/.
# El orden importa: la cabecera abre <script> y el cierre lo cierra.
set -e
cd "$(dirname "$0")"
cat src/10-cabecera.html \
    src/20-core.js \
    src/30-motor.js \
    src/40-render.js \
    src/50-paneles.js \
    src/55-banco.js \
    src/60-exposicion.js \
    src/70-controles.js \
    src/90-cierre.html > index.html
echo "index.html generado ($(wc -l < index.html) líneas)"
