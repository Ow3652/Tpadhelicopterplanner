#!/usr/bin/env python3
"""ดึงข้อมูล Approach / RWY / VFR จาก eAIP Thailand (CAAT) AD 2 → out/apr.json + out/apr_report.md
ขั้น 1 ของงาน Approach charts (handoff/Approach-charts.md) — ยังไม่เข้าแอป
- RWY: AD 2.12 (ทิศจริง, ความยาว, พิกัดหัวทางวิ่ง)
- Procedures: รายการชาร์ตใน AD 2.24 → ILS / RNP (ไม่มีทั้งสองจึงใช้ VOR) ไม่เอาชาร์ตที่ชื่อมี CAT II
- VFR: ชาร์ตใน AD 2.24 ที่ชื่อมี VFR / VISUAL + จุดรายงาน VFR ที่อ่านได้จากข้อความ AD 2.22
- legs/fixes/hold อ่านจากข้อความ PDF (pdftotext -layout) แบบพยายามเท่าที่ได้ — ที่อ่านไม่ได้บันทึกเหตุผลใน report
ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ AIP — ไม่ใช่การนำทางเพื่อบินเข้าจริง
"""
import re, json, sys, os, html, glob, urllib.request, urllib.parse, datetime, subprocess, hashlib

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

LOCAL = os.environ.get("APR_LOCAL")  # ทดสอบในเครื่อง: โฟลเดอร์ที่มี VTxx.html

def fetch(u, binary=False):
    if LOCAL and not binary:
        m = re.search(r"VT-AD-2\.(VT[A-Z]{2})-en-GB", u)
        if m:
            return open(os.path.join(LOCAL, m.group(1) + ".html"), encoding="utf-8").read()
        if "menu" in u:
            return " ".join(f"VT-AD-2.{f[:4]}-en-GB.html" for f in os.listdir(LOCAL) if f.endswith(".html"))
        raise IOError("local")
    if LOCAL:
        raise IOError("local")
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
    m = re.search(rf'id="[^"]*AD-2\.{num}"', t)
    if not m:
        return ""
    rest = t[m.start():]
    n = re.search(rf'id="[^"]*AD-2\.{num + 1}"', rest[50:])
    return rest[: (n.start() + 50) if n else len(rest)]

SDT = re.compile(r'<span class="SD"[^>]*>([^<]*)</span>\s*<span class="sdParams"[^>]*>([^<]*)</span>')

def rwys(sec):
    """AD 2.12 ทีละแถวของตาราง: เซลล์แรก = ชื่อทางวิ่ง, ค่าอื่นจาก token SD (สำรอง: ข้อความในเซลล์)"""
    out = []
    tb = re.search(r"<table.*?</table>", sec, flags=re.S | re.I)
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", tb.group(0) if tb else "", flags=re.S | re.I):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, flags=re.S | re.I)
        if len(tds) < 3:
            continue
        c0 = re.sub(r"T[A-Z_]+;[A-Za-z_:.0-9]+;\d+|[;\s]+", " ", strip(tds[0])).split()
        if not c0 or not re.fullmatch(r"\d{2}[LRC]?", c0[0]):
            continue
        r = {"id": c0[0]}; last = None
        for m in SDT.finditer(tr):
            v = html.unescape(m.group(1)).strip(); par = m.group(2).strip()
            if ";VAL_TRUE_BRG;" in par:
                x = re.search(r"\d+(?:\.\d+)?", v)
                if x: r["brg"] = float(x.group())
            elif par.startswith("TRWY;VAL_LEN;") and "len" not in r and v.isdigit():
                r["len"] = int(v)
            elif par.startswith("TRWY;VAL_WID") and "wid" not in r and v.isdigit():
                r["wid"] = int(v)
            elif ";GEO_LAT;" in par and "la" not in r and re.fullmatch(r"[0-9.]+[NS]", v):
                r["la"] = dd(v)
            elif ";GEO_LONG;" in par and "lo" not in r and re.fullmatch(r"[0-9.]+[EW]", v):
                r["lo"] = dd(v)
            elif par.startswith("TRWY_CLINE_POINT;VAL_ELEV") and "el" not in r:
                last = v
            elif par.startswith("TRWY_CLINE_POINT;UOM_DIST_VER") and last is not None and "el" not in r:
                try:
                    r["el"] = round(float(last) * (3.28084 if v.upper() == "M" else 1))
                except ValueError:
                    pass
        txt = re.sub(r"T[A-Z_]+;[A-Za-z_:.0-9]+;\d+", " ", " | ".join(strip(c) for c in tds))
        if "brg" not in r:
            b = re.search(r"(\d{3}(?:\.\d+)?)\s*°", strip(tds[1]))
            if b: r["brg"] = float(b.group(1))
        if "len" not in r:
            d = re.search(r"(\d{3,5})\s*x\s*(\d{2,3})", txt)
            if d: r["len"] = int(d.group(1)); r["wid"] = int(d.group(2))
        if "la" not in r:
            c = re.search(r"(\d{6}(?:\.\d+)?[NS])\s*(\d{7}(?:\.\d+)?[EW])", txt.replace(" ", ""))
            if c: r["la"] = dd(c.group(1)); r["lo"] = dd(c.group(2))
        out.append(r)
    # ไม่มีทิศจริง → คำนวณจาก THR ถึง THR ของทางวิ่งตรงข้าม
    for r in out:
        if "brg" in r or "la" not in r:
            continue
        n = int(r["id"][:2]); o = "%02d" % ((n + 18 - 1) % 36 + 1) + {"L": "R", "R": "L"}.get(r["id"][2:], r["id"][2:])
        q = next((x for x in out if x["id"] == o and "la" in x), None)
        if q:
            import math
            f1, f2 = math.radians(r["la"]), math.radians(q["la"]); dl = math.radians(q["lo"] - r["lo"])
            y = math.sin(dl) * math.cos(f2); x = math.cos(f1) * math.sin(f2) - math.sin(f1) * math.cos(f2) * math.cos(dl)
            r["brg"] = round((math.degrees(math.atan2(y, x)) + 360) % 360, 1); r["brgc"] = 1
    return out

