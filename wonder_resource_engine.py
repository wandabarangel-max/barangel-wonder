"""Wonder Resource Discovery Engine.

Federated, source-aware discovery for educational material across public web indexes,
open research APIs, OER indexes, public video platforms, social search indexes and
public AI model/repository catalogues. It returns original URLs; it does not download
or republish third-party media.
"""
from __future__ import annotations

import concurrent.futures as cf
import html
import os
import re
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, urlparse, parse_qs

try:
    import requests
except ImportError:  # Keep pure ranking and fallback tests importable without the optional HTTP client.
    requests = None

try:
    import apis
    UA = getattr(apis, "UA", "barAngel Wonder AI Resource Discovery/1.0")
except Exception:
    UA = "barAngel Wonder AI Resource Discovery/1.0"

HEADERS = {"User-Agent": UA, "Accept": "application/json,text/html,application/xml;q=0.9,*/*;q=0.8"}
TIMEOUT = (4, 11)


def _get(url, **kwargs):
    if requests is None:
        raise RuntimeError("The requests package is required for live resource discovery.")
    kwargs.setdefault("timeout", TIMEOUT)
    kwargs.setdefault("headers", HEADERS)
    response = requests.get(url, **kwargs)
    response.raise_for_status()
    return response


def _clean_text(value, limit=500):
    if isinstance(value, list):
        value = " ".join(str(x) for x in value)
    return html.unescape(re.sub(r"<[^>]+>", " ", str(value or ""))).strip()[:limit]


def _https(url):
    try:
        parsed = urlparse(str(url or ""))
        return parsed.scheme == "https" and bool(parsed.hostname)
    except Exception:
        return False


def _host(url):
    try:
        return (urlparse(str(url or "")).hostname or "").lower().removeprefix("www.")
    except Exception:
        return ""


def _result(source, title, url, snippet="", **extra):
    if not _https(url):
        return None
    row = {
        "source": source,
        "title": _clean_text(title, 240) or "Untitled learning resource",
        "url": str(url)[:1600],
        "snippet": _clean_text(snippet, 700),
        "kind": extra.pop("kind", "resource"),
        "owner_approved": False,
    }
    row.update(extra)
    return row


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
    decoded = raw.decode("utf-8", "replace") if isinstance(raw, bytes) else str(raw)
    if "text/html" not in content_type.lower() and "application/xhtml+xml" not in content_type.lower():
        return {"title": "", "description": "", "text": re.sub(r"\s+", " ", decoded).strip()[:14000]}
    parser = _ReadablePage()
    parser.feed(decoded[:1_500_000])
    return {"title": " ".join(parser.title)[:300], "description": parser.description,
            "text": re.sub(r"\s+", " ", " ".join(parser.text)).strip()[:14000]}


def wikipedia(q, n=5):
    data = _get("https://en.wikipedia.org/w/api.php", params={
        "action": "query", "list": "search", "srsearch": q, "format": "json", "srlimit": n
    }).json()
    out = []
    for item in data.get("query", {}).get("search", []):
        title = item.get("title", "")
        row = _result("wikipedia", title,
            "https://en.wikipedia.org/wiki/" + quote(title.replace(" ", "_")),
            _clean_text(item.get("snippet")))
        if row:
            out.append(row)
    return out


def openalex(q, n=6):
    params = {"search": q, "per-page": min(max(int(n), 1), 10),
              "select": "id,title,publication_year,doi,primary_location,open_access,authorships,cited_by_count"}
    if os.environ.get("CONTACT_EMAIL"):
        params["mailto"] = os.environ["CONTACT_EMAIL"]
    data = _get("https://api.openalex.org/works", params=params).json()
    out = []
    for work in data.get("results", []):
        location = work.get("primary_location") or {}
        url = ((work.get("open_access") or {}).get("oa_url") or location.get("landing_page_url")
               or work.get("doi") or work.get("id"))
        authors = ", ".join((a.get("author") or {}).get("display_name", "")
                            for a in (work.get("authorships") or [])[:3])
        snippet = f"{authors} · {work.get('publication_year') or 'date unavailable'} · cited {work.get('cited_by_count', 0)} times"
        row = _result("openalex", work.get("title"), url, snippet, kind="research",
                      year=work.get("publication_year"), open_access=bool((work.get("open_access") or {}).get("is_oa")))
        if row:
            out.append(row)
    return out


