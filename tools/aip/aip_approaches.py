#!/usr/bin/env python3
"""ดึงข้อมูล Approach / RWY / VFR จาก eAIP Thailand (CAAT) AD 2 → out/apr.json + out/apr_report.md
ขั้น 1 ของงาน Approach charts (handoff/Approach-charts.md) — ยังไม่เข้าแอป
- RWY: AD 2.12 (ทิศจริง, ความยาว, พิกัดหัวทางวิ่ง)
- Procedures: รายการชาร์ตใน AD 2.24 → ILS / RNP (ไม่มีทั้งสองจึงใช้ VOR) ไม่เอาชาร์ตที่ชื่อมี CAT II
- VFR: ชาร์ตใน AD 2.24 ที่ชื่อมี VFR / VISUAL + จุดรายงาน VFR ที่อ่านได้จากข้อความ AD 2.22
- legs/fixes/hold อ่านจากข้อความ PDF (pdftotext -layout) แบบพยายามเท่าที่ได้ — ที่อ่านไม่ได้บันทึกเหตุผลใน report
ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ AIP — ไม่ใช่การนำทางเพื่อบินเข้าจริง
"""
import re, json, sys, os, html, urllib.request, urllib.parse, datetime, subprocess, hashlib

AIRAC = (sys.argv[1] if len(sys.argv) > 1 else open(os.path.join(os.path.dirname(__file__), "airac.txt")).read()).strip()
ROOT = f"https://aip.caat.or.th/{AIRAC}-AIRAC/"
BASE = ROOT + "html/eAIP/"
UA = {"User-Agent": "Mozilla/5.0 (TpadHelicopterPlanner AIP approaches)"}
OUT = "out"; RAW = os.path.join(OUT, "raw"); PDFD = "pdf"  # pdf ไม่ขึ้นกิ่ง (ใหญ่)
for d in (OUT, RAW, os.path.join(RAW, "ad2"), os.path.join(RAW, "txt"), PDFD):
    os.makedirs(d, exist_ok=True)
LOG = []

def log(*a):
    s = " ".join(str(x) for x in a); print(s); LOG.append(s)

def fetch(u, binary=False):
    req = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r:
        b = r.read()
    return b if binary else b.decode("utf-8", "replace")

def strip(s):
    s = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"[ \t\xa0]+", " ", html.unescape(s)).strip()

def dd(s):
    """ddmmss.ssN / dddmmss.ssE → องศาทศนิยม"""
    s = s.strip().replace(" ", ""); h = s[-1]; v = s[:-1]
    n = 2 if h in "NS" else 3
    d = int(v[:n]); m = int(v[n:n + 2] or 0); sec = float(v[n + 2:] or 0)
    x = d + m / 60 + sec / 3600
    return round(-x if h in "SW" else x, 6)

# ---------- 1) หา AD 2 ทุกสนามบิน ----------
ICAOS = set()
for menu in ("VT-menu-en-GB.html", "toc-frameset-en-GB.html", "index-en-GB.html", "VT-AD-2-en-GB.html"):
    try:
        t = fetch(BASE + menu)
        open(os.path.join(RAW, menu), "w", encoding="utf-8").write(t)
        found = set(re.findall(r"VT-AD-2\.(VT[A-Z]{2})-en-GB\.html", t))
        log(f"menu {menu}: {len(found)} สนามบิน")
        ICAOS |= found
    except Exception as e:
        log(f"menu {menu}: เปิดไม่ได้ ({e})")
ICAOS = sorted(ICAOS)
log("AD 2:", len(ICAOS), " ".join(ICAOS))

# ---------- 2) อ่านแต่ละสนามบิน ----------
def section(t, num):
    """ตัด HTML ของหัวข้อ AD 2.num (ถึงหัวข้อถัดไป)"""
    m = re.search(rf'id="[^"]*AD-2\.{num}"|AD 2\.{num}\b', t)
    if not m:
        return ""
    rest = t[m.start():]
    n = re.search(rf'id="[^"]*AD-2\.{num + 1}"|AD 2\.{num + 1}\b', rest[50:])
    return rest[: (n.start() + 50) if n else len(rest)]

def rwys(sec):
    """AD 2.12: แถว RWY designator + TRUE BRG + ขนาด + พิกัด THR"""
    out = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", sec, flags=re.S | re.I):
        cells = [strip(c) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, flags=re.S | re.I)]
        if not cells:
            continue
        m = re.fullmatch(r"(\d{2}[LRC]?)", cells[0].strip())
        if not m:
            continue
        txt = " | ".join(cells)
        r = {"id": m.group(1)}
        b = re.search(r"(\d{3}(?:\.\d+)?)\s*°?\s*(?:T|GEO)?", cells[1] if len(cells) > 1 else "")
        if b:
            r["brg"] = float(b.group(1))
        d = re.search(r"(\d{3,5})\s*x\s*(\d{2,3})", txt)
        if d:
            r["len"] = int(d.group(1)); r["wid"] = int(d.group(2))
        c = re.search(r"(\d{6}(?:\.\d+)?[NS])\s*(\d{7}(?:\.\d+)?[EW])", txt.replace(" ", ""))
        if c:
            r["la"] = dd(c.group(1)); r["lo"] = dd(c.group(2))
        el = re.search(r"THR\s*(?:ELEV)?\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*FT", txt, flags=re.I)
        if el:
            r["el"] = float(el.group(1))
        r["raw"] = txt[:300]
        out.append(r)
    return out

