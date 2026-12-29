#!/usr/bin/env python3
"""ความถี่/ช่อง CH ของเครื่องช่วยเดินอากาศ จาก eAIP AD 2.19 (+ ENR 4.1) → เติมใน p["nav"] ของ apr.json
(handoff/Navaid-freq.md, v4.9.19 b7)

- อ่านตาราง AD 2.19 RADIO NAVIGATION AND LANDING AIDS ของแต่ละสนามบิน (raw/ad2/VTxx.html)
  แถวละสถานี: ชนิด · ident · ความถี่ / CH · พิกัด — แถว GP / DME ที่ไม่มี ident ใช้ ident ของแถว LOC ก่อนหน้า
- VOR / DME / NDB ที่ไม่อยู่ใน AD 2.19 ของสนามบินนั้น ใช้ ENR 4.1 (raw/ENR-4.1.html)
- จับคู่กับ p["nav"] ด้วย ident + ชนิด (LOC / GP / DME / VOR / NDB) → ใส่ความถี่ + CH จาก AIP (ไม่เดาค่า)
  ไม่พบ = คงค่าเดิม + รายงาน · ค่าเดิม (อ่านจากชาร์ต) ต่างจาก AIP = ใช้ AIP + รายงาน
- ที่ตั้งสายอากาศ (lat/lon) ใช้ค่าตาม AIP เมื่อพบ
- procedure ILS / LOC ที่ไม่มี LOC ใน p["nav"] (อ่านตาราง Fix/Point ไม่ได้) = เพิ่ม LOC (+ GP/DME) ของทางวิ่งนั้นจาก AD 2.19
ใช้เดี่ยว:  python aip_navaids.py <apr.json> <โฟลเดอร์ raw> [ไฟล์ผลลัพธ์ apr.json]
"""
import html
import json
import os
import re
import sys


def _txt(s):
    s = re.sub(r'<span class="sdParams"[^>]*>.*?</span>', " ", s, flags=re.S)
    s = re.sub(r"<(br|p|div)\b[^>]*>", "\n", s)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"[ \t\r\f\v]+", " ", html.unescape(s)).strip()


def _ll(s):
    m = re.search(r"(\d{2})(\d{2})(\d{2}(?:\.\d+)?)\s*([NS])\s+(\d{3})(\d{2})(\d{2}(?:\.\d+)?)\s*([EW])", s)
    if not m:
        return None
    la = int(m[1]) + int(m[2]) / 60 + float(m[3]) / 3600
    lo = int(m[5]) + int(m[6]) / 60 + float(m[7]) / 3600
    return [round(-la if m[4] == "S" else la, 6), round(-lo if m[8] == "W" else lo, 6)]


def _freq(s):
    """ความถี่ทั้งหมดในเซลล์ → [(ค่า, หน่วย)], CH"""
    f = [(m[1], m[2]) for m in re.finditer(r"(\d{3}(?:\.\d{1,3})?)\s*(MHz|kHz|KHz|KHZ|MHZ)", s)]
    ch = re.search(r"\bCH\s*(\d{1,3}\s*[XY])\b", s, re.I)
    return f, (ch[1].replace(" ", "").upper() if ch else "")


def _kinds(t, f):
    """ชนิดของแถว → set ของ LOC / GP / DME / VOR / NDB"""
    u = t.upper()
    k = set()
    if re.search(r"\bLOC|\bLLZ|LOCALI[SZ]ER", u):
        k.add("LOC")
    if re.search(r"\bGP\b|GLIDE|\bGS\b", u):
        k.add("GP")
    if "DME" in u:
        k.add("DME")
    if "VOR" in u:
        k.add("VOR")
    if "NDB" in u or re.search(r"\bL\b|LOCATOR", u):
        k.add("NDB")
    if not k and f:
        v = float(f[0][0])
        if f[0][1].lower() == "khz":
            k.add("NDB")
        elif 328 <= v <= 336:
            k.add("GP")
        elif 108 <= v < 112 and int(round(v * 10)) % 2 == 1:
            k.add("LOC")
        elif 108 <= v <= 118:
            k.add("VOR")
    return k


def _rwy(t):
    m = re.search(r"\b(\d{2}[LRC]?)\b", t.upper().replace("RWY", " "))
    return m[1] if m else ""