SUF = re.compile(r"\s*\((?:Tabular description[^)]*|Fix and point list table|Way?p[oi]{2}nt list table|Verso|Coding table[^)]*)\)\s*$", re.I)

def charts(sec):
    """AD 2.24: แถว [ชื่อชาร์ต | ลิงก์ PDF] → กลุ่มตามชื่อหลัก (หน้า Tabular/Fix list/Verso ต่อท้ายกลุ่ม)"""
    G = []; idx = {}
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", sec, flags=re.S | re.I):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, flags=re.S | re.I)
        if len(tds) < 2:
            continue
        a = re.search(r'href="([^"]+\.pdf)"[^>]*>([^<]*)<', tds[1])
        if not a:
            continue
        name = re.sub(r"\s+", " ", strip(tds[0])).replace("–", "-").strip()
        url = urllib.parse.urljoin(BASE, html.unescape(a.group(1)))
        sub = SUF.search(name)
        base = SUF.sub("", name).strip()
        key = re.sub(r"\s+", "", base.upper()).replace("ORLOC", "ORLOC")
        page = {"url": url, "page": a.group(2).strip(), "kind": (sub.group(0).strip(" ()") if sub else "chart")}
        if key in idx:
            G[idx[key]]["pages"].append(page)
        else:
            idx[key] = len(G); G.append({"name": base, "pages": [page]})
    return G

def unline(png):
    """ลบเส้นตาราง (แถว/คอลัมน์ที่เข้มเกิน 50%) ก่อน OCR — ตาราง Tabular ที่มีเส้นทำให้ tesseract อ่านแถวหาย"""
    try:
        from PIL import Image
        import numpy as np
    except ImportError:
        return None
    a = np.array(Image.open(png).convert("L"))
    d = a < 128
    a[d.mean(axis=1) > 0.5, :] = 255
    a[:, d.mean(axis=0) > 0.5] = 255
    # เส้นยาวบางส่วน (ช่วงต่อเนื่อง ≥ 150 px) แบบ vectorized ด้วยผลรวมสะสม
    W = 150
    for axis in (1, 0):
        m = d if axis == 1 else d.T
        c = np.cumsum(np.pad(m.astype(np.int32), ((0, 0), (1, 0))), axis=1)
        st = (c[:, W:] - c[:, :-W]) == W            # หน้าต่างที่เข้มทั้งช่วง เริ่มที่ j
        mk = np.cumsum(np.pad(st.astype(np.int32), ((0, 0), (W, W))), axis=1)
        cov = (mk[:, W:] - mk[:, :-W]) > 0          # พิกเซลที่อยู่ในหน้าต่างใดๆ
        cov = cov[:, :m.shape[1]]
        if axis == 1:
            a[:, :cov.shape[1]][cov] = 255
        else:
            a.T[:, :cov.shape[1]][cov] = 255
    out = png[:-4] + "_u.png"
    Image.fromarray(a).save(out)
    return out