def arxiv(q, n=6):
    params = {"search_query": "all:" + q, "start": 0, "max_results": min(max(int(n), 1), 10),
              "sortBy": "relevance", "sortOrder": "descending"}
    root = ET.fromstring(_get("https://export.arxiv.org/api/query", params=params).text)
    ns = {"a": "http://www.w3.org/2005/Atom"}
    out = []
    for item in root.findall("a:entry", ns):
        title = " ".join(item.findtext("a:title", default="", namespaces=ns).split())
        url = item.findtext("a:id", default="", namespaces=ns)
        summary = item.findtext("a:summary", default="", namespaces=ns)
        authors = ", ".join(a.findtext("a:name", default="", namespaces=ns)
                            for a in item.findall("a:author", ns)[:3])
        row = _result("arxiv", title, url, authors + " · " + summary, kind="research",
                      publication_date=item.findtext("a:published", default="", namespaces=ns)[:10],
                      peer_review_note="Preprint repository; check whether a peer-reviewed version exists.")
        if row:
            out.append(row)
    return out


def crossref(q, n=6):
    data = _get("https://api.crossref.org/works", params={
        "query.bibliographic": q, "rows": min(max(int(n), 1), 10),
        "select": "title,author,published,DOI,type,URL,publisher"
    }).json().get("message", {}).get("items", [])
    out = []
    for item in data:
        title = (item.get("title") or [""])[0]
        authors = ", ".join(" ".join(filter(None, [a.get("given"), a.get("family")]))
                            for a in (item.get("author") or [])[:3])
        date_parts = ((item.get("published") or {}).get("date-parts") or [[None]])[0]
        year = date_parts[0] if date_parts else ""
        url = item.get("URL") or ("https://doi.org/" + item["DOI"] if item.get("DOI") else "")
        row = _result("crossref", title, url, f"{authors} · {year} · {item.get('publisher', '')}",
                      kind="research", doi=item.get("DOI", ""), publication_type=item.get("type", ""))
        if row:
            out.append(row)
    return out


def doaj(q, n=6):
    data = _get("https://doaj.org/api/search/articles/" + quote(q, safe=""),
                params={"page": 1, "pageSize": min(max(int(n), 1), 10)}).json()
    out = []
    for item in data.get("results", []):
        bib = item.get("bibjson") or {}
        link = next((x.get("url") for x in (bib.get("link") or []) if _https(x.get("url"))), "")
        authors = ", ".join(a.get("name", "") for a in (bib.get("author") or [])[:3])
        row = _result("doaj", bib.get("title") or "Open-access article", link,
                      authors + " · " + _clean_text(bib.get("abstract"), 420),
                      kind="research", license=(bib.get("license") or [{}])[0].get("type", ""))
        if row:
            out.append(row)
    return out


def wikiversity(q, n=5):
    data = _get("https://en.wikiversity.org/w/api.php", params={
        "action": "query", "list": "search", "srsearch": q, "format": "json", "srlimit": n
    }).json()
    out = []
    for item in data.get("query", {}).get("search", []):
        title = item.get("title", "")
        row = _result("wikiversity", title,
            "https://en.wikiversity.org/wiki/" + quote(title.replace(" ", "_")),
            _clean_text(item.get("snippet")), kind="course")
        if row:
            out.append(row)
    return out


def archive(q, n=6):
    params = [("q", q), ("fl[]", "identifier"), ("fl[]", "title"), ("fl[]", "mediatype"),
              ("fl[]", "description"), ("rows", min(max(int(n), 1), 10)),
              ("output", "json")]
    docs = _get("https://archive.org/advancedsearch.php", params=params).json().get("response", {}).get("docs", [])
    out = []
    for item in docs:
        ident = item.get("identifier")
        if not ident:
            continue
        row = _result("archive", item.get("title") or ident, "https://archive.org/details/" + ident,
                      _clean_text(item.get("description"), 400), kind=item.get("mediatype", "archive"),
                      identifier=ident)
        if row:
            out.append(row)
    return out


