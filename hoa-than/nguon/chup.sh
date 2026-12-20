#!/usr/bin/env bash
# chup.sh <trang.html> <tham số sau dấu #> <rộng,cao> <ảnh ra.png> : chụp trang bằng Chrome ẩn
set -e
url="file:///$(cygpath -m "$(realpath "$1")" | sed 's/ /%20/g')#$2"; ra="$(cygpath -m "$4")"; ho="$(cygpath -m "${TMPDIR:-/tmp}")/chrome-chup-$$"
rm -f "$4"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=d3d11 --enable-gpu --allow-file-access-from-files --hide-scrollbars --user-data-dir="$ho" \
  --window-size="$3" --virtual-time-budget=60000 --run-all-compositor-stages-before-draw --enable-logging=stderr --v=0 --screenshot="$ra" "$url" 2>&1 | grep -E "CONSOLE|written|rror:" | cut -c1-600 | head -12 || true
rm -rf "$ho"; test -s "$4"
