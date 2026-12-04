#!/usr/bin/env python3
"""อ่านเขต Prohibited / Restricted / Danger (VT P/R/D) จาก eAIP Thailand ENR 5.1 → out/areas.txt + out/areas_meta.json
รูปแบบ areas.txt: บรรทัดละพื้นที่
  ID|ล่าง|บน|P:lat,lon;lat,lon;...      (รูปหลายเหลี่ยม ปิดรูปเอง)
  ID|ล่าง|บน|C:lat,lon,รัศมีNM          (วงกลม)
  ID = เช่น VTD43, VTD30W-1 (พื้นที่ย่อย Area 1) · ล่าง/บน = ฟุต (0 = GND, 99999 = UNL, FL×100) หรือว่าง
ส่วนโค้ง (arc) แปลงเป็นจุดทุก 10° · แนวพรมแดน ("follow the boundary") ต่อจุดตรง (ประมาณ)
ใช้กับ Tpad Helicopter Planner วาด NOTAM ที่อ้างชื่อเขต — ข้อมูล AIP ใช้ประกอบการวางแผนเท่านั้น
รัน: python3 aip_areas.py [ไฟล์ ENR-5.1.html] (ค่าเริ่มต้น out/raw/ENR-5.1.html)
"""
import re, json, sys, os, html, math, datetime

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join("out", "raw", "ENR-5.1.html")
OUT = os.path.join(os.path.dirname(SRC) if len(sys.argv) > 2 else "out")
raw = open(SRC, encoding="utf-8").read()

# ตัด sdParams (ชื่อฟิลด์ฐานข้อมูล) แล้วถอดแท็ก → ข้อความล้วน แต่จำตำแหน่งรหัสเขต (CODE_ID ของ TAIRSPACE)
txt = re.sub(r'<span class="sdParams"[^>]*>(TAIRSPACE;CODE_ID;[^<]*)</span>', r' @@ID@@ ', raw)
txt = re.sub(r'<span class="sdParams"[^>]*>[^<]*</span>', ' ', txt)
txt = re.sub(r'<(br|/p|/tr|/td)[^>]*>', ' \n ', txt)
txt = re.sub(r'<[^>]+>', ' ', txt)
txt = html.unescape(txt).replace(' ', ' ')
txt = re.sub(r'[ \t]+', ' ', txt)

R = 3440.065
def dd(v):
    """ddmm[ss][.x]N / dddmm[ss][.x]E — ทศนิยมเป็นของหน่วยสุดท้าย (ลิปดาหรือฟิลิปดา)"""
    v = v.strip(); h = v[-1]; s = v[:-1]; n = 2 if h in "NS" else 3
    ip, _, fp = s.partition("."); fr = float("0." + fp) if fp else 0.0
    d = int(ip[:n]); m = int(ip[n:n + 2])
    if len(ip) > n + 2: sec = int(ip[n + 2:n + 4]) + fr; mn = m
    else: sec = 0; mn = m + fr
    x = d + mn / 60 + sec / 3600
    return -x if h in "SW" else x
COORD = r'(\d{4}(?:\d{2})?(?:\.\d+)?[NS])\s*(\d{5}(?:\d{2})?(?:\.\d+)?[EW])'
def dest(la, lo, brg, nm):
    p1 = math.radians(la); l1 = math.radians(lo); b = math.radians(brg); d = nm / R
    p2 = math.asin(math.sin(p1) * math.cos(d) + math.cos(p1) * math.sin(d) * math.cos(b))
    l2 = l1 + math.atan2(math.sin(b) * math.sin(d) * math.cos(p1), math.cos(d) - math.sin(p1) * math.sin(p2))
    return math.degrees(p2), math.degrees(l2)
def brg(a, b):
    p1, p2 = math.radians(a[0]), math.radians(b[0]); dl = math.radians(b[1] - a[1])
    return (math.degrees(math.atan2(math.sin(dl) * math.cos(p2), math.cos(p1) * math.sin(p2) - math.sin(p1) * math.cos(p2) * math.cos(dl))) + 360) % 360
def arc(c, r, a, b, cw):
    s = brg(c, a); e = brg(c, b); out = []
    span = (e - s) % 360 if cw else -((s - e) % 360)
    n = max(2, int(abs(span) / 10))
    for i in range(1, n):
        out.append(dest(c[0], c[1], s + span * i / n, r))
    return out
