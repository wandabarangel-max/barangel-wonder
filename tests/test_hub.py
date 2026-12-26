import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_hub_is_wired():
    page = (ROOT / "index.html").read_text()
    for name in ("v-aispace", "v-freecourses", "v-faith", "v-movies", "barangel-hub.js", "barangel-hub.css"):
        assert name in page


def test_hub_links_are_https():
    hub = json.loads((ROOT / "data/hub.json").read_text())
    rows = sum(hub["ai"].values(), []) + hub["courses"] + hub["original"] + hub["study"] + hub["texts"] + hub["lw_links"] + hub["movie_sites"]
    for row in rows:
        assert row["url"].startswith("https://") or "collections.imj.org.il" in row["url"]


def test_bible_is_the_default_tab():
    source = (ROOT / "barangel-hub.js").read_text()
    assert "?sub:'bible'" in source
