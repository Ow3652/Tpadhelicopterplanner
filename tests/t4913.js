// ทดสอบ Multi-Route — คำนวณน้ำมัน / W&B / Performance หลาย leg (v4.9.13, handoff "Multi-Route.md")
// Playwright/Chromium จำลอง iPad แนวตั้ง / iPhone / PC (ไม่ใช่เครื่องจริง) · ไม่ต่อเน็ตภายนอก (ตัดทุกคำขอที่ไม่ใช่ localhost)
// รัน: node tests/t4913.js (เปิดเซิร์ฟเวอร์ชั่วคราวพอร์ต 8793 เอง) · ตั้ง SHOT=1 เพื่อบันทึกภาพ (โฟลเดอร์ SHOTDIR หรือโฟลเดอร์ชั่วคราวของระบบ)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'mr-'));fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8793);
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':typeof x==='string'?x:JSON.stringify(x));ok?pass++:fail++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
const SD=process.env.SHOTDIR||os.tmpdir(),SHOT=!!process.env.SHOT||!!process.env.SHOTDIR;
const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const UAI='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
async function ctxOf(b,o){o=o||{};const c=await b.newContext(o.pc?{viewport:{width:1366,height:900}}:{viewport:o.vp||{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:o.ua||UA});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());return c}
const errs=[];
async function pageOf(c,q){const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));await p.goto('http://localhost:8793/index.html'+(q||''));await W(1800);return p}
/* เส้นทาง 5 จุด (DD.DDDD) + แบบ ฮ. + GS/ff */
const RT=[["VTBD","13.912","100.607"],["AAA","14.5","100.9"],["BBB","15.2","101.2"],["CCC","15.9","101.0"],["VTCC","18.77","98.96"]];
async function setup(p,o){return p.evaluate(o=>{const H=HELIS.findIndex(h=>h.n===o.heli);const hs=$("heli");hs.value=H<0?"c":String(H);hs.dispatchEvent(new Event("change",{bubbles:true}));
 /* ตั้งค่าโดยไม่ยิง event: ตัวจัดการ input ของ #ff/#unit เปลี่ยน ฮ. เป็น "กำหนดเอง" */$("unit").value=o.unit;$("ff").value=o.ff;$("gs").value=o.gs;$("res").value=o.res==null?30:o.res;
 if(o.tof!=null&&!$("tof").readOnly){$("tof").value=o.tof;$("tof").dispatchEvent(new Event("input",{bubbles:true}))}
 $("fmt").value="dd";prevFmt="dd";pts.length=0;(o.rt||[]).forEach(x=>pts.push({name:x[0],lat:x[1],lon:x[2]}));drawPts();calc();
 if(!mp.classList.contains('fly')&&!o.nofly)flyOn();try{macShow(false);sumShow(false)}catch(e){}return calcData.valid.length},o)}