def archive_videos(q, n=8):
    params = [("q", "mediatype:movies AND (" + q + ")"), ("fl[]", "identifier"),
              ("fl[]", "title"), ("fl[]", "description"), ("fl[]", "year"),
              ("rows", min(max(int(n), 1), 10)), ("output", "json")]
    docs = _get("https://archive.org/advancedsearch.php", params=params, timeout=(4, 14)).json().get("response", {}).get("docs", [])
    out = []
    for item in docs:
        ident = item.get("identifier")
        if not ident:
            continue
        row = _result("archive_video", item.get("title") or ident,
            "https://archive.org/details/" + ident, _clean_text(item.get("description"), 400),
            kind="video", embed_url="https://archive.org/embed/" + quote(ident, safe=""),
            id=ident, year=item.get("year", ""),
            rights_note="Check this item's rights and reuse conditions.")
        if row:
            out.append(row)
    return out


def commons_images(q, n=8):
    data = _get("https://commons.wikimedia.org/w/api.php", params={
        "action": "query", "generator": "search", "gsrsearch": "filetype:bitmap " + q,
        "gsrnamespace": 6, "gsrlimit": min(max(int(n), 1), 12), "prop": "imageinfo",
        "iiprop": "url|extmetadata", "iiurlwidth": 720, "format": "json"
    }, timeout=(4, 12)).json()
    out = []
    for item in (data.get("query") or {}).get("pages", {}).values():
        info = (item.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata") or {}
        def plain(key):
            return _clean_text((meta.get(key) or {}).get("value", ""), 180)
        row = _result("images", _clean_text(item.get("title", "")).replace("File:", ""),
            info.get("descriptionurl") or info.get("url", ""),
            plain("ImageDescription") or plain("ObjectName"), kind="image",
            thumb=info.get("thumburl") or info.get("url"), license=plain("LicenseShortName"),
            artist=plain("Artist"), id=str(item.get("pageid", "")))
        if row:
            out.append(row)
    return out



def openverse_images(q, n=8):
    """Search openly licensed image references through the Openverse public catalogue."""
    data = _get("https://api.openverse.org/v1/images/", params={
        "q": q, "page_size": min(max(int(n), 1), 20), "mature": "false"
    }, timeout=(4, 12)).json()
    out = []
    for item in data.get("results", [])[:n]:
        landing = item.get("foreign_landing_url") or item.get("detail_url") or item.get("url")
        row = _result("openverse", item.get("title") or "Openly licensed image",
            landing, item.get("attribution") or item.get("creator") or "",
            kind="image", id=item.get("id", ""), thumb=item.get("thumbnail") or "",
            image_url=item.get("url") or "", creator=item.get("creator") or "",
            license=item.get("license") or "", license_version=item.get("license_version") or "",
            license_url=item.get("license_url") or "", attribution=item.get("attribution") or "",
            provider=item.get("provider") or "", source_name=item.get("source") or "openverse")
        if row:
            out.append(row)
    return out


def image_search(q, n=8):
    """Try Openverse first, then Wikimedia Commons; one provider failure does not blank the image tab."""
    for provider in (openverse_images, commons_images):
        try:
            rows = provider(q, n)
            if rows:
                return rows[:n]
        except Exception:
            continue
    return []


def _brave(q, n=8):
    key = os.environ.get("BRAVE_SEARCH_API_KEY") or os.environ.get("BRAVE_SEARCH_KEY")
    if not key:
        return []
    data = _get("https://api.search.brave.com/res/v1/web/search",
        headers={**HEADERS, "X-Subscription-Token": key},
        params={"q": q, "count": min(max(int(n), 1), 10), "safesearch": "moderate"},
        timeout=(4, 12)).json()
    out = []
    for item in (data.get("web") or {}).get("results", [])[:n]:
        row = _result("web", item.get("title"), item.get("url"), item.get("description"),
                      kind="web", age=item.get("age", ""))
        if row:
            out.append(row)
    return out


class _DDGParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.items = []
        self.current = None
        self.capture = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "")
        if tag == "a" and ("result__a" in classes or "result-link" in classes):
            self.current = {"url": attrs.get("href", ""), "title": ""}
            self.capture = "title"
        elif tag in ("a", "div", "td") and self.current and ("result__snippet" in classes or "result-snippet" in classes):
            self.capture = "snippet"

    def handle_endtag(self, tag):
        if tag == "a" and self.current and self.capture == "title":
            self.capture = None
        if tag in ("div", "td") and self.current and self.capture == "snippet":
            self.capture = None
            self.items.append(self.current)
            self.current = None

    def handle_data(self, data):
        if self.current and self.capture:
            self.current[self.capture] = (self.current.get(self.capture, "") + " " + data).strip()


