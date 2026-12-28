#!/usr/bin/env python3
"""Upcoming contests -> contests.json. World: WA7BNM Contest Calendar. Bulgaria: BFRA event pages.
Every source is optional: if one fails, its old list is kept. Standard library only."""
import json, re, sys, os
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(__file__))
import fetch_news as fn

MON = {m: i + 1 for i, m in enumerate("jan feb mar apr may jun jul aug sep oct nov dec".split())}
BGMON = {"януари": 1, "февруари": 2, "март": 3, "април": 4, "май": 5, "юни": 6, "юли": 7, "август": 8,
         "септември": 9, "октомври": 10, "ноември": 11, "декември": 12}
SOFIA = ZoneInfo("Europe/Sofia")
NOW = datetime.now(timezone.utc)

def iso(d):
    return d.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%MZ")

def year_for(month, day):
    y = NOW.year
    try:
        d = datetime(y, month, day, tzinfo=timezone.utc)
    except ValueError:
        return None
    if d < NOW - timedelta(days=200):
        y += 1
    return y

def parse_world_range(text):
    """'1300Z-1400Z, Dec 21' or '0000Z, Jan 3 to 2359Z, Jan 4' -> (start, end) in UTC."""
    toks = re.findall(r"(\d{4})Z|\b([A-Z][a-z]{2})[a-z]*\.?\s+(\d{1,2})\b", text)
    times = [t[0] for t in toks if t[0]]
    dates = [(MON.get(t[1].lower()), int(t[2])) for t in toks if t[1] and MON.get(t[1].lower())]
    if not dates:
        return None
    (m1, d1) = dates[0]
    (m2, d2) = dates[1] if len(dates) > 1 else dates[0]
    y1 = year_for(m1, d1)
    if not y1:
        return None
    y2 = y1 + (1 if (m2, d2) < (m1, d1) else 0)
    t1 = times[0] if times else "0000"
    t2 = times[1] if len(times) > 1 else ("2359" if not times else t1)
    try:
        s = datetime(y1, m1, d1, int(t1[:2]), int(t1[2:]), tzinfo=timezone.utc)
        e = datetime(y2, m2, d2, int(t2[:2]) % 24, int(t2[2:]), tzinfo=timezone.utc)
    except ValueError:
        return None
    if e < s:
        e += timedelta(days=1)
    return s, e, not times

def world():
    out = []
    try:  # 1) the calendar's RSS feed
        root = fn.ET.fromstring(fn.get("https://www.contestcalendar.com/calendar.rss"))
        for it in root.iter("item"):
            f = {fn.tag(c): "".join(c.itertext()) for c in it}
            name, link = fn.clean(f.get("title")), (f.get("link") or "").strip()
            r = parse_world_range(fn.clean(f.get("description")) + " " + name)
            if name and link.startswith("http") and r:
                out.append({"n": name, "u": link, "s": iso(r[0]), "e": iso(r[1])} | ({"a": 1} if r[2] else {}))
    except Exception as e:
        print("world rss:", e, file=sys.stderr)
    if not out:
        try:  # 2) the 5-week HTML calendar: contest links followed by their time text
            page = fn.get("https://contestcalendar.com/fivewkcal.php").decode("utf-8", "replace")
            for m in re.finditer(r'<a[^>]+href="([^"]*(?:weeklycontdetails|contestdetails)[^"]*)"[^>]*>(.*?)</a>(.{0,400}?)(?=<a[^>]+href="[^"]*(?:weeklycontdetails|contestdetails)|</tr>)', page, re.S | re.I):
                href, name, tail = m.group(1), fn.clean(m.group(2)), fn.clean(m.group(3))
                r = parse_world_range(tail)
                if name and r:
                    u = href if href.startswith("http") else "https://www.contestcalendar.com/" + href.lstrip("/")
                    out.append({"n": name, "u": u, "s": iso(r[0]), "e": iso(r[1])} | ({"a": 1} if r[2] else {}))
        except Exception as e:
            print("world html:", e, file=sys.stderr)
    return out

_D = r"(\d{1,2})\s+([A-Za-z\u0410-\u044f]+)\.?,?\s+(20\d{2})"
RANGE = re.compile(_D + r"\s*[-\u2013\u2014,]?\s*(\d{1,2}):(\d{2})\s*[-\u2013\u2014]\s*[^\d]{0,30}?" + _D + r"\s*[-\u2013\u2014,]?\s*(\d{1,2}):(\d{2})")

def _mon(name):
    return MON.get(name[:3].lower()) or BGMON.get(name.lower())

def _zone(text, pos, end):
    """The page line says LZT/EET (local) or the rules say UTC: pick the zone for the times found at text[pos:end]."""
    near = text[end:end + 25]
    if re.search(r"LZT|EET|EEST|\u043c\u0435\u0441\u0442\u043d", near, re.I):
        return SOFIA
    if re.search(r"UTC|GMT|Z\b", near):
        return timezone.utc
    if re.search(r"UTC|GMT", text[pos:pos + 1500]):
        return timezone.utc
    return SOFIA

