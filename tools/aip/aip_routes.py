#!/usr/bin/env python3
"""ดึงเส้นทางบิน (ATS routes) จาก eAIP Thailand (CAAT) ENR 3.1 + ENR 3.3 → out/awy.txt + out/meta.json
รูปแบบ awy.txt: บรรทัดละเส้นทาง  ROUTE|NAME,lat,lon;NAME,lat,lon;...   (องศาทศนิยม 4 ตำแหน่ง)
ใช้กับ Tpad Helicopter Planner (วาดเส้นทาง VIP/PINK AWY ใน NOTAM) — ข้อมูล AIP ใช้ประกอบเท่านั้น
"""
import re, json, sys, os, html, urllib.request, datetime

AIRAC = (sys.argv[1] if len(sys.argv) > 1 else open(os.path.join(os.path.dirname(__file__), "airac.txt")).read()).strip()
BASE = f"https://aip.caat.or.th/{AIRAC}-AIRAC/html/eAIP/"
PAGES = ["VT-ENR-3.1-en-GB.html", "VT-ENR-3.3-en-GB.html"]
TOK = re.compile(r'<span class="SD"[^>]*>([^<]*)</span>\s*<span class="sdParams"[^>]*>([^<]*)</span>|unknown reference:\s*[A-Z]+-[A-Z]+-([A-Z0-9]{2,5})')

def dd(s):
    s = s.strip(); h = s[-1]; v = s[:-1]
    n = 2 if h in "NS" else 3
    d = int(v[:n]); m = int(v[n:n+2]); sec = float(v[n+2:] or 0)
    x = d + m / 60 + sec / 3600
    return -x if h in "SW" else x

def fetch(u):
    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (TpadHelicopterPlanner AIP routes)"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read().decode("utf-8", "replace")

routes = []
for pg in PAGES:
    t = fetch(BASE + pg)
    cur = None; p = None
    for m in TOK.finditer(t):
        val, par, unk = m.group(1), m.group(2), m.group(3)
        if unk:
            if cur is not None:
                p = {"n": unk}; cur["p"].append(p)
            continue
        val = html.unescape(val).strip(); par = par.strip()
        if par.startswith("TEN_ROUTE_RTE;TXT_DESIG"):
            cur = {"r": val, "p": []}; routes.append(cur); p = None
        elif cur is None:
            continue
        elif par.endswith(";CODE_ID") or re.search(r";CODE_ID;\d+$", par):
            if re.fullmatch(r"[A-Z0-9]{2,5}", val):
                p = {"n": val}; cur["p"].append(p)
        elif ";GEO_LAT;" in par and re.fullmatch(r"[0-9.]+[NS]", val):
            if p is None or "la" in p:  # จุดที่ไม่มีชื่อ (เช่น unknown reference) → จุดใหม่ ไม่ทับจุดก่อนหน้า
                p = {"n": "?"}; cur["p"].append(p)
            p["la"] = dd(val)
        elif ";GEO_LONG;" in par and re.fullmatch(r"[0-9.]+[EW]", val):
            if p is not None and "lo" not in p:
                p["lo"] = dd(val)

known = {}
for r in routes:
    for p in r["p"]:
        if "la" in p and "lo" in p and p["n"] != "?":
            known.setdefault(p["n"], (p["la"], p["lo"]))
conf = []
for r in routes:
    for p in r["p"]:
        if p["n"] in known and "la" in p:
            a, o = known[p["n"]]
            if abs(a - p["la"]) > 0.01 or abs(o - p["lo"]) > 0.01:
                conf.append(f'{r["r"]}:{p["n"]}')
lines = []; miss = []
for r in routes:
    seq = []
    for p in r["p"]:
        if "la" in p and "lo" in p:
            seq.append(f'{p["n"]},{p["la"]:.4f},{p["lo"]:.4f}')
        elif p["n"] in known:
            a, o = known[p["n"]]; seq.append(f'{p["n"]},{a:.4f},{o:.4f}')
        else:
            miss.append(f'{r["r"]}:{p["n"]}')
    if len(seq) >= 2:
        lines.append(r["r"] + "|" + ";".join(seq))
os.makedirs("out", exist_ok=True)
open("out/awy.txt", "w", encoding="utf-8").write("\n".join(lines) + "\n")
meta = {"airac": AIRAC, "source": BASE, "routes": len(lines), "points": len(known), "missing": miss, "conflicts": conf,
        "built": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%MZ")}
open("out/meta.json", "w", encoding="utf-8").write(json.dumps(meta, ensure_ascii=False, indent=1))
print(json.dumps(meta, ensure_ascii=False))
if len(lines) < 100:
    sys.exit("เส้นทางน้อยผิดปกติ — ไม่เผยแพร่")
