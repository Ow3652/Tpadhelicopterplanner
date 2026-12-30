#!/usr/bin/env python3
"""ฝังข้อมูล Approach (apr.json จากกิ่ง apr-data) ลงไฟล์แอป — v4.9.17

ใช้:  python apr_embed.py <apr.json> <ไฟล์แอป.html> [index.json ของ Tpadapc]
แทนบรรทัด  var APR0_AIRAC=...;  และ  var APR0=...;  ในไฟล์แอป (ต้องมีอยู่แล้ว)

รูปแบบย่อ (ต่อสนามบิน ICAO):
  r : [[รันเวย์, ทิศจริง, lat THR, lon THR], ...]
  p : [[ชื่อ, ชนิด, q, [ไฟล์ภาพ], fixes, tr, legs, hold, thr], ...]
      fixes = [[ชื่อ, บทบาท, lat, lon, ความสูง, dr(0/1), ทิศแม่เหล็กขาเข้า|null], ...]
      tr    = [[ชื่อ IAF, ..., ชื่อ IF], ...]       (เส้น transition)
      legs  = [[ชื่อ, บทบาท], ...]                 (final + missed ตามลำดับ, ชื่อซ้ำได้)
      v4.9.18: ใน tr/legs มีขาพิเศษแทรกได้ (จาก tools/aip/apr_arcs.json ผ่าน aip_apr_parse.py)
        {"a":[lat VOR, lon VOR, รัศมี NM, "R"|"L", radial เริ่มจริง|null, lead radial จริง|null, ป้าย]}  DME ARC (R = ตามเข็ม)
        {"d":[lat VOR, lon VOR, radial จริง, DME, ป้าย]}   ขาออกจาก VOR ตาม radial ถึง DME แล้วเลี้ยวเข้าจุดถัดไป
      hold  = [[ชื่อ, lat, lon, ขาเข้าจริง, "L"|"R", ขา NM|null, นาที|null, ความสูง, ความเร็ว|null, est(0/1)], ...]
      thr   = [lat, lon] | null
      v4.9.19 b2 (tools/aip/apr_fixes.json): fixes ช่องที่ 8 = 1 fly-over · legs ช่องที่ 3 = 1 มุมหัก (ไม่โค้ง fly-by) · tr ชื่อลงท้าย "!" = มุมหัก
        ขาพิเศษเพิ่ม {"o":[ทิศจริง, NM, ป้าย]} ตรงตามทิศ · {"tn":["L"|"R", r]} เลี้ยวรัศมี r แล้วตรงไปจุดถัดไป
        {"fl":["L"|"R", r, ทิศจริง]} เลี้ยวเข้าแนวที่ผ่านจุดถัดไป · {"bz":[ทิศ1, NM1, ทิศ2, NM2]} โค้ง Bezier (คันบังคับจากจุดก่อน/จุดถัดไป)
        {"pt":[lat, lon, ป้าย]} จุดบนเส้น (ไม่ใช่ fix) · RF arc = {"a":...} ที่มี radial เริ่ม/จบ
        hold ช่องที่ 11 = ป้าย (เช่น RACETRACK) · p ช่องที่ 10 = {n: หมายเหตุ, m: ข้อความ missed, f: [[lat, lon, ทิศจริง, NM]] เส้นอ้างอิง, s: "ma"|"all" มุมหัก}
      v4.9.19 b4: p ช่องที่ 10 เพิ่ม d: {ชื่อจุด: ข้อความ radial/DME} · v: [[ชนิด LOC|GP/DME|VOR…, ความถี่, CH, ident, lat, lon]] (ตาราง Fix / Point ของชาร์ต)
  v : [[ชื่อชาร์ต VFR, heli(0/1), [ไฟล์ภาพ]], ...]
ไฟล์ภาพ = ชื่อไฟล์ WebP ใน https://ow3652.github.io/Tpadapc/img/ (md5(ลิงก์ PDF)[:12] ตามรีโป Tpadapc)
"""
import hashlib, json, re, sys


def img(url, IDX):
    if IDX and url in IDX:
        return [f.split("/")[-1] for f in IDX[url]]
    return [hashlib.md5(url.encode()).hexdigest()[:12] + ".webp"]


def r6(x):
    return round(x, 5)