def ad219(path):
    """ตาราง AD 2.19 → [{k:set, id, f:{LOC/GP/VOR/NDB: "109.3 MHz"}, ch, ll, rw, t}]"""
    t = open(path, encoding="utf-8").read()
    m = re.search(r'id="[^"]*AD-2\.19"', t)
    if not m:
        return []
    n = re.search(r'id="[^"]*AD-2\.20"', t[m.end():])
    sec = t[m.start(): m.end() + n.start() if n else len(t)]
    tb = re.search(r"<tbody\b.*?</tbody>", sec, re.S)
    if not tb:
        return []
    out = []
    last = {}
    for tr in re.findall(r"<tr\b.*?</tr>", tb.group(0), re.S):
        cells = [_txt(c) for c in re.findall(r"<td\b[^>]*>(.*?)</td>", tr, re.S)]
        if len(cells) < 3:
            continue
        ty, idt, fq = cells[0], cells[1].upper().strip(), cells[2]
        if not re.fullmatch(r"[A-Z]{1,4}", idt or "X") and re.search(r"\d", idt):
            # แถวที่ไม่มีช่อง ident (rowspan): ช่องที่ 2 = ความถี่ / CH
            cells = [cells[0], ""] + cells[1:]
            ty, idt, fq = cells[0], "", cells[2]
        idt = re.sub(r"[^A-Z0-9]", "", idt)
        pos = _ll(" ".join(cells[3:6]))
        f, ch = _freq(fq)
        k = _kinds(ty, f)
        if not k and not f and not ch:
            continue
        rw = _rwy(ty) or last.get("rw", "")
        if not idt:
            # แถว GP / DME ของ ILS เดียวกัน (ไม่มี ident)
            if last and k & {"GP", "DME"} and "VOR" not in k and "NDB" not in k:
                idt = last["id"]
                if _rwy(ty) and last.get("rw") and _rwy(ty) != last["rw"]:
                    idt = ""
            if not idt:
                continue
        fd = {}
        for v, u in f:
            x = float(v)
            uu = "kHz" if u.lower() == "khz" else "MHz"
            if uu == "kHz":
                fd["NDB"] = f"{v} kHz"
                continue
            v = v if "." in v else f"{x:.1f}"
            if 328 <= x <= 336:
                fd["GP"] = f"{v} MHz"
            elif "LOC" in k and 108 <= x < 112:
                fd["LOC"] = f"{v} MHz"
            elif 108 <= x <= 118:
                fd["VOR"] = f"{v} MHz"
        if ch:
            k.add("DME")
        row = {"k": k, "id": idt, "f": fd, "ch": ch, "ll": pos, "rw": rw if ("LOC" in k or "GP" in k or last.get("id") == idt) else "", "t": ty}
        out.append(row)
        if "LOC" in k:
            last = {"id": idt, "rw": _rwy(ty)}
        elif "VOR" in k or "NDB" in k:
            last = {}
    return out


def enr41(path):
    """ENR 4.1 (VOR / DME / NDB ทั้งประเทศ) → แถวรูปแบบเดียวกับ ad219"""
    if not os.path.exists(path):
        return []
    t = open(path, encoding="utf-8").read()
    out = []
    for tr in re.findall(r"<tr\b.*?</tr>", t, re.S):
        cells = [_txt(c) for c in re.findall(r"<td\b[^>]*>(.*?)</td>", tr, re.S)]
        if len(cells) < 3:
            continue
        a = " ".join(cells[:3])
        idm = re.search(r"\b([A-Z]{2,3})\b", cells[1]) if len(cells) > 1 else None
        if not idm:
            continue
        f, ch = _freq(" ".join(cells[1:4]))
        k = _kinds(cells[0], f)
        if not (k & {"VOR", "NDB", "DME"}):
            continue
        fd = {}
        for v, u in f:
            if u.lower() == "khz":
                fd["NDB"] = f"{v} kHz"
            elif 108 <= float(v) <= 118:
                fd["VOR"] = f"{v} MHz"
        if ch:
            k.add("DME")
        out.append({"k": k, "id": idm[1], "f": fd, "ch": ch, "ll": _ll(" ".join(cells)), "rw": "", "t": a[:60]})
    return out


def _km(a, b):
    import math
    return math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 111.2 * math.cos(math.radians(a[0])))


def _base(ty):
    return ty.upper().split("/")[0].strip()


