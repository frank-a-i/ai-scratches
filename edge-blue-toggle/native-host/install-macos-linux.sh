#!/usr/bin/env bash
# Installs the native messaging host for the Blue Background Toggler extension.
# Run once from the native-host folder:  ./install-macos-linux.sh
# Requirements: Edge, Python 3 ("python3"), the "copilot" CLI on PATH.
set -euo pipefail

HOST_NAME="com.frankaibluetoggle.bluehost"
EXTENSION_ID="bchpcdikgmnlaifojidcijhnflmhfgbd"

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
  "allowed_origins": ["chrome-extension://$EXTENSION_ID/"]
}
JSON

echo "Installed $HOST_NAME."
echo "Manifest: $MANIFEST"
echo "Allowed origin: chrome-extension://$EXTENSION_ID/"
echo "Remove with: rm '$MANIFEST'"