def pdftext(pdf, txt):
    """pdftotext -layout; หน้าที่เป็นภาพ (ข้อความ < 800 ไบต์) → OCR ด้วย tesseract ถ้ามี (ภาพเดิม + ภาพลบเส้นตาราง)"""
    subprocess.run(["pdftotext", "-layout", pdf, txt], check=True, timeout=60)
    if os.path.getsize(txt) >= 800:
        return 0
    try:
        base = txt[:-4] + "_img"
        subprocess.run(["pdftoppm", "-r", "300", "-gray", "-png", pdf, base], check=True, timeout=120)
        ocr = []
        for png in sorted(glob.glob(base + "*.png")):
            r = subprocess.run(["tesseract", png, "stdout", "--psm", "6"], capture_output=True, text=True, timeout=180)
            ocr.append(r.stdout)
            u = unline(png)
            if u:
                r = subprocess.run(["tesseract", u, "stdout", "--psm", "6", "-c", "preserve_interword_spaces=1"],
                                   capture_output=True, text=True, timeout=180)
                ocr.append("#OCR2\n" + r.stdout); os.remove(u)
            os.remove(png)
        if any(o.strip() for o in ocr):
            open(txt, "a", encoding="utf-8").write("\n#OCR\n" + "\n".join(ocr))
            return 1
    except Exception as e:
        log(f"ocr {os.path.basename(txt)}: {e}")
    return 0

CAT2OK = {"VTBD"}  # v4.9.19 b9: ชาร์ต CAT II ที่รับ (ผู้ใช้สั่ง — VTBD ILS or LOC y/z RWY 21R CAT II) · CAT II อื่นยังข้าม

def ptype(n, icao=""):
    u = n.upper()
    if re.search(r"CAT\s*II\b|CAT\s*2\b", u):
        if not (icao in CAT2OK and re.search(r"\bILS\b", u) and u.startswith("INSTRUMENT APPROACH CHART")):
            return "skip"
    if u.startswith("VFR") or "VISUAL" in u:
        return "VFR"
    if not u.startswith("INSTRUMENT APPROACH CHART"):
        return None
    if re.search(r"\bILS\b|\bLOC\b", u):
        return "ILS"
    if re.search(r"\bRNP\b|\bRNAV\b|\bGNSS\b", u):
        return "RNP"
    if re.search(r"\bVOR\b", u):
        return "VOR"
    if re.search(r"\bNDB\b", u):
        return "NDB"
    return None

def adkind(n):
    """ชาร์ตสนามบิน: A = Aerodrome Chart, G = Aerodrome Ground Movement, P = Aircraft Parking/Docking (ไม่เอา Obstacle)"""
    u = re.sub(r"\s+", " ", n.upper())
    if "OBSTACLE" in u or "BIRD" in u:
        return None
    if u.startswith("AERODROME GROUND MOVEMENT"):
        return "G"
    if u.startswith("AIRCRAFT PARKING") or "DOCKING CHART" in u:
        return "P"
    if u.startswith("AERODROME CHART"):
        return "A"
    return None

def rwy_of(n):
    m = re.search(r"RWY\s*(\d{2}[LRC]?(?:\s*/\s*\d{2}[LRC]?)*)", n.upper())
    return m.group(1).replace(" ", "") if m else ""

