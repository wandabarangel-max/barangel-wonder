"""Built-in search engine: Wikipedia, OpenAlex (scholar), Internet Archive, DuckDuckGo, YouTube."""
import os
import re
import html
import json
from pathlib import Path
from urllib.parse import quote, urlparse
from html.parser import HTMLParser
import concurrent.futures as cf
import requests

import apis

H = {"User-Agent": apis.UA}


def _get(url, **kw):
    kw.setdefault("timeout", 8)
    kw.setdefault("headers", H)
    return requests.get(url, **kw)


def _strip(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()



def brave(q, n=6):
    """Optional Brave web search. A missing key leaves the free public sources available."""
    key = os.environ.get("BRAVE_SEARCH_KEY")
    if not key:
        return []
    r = _get("https://api.search.brave.com/res/v1/web/search",
             headers={**H, "X-Subscription-Token": key},
             params={"q": q, "count": min(max(int(n), 1), 10), "safesearch": "moderate"},
             timeout=12)
    r.raise_for_status()
    out = []
    for item in (r.json().get("web") or {}).get("results", [])[:n]:
        out.append({"source": "brave", "title": item.get("title", ""),
                    "snippet": item.get("description", "")[:500], "url": item.get("url", ""),
                    "age": item.get("age", "")})
    return out


class _ReadablePage(HTMLParser):
    SKIP = {"script", "style", "noscript", "svg", "nav", "footer", "header"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.title_mode = False
        self.title = []
        self.text = []
        self.description = ""
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in self.SKIP:
            self.skip += 1
        if tag == "title":
            self.title_mode = True
        if tag == "meta" and attrs.get("name", "").lower() == "description":
            self.description = attrs.get("content", "")[:500]
    def handle_endtag(self, tag):
        if tag in self.SKIP and self.skip:
            self.skip -= 1
        if tag == "title":
            self.title_mode = False
    def handle_data(self, data):
        value = re.sub(r"\s+", " ", data or "").strip()
        if not value:
            return
        if self.title_mode:
            self.title.append(value)
        elif not self.skip:
            self.text.append(value)


def extract_page(raw, content_type="text/html"):
    """Extract readable text from a bounded HTML or plain-text response."""
    decoded = raw.decode("utf-8", "replace") if isinstance(raw, bytes) else str(raw)
    if "text/html" not in content_type.lower() and "application/xhtml+xml" not in content_type.lower():
        return {"title": "", "description": "", "text": re.sub(r"\s+", " ", decoded).strip()[:14000]}
    parser = _ReadablePage()
    parser.feed(decoded[:1_500_000])
    return {"title": " ".join(parser.title)[:300], "description": parser.description,
            "text": re.sub(r"\s+", " ", " ".join(parser.text)).strip()[:14000]}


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

 
def commons_images(q, n=8):
    """Search Wikimedia Commons for reference images and expose license metadata."""
    r = _get("https://commons.wikimedia.org/w/api.php", params={
        "action": "query", "generator": "search", "gsrsearch": "filetype:bitmap " + q,
        "gsrnamespace": 6, "gsrlimit": min(max(int(n), 1), 12), "prop": "imageinfo",
        "iiprop": "url|extmetadata", "iiurlwidth": 720, "format": "json"}, timeout=12)
    out = []
    pages = (r.json().get("query") or {}).get("pages") or {}
    for item in pages.values():
        info = (item.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata") or {}
        def plain(key):
            return _strip((meta.get(key) or {}).get("value", ""))[:180]
        thumb = info.get("thumburl") or info.get("url")
        if thumb:
            out.append({"source": "images", "title": _strip(item.get("title", "")).replace("File:", ""),
                        "snippet": plain("ImageDescription") or plain("ObjectName"),
                        "url": info.get("descriptionurl") or info.get("url", ""),
                        "thumb": thumb, "license": plain("LicenseShortName"),
                        "artist": plain("Artist"), "id": str(item.get("pageid", ""))})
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
                                "snippet": it.get("uploaderName", ""), "channel_name": it.get("uploaderName", ""), "thumb": it.get("thumbnail"),
                                "url": "https://www.youtube.com/watch?v=" + m.group(1)})
            if out:
                return out
        except Exception:
            continue
    return []



def peertube(q, n=8):
    """Search public PeerTube instances for independent learning videos."""
    for base in ("https://peertube.tv", "https://tube.tchncs.de"):
        try:
            r = _get(base + "/api/v1/search/videos", params={"search": q, "count": min(max(int(n), 1), 10), "sort": "-match", "nsfw": "false"}, timeout=12)
            r.raise_for_status()
            out = []
            for item in r.json().get("data") or []:
                uuid = item.get("uuid") or item.get("shortUUID")
                embed = item.get("embedPath") or ("/videos/embed/" + str(uuid) if uuid else "")
                if not embed:
                    continue
                if embed.startswith("/"):
                    embed = base + embed
                out.append({"source": "peertube", "title": item.get("name") or "PeerTube video",
                    "snippet": (item.get("description") or (item.get("channel") or {}).get("displayName") or "")[:400],
                    "channel_name": (item.get("channel") or {}).get("displayName", ""),
                    "url": item.get("url") or embed, "embed_url": embed,
                    "thumb": item.get("thumbnailPath") or item.get("previewPath"), "id": str(uuid or "")})
            if out:
                return out
        except Exception:
            continue
    return []


def archive_videos(q, n=8):
    """Search Internet Archive moving-image records; item rights remain visible for review."""
    r = _get("https://archive.org/advancedsearch.php", params=[
        ("q", "mediatype:movies AND (" + q + ")"), ("fl[]", "identifier"),
        ("fl[]", "title"), ("fl[]", "description"), ("fl[]", "year"),
        ("rows", min(max(int(n), 1), 10)), ("output", "json"),
        ("sort[]", "downloads desc")], timeout=15)
    out = []
    for item in r.json().get("response", {}).get("docs", []):
        ident = item.get("identifier")
        if not ident:
            continue
        desc = item.get("description") or ""
        if isinstance(desc, list):
            desc = " ".join(desc)
        out.append({"source": "archive_video", "title": item.get("title") or ident,
            "snippet": _strip(desc)[:400], "url": "https://archive.org/details/" + ident,
            "embed_url": "https://archive.org/embed/" + quote(ident, safe=""),
            "id": ident, "year": item.get("year", ""),
            "rights_note": "Check this item's rights and reuse conditions."})
    return out

def approved_catalog():
    """Load the owner-maintained, approved content catalogue."""
    try:
        try:
            import store
            rows = store.load_data("barangel_channels", None)
        except Exception:
            rows = None
        if rows is None:
            rows = json.loads((Path(__file__).resolve().parent / "data" / "barangel_channels.json").read_text(encoding="utf-8"))
        return [x for x in rows if isinstance(x, dict) and x.get("approved") is True]
    except (OSError, ValueError, TypeError):
        return []


def approved_filter(groups):
    """Keep only results from approved source domains and approved video channel names."""
    catalog = approved_catalog()
    hosts, channel_names, profiles = set(), set(), []
    for row in catalog:
        host = (urlparse(str(row.get("url") or "")).hostname or "").lower().removeprefix("www.")
        if host:
            hosts.add(host)
        platform = str(row.get("platform") or "").lower()
        if platform in ("youtube", "instagram", "tiktok") and host:
            profile_path = (urlparse(str(row.get("url") or "")).path or "/").rstrip("/") or "/"
            profiles.append((host, profile_path))
        if platform == "youtube":
            for value in (row.get("channel_name"), row.get("title"), row.get("handle")):
                if value:
                    channel_names.add(re.sub(r"[^a-z0-9]+", " ", str(value).lower()).strip())
    output = {}
    for group, rows in (groups or {}).items():
        accepted = []
        for item in rows or []:
            if not isinstance(item, dict):
                continue
            if item.get("source") == "youtube":
                name = re.sub(r"[^a-z0-9]+", " ", str(item.get("channel_name") or item.get("snippet") or "").lower()).strip()
                if name and any(name == allowed or name in allowed or allowed in name for allowed in channel_names if allowed):
                    accepted.append(item)
                continue
            if group == "video" or item.get("source") in ("peertube", "archive_video"):
                parsed = urlparse(str(item.get("embed_url") or item.get("url") or ""))
                host = (parsed.hostname or "").lower().removeprefix("www.")
                if host and any(host == allowed or host.endswith("." + allowed) for allowed in hosts):
                    accepted.append(item)
                continue
            parsed = urlparse(str(item.get("url") or ""))
            host = (parsed.hostname or "").lower().removeprefix("www.")
            path = (parsed.path or "/").rstrip("/") or "/"
            if host in ("youtube.com", "instagram.com", "tiktok.com"):
                if any(host == profile_host and (path == profile_path or path.startswith(profile_path + "/"))
                       for profile_host, profile_path in profiles):
                    accepted.append(item)
                continue
            if host and any(host == allowed or host.endswith("." + allowed) for allowed in hosts):
                accepted.append(item)
        if accepted:
            output[group] = accepted
    return output


SOURCES = {"wiki": wikipedia, "papers": openalex, "archive": archive, "archive_video": archive_videos, "peertube": peertube, "ddg": ddg, "web": brave, "video": youtube, "images": commons_images}


def run(q, src="all"):
    names = list(SOURCES) if src == "all" else [src] if src in SOURCES else []
    res, errs = {}, {}
    with cf.ThreadPoolExecutor(max_workers=7) as ex:
        futs = {ex.submit(SOURCES[n], q): n for n in names}
        for f in cf.as_completed(futs):
            n = futs[f]
            try:
                res[n] = f.result()
            except Exception as e:
                res[n], errs[n] = [], str(e)[:120]
    return {"results": approved_filter(res), "errors": errs, "approved_only": True,
            "youtube_key": bool(os.environ.get("YOUTUBE_KEY")), "brave_key": bool(os.environ.get("BRAVE_SEARCH_KEY"))}


def quick(q):
    """Compact context for chat 'search the web' mode."""
    out = []
    with cf.ThreadPoolExecutor(max_workers=3) as ex:
        fs = [ex.submit(wikipedia, q, 3), ex.submit(openalex, q, 2), ex.submit(ddg, q)]
        if os.environ.get("BRAVE_SEARCH_KEY"):
            fs.append(ex.submit(brave, q, 4))
        for f in fs:
            try:
                out += f.result()
            except Exception:
                pass
    return [x for x in out if approved_filter({"quick":[x]}).get("quick")][:8]
