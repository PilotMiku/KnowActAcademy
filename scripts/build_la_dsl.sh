#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
root=$PWD
out="$root/dist/linear-engine"
mkdir -p "$out"

cd tools/la-dsl-web
GOOS=js GOARCH=wasm CGO_ENABLED=0 go build -mod=readonly -trimpath -ldflags='-s -w -buildid=' -o "$out/engine.wasm" .
chmod 644 "$out/engine.wasm"
upstream=$(go list -mod=readonly -m -f '{{.Dir}}' github.com/neumathe/la-dsl)
cp "$upstream/LICENSE" "$out/LICENSE-la-dsl.txt"
goroot=$(go env GOROOT)
runtime="$goroot/lib/wasm/wasm_exec.js"
if [ ! -f "$runtime" ]; then
    runtime="$goroot/misc/wasm/wasm_exec.js"
fi
cp "$runtime" "$out/wasm_exec.mjs"
cp "$goroot/LICENSE" "$out/LICENSE-Go.txt"
