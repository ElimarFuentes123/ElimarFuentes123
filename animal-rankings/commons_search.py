"""Search Wikimedia Commons for free-license animal video clips.
Usage: python commons_search.py "dog eating" [limit]"""
import json, sys, urllib.parse, urllib.request
OK = ("cc0", "public domain", "pd", "cc by 4.0", "cc by 3.0", "cc by 2.0", "cc by 2.5")
def get(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "video-tool/1.0"})
    return json.load(urllib.request.urlopen(req, timeout=30))
def search(q, limit=15):
    r = get({"action": "query", "generator": "search", "gsrsearch": f"{q} filetype:video",
             "gsrnamespace": 6, "gsrlimit": limit, "prop": "imageinfo", "format": "json",
             "iiprop": "url|size|extmetadata|mediatype"})
    out = []
    for p in (r.get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]; md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        if not lic.lower().startswith(OK) and lic.lower() not in OK: continue
        artist = md.get("Artist", {}).get("value", "")
        import re; artist = re.sub("<[^>]+>", "", artist).strip()
        out.append({"title": p["title"], "license": lic, "artist": artist,
                    "dur": ii.get("duration"), "w": ii.get("width"), "h": ii.get("height"),
                    "url": ii["url"], "page": ii.get("descriptionurl")})
    return out
if __name__ == "__main__":
    for c in search(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 15):
        print(f"{c['license']:<14} {str(c['dur'])[:5]:>5}s {c['w']}x{c['h']}  {c['title'][:70]}  | {c['artist'][:30]}")
