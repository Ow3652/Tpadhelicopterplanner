#!/usr/bin/env python3
"""อ่านข้อความชาร์ต Approach (pdftotext -layout) → legs / fixes / hold ใน out/apr.json
เรียกจาก aip_approaches.py หรือรันเดี่ยว: python aip_apr_parse.py <โฟลเดอร์ out>
ทำแบบพยายามเท่าที่อ่านได้ — ที่อ่านไม่ได้บันทึกใน p["miss"] และรายงาน (ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ AIP)
"""
import re, os, sys, json, html, math, glob

ROLE = re.compile(r"\((IAF|IF/IAF|IAF/IF|IF|FAF|FAP|FAP/FAF|FAF/FAP|MAPt|MAPT|MAHF|SDF)\)")
NAME = re.compile(r"(?<![A-Za-z0-9])([A-Z]{5}|[A-Z]{2}\d{3}|[A-Z]{2}\d{2}[A-Z]|DE\d{2}[LRC]?|D\d{3}[A-Z]?|[A-Z]{3})(?![A-Za-z0-9])")
STOP = set("""FAF FAP IAF IF MA MAPT MAP MAHF SDF LOC ILS DME VOR NDB GNSS RNP RNAV LNAV VNAV ALT MAX MIN MNM IAS NM FT KT RWY THR
ELEV HGT OCA OCH TDZ ARP MSA VAR MAG GND FL TWR APP ATIS CAT RDH GP TA TL AND THE FOR NOT DIST BRG ICAO CHART
CHANGE HOLD HOLDING SCALE TURN LEFT RIGHT CLIMB TRACK UNTIL AFTER THEN PROCEED DIRECT MISSED APPROACH SPEED
ONLY ABOVE BELOW AT TO OR VIA FROM AIP NOTE WITH AREA ZONE LIGHT LIGHTS PAPI ALS HIALS SALS REIL DATE NIL CTR TMA
FIX ALTITUDE MINIMUM HEIGHTS RELATED INSTRUMENT AERODROME ANNUAL BARO VISUAL CIRCLING EAST WEST NORTH SOUTH ADDED
TITLE UNIT SECTOR NOTES SHALL AHEAD OCR WPT NEXT PAGE TABLE LIST POINT COORDINATES PRONUNCIATION""".split())
COMP = re.compile(r"(?<!\d)(\d{2})(\d{2})(\d{2}(?:\.\d+)?)\s?([NS])\s*[,/]?\s*(\d{3})(\d{2})(\d{2}(?:\.\d+)?)\s?([EW])")
COORD = re.compile(r"(\d{1,3})\s*[°º]?\s*(\d{2})\s*['’′]?\s*(\d{2}(?:[.,]\d+)?)\s*(?:\"|''|’’|”|″)?\s*([NS])\s*[,/]?\s+(\d{2,3})\s*[°º]?\s*(\d{2})\s*['’′]?\s*(\d{2}(?:[.,]\d+)?)\s*(?:\"|''|’’|”|″)?\s*([EW])")
SDT = re.compile(r'<span class="SD"[^>]*>([^<]*)</span>\s*<span class="sdParams"[^>]*>([^<]*)</span>')


def dms(d, m, s, h):
    x = int(d) + int(m) / 60 + float(s.replace(',', '.')) / 3600
    return round(-x if h in "SW" else x, 6)


def dd(s):
    s = s.strip(); h = s[-1]; v = s[:-1]; n = 2 if h in "NS" else 3
    x = int(v[:n]) + int(v[n:n + 2] or 0) / 60 + float(v[n + 2:] or 0) / 3600
    return round(-x if h in "SW" else x, 6)


def brg(a, b):
    f1, f2 = math.radians(a[0]), math.radians(b[0]); dl = math.radians(b[1] - a[1])
    y = math.sin(dl) * math.cos(f2); x = math.cos(f1) * math.sin(f2) - math.sin(f1) * math.cos(f2) * math.cos(dl)
    return round((math.degrees(math.atan2(y, x)) + 360) % 360, 1)


def dist(a, b):
    f1, f2 = math.radians(a[0]), math.radians(b[0])
    h = math.sin((f2 - f1) / 2) ** 2 + math.cos(f1) * math.cos(f2) * math.sin(math.radians(b[1] - a[1]) / 2) ** 2
    return 3440.065 * 2 * math.asin(math.sqrt(h))


def names_in(s):
    out = []
    for m in NAME.finditer(s):
        w = m.group(1)
        if w in STOP:
            continue
        out.append((m.start(), w))
    return out


def addf(F, n, la, lo, src):
    F.setdefault(n, [])
    if not any(abs(c[0] - la) < 1e-4 and abs(c[1] - lo) < 1e-4 for c in F[n]):
        F[n].append((la, lo, src))


def ocrfix(txt):
    """ส่วนที่มาจาก OCR: ตัวพิมพ์ใหญ่, เครื่องหมายลิปดาที่อ่านผิด"""
    i = txt.find("#OCR")
    if i < 0:
        return txt
    o = txt[i:].upper().replace("!", "'").replace("‘", "'").replace("`", "'").replace("’", "'")
    o = re.sub(r"(?<=\d)\s*[°º]\s*", "° ", o)
    return txt[:i] + o


def table_fixes(txt, F, src):
    """บรรทัดที่มีพิกัด → ชื่อจุดบนบรรทัดเดียวกัน (ซ้ายของพิกัด) หรือบรรทัดใกล้เคียงคอลัมน์เดียวกัน"""
    L = ocrfix(txt).split("\n")
    ocr = False
    for i, ln in enumerate(L):
        if ln.startswith("#OCR"):
            ocr = True
        for m in list(COORD.finditer(ln)) + list(COMP.finditer(ln)):
            la = dms(*m.group(1, 2, 3, 4)); lo = dms(*m.group(5, 6, 7, 8))
            if not ((0 < la < 25 and 90 < lo < 110) or (ocr and 0 < la < 90 and 0 < lo < 180)):
                continue
            left = ln[:m.start()]
            left = re.sub(r"R-\d+|\d+(?:\.\d+)?\s*D\s*[A-Z]{2,4}|[A-Z]{2,4}\s*$", " ", left) if re.search(r"\d+(?:\.\d+)?\s*D", left) else left
            cand = [w for _, w in names_in(left)]
            if not cand:  # ชื่ออยู่บรรทัดบน/ล่าง (ตาราง Fix / Point แบบชื่อสองบรรทัด)
                for k in (1, -1, 2, -2):
                    if 0 <= i + k < len(L):
                        seg = L[i + k][:m.start()]
                        if COORD.search(L[i + k]) or COMP.search(L[i + k]):
                            continue
                        c = [w for _, w in names_in(seg)]
                        if c:
                            cand = c; break
            if not cand:
                continue
            addf(F, cand[0], la, lo, src + ("~" if ocr else ""))