def alt(s):
    s = s.strip().upper().replace(" ", "")
    if not s: return ""
    if "UNL" in s: return 99999
    if s.startswith("GND") or s.startswith("SFC") or s == "0": return 0
    m = re.match(r'FL(\d{2,3})', s)
    if m: return int(m.group(1)) * 100
    m = re.match(r'(?:ALT)?(\d+)(?:FT)?', s)
    if m: return int(m.group(1))
    return ""
def limits(seg):
    m = re.search(r'((?:FL\s?\d{2,3})|UNL|(?:ALT\s?)?\d[\d ]*\s?(?:ft|FT))(?:\s*AMSL|\s*AGL)?\s*/\s*(GND|SFC|(?:FL\s?\d{2,3})|(?:ALT\s?)?\d[\d ]*\s?(?:ft|FT))', seg)
    return (alt(m.group(2)), alt(m.group(1))) if m else ("", "")

def geom(seg):
    """คืน ("P", [(la,lo)...]) หรือ ("C", (la,lo,r)) หรือ None"""
    U = lambda n, u: float(n) * (0.539957 if u.upper() == "KM" else 1)
    m = re.search(r'semi-?circle\s+(?:of\s+)?([\d.]+)\s*(NM|KM)\s*radius\s+(?:of|centred on|centered on)[^0-9]*?' + COORD + r'[^0-9]*?from\s*(\d+)\s*°?\s*to\s*(\d+)', seg, re.I)
    if m:
        r = U(m.group(1), m.group(2)); c = (dd(m.group(3)), dd(m.group(4))); a0, a1 = float(m.group(5)), float(m.group(6))
        span = (a1 - a0) % 360 or 360; n = max(2, int(span / 10))
        return "P", [c] + [dest(c[0], c[1], a0 + span * i / n, r) for i in range(n + 1)]
    m = re.search(r'[Cc]ircle\s+(?:of\s+)?(?:radius\s+)?([\d.]+)\s*(NM|KM)\s*(?:radius\s+)?cent(?:er|re)d?\s+(?:on|at)\b[^0-9]*?' + COORD, seg) or \
        re.search(r'(?:within|radius of)\s+([\d.]+)\s*(NM|KM)\s+(?:radius\s+)?(?:of|from|centred on|centered on)\b[^0-9]*?' + COORD, seg)
    if m and len(re.findall(COORD, seg[:m.start()])) < 3:
        return "C", (dd(m.group(3)), dd(m.group(4)), U(m.group(1), m.group(2)))
    # สแกนทีละพิกัด · คำว่า arc → รัศมีหลังคำนั้น, พิกัดถัดไป = ศูนย์กลาง, พิกัดถัดจากนั้น = จุดปลาย
    pts = []; pend = None
    ev = sorted([(t.start(), "A", t) for t in re.finditer(r'\barc\b', seg, re.I)] + [(t.start(), "P", t) for t in re.finditer(COORD, seg)], key=lambda x: x[0])
    for pos, kind, t in ev:
        if kind == "A":
            rm = re.search(r'([\d.]+)\s*(NM|KM)', seg[pos:pos + 120], re.I)
            win = seg[pos:pos + 260].lower()
            cw = None if not re.search(r'clockwise', win) else not re.search(r'(counter|anti)[\s-]?clockwise', win)
            if rm: pend = {"r": U(rm.group(1), rm.group(2)), "cw": cw, "c": None}
            continue
        p = (dd(t.group(1)), dd(t.group(2)))
        if pend and pend["c"] is None:
            pend["c"] = p; continue
        if pend and pts:
            cw = pend["cw"]
            if cw is None:  # ไม่ระบุทิศ → ใช้ส่วนโค้งที่สั้นกว่า
                cw = ((brg(pend["c"], p) - brg(pend["c"], pts[-1])) % 360) <= 180
            pts += arc(pend["c"], pend["r"], pts[-1], p, cw)
        pend = None
        pts.append(p)
    while len(pts) > 2 and abs(pts[0][0] - pts[-1][0]) < 1e-4 and abs(pts[0][1] - pts[-1][1]) < 1e-4:
        pts.pop()
    return ("P", pts) if len(pts) >= 3 else None