def _ddg_html(q, n=8):
    response = _get("https://html.duckduckgo.com/html/", params={"q": q, "kp": "1"},
                    headers={**HEADERS, "Referer": "https://duckduckgo.com/"}, timeout=(4, 12))
    parser = _DDGParser()
    parser.feed(response.text[:1_200_000])
    out = []
    for item in parser.items[:n]:
        url = item.get("url", "")
        if "uddg=" in url:
            url = parse_qs(urlparse(url).query).get("uddg", [url])[0]
        row = _result("web", item.get("title"), url, item.get("snippet"), kind="web")
        if row:
            out.append(row)
    return out


def ddg(q, n=8):
    try:
        rows = _ddg_html(q, n)
        if rows:
            return rows
    except requests.RequestException:
        pass
    data = _get("https://api.duckduckgo.com/", params={
        "q": q, "format": "json", "no_html": 1, "skip_disambig": 1
    }).json()
    out = []
    if data.get("AbstractText"):
        row = _result("duckduckgo", data.get("Heading") or q, data.get("AbstractURL"),
                      data.get("AbstractText"), kind="web")
        if row:
            out.append(row)
    return out


def _searxng(q, n=8):
    """Optional SearXNG metasearch endpoint; no hosted provider is assumed."""
    base = (os.environ.get("SEARXNG_URL") or "").strip().rstrip("/")
    if not base:
        return []
    if not base.startswith("https://"):
        raise ValueError("SEARXNG_URL must use HTTPS.")
    response = _get(base + "/search", params={
        "q": q, "format": "json", "categories": "general"
    }, timeout=(4, 12))
    data = response.json()
    out = []
    for item in (data.get("results") or [])[:n]:
        row = _result("searxng", item.get("title"), item.get("url"),
                      item.get("content") or item.get("snippet") or "", kind="web",
                      published_at=item.get("publishedDate") or None)
        if row:
            out.append(row)
    return out


def web_search(q, n=8):
    rows = []
    # Prefer an owner-configured SearXNG instance, then Brave when configured,
    # with DuckDuckGo as the existing no-key fallback.
    for fn in (_searxng, _brave, _ddg_html):
        try:
            rows.extend(fn(q, n))
        except Exception:
            continue
    if not rows:
        # Keyless engines often refuse cloud servers; never return an empty browser.
        try:
            rows = wikipedia(q, n)
        except Exception:
            rows = []
    return _dedupe(rows)[:n]


