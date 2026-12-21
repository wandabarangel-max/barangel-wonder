#!/usr/bin/env bash
set -euo pipefail
echo "barAngel Desktop Engineering Tools"
echo "This installs desktop packages from your Ubuntu repositories."
echo "FreeCAD, OpenSCAD and Blender can require substantial disk space."
read -r -p "Continue with apt installation? [y/N] " answer
case "$answer" in y|Y|yes|YES) ;; *) echo "Cancelled."; exit 0;; esac
sudo apt update
sudo apt install -y freecad openscad blender
echo "Installed packages requested. Launch FreeCAD, OpenSCAD or Blender from your app menu."
