#!/bin/zsh
cd -- "$(dirname -- "$0")" || exit 1
if [[ ! -f _site/tutor.mjs ]]; then
  print '请先构建网站，执行 python3 scripts/build_static.py'
  exit 1
fi
exec python3 backend/local_ai.py --with-site
