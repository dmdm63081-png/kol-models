#!/bin/sh
# Runs ion's Vision engine on KOL's hero film. Usage: tools/hero/run.sh <vision args...>
#   VISION_DIR: packages/vision of an ion (editorv2) checkout with its packages installed (pnpm install).
#   A Chromium browser for the GPU: Chrome, or Brave (VISION_CHROME).
set -e
: "${VISION_DIR:?set VISION_DIR to the packages/vision folder of an ion checkout}"
export PATH="/opt/homebrew/bin:$HOME/.local/bin:$PATH"
export VISION_CHROME="${VISION_CHROME:-/Applications/Brave Browser.app/Contents/MacOS/Brave Browser}"
cd "$VISION_DIR"
exec node src/node/cli.ts "$@"
