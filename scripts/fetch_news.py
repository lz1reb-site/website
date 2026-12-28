#!/usr/bin/env python3
"""Collects amateur-radio news headlines (title, short excerpt, link) and space-weather
numbers into news.json. Standard library only. Runs from .github/workflows/news.yml."""
import json, re, sys, html, time, subprocess, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone

# name, feed url, language. Add Bulgarian sources here as ("BFRA", "https://.../feed/", "bg").
FEEDS = [
    ("ARRL", "https://www.arrl.org/arrl.rss", "en"),
    ("RSGB", "https://rsgb.org/main/feed/", "en"),
    ("Hackaday", "https://hackaday.com/category/radio-hacks/feed/", "en"),
    ("DX World", "https://www.dx-world.net/feed/", "en"),
    ("DXZone", "https://feeds.feedburner.com/dxzone/xml", "en"),
    ("Southgate ARN", "https://feeds.feedburner.com/amateurradionews", "en"),
]
# Manufacturers rarely publish feeds, so new-model news is found by keyword in every feed above.
# Matching items get "g": true and show under the "New gear" filter on the site.
BRAND = re.compile(r"\b(icom|yaesu|kenwood|elecraft|flexradio|flex radio|xiegu|alinco|anytone|baofeng|radioddity|tyt|retevis|qrp labs|sdrplay|airspy|hardrock|expert electronics|sunsdr|apache labs|lab599|munin|zumspot|openrtx|ic-\d{3,4}[a-z]?|ft-\d{2,4}[a-z]?|ts-\d{3,4}|tm-[a-z]?\d{3}|kx[23]|g90|x6100)\b", re.I)
VERB = re.compile(r"\b(new|launch(?:es|ed)?|unveil(?:s|ed)?|introduc(?:es|ed|ing)|announc(?:es|ed)|premiere|releas(?:es|ed)|debut(?:s|ed)?|ships?|available)\b", re.I)
PRODUCT = re.compile(r"\b(transceiver|handheld|hf rig|sdr|amplifier|receiver|transmitter|antenna analy[sz]er|vna|dmr radio|walkie)\b", re.I)

def is_gear(title, summary=""):
    """New-equipment news: a brand/model in the title, a brand in the text next to a launch word, or a launch word next to a product type in the title."""
    if BRAND.search(title):
        return True
    if BRAND.search(summary) and VERB.search(title + " " + summary[:200]):
        return True
    return bool(VERB.search(title) and PRODUCT.search(title))

# Bulgarian sources: (name, feed to try first, page to scrape if there is no working feed, link regex, language).
# The link regex must capture the article path/URL in group 1.
SITES = [
    ("БФРС", "https://bfra.bg/rss.xml", "https://bfra.bg/",
     r'href="((?:https?://(?:www\.)?bfra\.bg)?/(?:en/)?(?:news|node)/\d+)"', "bg"),
]
PER_FEED, TOTAL = 15, 80
UA = {"User-Agent": "lz1reb.com news collector (+https://lz1reb.com)"}

UA2 = {"User-Agent": "Mozilla/5.0 (compatible; lz1reb-news/1.0; +https://lz1reb.com)", "Accept": "*/*"}

def get(url, timeout=25):
    last = None
    for n, h in enumerate((UA, UA2, UA2)):  # a few sites drop the connection on the first try or on an unusual agent
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=timeout) as r:
                return r.read()
        except Exception as e:
            last = e
            time.sleep(2 * n)
    try:  # some servers drop Python's TLS handshake but accept curl's
        r = subprocess.run(["curl", "-sSL", "--max-time", str(timeout), "--compressed", "-A", UA2["User-Agent"], url],
                           capture_output=True, timeout=timeout + 5)
        if r.returncode == 0 and r.stdout:
            return r.stdout
    except Exception as e:
        last = e
    raise last

def clean(s, n=None):
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or ""))
    s = re.sub(r"\s+", " ", s).strip()
    if n and len(s) > n:
        s = s[:n].rsplit(" ", 1)[0].rstrip(" ,;:.") + "…"
    return s

def tag(e):
    return e.tag.split("}")[-1]

def parse_date(s):
    if not s:
        return None
    try:
        d = parsedate_to_datetime(s)
    except Exception:
        try:
            d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc)

def parse_feed(data, source, lang):
    root = ET.fromstring(data)
    out = []
    for it in root.iter():
        if tag(it) not in ("item", "entry"):
            continue
        f = {}
        for c in it:
            k = tag(c)
            if k == "link":
                href = (c.get("href") or "".join(c.itertext())).strip()
                if href and (c.get("rel") in (None, "alternate") or "link" not in f):
                    f["link"] = href
            elif k in ("title", "description", "summary", "content", "encoded", "pubDate", "published", "updated", "date"):
                f.setdefault(k, "".join(c.itertext()))
        title = clean(f.get("title"))
        link = (f.get("link") or "").strip()
        if not title or not link.startswith("http"):
            continue
        d = parse_date(f.get("pubDate") or f.get("published") or f.get("updated") or f.get("date"))
        body = f.get("description") or f.get("summary") or f.get("encoded") or f.get("content") or ""
        out.append({"t": clean(title, 200), "u": link, "s": source, "l": lang,
                    "d": (d or datetime.now(timezone.utc)).strftime("%Y-%m-%d"),
                    "ts": (d or datetime.now(timezone.utc)).isoformat(timespec="minutes"),
                    "x": clean(body, 220)})
        if is_gear(out[-1]["t"], out[-1]["x"]):
            out[-1]["g"] = True
        if len(out) >= PER_FEED:
            break
    return out