def site_search(q, domain, source, n=6, platform=None):
    rows = web_search("site:" + domain + " " + q, n)
    out = []
    for item in rows:
        item["source"] = source
        item["kind"] = "social" if platform in ("instagram", "tiktok", "telegram") else "video" if platform else "resource"
        if platform:
            item["platform"] = platform
            item["playback"] = "Official publisher embed when available; otherwise open the original public post. Sign-in, regional and embed restrictions remain controlled by the publisher."
            post_url = str(item.get("url") or "")
            if platform == "instagram":
                match = re.search(r"instagram\.com/(p|reel|tv)/([A-Za-z0-9_-]+)", post_url)
                if match:
                    item["embed_url"] = "https://www.instagram.com/" + match.group(1) + "/" + match.group(2) + "/embed/"
            elif platform == "tiktok":
                match = re.search(r"tiktok\.com/@[^/]+/video/(\d+)", post_url)
                if match:
                    item["embed_url"] = "https://www.tiktok.com/embed/v2/" + match.group(1)
            elif platform == "telegram":
                match = re.search(r"(?:t\.me|telegram\.me)/(?:s/)?([A-Za-z0-9_]+)/([0-9]+)", post_url)
                if match:
                    item["embed_url"] = "https://t.me/" + match.group(1) + "/" + match.group(2) + "?embed=1&mode=tme"
        out.append(item)
    if not out and platform:
        search_urls = {
            "instagram": "https://www.instagram.com/explore/search/keyword/?q=" + quote(q),
            "tiktok": "https://www.tiktok.com/search?q=" + quote(q),
            "vimeo": "https://vimeo.com/search?q=" + quote(q),
            "dailymotion": "https://www.dailymotion.com/search/" + quote(q, safe="") + "/videos",
        }
        search_url = search_urls.get(platform, "")
        if search_url:
            social = platform in ("instagram", "tiktok", "telegram")
            out.append(_result(source, platform.title() + " search page for " + q, search_url,
                "Open the platform's own search page. Individual posts may require sign-in or may restrict embedding.",
                kind="social" if social else "source_search", platform=platform,
                playback="Original platform only; publisher controls playback and embedding."))
    return out


def github_ai(q, n=8):
    """Discover public GitHub repositories for AI, Python tools, agents and integrations without a key."""
    query = q + " AI agent OR MCP OR machine learning"
    data = _get("https://api.github.com/search/repositories", params={
        "q": query, "sort": "stars", "order": "desc", "per_page": min(max(int(n), 1), 10)
    }, headers={**HEADERS, "Accept": "application/vnd.github+json"}).json()
    out = []
    for repo in data.get("items", []):
        row = _result("github", repo.get("full_name"), repo.get("html_url"),
            repo.get("description") or "", kind="ai-tool",
            stars=repo.get("stargazers_count", 0), language=repo.get("language") or "",
            updated_at=repo.get("pushed_at") or "", license=((repo.get("license") or {}).get("spdx_id") or "Unspecified"),
            topics=(repo.get("topics") or [])[:8])
        if row:
            out.append(row)
    return out


def huggingface_models(q, n=8):
    """Search the public Hugging Face model catalogue; inference access is separate."""
    data = _get("https://huggingface.co/api/models", params={
        "search": q, "limit": min(max(int(n), 1), 10),
        "sort": "downloads", "direction": "-1"
    }, timeout=(4, 12)).json()
    out = []
    for model in data if isinstance(data, list) else []:
        model_id = model.get("modelId") or model.get("id") or ""
        if not model_id:
            continue
        tags = model.get("tags") or []
        row = _result("huggingface", model_id, "https://huggingface.co/" + model_id,
            " · ".join(str(x) for x in tags[:6]), kind="ai-model",
            pipeline_tag=model.get("pipeline_tag") or "", downloads=model.get("downloads", 0),
            likes=model.get("likes", 0), last_modified=model.get("lastModified") or "",
            inference_note="Model discovery only. Hosted inference may require an account, token or paid quota.")
        if row:
            out.append(row)
    return out


def ollama_models(q, n=6):
    return site_search(q, "ollama.com/library", "ollama", n)


