#!/bin/sh
# Compiles the engine to WebAssembly and folds it into one HTML file: dist/index.html
set -eu
cd "$(dirname "$0")"
mkdir -p dist

# Blood 0.0.19 emits `getelementptr nuw`, which needs LLVM 19 or newer. On an older Clang,
# go through a shim that drops that optimiser hint.
if [ -z "${BLOOD_CC:-}" ]; then
  major=$(clang -dumpversion | cut -d. -f1)
  if [ "$major" -lt 19 ]; then BLOOD_CC="$PWD/tools/clang-shim"; export BLOOD_CC; fi
fi

blood test --release
blood build clot --target wasm32-unknown-unknown --emit cdylib --opt 3 -o dist/clot.wasm
node tools/pack.mjs
