#!/usr/bin/env python3
"""Amateur radio exam dates (KRS schedule page) -> exams.json. Standard library only.
Keeps the previous file if the page cannot be read or no dates are found."""
import json, re, sys, os
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_news as fn

PAGES = [
    "https://www.crc.bg/bg/rubriki/146/grafik-na-izpitite-za-pridobivane-na-radiolyubitelska-pravosposobnost",
    "https://crc.bg/bg/rubriki/146/grafik-na-izpitite-za-pridobivane-na-radiolyubitelska-pravosposobnost",
    "https://crc.bg/bg/rubriki/146/data-i-mjasto-na-provejdane-na-sledvashtija-izpit-za-radiolubiteli",
]
CITIES = ["Стара Загора", "Велико Търново", "София", "Пловдив", "Варна", "Бургас", "Русе", "Плевен", "Казанлък", "Орешак",
          "Благоевград", "Шумен", "Сливен", "Добрич", "Хасково", "Враца", "Монтана", "Габрово", "Кюстендил", "Перник"]
CITY = "|".join(re.escape(c) for c in CITIES)
ROW = re.compile(r"(\d{1,2})\.(\d{1,2})\.(20\d{2})\s*(?:г\.?)?\s*[,;:–-]?\s*(?:\(?[а-яА-Я]{2,12}\)?\s*[,;:–-]?\s*)?(?:гр\.|град|с\.|село)?\s*(" + CITY + r")")

def parse(text):
    out, seen = [], set()
    for m in ROW.finditer(text):
        d, mo, y, city = int(m.group(1)), int(m.group(2)), int(m.group(3)), m.group(4)
        try:
            iso = datetime(y, mo, d).strftime("%Y-%m-%d")
        except ValueError:
            continue
        if (iso, city) not in seen:
            seen.add((iso, city))
            out.append({"d": iso, "c": city})
    return sorted(out, key=lambda x: x["d"])

def main():
    try:
        old = json.load(open("exams.json", encoding="utf-8"))
    except Exception:
        old = {"exams": []}
    found = []
    for url in PAGES:
        try:
            page = fn.get(url).decode("utf-8", "replace")
            body = fn.clean(re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", page, flags=re.S | re.I))
            found = parse(body)
            print("exams page", url, len(found), "dates")
            if found:
                break
        except Exception as e:
            print("exams page", url, e, file=sys.stderr)
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    if not found:
        print("no dates found, keeping the old file", file=sys.stderr)
        return
    new = dict(old)
    new["exams"] = [e for e in found if e["d"] >= today[:4] + "-01-01"]
    if new["exams"] == old.get("exams"):
        print("no changes")
        return
    new["updated"] = today
    with open("exams.json", "w", encoding="utf-8") as f:
        json.dump(new, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("exams", len(new["exams"]), "dates")

if __name__ == "__main__":
    main()
