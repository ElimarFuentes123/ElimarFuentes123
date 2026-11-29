"""List free-license videos in a Wikimedia Commons category.
Usage: python commons_cat.py "Videos of dogs" [limit]"""
import json, re, sys, time, urllib.parse, urllib.request
OK = ("cc0", "public domain", "cc by 4.0", "cc by 3.0", "cc by 2.0", "cc by 2.5", "pd")
def get(params, tries=5):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "video-tool/1.0 (personal use)"})
            return json.load(urllib.request.urlopen(req, timeout=30))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(5 * (i + 1))
    raise SystemExit("rate limited")
def cat(name, limit=50):
    r = get({"action": "query", "generator": "categorymembers", "gcmtitle": "Category:" + name,
             "gcmtype": "file", "gcmlimit": limit, "prop": "imageinfo", "format": "json",
             "iiprop": "url|size|extmetadata"})
    out = []
    for p in (r.get("query", {}).get("pages", {}) or {}).values():
        if "imageinfo" not in p: continue
        ii = p["imageinfo"][0]; md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        if not ii.get("duration"): continue
        if not (lic.lower().startswith(OK)): continue
        artist = re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", "")).strip()
        out.append({"title": p["title"], "license": lic, "artist": artist, "dur": ii.get("duration"),
                    "w": ii.get("width"), "h": ii.get("height"), "url": ii["url"], "page": ii.get("descriptionurl")})
    return out
if __name__ == "__main__":
    res = cat(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 50)
    for c in sorted(res, key=lambda c: -(c["w"] or 0)):
        print(f"{c['license']:<14} {c['dur']:>6.1f}s {c['w']}x{c['h']}  {c['title'][5:75]}  | {c['artist'][:25]}")
