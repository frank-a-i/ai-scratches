#!/usr/bin/env python3
"""Native messaging host for the Blue Background Toggler extension.

Speaks the Chromium native messaging protocol on stdio (4-byte little-endian
length prefix + UTF-8 JSON) and launches the real GitHub Copilot CLI login:

    copilot login --device-code

The device-code flow is forced because its output is plain text ("To
authenticate, visit https://github.com/login/device and enter code XXXX-XXXX")
that the extension panel can display and link to. Requires Python 3.
"""

import json
import os
import struct
import subprocess
import sys
import threading

HOST_NAME = "com.frankaibluetoggle.bluehost"
LOGIN_ARGS = ["login", "--device-code"]
MAX_MESSAGE_BYTES = 64 * 1024 * 1024


def read_message():
    raw_length = sys.stdin.buffer.read(4)
    if len(raw_length) < 4:
        return None
    length = struct.unpack("<I", raw_length)[0]
    if length == 0 or length > MAX_MESSAGE_BYTES:
        return None
    data = sys.stdin.buffer.read(length)
    if len(data) < length:
        return None
    return json.loads(data.decode("utf-8"))


def send_message(obj):
    data = json.dumps(obj).encode("utf-8")
    sys.stdout.buffer.write(struct.pack("<I", len(data)))
    sys.stdout.buffer.write(data)
    sys.stdout.buffer.flush()


def find_copilot():
    """Return the Popen argument list for the copilot CLI on this platform."""
    copilot = "copilot.exe" if os.name == "nt" else "copilot"
    return [copilot] + LOGIN_ARGS


def stream_output(proc):
    try:
        for raw in iter(proc.stdout.readline, b""):
            send_message({"output": raw.decode("utf-8", "replace").rstrip("\r\n")})
        proc.wait()
        send_message({"done": True, "code": proc.returncode})
    except Exception as err:  # pragma: no cover - defensive
        send_message({"done": True, "code": -1, "error": str(err)})


def main():
    while True:
        try:
            msg = read_message()
        except Exception as err:
            send_message({"error": "bad message: " + str(err)})
            continue
        if msg is None:
            return  # stdin closed: the extension ended the session

        command = msg.get("command")
        if command == "exit":
            return
        if command != "copilot-login":
            send_message({"error": "unknown command: " + str(command)})
            continue

        try:
            # On Windows, copilot may be a .cmd shim; use shell resolution.
            if os.name == "nt":
                proc = subprocess.Popen(
                    " ".join(find_copilot()),
                    shell=True,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    stdin=subprocess.DEVNULL,
                )
            else:
                proc = subprocess.Popen(
                    find_copilot(),
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    stdin=subprocess.DEVNULL,
                )
        except FileNotFoundError:
            send_message({"done": True, "code": 127,
                         "error": "copilot CLI not found on PATH"})
            continue

        threading.Thread(target=stream_output, args=(proc,), daemon=True).start()


if __name__ == "__main__":
    main()
