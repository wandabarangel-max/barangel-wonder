#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
echo "barAngel Engineering Lab — Ubuntu setup"
echo "This creates an isolated Python environment in .venv; it does not alter system Python."
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required. Install python3 and python3-venv using your Ubuntu package manager."
  exit 1
fi
if ! python3 -m venv --help >/dev/null 2>&1; then
  echo "Python venv support is missing. Install python3-venv, then rerun this script."
  exit 1
fi
if ! python3 -m venv .venv; then
  echo "Installing the Ubuntu venv support package..."
  rm -rf .venv
  sudo apt-get update
  sudo apt-get install -y python3-venv
  python3 -m venv .venv
fi
source .venv/bin/activate
python -m pip install --upgrade pip wheel
python -m pip install -r requirements-lab.txt
if [[ "${1:-}" == "--simulation" ]]; then
  python -m pip install -r requirements-simulation.txt
fi
cat <<'EOF'

BARANGEL LAB READY
Activate:  source .venv/bin/activate
Notebook:  jupyter lab
Python:    python
Deactivate: deactivate

Optional simulation add-ons:
  ./scripts/setup-ubuntu-lab.sh --simulation

Optional desktop applications (large downloads; install separately):
  sudo apt update
  sudo apt install freecad openscad blender

Heavy AI models and GPU runtimes are deliberately not installed automatically.
Check disk space, RAM, GPU support and each project's licence before installing.
EOF
