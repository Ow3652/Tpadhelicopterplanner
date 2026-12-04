/**
 * ตัวกลาง METAR/TAF แบบสาธารณะ (ไม่ใช้รหัส) สำหรับ Tpad Helicopter Planner v4.2.0
 * ทำเฉพาะ METAR/TAF เท่านั้น ไม่เกี่ยวกับ ADS-B (ADS-B ยังใช้ตัวกลางเดิมที่ต้องใช้รหัส)
 *
 * วิธีใช้
 *  1) script.google.com → โครงการใหม่ → วางโค้ดนี้ → บันทึก
 *  2) Deploy → New deployment → ชนิด Web app · Execute as: Me · Who has access: Anyone
 *  3) คัดลอก URL ที่ลงท้ายด้วย /exec แล้วส่งให้ผู้ดูแลแอป เพื่อใส่ที่ const METAR_URL ในไฟล์ HTML (ใส่ครั้งเดียว ทุกคนใช้ได้เลย)
 *
 * เรียกด้วย  URL/exec?type=metar&ids=VTBS   หรือ  ?type=taf&ids=VTBS
 *            URL/exec?type=notam&display=valid  (หรือ display=all) — v4.8.9: NOTAM ห้วงอากาศจาก AEROTHAI (หน้า Airspace NOTAM)
 *            ผลเป็น XML ต้นฉบับ <ALL-NOTAM-MSG> แคช 300 วินาที (ทุกเครื่องรวมกันเรียก AEROTHAI ไม่เกินราว 12 ครั้ง/ชั่วโมงต่อชุด)
 *            v4.9.2: XML ใหญ่เกิน 100 KB แบ่งเก็บแคชเป็นชิ้น (cachePut_/cacheGet_) · ตรวจสถานะแคช: URL/exec?type=notamcache
 * อัปเดตจากรุ่นเดิม: Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy (URL เดิมไม่เปลี่ยน)
 *  - รับเฉพาะรหัส ICAO 4 ตัวอักษร ไม่เกิน 5 สนามบินต่อครั้ง (กันถูกใช้เกินจำเป็น)
 *  - ผลลัพธ์เป็นข้อความธรรมดา ถ้าผิดพลาดจะขึ้นต้นด้วย "ERROR:"
 *  - แคชผลไว้ 120 วินาที ช่วยประหยัดโควตา UrlFetch ของ Apps Script (บัญชีทั่วไปราว 20,000 ครั้ง/วัน)
 * หมายเหตุ: URL นี้เป็นสาธารณะ ใครรู้ลิงก์ก็เรียกได้ แต่ดึงได้เฉพาะ METAR/TAF จึงไม่มีข้อมูลลับ
 */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var t = String(p.type || "").toLowerCase();
  if (t === "notam") return notam_(p);
  if (t === "notamcache") return notamCache_(p);
  if (t !== "metar" && t !== "taf") return plain_("ERROR: type ต้องเป็น metar, taf หรือ notam");
  var ids = String(p.ids || "").toUpperCase().split(/[,\s]+/)
    .filter(function (x) { return /^[A-Z]{4}$/.test(x); }).slice(0, 5);
  if (!ids.length) return plain_("ERROR: ไม่มีรหัส ICAO ที่ถูกต้อง");
  var key = "wx_" + t + "_" + ids.join(",");
  var cache = CacheService.getScriptCache();
  var hit = cache.get(key);
  if (hit !== null) return plain_(hit);
  var url = "https://aviationweather.gov/api/data/" + t + "?format=raw&ids=" + ids.join(",") +
    (t === "metar" ? "&hours=3" : "");
  try {
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return plain_("ERROR: aviationweather.gov ตอบ HTTP " + res.getResponseCode());
    var body = res.getContentText().trim();
    try { cache.put(key, body, 120); } catch (x) { /* ข้ามการแคช */ }
    return plain_(body);
  } catch (err) { return plain_("ERROR: " + err); }
}
function plain_(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.TEXT); }
/* v4.8.9: NOTAM ห้วงอากาศ (ข้อความต้นฉบับ ไม่แก้ไข) — ใช้ประกอบเท่านั้น ตรวจกับ NOTAM ทางการก่อนบิน */
function notam_(p) {
  var d = String(p.display || "valid").toLowerCase() === "all" ? "all" : "valid";
  var key = "notam_" + d, cache = CacheService.getScriptCache(), hit = cacheGet_(cache, key);
  if (hit !== null) return plain_(hit);
  try {
    var res = UrlFetchApp.fetch("https://notamthai.aerothai.aero/notamkml.asmx/xml_notam_leaflet?display=" + d,
      { muteHttpExceptions: true, followRedirects: true });
    if (res.getResponseCode() !== 200) return plain_("ERROR: AEROTHAI ตอบ HTTP " + res.getResponseCode());
    var body = res.getContentText("UTF-8").trim();
    if (body.indexOf("ALL-NOTAM-MSG") < 0) return plain_("ERROR: รูปแบบข้อมูล NOTAM ไม่ตรงที่คาด");
    body = body + "\n<!-- fetched " + new Date().toISOString() + " -->";
    cachePut_(cache, key, body, 300);
    return plain_(body);
  } catch (err) { return plain_("ERROR: " + err); }
}
/* v4.9.2: แคชแบบแบ่งชิ้น — CacheService เก็บได้ไม่เกิน 100 KB ต่อค่า ถ้า XML ใหญ่กว่านั้นแบ่งเป็นชิ้นละ 40,000 ตัวอักษร
 * (ไม่เกิน 100 KB แม้เป็นตัวอักษร UTF-8 หลายไบต์) เก็บ key = "<ชุด>|<จำนวนชิ้น>" + ชิ้น key_<ชุด>_<i> ด้วย putAll
 * อ่านกลับต้องได้ครบทุกชิ้นของชุดเดียวกัน ไม่เช่นนั้นถือว่าไม่มีแคช (ดึงจาก AEROTHAI ใหม่) · เกิน 24 ชิ้น (~960,000 ตัวอักษร) ไม่แคช */
