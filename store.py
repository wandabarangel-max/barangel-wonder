"""Tiny persistence layer: .env loader, runtime JSON files, optional GitHub publishing.

Vercel's deployed source tree is read-only. On Vercel, the runtime cache therefore
lives under /tmp; it is intentionally ephemeral. Durable secrets belong in the
platform's encrypted environment variables, never in the repository.
""".strip() + "\n" + """import os
import json
import base64
import threading
from pathlib import Path

import requests

BASE = Path(__file__).resolve().parent
# Vercel mounts /var/task read-only. /tmp is writable but instance-local, so use it
# only as a cache; credentials that must survive deploys belong in Vercel env vars.
_runtime_override = os.environ.get("WONDER_RUNTIME_DIR", "").strip()
if _runtime_override:
    RUNTIME = Path(_runtime_override)
elif os.environ.get("VERCEL") == "1" or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"):
    RUNTIME = Path("/tmp/barangel-wonder-runtime")
else:
    RUNTIME = BASE / "runtime"
UPLOADS = RUNTIME / "uploads"
for _d in (RUNTIME, UPLOADS):
    _d.mkdir(parents=True, exist_ok=True)
_lock = threading.Lock()


def load_env():
    """Load backend/.env (real environment variables win)."""
    p = BASE / ".env"
    if not p.exists():
        return
    for line in p.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k, v = k.strip(), v.strip().strip('"').strip("'")
        if k and not os.environ.get(k):
            os.environ[k] = v


def read_json(name, default=None):
    try:
        with _lock:
            return json.loads((RUNTIME / name).read_text(encoding="utf-8"))
    except Exception:
        return default


def write_json(name, obj):
    p = RUNTIME / name
    with _lock:
        tmp = p.with_suffix(".tmp")
        tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(p)


def cloud_configured():
    return bool(os.environ.get("WONDER_CLOUD_URL") and os.environ.get("WONDER_CLOUD_TOKEN"))


def cloud_request(method, path, data=None, content_type=None, timeout=30):
    """Server-to-server request to the optional Wonder AI Cloud Worker."""
    base = os.environ.get("WONDER_CLOUD_URL", "").rstrip("/")
    token = os.environ.get("WONDER_CLOUD_TOKEN", "")
    if not (base and token):
        return None
    headers = {"Authorization": "Bearer " + token}
    if content_type:
        headers["Content-Type"] = content_type
    try:
        return requests.request(method, base + path, headers=headers, data=data, timeout=timeout)
    except requests.RequestException:
        return None



# ---------------------------------------------------------------- GitHub ----
def gh_conf():
    tok, repo = os.environ.get("GITHUB_TOKEN"), os.environ.get("GITHUB_REPO")
    if not (tok and repo):
        return None
    return tok, repo, os.environ.get("GITHUB_BRANCH", "main")


def _gh_headers(tok):
    return {
        "Authorization": f"Bearer {tok}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "barAngelWonder",
    }


def gh_publish(path, data: bytes, message):
    """Create/update a file in the repo. Returns {ok, reason?}."""
    c = gh_conf()
    if not c:
        return {"ok": False, "reason": "GITHUB_TOKEN / GITHUB_REPO not set (saved on server only)"}
    tok, repo, branch = c
    url = f"https://api.github.com/repos/{repo}/contents/{path}"
    h = _gh_headers(tok)
    try:
        sha = None
        r = requests.get(url, headers=h, params={"ref": branch}, timeout=20)
        if r.status_code == 200:
            sha = r.json().get("sha")
        body = {"message": message, "content": base64.b64encode(data).decode(), "branch": branch}
        if sha:
            body["sha"] = sha
        r = requests.put(url, headers=h, json=body, timeout=60)
        if r.status_code in (200, 201):
            return {"ok": True, "path": path}
        return {"ok": False, "reason": f"GitHub {r.status_code}: {r.text[:200]}"}
    except Exception as e:
        return {"ok": False, "reason": f"GitHub error: {e}"}


def gh_get_json(path, default=None):
    c = gh_conf()
    if not c:
        return default
    tok, repo, branch = c
    try:
        r = requests.get(
            f"https://api.github.com/repos/{repo}/contents/{path}",
            headers=_gh_headers(tok), params={"ref": branch}, timeout=20,
        )
        if r.status_code == 200:
            return json.loads(base64.b64decode(r.json()["content"]).decode("utf-8"))
    except Exception:
        pass
    return default


def gh_check():
    c = gh_conf()
    if not c:
        return {"ok": False, "reason": "GITHUB_TOKEN / GITHUB_REPO not set"}
    tok, repo, branch = c
    try:
        r = requests.get(f"https://api.github.com/repos/{repo}", headers=_gh_headers(tok), timeout=20)
        if r.status_code == 200:
            perms = r.json().get("permissions", {})
            return {"ok": True, "repo": repo, "branch": branch, "push": bool(perms.get("push"))}
        return {"ok": False, "reason": f"GitHub {r.status_code}: {r.text[:160]}"}
    except Exception as e:
        return {"ok": False, "reason": str(e)}


def load_data(name, default=None):
    """Owner-editable content: GitHub (source of truth) -> runtime cache -> default."""
    v = gh_get_json(f"data/{name}.json", None)
    if v is None:
        v = read_json(f"data-{name}.json", None)
    return default if v is None else v


def save_data(name, obj):
    write_json(f"data-{name}.json", obj)
    pub = gh_publish(
        f"data/{name}.json",
        json.dumps(obj, ensure_ascii=False, indent=2).encode("utf-8"),
        f"Wonder admin: update {name}.json",
    )
    return pub