NAVT = re.compile(r"^(?:D?VOR/DME|D?VOR|VORTAC|TACAN|GP/DME|GP|LOC/DME|LOC|LLZ|NDB/DME|NDB|DME|L)$")
DMET = re.compile(r"(?:R\s*-\s*(\d{3})\s*/\s*)?(\d{1,2}(?:\.\d)?)\s*D\s+([A-Z]{2,4})\b")


def chart_info(txt):
    """v4.9.19 b4: ข้อมูลจากตาราง Fix / Point ของชาร์ต ILS/VOR — ข้อความ radial/DME ต่อจุด + เครื่องช่วยฯ (ชนิด, ident, พิกัด, ความถี่, CH)
    คืน ({ชื่อ: "R-121 / 20.0D CMA"}, [[ชนิด, ความถี่|"", CH|"", ident, lat, lon], ...])"""
    L = ocrfix(txt).split("\n")
    D = {}; NV = []
    for i, ln in enumerate(L):
        for m in list(COORD.finditer(ln))[:1]:
            la = dms(*m.group(1, 2, 3, 4)); lo = dms(*m.group(5, 6, 7, 8))
            if not (0 < la < 25 and 90 < lo < 110):
                continue
            left = ln[:m.start()]
            ws = [(x.start(), x.group(0)) for x in re.finditer(r"\S+", left)]
            # ชนิดเครื่องช่วยฯ บนบรรทัดเดียวกันหรือบรรทัดบน/ล่าง (คอลัมน์ชื่อ)
            typ = None
            for k in (0, 1, -1):
                if 0 <= i + k < len(L):
                    seg = L[i + k][:m.start()]
                    if k and (COORD.search(L[i + k]) or COMP.search(L[i + k])):
                        continue
                    t = [w for w in seg.split() if NAVT.match(w.strip("()"))]
                    if t:
                        typ = t[0].strip("()"); break
            dm = DMET.search(left)
            if typ and not dm:
                idt = [w for _, w in ws if re.fullmatch(r"[A-Z]{2,4}", w) and not NAVT.match(w) and w not in STOP]
                if not idt:
                    continue
                typ = {"LLZ": "LOC", "L": "NDB"}.get(typ, typ)
                if not any(n[0] == typ and n[3] == idt[-1] for n in NV):
                    NV.append([typ, "", "", idt[-1], la, lo])
                continue
            if dm:
                rd = (f"R-{dm.group(1)} / " if dm.group(1) else "") + f"{float(dm.group(2)):.1f}D {dm.group(3)}"
                rest = left[:dm.start()] + " " * (dm.end() - dm.start()) + left[dm.end():]
                cand = [w for _, w in names_in(rest)]
                if not cand:
                    for k in (1, -1, 2, -2):
                        if 0 <= i + k < len(L) and not (COORD.search(L[i + k]) or COMP.search(L[i + k])):
                            c = [w for _, w in names_in(L[i + k][:m.start()]) if not NAVT.match(w)]
                            if c:
                                cand = c; break
                if cand and cand[0] not in D:
                    D[cand[0]] = rd
    if not NV:
        return D, NV
    # ความถี่: ตัวเลขในย่านของชนิดนั้นที่อยู่ใกล้ ident บนหน้าชาร์ต (กล่องเครื่องช่วยฯ)
    tok = []
    for i, ln in enumerate(L):
        for x in re.finditer(r"(\d{3}\.\d{1,3})\s*MHz|(\d{3,4}(?:\.\d)?)\s*(?i:kHz)|CH\s*(\d{1,3}[XY])|\b([A-Z]{2,4})\b", ln):
            tok.append((i, x.start(), x.group(1), x.group(2), x.group(3), x.group(4)))
    def near(idt, ok, kind):
        best = None
        for a in tok:
            if a[5] != idt:
                continue
            for b in tok:
                v = b[{"m": 2, "k": 3, "c": 4}[kind]]
                if not v or not ok(v):
                    continue
                dl = abs(b[0] - a[0]); dc = abs(b[1] - a[1])
                if dl > 12 or dc > 45:
                    continue
                sc = dl + dc / 6
                if best is None or sc < best[0]:
                    best = (sc, v, b)
        return best
    def odd(v):
        f = float(v); return 108 <= f < 112 and int(round(f * 10)) % 2 == 1
    for n in NV:
        t, idt = n[0], n[3]
        if t in ("LOC", "LOC/DME"):
            b = near(idt, odd, "m")
        elif t.startswith("GP"):
            b = near(idt, lambda v: 328.5 <= float(v) <= 335.5, "m")
        elif "VOR" in t or t in ("TACAN", "VORTAC"):
            b = near(idt, lambda v: 108 <= float(v) < 118 and not odd(v), "m")
        elif t.startswith("NDB"):
            b = near(idt, lambda v: 190 <= float(v) <= 1750, "k")
        else:
            b = None
        if b:
            n[1] = b[1] + (" kHz" if t.startswith("NDB") else " MHz")
        if "DME" in t or t.startswith("GP"):
            c = near(idt, lambda v: True, "c")
            if c:
                n[2] = "CH " + c[1]
    return D, NV


def enr_fixes(path, F):
    if not os.path.exists(path):
        return
    t = open(path, encoding="utf-8").read(); cur = None; la = None
    for v, par in SDT.findall(t):
        v = html.unescape(v).strip()
        if ";CODE_ID;" in par:
            cur = v; la = None
        elif ";GEO_LAT;" in par and cur and re.fullmatch(r"[0-9.]+[NS]", v):
            la = dd(v)
        elif ";GEO_LONG;" in par and cur and la is not None and re.fullmatch(r"[0-9.]+[EW]", v):
            addf(F, cur, la, dd(v), "ENR")
            cur = None


