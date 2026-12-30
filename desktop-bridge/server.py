#!/usr/bin/env python3
"""Local-only Wonder desktop bridge for Blender and Unreal Engine."""
from __future__ import annotations
import functools, json, math, os, re, secrets, shutil, subprocess, tempfile
from pathlib import Path
from urllib.parse import quote
import requests
from flask import Flask, jsonify, request, send_file

HOST = "127.0.0.1"
PORT = int(os.environ.get("WONDER_BRIDGE_PORT", "8765"))
CONFIG = Path.home() / ".config" / "barangel-wonder"
TOKEN_FILE = CONFIG / "bridge-token"
PROJECTS = Path.home() / "WonderForge" / "projects"
ORIGINS = {
    "https://barangel-wonder.vercel.app",
    "https://wandabarangel-max.github.io",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
}
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 2 * 1024 * 1024

def load_token():
    env = os.environ.get("WONDER_DESKTOP_BRIDGE_TOKEN", "").strip()
    if env:
        return env
    CONFIG.mkdir(parents=True, exist_ok=True)
    if TOKEN_FILE.exists():
        return TOKEN_FILE.read_text().strip()
    token = secrets.token_urlsafe(36)
    TOKEN_FILE.write_text(token)
    try: TOKEN_FILE.chmod(0o600)
    except OSError: pass
    print("\nWONDER DESKTOP BRIDGE TOKEN (copy into barAngel Forge):\n" + token + "\n")
    return token

TOKEN = load_token()

@app.after_request
def cors(response):
    origin = request.headers.get("Origin", "")
    allowed = origin in ORIGINS or (
        origin.startswith("https://barangel-wonder-") and origin.endswith("-wandabarangel-maxs-projects.vercel.app")
    )
    if allowed:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Headers"] = "Authorization,Content-Type"
        response.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
        response.headers["Access-Control-Allow-Private-Network"] = "true"
        response.headers["Access-Control-Max-Age"] = "600"
    return response

@app.before_request
def preflight():
    if request.method == "OPTIONS":
        return ("", 204)

def require_token(fn):
    @functools.wraps(fn)
    def wrapped(*args, **kwargs):
        supplied = (request.headers.get("Authorization", "") or "").replace("Bearer ", "", 1).strip()
        if not secrets.compare_digest(supplied, TOKEN):
            return jsonify(ok=False, error="Desktop bridge authentication failed."), 401
        return fn(*args, **kwargs)
    return wrapped

def binary_path():
    configured = os.environ.get("BLENDER_BIN", "").strip()
    return configured or shutil.which("blender")

def safe_slug(value):
    slug = re.sub(r"[^A-Za-z0-9_-]+", "-", str(value or "wonder-scene")).strip("-_")
    return (slug or "wonder-scene")[:60]

def vec(value, default, scale=False):
    if not isinstance(value, (list, tuple)) or len(value) != 3:
        value = default
    out = []
    for item in value:
        number = float(item)
        if not math.isfinite(number):
            raise ValueError("Scene coordinates must be finite numbers.")
        out.append(max(0.05, min(abs(number), 50.0)) if scale else max(-100.0, min(number, 100.0)))
    return out

@app.get("/health")
@require_token
def health():
    blender = bool(binary_path())
    unreal = False
    try:
        r = requests.get("http://127.0.0.1:30010/remote/info", timeout=2)
        unreal = r.ok
    except requests.RequestException:
        pass
    return jsonify(ok=True, version="1.0.0", blender=blender, unreal=unreal, host=HOST, port=PORT)

