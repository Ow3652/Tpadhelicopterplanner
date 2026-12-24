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
TITLE UNIT SECTOR NOTES OCR WPT NEXT PAGE TABLE LIST POINT COORDINATES PRONUNCIATION""".split())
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


def table_fixes(txt, F, src):
    """บรรทัดที่มีพิกัด → ชื่อจุดบนบรรทัดเดียวกัน (ซ้ายของพิกัด) หรือบรรทัดใกล้เคียงคอลัมน์เดียวกัน"""
    L = txt.split("\n")
    for i, ln in enumerate(L):
        for m in list(COORD.finditer(ln)) + list(COMP.finditer(ln)):
            la = dms(*m.group(1, 2, 3, 4)); lo = dms(*m.group(5, 6, 7, 8))
            if not (0 < la < 25 and 90 < lo < 110):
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
            addf(F, cand[0], la, lo, src)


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
    C = F.get(n) or []
    if ref:
        C = [c for c in C if dist(ref, c) <= lim]
    for c in C:
        if c[2] == icao:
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
            L = txt.split("\n")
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
            hm = re.search(r"(?i:proceed|direct|turn\s+\w+)\s+(?i:to)\s+([A-Z]{2,5}\d{0,3})(?![a-z])[^.]*?\b(?i:hold)", mt) or \
                re.search(r"([A-Z]{5}|[A-Z]{2}\d{3})\s+(?:at\s+[^.]*?)?and\s+hold", mt)
            fixes = []; unk = []
            for s in seq + miss:
                c = pick(F, s["n"], icao, ref)
                if not c and s["n"].startswith("DE"):
                    c = TH.get(s["n"][2:]); c = (c[0], c[1], "THR") if c else None
                if c:
                    fixes.append({"n": s["n"], "r": s["r"], "la": c[0], "lo": c[1]})
                else:
                    unk.append(s["n"])
            if hm and hm.group(1) in STOP:
                hm = None
            if hm:
                hn = hm.group(1); hc = pick(F, hn, icao, ref)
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
            p["legs"] = [{"f": f["n"], "r": f["r"]} for f in fixes]
            p["fixes"] = fixes
            p["hold"] = hold
            if thr:
                p["thr"] = {"rwy": rw, "la": thr[0], "lo": thr[1]}
            p["ma"] = mt[:400]
            p["miss"] = unk
            p.pop("pages", None)
            app = [f for f in fixes if f["r"] != "MA"]
            if len(app) >= 2 and not unk:
                st["ok"] += 1; p["q"] = "ok"
            elif app:
                st["part"] += 1; p["q"] = "part"
            else:
                st["none"] += 1; p["q"] = "none"
        for v in a["vfr"].get("charts", []):
            v.pop("pages", None)
    J["meta"]["parse"] = st
    J["meta"]["fixes"] = len(F)
    json.dump(J, open(os.path.join(out, "apr.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return J, F, st


if __name__ == "__main__":
    J, F, st = parse(sys.argv[1] if len(sys.argv) > 1 else "out")
    print(len(F), st)