def pick(F, n, icao, ref, lim=80):
    """เลือกพิกัดของชื่อจุด: ตารางของสนามบินเดียวกันก่อน แล้วจุดใดๆ ที่อยู่ห่างสนามบิน ≤ lim NM"""
    C = list(F.get(n) or [])
    if ref:
        R = []
        for c in C:
            if dist(ref, c) <= lim:
                R.append(c)
            elif c[2].endswith("~"):  # OCR อ่านเลของศาผิด: ลององศาที่ต่างจากสนามบิน ≤ 1 และหลักหน่วยตรงกัน
                la, lo = c[0], c[1]
                for dla in (0, -1, 1):
                    for dlo in (0, -1, 1):
                        a = int(ref[0]) + dla; b = int(ref[1]) + dlo
                        if a % 10 == int(la) % 10 and b % 10 == int(lo) % 10:
                            x = (a + la - int(la), b + lo - int(lo), c[2])
                            if dist(ref, x) <= lim:
                                R.append(x)
        C = R
    for c in C:
        if c[2].rstrip("~") == icao:
            return c
    return C[0] if C else None


def roles(L):
    """ป้าย (IAF)/(IF)/(FAF)/(MAPt) → ชื่อจุดที่อยู่ใต้/บนป้ายในคอลัมน์เดียวกัน"""
    R = []
    for i, ln in enumerate(L):
        for m in ROLE.finditer(ln):
            r = m.group(1).upper().replace("MAPT", "MAPt"); c0, c1 = m.start() - 4, m.end() + 4
            best = None
            for k in (1, 0, 2, -1, 3, -2):
                j = i + k
                if not 0 <= j < len(L):
                    continue
                for p, w in names_in(L[j]):
                    if k == 0 and p < m.end():
                        continue
                    if c0 <= p <= c1 or (k == 0 and p - m.end() < 4):
                        best = w; break
                if best:
                    break
            if best:
                R.append((r, best, i))
    return R


PT = "IF|TF|CF|DF|RF|HM|HA|HF|CA|FA|FC|FD|FM|VA|VD|VI|VM|VR|CD|CI|CR|AF|PI"
ROW = re.compile(rf"^\s*(\d{{3}})\s+({PT})\b(.*)$")


def dest(a, crs, d):
    """จุดปลายจากจุดเริ่ม a, ทิศจริง crs, ระยะ d NM"""
    R = 3440.065; f1 = math.radians(a[0]); l1 = math.radians(a[1]); t = math.radians(crs); q = d / R
    f2 = math.asin(math.sin(f1) * math.cos(q) + math.cos(f1) * math.sin(q) * math.cos(t))
    l2 = l1 + math.atan2(math.sin(t) * math.sin(q) * math.cos(f1), math.cos(q) - math.sin(f1) * math.sin(f2))
    return (round(math.degrees(f2), 6), round(math.degrees(l2), 6))


def tab_rows(L):
    """แถว Tabular description (seq, path terminator, บทบาท, ชื่อจุด, ทิศจริง, ระยะ, เลี้ยว, ความสูง, ความเร็ว) → กลุ่มตามลำดับที่เริ่ม 010"""
    segs = []; cur = None; last = 999
    for ln in L:
        m = ROW.match(ln)
        if not m:
            continue
        sq = int(m.group(1)); pt = m.group(2); rest = m.group(3)
        if cur is None or sq <= last:
            cur = []; segs.append(cur)
        last = sq
        role = None
        rm = re.search(r"\(\s*(IAF/IF|IF/IAF|IAF|IF|FAF/FAP|FAP/FAF|FAF|FAP|MAPt|MAPT|MAHF|SDF)[^)]*\)", rest)
        if rm:
            role = rm.group(1).replace("MAPT", "MAPt"); rest = rest[:rm.start()] + " " + rest[rm.end():]
        cm = re.search(r"(\d{3})\s*°?\s*\(\s*(\d{3}(?:\.\d+)?)\s*°?\s*\)", rest)
        head = rest[:cm.start()] if cm else rest[:40]
        head = COORD.sub(" ", head)
        nm = next((w for _, w in names_in(head) if w not in ("Y", "N")), None)
        r = {"sq": sq, "pt": pt, "n": nm, "r": role}
        tail = rest
        if cm:
            r["crs"] = float(cm.group(2)); r["mcrs"] = int(cm.group(1)); tail = rest[cm.end():]
            mv = re.match(r"\s*[+-]?\s?\d+(?:\.\d+)?\s*°?", tail)
            if mv:
                tail = tail[mv.end():]
        tm = re.search(r"(\d+(?:\.\d+)?)\s*(?i:min)", tail)
        if tm:
            r["min"] = float(tm.group(1)); tail = tail[tm.end():]
        else:
            dm = re.match(r"\s*(\d{1,2}(?:\.\d+)?)(?:\s*NM)?\b", tail)
            if dm:
                r["d"] = float(dm.group(1)); tail = tail[dm.end():]
        tu = re.search(r"(?<![A-Za-z])([LR])(?![A-Za-z])", tail)
        if tu:
            r["turn"] = tu.group(1); tail = tail[tu.end():]
        al = re.search(r"([+@-]?)\s?(\d{3,5})(?!\d)", tail)
        if al and int(al.group(2)) >= 300:
            r["alt"] = (al.group(1) or "@") + al.group(2); tail = tail[al.end():]
            sp = re.search(r"-\s?(\d{3})(?!\d)", tail)
            if sp:
                r["spd"] = int(sp.group(1))
        cur.append(r)
    return [g for g in segs if g]