def youtube(q, n=8):
    key = os.environ.get("YOUTUBE_KEY")
    if key:
        data = _get("https://www.googleapis.com/youtube/v3/search", params={
            "part": "snippet", "type": "video", "maxResults": min(max(int(n), 1), 10),
            "q": q, "key": key, "safeSearch": "moderate", "videoEmbeddable": "true"
        }, timeout=(4, 12)).json()
        if "error" in data:
            raise RuntimeError((data["error"].get("message") or "YouTube API error")[:180])
        out = []
        for item in data.get("items", []):
            video_id = (item.get("id") or {}).get("videoId")
            snippet = item.get("snippet") or {}
            if not video_id:
                continue
            row = _result("youtube", snippet.get("title"),
                "https://www.youtube.com/watch?v=" + video_id, snippet.get("channelTitle"),
                kind="video", id=video_id,
                embed_url="https://www.youtube-nocookie.com/embed/" + video_id,
                channel_name=snippet.get("channelTitle", ""),
                thumb=((snippet.get("thumbnails") or {}).get("medium") or {}).get("url"))
            if row:
                out.append(row)
        return out
    for instance in ("https://pipedapi.kavin.rocks", "https://api.piped.private.coffee"):
        try:
            data = _get(instance + "/search", params={"q": q, "filter": "videos"}, timeout=(3, 7)).json()
            out = []
            for item in data.get("items", [])[:n]:
                match = re.search(r"v=([\w-]{11})", item.get("url", ""))
                if not match:
                    continue
                video_id = match.group(1)
                row = _result("youtube", item.get("title"),
                    "https://www.youtube.com/watch?v=" + video_id, item.get("uploaderName"),
                    kind="video", id=video_id,
                    embed_url="https://www.youtube-nocookie.com/embed/" + video_id,
                    channel_name=item.get("uploaderName", ""), thumb="https://i.ytimg.com/vi/" + video_id + "/hqdefault.jpg")
                if row:
                    out.append(row)
            if out:
                return out
        except Exception:
            continue
    return site_search(q, "youtube.com/watch", "youtube", n, platform="youtube")


def peertube(q, n=8):
    out = []
    for base in ("https://peertube.tv", "https://tube.tchncs.de", "https://diode.zone"):
        try:
            data = _get(base + "/api/v1/search/videos", params={
                "search": q, "count": min(max(int(n), 1), 10), "sort": "-match", "nsfw": "false"
            }, timeout=(4, 10)).json()
            for item in data.get("data") or []:
                uuid = item.get("uuid") or item.get("shortUUID")
                embed = item.get("embedPath") or ("/videos/embed/" + str(uuid) if uuid else "")
                if embed.startswith("/"):
                    embed = base + embed
                url = item.get("url") or embed
                row = _result("peertube", item.get("name") or "PeerTube video", url,
                    (item.get("description") or (item.get("channel") or {}).get("displayName") or ""),
                    kind="video", id=str(uuid or ""), embed_url=embed,
                    channel_name=(item.get("channel") or {}).get("displayName", ""),
                    thumb=item.get("thumbnailPath") or item.get("previewPath"))
                if row:
                    out.append(row)
            if out:
                break
        except Exception:
            continue
    if not out:
        search_url = "https://peertube.tv/search?search=" + quote(q)
        out.append(_result("peertube", "PeerTube search for " + q, search_url,
            "No direct PeerTube instance results were returned. Open the federated network search to browse matching educational videos.",
            kind="source_search", platform="peertube", playback="Open on PeerTube; availability depends on the selected instance."))
    return out[:n]


def vimeo(q, n=6):
    rows = site_search(q, "vimeo.com", "vimeo", n, platform="vimeo")
    for row in rows:
        match = re.search(r"vimeo\.com/(?:video/)?(\d+)", str(row.get("url") or ""))
        if match:
            row["embed_url"] = "https://player.vimeo.com/video/" + match.group(1)
            row["playback"] = "Embedded playback is available when the Vimeo publisher permits it."
    return rows


def dailymotion(q, n=6):
    """Try Dailymotion's public video catalogue first, then indexed publisher search."""
    out = []
    try:
        data = _get("https://api.dailymotion.com/videos", params={
            "search": q, "fields": "id,title,description,url,thumbnail_720_url,channel",
            "limit": min(max(int(n), 1), 10), "sort": "relevance"
        }, timeout=(4, 10)).json()
        for item in data.get("list") or data.get("data") or []:
            video_id = str(item.get("id") or "")
            url = item.get("url") or ("https://www.dailymotion.com/video/" + video_id if video_id else "")
            embed = "https://www.dailymotion.com/embed/video/" + video_id if video_id else ""
            row = _result("dailymotion", item.get("title") or "Dailymotion video", url,
                item.get("description") or item.get("channel") or "",
                kind="video", id=video_id, platform="dailymotion", embed_url=embed,
                thumb=item.get("thumbnail_720_url") or "")
            if row:
                out.append(row)
        if out:
            return out[:n]
    except Exception:
        pass
    return site_search(q, "dailymotion.com/video", "dailymotion", n, platform="dailymotion")


