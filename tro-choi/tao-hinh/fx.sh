#!/usr/bin/env bash
# fx.sh [tên...]       : dựng lại 9 GLB hiệu ứng kỹ năng (nen hat nhiet trangthai mol tocdo cotap noinang rong) vào public/model/fx_*.glb
# fx.sh xem [tên...]   : chụp ảnh xem thử vào fx-xem/*.png (co | co+pro | co+pro+toi)
cd "$(dirname "$0")"; ex=fx.py; if [ "$1" = xem ]; then ex=fx_xem.py; shift; fi
"/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --factory-startup --python-exit-code 1 --python $ex -- "$@" 2>&1 | grep -vE "INFO|^(Blender|Read|$)|Deprecat|use_nodes" | cut -c1-300 | tail -30