def parse_bg_range(text):
    """BFRA event page text -> (start, end, all_day). Handles
    '21 November 2026 - 12:00 - \u043d\u0435\u0434\u0435\u043b\u044f, 22 November 2026 - 11:59', '8 February 2026, 15:00-18:59 (LZT)',
    dd.mm.yyyy and yyyy-mm-dd with optional HH:MM-HH:MM."""
    m = RANGE.search(text)
    if m:
        mo1, mo2 = _mon(m.group(2)), _mon(m.group(7))
        if mo1 and mo2:
            tz = _zone(text, m.start(), m.end())
            try:
                s = datetime(int(m.group(3)), mo1, int(m.group(1)), int(m.group(4)), int(m.group(5)), tzinfo=tz)
                e = datetime(int(m.group(8)), mo2, int(m.group(6)), int(m.group(9)), int(m.group(10)), tzinfo=tz)
                if e > s:
                    return s, e, False
            except ValueError:
                pass
    d, pos, endpos = None, 0, 0
    m = re.search(r"\b(\d{1,2})[./](\d{1,2})[./](20\d{2})\b", text)
    if m:
        d = (int(m.group(3)), int(m.group(2)), int(m.group(1)))
    if not d:
        m = re.search(r"\b(20\d{2})-(\d{2})-(\d{2})\b", text)
        if m:
            d = (int(m.group(1)), int(m.group(2)), int(m.group(3)))
    if not d:
        m = re.search(r"\b" + _D + r"\b", text)
        if m:
            mo = _mon(m.group(2))
            if mo:
                d = (int(m.group(3)), mo, int(m.group(1)))
    if not d:
        return None
    pos = m.start()
    t = re.search(r"\b(\d{1,2}):(\d{2})\s*[-\u2013\u2014]\s*(\d{1,2}):(\d{2})\b", text[m.end():m.end() + 80])
    h1, m1, h2, m2 = (int(t.group(1)), int(t.group(2)), int(t.group(3)), int(t.group(4))) if t else (0, 0, 23, 59)
    tz = _zone(text, pos, m.end() + (t.end() if t else 0)) if t else SOFIA
    try:
        s = datetime(d[0], d[1], d[2], h1, m1, tzinfo=tz)
        e = datetime(d[0], d[1], d[2], h2, m2, tzinfo=tz)
    except ValueError:
        return None
    return s, e, not t

def bulgaria():
    out, ids = [], []
    pages = ["https://bfra.bg/", "https://bfra.bg/full-calendar"] + ["https://bfra.bg/full-calendar?page=%d" % n for n in (1, 2)] + ["https://bfra.bg/event-type/hf-contest"]
    for page_url in pages:
        try:
            page = fn.get(page_url).decode("utf-8", "replace")
            for i in re.findall(r"/event/(\d+)", page):
                if i not in ids:
                    ids.append(i)
        except Exception as e:
            print("bg list", page_url, e, file=sys.stderr)
    for i in sorted(ids, key=int, reverse=True)[:40]:
        page, url = None, "https://bfra.bg/index.php/event/" + i
        for u in (url, "https://bfra.bg/event/" + i):
            try:
                page, url = fn.get(u).decode("utf-8", "replace"), u
                break
            except Exception as e:
                print("bg event", u, e, file=sys.stderr)
        if page is None:
            continue
        try:
            title = fn.meta(page, "og:title") or ""
            if not title:
                mt = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S | re.I)
                title = fn.clean(mt.group(1)) if mt else ""
            title = re.sub(r"\s*[|\u2013\u2014-]\s*(\u0411\u0424\u0420\u0421|BFRA|\u0411\u0424\u0420\u041b).*$", "", title, flags=re.I)
            body = fn.clean(re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", page, flags=re.S | re.I))
            r = parse_bg_range(body)
            if title and r:
                out.append({"n": title, "u": url, "s": iso(r[0]), "e": iso(r[1]), "x": fn.meta(page, "og:description", "description")[:220]} | ({"a": 1} if r[2] else {}))
        except Exception as e:
            print("bg event", url, e, file=sys.stderr)
    return out

def upcoming(lst, limit):
    cut = iso(NOW - timedelta(hours=6))
    seen, res = set(), []
    for c in sorted(lst, key=lambda c: c["s"]):
        if c["e"] >= cut and (c["u"], c["s"]) not in seen:
            seen.add((c["u"], c["s"]))
            res.append(c)
    return res[:limit]

def main():
    try:
        old = json.load(open("contests.json", encoding="utf-8"))
    except Exception:
        old = {"world": [], "bg": []}
    new = {}
    for key, fnc, limit in (("world", world, 40), ("bg", bulgaria, 20)):
        got = []
        try:
            got = fnc()
        except Exception as e:
            print(key, "failed:", e, file=sys.stderr)
        # keep the previous list if the source gave nothing (outage or changed page)
        new[key] = upcoming(got, limit) if got else upcoming(old.get(key, []), limit)
        print(key, len(new[key]), "upcoming")
    if new["world"] == old.get("world") and new["bg"] == old.get("bg"):
        print("no changes")
        return
    new["updated"] = NOW.isoformat(timespec="minutes")
    with open("contests.json", "w", encoding="utf-8") as f:
        json.dump(new, f, ensure_ascii=False, indent=1)
        f.write("\n")

if __name__ == "__main__":
    main()
