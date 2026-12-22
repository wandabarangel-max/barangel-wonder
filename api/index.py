"""Vercel serverless entrypoint for the existing Wonder AI Flask application."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
root_text = str(ROOT)
if root_text not in sys.path:
    sys.path.insert(0, root_text)

from app import app  # noqa: E402,F401
from agent_control import bp as agent_control_bp  # noqa: E402
app.register_blueprint(agent_control_bp)