@app.post("/blender/scene")
@require_token
def blender_scene():
    binary = binary_path()
    if not binary:
        return jsonify(ok=False, error="Blender was not found. Install Blender or set BLENDER_BIN."), 503
    data = request.get_json(silent=True) or {}
    name = safe_slug(data.get("name"))
    objects = data.get("objects") if isinstance(data.get("objects"), list) else []
    if not objects or len(objects) > 30:
        return jsonify(ok=False, error="Provide between 1 and 30 primitive objects."), 400
    allowed = {"cube": "cube", "sphere": "uv_sphere", "cylinder": "cylinder", "cone": "cone", "torus": "torus", "plane": "plane"}
    clean = []
    for item in objects:
        if not isinstance(item, dict) or item.get("type") not in allowed:
            return jsonify(ok=False, error="Only cube, sphere, cylinder, cone, torus and plane primitives are allowed."), 400
        clean.append({
            "type": allowed[item["type"]],
            "name": safe_slug(item.get("name", item["type"])),
            "location": vec(item.get("location"), [0, 0, 0]),
            "scale": vec(item.get("scale"), [1, 1, 1], scale=True),
        })
    PROJECTS.mkdir(parents=True, exist_ok=True)
    blend = PROJECTS / (name + ".blend")
    preview = name + ".png"
    preview_path = PROJECTS / preview
    payload = json.dumps({"objects": clean, "blend": str(blend), "preview": str(preview_path)})
    script = r'''
import bpy, json, math
from mathutils import Vector
d = json.loads(%s)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for item in d["objects"]:
    kind = item["type"]
    if kind == "cube": bpy.ops.mesh.primitive_cube_add(size=1, location=item["location"])
    elif kind == "uv_sphere": bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=item["location"])
    elif kind == "cylinder": bpy.ops.mesh.primitive_cylinder_add(vertices=48, location=item["location"])
    elif kind == "cone": bpy.ops.mesh.primitive_cone_add(vertices=48, location=item["location"])
    elif kind == "torus": bpy.ops.mesh.primitive_torus_add(major_segments=48, minor_segments=12, location=item["location"])
    else: bpy.ops.mesh.primitive_plane_add(size=1, location=item["location"])
    obj = bpy.context.object
    obj.name = item["name"]
    obj.dimensions = item["scale"]
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
# Camera and lighting for a useful first render.
bpy.ops.object.camera_add(location=(8, -10, 7))
camera = bpy.context.object
camera.rotation_euler = (Vector((0, 0, 1.4)) - camera.location).to_track_quat("-Z", "Y").to_euler()
camera.data.lens = 48
bpy.context.scene.camera = camera
bpy.ops.object.light_add(type="AREA", location=(1, -4, 8))
light = bpy.context.object
light.data.energy = 1600
light.data.shape = "DISK"
light.data.size = 7
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = d["preview"]
scene.world.color = (0.12, 0.12, 0.12)
bpy.ops.wm.save_as_mainfile(filepath=d["blend"])
bpy.ops.render.render(write_still=True)
''' % repr(payload)
    with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8") as tmp:
        tmp.write(script)
        script_path = tmp.name
    try:
        result = subprocess.run([binary, "--background", "--python", script_path],
            capture_output=True, text=True, timeout=300, check=False)
    except subprocess.TimeoutExpired:
        return jsonify(ok=False, error="Blender scene build exceeded 5 minutes."), 504
    finally:
        try: Path(script_path).unlink(missing_ok=True)
        except OSError: pass
    if result.returncode != 0 or not preview_path.exists():
        return jsonify(ok=False, error="Blender could not create the scene.", detail=(result.stderr or result.stdout)[-1200:]), 502
    return jsonify(ok=True, blend_file=str(blend), preview_file=preview,
        message="Blender scene saved and rendered.")

@app.get("/files/<path:name>")
@require_token
def get_file(name):
    if "/" in name or "\\" in name or name.startswith("."):
        return jsonify(ok=False, error="Invalid file name."), 400
    path = PROJECTS / name
    if not path.is_file() or path.parent.resolve() != PROJECTS.resolve():
        return jsonify(ok=False, error="File not found."), 404
    return send_file(path, as_attachment=False)


@app.get("/system/status")
@require_token
def system_status():
    tools = {
        "rust": ["rustc"], "c": ["gcc", "clang"], "cpp": ["g++", "clang++"],
        "julia": ["julia"], "mojo": ["mojo"], "javascript": ["node"], "python": ["python3", "python"],
        "docker": ["docker"], "podman": ["podman"],
    }
    found = {}
    for name, candidates in tools.items():
        found[name] = next((shutil.which(candidate) for candidate in candidates if shutil.which(candidate)), None)
    return jsonify(ok=True, tools=found, workspace=str(PROJECTS))

def _limits(cpu_seconds=12, memory_mb=1024):
    try:
        import resource
        resource.setrlimit(resource.RLIMIT_CPU, (cpu_seconds, cpu_seconds))
        resource.setrlimit(resource.RLIMIT_FSIZE, (8 * 1024 * 1024, 8 * 1024 * 1024))
        resource.setrlimit(resource.RLIMIT_NOFILE, (64, 64))
        resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
        memory = memory_mb * 1024 * 1024
        resource.setrlimit(resource.RLIMIT_AS, (memory, memory))
    except Exception:
        pass