def meta(page, *names):
    for n in names:
        m = (re.search(r'<meta[^>]+(?:property|name)=["\']%s["\'][^>]+content=["\']([^"\']*)["\']' % re.escape(n), page, re.I)
             or re.search(r'<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']%s["\']' % re.escape(n), page, re.I))
        if m and clean(m.group(1)):
            return clean(m.group(1))
    return ""

def article(url, source, lang):
    """Reads one article page: title, date and a short excerpt from the usual meta tags."""
    page = get(url).decode("utf-8", "replace")
    title = meta(page, "og:title", "twitter:title")
    if not title:
        m = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S | re.I) or re.search(r"<title[^>]*>(.*?)</title>", page, re.S | re.I)
        title = clean(m.group(1)) if m else ""
    title = re.sub(r"\s*[|\u2013\u2014-]\s*(БФРС|BFRA|Bulgarian Federation.*)$", "", title, flags=re.I)
    d = parse_date(meta(page, "article:published_time", "og:updated_time", "date", "DC.date"))
    if not d:
        m = re.search(r'<time[^>]+datetime=["\']([^"\']+)', page, re.I)
        d = parse_date(m.group(1)) if m else None
    if not d:
        m = re.search(r"\b(\d{1,2})[./](\d{1,2})[./](20\d{2})\b", page)
        if m:
            try:
                d = datetime(int(m.group(3)), int(m.group(2)), int(m.group(1)), 12, tzinfo=timezone.utc)
            except ValueError:
                d = None
    if not title:
        return None
    x = meta(page, "og:description", "description")
    now = d or datetime.now(timezone.utc)
    return {"t": clean(title, 200), "u": url, "s": source, "l": lang, "d": now.strftime("%Y-%m-%d"),
            "ts": now.isoformat(timespec="minutes"), "x": clean(x, 220)}

def scrape(source, index, pattern, lang, known):
    page = get(index).decode("utf-8", "replace")
    host = re.match(r"https?://[^/]+", index).group(0)
    news, other = [], []
    for href in re.findall(pattern, page):
        m = re.search(r"/(news|node)/(\d+)", href)
        if not m:
            continue
        canon = "%s/node/%s" % (host, m.group(2))
        bucket = news if m.group(1) == "news" else other
        if canon not in news and canon not in other:
            bucket.append(canon)
    # Real news links look like /news/<id>; plain /node/<id> links are used only if there are none.
    urls = news or other
    out = []
    for u in urls[:PER_FEED]:
        if u in known:
            out.append(known[u])
            continue
        try:
            a = article(u, source, lang)
            if a:
                out.append(a)
        except Exception as e:
            print(source, u, "failed:", e, file=sys.stderr)
    return out

def num(v):
    try:
        return float(v)
    except Exception:
        return None

def space_weather():
    p = {}
    try:
        j = json.loads(get("https://services.swpc.noaa.gov/json/f107_cm_flux.json"))
        p["sfi"] = round(num(j[-1].get("flux")) or 0) or None
    except Exception as e:
        print("sfi:", e, file=sys.stderr)
    try:
        j = json.loads(get("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json"))
        p["kp"] = round(num(j[-1][1]), 1)
    except Exception as e:
        print("kp:", e, file=sys.stderr)
    try:
        j = json.loads(get("https://services.swpc.noaa.gov/json/solar-cycle/observed-solar-cycle-indices.json"))
        p["ssn"] = round(num(j[-1].get("ssn")))
    except Exception as e:
        print("ssn:", e, file=sys.stderr)
    return {k: v for k, v in p.items() if v is not None}

def main():
    try:
        old = json.load(open("news.json", encoding="utf-8"))
    except Exception:
        old = {"items": [], "prop": {}}
    items, ok = [], 0
    for name, url, lang in FEEDS:
        try:
            got = parse_feed(get(url), name, lang)
            items += got
            ok += 1
            print(name, len(got), "items")
        except Exception as e:
            print(name, "failed:", e, file=sys.stderr)
            items += [i for i in old.get("items", []) if i.get("s") == name]
    known = {i["u"]: i for i in old.get("items", [])}
    for name, feed, page, pattern, lang in SITES:
        got = []
        try:
            got = parse_feed(get(feed), name, lang)
            print(name, "feed:", len(got), "items")
        except Exception as e:
            print(name, "feed not available:", e, file=sys.stderr)
        if not got:
            try:
                got = scrape(name, page, pattern, lang, known)
                print(name, "scraped:", len(got), "items")
            except Exception as e:
                print(name, "scrape failed:", e, file=sys.stderr)
        if got:
            items += got
            ok += 1
        else:
            items += [i for i in old.get("items", []) if i.get("s") == name]
    if not ok:
        print("all sources failed, keeping the old file", file=sys.stderr)
        return
    seen, merged = set(), []
    for i in sorted(items, key=lambda x: x.get("ts") or x["d"], reverse=True):
        if i["u"] in seen:
            continue
        seen.add(i["u"])
        merged.append(i)
    merged = merged[:TOTAL]
    for i in merged:  # re-check old items too, so a tightened rule also fixes earlier flags
        if is_gear(i["t"], i.get("x", "")):
            i["g"] = True
        else:
            i.pop("g", None)
    prop = space_weather() or old.get("prop", {})
    new = {"items": merged, "prop": prop}
    if new["items"] == old.get("items") and new["prop"] == old.get("prop"):
        print("no changes")
        return
    new["updated"] = datetime.now(timezone.utc).isoformat(timespec="minutes")
    with open("news.json", "w", encoding="utf-8") as f:
        json.dump(new, f, ensure_ascii=False, indent=1)
        f.write("\n")

if __name__ == "__main__":
    main()