def fill(J, raw, rep=None):
    """เติมความถี่ใน J["ad"][ic]["procedures"][*]["nav"] · คืนรายการรายงาน [(ic, ข้อความ)]"""
    rep = [] if rep is None else rep
    E = enr41(os.path.join(raw, "ENR-4.1.html"))
    st = {"hit": 0, "add": 0, "miss": 0, "diff": 0}
    for ic, a in sorted(J.get("ad", {}).items()):
        pth = os.path.join(raw, "ad2", ic + ".html")
        A = ad219(pth) if os.path.exists(pth) else []
        a["navaid"] = [[sorted(r["k"]), r["id"], r["f"], r["ch"], r["ll"], r["rw"]] for r in A]

        def look(ty, idt):
            b = _base(ty)
            rows = [r for r in A if r["id"] == idt] or [r for r in E if r["id"] == idt]
            fq, ch, ll = "", "", None
            for r in rows:
                if b in ("LOC", "GP") and b not in r["k"] and not (r["ch"] and "/DME" in ty.upper()):
                    continue
                if b in ("VOR", "NDB") and b not in r["k"] and not r["ch"]:
                    continue
                if b == "DME" and not r["ch"]:
                    continue
                fq = fq or r["f"].get(b, "")
                if b == "GP":
                    # GP ได้ CH เฉพาะเมื่อ DME ตั้งอยู่ที่เดียวกับ GP (DME ที่ LOC = แสดงที่กล่อง LOC)
                    g = [q for q in rows if "GP" in q["k"] and q["ll"]]
                    if r["ch"] and ("GP" in r["k"] or (g and r["ll"] and _km(g[0]["ll"], r["ll"]) < 0.1)):
                        ch = ch or r["ch"]
                elif "DME" in ty.upper() or b in ("VOR", "DME"):
                    ch = ch or r["ch"]
                if b in r["k"]:
                    ll = ll or r["ll"]
            return fq, ch, ll, rows

        for p in a.get("procedures", []):
            nv, seen = [], set()
            for x in p.get("nav") or []:  # ตัดรายการซ้ำ (ชนิด + ident)
                if (x[0], x[3]) not in seen:
                    seen.add((x[0], x[3])); nv.append(x)
            if p.get("nav"):
                p["nav"] = nv
            for x in nv:
                ty, idt = x[0], x[3]
                if idt in (p.get("navfix") or []):  # b12: ค่าที่แก้มือใน apr_fixes.json (nav) ชนะ AD 2.19
                    continue
                fq, ch, ll, rows = look(ty, idt)
                if not rows:
                    st["miss"] += 1
                    rep.append((ic, f"{p['name']}: {ty} {idt} ไม่พบใน AD 2.19 / ENR 4.1 — คงค่าเดิม"))
                    continue
                if _base(ty) == "VOR" and ch and "DME" not in ty.upper():
                    x[0] = ty = "VOR/DME"
                if _base(ty) == "GP" and ch and "DME" not in ty.upper():
                    x[0] = ty = "GP/DME"
                if _base(ty) == "GP" and not ch and rows and any("GP" in r["k"] for r in rows):
                    x[2] = ""  # CH ที่อ่านจากชาร์ตเป็นของ DME ที่ LOC
                    if x[0] == "GP/DME":
                        x[0] = ty = "GP"
                old = (x[1], x[2])
                for i_, new in ((1, fq), (2, ch)):
                    if new and x[i_] and x[i_].replace(" ", "").upper() != (("CH" if i_ == 2 else "") + new).replace(" ", "").upper():
                        st["diff"] += 1
                        rep.append((ic, f"{p['name']}: {ty} {idt} ชาร์ต {x[i_]} ≠ AIP {new} — ใช้ AIP"))
                if ll and len(x) > 5:
                    x[4], x[5] = ll  # ที่ตั้งสายอากาศตาม AIP
                if fq:
                    x[1] = fq
                if ch:
                    x[2] = "CH " + ch
                if (x[1], x[2]) != old or fq or ch:
                    st["hit"] += 1
            # ILS / LOC ที่ไม่มี LOC ในตาราง → เพิ่มจาก AD 2.19 ตามทางวิ่ง
            nm = p["name"].upper()
            if re.search(r"\b(ILS|LOC)\b", nm) and not any(_base(x[0]) == "LOC" for x in nv):
                rw = _rwy(re.sub(r".*RWY", "", nm))
                locs = [r for r in A if "LOC" in r["k"] and r["rw"] == rw and r["ll"]]
                if len(locs) == 1:
                    L = locs[0]
                    ty = "LOC/DME" if L["ch"] else "LOC"
                    nv.append([ty, L["f"].get("LOC", ""), ("CH " + L["ch"]) if L["ch"] else "", L["id"], L["ll"][0], L["ll"][1]])
                    gp = [r for r in A if r["id"] == L["id"] and "GP" in r["k"] and r["ll"]]
                    if gp and re.search(r"\bILS\b", nm):
                        dm = [r["ch"] for r in A if r["id"] == L["id"] and r["ch"] and r is not L]
                        ch = (dm[0] if dm else "")
                        nv.append(["GP/DME" if ch else "GP", gp[0]["f"].get("GP", ""), ("CH " + ch) if ch else "", L["id"], gp[0]["ll"][0], gp[0]["ll"][1]])
                    u_, nv2 = set(), []
                    for x in nv:
                        if (_base(x[0]), x[3]) not in u_:
                            u_.add((_base(x[0]), x[3])); nv2.append(x)
                    p["nav"] = nv = nv2
                    st["add"] += 1
                    rep.append((ic, f"{p['name']}: เพิ่ม {L['id']} จาก AD 2.19 (ตาราง Fix / Point ไม่มี LOC)"))
                elif rw:
                    rep.append((ic, f"{p['name']}: ไม่มี LOC ในตาราง และหา LOC RWY {rw} ใน AD 2.19 ไม่ได้ ({len(locs)})"))
    J.setdefault("meta", {})["navfreq"] = st
    return rep


def main():
    src, raw = sys.argv[1], sys.argv[2]
    dst = sys.argv[3] if len(sys.argv) > 3 else src
    J = json.load(open(src, encoding="utf-8"))
    rep = fill(J, raw)
    json.dump(J, open(dst, "w", encoding="utf-8"), ensure_ascii=False)
    print(json.dumps(J["meta"]["navfreq"]))
    for ic, m in rep:
        print(ic, m)


if __name__ == "__main__":
    main()
