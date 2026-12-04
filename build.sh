#!/bin/sh
# Reconstruit ss3.min.js à partir de src/annot-ss3.js (avec la date de version)
set -e
B=$(TZ=Europe/Paris date '+%Y-%m-%d %H:%M')
sed "s/__BUILD__/$B/" src/annot-ss3.js > /tmp/annot-build.js
npx --yes terser /tmp/annot-build.js -c -m --comments false -o ss3.min.js
echo "version $B"