def instagram(q, n=5):
    return site_search(q, "instagram.com", "instagram", n, platform="instagram")


def tiktok(q, n=5):
    return site_search(q + " educational tutorial engineering science technology lesson", "tiktok.com", "tiktok", n, platform="tiktok")


def telegram(q, n=8):
    """Search indexed posts from public Telegram channels only; never join private chats."""
    query = q + " messages sermons teachings ministry faith Christian Bible Rhapsody of Realities LoveWorld Pastor Chris"
    return site_search(query, "t.me/s", "telegram", n, platform="telegram")


def social(q, n=18):
    """Federate public, indexed education posts from TikTok, Instagram and Telegram."""
    sources = {"tiktok": tiktok, "instagram": instagram, "telegram": telegram}
    rows = []
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        futures = {pool.submit(fn, q, max(2, min(int(n // 3) + 2, 8))): name
                   for name, fn in sources.items()}
        for future in cf.as_completed(futures):
            try:
                rows.extend(future.result() or [])
            except Exception:
                continue
    rows = _dedupe(rows)
    rows.sort(key=lambda item: _score(item, q), reverse=True)
    return rows[:n]


def oer(q, n=8):
    domains = ("oercommons.org", "skillscommons.org", "merlot.org", "oasis.geneseo.edu",
               "open.umn.edu/opentextbooks", "oer.avu.org", "openstax.org", "libretexts.org")
    rows = []
    for domain in domains:
        try:
            rows.extend(site_search(q, domain, "oer", 2))
        except Exception:
            continue
    for row in rows:
        row["kind"] = "course"
        row["provider"] = _host(row["url"])
    return _dedupe(rows)[:n]


def nasa(q, n=6):
    rows = []
    for domain in ("ntrs.nasa.gov", "images.nasa.gov", "nasa.gov/learning-resources"):
        try:
            rows.extend(site_search(q, domain, "nasa", 2))
        except Exception:
            continue
    return _dedupe(rows)[:n]


def skillscommons(q, n=5):
    return site_search(q, "skillscommons.org", "skillscommons", n)


def _dedupe(rows):
    seen, out = set(), []
    for item in rows:
        if not isinstance(item, dict) or not _https(item.get("url")):
            continue
        key = str(item.get("url", "")).split("#", 1)[0].rstrip("/")
        if key in seen:
            continue
        seen.add(key)
        out.append(item)
    return out


def _mark_owner_approval(groups):
    try:
        import store
        catalog = store.load_data("barangel_channels", None)
    except Exception:
        catalog = None
    if catalog is None:
        try:
            import json
            catalog = json.loads((Path(__file__).resolve().parent / "data" / "barangel_channels.json").read_text(encoding="utf-8"))
        except Exception:
            catalog = []
    approved_hosts, approved_names = set(), set()
    for row in catalog or []:
        if not isinstance(row, dict) or row.get("approved") is not True:
            continue
        host = _host(row.get("url"))
        if host:
            approved_hosts.add(host)
        for value in (row.get("channel_name"), row.get("title"), row.get("handle")):
            if value:
                approved_names.add(re.sub(r"[^a-z0-9]+", " ", str(value).lower()).strip())
    for rows in (groups or {}).values():
        for item in rows or []:
            host = _host(item.get("url"))
            channel = re.sub(r"[^a-z0-9]+", " ", str(item.get("channel_name") or "").lower()).strip()
            item["owner_approved"] = bool(host in approved_hosts or
                (channel and any(channel == name or channel in name or name in channel for name in approved_names)))
    return groups


def _score(item, query):
    terms = [x for x in re.findall(r"[a-z0-9]+", query.lower()) if len(x) > 2]
    title = str(item.get("title", "")).lower()
    body = (str(item.get("snippet", "")) + " " + str(item.get("channel_name", ""))).lower()
    score = sum(5 if term in title else 2 if term in body else 0 for term in terms)
    if item.get("owner_approved"):
        score += 3
    if item.get("kind") in ("video", "course", "research", "social"):
        score += 1
    if item.get("platform") in ("instagram", "tiktok", "telegram"):
        education = ("education", "educational", "tutorial", "lesson", "course", "lecture",
                     "engineering", "science", "technology", "workshop", "learning", "project",
                     "robotics", "mechanical", "python", "fabrication", "manufacturing")
        if any(term in (title + " " + body) for term in education):
            score += 5
        if any(term in (title + " " + body) for term in ("giveaway", "casino", "betting", "adult", "dating")):
            score -= 12
    if item.get("open_access"):
        score += 2
    return score


def video_search(q, n=12):
    """Resilient video-only federation: one dead platform never blanks the whole search."""
    sources = {"youtube": youtube, "peertube": peertube, "archive_video": archive_videos,
               "vimeo": vimeo, "dailymotion": dailymotion}
    rows = []
    with cf.ThreadPoolExecutor(max_workers=len(sources)) as pool:
        futures = {pool.submit(fn, q, max(2, min(int(n), 8))): name
                   for name, fn in sources.items()}
        for future in cf.as_completed(futures):
            try:
                rows.extend(future.result() or [])
            except Exception:
                # Record no fabricated placeholder; other platforms still return results.
                continue
    if not rows:
        try:
            rows.extend(web_search(q + " educational video documentary", n))
        except Exception:
            pass
    rows = _dedupe(rows)
    rows.sort(key=lambda item: _score(item, q), reverse=True)
    return rows[:n]


SOURCES = {
    "web": web_search, "videos": video_search, "wiki": wikipedia, "papers": openalex, "arxiv": arxiv,
    "crossref": crossref, "doaj": doaj, "wikiversity": wikiversity,
    "archive": archive, "archive_video": archive_videos, "peertube": peertube,
    "video": youtube, "vimeo": vimeo, "dailymotion": dailymotion,
    "instagram": instagram, "tiktok": tiktok, "telegram": telegram, "social": social, "oer": oer,
    "skillscommons": skillscommons, "nasa": nasa, "images": image_search,
    "github": github_ai, "huggingface": huggingface_models, "ollama": ollama_models,
}


def run(q, src="all"):
    query = str(q or "").strip()[:240]
    if len(query) < 2:
        return {"results": {}, "errors": {"query": "Enter at least two characters."},
                "approved_only": False, "source_count": len(SOURCES)}
    names = list(SOURCES) if src == "all" else ([src] if src in SOURCES else [])
    results, errors = {}, {}
    with cf.ThreadPoolExecutor(max_workers=min(24, max(1, len(names)))) as pool:
        futures = {pool.submit(SOURCES[name], query): name for name in names}
        for future in cf.as_completed(futures):
            name = futures[future]
            try:
                rows = future.result()
                results[name] = rows if isinstance(rows, list) else []
            except Exception as exc:
                results[name] = []
                errors[name] = str(exc)[:180]
    _mark_owner_approval(results)
    for rows in results.values():
        rows.sort(key=lambda item: _score(item, query), reverse=True)
    ranked = _dedupe([item for rows in results.values() for item in (rows or [])])
    ranked.sort(key=lambda item: _score(item, query), reverse=True)
    return {
        "results": results, "ranked_results": ranked[:60], "errors": errors,
        "approved_only": False, "source_count": len(names),
        "provider_status": {
            "brave_configured": bool(os.environ.get("BRAVE_SEARCH_KEY")),
            "youtube_api_configured": bool(os.environ.get("YOUTUBE_KEY")),
            "github_public_search": True, "huggingface_public_catalogue": True,
            "public_web_fallback": True,
            "social_mode": "public indexed results and official search pages; platform sign-in/embed restrictions remain in force",
        },
    }


def quick(q):
    found = run(q, "all")
    rows = []
    for group in found.get("results", {}).values():
        rows.extend(group or [])
    rows.sort(key=lambda item: _score(item, q), reverse=True)
    return rows[:12]