def from_tab(segs):
    """กลุ่มขา → ลำดับจุด approach (IAF…MAPt) + missed + holding"""
    fin = next((g for g in segs if any(r["r"] == "MAPt" or r["pt"] in ("HM", "HA", "HF") and any(x["r"] == "FAF" or (x["r"] or "").startswith("FA") for x in g) for r in g)), None)
    if fin is None:
        fin = next((g for g in segs if any((r["r"] or "") in ("FAF", "FAP", "FAF/FAP", "FAP/FAF") for r in g)), None)
    if fin is None:
        return None
    seq = []; hold = []; seen = set(); ma = False
    tr = [g for g in segs if g is not fin]
    # OCR รวมกลุ่ม transition ที่อยู่ท้ายตารางเข้ากับ final: แถว IAF หลัง MAPt = เริ่ม transition ใหม่
    im = next((i for i, r in enumerate(fin) if r["r"] == "MAPt"), None)
    if im is not None:
        for i in range(im + 1, len(fin)):
            if (fin[i]["r"] or "") in ("IAF", "IAF/IF", "IF/IAF"):
                tr.append(fin[i:]); fin = fin[:i]
                break
    for g in tr:  # transitions (IAF → IF)
        for r in g:
            if r["n"] and r["n"] not in seen and r["pt"] not in ("HM", "HA", "HF"):
                seq.append(dict(r, r=r["r"] or "", ma=False, t=1)); seen.add(r["n"])
    for r in fin:
        if r["pt"] in ("HM", "HA", "HF"):
            if r["n"]:
                hold.append(r)
            continue
        if r["n"] and r["n"] not in seen:
            seq.append(dict(r, r=r["r"] or ("MA" if ma else ""), ma=ma)); seen.add(r["n"])
        elif r["n"] in seen and ma:
            seq.append(dict(r, r="MA", ma=True, rep=True))
        if r["r"] == "MAPt":
            ma = True
    for g in tr:
        for r in g:
            if r["pt"] in ("HM", "HA", "HF") and r["n"] and r["n"] not in [h["n"] for h in hold]:
                hold.append(r)
    trs = [[r["n"] for r in g if r["n"] and r["pt"] not in ("HM", "HA", "HF")] for g in tr]
    return seq, hold, [t for t in trs if len(t) >= 2]


def missed_text(L):
    for i, ln in enumerate(L):
        m = re.search(r"MISSED APPROACH\s*:?", ln)
        if not m:
            continue
        col = m.start(); parts = [ln[m.end():m.end() + 60]]
        gap = 0
        for j in range(i + 1, min(i + 16, len(L))):
            seg = L[j]
            ch = re.search(r"\S.*?(?=\s{3,}|$)", seg[max(0, col - 3):])
            if ch and ch.start() <= 6:
                parts.append(ch.group(0)); gap = 0
            else:
                gap += 1
                if gap >= 2:
                    break
        return " ".join(p.strip() for p in parts if p.strip())
    return ""


