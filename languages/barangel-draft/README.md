# barAngel Draft — language specification 0.1

barAngel Draft is a declarative language for describing 2D technical drawings and engineering layouts. Its first runtime is a safe interpreter that converts drawing commands into SVG. It is not yet a parametric CAD system or a native compiler.

## Design goals

- Readable, compact source for engineering sketches and diagrams.
- Explicit units and named layers.
- Predictable geometry with bounded coordinates and command counts.
- No embedded host-language execution, imports, shell, filesystem or network access.
- Machine-readable geometry records and SVG preview output.
- A future path to constraints, dimensions, DXF and CAD interchange.

## Current syntax

One command per line. Blank lines and lines beginning with `#` or `//` are comments.

```text
drawing "Mounting Plate"
units mm
layer outline
rect plate 0 0 120 80
layer holes
circle hole_a 20 20 5
circle hole_b 100 20 5
line centreline 60 0 60 80
dimension plate_width 0 0 120 0
text label 5 74 "barAngel Draft"
```

Supported commands:

| Command | Form | Meaning |
|---|---|---|
| `drawing` | `drawing "Title"` | Set drawing title |
| `units` | `units mm` | Set mm, cm, m or in |
| `layer` | `layer outline` | Set the current named layer |
| `line` | `line name x1 y1 x2 y2` | Draw a line |
| `rect` | `rect name x y width height` | Draw a rectangle |
| `circle` | `circle name cx cy radius` | Draw a circle |
| `dimension` | `dimension name x1 y1 x2 y2` | Draw a linear dimension and label |
| `text` | `text name x y "label"` | Add text |

## Current implementation

- Python interpreter: `barangel_draft.py`.
- API: `POST /api/forge/draft/run` with JSON body `{"code":"..."}`.
- Output: validated geometry records and an SVG preview.
- Source limit: 20 KB.
- Geometry limit: 2,000 elements.
- Coordinate magnitude limit: 1,000,000 drawing units.
- Only the declared geometry commands are accepted.

## Planned compiler and CAD stages

1. Formal grammar and source-location diagnostics.
2. Typed drawing IR and unit-aware geometry.
3. Constraints, dimensions, tolerances, snapping and parametric variables.
4. SVG export refinement and DXF export.
5. Import/export adapters for CAD systems, tested against actual files.
6. A bytecode or native compiler only after the typed IR and geometry tests are stable.
7. CAD workbench, visual editor, undo/redo, layers, reusable parts and assemblies.

## Engineering note

A rendered preview is not a certified manufacturing drawing. Before fabrication, verify units, dimensions, tolerances, material, fits, datums, manufacturing method and revision status in a qualified CAD/drawing workflow.
