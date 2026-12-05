"""Built-in search engine: Wikipedia, OpenAlex (scholar), Internet Archive, DuckDuckGo, YouTube."""
import os
import re
import html
import concurrent.futures as cf
from urllib.parse import quote

import requests

import apis

H = {"User-Agent": apis.UA}


def _get(url, **kw):
    kw.setdefault("timeout", 8)
    kw.setdefault("headers", H)
    return requests.get(url, **kw)


def _strip(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def wikipedia(q, n=5):
    r = _get("https://en.wikipedia.org/w/api.php", params={
        "action": "query", "list": "search", "srsearch": q, "format": "json", "srlimit": n})
    out = []
    for it in r.json().get("query", {}).get("search", []):
        t = it["title"]
        out.append({"source": "wikipedia", "title": t, "snippet": _strip(it.get("snippet")),
                    "url": "https://en.wikipedia.org/wiki/" + quote(t.replace(" ", "_"))})
    return out


def openalex(q, n=5):
    p = {"search": q, "per-page": n,
         "select": "id,title,publication_year,doi,primary_location,open_access,authorships,cited_by_count"}
    if os.environ.get("CONTACT_EMAIL"):
        p["mailto"] = os.environ["CONTACT_EMAIL"]
    out = []
    for w in _get("https://api.openalex.org/works", params=p).json().get("results", []):
        url = ((w.get("open_access") or {}).get("oa_url") or w.get("doi")
               or (w.get("primary_location") or {}).get("landing_page_url") or w.get("id"))
        authors = ", ".join(a["author"]["display_name"] for a in (w.get("authorships") or [])[:3])
        out.append({"source": "papers", "title": w.get("title") or "(untitled)", "url": url,
                    "snippet": f"{authors} - {w.get('publication_year')} - cited {w.get('cited_by_count')}x"})
    return out


def archive(q, n=6):
    r = _get("https://archive.org/advancedsearch.php", params=[
        ("q", q), ("fl[]", "identifier"), ("fl[]", "title"), ("fl[]", "mediatype"), ("fl[]", "description"),
        ("rows", n), ("output", "json"), ("sort[]", "downloads desc")])
    out = []
    for d in r.json().get("response", {}).get("docs", []):
        desc = d.get("description") or ""
        if isinstance(desc, list):
            desc = " ".join(desc)
        i = d["identifier"]
        out.append({"source": "archive", "title": d.get("title") or i, "snippet": _strip(desc)[:240],
                    "url": f"https://archive.org/details/{i}", "download": f"https://archive.org/download/{i}",
                    "mediatype": d.get("mediatype")})
    return out


def ddg(q):
    j = _get("https://api.duckduckgo.com/", params={
        "q": q, "format": "json", "no_html": 1, "skip_disambig": 1}).json()
    out = []
    if j.get("AbstractText"):
        out.append({"source": "duckduckgo", "title": j.get("Heading") or q,
                    "snippet": j["AbstractText"][:300], "url": j.get("AbstractURL") or ""})
    for t in (j.get("RelatedTopics") or [])[:4]:
        if isinstance(t, dict) and t.get("FirstURL") and t.get("Text"):
            out.append({"source": "duckduckgo", "title": t["Text"][:80], "snippet": t["Text"],
                        "url": t["FirstURL"]})
    return out


PIPED = ["https://pipedapi.kavin.rocks", "https://api.piped.private.coffee"]


def youtube(q, n=8):
    """Official Data API when YOUTUBE_KEY is set, otherwise best-effort Piped instances."""
    key = os.environ.get("YOUTUBE_KEY")
    if key:
        j = _get("https://www.googleapis.com/youtube/v3/search", params={
            "part": "snippet", "type": "video", "maxResults": n, "q": q, "key": key,
            "safeSearch": "moderate"}).json()
        if "error" in j:
            raise RuntimeError(j["error"].get("message", "YouTube API error"))
        return [{"source": "youtube", "id": it["id"]["videoId"], "title": _strip(it["snippet"]["title"]),
                 "snippet": it["snippet"].get("channelTitle", ""),
                 "thumb": (it["snippet"].get("thumbnails", {}).get("medium") or {}).get("url"),
                 "url": "https://www.youtube.com/watch?v=" + it["id"]["videoId"]}
                for it in j.get("items", []) if it.get("id", {}).get("videoId")]
    for inst in PIPED:
        try:
            j = _get(inst + "/search", params={"q": q, "filter": "videos"}, timeout=6).json()
            out = []
            for it in j.get("items", [])[:n]:
                m = re.search(r"v=([\w-]{11})", it.get("url", ""))
                if m:
                    out.append({"source": "youtube", "id": m.group(1), "title": it.get("title", ""),
                                "snippet": it.get("uploaderName", ""), "thumb": it.get("thumbnail"),
                                "url": "https://www.youtube.com/watch?v=" + m.group(1)})
            if out:
                return out
        except Exception:
            continue
    return []


SOURCES = {"wiki": wikipedia, "papers": openalex, "archive": archive, "ddg": ddg, "video": youtube}


def run(q, src="all"):
    names = list(SOURCES) if src == "all" else [src] if src in SOURCES else []
    res, errs = {}, {}
    with cf.ThreadPoolExecutor(max_workers=5) as ex:
        futs = {ex.submit(SOURCES[n], q): n for n in names}
        for f in cf.as_completed(futs):
            n = futs[f]
            try:
                res[n] = f.result()
            except Exception as e:
                res[n], errs[n] = [], str(e)[:120]
    return {"results": res, "errors": errs, "youtube_key": bool(os.environ.get("YOUTUBE_KEY"))}


def quick(q):
    """Compact context for chat 'search the web' mode."""
    out = []
    with cf.ThreadPoolExecutor(max_workers=3) as ex:
        fs = [ex.submit(wikipedia, q, 3), ex.submit(openalex, q, 2), ex.submit(ddg, q)]
        for f in fs:
            try:
                out += f.result()
            except Exception:
                pass
    return out[:8]
