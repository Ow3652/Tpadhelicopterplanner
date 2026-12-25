// ทดสอบ v4.9.19 b6 (handoff\NAV-pending.md ข้อ 2–6): Auto Next กับ GPS ไม่สร้าง MY POS · หมุนแผนที่ลื่น (rAF interpolate + กรองทิศ) · ไม่แสดง #mlbox ในโหมดบิน
// · ป้ายชื่อซ้ำ (จุดเส้นทาง Active ทับจุดฐานข้อมูล / fix ของ approach) · OSM ซ่อน w31952588 + VTUN อยู่หมวด Airport
// Playwright/Chromium จำลอง PC / iPad Pro 11 + ตำแหน่ง GPS จำลอง (context.setGeolocation) — ไม่ใช่ iPad/GPS จริง · ตัดเน็ตภายนอก
// รัน: node tests/t4919.js (เปิดเซิร์ฟเวอร์ชั่วคราวพอร์ต 8800 เอง)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'nav19-'));fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8800);
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':typeof x==='string'?x:JSON.stringify(x));ok?pass++:fail++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const A={la:13.0,lo:100.0},B={la:13.4,lo:100.0},C={la:13.8,lo:100.4};
(async()=>{const b=await chromium.launch();console.log('APP',APP);const er=[];
 const ctx=async o=>{const c=await b.newContext(Object.assign({permissions:['geolocation'],geolocation:{latitude:A.la-0.2,longitude:A.lo,accuracy:5}},o));await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());return c};
 const page=async c=>{const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8800/');await W(1600);await q.evaluate(()=>{try{document.getElementById('kyd').hidden=true;document.getElementById('kyno').click()}catch(e){}});return q};
 const route=(q,R)=>q.evaluate(R=>{$("fmt").value="dd";prevFmt="dd";pts.length=0;R.forEach(x=>pts.push({name:x[0],lat:String(x[1]),lon:String(x[2])}));drawPts();calc();return calcData.valid.length},R);
 /* ---------- PC: Auto Next ---------- */
 {const c=await ctx({viewport:{width:1440,height:900}});const q=await page(c);
  await route(q,[["AAA",A.la,A.lo],["BBB",B.la,B.lo],["CCC",C.la,C.lo]]);
  await q.evaluate(()=>{AUTOFW=true;gpsOn()});await W(800);
  await q.evaluate(()=>{directTo("R:1")});await W(300);
  const d0=await q.evaluate(()=>({names:pts.map(p=>p.name),a:DT&&DT.a&&DT.a.name,b:DT&&DT.b&&DT.b.name,tp:!!(DT&&DT.tp)}));
  /* เข้าใกล้ BBB (มาจากทิศใต้ GS ~ 0) แล้วผ่านจุด → Auto Next */
  await c.setGeolocation({latitude:B.la-0.001,longitude:B.lo,accuracy:5});await W(600);await c.setGeolocation({latitude:B.la,longitude:B.lo,accuracy:5});await W(900);
  const d1=await q.evaluate(()=>({names:pts.map(p=>p.name),a:DT&&DT.a&&DT.a.name,b:DT&&DT.b&&DT.b.name,tp:!!(DT&&DT.tp),dir:DT&&DT.dir,my:pts.some(p=>/MY POS/i.test(p.name||""))}));
  /* Next ด้วยมือหลัง Auto Next ยังทำงาน (สร้างจาก MY POS ตามเดิม) */
  /* ขยับออกจากจุด (D→ ไปจุดที่อยู่ตรงตัวไม่ได้) */await c.setGeolocation({latitude:B.la+0.05,longitude:B.lo+0.05,accuracy:5});await W(700);await q.evaluate(()=>{navStep(-1)});await W(300);const d2=await q.evaluate(()=>({a:DT&&DT.a&&DT.a.name,b:DT&&DT.b&&DT.b.name,tp:!!(DT&&DT.tp)}));
  t('T1 GPS (ไม่ใช่ SIM) ถึงจุดเลี้ยว BBB → Auto Next: ขา active = BBB → CCC · ไม่มี MY POS ในเส้นทาง (DT.tp, dir false) · D→ ตอนเริ่มยังมาจาก MY POS ตามเดิม · Prev ด้วยมือหลัง Auto Next ยังทำงาน (ไม่ใช่ DT.tp)',
   d0.b==='BBB'&&!d0.tp&&d1.a==='BBB'&&d1.b==='CCC'&&d1.tp&&d1.dir===false&&!d1.my&&d1.names.join()==='BBB,CCC'&&d2.b==='BBB'&&!d2.tp,{d0,d1,d2});
  /* T2 SIM: Auto Next ใช้ navStep เดิม (autoFw ออกก่อน navTurn) */
  const s2=await q.evaluate(()=>/SIM\.on\)return;const nx=L\.b\[L\.k\+1\];navTurn\(L\)/.test(autoFw.toString()));
  t('T2 autoFw ข้ามเมื่อ SIM.on ก่อนเรียก navTurn (SIM ใช้การคำนวณเดิม)',s2);
  /* ---------- หมุนแผนที่ ---------- */
  const r3=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));setRot(0);await w(200);const v=[];let full=0;const dm=window.drawMap;
   const st0=window.PERFM&&PERFM.st?JSON.stringify(PERFM.st()):"";rotTo(60,600);const t0=performance.now();
   while(performance.now()-t0<900){v.push(+(getComputedStyle(mp).getPropertyValue('--rz')||"0").replace(/deg/,"")||0);await new Promise(r=>requestAnimationFrame(r))}
   const RZn=RZ;return{n:v.length,uniq:[...new Set(v.map(x=>x.toFixed(1)))].length,mono:v.every((x,i)=>i===0||x>=v[i-1]-0.01),last:RZn,mid:v.filter(x=>x>5&&x<55).length}});
  t('T3 rotTo(60, 600 ms) = หมุนต่อเนื่องแบบ interpolate (ค่าระหว่างทางหลายเฟรม เพิ่มขึ้นทางเดียว) จบที่ 60°',r3.mid>=5&&r3.mono&&Math.abs(((r3.last-60+540)%360)-180)<0.5,r3);
  const r4=await q.evaluate(()=>{const o={};const sp0=MLP.sp;RHF.x=null;RHF.y=null;RHF.t=0;RHF.m=RMODE;const RM=RMODE;
   if(typeof RMODE!=="undefined")RMODE="T";RHF.m="T";MLP.sp=20/1.943844;const a=rotFilt(10);const b2=rotFilt(30);o.ema=[a,b2];
   MLP.sp=2/1.943844;o.slow=rotFilt(200);MLP.sp=sp0;RMODE=RM;return o});
  t('T4 กรองทิศ (rotFilt): EMA — 10° แล้ว 30° ที่ 20 kt ได้ค่าระหว่างกลาง · GS < 5 kt ไม่เปลี่ยนทิศ',r4.ema[0]===10||Math.abs(r4.ema[0]-10)<1e-6?(r4.ema[1]>10&&r4.ema[1]<30&&Math.abs(r4.slow-r4.ema[1])<1e-6):false,r4);
  /* ---------- ป้ายชื่อซ้ำ ---------- */
  const r5=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));gpsOff&&gpsOff();DT=null;const i=DB.AP.findIndex(p=>p.c==="VTBD"),p=DB.AP[i];
   $("fmt").value="dd";prevFmt="dd";pts.length=0;pts.push({name:"VTBD",lat:String(p.la),lon:String(p.lo)},{name:"ZZTEST",lat:"13.2",lon:"100.9"});drawPts();calc();
   M.z=11;const c0=wp(p.la,p.lo,11);M.cx=c0[0];M.cy=c0[1];drawMap();await w(400);
   const ml=[...document.querySelectorAll('#ov text.ml')].filter(e=>e.textContent.trim()==="VTBD").length,pl=[...document.querySelectorAll('#ov text.pl')].filter(e=>e.textContent.trim()==="VTBD").length,
    poi=!!document.querySelector(`#ov [data-poi="AP:${i}"]`),other=[...document.querySelectorAll('#ov text.ml')].length;
   pts.length=0;drawPts();calc();drawMap();await w(300);const ml2=[...document.querySelectorAll('#ov text.ml')].filter(e=>e.textContent.trim()==="VTBD").length;return{ml,pl,poi,other,ml2}});
  t('T5 จุดเส้นทาง Active ทับสนามบิน VTBD → ป้ายฐานข้อมูล VTBD ซ่อน (เหลือป้ายเส้นทาง 1 ป้าย) · ไอคอน/แตะยังอยู่ · ล้างเส้นทาง = ป้าย VTBD กลับมา',r5.ml===0&&r5.pl===1&&r5.poi&&r5.ml2===1,r5);
  const r6=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));const P=APR0.VTSF&&APR0.VTSF.p;if(!P)return{skip:1};const k=P.findIndex(p=>/ILS/.test(p[0]));window.aprSelect('VTSF',k);await w(300);
   const fx=P[k][4].find(f=>f[2]!=null&&/^[A-Z]{5}$/.test(f[0]));$("fmt").value="dd";prevFmt="dd";pts.length=0;pts.push({name:fx[0],lat:String(fx[2]),lon:String(fx[3])},{name:"ZZTEST",lat:String(fx[2]+0.3),lon:String(fx[3]+0.3)});drawPts();calc();
   M.z=10;const c0=wp(fx[2],fx[3],10);M.cx=c0[0];M.cy=c0[1];drawMap();await w(500);
   const pl=[...document.querySelectorAll('#ov text.pl')].filter(e=>e.textContent.trim()===fx[0]).length,ap=[...document.querySelectorAll('#ov g.apL')].filter(g=>g.textContent.includes(fx[0])&&g.getAttribute('visibility')!=='hidden'&&getComputedStyle(g).display!=='none').length;
   window.aprClear&&window.aprClear();pts.length=0;drawPts();calc();return{fx:fx[0],pl,ap}});
  t('T6 จุดเส้นทางตรงกับ fix ของ approach (VTSF ILS) → ป้าย approach ชนะ ป้ายเส้นทางชื่อเดียวกันหาย (1 ป้าย)',r6.skip||r6.pl===0&&r6.ap>=1,r6);
  /* ---------- OSM / VTUN ---------- */
  const r7=await q.evaluate(()=>{const i=DB.AP.findIndex(p=>p.c==="VTUN");const p=DB.AP[i]||{};let pop="",btn="";try{pop=popHtml("AP",i)}catch(e){pop="ERR "+e}try{if(APR0.VTUN&&APR0.VTUN.p&&APR0.VTUN.p.length)window.aprSelect('VTUN',0);btn=window.aprBtns?window.aprBtns("VTUN"):"";window.aprClear&&window.aprClear()}catch(e){btn='ERR '+e}
   return{i,n:p.n,la:p.la,lo:p.lo,ohV:DB.OH.filter(o=>o.osm==="w31952701"||o.c==="VTUN").length,oh2:DB.OH.filter(o=>o.osm==="w31952588"||/ยุทธวิธีที่ 2/.test(o.n)).length,oh0:OH0.filter(r=>r[7]==="w31952588").length,ohx:OHX.has("w31952588"),apr:!!(APR0.VTUN),pop:/data-aps|aprrw|Approach/.test(pop),btn:/data-apo/.test(btn),np:APR0.VTUN?APR0.VTUN.p.length:0}});
  t('T7 VTUN อยู่หมวด Airport (Khorat 14°56.07′N 102°04.72′E) · ไม่มีจุด OSM VTUN ซ้ำ (ohDup) · "หน่วยบินทหารบกยุทธวิธีที่ 2" (w31952588) อยู่ใน OHX และไม่อยู่ใน OH0/DB.OH · กล่อง AP มีปุ่มชาร์ต',
   r7.i>=0&&r7.n==="Khorat"&&Math.abs(r7.la-(14+56.07/60))<1e-6&&Math.abs(r7.lo-(102+4.72/60))<1e-6&&r7.ohV===0&&r7.oh2===0&&r7.oh0===0&&r7.ohx&&(!r7.apr||r7.pop&&r7.btn),r7);
  await c.close()}
 /* ---------- iPad: #mlbox ---------- */
 {const c=await ctx({viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA});const q=await page(c);
  const r8=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));if(!mp.classList.contains('fly'))flyOn();await w(300);gpsOn();await w(800);const m=$("mlbox");
   const o={fly:mp.classList.contains('fly'),el:!!m,hid:m.hidden,disp:getComputedStyle(m).display,on:MLP.on,la:MLP.la};gpsOff();return o});
  t('T8 iPad โหมดบิน: เปิด GPS → ไม่แสดงกล่อง 📍 ตำแหน่งฉัน (#mlbox ยังอยู่ใน DOM) · GPS ทำงาน',r8.fly&&r8.el&&r8.disp==='none'&&r8.on&&r8.la!=null,r8);
  await c.close()}
 {const c=await ctx({viewport:{width:1440,height:900}});const q=await page(c);
  const r9=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));gpsOn();await w(800);const m=$("mlbox");const o={fly:mp.classList.contains('fly'),disp:getComputedStyle(m).display,hid:m.hidden};gpsOff();return o});
  t('T9 PC หน้าปกติ (ไม่ใช่โหมดบิน): เปิด GPS → กล่อง 📍 ตำแหน่งฉัน แสดงตามเดิม',!r9.fly&&!r9.hid&&r9.disp!=='none',r9);
  await c.close()}
 t('T10 ไม่มี pageerror',er.length===0,er.slice(0,5));
 await b.close();srv.close();console.log(`\nผล: ผ่าน ${pass} / ไม่ผ่าน ${fail}`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
