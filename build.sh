#!/bin/sh
# Reconstruit ss3.min.js à partir de src/annot-ss3.js
npx --yes terser src/annot-ss3.js -c -m --comments false -o ss3.min.js