def parse(out):
    J = json.load(open(os.path.join(out, "apr.json"), encoding="utf-8"))
    F = {}
    enr_fixes(os.path.join(out, "raw", "ENR-4.4.html"), F)
    enr_fixes(os.path.join(out, "raw", "ENR-4.1.html"), F)
    for f in sorted(glob.glob(os.path.join(out, "raw", "txt", "*.txt")) + glob.glob(os.path.join(out, "raw", "wpl", "*.txt"))):
        table_fixes(open(f, encoding="utf-8", errors="replace").read(), F, os.path.basename(f)[:4])
    st = {"ok": 0, "part": 0, "none": 0, "hold": 0}
    for icao, a in J["ad"].items():
        TH = {r["id"]: (r["la"], r["lo"]) for r in a["rwy"] if "la" in r}
        ref = next(iter(TH.values()), None)
        for p in a["procedures"]:
            txt = ""
            for i in range(len(p["chart"])):
                fn = os.path.join(out, "raw", "txt", f"{icao}_{p['id']}_{i}.txt")
                if os.path.exists(fn):
                    txt += open(fn, encoding="utf-8", errors="replace").read() + "\n"
            L = ocrfix(txt).split("\n")
            R = roles(L)
            seq = []
            for want in (("IAF",), ("IF/IAF", "IAF/IF", "IF"), ("FAF", "FAP", "FAP/FAF", "FAF/FAP"), ("SDF",), ("MAPt",)):
                for r, n, _ in R:
                    if r in want and n not in [s["n"] for s in seq]:
                        seq.append({"n": n, "r": r})
            # IAF หลายจุด: เก็บไว้ทั้งหมดแต่วาดเส้นจากแต่ละ IAF ไป IF
            mt = missed_text(L)
            miss = []
            if mt:
                for _, w in names_in(mt):
                    if (pick(F, w, icao, ref) or re.fullmatch(r"DE\d{2}[LRC]?", w)) and w not in [s["n"] for s in seq + miss]:
                        miss.append({"n": w, "r": "MA"})
            hold = []
            hm = None
            hp = re.search(r"\b(?i:and\s+hold|hold\b)", mt)
            if hp:  # จุดคอย = ชื่อจุดสุดท้ายที่ตามหลัง "to" ก่อนคำว่า hold
                for m in re.finditer(r"\b(?i:to)\s+([A-Z]{2,5}\d{0,3})(?![a-z])", mt[:hp.start()]):
                    hm = m
            TB = from_tab(tab_rows(L))
            if TB and len([x for x in TB[0] if x["n"]]) >= 2:
                seq = [x for x in TB[0] if not x.get("ma")]; miss = [x for x in TB[0] if x.get("ma")]
                for x in miss:
                    x["r"] = x["r"] if x["r"] and x["r"] != "MA" else "MA"
                src = "tab"
            else:
                src = "chart"
            fixes = []; unk = []
            for s in seq + miss:
                c = pick(F, s["n"], icao, ref)
                if not c and s["n"].startswith("DE"):
                    c = TH.get(s["n"][2:]); c = (c[0], c[1], "THR") if c else None
                f = {"n": s["n"], "r": s["r"] or ("MA" if s.get("ma") else "")}
                for k in ("pt", "alt", "crs", "mcrs", "d", "spd", "turn"):
                    if s.get(k) is not None:
                        f[k] = s[k]
                if c:
                    f["la"], f["lo"] = c[0], c[1]
                fixes.append(f)
            # จุดที่ไม่มีพิกัด: คำนวณจากทิศจริง + ระยะของขา (ไปข้างหน้าจากจุดก่อน / ถอยจากจุดถัดไป)
            for _ in range(3):
                for k, f in enumerate(fixes):
                    if "la" in f:
                        continue
                    pv = fixes[k - 1] if k else None; nx = fixes[k + 1] if k + 1 < len(fixes) else None
                    if pv and "la" in pv and f.get("crs") is not None and f.get("d") and f.get("pt") in ("TF", "CF"):
                        f["la"], f["lo"] = dest((pv["la"], pv["lo"]), f["crs"], f["d"]); f["dr"] = 1
                    elif nx and "la" in nx and nx.get("crs") is not None and nx.get("d") and nx.get("pt") in ("TF", "CF"):
                        f["la"], f["lo"] = dest((nx["la"], nx["lo"]), (nx["crs"] + 180) % 360, nx["d"]); f["dr"] = 1
                known = {f["n"]: (f["la"], f["lo"]) for f in fixes if "la" in f}
                for f in fixes:  # ชื่อเดียวกันในเส้นเดียวกัน (เช่น missed กลับมาจุดเดิม) ใช้พิกัดเดียวกัน
                    if "la" not in f and f["n"] in known:
                        f["la"], f["lo"] = known[f["n"]]
            # คำ 3 ตัวอักษรที่ไม่ใช่เครื่องช่วยฯ ที่รู้จัก = คำจากข้อความ/OCR ไม่ใช่จุด → ตัดทิ้ง
            fixes = [f for f in fixes if "la" in f or not re.fullmatch(r"[A-Z]{1,3}", f["n"])]
            unk = [f["n"] for f in fixes if "la" not in f]
            fixes = [f for f in fixes if "la" in f]
            if hm and hm.group(1) in STOP:
                hm = None
            if src == "tab" and TB[1]:
                hm = None
                for h in TB[1]:
                    hc = next(((f["la"], f["lo"]) for f in fixes if f["n"] == h["n"]), None) or pick(F, h["n"], icao, ref)
                    if not hc and len(h["n"]) >= 3:  # OCR ตัดท้ายชื่อ (PUKO → PUKOM)
                        cand = [f for f in fixes if f["n"].startswith(h["n"])]
                        if len(cand) == 1:
                            h = dict(h, n=cand[0]["n"]); hc = (cand[0]["la"], cand[0]["lo"])
                    if not hc:
                        unk.append(h["n"] + "(hold)"); continue
                    hold.append({"n": h["n"], "la": hc[0], "lo": hc[1], "inb": h.get("crs"), "turn": h.get("turn", "R"),
                                 "min": h.get("min"), "nm": h.get("d") if not h.get("min") else None,
                                 "alt": h.get("alt"), "spd": h.get("spd")})
                    st["hold"] += 1
            if hm:
                hn = hm.group(1); hc = pick(F, hn, icao, ref)
                if not hc:
                    cand = [f for f in fixes if f["n"].startswith(hn) or f["n"] == hn]
                    if len(cand) == 1:
                        hn = cand[0]["n"]; hc = (cand[0]["la"], cand[0]["lo"])
                tm = re.search(r"HOLDING[\s\S]{0,400}?(\d(?:\.\d)?)\s*MIN", txt)
                if hc:
                    # ขาเข้า: ถ้าจุดคอยอยู่ในลำดับเข้า → ทิศไปจุดถัดไป, ไม่เช่นนั้น → ทิศจากจุดก่อนหน้าในเส้น Missed
                    names = [f["n"] for f in fixes]
                    crs = None
                    if hn in names:
                        k = names.index(hn)
                        nx = next((f for f in fixes[k + 1:] if f["r"] != "MA"), None)
                        if nx:
                            crs = brg((hc[0], hc[1]), (nx["la"], nx["lo"]))
                        elif k > 0:
                            pv = fixes[k - 1]; crs = brg((pv["la"], pv["lo"]), (hc[0], hc[1]))
                    elif fixes:
                        pv = fixes[-1]; crs = brg((pv["la"], pv["lo"]), (hc[0], hc[1]))
                    left = bool(re.search(r"\bleft\s+hand|\bleft\s+turn\s+holding|LH\s+HOLD", mt + txt, re.I))
                    hold.append({"n": hn, "la": hc[0], "lo": hc[1], "inb": crs, "turn": "L" if left else "R",
                                 "min": float(tm.group(1)) if tm else 1.0, "est": True})
                    st["hold"] += 1
                else:
                    unk.append(hn + "(hold)")
            rw = p["rwy"].split("/")[0]
            thr = TH.get(rw)
            for f in fixes:
                f["la"] = round(f["la"], 6); f["lo"] = round(f["lo"], 6)
            if src == "tab":
                tr = TB[2]
                tl = set(n for t in tr for n in t[:-1]) - set(x["n"] for x in seq if not x.get("t"))
            else:
                ifn = next((f["n"] for f in fixes if f["r"] in ("IF", "IF/IAF", "IAF/IF")), None)
                tr = [[f["n"], ifn] for f in fixes if f["r"] == "IAF" and ifn]
                tl = set(f["n"] for f in fixes if f["r"] == "IAF" and ifn)
            p["tr"] = tr
            p["legs"] = [{k: f[k] for k in ("n", "r", "pt", "alt", "mcrs", "d", "spd") if k in f} for f in fixes
                         if not (f["n"] in tl and f["r"] != "MA")]
            # v4.9.19 b2: ขาหลัง MAPt ทั้งหมด = missed (เส้นประ) แม้ตัวอ่านไม่ได้ใส่บทบาท MA
            mp_ = False
            for lg_ in p["legs"]:
                if mp_ and lg_.get("r") not in ("MA",):
                    lg_["r"] = "MA"
                if lg_.get("r") == "MAPt" or (thr and lg_["n"].startswith("RW") and lg_["n"][2:] == rw):
                    mp_ = True
            # v4.9.19 b2: ตรวจขา TF/CF — ทิศ/ระยะในตาราง Tabular ต้องตรงกับพิกัด (ตาราง 2 คอลัมน์ทำให้จับพิกัดผิดแถว)
            tfw = []
            for k_, f_ in enumerate(fixes):
                if f_.get("pt") != "TF" or f_.get("crs") is None or not f_.get("d") or f_.get("dr") or not k_:
                    continue
                def okl(g_):
                    b_ = brg((g_["la"], g_["lo"]), (f_["la"], f_["lo"])); d_ = dist((g_["la"], g_["lo"]), (f_["la"], f_["lo"]))
                    return abs((b_ - f_["crs"] + 540) % 360 - 180) <= 1.5 and min(abs(d_ - f_["d"]), abs(d_ - f_["d"] / 10)) <= 0.35
                # ต้นขาจริงอาจไม่ใช่จุดก่อนหน้าในรายการ (หลาย transition) → ผ่านถ้ามีจุดใดเป็นต้นขาที่ตรงตาราง
                if not any(okl(g_) for g_ in fixes if g_ is not f_):
                    pv_ = fixes[k_ - 1]
                    b_ = brg((pv_["la"], pv_["lo"]), (f_["la"], f_["lo"])); d_ = dist((pv_["la"], pv_["lo"]), (f_["la"], f_["lo"]))
                    tfw.append(f"{pv_['n']}→{f_['n']} ตาราง {f_['crs']}° {f_['d']} NM / พิกัด {b_:.1f}° {d_:.1f} NM")
            p.pop("tfw", None)
            if tfw:
                p["tfw"] = tfw
            p["src"] = src
            p["fixes"] = fixes
            p["hold"] = hold
            if thr:
                p["thr"] = {"rwy": rw, "la": thr[0], "lo": thr[1]}
            p["ma"] = mt[:400]
            try:  # v4.9.19 b4: ป้ายแบบชาร์ต (radial/DME ต่อจุด) + กล่องเครื่องช่วยฯ
                dm_, nv_ = chart_info(txt)
                p["dme"] = dm_
                p["nav"] = nv_
            except Exception:
                p["dme"] = {}; p["nav"] = []
            p["miss"] = unk
            p.pop("pages", None)
            app = [f for f in fixes if f["r"] != "MA"]
            if len(app) >= 2 and not unk and not p.get("tfw"):
                st["ok"] += 1; p["q"] = "ok"
            elif app:
                st["part"] += 1; p["q"] = "part"
            else:
                st["none"] += 1; p["q"] = "none"
        for v in a["vfr"].get("charts", []):
            v.pop("pages", None)
    J["meta"]["parse"] = st
    try:
        apply_arcs(J, F, out)
    except Exception as e:
        J["meta"]["arcs"] = {"ok": [], "bad": [["apr_arcs.json", repr(e)]]}
    try:
        apply_fixes(J, F, out)
    except Exception as e:
        J["meta"]["fixov"] = {"ok": [], "bad": [["apr_fixes.json", repr(e)]], "nochk": []}
    J["meta"]["fixes"] = len(F)
    # v4.9.19 b7: ความถี่ / CH / ที่ตั้งสายอากาศ ของเครื่องช่วยฯ จาก AD 2.19 + ENR 4.1 (aip_navaids.py)
    try:
        import aip_navaids
        J["meta"]["navrep"] = aip_navaids.fill(J, os.path.join(out, "raw"))
    except Exception as e:
        J["meta"]["navfreq"] = {"err": repr(e)}; J["meta"]["navrep"] = []
    json.dump(J, open(os.path.join(out, "apr.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return J, F, st



ARCS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "apr_arcs.json")


def apply_arcs(J, F, out, path=ARCS):
    """ขาโค้ง DME ARC / ขาออกตาม radial จาก apr_arcs.json (อ่านจากภาพชาร์ตด้วยตา) — ตรวจกับ AIP รอบนี้ก่อนใช้
    ไม่ผ่าน = ไม่ใช้ทั้ง procedure (คงเส้นตรงเดิม) แล้วรายงานใน meta.arcs.bad"""
    res = {"ok": [], "bad": []}
    if not os.path.exists(path):
        return res
    A = json.load(open(path, encoding="utf-8"))
    nz = lambda x: re.sub(r"\s+", "", str(x)).upper()
    for key, o in A.items():
        if key.startswith("_"):
            continue
        icao, name = key.split("|", 1)
        a = J["ad"].get(icao)
        p = next((q for q in (a or {}).get("procedures", []) if q["name"] == name), None)
        if not p:
            res["bad"].append([key, "ไม่พบ procedure ใน AIP รอบนี้"]); continue
        txt = ""
        for i in range(len(p.get("chart", []))):
            fn = os.path.join(out, "raw", "txt", f"{icao}_{p['id']}_{i}.txt")
            if os.path.exists(fn):
                txt += open(fn, encoding="utf-8", errors="replace").read() + "\n"
        T = nz(txt)
        miss = [c for c in o.get("chk", []) if nz(c) not in T]
        if miss:
            res["bad"].append([key, "ข้อความในชาร์ตเปลี่ยน: ไม่พบ " + ", ".join(miss)]); continue
        var = float(o.get("var", 0)); cn = o["c"]
        TH = {r["id"]: (r["la"], r["lo"]) for r in a["rwy"] if "la" in r}
        ref = next(iter(TH.values()), None)
        FX = {f["n"]: f for f in p["fixes"]}
        def llp(s_):
            m = re.fullmatch(r"(\d{2})(\d{2})(\d{2}(?:\.\d+)?)([NS])(\d{3})(\d{2})(\d{2}(?:\.\d+)?)([EW])", s_)
            return (dms(m.group(1), m.group(2), m.group(3), m.group(4)), dms(m.group(5), m.group(6), m.group(7), m.group(8)))
        # cll = พิกัด VOR จากตาราง ENR 4.1 (ใช้เมื่อตัวอ่าน ENR 4.1 หาไม่เจอ)
        cc = llp(o["cll"]) if o.get("cll") else (FX[cn]["la"], FX[cn]["lo"]) if cn in FX else pick(F, cn, icao, ref)
        if not cc:
            res["bad"].append([key, f"ไม่พบพิกัด VOR/DME {cn}"]); continue
        cc = (cc[0], cc[1])
        tru = lambda m: round((float(m) + var) % 360, 1)

        def rdp(rd):
            r_, d_ = rd.split("/")
            return dest(cc, tru(r_), float(d_))
        err = []; fixes = [dict(f) for f in p["fixes"]]; FX = {f["n"]: f for f in fixes}
        for n, role, alt, rd, ll in o.get("fix", []):
            f = FX.get(n)
            q = rdp(rd) if rd else None
            if role == "-":  # จุดที่อ่านผิด (ชื่อ/พิกัดของจุดอื่น) → เอาออก
                fixes = [x for x in fixes if x["n"] != n]; FX.pop(n, None); continue
            if f is not None and ll:  # พิกัดเดิมผิด (ตัวอ่านเลื่อนแถว) → ใช้พิกัดตามตารางชาร์ต / R-DME
                c = q if ll == "rd" else llp(ll)
                f["la"], f["lo"] = round(c[0], 6), round(c[1], 6)
            if f is None:
                c = (q if ll == "rd" else llp(ll)) if ll else (pick(F, n, icao, ref) or q)
                if not c:
                    err.append(f"{n}: ไม่พบพิกัด"); continue
                f = {"n": n, "r": "", "la": round(c[0], 6), "lo": round(c[1], 6)}
                if not ll and q is not None and c is not q and dist(c, q) <= 1.5:
                    f["rd"] = 1
                fixes.append(f); FX[n] = f
            if q is not None and dist((f["la"], f["lo"]), q) > 1.5:
                err.append(f"{n}: พิกัดไม่ตรง R/D {rd} {cn} ({dist((f['la'], f['lo']), q):.1f} NM)")
            if role is not None:
                f["r"] = role
            if alt is not None:
                f["alt"] = str(alt)

        def leg(x):
            if isinstance(x, str):
                if x not in FX:
                    err.append(f"{x}: ไม่มีในรายการจุด")
                return x
            if "arc" in x:
                r_, d_, f_, t_ = x["arc"]
                return {"arc": {"c": cn, "la": cc[0], "lo": cc[1], "r": r_, "dir": d_, "f": tru(f_) if f_ is not None else None,
                                "t": tru(t_) if t_ is not None else None, "lab": f"ARC {r_:g}D {cn}"}}
            b_, d_, cat = x["rad"]
            return {"rad": {"c": cn, "la": cc[0], "lo": cc[1], "brg": b_, "t": tru(b_), "d": d_, "cat": cat,
                            "lab": f"R-{int(b_):03d} {cn}" + (f" CAT {cat}" if cat else "")}}
        NT = [[leg(x) for x in t] for t in o.get("tr", [])]
        LG = None
        if "legs" in o:
            LG = [leg(x) if isinstance(x, dict) else (leg(x[0]) and {"n": x[0], "r": x[1]}) for x in o["legs"]]
        if LG is not None:
            LG = [x for x in LG if "n" not in x or x["n"] in FX]
        HD = []
        for n, inb, turn, mn, alt, spd in o.get("hold", []):
            f = FX.get(n)
            if not f:
                err.append(f"{n}(hold): ไม่มีในรายการจุด"); continue
            HD.append({"n": n, "la": f["la"], "lo": f["lo"], "inb": tru(inb), "turn": turn, "min": mn, "nm": None, "alt": str(alt), "spd": spd})
        if err:
            res["bad"].append([key, "; ".join(err)]); continue
        first = {t[0] for t in NT}
        p["fixes"] = fixes
        p["tr"] = [t for t in p.get("tr", []) if t[0] not in first and all(x in FX for x in t if isinstance(x, str))] + NT
        if LG is not None:
            p["legs"] = LG
        else:
            p["legs"] = [x for x in p.get("legs", []) if "n" not in x or x["n"] in FX]
        hn = {h["n"] for h in HD}
        p["hold"] = [h for h in p.get("hold", []) if h["n"] not in hn] + HD
        if o.get("q"):
            p["q"] = o["q"]; p["miss"] = []
        p["arcs"] = 1
        res["ok"].append(key)
    J["meta"]["arcs"] = res
    return res

FIXES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "apr_fixes.json")


def apply_fixes(J, F, out, path=FIXES):
    """v4.9.19 b2: แก้ข้อมูล procedure ทั้งชุดตามที่ผู้ใช้ตรวจกับชาร์ต (handoff/Approach-fixes.md) — tools/aip/apr_fixes.json
    ตรวจก่อนใช้ทุกรอบ AIRAC: ข้อความ chk ต้องพบในข้อความชาร์ต (chk ว่าง = ชาร์ตอ่านข้อความไม่ได้ → รายงาน 'ตรวจด้วยตา')
    ไม่ผ่าน = คงข้อมูลที่ตัวอ่านได้ + รายงานใน meta.fixov.bad"""
    res = {"ok": [], "bad": [], "nochk": []}
    if not os.path.exists(path):
        J["meta"]["fixov"] = res
        return res
    A = json.load(open(path, encoding="utf-8"))
    nz = lambda x: re.sub(r"\s+", "", str(x)).upper()

    def get(key, depth=0):
        o = A[key]
        if "base" not in o or depth > 4:
            return dict(o)
        b = get(o["base"], depth + 1)
        m = dict(b); m.update({k: v for k, v in o.items() if k != "base"})
        m["role"] = dict(b.get("role", {}), **o.get("role", {}))
        if "chk" not in o:
            m["chk"] = b.get("chk", [])
        return m
    for key in A:
        if key.startswith("_"):
            continue
        try:
            o = get(key)
        except KeyError as e:
            res["bad"].append([key, f"ไม่พบ base {e}"]); continue
        icao, name = key.split("|", 1)
        a = J["ad"].get(icao)
        p = next((q for q in (a or {}).get("procedures", []) if q["name"] == name), None)
        if not p:
            res["bad"].append([key, "ไม่พบ procedure ใน AIP รอบนี้"]); continue
        txt = ""
        for i in range(len(p.get("chart", []))):
            fn = os.path.join(out, "raw", "txt", f"{icao}_{p['id']}_{i}.txt")
            if os.path.exists(fn):
                txt += open(fn, encoding="utf-8", errors="replace").read() + "\n"
        T = nz(txt)
        miss = [c for c in o.get("chk", []) if nz(c) not in T]
        if miss:
            res["bad"].append([key, "ข้อความในชาร์ตเปลี่ยน: ไม่พบ " + ", ".join(miss)]); continue
        if not o.get("chk"):
            res["nochk"].append(key)
        TH = {r["id"]: (r["la"], r["lo"]) for r in a["rwy"] if "la" in r}
        ref = next(iter(TH.values()), None)
        old = {f["n"]: f for f in p.get("fixes", [])}
        keep = set(o.get("keep", []))  # "fix" / "tr" / "hold" = ใช้ของที่ตัวอ่านได้ แล้วแก้/เพิ่มตาม override
        err = []; fixes = []; FX = {}
        if "fix" in keep:
            for f in p.get("fixes", []):
                if f["n"] not in FX:
                    g = {k: f[k] for k in ("n", "r", "la", "lo", "alt") if k in f}; fixes.append(g); FX[f["n"]] = g
        for row in o.get("fix", []):
            n, role, la, lo, alt = row[:5]; fl = row[5] if len(row) > 5 else ""
            if la is None:
                c = (old[n]["la"], old[n]["lo"]) if n in old else pick(F, n, icao, ref)
                if not c:
                    err.append(f"{n}: ไม่พบพิกัด"); continue
                la, lo = c[0], c[1]
            f = {"n": n, "r": role or "", "la": round(la, 6), "lo": round(lo, 6)}
            if alt not in (None, ""):
                f["alt"] = str(alt)
            if "o" in fl:
                f["fo"] = 1
            if n in FX:
                FX[n].clear(); FX[n].update(f)
            else:
                fixes.append(f); FX[n] = f
        for n, rl in o.get("role", {}).items():
            if n in FX:
                FX[n]["r"] = rl
        for n in o.get("fo", []):
            if n in FX:
                FX[n]["fo"] = 1

        def cen(c):
            if isinstance(c, list):
                return c[0], c[1], c[2] if len(c) > 2 else ""
            f = FX.get(c)
            if not f:
                err.append(f"{c}: ไม่มีศูนย์กลาง"); return 0, 0, c
            return f["la"], f["lo"], c

        def seq(L, legs=False):
            out_ = []
            for k, x in enumerate(L):
                if isinstance(x, str):
                    n = x.rstrip("!")
                    if n not in FX:
                        err.append(f"{n}: ไม่มีในรายการจุด"); continue
                    out_.append({"n": n, "r": FX[n]["r"], **({"sh": 1} if x.endswith("!") else {})} if legs else x)
                    continue
                (t, v), = x.items()
                if t == "arc":
                    la, lo, cn = cen(v[0])
                    out_.append({"arc": {"c": cn, "la": la, "lo": lo, "r": v[1], "dir": v[2], "f": v[3], "t": v[4],
                                         "lab": v[5] if len(v) > 5 else f"ARC {v[1]:g}D {cn}"}})
                elif t == "rf":
                    la, lo, cn = cen(v[0])
                    pv = next((y for y in reversed(L[:k]) if isinstance(y, str)), None); nx = next((y for y in L[k + 1:] if isinstance(y, str)), None)
                    if not pv or not nx or pv.rstrip("!") not in FX or nx.rstrip("!") not in FX:
                        err.append(f"RF {cn}: ต้องอยู่ระหว่างจุดสองจุด"); continue
                    P, N = FX[pv.rstrip("!")], FX[nx.rstrip("!")]
                    r_ = round((dist((la, lo), (P["la"], P["lo"])) + dist((la, lo), (N["la"], N["lo"]))) / 2, 2)
                    out_.append({"arc": {"c": cn, "la": la, "lo": lo, "r": r_, "dir": v[1], "f": brg((la, lo), (P["la"], P["lo"])),
                                         "t": brg((la, lo), (N["la"], N["lo"])), "lab": v[2] if len(v) > 2 else ""}})
                elif t == "rp":
                    la, lo, cn = cen(v[0]); q = dest((la, lo), v[1], v[2])
                    out_.append({"pt": [round(q[0], 6), round(q[1], 6), v[3] if len(v) > 3 else ""]})
                elif t == "rad":
                    la, lo, cn = cen(v[0])
                    out_.append({"rad": {"c": cn, "la": la, "lo": lo, "t": v[1], "d": v[2], "lab": v[3] if len(v) > 3 else f"R-{v[1]:.0f} {cn}"}})
                elif t in ("o", "tn", "fl", "bz", "pt"):
                    out_.append({t: v})
                else:
                    err.append(f"ไม่รู้จักขา {t}")
            return out_
        tr = p.get("tr", []) if "tr" in keep and "tr" not in o else [seq(t) for t in o.get("tr", [])]
        legs = seq(o.get("legs", []), True)
        mp_ = False
        for lg_ in legs:
            if "n" not in lg_:
                continue
            if mp_:
                lg_["r"] = "MA"
            if lg_["r"] == "MAPt":
                mp_ = True
        HD = [h for h in p.get("hold", []) if "hold" in keep and h["n"] not in [x[0] for x in o.get("hold", [])]]
        for h in o.get("hold", []):
            n, inb, turn, mn, alt, spd = h[:6]
            f = FX.get(n)
            if not f:
                err.append(f"{n}(hold): ไม่มีในรายการจุด"); continue
            hd = {"n": n, "la": f["la"], "lo": f["lo"], "inb": inb, "turn": turn, "min": mn, "nm": h[6] if len(h) > 6 else None,
                  "alt": str(alt) if alt is not None else "", "spd": spd}
            if len(h) > 7 and h[7]:
                hd["lab"] = h[7]
            HD.append(hd)
        refs = []
        for r_ in o.get("refs", []):
            la, lo, cn = cen(r_[0]); refs.append([round(la, 6), round(lo, 6), r_[1], r_[2]])
        if err:
            res["bad"].append([key, "; ".join(err)]); continue
        # b5: ความถี่/CH เครื่องช่วยฯ ที่อ่านจากภาพชาร์ตเอง (ข้อความ OCR ผิด) — nav [[ชนิด, ความถี่, CH, ident]] แทนค่าของชนิด+ident เดียวกัน
        for row in o.get("nav", []):
            ty, fq, ch, idt = row[:4]
            hitn = [n for n in p.get("nav", []) if n[3] == idt and (n[0] == ty or n[0].split("/")[0] == ty.split("/")[0])]
            if not hitn:
                err.append(f"nav {ty} {idt}: ไม่มีในตาราง Fix / Point"); continue
            for n in hitn:
                n[0], n[1], n[2] = ty, fq, ch
            p.setdefault("navfix", []).append(idt)
        p["fixes"] = fixes; p["tr"] = tr; p["legs"] = legs; p["hold"] = HD
        p["q"] = o.get("q", "ok"); p["miss"] = []; p.pop("tfw", None)
        for k in ("note", "sharp", "var"):  # b10: var = ความแปรผันแม่เหล็ก (จริง − แม่เหล็ก, W = ลบ) ตามชาร์ต → ตัวเลขทิศในแอป
            if o.get(k):
                p[k] = o[k]
        if o.get("ma"):
            p["ma"] = o["ma"]
        if o.get("nothr"):  # b10: เส้น final จบที่ MAPt (ไม่ลากต่อไปทางวิ่ง เช่น VTCH RNP a)
            p["thr"] = None
        if o.get("dme"):  # b10: ข้อความ radial/DME ของป้ายจุด ตามตาราง Fix / Point (ชื่อที่ OCR อ่านผิด)
            p["dme"] = dict(p.get("dme") or {}, **o["dme"])
        if refs:
            p["refs"] = refs
        p["fix"] = 1
        res["ok"].append(key)
    J["meta"]["fixov"] = res
    return res


if __name__ == "__main__":
    J, F, st = parse(sys.argv[1] if len(sys.argv) > 1 else "out")
    print(len(F), st, json.dumps(J["meta"].get("arcs"), ensure_ascii=False))
