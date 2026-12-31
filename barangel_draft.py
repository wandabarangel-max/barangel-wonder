"""barAngel Draft: safe first-stage 2D technical drawing language.

This interpreter accepts declarative geometry only. It does not execute Python,
shell commands, filesystem operations, network requests or embedded expressions.
"""
from __future__ import annotations

import math
import shlex
from html import escape

MAX_SOURCE = 20_000
MAX_COMMANDS = 2_000
MAX_COORD = 1_000_000
UNITS = {"mm", "cm", "m", "in"}


class DraftError(ValueError):
    """A source or geometry error with a safe user-facing message."""


def _number(value: str, line: int) -> float:
    try:
        result = float(value)
    except (TypeError, ValueError):
        raise DraftError(f"Line {line}: expected a number.")
    if not math.isfinite(result) or abs(result) > MAX_COORD:
        raise DraftError(f"Line {line}: coordinate is outside the supported range.")
    return result


def _fmt(value: float) -> str:
    return str(int(value)) if value.is_integer() else f"{value:.4f}".rstrip("0").rstrip(".")


def run(source: str) -> dict:
    if not isinstance(source, str):
        raise DraftError("Drawing source must be text.")
    if len(source) > MAX_SOURCE:
        raise DraftError("Drawing source is too large (20 KB maximum).")

    units = "mm"
    title = "barAngel Draft drawing"
    layer = "0"
    shapes = []
    warnings = []
    for line_no, raw in enumerate(source.splitlines(), 1):
        stripped = raw.strip()
        if not stripped or stripped.startswith("#") or stripped.startswith("//"):
            continue
        try:
            parts = shlex.split(stripped, comments=True, posix=True)
        except ValueError:
            raise DraftError(f"Line {line_no}: invalid quoted text.")
        if not parts:
            continue
        command, args = parts[0].lower(), parts[1:]
        if command == "drawing":
            if len(args) != 1:
                raise DraftError(f"Line {line_no}: drawing requires one quoted title.")
            title = args[0][:120]
        elif command == "units":
            if len(args) != 1 or args[0].lower() not in UNITS:
                raise DraftError(f"Line {line_no}: units must be mm, cm, m or in.")
            units = args[0].lower()
        elif command == "layer":
            if len(args) != 1 or len(args[0]) > 60:
                raise DraftError(f"Line {line_no}: layer requires one short name.")
            layer = args[0]
        elif command == "line":
            if len(args) != 5:
                raise DraftError(f"Line {line_no}: line syntax is line name x1 y1 x2 y2.")
            name = args[0]
            x1, y1, x2, y2 = (_number(v, line_no) for v in args[1:])
            shapes.append({"type": "line", "name": name, "layer": layer,
                           "x1": x1, "y1": y1, "x2": x2, "y2": y2})
        elif command == "rect":
            if len(args) != 5:
                raise DraftError(f"Line {line_no}: rect syntax is rect name x y width height.")
            name = args[0]
            x, y, width, height = (_number(v, line_no) for v in args[1:])
            if width <= 0 or height <= 0:
                raise DraftError(f"Line {line_no}: rectangle width and height must be positive.")
            shapes.append({"type": "rect", "name": name, "layer": layer,
                           "x": x, "y": y, "width": width, "height": height})
        elif command == "circle":
            if len(args) != 4:
                raise DraftError(f"Line {line_no}: circle syntax is circle name cx cy radius.")
            name = args[0]
            cx, cy, radius = (_number(v, line_no) for v in args[1:])
            if radius <= 0:
                raise DraftError(f"Line {line_no}: circle radius must be positive.")
            shapes.append({"type": "circle", "name": name, "layer": layer,
                           "cx": cx, "cy": cy, "radius": radius})
        elif command == "text":
            if len(args) < 4:
                raise DraftError(f"Line {line_no}: text syntax is text name x y \"label\".")
            name = args[0]
            x, y = _number(args[1], line_no), _number(args[2], line_no)
            label = " ".join(args[3:])[:240]
            shapes.append({"type": "text", "name": name, "layer": layer,
                           "x": x, "y": y, "text": label})
        elif command == "dimension":
            if len(args) != 5:
                raise DraftError(f"Line {line_no}: dimension syntax is dimension name x1 y1 x2 y2.")
            name = args[0]
            x1, y1, x2, y2 = (_number(v, line_no) for v in args[1:])
            length = math.hypot(x2 - x1, y2 - y1)
            shapes.append({"type": "dimension", "name": name, "layer": layer,
                           "x1": x1, "y1": y1, "x2": x2, "y2": y2,
                           "length": length})
        else:
            raise DraftError(f"Line {line_no}: unsupported command '{command}'.")
        if len(shapes) > MAX_COMMANDS:
            raise DraftError("Drawing contains too many geometry commands.")

    if not shapes:
        raise DraftError("Add at least one line, rectangle, circle, text or dimension.")
    xs, ys = [], []
    for shape in shapes:
        if shape["type"] == "line" or shape["type"] == "dimension":
            xs.extend([shape["x1"], shape["x2"]]); ys.extend([shape["y1"], shape["y2"]])
        elif shape["type"] == "rect":
            xs.extend([shape["x"], shape["x"] + shape["width"]])
            ys.extend([shape["y"], shape["y"] + shape["height"]])
        elif shape["type"] == "circle":
            xs.extend([shape["cx"] - shape["radius"], shape["cx"] + shape["radius"]])
            ys.extend([shape["cy"] - shape["radius"], shape["cy"] + shape["radius"]])
        else:
            xs.append(shape["x"]); ys.append(shape["y"])
    margin = max(4.0, max(max(xs) - min(xs), max(ys) - min(ys)) * 0.06)
    left, top = min(xs) - margin, min(ys) - margin
    width, height = max(xs) - min(xs) + 2 * margin, max(ys) - min(ys) + 2 * margin
    elements = []
    for shape in shapes:
        typ = shape["type"]
        if typ == "line":
            elements.append(f'<line x1="{_fmt(shape["x1"])}" y1="{_fmt(shape["y1"])}" x2="{_fmt(shape["x2"])}" y2="{_fmt(shape["y2"])}"/>')
        elif typ == "rect":
            elements.append(f'<rect x="{_fmt(shape["x"])}" y="{_fmt(shape["y"])}" width="{_fmt(shape["width"])}" height="{_fmt(shape["height"])}"/>')
        elif typ == "circle":
            elements.append(f'<circle cx="{_fmt(shape["cx"])}" cy="{_fmt(shape["cy"])}" r="{_fmt(shape["radius"])}"/>')
        elif typ == "text":
            elements.append(f'<text x="{_fmt(shape["x"])}" y="{_fmt(shape["y"])}">{escape(shape["text"])}</text>')
        elif typ == "dimension":
            label = _fmt(shape["length"]) + " " + units
            mx, my = (shape["x1"] + shape["x2"]) / 2, (shape["y1"] + shape["y2"]) / 2
            elements.append(f'<line class="dimension" x1="{_fmt(shape["x1"])}" y1="{_fmt(shape["y1"])}" x2="{_fmt(shape["x2"])}" y2="{_fmt(shape["y2"])}"/><text x="{_fmt(mx)}" y="{_fmt(my - 2)}">{escape(label)}</text>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{_fmt(left)} {_fmt(top)} {_fmt(width)} {_fmt(height)}" role="img" aria-label="{escape(title)}">'
           '<style>line,rect,circle{fill:none;stroke:#163b60;stroke-width:0.8}text{fill:#9b6b12;font:3px sans-serif}.dimension{stroke:#b4862c;stroke-dasharray:2 1}</style>'
           + "".join(elements) + "</svg>")
    return {"ok": True, "language": "barAngel Draft", "version": "0.1",
            "title": title, "units": units, "geometry": shapes, "svg": svg,
            "warnings": warnings,
            "note": "Safe 2D interpreter prototype. Parametric constraints, DXF export and native CAD integration are not implemented yet."}
