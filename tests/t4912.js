// ทดสอบเชื้อเพลิงจาก ปจว ในกล่องข้อมูลจุด (v4.9.12)
// Playwright/Chromium จำลอง iPad แนวตั้ง (ไม่ใช่ iPad จริง) · ข้อมูล JSON จำลองผ่าน context.route (ไม่ต่อ script.google.com จริง)
// ข้อมูลจำลองมีโครงสร้างเดียวกับ JSON จริงของ PJW Fuel API (ตรวจด้วย Chrome 16 ธ.ค. 2569)
// รัน: node tests/t4912.js (เปิดเซิร์ฟเวอร์ชั่วคราวพอร์ต 8792 เอง) · ตั้ง SHOT=1 เพื่อบันทึกภาพไว้ใน /tmp
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'pjw-'));fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8792);
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':typeof x==='string'?x:JSON.stringify(x));ok?pass++:fail++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
const TODAY=new Date(Date.now()+7*3600e3).toISOString().slice(0,10),YDAY=new Date(Date.now()+7*3600e3-864e5).toISOString().slice(0,10);
const ac=(t,ty,st,cat)=>({tailNo:t,category:cat||'ฮ.',type:ty,status:st});
const FIX={ok:true,version:1,asOf:TODAY,generatedAt:new Date().toISOString(),note:'',
 units:[
  {unit:'ส่วนกลาง บ.ตร.',short:'ส่วนกลาง',squadron:'ส่วนกลาง',lat:13.913,lng:100.607,homeIcao:'VTBD',reportDate:'',isToday:false,
   aircraft:[ac('35184','King Air','ใช้ราชการได้','บ.'),ac('2601','Bell 412HP','ใช้ราชการไม่ได้'),ac('3201','Bell 429','ใช้ราชการได้')],fuel:null,drums:[]},
  {unit:'หน่วยบินตำรวจเชียงใหม่',short:'เชียงใหม่',squadron:'ฝูง 3',lat:18.767,lng:98.963,homeIcao:'VTCC',reportDate:TODAY,isToday:true,
   aircraft:[ac('2222','Bell 212','ใช้ราชการไม่ได้'),ac('2307','Bell 429','ใช้ราชการได้')],
   fuel:{tf:17440,tf1:9070,tf2:8370,airports:[{name:'สนามบินเชียงใหม่',liters:70612,icao:'VTCC'}],airportTotal:70612,drumsFull:165,drumsEmpty:200,diesel:0,gasoline:0},
   drums:[{location:'หน่วยบินฯ',full:96,empty:90,atUnit:true,bpp:'',point:''},{location:'ตชด.334 แม่อาย',full:15,empty:20,atUnit:false,bpp:'334',point:''},{location:'สภ.อมก๋อย',full:14,empty:20,atUnit:false,bpp:'',point:'สภ.อมก๋อย'}]},
  {unit:'หน่วยบินตำรวจสุราษฎร์ธานี',short:'สุราษฎร์ธานี',squadron:'ฝูง 4',lat:9.13,lng:99.14,homeIcao:'VTSB',reportDate:YDAY,isToday:false,aircraft:[],
   fuel:{tf:12000,tf1:12000,tf2:0,airports:[{name:'สนามบินสุราษฯ',liters:57508,icao:'VTSB'},{name:'สนามบินสมุย',liters:9000,icao:'VTSM'}],airportTotal:66508,drumsFull:0,drumsEmpty:0,diesel:0,gasoline:0},drums:[]},
  {unit:'หน่วยบินตำรวจนครราชสีมา',short:'นครราชสีมา',squadron:'ฝูง 2',lat:14.9,lng:102.1,homeIcao:'VTUQ',reportDate:TODAY,isToday:true,aircraft:[],
   fuel:{tf:9710,tf1:9710,tf2:0,airports:[],airportTotal:0,drumsFull:18,drumsEmpty:5,diesel:0,gasoline:0},drums:[{location:'หน่วยบินฯ',full:18,empty:5,atUnit:true,bpp:'',point:''}]},
  {unit:'หน่วยบินตำรวจหัวหิน',short:'หัวหิน',squadron:'ฝูง 1',lat:12.6,lng:99.9,homeIcao:'VTPH',reportDate:TODAY,isToday:true,aircraft:[],
   fuel:{tf:550,tf1:550,tf2:0,airports:[],airportTotal:0,drumsFull:94,drumsEmpty:10,diesel:340,gasoline:0},
   drums:[{location:'หน่วยบินฯ',full:60,empty:5,atUnit:true,bpp:'',point:''},{location:'กก.ตชด.14',full:20,empty:3,atUnit:false,bpp:'14',point:''},{location:'ร้อย ตชด.144',full:14,empty:2,atUnit:false,bpp:'144',point:''}]},
  /* v4.9.12 b4: หน่วยมีรายงานแต่ยอด 0 ทุกอย่าง → ไม่อยู่ในชั้น JET A-1 */
  {unit:'หน่วยบินตำรวจอรัญประเทศ',short:'อรัญประเทศ',squadron:'ฝูง 2',lat:13.7,lng:102.5,homeIcao:'',reportDate:TODAY,isToday:true,aircraft:[],
   fuel:{tf:0,tf1:0,tf2:0,airports:[],airportTotal:0,drumsFull:0,drumsEmpty:12,diesel:500,gasoline:0},drums:[{location:'หน่วยบินฯ',full:0,empty:12,atUnit:true,bpp:'',point:''}]}],
 airports:{VTCC:{icao:'VTCC',liters:70612,sources:[{unit:'เชียงใหม่',name:'สนามบินเชียงใหม่',liters:70612,reportDate:TODAY}]},
  VTSB:{icao:'VTSB',liters:57508,sources:[{unit:'สุราษฎร์ธานี',name:'สนามบินสุราษฯ',liters:57508,reportDate:YDAY}]},
  VTSM:{icao:'VTSM',liters:0,sources:[{unit:'สุราษฎร์ธานี',name:'สนามบินสมุย',liters:0,reportDate:TODAY}]}},
 bpp:{'334':{bpp:'334',full:15,empty:20,sources:[{unit:'เชียงใหม่',location:'ตชด.334 แม่อาย',full:15,empty:20,reportDate:TODAY}]},
  '14':{bpp:'14',full:20,empty:3,sources:[{unit:'หัวหิน',location:'กก.ตชด.14',full:20,empty:3,reportDate:TODAY}]},
  '117':{bpp:'117',full:9,empty:4,sources:[{unit:'จันทบุรี',location:'ตชด.117',full:9,empty:4,reportDate:TODAY}]},
  '144':{bpp:'144',full:14,empty:2,sources:[{unit:'หัวหิน',location:'ร้อย ตชด.144',full:14,empty:2,reportDate:TODAY}]},
  '13':{bpp:'13',full:0,empty:6,sources:[{unit:'ส่วนกลาง',location:'ตชด.13',full:0,empty:6,reportDate:TODAY}]}},
 points:{'สภ.อมก๋อย':{point:'สภ.อมก๋อย',full:14,empty:20,sources:[{unit:'เชียงใหม่',location:'สภ.อมก๋อย',full:14,empty:20,reportDate:TODAY}]},
  'ศฝร.5ลำปาง':{point:'ศฝร.5ลำปาง',full:0,empty:4,sources:[{unit:'เชียงใหม่',location:'ศฝร.5ลำปาง',full:0,empty:4,reportDate:TODAY}]}}};
