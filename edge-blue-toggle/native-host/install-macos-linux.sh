#!/usr/bin/env bash
# Installs the native messaging host for the Blue Background Toggler extension.
# Run once from the native-host folder:  ./install-macos-linux.sh
# Requirements: Edge, Python 3 ("python3"), the "copilot" CLI on PATH.
#
# allowed_origins contains two IDs:
# - bchpcdikgmnlaifojidcijhnflmhfgbd: the ID pinned by the "key" field in
#   manifest.json, honoured by Chromium and most Edge builds.
# - pcbilpejofplmlkmlokkncfefgmpilmi: the path-derived ID observed on a
#   Windows Edge build that ignores the "key" field when loading the unpacked
#   extension from \\wsl.localhost\Debian\home\frank-ai\repos\ai-scratches.
# A path-derived ID is stable per folder; if the panel logs a different
# extension ID, add it to the allowed_origins array below.
set -euo pipefail

HOST_NAME="com.frankaibluetoggle.bluehost"
ORIGIN_PINNED="bchpcdikgmnlaifojidcijhnflmhfgbd"
ORIGIN_WSL="pcbilpejofplmlkmlokkncfefgmpilmi"

HOST_DIR="$(cd "$(dirname "$0")" && pwd)"
HOST_PATH="$HOST_DIR/bluehost.py"
chmod +x "$HOST_PATH"

if [[ "$(uname -s)" == "Darwin" ]]; then
  TARGET_DIR="$HOME/Library/Application Support/Microsoft Edge/NativeMessagingHosts"
else
  TARGET_DIR="$HOME/.config/microsoft-edge/NativeMessagingHosts"
fi
mkdir -p "$TARGET_DIR"

MANIFEST="$TARGET_DIR/$HOST_NAME.json"
cat > "$MANIFEST" <<JSON
{
  "name": "$HOST_NAME",
  "description": "Native host for the Blue Background Toggler extension: launches GitHub Copilot CLI login.",
  "path": "$HOST_PATH",
  "type": "stdio",
  "allowed_origins": ["chrome-extension://$ORIGIN_PINNED/", "chrome-extension://$ORIGIN_WSL/"]
}
JSON

echo "Installed $HOST_NAME."
echo "Manifest: $MANIFEST"
echo "Allowed origins: chrome-extension://$ORIGIN_PINNED/, chrome-extension://$ORIGIN_WSL/"
echo "Remove with: rm '$MANIFEST'"