const mr=p=>p.evaluate(()=>{const R=MRT.compute();return R&&{k:R.k,u:R.u,ff:R.ff,gs:R.gs,rsv:R.rsv,legs:R.legs.map(o=>({a:o.G.a,b:o.G.b,d:o.G.d,tf:o.tf,dl:o.dl,up:o.up,bF:o.bF,bD:o.bD,burn:o.burn,toA:o.toA,ldA:o.ldA,tow:o.tow,ldw:o.ldw,cg:o.cg,ldcg:o.ldcg,zfw:o.zfw,pm:o.pm,st:o.st,msg:o.msg,pax:o.pax,toRow:o.toRow,ldRow:o.ldRow,hpS:o.hpS,oaS:o.oaS,hp:o.E&&o.E.hp,hpSrc:o.hpSrc,fok:o.fok}))}});
const clk=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));return true},sel);
const legOf=(p,i)=>p.evaluate(i=>{MRT.MR.leg=i;MRT.render();return true},i);
const setIn=(p,sel,v)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e)return false;e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));return true},[sel,v]);
const hmm=h=>{const m=Math.round(h*60);return Math.floor(m/60)+":"+String(m%60).padStart(2,"0")};
const n0=v=>Math.round(v).toLocaleString("en-US");
(async()=>{const b=await chromium.launch();
 /* ===== iPad แนวตั้ง · H155 ===== */
 const c=await ctxOf(b);const p=await pageOf(c);
 await p.evaluate(()=>{localStorage.removeItem("heliMulti")});
 /* T1 ทางเข้า: Route › Multi-Route · < 2 จุด = toast ไม่เปิด */
 await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:[RT[0]]});await W(300);
 await p.evaluate(()=>{toast.cap=[];const o=toast;window.__tc=[];window.toast=function(m){window.__tc.push(m);return o.apply(this,arguments)}});
 await p.tap('#flyT [data-fk="rrt"]');await W(300);const r1a=await p.evaluate(()=>({b:[...document.querySelectorAll('#flyPk [data-pr]')].map(x=>x.textContent.trim())}));
 await clk(p,'#flyPk [data-pr="mr"]');await W(300);const r1b=await p.evaluate(()=>({open:!$("flyMr").hidden,tc:window.__tc.slice(),pk:$("flyPk").hidden}));
 await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await W(300);
 await p.tap('#flyT [data-fk="rrt"]');await W(300);await p.tap('#flyPk [data-pr="mr"]');await W(400);
 const r1c=await p.evaluate(()=>{const w=$("flyMr");return{open:!w.hidden,cls:w.className,foh:!!w.querySelector('.foh'),txt:w.innerText}});
 t('T1 Route › 🧮 Multi-Route (ปุ่มที่ 6 ก่อน Clear) · เส้นทาง < 2 จุด = toast ไม่เปิด · ≥ 2 จุด = หน้าต่าง .flyo.flyw (ลากหัวได้) ธีมดำ + ข้อความ "ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ RFM"',
  r1a.b.length===7&&/Multi-Route/.test(r1a.b[5])&&/Clear/.test(r1a.b[6])&&!r1b.open&&r1b.tc.some(m=>/อย่างน้อย 2 จุด/.test(m))&&r1c.open&&/flyo/.test(r1c.cls)&&/flyw/.test(r1c.cls)&&r1c.foh&&/ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ RFM/.test(r1c.txt),{r1a,r1b,open:r1c.open});
 /* T2 ป้าย Take-off / - / Land · จุดแรก/สุดท้ายแตะไม่ได้ · จุดกลางสลับ */
 const lab=()=>p.evaluate(()=>[...document.querySelectorAll('#flyMr .mrp')].map(e=>({t:e.querySelector('.mrt').textContent,tap:e.hasAttribute('data-mrp'),s:!!e.querySelector('.mrs')})));
 const l0=await lab();const tapRow=async i=>{const el=p.locator(`#flyMr .mrp >> nth=${i}`);await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await W(250)};
 await tapRow(0);await tapRow(4);const l1=await lab();await tapRow(2);const l2=await lab();const n2=(await mr(p)).legs.length;await tapRow(2);const l3=await lab();await tapRow(2);await tapRow(1);const l4=await lab();const n4=(await mr(p)).legs.length;
 t('T2 จุดแรก = Take-off จุดสุดท้าย = Land (แตะไม่ได้) · จุดกลางเริ่ม "-" แตะ = Land แตะอีก = "-" · นับ legs ถูก (2 / 3)',
  l0.map(x=>x.t).join()==='Take-off,-,-,-,Land'&&!l0[0].tap&&!l0[4].tap&&l0[1].tap&&l1.map(x=>x.t).join()==='Take-off,-,-,-,Land'&&l2.map(x=>x.t).join()==='Take-off,-,Land,-,Land'&&n2===2&&l3.map(x=>x.t).join()==='Take-off,-,-,-,Land'&&l4.map(x=>x.t).join()==='Take-off,Land,Land,-,Land'&&n4===3,{l0:l0.map(x=>x.t),l2:l2.map(x=>x.t),n2,l4:l4.map(x=>x.t),n4});
 await tapRow(1);/* เหลือ Land ที่ BBB (index 2) → 2 legs */
 /* T3 แถว Land = ยอดรวม leg · แถว - และ Take-off ว่าง · ไม่มี Delay ไม่มีวงเล็บ · iPad บรรทัดเดียว */
 const r3=await p.evaluate(()=>{const L=calcData.legs,rows=[...document.querySelectorAll('#flyMr .mrp')];const s2=rows[2].querySelector('.mrs'),s4=rows[4].querySelector('.mrs');const sp=s2?[...s2.children]:[];
  return{d1:L[0].d+L[1].d,d2:L[2].d+L[3].d,t2:s2&&s2.textContent.replace(/\s+/g,' '),t4:s4&&s4.textContent.replace(/\s+/g,' '),empty:[0,1,3].every(i=>!rows[i].querySelector('.mrs')),one:sp.length===2&&sp[0].offsetTop===sp[1].offsetTop,
   y:[...s2.querySelectorAll('.y')].map(e=>getComputedStyle(e).color),sum:document.querySelector('#flyMr .mrsum').textContent}});
 const x1=r3.d1/140,x2=r3.d2/140;
 const e2=`${n0(r3.d1)} NM ${hmm(x1)} hr. = ${hmm(x1)} hr, Fuel ${n0(x1*350)} kg = ${n0(x1*350)} kg`,e4=`${n0(r3.d2)} NM ${hmm(x2)} hr. = ${hmm(x2)} hr, Fuel ${n0(x2*350)} kg = ${n0(x2*350)} kg`;
 t('T3 แถว Land = ระยะ/เวลา/Fuel รวมทั้ง leg (ไม่มี Delay = ไม่มีวงเล็บ "'+e2+'") · Take-off/- ว่าง · ตัวเลขหลัง = สีเหลือง · iPad แนวตั้งบรรทัดเดียว · "2 legs · GS 140 kt · ff 350 kg/hr"',
  r3.t2===e2&&r3.t4===e4&&r3.empty&&r3.one&&r3.y.length===2&&r3.y.every(c=>c==='rgb(255, 213, 79)')&&/^2 legs · GS 140 kt · ff 350 kg\/hr/.test(r3.sum),{r3,e2,e4});
 if(SHOT)await p.screenshot({path:path.join(SD,'t4913_1_points.png')});
 /* T4 H155 Leg 1 = Fuel A/B ของ W&B · ผลตรงกับ H155CALC.calc ของหน้าต่าง W&B เดิม (ป้อนค่าเดียวกัน) */
 await p.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;S.ss={pl:80,pr:80,d1:80,d3a:75};S.cg=50;S.hp=1000;S.oat=30;S.wt="oge";h155Render()});await W(300);
 await legOf(p,0);await setIn(p,'#flyMr [data-mri="hp"]','1000');await setIn(p,'#flyMr [data-mri="oat"]','30');await W(200);
 const m4=await mr(p);const w4=await p.evaluate(()=>{const c=H155CALC.calc(H155CALC.state());return{tow:c.tow,cg:c.cg,d:c.d,zfw:c.zfw,fuel:c.fuel}});const L40=m4.legs[0];
 const ldE=700-L40.burn;
 t('T4 H155 Leg 1: T/O fuel = Fuel A+B ของ W&B (700) · ZFW/TOW/CG/Margin ตรงกับ H155CALC ของหน้าต่าง W&B เดิม · LDG fuel = 700 − burn · Pax 2',
  L40.toA===700&&Math.abs(L40.tow-w4.tow)<1e-6&&Math.abs(L40.cg-w4.cg)<1e-9&&Math.abs(L40.pm+w4.d)<1e-6&&Math.abs(L40.zfw-w4.zfw)<1e-6&&Math.abs(L40.ldA-ldE)<1e-6&&L40.pax===2,{L40,w4});
 /* H155 landing: ปัดลงแถวตาราง (A/B ตามสัดส่วน) + แสดงค่าจริง */
 const r4b=await p.evaluate(()=>document.querySelector('#flyMr .mrres').innerText.replace(/\s+/g,' '));
 const ra=300/700,expA=[0,50,75,100,125,150,175,200,225,250,275,300,325,350,375,400,425,450,456].filter(x=>x<=ldE*ra+1e-9).pop(),expB=[0,50,75,100,125,150,175,200,225,250,275,300,325,350,375,400,425,450,456,475,500,525,550,556].filter(x=>x<=ldE*(1-ra)+1e-9).pop();
 t('T4 b H155 Landing fuel "เหลือจริง '+n0(ldE)+' kg · ใช้แถว '+(expA+expB)+' (A '+expA+' + B '+expB+')" (ปัดลงหาแถว ไม่เฉลี่ย) · LDG W = ZFW + แถว',
  r4b.includes(`เหลือจริง ${n0(ldE)} kg · ใช้แถว ${expA+expB} (A ${expA} + B ${expB})`)&&Math.abs(L40.ldRow-(expA+expB))<1e-9&&Math.abs(L40.ldw-(L40.zfw+expA+expB))<1e-6,{r4b:r4b.slice(0,400)});
 if(SHOT){await p.screenshot({path:path.join(SD,'t4913_3_leg1_h155.png')})}
 /* T5 H155 Leg 2: A/B ยังไม่เลือก = "–" → T/O W/CG "-" + CHECK · ข้อความ "ยอดรวมที่คำนวณได้ควรเป็น" · เลือก A/B → คำนวณได้ */
 await legOf(p,1);const r5a=await p.evaluate(()=>({fa:document.querySelector('#flyMr [data-mrf="fa"]').value,hint:document.querySelector('#flyMr .mrsec').innerText.replace(/\s+/g,' ')}));const m5a=await mr(p);
 await setIn(p,'#flyMr [data-mrf="fa"]','200');await setIn(p,'#flyMr [data-mrf="fb"]','250');await W(200);const m5b=await mr(p);
 const ex5=await p.evaluate(()=>{const S=JSON.parse(JSON.stringify(H155CALC.state()));const R=MRT.compute(),o=R.legs[1];Object.assign(S,{fa:200,fb:250,hp:o.hpS,oat:o.oaS});const c=H155CALC.calc(S);return{tow:c.tow,cg:c.cg}});
 t('T5 H155 Leg 2: A/B เริ่ม "–" → T/O W "-" + ข้อความ "เลือก Fuel A / Fuel B" + ข้อความ "ยอดรวมที่คำนวณได้ควรเป็น '+n0(m5a.legs[1].toA)+' kg" (= ลง leg 1) · เลือก A 200 / B 250 → T/O fuel 450, TOW/CG ตรง H155CALC',
  r5a.fa==='0'&&!isFinite(m5a.legs[1].tow)&&m5a.legs[1].st!=='ok'&&m5a.legs[1].msg.some(x=>/เลือก Fuel A \/ Fuel B/.test(x[1]))&&r5a.hint.includes('ยอดรวมที่คำนวณได้ควรเป็น '+n0(m5a.legs[0].ldA)+' kg')&&m5b.legs[1].toA===450&&Math.abs(m5b.legs[1].tow-ex5.tow)<1e-6&&Math.abs(m5b.legs[1].cg-ex5.cg)<1e-9,{a:m5a.legs[1].st,b:m5b.legs[1].toA,ex5});
 /* T6 ผู้โดยสารคัดลอกจาก leg ก่อน · แก้ leg 2 ไม่กระทบ leg 1 · หน้าต่าง W&B หลักไม่เปลี่ยน */
 await legOf(p,0);await clk(p,'#flyMr [data-seat="d2"]');await W(200);const m6a=await mr(p);
 await legOf(p,1);await clk(p,'#flyMr [data-seat="d4a"]');await W(200);const m6b=await mr(p);const w6=await p.evaluate(()=>Object.keys(H155CALC.state().ss).filter(k=>+H155CALC.state().ss[k]>0).sort().join());
 t('T6 ผู้โดยสาร: แตะที่นั่ง Leg 1 (+D2) → Leg 2 คัดลอกตาม (Pax 3/3) · แตะ Leg 2 (+D4) → Leg 2 = 4, Leg 1 คง 3 · หน้าต่าง W&B หลักคงเดิม (d1,d3a,pl,pr)',
  m6a.legs[0].pax===3&&m6a.legs[1].pax===3&&m6b.legs[0].pax===3&&m6b.legs[1].pax===4&&w6==='d1,d3a,pl,pr',{p6a:[m6a.legs[0].pax,m6a.legs[1].pax],p6b:[m6b.legs[0].pax,m6b.legs[1].pax],w6});
 /* T7 Delay 10 นาที: เผาผลาญเพิ่ม ff/6 · แถว Land มีวงเล็บสีเทา · ปุ่ม ± ทีละ 5 */
 await legOf(p,0);await clk(p,'#flyMr [data-mrd="dl"][data-d="5"]');await W(100);await clk(p,'#flyMr [data-mrd="dl"][data-d="5"]');await W(200);const m7=await mr(p);
 await clk(p,'#flyMr [data-mrback]');await W(300);
 const r7=await p.evaluate(()=>{const s=document.querySelectorAll('#flyMr .mrp')[2].querySelector('.mrs');return{t:s.textContent.replace(/\s+/g,' '),g:[...s.querySelectorAll('.g')].map(e=>getComputedStyle(e).color),card:document.querySelector('#flyMr [data-mrleg="0"] .c2').textContent}});
 const L7=m7.legs[0],x7=L7.tf;
 const e7=`${n0(L7.d)} NM ${hmm(x7)} hr. (+ 0:10 hr) = ${hmm(x7+10/60)} hr, Fuel ${n0(x7*350)} kg (+ ${n0(350/6)} kg) = ${n0(x7*350+350/6)} kg`;
 t('T7 Delay 10 นาที (± ทีละ 5): เผาผลาญเพิ่ม = ff/6 ('+n0(350/6)+' kg) · แถว Land "'+e7+'" (วงเล็บสีเทา) · การ์ด "+0:10" · LDG fuel ลดลงตาม',
  L7.dl===10&&Math.abs(L7.bD-350/6)<1e-9&&Math.abs(L7.burn-(L7.bF+350/6))<1e-9&&Math.abs(L7.ldA-(700-L7.burn))<1e-6&&r7.t===e7&&r7.g.length===2&&r7.g.every(c=>c==='rgb(154, 154, 154)')&&/\+0:10/.test(r7.card),{L7:{dl:L7.dl,bD:L7.bD},r7,e7});
 /* T8 Uplift + ลิตร (ρ จาก Converter) · การ์ด "เติม +300 kg (375 ล.) → …" */
 await legOf(p,1);await setIn(p,'#flyMr [data-mri="up"]','300');await W(200);const m8=await mr(p);const r8=await p.evaluate(()=>document.querySelector('#flyMr .mrlit').textContent);
 await p.evaluate(()=>{CVCALC.state().rho=0.78});await W(1300);await legOf(p,1);const r8b=await p.evaluate(()=>({l:document.querySelector('#flyMr .mrlit').textContent,f:document.querySelector('#flyMr .mrsec').innerText}));await p.evaluate(()=>{CVCALC.state().rho=0.8});
 await clk(p,'#flyMr [data-mrback]');await W(300);const c8=await p.evaluate(()=>document.querySelector('#flyMr [data-mrleg="1"] .c2').textContent);
 t('T8 Uplift 300 kg → "(375 ลิตร)" (ρ 0.800) · ρ 0.78 → "(385 ลิตร)" + บรรทัด "ρ 0.780 kg/L" · H155 คำแนะนำ A/B = ลง leg 1 + 300 · การ์ด "เติม +300 kg (375 ล.) → 450"',
  r8==='(375 ลิตร)'&&r8b.l==='(385 ลิตร)'&&/ρ 0\.780 kg\/L/.test(r8b.f)&&Math.abs(m8.legs[1].up-300)<1e-9&&r8b.f.includes('ควรเป็น '+n0(m8.legs[0].ldA+300)+' kg')&&c8.includes('เติม +300 kg (375 ล.) → 450'),{r8,r8b:r8b.l,c8});
 /* T9 จำค่าหลังโหลดใหม่ · เปลี่ยนเส้นทาง (เพิ่มจุด) → จุดเดิมคงค่า */
 await p.reload();await W(1800);await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await p.evaluate(()=>mrOpen());await W(300);const m9=await mr(p);const l9=await lab();
 await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT.slice(0,4).concat([["DDD","16.5","100.5"],RT[4]])});await p.evaluate(()=>mrOpen());await W(300);const m9b=await mr(p);const l9b=await lab();
 t('T9 จำการเลือก/Delay/Uplift หลังโหลดหน้าใหม่ (heliMulti) · เพิ่มจุด DDD ในเส้นทาง → Land ที่ BBB และ Delay/Uplift เดิมยังอยู่ จุดใหม่ = "-"',
  l9.map(x=>x.t).join()==='Take-off,-,Land,-,Land'&&m9.legs[0].dl===10&&m9.legs[1].up===300&&l9b.map(x=>x.t).join()==='Take-off,-,Land,-,-,Land'&&m9b.legs[0].dl===10&&m9b.legs[1].up===300,{l9:l9.map(x=>x.t),l9b:l9b.map(x=>x.t),dl:m9b.legs[0].dl,up:m9b.legs[1].up});
 /* T10 ต่ำกว่าสำรอง = CHECK · ติดลบ = EXCEED */
 await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await p.evaluate(()=>{const S=H155CALC.state();S.fa=200;S.fb=200;h155Render()});await p.evaluate(()=>mrOpen());await W(300);const m10=await mr(p);
 await p.evaluate(()=>{const S=H155CALC.state();S.fa=50;S.fb=50;h155Render()});await W(1300);const m10b=await mr(p);const c10=await p.evaluate(()=>document.querySelector('#flyMr [data-mrleg="0"] .mst').textContent);
 t('T10 น้ำมันตอนลง < สำรอง 30 นาที = CHECK (ข้อความ "ต่ำกว่าสำรอง") · ติดลบ = EXCEED "น้ำมันไม่พอ" · การ์ดอัปเดตเองเมื่อแก้น้ำมันใน W&B',
  m10.legs[0].ldA>0&&m10.legs[0].ldA<m10.rsv&&m10.legs[0].st==='chk'&&m10.legs[0].msg.some(x=>/ต่ำกว่าสำรอง/.test(x[1]))&&m10b.legs[0].ldA<0&&m10b.legs[0].st==='bad'&&m10b.legs[0].msg.some(x=>/น้ำมันไม่พอ/.test(x[1]))&&c10==='EXCEED',{a:[m10.legs[0].ldA,m10.rsv,m10.legs[0].st],b:[m10b.legs[0].ldA,m10b.legs[0].st],c10});
 await p.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;h155Render()});
 /* T11 Hp จากข้อมูลความสูง TAWS (จำลอง trElev) ปัดหลักร้อย · ไม่มีข้อมูล = ค่า leg ก่อน + ข้อความ · แก้เอง → ⛰ TAWS คืนค่า */
 await p.evaluate(()=>{window.__te=window.trElev;window.trElev=(la,lo)=>la<14?null:la<16?457:0});await legOf(p,0);await setIn(p,'#flyMr [data-mri="hp"]','');await W(100);
 const r11a=await p.evaluate(()=>{MRT.render();return [...document.querySelectorAll('#flyMr .mr2')].map(e=>e.innerText.replace(/\s+/g,' ')).find(x=>/^Hp/.test(x))});const m11=await mr(p);m11.wbhp=await p.evaluate(()=>+H155CALC.state().hp);
 await legOf(p,1);await setIn(p,'#flyMr [data-mri="hp"]','2500');await W(200);const m11b=await mr(p);await legOf(p,1);await clk(p,'#flyMr [data-mrrst="hp"]');await W(200);const m11c=await mr(p);
 await p.evaluate(()=>{window.trElev=window.__te});
 t('T11 Hp: จุดขึ้น Leg 2 (BBB) ความสูงจำลอง 457 m → 1,500 ft (ปัดหลักร้อย, "จากข้อมูลความสูง TAWS") · Leg 1 ไม่มีข้อมูล → ค่าในหน้าต่าง W&B + "ยังไม่มีข้อมูลความสูง" · แก้เอง 2,500 → ใช้ 2,500 · ⛰ TAWS → กลับ 1,500',
  m11.legs[0].hpSrc==='none'&&m11.legs[0].hp===m11.wbhp&&/ยังไม่มีข้อมูลความสูง/.test(r11a||'')&&m11.legs[1].hp===1500&&m11.legs[1].hpSrc==='taws'&&m11b.legs[1].hp===2500&&m11b.legs[1].hpSrc==='user'&&m11c.legs[1].hp===1500,{a:[m11.legs[0].hp,m11.legs[0].hpSrc,m11.legs[1].hp],b:m11b.legs[1].hp,c:m11c.legs[1].hp,r11a});
 /* ภาพหน้าจอ ส่วน 2 (การ์ด) + ส่วน 3 (หน้าต่างแก้ leg) */
 if(SHOT){await clk(p,'#flyMr [data-mrback]');await W(300);await p.evaluate(()=>{document.querySelector('#flyMr .mrb').scrollTop=9999});await W(200);await p.screenshot({path:path.join(SD,'t4913_2_cards.png')});
  await legOf(p,1);await W(200);await p.screenshot({path:path.join(SD,'t4913_4_leg2_edit.png')});await p.evaluate(()=>{document.querySelector('#flyMr .mrb').scrollTop=9999});await W(200);await p.screenshot({path:path.join(SD,'t4913_5_leg2_result.png')})}
 /* T12 Flight Log: ตาราง Multi-Route เฉพาะเมื่อสั่งจากปุ่ม 🖨 · ข้อความ RFM · อยู่บนสุด */
 await clk(p,'#flyMr [data-mrback]');await W(200);await clk(p,'#flyMr [data-mrlog]');await W(500);
 const r12=await p.evaluate(()=>{const L=$("plog"),tb=L.querySelector('.mrlg');const r=L.getBoundingClientRect(),el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{show:L.classList.contains('show'),tb:!!tb,rows:tb?tb.querySelectorAll('tbody tr').length:0,txt:tb?tb.innerText.replace(/\s+/g,' '):'',top:!!(el&&L.contains(el))}});
 await p.evaluate(()=>closeLog());await p.evaluate(()=>buildLog());const r12b=await p.evaluate(()=>!!$("plog").querySelector('.mrlg'));await p.evaluate(()=>closeLog());
 t('T12 🖨 Flight Log: ใบ Flight Log มีตาราง MULTI-ROUTE 2 legs (CG/Perf/LDG W + "ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ RFM") อยู่บนสุด · สร้าง Flight Log ตามปกติ = ไม่มีตารางนี้',
  r12.show&&r12.tb&&r12.rows===2&&/MULTI-ROUTE — 2 legs · H155/.test(r12.txt)&&/ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ RFM/.test(r12.txt)&&/CG T\/O/.test(r12.txt)&&r12.top&&!r12b,{r12:Object.assign({},r12,{txt:r12.txt.slice(0,200)}),r12b});
 /* T13 แบบ ฮ. ยังไม่มี W&B (H175 / Bell 412EP / กำหนดเอง) = ระยะ เวลา น้ำมันเท่านั้น */
 await setup(p,{heli:"H175",unit:"kg",ff:520,gs:140,tof:1800,rt:RT});await p.evaluate(()=>mrOpen());await W(300);const m13=await mr(p);
 const r13=await p.evaluate(()=>({nw:(document.querySelector('#flyMr .mrnw')||{}).textContent||'',c4:document.querySelectorAll('#flyMr .c4').length,cards:document.querySelectorAll('#flyMr .mrc').length}));
 await legOf(p,1);const r13b=await p.evaluate(()=>({up:!!document.querySelector('#flyMr [data-mri="up"]'),seat:!!document.querySelector('#flyMr [data-seat]'),hp:!!document.querySelector('#flyMr [data-mri="hp"]')}));
 await setup(p,{heli:"Bell 412EP",unit:"lbs",ff:650,gs:120,tof:2400,rt:RT});await p.evaluate(()=>mrOpen());await W(300);const m13c=await mr(p);
 t('T13 H175: เฉพาะระยะ เวลา น้ำมัน (ไม่มีช่อง T/O W/CG) + "ยังไม่มีข้อมูล W&B ของ ฮ. แบบนี้" · Leg 1 = Take off fuel 1,800 · Uplift ใช้ได้ ไม่มีผังที่นั่ง/Hp · Bell 412EP หน่วย lb',
  m13.k===null&&m13.legs[0].toA===1800&&Math.abs(m13.legs[0].ldA-(1800-m13.legs[0].burn))<1e-6&&/ยังไม่มีข้อมูล W&B ของ ฮ\. แบบนี้/.test(r13.nw)&&r13.c4===0&&r13.cards===2&&r13b.up&&!r13b.seat&&!r13b.hp&&m13c.u==='lb'&&m13c.legs[0].toA===2400,{m13:{k:m13.k,to:m13.legs[0].toA},r13,r13b,u:m13c.u});
 /* T14 AW189: ผลตรง TOWCALC.calc (Leg 1 ใช้ #tof) · LDG W = ZFW + น้ำมันตอนลง · ไม่มี CG */
 await setup(p,{heli:"AW189",unit:"kg",ff:500,gs:140,rt:RT});await p.evaluate(()=>{$("tof").value="1500";$("tof").dispatchEvent(new Event("input",{bubbles:true}));const S=TOWCALC.state();S.ss={pl:80,pr:80,v1:90,"2A":75};S.cg=100;S.wt="cb";S.hp=2000;S.oat=30;towRender()});
 await p.evaluate(()=>mrOpen());await W(300);await legOf(p,0);await setIn(p,'#flyMr [data-mri="hp"]','2000');await setIn(p,'#flyMr [data-mri="oat"]','30');await W(200);const m14=await mr(p);
 const w14=await p.evaluate(()=>{const c=TOWCALC.calc(TOWCALC.state(),1500);return{tow:c.tow,d:c.d,zfw:c.zfw}});const L14=m14.legs[0];
 const c14=await p.evaluate(()=>{MRT.MR.leg=-1;MRT.render();return[...document.querySelectorAll('#flyMr [data-mrleg="0"] .c4>div')].map(e=>e.innerText.replace(/\s+/g,' '))});
 t('T14 AW189 Leg 1: T/O fuel = Take off fuel 1,500 · ZFW/TOW/Margin ตรงกับ TOWCALC ของหน้าต่าง W&B เดิม (CAT B, 2,000 ft, 30 °C) · LDG W = ZFW + น้ำมันตอนลง · CG = "–" · 4 ช่อง T/O W · CG · Perf margin · LDG W',
  L14.toA===1500&&Math.abs(L14.tow-w14.tow)<1e-6&&Math.abs(L14.pm+w14.d)<1e-6&&Math.abs(L14.ldw-(w14.zfw+1500-L14.burn))<1e-6&&c14.length===4&&/^T\/O W/.test(c14[0])&&/CG \(T\/O\) –/.test(c14[1])&&/^Perf margin [+−]/.test(c14[2])&&/^LDG W/.test(c14[3]),{L14:{tow:L14.tow,pm:L14.pm},w14,c14});
 /* T15 Bell 429: Leg 1 = T/O fuel (แถวตาราง) ตรง B429WB.calc · Leg 2 ปัดลงแถว + ค่าจริง · หน่วย lb · ลิตร = lb ÷ 2.20462 ÷ ρ */
 await setup(p,{heli:"Bell 429",unit:"lbs",ff:500,gs:130,rt:RT});await p.evaluate(()=>{B429WB.set({to:1224,ld:-2,s:Object.assign({},B429WB.state().s,{pl:170,pr:170,afl:180}),pf:{k:"top",hp:0,oat:30,w:0}})});
 await p.evaluate(()=>mrOpen());await W(300);await legOf(p,0);await setIn(p,'#flyMr [data-mri="hp"]','0');await setIn(p,'#flyMr [data-mri="oat"]','30');await legOf(p,1);await setIn(p,'#flyMr [data-mri="up"]','660');await W(200);const m15=await mr(p);
 const w15=await p.evaluate(()=>{const S=JSON.parse(JSON.stringify(B429WB.state()));const c=B429WB.calc(S),pp=B429WB.perf(c,S.pf);return{tow:c.to.w,cg:c.to.cg,m:pp.m}});const r15=await p.evaluate(()=>({lit:document.querySelector('#flyMr .mrlit').textContent,res:document.querySelector('#flyMr .mrres').innerText.replace(/\s+/g,' ')}));
 const L15=m15.legs,FL=[0,68,136,204,272,340,408,476,544,612,680,748,816,884,952,1020,1088,1156,1224,1292,1360,1428,1475,1741],dn=v=>FL.filter(x=>x<=v+1e-9).pop();
 t('T15 Bell 429 (lb): Leg 1 T/O 1,224 lb · TOW/CG/Perf margin ตรง B429WB.calc+perf ของหน้าต่างเดิม · Leg 2 T/O = ลง leg 1 + 660 → ใช้แถวปัดลง '+dn(L15[1].toA)+' · Uplift 660 lb = "(374 ลิตร)" · Landing "เหลือจริง … · ใช้แถว …"',
  m15.u==='lb'&&L15[0].toA===1224&&Math.abs(L15[0].tow-w15.tow)<1e-6&&Math.abs(L15[0].cg-w15.cg)<1e-9&&Math.abs(L15[0].pm-w15.m)<1e-6&&Math.abs(L15[1].toA-(L15[0].ldA+660))<1e-6&&L15[1].toRow===dn(L15[1].toA)&&L15[1].ldRow===dn(L15[1].ldA)&&r15.lit==='(374 ลิตร)'&&/เหลือจริง [\d,]+ lb · ใช้แถว [\d,]+/.test(r15.res)&&/ใช้แถว [\d,]+ lb \(ตาราง 5-5\)/.test(r15.res),{L15:L15.map(o=>[o.toA,o.toRow,o.ldA,o.ldRow]),w15,lit:r15.lit});
 if(SHOT)await p.screenshot({path:path.join(SD,'t4913_6_b429_leg2.png')});
 await c.close();
 /* ===== T16 iPhone (375×812): หน้าต่างพอดีจอ ไม่เลื่อนแนวนอน · แถว Land ขึ้นบรรทัดใหม่ได้ ===== */
 {const c2=await ctxOf(b,{vp:{width:375,height:812},ua:UAI});const q=await pageOf(c2);await setup(q,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await q.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;h155Render()});
  const op=await q.evaluate(()=>mrOpen());await W(400);await clk(q,'#flyMr [data-mrp="2"]');await W(300);
  const r16=await q.evaluate(()=>{const w=$("flyMr"),r=w.getBoundingClientRect(),b=w.querySelector('.mrb');return{op:!w.hidden,l:r.left,rr:r.right,vw:innerWidth,sx:b.scrollWidth-b.clientWidth,c4:getComputedStyle(w.querySelector('.c4')).gridTemplateColumns.split(' ').length}});
  if(SHOT)await q.screenshot({path:path.join(SD,'t4913_7_iphone.png')});
  await legOf(q,1);const r16b=await q.evaluate(()=>{const b=document.querySelector('#flyMr .mrb');return b.scrollWidth-b.clientWidth});
  t('T16 iPhone 375×812: หน้าต่างอยู่ในจอ ไม่เลื่อนแนวนอน (รายการ + หน้าต่างแก้ leg) · การ์ด 4 ช่องเป็น 2 คอลัมน์',op&&r16.op&&r16.l>=0&&r16.rr<=r16.vw&&r16.sx<=1&&r16b<=1&&r16.c4===2,{r16,r16b});await c2.close()}
 /* ===== T17 PC เต็มจอ (flypc) ===== */
 {const c3=await ctxOf(b,{pc:true});const q=await pageOf(c3,'?pcfly=1');await setup(q,{heli:"AW189",unit:"kg",ff:500,gs:140,tof:1500,rt:RT,nofly:true});await q.evaluate(()=>{if(!mp.classList.contains('fly'))fsToggle();macShow(false);sumShow(false)});await W(600);
  await q.click('#flyT [data-fk="rrt"]');await W(300);const bt=await q.evaluate(()=>!!document.querySelector('#flyPk [data-pr="mr"]'));await q.click('#flyPk [data-pr="mr"]');await W(400);
  const r17=await q.evaluate(()=>{const w=$("flyMr"),r=w.getBoundingClientRect();return{pc:mp.classList.contains('flypc'),op:!w.hidden,in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,cards:w.querySelectorAll('.mrc').length}});
  const one=await q.evaluate(()=>{document.querySelector('#flyMr [data-mrp="2"]').click();const s=document.querySelectorAll('#flyMr .mrp')[2].querySelector('.mrs');const sp=[...s.children];return sp[0].offsetTop===sp[1].offsetTop});
  if(SHOT)await q.screenshot({path:path.join(SD,'t4913_8_pc.png')});
  t('T17 PC เต็มจอ (โหมดบินกะทัดรัด): Route › Multi-Route เปิดหน้าต่างในจอ · แถว Land บรรทัดเดียว',bt&&r17.pc&&r17.op&&r17.in&&r17.cards===1&&one,{bt,r17,one});await c3.close()}
 /* T18 ไม่มี JS error */
 t('T18 ไม่มี JS error (pageerror) ทุกหน้า',errs.length===0,errs.slice(0,5));
 await b.close();srv.close();console.log(`\nผล: ผ่าน ${pass} / ไม่ผ่าน ${fail}`);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