@app.post("/compile")
@require_token
def compile_code():
    data = request.get_json(silent=True) or {}
    language = str(data.get("language") or "").lower()
    source = data.get("source")
    if not isinstance(source, str) or not source.strip():
        return jsonify(ok=False, error="Enter source code first."), 400
    if len(source) > 64000:
        return jsonify(ok=False, error="Source is limited to 64 KB."), 413
    names = {
        "rust": ("main.rs", ["rustc", "--edition=2021", "main.rs", "-o", "program"], ["./program"]),
        "c": ("main.c", ["gcc", "-std=c17", "-O0", "main.c", "-o", "program"], ["./program"]),
        "cpp": ("main.cpp", ["g++", "-std=c++20", "-O0", "main.cpp", "-o", "program"], ["./program"]),
        "javascript": ("main.js", None, ["node", "--disable-proto=throw", "main.js"]),
        "python": ("main.py", None, ["python3", "-I", "main.py"]),
        "julia": ("main.jl", None, ["julia", "--startup-file=no", "--history-file=no", "main.jl"]),
        "mojo": ("main.mojo", None, ["mojo", "run", "main.mojo"]),
    }
    if language not in names:
        return jsonify(ok=False, error="Choose Rust, C, C++, JavaScript, Python, Julia or Mojo."), 400
    filename, compile_cmd, run_cmd = names[language]
    compiler = (compile_cmd or run_cmd)[0]
    if not shutil.which(compiler):
        return jsonify(ok=False, error=language + " toolchain is not installed on this computer. Install it, restart the bridge and refresh tool status."), 501
    with tempfile.TemporaryDirectory(prefix="wonder-computer-") as folder:
        root = Path(folder)
        (root / filename).write_text(source, encoding="utf-8")
        compile_output = ""
        if compile_cmd:
            try:
                built = subprocess.run(compile_cmd, cwd=folder, capture_output=True, text=True,
                    timeout=90, check=False, preexec_fn=(lambda: _limits(90, 2048)) if os.name == "posix" else None)
            except subprocess.TimeoutExpired:
                return jsonify(ok=False, error="Compilation exceeded 90 seconds."), 504
            compile_output = (built.stdout + "\n" + built.stderr)[-8000:]
            if built.returncode:
                return jsonify(ok=True, compiled=False, exit_code=built.returncode,
                    output=compile_output, error="Compiler reported an error.")
        try:
            result = subprocess.run(run_cmd, cwd=folder, capture_output=True, text=True,
                timeout=15, check=False, preexec_fn=(lambda: _limits(12, 1024)) if os.name == "posix" else None)
        except subprocess.TimeoutExpired:
            return jsonify(ok=False, compiled=bool(compile_cmd), error="Program exceeded the 15-second execution limit.", output=compile_output), 504
        output = (compile_output + "\n" + result.stdout + "\n" + result.stderr)[-12000:]
        return jsonify(ok=True, compiled=True, exit_code=result.returncode, output=output,
            message="Completed." if result.returncode == 0 else "Program exited with a non-zero status.")

@app.get("/unreal/status")
@require_token
def unreal_status():
    try:
        r = requests.get("http://127.0.0.1:30010/remote/info", timeout=4)
        if not r.ok:
            return jsonify(ok=False, error="Unreal Remote Control returned HTTP " + str(r.status_code)), 502
        return jsonify(ok=True, connected=True, info=r.json())
    except requests.RequestException:
        return jsonify(ok=False, error="Unreal Remote Control is not reachable. Enable the Web Remote Control plugin and start the local server on port 30010."), 503

@app.post("/unreal/console")
@require_token
def unreal_console():
    data = request.get_json(silent=True) or {}
    command = str(data.get("command") or "").strip().lower()
    allowed = {"stat fps", "stat unit", "stat gpu", "stat scenerendering", "stat memory"}
    if command not in allowed:
        return jsonify(ok=False, error="Only safe diagnostic commands are enabled in this bridge."), 400
    payload = {
        "objectPath": "/Script/Engine.Default__KismetSystemLibrary",
        "functionName": "ExecuteConsoleCommand",
        "parameters": {"Command": command},
        "generateTransaction": True,
    }
    try:
        r = requests.put("http://127.0.0.1:30010/remote/object/call", json=payload, timeout=8)
        if not r.ok:
            return jsonify(ok=False, error="Unreal Remote Control returned HTTP " + str(r.status_code), detail=r.text[:500]), 502
        return jsonify(ok=True, response=r.json())
    except requests.RequestException:
        return jsonify(ok=False, error="Could not call Unreal Remote Control. Check plugin and port 30010."), 503

if __name__ == "__main__":
    print("Wonder desktop bridge listening on http://127.0.0.1:" + str(PORT))
    print("Local token file: " + str(TOKEN_FILE))
    app.run(host=HOST, port=PORT, debug=False, threaded=False)