def build(J, IDX=None):
    out = {}
    for ic, a in sorted(J["ad"].items()):
        if not ic.startswith("VT"):
            continue
        R = [[w["id"], round(w["brg"], 1) if w.get("brg") is not None else None, r6(w["la"]) if w.get("la") else None,
              r6(w["lo"]) if w.get("lo") else None, w.get("wid"), w.get("len")] for w in a.get("rwy", [])]
        # v4.9.19 b13: [4] = กว้าง (m), [5] = ยาว (m) จาก AD 2.12 → รูปทางวิ่งบนแผนที่
        P = []
        NVF = {}  # v4.9.19 b4: ความถี่/CH ของเครื่องช่วยฯ เดียวกันจากชาร์ตอื่นของสนามบินนี้
        for p in a.get("procedures", []):
            for x in p.get("nav") or []:
                o_ = NVF.setdefault((x[0], x[3]), ["", ""])
                o_[0] = o_[0] or x[1]; o_[1] = o_[1] or x[2]
        for p in a.get("procedures", []):
            if "CAT II" in p["name"].upper() and not p.get("cat2"):  # v4.9.19 b9: รับ CAT II ที่ตัวดึงติดธง cat2 (VTBD 21R)
                continue
            fx = [[f["n"], f.get("r") or "", r6(f["la"]), r6(f["lo"]), f.get("alt") or "", 1 if f.get("dr") else 0,
                   f.get("mcrs")] + ([1] if f.get("fo") else []) for f in p.get("fixes", []) if "la" in f]
            names = {f[0] for f in fx}

            def sp(x):
                if "arc" in x:
                    a_ = x["arc"]; return {"a": [r6(a_["la"]), r6(a_["lo"]), a_["r"], a_["dir"], a_.get("f"), a_.get("t"), a_["lab"]]}
                if "rad" in x:
                    d_ = x["rad"]; return {"d": [r6(d_["la"]), r6(d_["lo"]), d_["t"], d_["d"], d_["lab"]]}
                if "pt" in x:
                    return {"pt": [r6(x["pt"][0]), r6(x["pt"][1])] + x["pt"][2:]}
                return dict(x)  # v4.9.19 b2: o / tn / fl / bz (apr_fixes.json)
            sn = lambda n: n.rstrip("!")
            tr = [[n if isinstance(n, str) else sp(n) for n in t] for t in (p.get("tr") or [])
                  if len([n for n in t if isinstance(n, str) and sn(n) in names]) >= (1 if p.get("fix") else 2) and all(sn(n) in names for n in t if isinstance(n, str))]
            lg = [sp(l) if "n" not in l else [l["n"], l.get("r") or ""] + ([1] if l.get("sh") else []) for l in (p.get("legs") or []) if "n" not in l or l["n"] in names]
            hd = []
            for h in p.get("hold") or []:
                if h.get("la") is None or h.get("inb") is None:
                    continue
                hd.append([h["n"], r6(h["la"]), r6(h["lo"]), round(h["inb"], 1), h.get("turn") or "R",
                           h.get("nm"), h.get("min"), h.get("alt") or "", h.get("spd"), 1 if h.get("est") else 0] + ([h["lab"]] if h.get("lab") else []))
            t = p.get("thr") or {}
            thr = [r6(t["la"]), r6(t["lo"])] if t.get("la") else None
            q = p.get("q") or "none"
            if not fx:
                q = "none"
            row = [p["name"], p.get("type") or "", q, sum((img(u, IDX) for u in p.get("chart", [])), []), fx, tr, lg, hd, thr]
            # v4.9.19 b2: ข้อมูลที่แก้ตามชาร์ต (apr_fixes.json) — หมายเหตุ / ข้อความ missed / เส้นอ้างอิง / มุมหัก
            ex = {}
            if p.get("fix"):
                ex = {k2: v2 for k2, v2 in (("n", p.get("note")), ("m", p.get("ma")), ("f", p.get("refs")), ("s", p.get("sharp"))) if v2}
            # v4.9.19 b4: ป้ายแบบชาร์ต — d = {ชื่อจุด: "R-121 / 20.0D CMA"} · v = [[ชนิด, ความถี่, CH, ident, lat, lon]] เครื่องช่วยฯ (ตาราง Fix / Point)
            dm = {k2: v2 for k2, v2 in (p.get("dme") or {}).items() if k2 in names}
            if dm:
                ex["d"] = dm
            nv = [[x[0], x[1] or NVF.get((x[0], x[3]), ["", ""])[0], x[2] or NVF.get((x[0], x[3]), ["", ""])[1], x[3], r6(x[4]), r6(x[5])] for x in p.get("nav") or []]
            if nv:
                ex["v"] = nv
            # v4.9.19 b9: c2 = ชาร์ต CAT II (VTBD 21R — ผู้ใช้สั่ง)
            if p.get("cat2"):
                ex["c2"] = 1
            if p.get("var") is not None:  # v4.9.19 b10: VAR ของชาร์ต (จริง − แม่เหล็ก) → ตัวเลขทิศขนานเส้น
                ex["mv"] = p["var"]
            if ex:
                row.append(ex)
            P.append(row)
        V = [[c["name"], 1 if c.get("heli") else 0, sum((img(u, IDX) for u in c.get("chart", [])), [])]
             for c in (a.get("vfr") or {}).get("charts", [])]
        # v4.9.19: ชาร์ตสนามบิน [ชื่อ, ชนิด A/G/P, [ภาพ]]
        AD = [[c["name"], c.get("kind") or "A", sum((img(u, IDX) for u in c.get("chart", [])), [])] for c in a.get("adc") or []]
        AD = [x for x in AD if x[2] or IDX is None]
        if R or P or V or AD:
            out[ic] = {"r": R, "p": P, "v": V}
            if AD:
                out[ic]["a"] = AD
    return out


def main():
    J = json.load(open(sys.argv[1], encoding="utf-8"))
    IDX = json.load(open(sys.argv[3], encoding="utf-8"))["img"] if len(sys.argv) > 3 else None
    D = build(J, IDX)
    s = json.dumps(D, ensure_ascii=False, separators=(",", ":"))
    s = s.replace("</", "<\\/")
    app = sys.argv[2]
    t = open(app, encoding="utf-8").read()
    ac = J["meta"]["airac"]
    n1 = len(re.findall(r"^var APR0_AIRAC=.*$", t, re.M)); n2 = len(re.findall(r"^var APR0=.*$", t, re.M))
    if n1 != 1 or n2 != 1:
        sys.exit("ไม่พบบรรทัด var APR0_AIRAC= / var APR0= (ต้องมีอย่างละ 1 บรรทัด)")
    t = re.sub(r"^var APR0_AIRAC=.*$", lambda m: f'var APR0_AIRAC="{ac}";', t, flags=re.M)
    t = re.sub(r"^var APR0=.*$", lambda m: "var APR0=" + s + ";", t, flags=re.M)
    open(app, "w", encoding="utf-8", newline="").write(t)
    np = sum(len(v["p"]) for v in D.values())
    print(f"APR0 AIRAC {ac}: {len(D)} สนามบิน, {np} procedures, {len(s):,} ไบต์")


if __name__ == "__main__":
    main()
