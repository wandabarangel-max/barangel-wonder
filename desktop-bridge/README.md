# Wonder desktop bridge

This bridge runs on your own Ubuntu / Windows development computer. It does not install Blender or Unreal for you. It exposes a small authenticated localhost API to barAngel Forge.

## Ubuntu setup

1. Install Blender from https://www.blender.org/download/
2. Install Python 3.10+.
3. In this folder run:
   python3 -m venv .venv
   . .venv/bin/activate
   pip install -r requirements.txt
   python server.py
4. On first run, copy the token printed in the terminal. It is also stored with owner-only permissions at ~/.config/barangel-wonder/bridge-token.
5. In Wonder AI → barAngel Forge → 3D bridges, paste the token and connect.
6. Use Create test workshop scene. The bridge saves a .blend file and a PNG preview under ~/WonderForge/projects.

If Blender is not on PATH, set BLENDER_BIN to the full Blender executable path before starting the bridge.

## Unreal Engine

1. Open the Unreal project.
2. Enable the Web Remote Control plugin in Edit → Plugins.
3. Restart the editor if requested.
4. Start the Web Remote Control HTTP server on localhost port 30010 using the plugin's project settings.
5. In Forge, connect the local bridge and choose Test Unreal connection.

The initial bridge only exposes connection checks and a short allowlist of non-destructive diagnostic console commands. It does not execute arbitrary shell commands or arbitrary Unreal console input.

## Security

- The bridge binds only to 127.0.0.1, not the public network.
- Every API call requires the random bearer token.
- The token file is stored with mode 0600 where supported.
- Blender scene generation accepts only a small allowlist of primitive object types and numeric transforms.
- Unreal console access is restricted to diagnostic commands.
- Do not expose port 8765 through a router, tunnel or public reverse proxy.


## Virtual computer and compiler panel

In Forge → Virtual computer, select Rust, C, C++, JavaScript, Python, Julia or Mojo and run the source through the local bridge. The bridge checks whether the matching compiler/runtime exists on the computer. Install missing toolchains separately and restart the bridge.

Compilation uses argument arrays (not shell strings), temporary working directories, timeouts, capped source/output sizes and basic process resource limits. It is a local development convenience, not a hardened hostile-code sandbox. Run only code you trust, and keep the bridge bound to localhost.
