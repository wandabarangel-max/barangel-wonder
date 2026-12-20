"""Wonder-owned source retrieval and provenance normalisation.

Search providers may change; this module keeps one stable source-record contract.
It never invents a source, publication date, licence or attribution.
"""
from __future__ import annotations
from datetime import datetime, timezone
from urllib.parse import urlparse

def normalise(item: dict) -> dict:
    row = item if isinstance(item, dict) else {}
    url = str(row.get("url") or row.get("link") or "").strip()
    host = urlparse(url).netloc.lower() if url else ""
    return {
        "title": str(row.get("title") or "Untitled source")[:500],
        "url": url,
        "snippet": str(row.get("snippet") or row.get("description") or "")[:2500],
        "source": str(row.get("source") or host or "unknown")[:160],
        "publisher": str(row.get("publisher") or "")[:250],
        "author": str(row.get("author") or "")[:250],
        "published_at": row.get("published_at") or row.get("date") or None,
        "retrieved_at": datetime.now(timezone.utc).isoformat(),
        "licence": row.get("licence") or row.get("license") or None,
        "evidence_type": row.get("evidence_type") or "web_result",
    }

def quick(query: str, limit: int = 8) -> list[dict]:
    import search
    raw = search.quick(str(query)[:300])
    out, seen = [], set()
    for item in raw or []:
        record = normalise(item)
        key = record["url"] or (record["title"].lower(), record["source"].lower())
        if key in seen:
            continue
        seen.add(key)
        out.append(record)
        if len(out) >= max(1, min(int(limit), 20)):
            break
    return out

def citation_lines(records: list[dict]) -> list[str]:
    lines=[]
    for index, row in enumerate(records or [], 1):
        title=row.get("title") or "Untitled"
        url=row.get("url") or ""
        source=row.get("source") or "source unknown"
        snippet=(row.get("snippet") or "")[:260]
        lines.append(f"[{index}] {title} ({source}): {snippet} — {url}")
    return lines