AP = {}; REP = []; WPL = {}
for icao in ICAOS:
    u = BASE + f"VT-AD-2.{icao}-en-GB.html"
    try:
        t = fetch(u)
    except Exception as e:
        REP.append((icao, 0, 0, 0, f"เปิด AD 2 ไม่ได้: {e}")); continue
    open(os.path.join(RAW, "ad2", icao + ".html"), "w", encoding="utf-8").write(t)
    s12 = section(t, 12); s24 = section(t, 24); s22 = section(t, 22)
    R = rwys(s12)
    C = charts(s24)
    procs = []; vfrc = []; adc = []
    for c in C:
        k = ptype(c["name"], icao)
        # v4.9.19: ชาร์ตสนามบิน (Aerodrome / Ground Movement / Parking-Docking — ผู้ใช้เลือก 3 ชนิด ไม่เอา Obstacle)
        ak = adkind(c["name"])
        if ak:
            adc.append({"name": c["name"], "kind": ak, "chart": [p["url"] for p in c["pages"]]})
            continue
        if k == "VFR":
            vfrc.append({"name": c["name"], "rwy": rwy_of(c["name"]), "heli": "HELICOPTER" in c["name"].upper(),
                         "chart": [p["url"] for p in c["pages"]], "pages": c["pages"]})
        elif k in ("ILS", "RNP", "VOR", "NDB"):
            procs.append({"id": hashlib.md5(c["pages"][0]["url"].encode()).hexdigest()[:8], "type": k,
                          "name": re.sub(r"^Instrument Approach Chart\s*-\s*ICAO\s*-\s*", "", c["name"]),
                          "rwy": rwy_of(c["name"]), "chart": [p["url"] for p in c["pages"]], "pages": c["pages"],
                          "legs": [], "fixes": [], "hold": []})
            if re.search(r"CAT\s*II\b|CAT\s*2\b", c["name"].upper()):
                procs[-1]["cat2"] = True
    # v4.9.19 b9 (ผู้ใช้สั่ง): รับ VOR ทุกสนามบินเสมอ (เดิมเฉพาะสนามบินที่ไม่มี ILS/RNP) · ไม่เอา NDB
    procs = [p for p in procs if p["type"] in ("ILS", "RNP", "VOR")]
    # จุดรายงาน VFR ในข้อความ AD 2.22 (ชื่อ + พิกัด)
    pts = []
    for m in re.finditer(r"([A-Z][A-Z0-9 \-']{2,30}?)\s*[\(:]?\s*(\d{6}(?:\.\d+)?[NS])\s*(\d{7}(?:\.\d+)?[EW])", strip(s22)):
        pts.append({"n": m.group(1).strip(), "la": dd(m.group(2)), "lo": dd(m.group(3))})
    WPL[icao] = [pg["url"] for c in C if not ptype(c["name"]) for pg in c["pages"]
                 if re.search(r"Waypoint list|Fix and point list", pg["kind"], re.I)]
    adc.sort(key=lambda c: ("A", "G", "P").index(c["kind"]))
    AP[icao] = {"rwy": R, "procedures": procs, "vfr": {"points": pts, "routes": [], "charts": vfrc}, "adc": adc}
    why = []
    if not R: why.append("ไม่พบ RWY ใน AD 2.12")
    if not C: why.append("ไม่พบลิงก์ชาร์ตใน AD 2.24")
    REP.append((icao, len(R), len(procs), len(vfrc), "; ".join(why), len(adc)))
    log(f"{icao}: rwy {len(R)} proc {len(procs)} vfr {len(vfrc)} charts {len(C)}")

# ---------- 3) ข้อความ PDF ของชาร์ตที่เลือก (pdftotext + OCR) — ทำขนาน 4 งาน ----------
from concurrent.futures import ThreadPoolExecutor
os.makedirs(os.path.join(RAW, "wpl"), exist_ok=True)
JOBS = []
for icao, a in AP.items():
    for p in a["procedures"] + [dict(v, id="vfr%d" % j) for j, v in enumerate(a["vfr"]["charts"])]:
        for i, url in enumerate(p["chart"]):
            fn = f"{icao}_{p['id']}_{i}"
            JOBS.append(("c", fn, url, os.path.join(PDFD, fn + ".pdf"), os.path.join(RAW, "txt", fn + ".txt")))
for icao, L in WPL.items():  # ตาราง Waypoint/Fix ของ SID/STAR (หาพิกัดจุดที่ชาร์ต Approach ไม่ได้ให้ไว้)
    for i, url in enumerate(L):
        JOBS.append(("w", f"{icao}_{i}", url, os.path.join(PDFD, f"w_{icao}_{i}.pdf"), os.path.join(RAW, "wpl", f"{icao}_{i}.txt")))

def job(j):
    k, fn, url, pdf, txt = j
    try:
        if not os.path.exists(pdf):
            b = fetch(url, True)
            if b[:4] != b"%PDF":
                raise IOError("ไม่ใช่ PDF")
            open(pdf, "wb").write(b)
        return (k, 1, pdftext(pdf, txt))
    except Exception as e:
        log(f"{k} {fn}: {e}")
        return (k, 0, 0)

RES = list(ThreadPoolExecutor(4).map(job, JOBS))
NT = sum(r[1] for r in RES if r[0] == "c"); NW = sum(r[1] for r in RES if r[0] == "w"); NO = sum(r[2] for r in RES)
log("pdftotext:", NT, "· waypoint tables:", NW, "· OCR:", NO)
# ENR 4.1 (เครื่องช่วยเดินอากาศ) / ENR 4.4 (จุดชื่อ 5 ตัวอักษร) — พิกัดจุดอ้างอิง
for pg in ("4.1", "4.4"):
    try:
        open(os.path.join(RAW, f"ENR-{pg}.html"), "w", encoding="utf-8").write(fetch(BASE + f"VT-ENR-{pg}-en-GB.html"))
    except Exception as e:
        log(f"ENR {pg}: {e}")

