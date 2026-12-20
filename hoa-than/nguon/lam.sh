#!/usr/bin/env bash
# lam.sh [thay giap rong quai]: dựng lại model bằng Blender chạy nền
cd "$(dirname "$0")"; "/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --factory-startup --python-exit-code 1 --python dung.py -- "$@" 2>&1 | grep -vE "INFO|^(Blender|Read|$)" | cut -c1-200 | tail -20
