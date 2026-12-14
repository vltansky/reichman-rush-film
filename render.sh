#!/usr/bin/env bash
set -euo pipefail
python3 collect.py
npm run typecheck
npm test
npm run build
python3 score.py
node shoot.mjs 0:30 3840 build/picture.mp4
bash deliver.sh