parts = txt.split('@@ID@@')
blocks = []  # (รหัสเขต, ข้อความ) — CODE_ID ที่ไม่ใช่ VT P/R/D (เช่น "Excluding Khorat Control Zone") ต่อท้ายเขตเดิม
for k in range(1, len(parts)):
    mid = re.search(r'(VT\s?[PRD]\s?\d+[A-Z]?)\s*$', parts[k - 1])
    if mid and re.search(r'WITHIN\s+VT\s?[PRD]\s?\d+[A-Z]?\s*$', parts[k - 1]): blocks.append([None, parts[k]])  # เช่น "AREA WITHIN VTD64" (ไม่ใช่รหัสเขต VT)
    elif mid: blocks.append([mid.group(1).replace(" ", ""), parts[k]])
    elif blocks: blocks[-1][1] += " " + parts[k]
areas = []; skipped = []
for base, body in blocks:
    if not base: continue
    nxt = re.search(r'VT\s?[PRD]\s?\d+[A-Z]?\s*$', body)  # ตัดรหัสเขตถัดไปที่ติดท้าย
    if nxt: body = body[:nxt.start()]
    sm = re.match(r'\s*([A-Z])\s+(?=[A-Z]{2,})', body)  # เช่น "VTD30" + " W NAKHON..." = VTD30W
    if sm: base += sm.group(1); body = body[sm.end():]
    # จบเขตที่หัวข้อถัดไป (เช่น "6. THE TEMPORARY RESERVED AREA") ไม่ให้เขตสุดท้ายกลืนข้อความส่วนอื่น
    hd = re.search(r'\s\d{1,2}\.\s+THE\s+[A-Z]', body)
    if hd: body = body[:hd.start()]
    blo, bhi = limits(body)
    subs = list(re.finditer(r'\bArea\s?(\d{1,2})\b(?=\s+(?:Area bounded|[Cc]ircle|A circle|Within|within|The area|Lateral))', body))
    if not subs:  # หลายรูปในเขตเดียวโดยไม่มีป้าย Area N (เช่น North/South Area) → แยกตาม "Area bounded"
        ab = list(re.finditer(r'Area bounded', body))
        if len(ab) > 1:
            segs = [(f"{base}-{j + 1}", body[x.start():(ab[j + 1].start() if j + 1 < len(ab) else len(body))]) for j, x in enumerate(ab)]
        else: segs = [(base, body)]
    else:
        segs = [(f"{base}-{s.group(1)}", body[s.end():(subs[j + 1].start() if j + 1 < len(subs) else len(body))]) for j, s in enumerate(subs)]
    for aid, seg in segs:
        lm = re.search(r'((?:FL\s?\d{2,3})|UNL|(?:ALT\s?)?\d[\d ]*\s?(?:ft|FT))(?:\s*AMSL|\s*AGL)?\s*/\s*(GND|SFC|FL|ALT|\d)', seg)
        g = geom(seg[:lm.start()] if lm else seg)  # รูปร่างอ่านเฉพาะก่อนบรรทัดความสูง
        lo, hi = limits(seg)
        if lo == "" and hi == "": lo, hi = blo, bhi
        if not g: skipped.append(aid); continue
        if g[0] == "C":
            gs = "C:%.5f,%.5f,%.2f" % g[1]
        else:
            gs = "P:" + ";".join("%.5f,%.5f" % p for p in g[1])
        areas.append(f"{aid}|{lo}|{hi}|{gs}")
seen = {}; uniq = []
for a in areas:
    i = a.split("|")[0]
    if i in seen: continue
    seen[i] = 1; uniq.append(a)
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, "areas.txt"), "w", encoding="utf-8").write("\n".join(uniq) + "\n")
meta = {"areas": len(uniq), "skipped": skipped, "built": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
        "source": "eAIP Thailand ENR 5.1"}
open(os.path.join(OUT, "areas_meta.json"), "w", encoding="utf-8").write(json.dumps(meta, ensure_ascii=False, indent=1))
print(json.dumps(meta, ensure_ascii=False))
if len(uniq) < 40:
    sys.exit("เขตน้อยผิดปกติ — ไม่เผยแพร่")
