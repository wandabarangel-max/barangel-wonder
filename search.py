"""Compatibility facade for Wonder's federated Python resource engine.

Existing backend routes import this module. Keep the public names stable while the
expanded engine searches open research APIs, OER indexes, public video platforms,
social search indexes and the broader public web.
"""
from wonder_resource_engine import (
    SOURCES,
    arxiv,
    archive,
    archive_videos,
    commons_images,
    crossref,
    ddg,
    doaj,
    extract_page,
    instagram,
    image_search,
    openverse_images,
    nasa,
    openalex,
    oer,
    peertube,
    quick,
    run,
    skillscommons,
    tiktok,\n    telegram,\n    social,
    vimeo,
    wikipedia,
    wikiversity,
    web_search,
    youtube,
)