var CHUNK_ = 40000, CHUNKMAX_ = 24;
function cachePut_(cache, key, body, sec) {
  try {
    if (body.length <= CHUNK_) { cache.put(key, body, sec); return; }
    var n = Math.ceil(body.length / CHUNK_);
    if (n > CHUNKMAX_) return;
    var id = String(Date.now()), all = {};
    for (var i = 0; i < n; i++) all[key + "_" + id + "_" + i] = body.substr(i * CHUNK_, CHUNK_);
    cache.putAll(all, sec + 30);          // ชิ้นอยู่นานกว่าหัว 30 วินาที กันหัวชี้ชิ้นที่หมดอายุไปแล้ว
    cache.put(key, "#CHUNKS#" + id + "|" + n, sec);
  } catch (x) { /* แคชไม่ได้ ข้าม (ครั้งหน้าดึงใหม่) */ }
}
function cacheGet_(cache, key) {
  var h = cache.get(key);
  if (h === null || h.indexOf("#CHUNKS#") !== 0) return h;
  var m = /^#CHUNKS#(\d+)\|(\d+)$/.exec(h);
  if (!m) return null;
  var keys = [], n = +m[2];
  for (var i = 0; i < n; i++) keys.push(key + "_" + m[1] + "_" + i);
  var got = cache.getAll(keys), out = "";
  for (var j = 0; j < n; j++) { var c = got[keys[j]]; if (c == null) return null; out += c; }
  return out;
}
/* ตรวจสถานะแคช NOTAM (เรียก ?type=notamcache) — ใช้ตรวจว่าแคชทำงาน ไม่ส่งข้อความ NOTAM */
function notamCache_(p) {
  var d = String(p.display || "all").toLowerCase() === "valid" ? "valid" : "all";
  var cache = CacheService.getScriptCache(), h = cache.get("notam_" + d);
  if (h === null) return plain_("notam_" + d + ": ไม่มีแคช (ครั้งถัดไปจะดึงจาก AEROTHAI)");
  var body = cacheGet_(cache, "notam_" + d), chunks = h.indexOf("#CHUNKS#") === 0 ? h.split("|")[1] : "1";
  if (body === null) return plain_("notam_" + d + ": แคชไม่ครบชิ้น");
  var f = /fetched ([^ ]+) -->/.exec(body);
  return plain_("notam_" + d + ": มีแคช · " + body.length + " ตัวอักษร · " + chunks + " ชิ้น · fetched " + (f ? f[1] : "?"));
}