const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const reqs=[];
async function ctxOf(b,mode,init){const c=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:UA});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await c.route(/script\.google\.com\/macros\/s\/AKfycbybyiMuwC/,r=>{const q=r.request();reqs.push({u:q.url(),m:q.method(),h:q.headers()});
  if(mode.v==='off')return r.abort();return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(FIX)})});
 if(init)await c.addInitScript(init);return c}
async function open(p,cat,nm){return p.evaluate(([cat,nm])=>{const i=DB[cat].findIndex(q=>q.n===nm||q.c===nm);if(i<0)return{miss:nm};const q=DB[cat][i];const cb=$("c_"+cat);if(cb)cb.checked=true;
 M.z=9;M.cx=q.lo;M.cy=q.la;M.pop={c:cat,i};$("pop").dataset.k="";drawMap(true);return{i}},[cat,nm])}
const box=p=>p.evaluate(()=>{const pe=$("pop"),f=pe.querySelector('.pjf');if(!f)return{none:true,vis:!pe.hidden};const bars=[...pe.querySelectorAll(':scope>.bar')];
 return{txt:f.innerText.replace(/\s+/g,' '),stale:f.classList.contains('stale'),beforeBar:!!bars.length&&!!(f.compareDocumentPosition(bars[bars.length-1])&Node.DOCUMENT_POSITION_FOLLOWING),off:!!f.querySelector('.pjt.off'),ok:f.querySelectorAll('.pjac i.ok').length,ng:f.querySelectorAll('.pjac i.ng').length}});