def charts(t, sec):
    """AD 2.24: ชื่อชาร์ต + ลิงก์ PDF"""
    out = []
    src = sec or t
    for m in re.finditer(r'<a[^>]+href="([^"]+\.pdf)"[^>]*>(.*?)</a>', src, flags=re.S | re.I):
        href = m.group(1); name = strip(m.group(2))
        # ชื่อชาร์ตอาจอยู่ในเซลล์ก่อนลิงก์
        if not name or name.lower().endswith(".pdf") or len(name) < 6:
            pre = strip(src[max(0, m.start() - 600): m.start()])
            name = (pre.split("\n")[-1] if pre else "")[-160:].strip() or name
        url = urllib.parse.urljoin(BASE, html.unescape(href))
        out.append({"name": re.sub(r"\s+", " ", name), "url": url})
    seen = set(); res = []
    for c in out:
        if c["url"] in seen:
            continue
        seen.add(c["url"]); res.append(c)
    return res

def ptype(n):
    u = n.upper()
    if "CAT II" in u or "CAT 2" in u:
        return "skip"
    if re.search(r"\bVFR\b|VISUAL", u):
        return "VFR"
    if re.search(r"\bILS\b|\bLOC\b", u):
        return "ILS"
    if re.search(r"\bRNP\b|\bRNAV\b|\bGNSS\b", u):
        return "RNP"
    if re.search(r"\bVOR\b", u) and re.search(r"APPROACH|IAC|\bAPP\b|INSTRUMENT", u):
        return "VOR"
    return None

def rwy_of(n):
    m = re.search(r"RWY\s*(\d{2}[LRC]?(?:\s*/\s*\d{2}[LRC]?)?)", n.upper())
    return m.group(1).replace(" ", "") if m else ""

AP = {}; REP = []
for icao in ICAOS:
    u = BASE + f"VT-AD-2.{icao}-en-GB.html"
    try:
        t = fetch(u)
    except Exception as e:
        REP.append((icao, 0, 0, 0, f"เปิด AD 2 ไม่ได้: {e}")); continue
    open(os.path.join(RAW, "ad2", icao + ".html"), "w", encoding="utf-8").write(t)
    s12 = section(t, 12); s24 = section(t, 24); s22 = section(t, 22)
    R = rwys(s12)
    C = charts(t, s24)
    procs = []; vfrc = []
    for c in C:
        k = ptype(c["name"])
        if k == "VFR":
            vfrc.append(c)
        elif k in ("ILS", "RNP", "VOR"):
            procs.append({"id": hashlib.md5(c["url"].encode()).hexdigest()[:8], "type": k, "name": c["name"],
                          "rwy": rwy_of(c["name"]), "chart": [c["url"]], "legs": [], "fixes": [], "hold": []})
    if any(p["type"] in ("ILS", "RNP") for p in procs):
        procs = [p for p in procs if p["type"] != "VOR"]
    # จุดรายงาน VFR ในข้อความ AD 2.22 (ชื่อ + พิกัด)
    pts = []
    for m in re.finditer(r"([A-Z][A-Z0-9 \-']{2,30}?)\s*[\(:]?\s*(\d{6}(?:\.\d+)?[NS])\s*(\d{7}(?:\.\d+)?[EW])", strip(s22)):
        pts.append({"n": m.group(1).strip(), "la": dd(m.group(2)), "lo": dd(m.group(3))})
    AP[icao] = {"rwy": R, "procedures": procs, "vfr": {"points": pts, "routes": [], "chart": [c["url"] for c in vfrc]},
                "charts_all": C}
    why = []
    if not R: why.append("ไม่พบ RWY ใน AD 2.12")
    if not C: why.append("ไม่พบลิงก์ชาร์ตใน AD 2.24")
    REP.append((icao, len(R), len(procs), len(vfrc), "; ".join(why)))
    log(f"{icao}: rwy {len(R)} proc {len(procs)} vfr {len(vfrc)} charts {len(C)}")

# ---------- 3) ข้อความ PDF ของชาร์ตที่เลือก (pdftotext) ----------
NT = 0
for icao, a in AP.items():
    for p in a["procedures"] + [{"chart": a["vfr"]["chart"], "id": "vfr"}]:
        for i, url in enumerate(p["chart"]):
            fn = f"{icao}_{p['id']}_{i}"
            pdf = os.path.join(PDFD, fn + ".pdf"); txt = os.path.join(RAW, "txt", fn + ".txt")
            try:
                if not os.path.exists(pdf):
                    open(pdf, "wb").write(fetch(url, True))
                subprocess.run(["pdftotext", "-layout", pdf, txt], check=True, timeout=60)
                NT += 1
            except Exception as e:
                log(f"pdf {fn}: {e}")
log("pdftotext:", NT)

# ---------- 4) ผลลัพธ์ ----------
for a in AP.values():
    a.pop("charts_all", None)
meta = {"airac": AIRAC, "source": BASE, "built": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%MZ"),
        "note": "ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ AIP — ไม่ใช่การนำทางเพื่อบินเข้าจริง"}
json.dump({"meta": meta, "ad": AP}, open(os.path.join(OUT, "apr.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
L = [f"# Approach data report — AIRAC {AIRAC}", "", meta["note"], "",
     f"สนามบิน {len(ICAOS)} · procedures {sum(r[2] for r in REP)} · ชาร์ต VFR {sum(r[3] for r in REP)}", "",
     "| ICAO | RWY | Procedures | VFR charts | หมายเหตุ |", "|---|---|---|---|---|"]
L += [f"| {r[0]} | {r[1]} | {r[2]} | {r[3]} | {r[4]} |" for r in REP]
L += ["", "## log", "```"] + LOG + ["```"]
open(os.path.join(OUT, "apr_report.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