# ---------- 4) ผลลัพธ์ ----------
meta = {"airac": AIRAC, "source": BASE, "built": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
        "note": "ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ AIP — ไม่ใช่การนำทางเพื่อบินเข้าจริง"}
json.dump({"meta": meta, "ad": AP}, open(os.path.join(OUT, "apr.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
L = [f"# Approach data report — AIRAC {AIRAC}", "", meta["note"], "",
     f"สนามบิน {len(ICAOS)} · procedures {sum(r[2] for r in REP)} · ชาร์ต VFR {sum(r[3] for r in REP)} · ชาร์ตสนามบิน {sum(r[5] for r in REP if len(r) > 5)}", "",
     "| ICAO | RWY | Procedures | VFR charts | Aerodrome charts | หมายเหตุ |", "|---|---|---|---|---|---|"]
L += [f"| {r[0]} | {r[1]} | {r[2]} | {r[3]} | {r[5] if len(r) > 5 else 0} | {r[4]} |" for r in REP]
L += ["", "## log", "```"] + LOG + ["```"]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    import aip_apr_parse
    J, F, st = aip_apr_parse.parse(OUT)
    L += ["", f"## อ่านเส้นทางจากข้อความชาร์ต (จุดอ้างอิง {len(F)} ชื่อ)", "",
          f"ครบ {st['ok']} · บางส่วน {st['part']} · ไม่ได้ {st['none']} · holding {st['hold']}", "",
          "| ICAO | Procedure | ผล | จุดที่อ่านได้ | ไม่พบพิกัด |", "|---|---|---|---|---|"]
    for ic, a in J["ad"].items():
        for p in a["procedures"]:
            L.append(f"| {ic} | {p['name']} | {p.get('q')} | {' '.join(f['n'] for f in p['fixes'])} | {' '.join(p.get('miss', []))} |")
    ar = J["meta"].get("arcs") or {"ok": [], "bad": []}
    L += ["", f"## ขาโค้ง DME ARC / radial (tools/aip/apr_arcs.json) — ใช้ได้ {len(ar['ok'])} · ต้องตรวจ {len(ar['bad'])}", ""]
    L += [f"- ✅ {k}" for k in ar["ok"]]
    if ar["bad"]:
        L += ["", "### ต้องตรวจ (ไม่ใช้ข้อมูลขาโค้งของ procedure นี้ — วาดเส้นตรงแบบเดิม จนกว่าจะอ่านชาร์ตใหม่แล้วแก้ apr_arcs.json)", ""]
        L += [f"- ⚠ {k}: {why}" for k, why in ar["bad"]]
    fo = J["meta"].get("fixov") or {"ok": [], "bad": [], "nochk": []}
    L += ["", f"## แก้ข้อมูลตามชาร์ต (tools/aip/apr_fixes.json) — ใช้ได้ {len(fo['ok'])} · ต้องตรวจ {len(fo['bad'])}", ""]
    L += [f"- ✅ {k}" + (" (ชาร์ตไม่มีข้อความให้ตรวจอัตโนมัติ — ตรวจด้วยตาทุกรอบ AIRAC)" if k in fo.get("nochk", []) else "") for k in fo["ok"]]
    if fo["bad"]:
        L += ["", "### ต้องตรวจ (ไม่ใช้ข้อมูลที่แก้ของ procedure นี้ — ใช้ข้อมูลที่ตัวอ่านได้ จนกว่าจะตรวจชาร์ตใหม่แล้วแก้ apr_fixes.json)", ""]
        L += [f"- ⚠ {k}: {why}" for k, why in fo["bad"]]
    tw = [(ic, p) for ic, a in J["ad"].items() for p in a["procedures"] if p.get("tfw")]
    L += ["", f"## ขา TF ที่ทิศ/ระยะในตารางไม่ตรงพิกัด (ตัวอ่านอาจจับพิกัดผิดแถว — q=part) — {len(tw)} procedure", ""]
    L += [f"- ⚠ {ic} {p['name']}: " + " · ".join(p["tfw"][:6]) for ic, p in tw]
    nf = J["meta"].get("navfreq") or {}
    L += ["", f"## ความถี่เครื่องช่วยฯ จาก AD 2.19 / ENR 4.1 (aip_navaids.py) — {json.dumps(nf, ensure_ascii=False)}", ""]
    L += [f"- {ic} {m}" for ic, m in J["meta"].get("navrep") or []]
except Exception as e:
    import traceback; L += ["", "parse ล้มเหลว: " + repr(e), "```", traceback.format_exc(), "```"]
open(os.path.join(OUT, "apr_report.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