(async()=>{const b=await chromium.launch();const errs=[];const mode={v:'on'};
 const c=await ctxOf(b,mode);const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8792/index.html');for(let k=0;k<40;k++){await W(250);if(await p.evaluate(()=>!!(window.PJWT&&PJWT.PJ.j)))break}
 /* T1 ดึงตอนเปิดแอป: GET ธรรมดา ?api=fuel ไม่มี custom header · เก็บ localStorage */
 const r1=await p.evaluate(()=>({n:PJWT.PJ.n,ls:!!JSON.parse(localStorage.getItem('heliPjw')||'null'),url:PJWT.URL}));
 const q1=reqs[0]||{};const hk=Object.keys(q1.h||{}).filter(h=>/^x-|content-type|authorization/i.test(h));
 t('T1 ดึงตอนเปิดแอป GET ?api=fuel ไม่มี custom header + เก็บ heliPjw · URL = PJW Fuel API (ไม่ใช่ LINE webhook)',reqs.length===1&&q1.m==='GET'&&/\?api=fuel$/.test(q1.u)&&!hk.length&&r1.ls&&r1.n===1&&/AKfycbybyiMuwC/.test(r1.url),{n:reqs.length,m:q1.m,u:q1.u,hk,r1});
 const src=fs.readFileSync(path.join(ROOT,APP),'utf8');
 const EX=[...new Set(src.match(/script\.google\.com\/macros\/s\/[\w-]+\/exec/g)||[])];t('T1 b URL Apps Script ในแอปมีแค่ 3 ตัวที่รู้จัก (METAR proxy, ตัวกลางเดิม, PJW Fuel API) (ไม่มี URL LINE webhook ของ ปจว)',EX.length===3&&EX.some(u=>/AKfycbybyiMuwC/.test(u))&&EX.every(u=>/AKfycbybyiMuwC|AKfycbzJD05|AKfycbxraYPm/.test(u)),EX);
 /* T2 Tpadแม่แตง → เชียงใหม่ */
 await open(p,'TP','Tpadแม่แตง');await W(500);const b2=await box(p);
 t('T2 Tpadแม่แตง = เชียงใหม่: หัว "⛽ JET A-1 (ปจว)", ข้อมูล ณ วันนี้, ถังลอย (T/F) 17,440 (T/F 1/2), สนามบิน 70,612 VTCC, ถังที่หน่วย 96/90 · v4.9.12 b4 ไม่มีดีเซล/เบนซิน/สถานภาพ ฮ. · กรอบก่อนแถบปุ่ม, ไม่สีเทา',
  !b2.none&&!b2.stale&&b2.beforeBar&&/⛽ JET A-1 \(ปจว\)/.test(b2.txt)&&/ข้อมูล ณ/.test(b2.txt)&&/ถังลอย \(T\/F\) 17,440 ล\./.test(b2.txt)&&/T\/F 1: 9,070 · T\/F 2: 8,370/.test(b2.txt)&&/สนามบิน 70,612 ล\./.test(b2.txt)&&/VTCC/.test(b2.txt)&&/เต็ม 96 · เปล่า 90 ถัง/.test(b2.txt)&&!/ดีเซล|เบนซิน|สถานภาพ|ใช้ราชการ|Bell/.test(b2.txt)&&b2.ok===0&&b2.ng===0&&!/165/.test(b2.txt),b2);
 if(process.env.SHOT)await p.screenshot({path:'/tmp/t4912_unit.png'});
 /* T3 Tpad = ส่วนกลาง (ไม่มีรายงานน้ำมัน → แสดงสถานภาพ ฮ. เท่านั้น ไม่นับ บ.) · แม่ริม ไม่แสดง · โคราช → นครราชสีมา */
 await open(p,'TP','Tpad');await W(400);const b3=await box(p);
 await open(p,'TP','Tpadแม่ริม');await W(400);const b3b=await box(p);
 await open(p,'TP','Tpadโคราช');await W(400);const b3c=await box(p);
 await open(p,'TP','Tpadเชียงราย');await W(400);const b3d=await box(p);
 t('T3 v4.9.12 b4: Tpad = ส่วนกลาง (ไม่มีรายงานเชื้อเพลิง) = ไม่แสดงกรอบ · Tpadแม่ริม ไม่แสดง · Tpadโคราช = นครราชสีมา 9,710 · Tpadเชียงราย (ไม่มีใน JSON) ไม่แสดง',
  b3.none&&b3.vis&&b3b.none&&!b3c.none&&/9,710/.test(b3c.txt)&&/เต็ม 18 · เปล่า 5/.test(b3c.txt)&&b3d.none,{b3,b3b,b3c,b3d});
 /* T4 สุราษฎร์ (รายงานเมื่อวาน) สีเทา + ข้อมูลล่าสุด · 2 สนามบินแยก ไม่มีบรรทัดถังที่หน่วย */
 await open(p,'TP','Tpadสุราษฏร์');await W(400);const b4=await box(p);
 const g4=await p.evaluate(()=>getComputedStyle(document.querySelector('#pop .pjf .pjr>b')).color);
 t('T4 Tpadสุราษฏร์ รายงานเมื่อวาน: สีเทา + "ข้อมูลล่าสุด" · สนามบิน 66,508 (VTSB 57,508 · VTSM 9,000) · ไม่มีถังที่หน่วย',
  b4.stale&&/ข้อมูลล่าสุด/.test(b4.txt)&&/66,508/.test(b4.txt)&&/VTSB/.test(b4.txt)&&/9,000/.test(b4.txt)&&!/ที่หน่วย/.test(b4.txt)&&g4==='rgb(138, 148, 158)',{b4,g4});
 /* T5 สนามบิน */
 await open(p,'AP','VTCC');await W(400);const b5=await box(p);await open(p,'AP','VTBD');await W(400);const b5b=await box(p);
 t('T5 สนามบิน VTCC = JET A-1 70,612 ล. รายงานโดย หน่วยบินฯ เชียงใหม่ · VTBD ไม่มีใน airports = ไม่แสดง',!b5.none&&/JET A-1 ที่สนามบิน/.test(b5.txt)&&/70,612/.test(b5.txt)&&/รายงานโดย หน่วยบินฯ เชียงใหม่/.test(b5.txt)&&b5.beforeBar&&b5b.none,{b5,b5b});
 /* T6 ตชด. */
 const o6={};for(const n of['334แม่อาย','144หนองหญ้าปล้อง','144โป่งลึก','14ประจวบ','13 พนมทวน','117ตราด']){await open(p,'BP',n);await W(300);o6[n]=await box(p)}
 const k6=await p.evaluate(()=>['334แม่อาย','144หนองหญ้าปล้อง','144โป่งลึก','14ประจวบ','13 พนมทวน','กฝ5แม่แตง'].map(PJWT.bppNo));
 t('T6 ตชด.: 334แม่อาย 15/20 ฝากโดย เชียงใหม่ · 144หนองหญ้าปล้อง = bpp 144 · 144โป่งลึก ไม่แสดง · 14ประจวบ = bpp 14 (ไม่ใช่ 144) · 13 พนมทวน = bpp 13 ถังเต็ม 0 (กล่องยังแสดง) · 117ตราด (v4.9.12 b2) = bpp 117',
  /เต็ม 15 · เปล่า 20 ถัง/.test(o6['334แม่อาย'].txt)&&/ฝากโดย หน่วยบินฯ เชียงใหม่/.test(o6['334แม่อาย'].txt)&&/เต็ม 14 · เปล่า 2/.test(o6['144หนองหญ้าปล้อง'].txt)&&o6['144โป่งลึก'].none&&/เต็ม 20 · เปล่า 3/.test(o6['14ประจวบ'].txt)&&/เต็ม 0 · เปล่า 6/.test(o6['13 พนมทวน'].txt)&&/เต็ม 9 · เปล่า 4/.test(o6['117ตราด'].txt)&&JSON.stringify(k6)==='["334","144","","14","13",""]',{o6,k6});
 /* T7 จุดอื่น (points) */
 await open(p,'PT','สภ.อมก๋อย');await W(300);const b7=await box(p);await open(p,'PT','ฐานป่าเด็ง');await W(300);const b7b=await box(p);
 t('T7 จุด Point "สภ.อมก๋อย" = points ถัง 14/20 · ฐานป่าเด็ง ไม่มีใน points = ไม่แสดง',!b7.none&&/เต็ม 14 · เปล่า 20 ถัง/.test(b7.txt)&&b7b.none,{b7,b7b});
 /* T8 ⟳ ดึงใหม่ กล่องไม่ปิด */
 await open(p,'TP','Tpadแม่แตง');await W(400);const n0=reqs.length;await p.click('#pop .pjf [data-pjr]');await W(800);
 const b8=await p.evaluate(()=>({vis:!$("pop").hidden,pop:!!M.pop,f:!!document.querySelector('#pop .pjf'),n:PJWT.PJ.n}));
 t('T8 กด ⟳ = ดึงใหม่ 1 ครั้ง กล่องจุดยังเปิด กรอบยังอยู่',reqs.length===n0+1&&b8.vis&&b8.pop&&b8.f,{n0,n:reqs.length,b8});
 /* T9 ทุก 30 นาที: ยังไม่ครบไม่ดึง · ครบแล้วดึง */
 const r9=await p.evaluate(async()=>{const a=PJWT.PJ.n;await PJWT.pull(false);const b=PJWT.PJ.n;PJWT.PJ.at=Date.now()-PJWT.EVERY-1000;await PJWT.pull(false);return{a,b,c:PJWT.PJ.n,ev:PJWT.EVERY}});
 t('T9 อัตโนมัติทุก 30 นาที: ยังไม่ครบ = ไม่ดึง · เกิน 30 นาที = ดึง',r9.b===r9.a&&r9.c===r9.a+1&&r9.ev===1800000,r9);
 /* T10 ดึงไม่ได้ (ออฟไลน์) ใช้ข้อมูลเดิม + ป้ายออฟไลน์ */
 mode.v='off';await p.evaluate(async()=>{await PJWT.pull(true)});await W(300);const b10=await box(p);
 t('T10 ดึงไม่สำเร็จ = ใช้ข้อมูลที่เก็บไว้ + "ออฟไลน์ — ดึงล่าสุด hh:mm น."',!b10.none&&b10.off&&/ออฟไลน์ — ดึงล่าสุด \d\d:\d\d น\./.test(b10.txt)&&/17,440/.test(b10.txt),b10);
 /* T11 โหมดบิน: กรอบอยู่ในกล่องที่มองเห็น */
 mode.v='on';await p.evaluate(async()=>{await PJWT.pull(true);if(!mp.classList.contains('fly'))flyOn()});await W(600);await open(p,'TP','Tpadแม่แตง');await W(800);
 const b11=await p.evaluate(()=>{const f=document.querySelector('#pop .pjf');if(!f)return{none:1};const r=f.getBoundingClientRect(),pr=$("pop").getBoundingClientRect();return{fly:mp.classList.contains('fly'),w:r.width,h:r.height,inPop:r.left>=pr.left-1&&r.right<=pr.right+1,top:pr.top}});
 if(process.env.SHOT)await p.screenshot({path:'/tmp/t4912_fly.png'});
 t('T11 โหมดบิน (iPad): กรอบเชื้อเพลิงแสดงในกล่องจุด',b11.fly&&b11.w>200&&b11.h>80&&b11.inPop,b11);
 /* T12 ธีมมืด: ตัวเลขอ่านได้ (ไม่ใช่สีดำบนพื้นมืด) */
 await p.evaluate(()=>{document.documentElement.setAttribute('data-theme','dark')});await open(p,'AP','VTCC');await W(400);
 const c12=await p.evaluate(()=>getComputedStyle(document.querySelector('#pop .pjf .pjr>b')).color);
 t('T12 ธีมมืด: ตัวเลขใช้สี --ink (สว่าง)',c12==='rgb(230, 238, 244)',c12);
 await p.evaluate(()=>document.documentElement.removeAttribute('data-theme'));
 await c.close();
 /* T13 เปิดแอปออฟไลน์ด้วยข้อมูลในเครื่อง */
 mode.v='off';const AT=Date.now()-3600e3;
 const c2=await ctxOf(b,mode,`try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('heliPjw',JSON.stringify({at:${AT},j:${JSON.stringify(FIX)}}))}}catch(e){}`);
 const p2=await c2.newPage();p2.on('pageerror',e=>errs.push(String(e)));await p2.goto('http://localhost:8792/index.html');
 for(let k=0;k<40;k++){await W(250);if(await p2.evaluate(()=>!!(window.PJWT&&PJWT.PJ.n&&!PJWT.PJ.busy)))break}
 await open(p2,'BP','334แม่อาย');await W(500);const b13=await box(p2);
 const hh=new Date(AT),z=n=>String(n).padStart(2,'0');
 t('T13 เปิดแอปออฟไลน์: ใช้ข้อมูลในเครื่อง + "ออฟไลน์ — ดึงล่าสุด" เวลาที่เก็บ',!b13.none&&b13.off&&b13.txt.includes('ออฟไลน์ — ดึงล่าสุด '+z(hh.getHours())+':'+z(hh.getMinutes())),b13);
 await c2.close();
 /* T14 ไม่มีข้อมูลเลย + ดึงไม่ได้ = ไม่แสดงกรอบ ไม่ error */
 const c3=await ctxOf(b,mode);const p3=await c3.newPage();p3.on('pageerror',e=>errs.push(String(e)));await p3.goto('http://localhost:8792/index.html');
 for(let k=0;k<40;k++){await W(250);if(await p3.evaluate(()=>!!(window.PJWT&&PJWT.PJ.n&&!PJWT.PJ.busy)))break}
 await open(p3,'TP','Tpadแม่แตง');await W(500);const b14=await box(p3);
 t('T14 ไม่มีข้อมูลในเครื่อง + ดึงไม่ได้ = ไม่แสดงกรอบ (กล่องจุดยังเปิดได้)',b14.none&&b14.vis,b14);
 await c3.close();
 /* ===== v4.9.12 b4: ชั้น "⛽ จุดเติม JET A-1" ===== */
 const SD=process.env.SHOTDIR||os.tmpdir();
 mode.v='on';const c4=await ctxOf(b,mode);const p4=await c4.newPage();p4.on('pageerror',e=>errs.push(String(e)));await p4.goto('http://localhost:8792/index.html');
 for(let k=0;k<40;k++){await W(250);if(await p4.evaluate(()=>!!(window.PJWT&&PJWT.PJ.j&&!PJWT.PJ.busy)))break}
/* แตะที่กลางไอคอนด้วยนิ้ว (ไม่ใช้ locator.tap เพราะกล่อง Aircraft/Summary ทับได้) */
 /* 24 ธ.ค. 2569: อ่านกรอบด้วย getBoundingClientRect (scrollIntoViewIfNeeded รอ "element is not stable" ไม่จบเมื่อแผนที่วาดซ้ำ) */
 const tapJet=async(pg,k)=>{let bb=null;for(let n=0;n<20&&!bb;n++){bb=await pg.evaluate(k=>{const e=document.querySelector(`#ov [data-jet="${k}"]`);if(!e)return null;const r=e.getBoundingClientRect();return r.width>0?{x:r.left,y:r.top,width:r.width,height:r.height}:null},k);if(!bb)await W(150)}await pg.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);
  /* v4.9.13 b7: หมวดอื่นยังแสดง — ถ้าไอคอนใกล้กันแอปแสดงรายการให้เลือก (พฤติกรรมเดิม) → เลือกจุดนี้ */
  await W(350);await pg.evaluate(k=>{const m=$("cmenu");if(!m||m.hidden)return;const[c,i]=k.split(":"),p=DB[c][+i],nm=p.c||p.n;const b=[...m.querySelectorAll("button")].find(x=>x.textContent.includes(" · "+nm));if(b)b.click()},k)};
 const view=pg=>pg.evaluate(()=>{M.pop=null;M.z=6;const q=wp(13.6,100.9,6);M.cx=q[0];M.cy=q[1];drawMap(false)});
 const st=pg=>pg.evaluate(()=>{const ov=$("ov"),J=[...ov.querySelectorAll('[data-jet]')];return{on:window.JETON,jc:$("jetc")&&$("jetc").checked,jf:$("jetf")&&$("jetf").checked,
  jet:J.length,poi:ov.querySelectorAll('[data-poi]:not([data-jet])').length,
  pk:[...ov.querySelectorAll('[data-poi]:not([data-jet])')].map(g=>g.dataset.poi),jk:J.map(g=>g.dataset.jet),
  dup:(()=>{const S=new Set(J.map(g=>g.dataset.jet));return [...ov.querySelectorAll('[data-poi]:not([data-jet])')].filter(g=>S.has(g.dataset.poi)).length})(),
  mld:(()=>{const S=new Set([...ov.querySelectorAll('text.jtl')].map(x=>x.textContent));return [...ov.querySelectorAll('text.ml')].filter(x=>S.has(x.textContent)).length})(),ls:localStorage.getItem('heliJetLay'),
  c:CATS.map(t=>t.k+':'+($("c_"+t.k).checked?1:0)).join(','),
  lab:[...ov.querySelectorAll('text.jtl')].map(x=>({t:x.textContent,st:x.classList.contains('st')})),
  stg:J.filter(g=>g.classList.contains('st')).map(g=>g.dataset.jet),
  gray:(()=>{const g=ov.querySelector('.jet.st .jb');return g?getComputedStyle(g).fill:''})(),org:(()=>{const g=ov.querySelector('.jet:not(.st) .jb');return g?getComputedStyle(g).fill:''})(),
  list:PJWT.jetList().map(o=>o.c+':'+(o.p.c&&o.c==='AP'?o.p.c:o.p.n))}});
 await view(p4);await W(300);const s17=await st(p4);
 t('T17 ชั้น JET A-1: เริ่มต้นปิด · มีช่องติ๊กใน #chips (jetc) และกล่อง LAYER #fp (jetf) · จุดหมวดปกติแสดง',s17.on===false&&s17.jc===false&&s17.jf===false&&s17.jet===0&&s17.poi>20,{on:s17.on,jc:s17.jc,jf:s17.jf,jet:s17.jet,poi:s17.poi});
 await p4.click('#jetc');await W(400);const s18=await st(p4);
 const want=['TP:Tpadแม่แตง','TP:Tpadสุราษฏร์','TP:Tpadโคราช','AP:VTCC','AP:VTSB','BP:334แม่อาย','BP:14ประจวบ','BP:117ตราด','BP:144หนองหญ้าปล้อง','PT:สภ.อมก๋อย'],no=['TP:Tpad','TP:Tpadอรัญ','TP:Tpadแม่ริม','AP:VTSM','AP:VTBD','BP:13 พนมทวน','BP:144โป่งลึก','PT:ศฝร.5ลำปาง'];
 t('T18 b7: ติ๊ก = หมวดอื่นยังแสดง (ทุกจุดเดิมที่ไม่มี JET A-1 ยังอยู่) · จุดยอด > 0 เป็นปั๊มแทนไอคอนเดิม ไม่มีไอคอน/ป้ายหมวดซ้อน · ยอด 0 (อรัญ T/F 0, VTSM 0 ล., ตชด.13 ถัง 0, ศฝร.5 ถัง 0) ไม่แสดง · ไอคอนบนแผนที่ = จำนวนในรายการ · ค่าหมวดเดิมไม่เปลี่ยน · จำใน heliJetLay',
  s18.on&&s18.jc&&s18.jf&&s18.dup===0&&s18.mld===0&&s18.poi>20&&s17.pk.filter(k=>!s18.jk.includes(k)).every(k=>s18.pk.includes(k))&&s18.poi===s17.pk.filter(k=>!s18.jk.includes(k)).length&&s17.pk.some(k=>s18.jk.includes(k))&&want.every(w=>s18.list.includes(w))&&no.every(w=>!s18.list.includes(w))&&s18.jet===s18.list.length&&s18.c===s17.c&&s18.ls==='1',{list:s18.list,jet:s18.jet,poi:s18.poi,poi17:s17.poi,dup:s18.dup,mld:s18.mld,cSame:s18.c===s17.c,ls:s18.ls});
 /* T18b b7: หมวดที่ปิดอยู่แต่มี JET A-1 → ยังมีปั๊ม + ชื่อ · ไม่มีไอคอนหมวดนั้น · ไม่แก้ค่าหมวด */
 await p4.evaluate(()=>{['AP','PT'].forEach(k=>{$("c_"+k).checked=false});drawMap(false)});await W(300);const s18b=await st(p4);
 t('T18b b7: ปิดหมวด Airport/Point แล้วจุดที่มี JET A-1 (VTCC, สภ.อมก๋อย) ยังเป็นปั๊ม + ชื่อ · ไม่มีไอคอน AP/PT อื่น · หมวดยังปิดตามผู้ใช้',
  s18b.jk.some(k=>/^AP:/.test(k))&&s18b.jk.some(k=>/^PT:/.test(k))&&s18b.lab.some(x=>x.t==='VTCC')&&s18b.lab.some(x=>x.t==='สภ.อมก๋อย')&&!s18b.pk.some(k=>/^(AP|PT):/.test(k))&&/AP:0/.test(s18b.c)&&/PT:0/.test(s18b.c)&&s18b.jet===s18.jet,{jk:s18b.jk,c:s18b.c});
 await p4.evaluate(()=>{['AP','PT'].forEach(k=>{$("c_"+k).checked=true});drawMap(false)});await W(200);
 /* v4.9.12 b5 (ผู้ใช้สั่ง): ป้ายบนแผนที่ = ชื่อจุดอย่างเดียว · ยอดยังคำนวณใน jetList (ใช้ในกล่องเมื่อแตะ) */
 const lb19=await p4.evaluate(()=>{const o={};PJWT.jetList().forEach(x=>{o[x.c==='AP'?x.p.c:x.p.n]=x.lab});return o});
 const nm19=s18.lab.map(x=>x.t);
 t('T19 b5: ป้ายบนแผนที่ = ชื่อจุดอย่างเดียว (ไม่มียอด ล./ถัง) · ยอดใน jetList ยังถูก (TP แยก T/F+สนามบิน, AP ลิตร, ตชด./จุดอื่น ถัง)',
  nm19.length===s18.list.length&&['Tpadแม่แตง','Tpadโคราช','Tpadสุราษฏร์','VTCC','117ตราด','สภ.อมก๋อย'].every(n=>nm19.includes(n))&&!nm19.some(x=>/ล\.|ถัง|\d,\d/.test(x))&&
  lb19['Tpadแม่แตง']==='17,440+70,612 ล. · เต็ม 96 ถัง'&&lb19['Tpadโคราช']==='9,710 ล. · เต็ม 18 ถัง'&&lb19['Tpadสุราษฏร์']==='12,000+66,508 ล.'&&lb19['VTCC']==='70,612 ล.'&&lb19['117ตราด']==='เต็ม 9 ถัง'&&lb19['สภ.อมก๋อย']==='เต็ม 14 ถัง',{nm19,lb19});
 t('T20 ข้อมูลเก่ากว่าวันนี้ (สุราษฎร์, VTSB) = ไอคอน/ป้ายสีเทา · ที่เหลือสีส้ม',s18.stg.length===2&&s18.stg.every(k=>/^(TP|AP):/.test(k))&&s18.lab.filter(x=>x.st).length===2&&s18.lab.filter(x=>x.st).every(x=>/^(Tpadสุราษฏร์|VTSB)$/.test(x.t))&&s18.gray==='rgb(138, 148, 158)'&&s18.org==='rgb(230, 81, 0)',{stg:s18.stg,gray:s18.gray,org:s18.org});
 /* T21 แตะไอคอน = กล่องข้อมูลจุดเดิม */
 const k21=await p4.evaluate(()=>{const i=DB.TP.findIndex(q=>q.n==='Tpadแม่แตง');M.z=8;/* ซูม 6 ไอคอนทับ VTCC → แอปแสดงรายการให้เลือก (พฤติกรรมเดิม) */const q=wp(DB.TP[i].la,DB.TP[i].lo,M.z);M.cx=q[0];M.cy=q[1];drawMap(false);return 'TP:'+i});await W(300);
 await tapJet(p4,k21);await W(600);const b21=await box(p4);const m21=await p4.evaluate(()=>M.pop&&M.pop.c+':'+M.pop.i);
 t('T21 แตะไอคอน ⛽ = เปิดกล่องข้อมูลจุดเดิม (popHtml + กรอบ JET A-1)',m21===k21&&!b21.none&&/17,440/.test(b21.txt),{k21,m21,b21});
 /* T22 Hide All ใน #chips ไม่ทำให้ช่อง JET ผิดสถานะ · เอาติ๊กออก = หมวดเดิมกลับมา */
 const c22=await p4.evaluate(()=>CATS.map(t=>t.k+':'+($("c_"+t.k).checked?1:0)).join(','));
 await p4.evaluate(()=>{const b=[...document.querySelectorAll('#chips button')].find(x=>x.dataset.all==='0');b.click()});await W(200);
 const h22=await p4.evaluate(()=>({on:window.JETON,jc:$("jetc").checked}));
 await p4.evaluate(()=>{CATS.forEach(t=>{const c=$("c_"+t.k);c.checked=['AP','TP','BP','RP','PT','MY','CU','MK'].includes(t.k)})});
 const c22b=await p4.evaluate(()=>CATS.map(t=>t.k+':'+($("c_"+t.k).checked?1:0)).join(','));
 await p4.click('#jetc');await view(p4);await W(300);const s22=await st(p4);
 t('T22 Hide All ไม่เปลี่ยนสถานะช่อง JET · เอาติ๊กออก = ไม่มีไอคอน ⛽, จุดหมวดเดิมกลับมา, ค่าหมวดเดิมคงอยู่, heliJetLay = 0',h22.on===true&&h22.jc===true&&!s22.on&&!s22.jc&&!s22.jf&&s22.jet===0&&s22.poi>20&&s22.dup===0&&s22.c===c22b&&s22.ls==='0',{h22,s22:{on:s22.on,jet:s22.jet,poi:s22.poi,ls:s22.ls},c22,c22b,c:s22.c});
 /* T23 โหมดบิน iPad: ช่องใน LAYER + ภาพหน้าจอ */
 await p4.evaluate(()=>{if(!mp.classList.contains('fly'))flyOn();macShow(false);sumShow(false)});await W(700);
 await p4.click('#flyT [data-fk="lay"]');await W(500);const f23=await p4.evaluate(()=>{const b=$("jetf"),r=b&&b.closest('label').getBoundingClientRect();return{fp:!$("fp").hidden,w:r?r.width:0,h:r?r.height:0}});
 await p4.locator('#jetf').click();await W(300);
 if(SD)await p4.screenshot({path:path.join(SD,'t4912_jet_layer_fly_ipad.png')});
 await p4.click('#fpx');await view(p4);await W(500);const s23=await st(p4);
 if(SD)await p4.screenshot({path:path.join(SD,'t4912_jet_fly_ipad.png')});
 const k23=await p4.evaluate(()=>{const i=DB.TP.findIndex(q=>q.n==='Tpadแม่แตง');M.z=8;const q=wp(DB.TP[i].la,DB.TP[i].lo,8);M.cx=q[0]+150;M.cy=q[1]+150;drawMap(false);return 'TP:'+i});await W(400);
 await tapJet(p4,k23);await W(700);const b23=await box(p4);
 if(SD)await p4.screenshot({path:path.join(SD,'t4912_jet_pop_fly_ipad.png')});
 t('T23 โหมดบิน iPad: ช่อง "⛽ จุดเติม JET A-1" ในกล่อง LAYER · ติ๊กแล้วปั๊มแสดง หมวดอื่นยังแสดง ไม่ซ้อน · แตะไอคอนเปิดกล่อง JET A-1',f23.fp&&f23.w>60&&f23.h>20&&s23.on&&s23.jet===s23.list.length&&s23.jet>=10&&s23.poi>0&&s23.dup===0&&!b23.none&&/⛽ JET A-1/.test(b23.txt)&&!/ดีเซล/.test(b23.txt),{f23,on:s23.on,jet:s23.jet,poi:s23.poi,b23});
 await c4.close();
 /* T24 PC โหมดบิน (flypc) */
 const c5=await b.newContext({viewport:{width:1440,height:900}});await c5.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await c5.route(/script\.google\.com\/macros\/s\/AKfycbybyiMuwC/,r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(FIX)}));
 const p5=await c5.newPage();p5.on('pageerror',e=>errs.push(String(e)));await p5.goto('http://localhost:8792/index.html?pcfly=1');
 for(let k=0;k<40;k++){await W(250);if(await p5.evaluate(()=>!!(window.PJWT&&PJWT.PJ.j&&!PJWT.PJ.busy)))break}
 await p5.evaluate(()=>{if(!mp.classList.contains('fly'))fsToggle();macShow(false);sumShow(false)});await W(800);
 await p5.click('#flyT [data-fk="lay"]');await W(400);const f24=await p5.evaluate(()=>{const b=$("jetf");return{pc:mp.classList.contains('flypc'),vis:!!(b&&b.closest('label').getBoundingClientRect().width)}});
 await p5.locator('#jetf').click();await W(300);await p5.click('#fpx');await view(p5);await W(500);const s24=await st(p5);
 if(SD)await p5.screenshot({path:path.join(SD,'t4912_jet_fly_pc.png')});
 t('T24 PC โหมดบิน: ช่องใน LAYER ใช้ได้ · ไอคอน = รายการ · หมวดอื่นยังแสดง ไม่ซ้อน',f24.pc&&f24.vis&&s24.on&&s24.jet===s24.list.length&&s24.jet>=10&&s24.poi>0&&s24.dup===0,{f24,on:s24.on,jet:s24.jet,poi:s24.poi});
 await c5.close();
 /* T25 ยังไม่มีข้อมูล ปจว เลย = toast + ไม่มีไอคอน */
 mode.v='off';const c6=await ctxOf(b,mode);const p6=await c6.newPage();p6.on('pageerror',e=>errs.push(String(e)));await p6.goto('http://localhost:8792/index.html');
 for(let k=0;k<40;k++){await W(250);if(await p6.evaluate(()=>!!(window.PJWT&&PJWT.PJ.n&&!PJWT.PJ.busy)))break}
 await p6.evaluate(()=>{toast.cap=[]});await p6.click('#jetc');await W(300);const s25=await st(p6);const tc=await p6.evaluate(()=>{const a=toast.cap;toast.cap=null;return a});
 t('T25 ยังไม่มีข้อมูล ปจว = toast "ยังไม่มีข้อมูล ปจว" + ไม่มีไอคอน (หมวดอื่นยังแสดง)',s25.on&&s25.jet===0&&s25.poi>20&&(tc||[]).includes('ยังไม่มีข้อมูล ปจว'),{s25:{on:s25.on,jet:s25.jet,poi:s25.poi},tc});
 await c6.close();
 /* T15 sw.js ไม่แคช script.google.com · เวอร์ชัน */
 const sw=fs.readFileSync(path.join(ROOT,'pwa','sw.js'),'utf8');const vm=require('vm');const sb={self:{addEventListener(){},location:{origin:'http://localhost'},registration:{}},caches:{},URL,console,fetch(){},Response:function(){},setTimeout,clearTimeout,AbortController};vm.createContext(sb);vm.runInContext(sw,sb);const isTile=sb.isTile||vm.runInContext('isTile',sb);
 const meta=(src.match(/name="tpad-build" content="([^"]+)"/)||[])[1],V=(sw.match(/VERSION = '([^']+)'/)||[])[1],BU=(sw.match(/BUILD = '([^']+)'/)||[])[1];
 let tl;try{tl=isTile(new URL('https://script.google.com/macros/s/x/exec?api=fuel'))}catch(e){tl='err '+e}
 t('T15 sw ไม่แคช Apps Script · meta tpad-build = VERSION-BUILD ของ sw',tl===false&&meta===V+'-'+BU,{tl,meta,V,BU});
 t('T16 ไม่มี error ในหน้า',errs.length===0,errs);
 await b.close();srv.close();console.log(`\n${pass} PASS / ${fail} FAIL`);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
