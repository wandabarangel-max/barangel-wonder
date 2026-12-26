import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_hub_is_wired():
    page = (ROOT / "index.html").read_text()
    for name in ("v-aispace", "v-freecourses", "v-faith", "v-movies", "barangel-hub.js", "barangel-hub.css"):
        assert name in page


def test_hub_links_are_https():
    hub = json.loads((ROOT / "data/hub.json").read_text())
    rows = sum(hub["ai"].values(), []) + hub["courses"] + hub["original"] + hub["study"] + hub["texts"] + hub["lw_links"]
    for row in rows:
        assert row["url"].startswith("https://") or "collections.imj.org.il" in row["url"]


def test_bible_is_the_default_tab():
    source = (ROOT / "barangel-hub.js").read_text()
    assert "?sub:'bible'" in source


def test_cinema_plays_inside_the_app():
    cinema = json.loads((ROOT / "data/cinema.json").read_text())
    for row in cinema["rows"]:
        for item in row["items"]:
            assert {"yt", "list", "blender", "concept"} & item.keys() or item["url"].startswith("https://")
            if item.get("concept"):
                assert item.get("synopsis") and item.get("art")
    for image, _, _ in cinema["reel"]:
        assert (ROOT / image).is_file()


def test_cinema_has_custom_fallback_posters_and_more_african_titles():
    source = (ROOT / "barangel-hub.js").read_text(encoding="utf-8")
    cinema = json.loads((ROOT / "data/cinema.json").read_text(encoding="utf-8"))
    items = [item for row in cinema["rows"] for item in row["items"]]
    assert "const posterFor=" in source
    assert "data-fallback=" in source
    assert any(item.get("yt") == "VTywX_dkHZg" for item in items)
    assert any(item.get("yt") == "KEoGrbKAyKE" for item in items)
    assert len([item for item in items if item.get("concept")]) >= 8


def test_media_model_catalogues_remain_valid_json():
    models = json.loads((ROOT / "data/media_models.json").read_text(encoding="utf-8"))
    sites = json.loads((ROOT / "data/free_api_catalog.json").read_text(encoding="utf-8"))
    assert any(item.get("id") == "fal-nano-banana-21" for item in models["image"])
    assert any(item.get("id") == "fal-kling-45" for item in models["video"])
    assert any(item.get("name") == "PixVerse" for item in sites)


def test_only_the_chosen_wonder_panel_shows():
    assert "#v-wonder .wgrid>.wpane:not(.on){display:none!important}" in (ROOT / "barangel-pure.css").read_text()
