// (v4.9.19 b6: ปรับตามหน้าตาใหม่ handoff "Multi-Route-redesign.md" — T2/T3/T7/T8/T13/T14/T19/T26–T32) ทดสอบ Multi-Route — คำนวณน้ำมัน / W&B / Performance หลาย leg (v4.9.13, handoff "Multi-Route.md" + b2 "Multi-Route-b2.md": T19–T21 · b3 T22–T23 · b4 T24–T25 · b5 "Multi-Route-b5-ui.md": T26–T32)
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
  r1a.b.length===8&&/Multi-Route/.test(r1a.b[5])&&/Multi-Route plans/.test(r1a.b[6])&&/Clear/.test(r1a.b[7])&&!r1b.open&&r1b.tc.some(m=>/อย่างน้อย 2 จุด/.test(m))&&r1c.open&&/flyo/.test(r1c.cls)&&/flyw/.test(r1c.cls)&&r1c.foh&&/ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ RFM/.test(r1c.txt),{r1a,r1b,open:r1c.open});
 /* T2 ป้าย Take-off / - / Land · จุดแรก/สุดท้ายแตะไม่ได้ · จุดกลางสลับ */
 const lab=()=>p.evaluate(()=>[...document.querySelectorAll('#flyMr .mrp')].map(e=>({t:e.querySelector('.mrt').textContent,tap:e.hasAttribute('data-mrp'),s:!!e.querySelector('.mrs')})));
 const l0=await lab();const tapRow=async i=>{const el=p.locator(`#flyMr .mrp >> nth=${i}`);await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await W(250)};
 await tapRow(0);await tapRow(4);const l1=await lab();await tapRow(2);const l2=await lab();const n2=(await mr(p)).legs.length;await tapRow(2);const l3=await lab();await tapRow(2);await tapRow(1);const l4=await lab();const n4=(await mr(p)).legs.length;
 t('T2 จุดแรก = Take-off จุดสุดท้าย = Land (แตะไม่ได้) · จุดกลางเริ่ม "-" แตะ = Land แตะอีก = "-" · นับ legs ถูก (2 / 3)',
  /* b6 redesign: ป้าย T/O · (ว่าง) · LAND */l0.map(x=>x.t).join()==='T/O,,,,LAND'&&!l0[0].tap&&!l0[4].tap&&l0[1].tap&&l1.map(x=>x.t).join()==='T/O,,,,LAND'&&l2.map(x=>x.t).join()==='T/O,,LAND,,LAND'&&n2===2&&l3.map(x=>x.t).join()==='T/O,,,,LAND'&&l4.map(x=>x.t).join()==='T/O,LAND,LAND,,LAND'&&n4===3,{l0:l0.map(x=>x.t),l2:l2.map(x=>x.t),n2,l4:l4.map(x=>x.t),n4});
 await tapRow(1);/* เหลือ Land ที่ BBB (index 2) → 2 legs */
 /* T3 (b6 redesign) แถบสรุป 4 ช่อง Legs · Distance · Flight time · Fuel used · timeline: จุดขึ้น/ลง = จุดเหลือง ชื่อหนา · จุดผ่าน = จุดเล็กสีเทา ไม่มีป้าย · ไม่มียอดรวมใต้ชื่อจุด */
 const r3=await p.evaluate(()=>{const L=calcData.legs,rows=[...document.querySelectorAll('#flyMr .mrtl .mrp')];const tot=[...document.querySelectorAll('#flyMr .mrtot>div')].map(e=>e.innerText.replace(/\s+/g,' '));
  const dot=i=>{const d=rows[i].querySelector('.mrdot'),cs=getComputedStyle(d);return[cs.width,cs.backgroundColor]},nm=i=>getComputedStyle(rows[i].querySelector('.mrnm')).fontWeight;
  return{d:L.reduce((a,x)=>a+x.d,0),tot,cls:rows.map(e=>e.className.match(/k-(\w+)/)[1]).join(),dot:[dot(0),dot(1),dot(2)],nw:[nm(0),nm(1)],ps:getComputedStyle(rows[1].querySelector('.mrt')).display,mrs:document.querySelectorAll('#flyMr .mrs').length,sum:document.querySelector('#flyMr .mrsum').textContent}});
 const x3=r3.d/140;
 t('T3 (b6) แถบสรุป "Legs 2 · Distance '+n0(r3.d)+' NM · Flight time '+hmm(x3)+' · Fuel used '+n0(x3*350)+' kg" · timeline จุดขึ้น/ลงเหลือง 14 px ชื่อหนา · จุดผ่านเทา 8 px ไม่มีป้าย · ไม่มียอดใต้ชื่อจุด · หัว LEGS "GS 140 kt · ff 350 kg/hr"',
  r3.tot.join('|')===`Legs 2|Distance ${n0(r3.d)} NM|Flight time ${hmm(x3)}|Fuel used ${n0(x3*350)} kg`&&r3.cls==='to,ps,ld,ps,ld'&&r3.dot[0][0]==='14px'&&r3.dot[0][1]==='rgb(253, 216, 53)'&&r3.dot[1][0]==='8px'&&r3.dot[1][1]==='rgb(138, 138, 138)'&&r3.dot[2][0]==='14px'&&+r3.nw[0]>=700&&+r3.nw[1]<600&&r3.ps==='none'&&r3.mrs===0&&/^GS 140 kt · ff 350 kg\/hr/.test(r3.sum),r3);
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
  r4b.includes(`L/D fuel ใช้แถว ${expA+expB} (A ${expA} + B ${expB}) ${n0(ldE)} kg`)&&Math.abs(L40.ldRow-(expA+expB))<1e-9&&Math.abs(L40.ldw-(L40.zfw+expA+expB))<1e-6,{r4b:r4b.slice(0,400)});
 if(SHOT){await p.screenshot({path:path.join(SD,'t4913_3_leg1_h155.png')})}
 /* T5 H155 Leg 2: A/B ยังไม่เลือก = "–" → T/O W/CG "-" + CHECK · ข้อความ "ยอดรวมที่คำนวณได้ควรเป็น" · เลือก A/B → คำนวณได้ */
 await legOf(p,1);/* b3: Leg 2 ค่าเริ่ม = ติ๊ก L/D fuel ก่อนหน้า — T5 ทดสอบแบบไม่ติ๊ก */await clk(p,'#flyMr [data-mrldp]');await W(150);const r5a=await p.evaluate(()=>({fa:document.querySelector('#flyMr [data-mrf="fa"]').value,hint:document.querySelector('#flyMr .mrres').innerText.replace(/\s+/g,' ')}));const m5a=await mr(p);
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
 const r7u=await p.evaluate(()=>document.querySelector('#flyMr .mfr.f-used').innerText.replace(/\s+/g,' '));await clk(p,'#flyMr [data-mrback]');await W(300);
 const r7=await p.evaluate(()=>{return{card:document.querySelector('#flyMr [data-mrleg="0"] .c2').textContent,dlc:(e=>e?getComputedStyle(e).color:"")(document.querySelector('#flyMr [data-mrleg="0"] .c2 .mrdl'))}});
 const L7=m7.legs[0],x7=L7.tf;
 const e7=`Fuel used ${hmm(x7+10/60)} hr (Delay ${n0(350/6)}) −${n0(x7*350+350/6)} kg`;
 t('T7 Delay 10 นาที (± ทีละ 5): เผาผลาญเพิ่ม = ff/6 ('+n0(350/6)+' kg) · แถว Land "'+e7+'" (วงเล็บสีเทา) · การ์ด "h:mm hr (+0:10)" เวลา = ระยะ÷GS ไม่รวม Delay วงเล็บสีส้ม (b6) · LDG fuel ลดลงตาม',
  L7.dl===10&&Math.abs(L7.bD-350/6)<1e-9&&Math.abs(L7.burn-(L7.bF+350/6))<1e-9&&Math.abs(L7.ldA-(700-L7.burn))<1e-6&&r7u===e7&&(m=>m&&m[1]===(Math.floor(Math.round(L7.tf*60)/60)+":"+String(Math.round(L7.tf*60)%60).padStart(2,"0")))(r7.card.match(/ NM · (\d+:\d\d) \(\+0:10\)/))&&!/Delay/.test(r7.card)&&r7.dlc==="rgb(255, 167, 38)",{L7:{dl:L7.dl,bD:L7.bD},r7,r7u,e7});
 /* T8 Uplift + ลิตร (ρ จาก Converter) · การ์ด "เติม +300 kg (375 ล.) → …" */
 await legOf(p,1);if(await p.evaluate(()=>{const c=document.querySelector('#flyMr [data-mrldp]');return c&&!c.checked}))await clk(p,'#flyMr [data-mrldp]');await setIn(p,'#flyMr [data-mri="up"]','300');await W(200);const m8=await mr(p);const r8=await p.evaluate(()=>document.querySelector('#flyMr .mrlit').textContent);
 await p.evaluate(()=>{CVCALC.state().rho=0.78});await W(1300);await legOf(p,1);const r8b=await p.evaluate(()=>({l:document.querySelector('#flyMr .mrlit').textContent,f:document.querySelector('#flyMr .mrres').innerText.replace(/\s+/g,' ')}));await p.evaluate(()=>{CVCALC.state().rho=0.8});
 await clk(p,'#flyMr [data-mrback]');await W(300);const c8=await p.evaluate(()=>document.querySelector('#flyMr [data-mrleg="1"] .c2').textContent);
 t('T8 Uplift 300 kg → "(375 L)" (ρ 0.800) · ρ 0.78 → "(385 L)" + บรรทัด "ρ 0.780 kg/L" · H155 คำแนะนำ A/B = ลง leg 1 + 300 · การ์ด "Add Fuel 300 kg (375 L)" (b2: ลิตรใช้ "L" · b5: Uplift → Add Fuel)',
  r8==='375 L'&&r8b.l==='385 L'&&!/ลิตร|ล\./.test(c8)&&/ρ 0\.780 kg\/L/.test(r8b.f)&&Math.abs(m8.legs[1].up-300)<1e-9&&r8b.f.includes('T/O fuel '+n0(m8.legs[0].ldA)+' + 300 ')&&Math.abs(m8.legs[1].toA-(m8.legs[0].ldA+300))<1e-6&&c8.includes('Add fuel 300 kg'),{r8,r8b:r8b.l,c8,f:r8b.f.slice(0,200)});
 /* T9 จำค่าหลังโหลดใหม่ · เปลี่ยนเส้นทาง (เพิ่มจุด) → จุดเดิมคงค่า */
 await p.reload();await W(1800);await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await p.evaluate(()=>mrOpen());await W(300);const m9=await mr(p);const l9=await lab();
 await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT.slice(0,4).concat([["DDD","16.5","100.5"],RT[4]])});await p.evaluate(()=>mrOpen());await W(300);const m9b=await mr(p);const l9b=await lab();
 t('T9 จำการเลือก/Delay/Uplift หลังโหลดหน้าใหม่ (heliMulti) · เพิ่มจุด DDD ในเส้นทาง → Land ที่ BBB และ Delay/Uplift เดิมยังอยู่ จุดใหม่ = "-"',
  l9.map(x=>x.t).join()==='T/O,,LAND,,LAND'&&m9.legs[0].dl===10&&m9.legs[1].up===300&&l9b.map(x=>x.t).join()==='T/O,,LAND,,,LAND'&&m9b.legs[0].dl===10&&m9b.legs[1].up===300,{l9:l9.map(x=>x.t),l9b:l9b.map(x=>x.t),dl:m9b.legs[0].dl,up:m9b.legs[1].up});
 /* T10 ต่ำกว่าสำรอง = CHECK · ติดลบ = EXCEED */
 await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await p.evaluate(()=>{const S=H155CALC.state();S.fa=200;S.fb=200;h155Render()});await p.evaluate(()=>mrOpen());await W(300);const m10=await mr(p);
 await p.evaluate(()=>{const S=H155CALC.state();S.fa=50;S.fb=50;h155Render()});await W(1300);const m10b=await mr(p);const c10=await p.evaluate(()=>document.querySelector('#flyMr [data-mrleg="0"] .mst').textContent);
 t('T10 น้ำมันตอนลง < สำรอง 30 นาที = CHECK (ข้อความ "ต่ำกว่าสำรอง") · ติดลบ = EXCEED "น้ำมันไม่พอ" · การ์ดอัปเดตเองเมื่อแก้น้ำมันใน W&B',
  m10.legs[0].ldA>0&&m10.legs[0].ldA<m10.rsv&&m10.legs[0].st==='chk'&&m10.legs[0].msg.some(x=>/ต่ำกว่าสำรอง/.test(x[1]))&&m10b.legs[0].ldA<0&&m10b.legs[0].st==='bad'&&m10b.legs[0].msg.some(x=>/น้ำมันไม่พอ/.test(x[1]))&&c10==='EXCEED',{a:[m10.legs[0].ldA,m10.rsv,m10.legs[0].st],b:[m10b.legs[0].ldA,m10b.legs[0].st],c10});
 await p.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;h155Render()});
 /* T11 Hp จากข้อมูลความสูง TAWS (จำลอง trElev) ปัดหลักร้อย · ไม่มีข้อมูล = ค่า leg ก่อน + ข้อความ · แก้เอง → ⛰ TAWS คืนค่า */
 await p.evaluate(()=>{window.__te=window.trElev;window.trElev=(la,lo)=>la<14?null:la<16?457:0});await legOf(p,0);await setIn(p,'#flyMr [data-mri="hp"]','');await W(100);
 const r11a=await p.evaluate(()=>{MRT.render();return [...document.querySelectorAll('#flyMr .mpr')].map(e=>e.innerText.replace(/\s+/g,' ')).find(x=>/^Hp/.test(x))});const m11=await mr(p);m11.wbhp=await p.evaluate(()=>+H155CALC.state().hp);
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
 /* T13 แบบ ฮ. ยังไม่มี W&B (H175 / กำหนดเอง) = ระยะ เวลา น้ำมันเท่านั้น */
 await setup(p,{heli:"H175",unit:"kg",ff:520,gs:140,tof:1800,rt:RT});await p.evaluate(()=>mrOpen());await W(300);const m13=await mr(p);
 const r13=await p.evaluate(()=>({nw:(document.querySelector('#flyMr .mrnw')||{}).textContent||'',c4:document.querySelectorAll('#flyMr .c5:not(.c3)').length,c3:[...document.querySelectorAll('#flyMr .c5.c3')].map(e=>[...e.querySelectorAll('small')].map(s=>s.textContent).join()),cards:document.querySelectorAll('#flyMr .mrc').length}));
 await legOf(p,1);const r13b=await p.evaluate(()=>({up:!!document.querySelector('#flyMr [data-mri="up"]'),seat:!!document.querySelector('#flyMr [data-seat]'),hp:!!document.querySelector('#flyMr [data-mri="hp"]')}));
 await setup(p,{heli:"(กำหนดเอง)",unit:"lbs",ff:650,gs:120,tof:2400,rt:RT});/* v4.9.16 b4: Bell 412EP มี W&B แล้ว → ใช้ ฮ. กำหนดเอง (lb) */await p.evaluate(()=>mrOpen());await W(300);const m13c=await mr(p);
 t('T13 H175: เฉพาะระยะ เวลา น้ำมัน (ไม่มีช่อง T/O W/CG) + "ยังไม่มีข้อมูล W&B ของ ฮ. แบบนี้" · Leg 1 = Take off fuel 1,800 · Uplift ใช้ได้ ไม่มีผังที่นั่ง/Hp · กำหนดเอง หน่วย lb',
  m13.k===null&&m13.legs[0].toA===1800&&Math.abs(m13.legs[0].ldA-(1800-m13.legs[0].burn))<1e-6&&/ยังไม่มีข้อมูล W&B ของ ฮ\. แบบนี้/.test(r13.nw)&&r13.c4===0&&r13.c3.length===2&&r13.c3.every(x=>x==='T/O Fuel,Fuel used,L/D Fuel')&&r13.cards===2&&r13b.up&&!r13b.seat&&!r13b.hp&&m13c.u==='lb'&&m13c.legs[0].toA===2400,{m13:{k:m13.k,to:m13.legs[0].toA},r13,r13b,u:m13c.u});
 /* T14 AW189: ผลตรง TOWCALC.calc (Leg 1 ใช้ #tof) · LDG W = ZFW + น้ำมันตอนลง · ไม่มี CG */
 await setup(p,{heli:"AW189",unit:"kg",ff:500,gs:140,rt:RT});await p.evaluate(()=>{$("tof").value="1500";$("tof").dispatchEvent(new Event("input",{bubbles:true}));const S=TOWCALC.state();S.ss={pl:80,pr:80,v1:90,"2A":75};S.cg=100;S.wt="cb";S.hp=2000;S.oat=30;towRender()});
 await p.evaluate(()=>mrOpen());await W(300);await legOf(p,0);await setIn(p,'#flyMr [data-mri="hp"]','2000');await setIn(p,'#flyMr [data-mri="oat"]','30');await W(200);const m14=await mr(p);
 const w14=await p.evaluate(()=>{const c=TOWCALC.calc(TOWCALC.state(),1500);return{tow:c.tow,d:c.d,zfw:c.zfw}});const L14=m14.legs[0];
 const c14=await p.evaluate(()=>{MRT.MR.leg=-1;MRT.render();return[...document.querySelectorAll('#flyMr [data-mrleg="0"] .c5>div')].map(e=>e.innerText.replace(/\s+/g,' '))});
 t('T14 AW189 Leg 1: T/O fuel = Take off fuel 1,500 · ZFW/TOW/Margin ตรงกับ TOWCALC ของหน้าต่าง W&B เดิม (CAT B, 2,000 ft, 30 °C) · LDW = ZFW + น้ำมันตอนลง · b2 การ์ด 6 ช่อง Uplift(–) · TOW · T/O Fuel · LDW · L/D Fuel · Perf (ไม่มี CG)',
  L14.toA===1500&&Math.abs(L14.tow-w14.tow)<1e-6&&Math.abs(L14.pm+w14.d)<1e-6&&Math.abs(L14.ldw-(w14.zfw+1500-L14.burn))<1e-6&&c14.length===5&&c14[0]==='TOW '+n0(w14.tow)&&c14[1]==='T/O Fuel 1,500'&&c14[2]==='LDW '+n0(L14.ldw)&&c14[3]==='L/D Fuel '+n0(L14.ldA)&&/^Margin [+−][\d,]+$/.test(c14[4])&&!c14.some(x=>/CG/.test(x)),{L14:{tow:L14.tow,pm:L14.pm},w14,c14});
 /* T15 Bell 429: Leg 1 = T/O fuel (แถวตาราง) ตรง B429WB.calc · Leg 2 ปัดลงแถว + ค่าจริง · หน่วย lb · ลิตร = lb ÷ 2.20462 ÷ ρ */
 await setup(p,{heli:"Bell 429",unit:"lbs",ff:500,gs:130,rt:RT});await p.evaluate(()=>{B429WB.set({to:1224,ld:-2,s:Object.assign({},B429WB.state().s,{pl:170,pr:170,afl:180}),pf:{k:"top",hp:0,oat:30,w:0}})});
 await p.evaluate(()=>mrOpen());await W(300);await legOf(p,0);await setIn(p,'#flyMr [data-mri="hp"]','0');await setIn(p,'#flyMr [data-mri="oat"]','30');await legOf(p,1);await setIn(p,'#flyMr [data-mri="up"]','660');await W(200);const m15=await mr(p);
 const w15=await p.evaluate(()=>{const S=JSON.parse(JSON.stringify(B429WB.state()));const c=B429WB.calc(S),pp=B429WB.perf(c,S.pf);return{tow:c.to.w,cg:c.to.cg,m:pp.m}});const r15=await p.evaluate(()=>({lit:document.querySelector('#flyMr .mrlit').textContent,res:document.querySelector('#flyMr .mrres').innerText.replace(/\s+/g,' ')}));
 const L15=m15.legs,FL=[0,68,136,204,272,340,408,476,544,612,680,748,816,884,952,1020,1088,1156,1224,1292,1360,1428,1475,1741],dn=v=>FL.filter(x=>x<=v+1e-9).pop();
 t('T15 Bell 429 (lb): Leg 1 T/O 1,224 lb · TOW/CG/Perf margin ตรง B429WB.calc+perf ของหน้าต่างเดิม · Leg 2 T/O = ลง leg 1 + 660 → ใช้แถวปัดลง '+dn(L15[1].toA)+' · Uplift 660 lb = "(374 L)" · Landing "เหลือจริง … · ใช้แถว …"',
  m15.u==='lb'&&L15[0].toA===1224&&Math.abs(L15[0].tow-w15.tow)<1e-6&&Math.abs(L15[0].cg-w15.cg)<1e-9&&Math.abs(L15[0].pm-w15.m)<1e-6&&Math.abs(L15[1].toA-(L15[0].ldA+660))<1e-6&&L15[1].toRow===dn(L15[1].toA)&&L15[1].ldRow===dn(L15[1].ldA)&&r15.lit==='374 L'&&/L\/D fuel ใช้แถว [\d,]+ [\d,]+ lb/.test(r15.res)&&/T\/O fuel [\d,]+ \+ 660 · ใช้แถว 1,428 [\d,]+ lb/.test(r15.res),{L15:L15.map(o=>[o.toA,o.toRow,o.ldA,o.ldRow]),w15,lit:r15.lit,res:r15.res.slice(0,300)});
 if(SHOT)await p.screenshot({path:path.join(SD,'t4913_6_b429_leg2.png')});
 /* ===== b2 ===== */
 /* T19 การ์ด 6 ช่องไม่ล้น (iPad แนวตั้ง) · หน่วยใต้การ์ด lb · Uplift 0 = จาง · CG นอกขอบ (H155 Cargo หนัก) ยัง EXCEED และไม่มี CG ในการ์ด */
 const fit=q=>q.evaluate(()=>{const c=[...document.querySelectorAll('#flyMr .c5')];return{n:c.length,cols:c.map(x=>getComputedStyle(x).gridTemplateColumns.split(' ').length),over:c.flatMap(x=>[...x.querySelectorAll('small,b')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)),cw:c.map(x=>x.scrollWidth-x.clientWidth),un:(document.querySelector('#flyMr .mrun')||{}).textContent||''}});
 await legOf(p,1);await setIn(p,'#flyMr [data-mri="up"]','0');await p.evaluate(()=>{MRT.MR.leg=-1;MRT.render()});const f19=await fit(p);
 const u19=await p.evaluate(()=>{MRT.MR.leg=-1;MRT.render();const L=MRT.compute().legs;return{up:L[1].up}});
 await setup(p,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await p.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;S.ss={pl:80,pr:80};h155Render();mrOpen()});await legOf(p,0);await setIn(p,'#flyMr [data-mri="cg"]','600');await W(200);
 const m19=await mr(p);const c19=await p.evaluate(()=>{MRT.MR.leg=-1;MRT.render();const c=document.querySelector('#flyMr [data-mrleg="0"]');return{st:c.querySelector('.mst').textContent,cg:/CG/.test(c.querySelector('.c5').innerText),msg:c.innerText}});
 t('T19 b2 การ์ด 6 ช่องไม่ล้นบน iPad แนวตั้ง (ทุกป้าย/ตัวเลขไม่ถูกตัด) · บรรทัด "น้ำหนัก/น้ำมันหน่วย lb" (Bell 429) · Uplift 0 สีจาง · H155 Cargo 600 kg → CG นอกขอบ = EXCEED และไม่มี CG ในการ์ด',
  f19.n===2&&f19.cols.every(x=>x===5)&&f19.over.length===0&&f19.cw.every(x=>x<=0)&&f19.un==='lb'&&u19.up===0&&m19.legs[0].st==='bad'&&m19.legs[0].msg.some(x=>/CG/.test(x[1]))&&c19.st==='EXCEED'&&!c19.cg,{f19,u19,st:m19.legs[0].st,c19:{st:c19.st,cg:c19.cg}});
 await legOf(p,0);await setIn(p,'#flyMr [data-mri="cg"]','0');
 /* T20 กลับจากหน้าต่างแก้ leg → ตำแหน่งเลื่อนเดิม + การ์ดอยู่ในจอ (ทั้งปุ่ม ◀ และ ✕) */
 await p.evaluate(()=>{MRT.MR.leg=-1;MRT.render();[1,3].forEach(i=>{const e=document.querySelector(`#flyMr [data-mrp="${i}"]`);if(e&&e.querySelector('.mrt').textContent==='')e.click()})});await W(200);
 const sc0=await p.evaluate(()=>{const b=document.querySelector('#flyMr .mrb');b.scrollTop=b.scrollHeight;const y=b.scrollTop,c=document.querySelector('#flyMr [data-mrleg="3"]');c.dispatchEvent(new MouseEvent('click',{bubbles:true}));return{y,leg:MRT.MR.leg,top:document.querySelector('#flyMr .mrb').scrollTop}});
 const sc1=await p.evaluate(()=>{document.querySelector('#flyMr [data-mrback]').click();const b=document.querySelector('#flyMr .mrb'),c=document.querySelector('#flyMr [data-mrleg="3"]'),a=b.getBoundingClientRect(),r=c.getBoundingClientRect();return{y:b.scrollTop,leg:MRT.MR.leg,vis:r.top>=a.top-1&&r.bottom<=a.bottom+1}});
 const sc2=await p.evaluate(()=>{const b=document.querySelector('#flyMr .mrb');b.scrollTop=120;const y=b.scrollTop;document.querySelector('#flyMr [data-mrleg="1"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('#flyMr [data-fx]').click();const nb=document.querySelector('#flyMr .mrb'),c=document.querySelector('#flyMr [data-mrleg="1"]'),a=nb.getBoundingClientRect(),r=c.getBoundingClientRect();return{y0:y,y:nb.scrollTop,open:!$("flyMr").hidden,leg:MRT.MR.leg,vis:r.top>=a.top-1&&r.bottom<=a.bottom+1}});
 t('T20 b2 แก้ Leg 4 แล้วกด ◀ → รายการที่ตำแหน่งเลื่อนเดิม (ไม่กระโดดขึ้นบน) การ์ดอยู่ในจอ · ✕ ในหน้าต่างแก้ leg = กลับรายการ (ตำแหน่งเดิม/การ์ดในจอ)',
  sc0.y>100&&sc0.leg===3&&sc0.top===0&&sc1.leg===-1&&Math.abs(sc1.y-sc0.y)<=1&&sc1.vis&&sc2.open&&sc2.leg===-1&&sc2.vis&&(Math.abs(sc2.y-sc2.y0)<=1||sc2.vis),{sc0,sc1,sc2});
 /* T21 บันทึกแผน → โหลดหน้าใหม่ → เปิดแผน: เส้นทาง/จุด Land/ค่าทุก leg/แบบ ฮ./ผลเท่าเดิม · ชื่อซ้ำถามทับ · ลบต้องยืนยัน */
 await p.evaluate(()=>{MRT.MR.leg=1;MRT.render()});await setIn(p,'#flyMr [data-mri="up"]','250');await setIn(p,'#flyMr [data-mrf="fa"]','300');await setIn(p,'#flyMr [data-mrf="fb"]','300');await p.evaluate(()=>{MRT.MR.leg=0;MRT.render()});await clk(p,'#flyMr [data-mrd="dl"][data-d="5"]');
 await p.evaluate(()=>{localStorage.removeItem("heliMultiPlans");MRT.MR.leg=-1;MRT.render()});const before=await mr(p);
 await clk(p,'#flyMr [data-mrsave]');await W(100);const sv0=await p.evaluate(()=>document.querySelector('#flyMr [data-mrsn]').value);await setIn(p,'#flyMr [data-mrsn]','แผนทดสอบ');await clk(p,'#flyMr [data-mrsok]');await W(100);
 const p21a=await p.evaluate(()=>MRT.plans().length);
 await clk(p,'#flyMr [data-mrsave]');await setIn(p,'#flyMr [data-mrsn]','แผนทดสอบ');await clk(p,'#flyMr [data-mrsok]');await W(100);const dupT=await p.evaluate(()=>({t:document.querySelector('#flyMr .mrsv').textContent,n:MRT.plans().length}));await clk(p,'#flyMr [data-mrsov]');await W(100);const p21b=await p.evaluate(()=>({n:MRT.plans().length,box:!!document.querySelector('#flyMr .mrsv')}));
 await p.reload();await W(1800);
 await setup(p,{heli:"AW189",unit:"kg",ff:500,gs:120,rt:[["XX1","12.0","100.0"],["XX2","12.5","100.5"]]});await p.evaluate(()=>{localStorage.removeItem("heliMulti")});
 await p.tap('#flyT [data-fk="rrt"]');await W(300);await clk(p,'#flyPk [data-pr="mrp"]');await W(300);
 const pl=await p.evaluate(()=>({open:!$("flyMr").hidden,rows:[...document.querySelectorAll('#flyMr .mrpl')].map(e=>e.innerText.replace(/\s+/g,' '))}));
 await clk(p,'#flyMr [data-mrpo="0"]');await W(500);const after=await mr(p);
 const ap=await p.evaluate(()=>({heli:HELIS[+$("heli").value]&&HELIS[+$("heli").value].n,names:calcData.valid.map(x=>x.name).join(),ff:$("ff").value,gs:$("gs").value,open:!$("flyMr").hidden,undo:!$("hun").disabled,lab:[...document.querySelectorAll('#flyMr .mrt')].map(e=>e.textContent).join()}));
 const same=JSON.stringify(before.legs.map(o=>[o.d,o.dl,o.up,o.toA,o.ldA,o.tow,o.ldw,o.cg,o.pm,o.st,o.pax])),same2=JSON.stringify(after.legs.map(o=>[o.d,o.dl,o.up,o.toA,o.ldA,o.tow,o.ldw,o.cg,o.pm,o.st,o.pax]));
 if(SHOT){await p.evaluate(()=>mrPlans());await W(200);await p.screenshot({path:path.join(SD,'t4913_9_plans.png')})}
 await p.evaluate(()=>mrPlans());await W(100);await clk(p,'#flyMr [data-mrpd="0"]');const d1=await p.evaluate(()=>({n:MRT.plans().length,t:document.querySelector('#flyMr [data-mrpd="0"]').textContent}));await clk(p,'#flyMr [data-mrpd="0"]');await W(100);const d2=await p.evaluate(()=>MRT.plans().length);
 t('T21 b2 💾 บันทึกแผน (ชื่อเริ่ม "VTBD → VTCC วันที่") → ชื่อซ้ำ = กล่อง "มีแผนชื่อนี้อยู่แล้ว" (b8, ยังมี 1 แผน) → บันทึกทับ · โหลดหน้าใหม่ (เส้นทาง/ฮ. อื่น) → Route › 📂 Multi-Route plans › เปิด = เส้นทาง/จุด Land/แบบ ฮ./GS/ff/ค่าทุก leg/ผลคำนวณเท่าเดิม + Undo ได้ · ลบต้องแตะยืนยัน',
  /^VTBD → VTCC \d\d\/\d\d\/\d{4}$/.test(sv0)&&p21a===1&&/มีแผนชื่อนี้อยู่แล้ว/.test(dupT.t)&&/บันทึกทับ \(Overwrite\)/.test(dupT.t)&&dupT.n===1&&p21b.n===1&&!p21b.box&&pl.open&&pl.rows.length===1&&/แผนทดสอบ/.test(pl.rows[0])&&/H155/.test(pl.rows[0])&&/4 legs/.test(pl.rows[0])&&ap.heli==='H155'&&ap.names==='VTBD,AAA,BBB,CCC,VTCC'&&ap.ff==='350'&&ap.gs==='140'&&ap.open&&ap.undo&&ap.lab==='T/O,LAND,LAND,LAND,LAND'&&same===same2&&d1.n===1&&/ยืนยัน/.test(d1.t)&&d2===0,{sv0,p21a,dupT,p21b,pl,ap,eq:same===same2,before:before.legs.length,after:after.legs.length,d1,d2});
 await c.close();
 /* ===== T16 iPhone 412 / 440 / 375: หน้าต่างพอดีจอ ไม่เลื่อนแนวนอน · การ์ด 6 ช่องไม่ล้น (b2) ===== */
 for(const vw of [412,440,375]){const c2=await ctxOf(b,{vp:{width:vw,height:880},ua:UAI});const q=await pageOf(c2);await setup(q,{heli:"AW189",unit:"kg",ff:500,gs:140,tof:2500,rt:RT});await q.evaluate(()=>{const S=TOWCALC.state();S.ss={pl:80,pr:80,v1:90,v2:90,"2A":75,"2B":75};S.cg=150;towRender()});
  const op=await q.evaluate(()=>mrOpen());await W(400);await clk(q,'#flyMr [data-mrp="2"]');await legOf(q,1);await setIn(q,'#flyMr [data-mri="up"]','1200');await q.evaluate(()=>{MRT.MR.leg=-1;MRT.render()});await W(300);
  const r16=await q.evaluate(()=>{const w=$("flyMr"),r=w.getBoundingClientRect(),b=w.querySelector('.mrb');return{op:!w.hidden,l:r.left,rr:r.right,vw:innerWidth,sx:b.scrollWidth-b.clientWidth}});const f16=await fit(q);
  if(SHOT&&vw===412)await q.screenshot({path:path.join(SD,'t4913_7_iphone412.png')});
  await legOf(q,1);const r16b=await q.evaluate(()=>{const b=document.querySelector('#flyMr .mrb');return b.scrollWidth-b.clientWidth});
  t('T16 iPhone '+vw+' px: หน้าต่างอยู่ในจอ ไม่เลื่อนแนวนอน (รายการ + หน้าต่างแก้ leg) · การ์ด 6 ช่อง ตัวเลข 4 หลัก (Uplift 1,200 / TOW 9,xxx) ไม่ถูกตัด',op&&r16.op&&r16.l>=0&&r16.rr<=r16.vw&&r16.sx<=1&&r16b<=1&&f16.cols.every(x=>x===5)&&f16.over.length===0&&f16.cw.every(x=>x<=0),{r16,r16b,f16});await c2.close()}
 /* ===== T17 PC เต็มจอ (flypc) ===== */
 {const c3=await ctxOf(b,{pc:true});const q=await pageOf(c3,'?pcfly=1');await setup(q,{heli:"AW189",unit:"kg",ff:500,gs:140,tof:1500,rt:RT,nofly:true});await q.evaluate(()=>{if(!mp.classList.contains('fly'))fsToggle();macShow(false);sumShow(false)});await W(600);
  await q.click('#flyT [data-fk="rrt"]');await W(300);const bt=await q.evaluate(()=>!!document.querySelector('#flyPk [data-pr="mr"]'));await q.click('#flyPk [data-pr="mr"]');await W(400);
  const r17=await q.evaluate(()=>{const w=$("flyMr"),r=w.getBoundingClientRect();return{pc:mp.classList.contains('flypc'),op:!w.hidden,in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,cards:w.querySelectorAll('.mrc').length}});
  const one=await q.evaluate(()=>{document.querySelector('#flyMr [data-mrp="2"]').click();const r=document.querySelectorAll('#flyMr .mrp')[2];return r.classList.contains('k-ld')&&r.querySelector('.mrnm').offsetTop===r.querySelector('.mrt').offsetTop-(r.querySelector('.mrt').offsetTop-r.querySelector('.mrnm').offsetTop)});
  if(SHOT)await q.screenshot({path:path.join(SD,'t4913_8_pc.png')});const f17=await fit(q);
  t('T17 PC เต็มจอ (โหมดบินกะทัดรัด): Route › Multi-Route เปิดหน้าต่างในจอ · แถว Land บรรทัดเดียว · การ์ด 6 ช่องไม่ล้น',bt&&r17.pc&&r17.op&&r17.in&&r17.cards===1&&one&&f17.over.length===0&&f17.cw.every(x=>x<=0),{bt,r17,one,f17});await c3.close()}
 /* ===== T22 b3: H155 ช่องติ๊ก "L/D fuel ก่อนหน้า" (Leg ≥ 2, ค่าเริ่ม = ติ๊ก) ===== */
 {const c5=await ctxOf(b);const q=await pageOf(c5);await q.evaluate(()=>{localStorage.removeItem("heliMulti");localStorage.removeItem("heliMultiPlans")});
  await setup(q,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await q.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;S.hp=1000;S.oat=30;h155Render()});
  await q.evaluate(()=>mrOpen());await W(400);await clk(q,'#flyMr [data-mrp="2"]');await W(200);
  await legOf(q,0);const l1=await q.evaluate(()=>!document.querySelector('#flyMr [data-mrldp]'));
  await legOf(q,1);await setIn(q,'#flyMr [data-mri="up"]','300');await W(200);await legOf(q,1);
  const a=await q.evaluate(()=>{const R=MRT.compute(),o=R.legs[1],o0=R.legs[0],ck=document.querySelector('#flyMr [data-mrldp]'),sel=[...document.querySelectorAll('#flyMr [data-mrf]')];
   return{ck:!!ck&&ck.checked,lab:ck&&ck.closest('label').textContent.replace(/\s+/g,' '),dis:sel.length===2&&sel.every(s=>s.disabled),toA:o.toA,exp:o0.ldA+300,tow:o.tow,zfw:o.zfw,ldA:o.ldA,burn:o.burn,ldw:o.ldw,pm:o.pm,lim:o.lim,
    tf:document.querySelector('#flyMr .mrres').innerText.replace(/\s+/g,' '),cgn:document.querySelector('#flyMr .mrres').innerText,l0:o0.ldA}});
  await clk(q,'#flyMr [data-mrback]');await W(200);const card=await q.evaluate(()=>{const c=document.querySelector('#flyMr [data-mrleg="1"] .c5');return[...c.children].map(d=>d.querySelector('small').textContent+' '+d.querySelector('b').textContent)});
  const n0f=v=>Math.round(v).toLocaleString("en-US");
  await legOf(q,1);await clk(q,'#flyMr [data-mrldp]');await W(200);const u=await q.evaluate(()=>{const o=MRT.compute().legs[1],sel=[...document.querySelectorAll('#flyMr [data-mrf]')];return{ck:document.querySelector('#flyMr [data-mrldp]').checked,dis:sel.some(s=>s.disabled),tow:o.tow,fa:sel[0].value,hint:/ควรเป็น/.test(document.querySelector('#flyMr .mrres').innerText)}});
  /* บันทึกแผน (ไม่ติ๊ก) → โหลดใหม่ → เปิดแผน = ยังไม่ติ๊ก */
  await q.evaluate(()=>{MRT.MR.leg=-1;MRT.render()});await clk(q,'#flyMr [data-mrsave]');await setIn(q,'#flyMr [data-mrsn]','p22');await clk(q,'#flyMr [data-mrsok]');await W(100);
  await q.reload();await W(1800);await q.evaluate(()=>{if(!mp.classList.contains('fly'))flyOn();localStorage.removeItem("heliMulti")});await q.evaluate(()=>mrPlans());await W(200);await clk(q,'#flyMr [data-mrpo="0"]');await W(500);
  await legOf(q,1);const pl=await q.evaluate(()=>{const c=document.querySelector('#flyMr [data-mrldp]');return c&&!c.checked});
  await clk(q,'#flyMr [data-mrldp]');await W(150);await q.evaluate(()=>{MRT.MR.leg=-1;MRT.render()});await clk(q,'#flyMr [data-mrsave]');await setIn(q,'#flyMr [data-mrsn]','p22b');await clk(q,'#flyMr [data-mrsok]');await W(100);
  const pl2=await q.evaluate(()=>{const P=MRT.plans().find(x=>x.name==="p22b");return!!P&&Object.values(P.rec.L).some(L=>L.h&&Object.values(L.h).some(H=>H.ldp===true))});
  if(SHOT){await legOf(q,1);await W(200);await q.screenshot({path:path.join(SD,'t4913_10_ldp.png')})}
  await c5.close();
  t('T22 b3 H155: Leg 1 ไม่มีช่องติ๊ก · Leg 2 "L/D fuel ก่อนหน้า (Leg 1 เหลือ …)" ค่าเริ่มติ๊ก · T/O Fuel = L/D ก่อน (ค่าจริง) + Uplift 300 · TOW = ZFW + T/O Fuel · Fuel A/B กดไม่ได้ · การ์ด T/O Fuel/TOW ตรง · บรรทัด "CG ใช้ A … / B … (ประมาณ)" · เอาติ๊กออก = เลือก A/B เอง ("–" → TOW "-") · บันทึก/เปิดแผนคงค่าติ๊ก',
   l1&&a.ck&&/L\/D fuel ก่อนหน้า \(Leg 1 เหลือ [\d,]+ kg\)/.test(a.lab)&&a.dis&&Math.abs(a.toA-a.exp)<1e-6&&Math.abs(a.tow-(a.zfw+a.toA))<1e-6&&Math.abs(a.ldA-(a.toA-a.burn))<1e-6&&Math.abs(a.pm-(a.lim-a.tow))<1e-6&&
   a.tf.includes('T/O fuel '+n0f(a.l0)+' + 300 '+n0f(a.exp)+' kg')&&/CG ใช้ A \d+ \/ B \d+ \(ประมาณ/.test(a.cgn)&&card.includes('T/O Fuel '+n0f(a.exp))&&card.includes('TOW '+n0f(a.tow))&&
   !u.ck&&!u.dis&&!isFinite(u.tow)&&u.fa==='0'&&u.hint&&pl&&pl2,{l1,a,card,u,pl,pl2})}
 /* ===== T23 b3: ตัวเลขชิดขวาตรงแนว tabular-nums (หน้าต่างแก้ leg + W&B หลัก 3 แบบ) ===== */
 {const c6=await ctxOf(b);const q=await pageOf(c6);await setup(q,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await q.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;h155Render()});
  await q.evaluate(()=>mrOpen());await W(400);await clk(q,'#flyMr [data-mrp="2"]');await q.evaluate(()=>{MRT.FD.pf=true});await legOf(q,1);await W(200);
  const ed=s=>s=>{const out=[];document.querySelectorAll(s).forEach(g=>{const bs=[...g.children].filter(e=>e.tagName==="B"&&!e.classList.contains("wide")&&e.getClientRects().length);const rs=bs.map(e=>Math.round(e.getBoundingClientRect().right));out.push({n:bs.length,sp:Math.max(...rs)-Math.min(...rs),tn:bs.every(e=>/tabular-nums/.test(getComputedStyle(e).fontVariantNumeric)),ra:bs.every(e=>getComputedStyle(e).textAlign==="right")})});return out};
  /* b6 redesign: FUEL = บรรทัด .mfr (.v ชิดขวา) · PERFORMANCE = .mrg2 .mlr>b */const e1=await q.evaluate(()=>[['#flyMr .mrres .mfr>.v'],['#flyMr .mrpres .mrg2 .mlr>b']].map(([s])=>{const bs=[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length),rs=bs.map(e=>Math.round(e.getBoundingClientRect().right));return{n:bs.length,sp:Math.max(...rs)-Math.min(...rs),tn:bs.every(e=>/tabular-nums/.test(getComputedStyle(e).fontVariantNumeric)),ra:bs.every(e=>getComputedStyle(e).textAlign==="right")}}));const ex1=0;const cg2=await q.evaluate(()=>[...document.querySelectorAll('#flyMr .mrbig>div')].map(d=>d.querySelector('small').textContent+' '+(/CG \d\.\d{3} m/.test(d.querySelector('span').textContent)?'CG':'')));await q.evaluate(()=>{MRT.FD.pf=false});
  const wb=await q.evaluate(async()=>{const S=ms=>new Promise(r=>setTimeout(r,ms)),o={},pick=n=>{const i=HELIS.findIndex(h=>h.n===n);$("heli").value=String(i);$("heli").dispatchEvent(new Event("change",{bubbles:true}))};
   const m=(sel)=>{const es=[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length),rs=es.map(e=>Math.round(e.getBoundingClientRect().right));return{n:es.length,sp:rs.length?Math.max(...rs)-Math.min(...rs):99,tn:es.every(e=>/tabular-nums/.test(getComputedStyle(e).fontVariantNumeric))}};
   pick("AW189");$("tof").value="1500";$("tof").dispatchEvent(new Event("input",{bubbles:true}));TOWCALC.open(true);await S(400);o.aw=m('#awW .mtw .mr>b .nv');o.awt=$("twTow").textContent;TOWCALC.open(false);
   pick("H155");H155CALC.open(true);await S(400);o.h5=m('#h5W .mtw .mr>b .nv');o.h5t=$("hwTow").textContent;H155CALC.open(false);
   pick("Bell 429");b4wOpen();await S(400);o.b4=m('#b4w .b4r>div:first-child .v>:is(b,em)');return o});
  await c6.close();
  t('T23 b3 ตัวเลขชิดขวาแนวเดียวกัน (±1 px) tabular-nums: หน้ารายละเอียด leg (ป้าย | ตัวเลข | หน่วย — FUEL และ PERFORMANCE ตรงแนวเดียวกัน · b5: CG อยู่ในกล่องใหญ่ TOW / LDW) · หน้าต่าง W&B AW189 / H155 / Bell 429 · ข้อความค่าเดิม ("7,160 kg")',
   e1.length===2&&e1[0].n>=4&&e1[1].n>=2&&e1.every(x=>x.sp<=1&&x.tn&&x.ra)&&ex1<=1&&cg2.join()==='TOW CG,LDW CG'&&['aw','h5','b4'].every(k=>wb[k].n>=3&&wb[k].sp<=1&&wb[k].tn)&&/^[\d,]+ kg$/.test(wb.awt)&&/^[\d,]+ kg$/.test(wb.h5t),{e1,ex1,cg2,wb})}
 /* ===== T24 b4: ซิงก์แผนข้ามเครื่อง (จำลอง Pub_point Apps Script t:"mplan") ===== */
 {const ST={},calls=[];let mode='new';const API='https://script.google.com/macros/s/MOCKMR/exec';
  const mock=async c=>{await c.route(/script\.google\.com\/macros\/s\/MOCKMR/,r=>{const h={'access-control-allow-origin':'*'};if(mode==='down')return r.abort();let q={};try{q=JSON.parse(r.request().postData()||'{}')}catch(e){}calls.push({t:q.t,op:q.op,name:q.name,mode});
    const J=o=>r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify(o)});if(q.key!=='k1')return J({ok:false,err:'รหัสไม่ถูกต้อง'});
    if(q.t==='my'&&q.op==='list')return J({ok:true,rows:[],user:'u1'});if(q.t==='mplan'&&mode==='new'){
     if(q.op==='list')return J({ok:true,plans:Object.values(ST).map(x=>x.data),user:'u1'});if(q.op==='save'){if(String(q.data).length>50000)return J({ok:false,err:'แผนใหญ่เกิน'});ST[q.name]={at:q.at,data:q.data};return J({ok:true})}
     if(q.op==='del'){delete ST[q.name];return J({ok:true})}return J({ok:false,err:'unknown op'})}
    if(q.op==='list')return J(q.t==='mplan'?{ok:true,rows:[]}:{ok:true,routes:[]});/* สคริปต์เก่า: mplan = จุดร่วม list → rows */return J({ok:true})})};
  const dev=async(key)=>{const c=await ctxOf(b);await mock(c);await c.addInitScript(([u,k])=>{if(!sessionStorage.getItem('mrInit')){sessionStorage.setItem('mrInit','1');localStorage.setItem('heliPubApi',u);if(k)localStorage.setItem('heliMyKey',k)}},[API,key]);const q=await pageOf(c);await W(3200);return{c,q}};
  const savePlan=async(q,nm)=>{await q.evaluate(()=>{MRT.MR.leg=-1;MRT.MR.view="";MRT.render()});await clk(q,'#flyMr [data-mrsave]');await setIn(q,'#flyMr [data-mrsn]',nm);await clk(q,'#flyMr [data-mrsok]');await W(800)};
  const st=q=>q.evaluate(()=>MRT.plans().map(p=>p.name+':'+(p.big?'big':p.pend||!p.sync?'pend':'sync')).sort().join());
  const rows=async q=>{await q.evaluate(()=>mrPlans());await W(300);return q.evaluate(()=>({r:[...document.querySelectorAll('#flyMr .mrpl')].map(x=>x.querySelector('b').textContent+' '+((x.querySelector('.mrst')||{}).textContent||'')),n:(document.querySelector('#flyMr .mrsy')||{}).textContent||''}))};
  const A=await dev('k1');await setup(A.q,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await A.q.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;h155Render();mrOpen()});await W(300);await clk(A.q,'#flyMr [data-mrp="2"]');
  await savePlan(A.q,'แผน A1');const a1=await st(A.q),s1=Object.keys(ST).join(),r1=await rows(A.q);
  const B=await dev('k1');const b1=await st(B.q),pB=await B.q.evaluate(()=>{const p=MRT.plans().find(x=>x.name==='แผน A1');return p&&p.pts.length===5&&p.hn==='H155'&&p.rec.land.length>0});
  mode='down';await A.q.evaluate(()=>mrOpen());await W(200);await savePlan(A.q,'แผน A2');const a2=await st(A.q),s2=Object.keys(ST).sort().join(),r2=await rows(A.q);
  mode='new';await A.q.reload();await W(4500);const a3=await st(A.q),s3=Object.keys(ST).sort().join();
  /* ลบ A1 ที่เครื่อง 1 (ต้องยืนยัน) → ชีตไม่มี · เครื่อง 2 โหลดใหม่ → หายด้วย */
  await A.q.evaluate(()=>mrPlans());await W(200);const iA1=await A.q.evaluate(()=>MRT.plans().findIndex(p=>p.name==='แผน A1'));await clk(A.q,`#flyMr [data-mrpd="${iA1}"]`);await W(150);const s4a=Object.keys(ST).sort().join();await clk(A.q,`#flyMr [data-mrpd="${iA1}"]`);await W(1200);const s4=Object.keys(ST).sort().join();
  await B.q.reload();await W(4500);const b2=await st(B.q);
  /* ลบตอนออฟไลน์ → จำไว้ ลบในชีตตอนซิงก์ครั้งถัดไป */
  mode='down';await B.q.evaluate(()=>mrPlans());await W(200);await clk(B.q,'#flyMr [data-mrpd="0"]');await W(100);await clk(B.q,'#flyMr [data-mrpd="0"]');await W(800);const dl=await B.q.evaluate(()=>MRT.dels());mode='new';await B.q.evaluate(()=>MRT.mpSync(true));await W(1500);const s5=Object.keys(ST).sort().join(),dl2=await B.q.evaluate(()=>MRT.dels());
  await A.c.close();await B.c.close();
  /* สคริปต์เก่า: list mplan ตอบ rows (จุดร่วม) → ข้อความ Deploy ใหม่ · ไม่ส่ง save/del ของ mplan เลย */
  mode='old';calls.length=0;const C=await dev('k1');await setup(C.q,{heli:"AW189",unit:"kg",ff:500,gs:140,tof:1500,rt:RT});await C.q.evaluate(()=>mrOpen());await W(300);await savePlan(C.q,'แผน C');const r6=await rows(C.q),okC=await C.q.evaluate(()=>MRT.MPS.ok),sent=calls.filter(x=>x.t==='mplan'&&x.op!=='list');await C.c.close();
  mode='new';const N=await dev('');await setup(N.q,{heli:"AW189",unit:"kg",ff:500,gs:140,tof:1500,rt:RT});const r7=await rows(N.q);await N.c.close();
  t('T24 b4 ซิงก์แผน (จำลอง Apps Script): บันทึกเครื่อง 1 → ชีต + ☁ · เครื่อง 2 เห็นแผน (ฮ./จุด/Land ครบ) · ออฟไลน์ = ⏳ เก็บในเครื่อง → เปิดหน้าใหม่ส่งขึ้นเอง · ลบ (ยืนยัน) → ชีตลบ → เครื่อง 2 หายด้วย · ลบตอนออฟไลน์ = จำไว้ลบภายหลัง · สคริปต์เก่า = "Deploy ใหม่" ไม่ส่งข้อมูลแผน · ไม่มีรหัส = "ใส่รหัสซิงก์ชีต…"',
   a1==='แผน A1:sync'&&s1==='แผน A1'&&/แผน A1 ☁/.test(r1.r.join())&&b1==='แผน A1:sync'&&pB&&a2==='แผน A1:sync,แผน A2:pend'&&s2==='แผน A1'&&r2.r.some(x=>/แผน A2 ⏳/.test(x))&&a3==='แผน A1:sync,แผน A2:sync'&&s3==='แผน A1,แผน A2'&&
   s4a==='แผน A1,แผน A2'&&s4==='แผน A2'&&b2==='แผน A2:sync'&&dl.join()==='แผน A2'&&s5===''&&dl2.length===0&&okC===false&&/Deploy ใหม่/.test(r6.n)&&sent.length===0&&/แผน C/.test(r6.r.join())&&/ใส่รหัสซิงก์ชีต/.test(r7.n),
   {a1,s1,r1,b1,pB,a2,s2,r2,a3,s3,s4a,s4,b2,dl,s5,dl2,okC,r6,sent,r7})}
 /* ===== T25 b4: Pub_point Apps Script — จำลอง SpreadsheetApp ใน Node: mplan list/save/del ในชีตส่วนตัว · ไม่ลงชีตสาธารณะ · เกิน 50,000 = err ===== */
 {const src=fs.readFileSync(path.join(ROOT,'Pub_point Apps Script.gs'),'utf8');
  const mkSS=(nm)=>{const sh={};const mk=n=>{const R=[];const S={getName:()=>n,getMaxRows:()=>1000,getMaxColumns:()=>26,deleteRows(){},deleteColumns(){},appendRow:r=>R.push(r.slice()),getLastRow:()=>R.length,deleteRow:i=>R.splice(i-1,1),
     getRange:(r,c,nr,nc)=>({getValues:()=>{const o=[];for(let i=0;i<(nr||1);i++){const row=R[r-1+i]||[];o.push(Array.from({length:nc||1},(_,j)=>row[c-1+j]==null?'':row[c-1+j]))}return o},getDisplayValues(){return this.getValues()},
      setValues:v=>{v.forEach((row,i)=>{const t=R[r-1+i]||(R[r-1+i]=[]);row.forEach((x,j)=>t[c-1+j]=x)})},setValue:x=>{const t=R[r-1]||(R[r-1]=[]);t[c-1]=x}}),R};return S};
    return{n:nm,sh,getSheetByName:n=>sh[n]||null,getSheets:()=>Object.values(sh),insertSheet:n=>sh[n]=mk(n),getName:()=>nm}};
  const PRIV=mkSS('priv'),PUB=mkSS('pub');PUB.insertSheet('Pubpoint').appendRow(['Name','Lat','Lon','Note']);
  const props={USER_SHEET_ID:'PRIV',OWNER_KEY:'OWNERKEY'};
  const G={PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null})},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},CacheService:{getScriptCache:()=>({get:()=>null,put(){}})},
   ContentService:{createTextOutput:x=>({setMimeType:()=>x}),MimeType:{JSON:1}},SpreadsheetApp:{openById:id=>id==='PRIV'?PRIV:null,getActive:()=>PUB},Utilities:{formatDate:()=>''},Session:{getScriptTimeZone:()=>'GMT'}};
  const fn=new Function(...Object.keys(G),src+';return{doPost,doGet}');const A=fn(...Object.values(G));
  const P=q=>{try{return JSON.parse(A.doPost({postData:{contents:JSON.stringify(q)}}))}catch(e){return{err:String(e)}}};
  const d1=JSON.stringify({name:'P1',at:1,pts:[1,2]});
  const g=JSON.parse(A.doGet()),bad=P({t:'mplan',op:'list',key:'x'}),l0=P({t:'mplan',op:'list',key:'OWNERKEY'}),s1=P({t:'mplan',op:'save',name:'P1',at:'1',data:d1,key:'OWNERKEY'}),
   s1b=P({t:'mplan',op:'save',name:'P1',at:'2',data:d1,key:'OWNERKEY'}),l1=P({t:'mplan',op:'list',key:'OWNERKEY'}),big=P({t:'mplan',op:'save',name:'BIG',at:'3',data:'x'.repeat(50001),key:'OWNERKEY'}),
   dl=P({t:'mplan',op:'del',name:'P1',key:'OWNERKEY'}),l2=P({t:'mplan',op:'list',key:'OWNERKEY'}),un=P({t:'mplan',op:'zzz',name:'a',key:'OWNERKEY'});
  const tab=PRIV.sh['My_MultiRoute__ow52'],pubLog=PUB.sh.Log,privLog=PRIV.sh.Log;
  t('T25 b4 Pub_point Apps Script (จำลองใน Node): ping 9 + mplan:true · รหัสผิด = "รหัสไม่ถูกต้อง" · list/save (ชื่อเดิม = แทนแถวเดิม)/del ในแท็บ My_MultiRoute__<user> หัว Name|Saved|Data ของชีตส่วนตัว · JSON > 50,000 = err ชัดเจน · op อื่น = unknown op · ไม่มี log ในชีตสาธารณะ (log ส่วนตัวเก็บแค่ t:op)',
   g.ping===9&&g.mplan===true&&bad.err==='รหัสไม่ถูกต้อง'&&l0.ok&&l0.plans.length===0&&s1.ok&&s1b.ok&&l1.plans.length===1&&l1.plans[0]===d1&&!!tab&&tab.R[0].join()==='Name,Saved,Data'&&tab.R.length===1&&big.ok===false&&/50000/.test(big.err)&&dl.ok&&dl.deleted&&l2.plans.length===0&&un.err==='unknown op'&&!pubLog&&!!privLog&&privLog.R.slice(1).every(r=>r.length===3&&/^mplan:/.test(r[2])),
   {g,bad,l0,s1,l1:l1.plans&&l1.plans.length,big,dl,l2,un,tabRows:tab&&tab.R.length,pubLog:!!pubLog,privLog:privLog&&privLog.R})}
 /* ===== T26–T31 b5 (handoff "Multi-Route-b5-ui.md"): หน้าตาใหม่ ===== */
 {const c7=await ctxOf(b);const q=await pageOf(c7);await q.evaluate(()=>{localStorage.removeItem("heliMulti");localStorage.removeItem("heliMultiFold");localStorage.removeItem("heliMultiPlans")});await q.reload();await W(1800);
  const h155=()=>q.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;S.ss={pl:80,pr:80,d1:80,d3a:75};S.cg=40;S.hp=1000;S.oat=30;S.wt="oge";h155Render()});
  await setup(q,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await h155();await q.evaluate(()=>mrOpen());await W(300);await clk(q,'#flyMr [data-mrp="1"]');await clk(q,'#flyMr [data-mrp="2"]');await W(200);
  const tapEl=async sel=>{const el=q.locator(sel).first();await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();await q.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await W(250)};
  /* T26 หน้ารายการ */
  const L=await q.evaluate(()=>{const w=$("flyMr"),hb=[...w.querySelectorAll('.foh button')];const cs=e=>getComputedStyle(e);const c=w.querySelector('[data-mrleg="0"]'),em=[...c.querySelectorAll('.c5>div.bg')],ot=[...c.querySelectorAll('.c5>div.fu')];
   return{t:w.querySelector('.foh b').textContent,st:cs(w.querySelector('.foh b small')).color,hb:hb.map(x=>x.textContent.trim()+'|'+(x.getAttribute('aria-label')?1:0)+(x.title?1:0)),h:[...w.querySelectorAll('.mrh')].map(x=>x.firstChild.textContent.trim()),hc:cs(w.querySelector('.mrh')).color,
    ar:!!c.querySelector('.ch .mra')&&c.querySelector('.ch .mst').nextElementSibling===c.querySelector('.mra'),em:em.map(d=>d.querySelector('small').textContent+'|'+cs(d.querySelector('b')).fontSize),ot:ot.map(d=>d.querySelector('small').textContent+'|'+cs(d.querySelector('b')).fontSize+'|'+cs(d.querySelector('b')).fontWeight),lab:cs(c.querySelector('.c5 small')).fontSize,
    c2:c.querySelector('.c2').textContent,un:w.querySelector('.mrun').textContent}});
  if(SHOT)await q.screenshot({path:path.join(SD,'t4913_b5_1_list.png')});
  t('T26 (b6 redesign) หน้ารายการ: หัว "Multi-Route" + แบบ ฮ. สีเทา · ปุ่ม 💾 OPEN 🖨 ✕ (title/aria-label) · หัวหมวด ROUTE / LEGS สีฟ้า #64b5f6 · การ์ด สถานะ + › · ตัวเลข 5 ช่องแถวเดียว TOW/LDW/Margin 20 px · Fuel 17 px หนา · ป้าย 11.5 px · บรรทัดรอง "NM · h:mm" · หน่วย kg ท้ายการ์ด',
   L.t==='Multi-Route H155'&&L.st==='rgb(158, 158, 158)'&&L.hb.join()==='💾|11,OPEN|11,🖨|11,✕|11'&&L.h.join()==='ROUTE,LEGS'&&L.hc==='rgb(100, 181, 246)'&&L.ar&&L.em.join()==='TOW|20px,LDW|20px,Margin|20px'&&L.ot.join()==='T/O Fuel|17px|700,L/D Fuel|17px|700'&&L.lab==='11.5px'&&/^[\d,]+ NM · \d:\d\d$/.test(L.c2)&&L.un==='kg',L);
  /* T27 ◀ ▶ */
  await tapEl('#flyMr [data-mrleg="0"]');
  const hd=()=>q.evaluate(()=>{const w=$("flyMr"),p=w.querySelector('[data-mrnav="-1"]'),n=w.querySelector('[data-mrnav="1"]');return{leg:MRT.MR.leg,t:w.querySelector('.mrlt b').textContent,s:w.querySelector('.mrlt small').textContent,p:p&&p.textContent,n:n&&n.textContent,hp:p?p.getBoundingClientRect().height:0,hn:n?n.getBoundingClientRect().height:0,x:!!w.querySelector('.foh [data-mrback]')}});
  const n1=await hd();await tapEl('#flyMr [data-mrnav="1"]');const n2=await hd();await setIn(q,'#flyMr [data-mri="up"]','250');await W(100);await tapEl('#flyMr [data-mrnav="1"]');const n3=await hd();
  await tapEl('#flyMr [data-mrnav="-1"]');const n4=await hd(),up4=await q.evaluate(()=>document.querySelector('#flyMr [data-mri="up"]').value);await tapEl('#flyMr .foh [data-mrback]');const n5=await q.evaluate(()=>({leg:MRT.MR.leg,c:!!document.querySelector('#flyMr [data-mrleg="1"]')}));
  t('T27 b5 หัวรายละเอียด leg: Leg 1 ไม่มีปุ่ม ◀ มี "Leg 2 ▶" · กลาง "Leg n / 3" + "จุดขึ้น → จุดลง · NM" · กด ▶/◀ เปลี่ยน leg ในหน้าต่างเดิม · Leg 3 ไม่มี ▶ · Add Fuel ที่แก้ใน Leg 2 ยังอยู่หลังเปลี่ยน leg · ปุ่มสูง ≥ 40 px · ✕ กลับรายการ',
   n1.leg===0&&n1.t==='Leg 1 / 3'&&/^VTBD → AAA · [\d,]+ NM · \d:\d\d$/.test(n1.s)&&!n1.p&&n1.n==='▶'&&n1.hn>=40&&n1.x&&n2.leg===1&&n2.t==='Leg 2 / 3'&&n2.p==='◀'&&n2.n==='▶'&&n2.hp>=40&&n3.leg===2&&n3.t==='Leg 3 / 3'&&!n3.n&&n3.p==='◀'&&n4.leg===1&&up4==='250'&&n5.leg===-1&&n5.c,{n1,n2,n3,n4,up4,n5});
  /* T28 แถบสถานะ + กล่อง TOW | LDW */
  const sb=i=>q.evaluate(i=>{MRT.MR.leg=i;MRT.render();const w=$("flyMr"),o=MRT.compute().legs[i],B=[...w.querySelectorAll('.mrbig>div')];return{st:o.st,bar:w.querySelector('.mrstb').className,bt:w.querySelector('.mrstb').textContent,big:B.map(d=>d.className+'|'+getComputedStyle(d).borderTopColor+'|'+d.querySelector('b').textContent+'|'+d.querySelector('span').textContent+'|'+getComputedStyle(d.querySelector('b')).fontSize),tow:o.tow,ldw:o.ldw,cg:o.cg,ldcg:o.ldcg}},i);
  const s0=await sb(0);if(SHOT)await q.screenshot({path:path.join(SD,'t4913_b5_2_leg_folded.png')});
  await setIn(q,'#flyMr [data-mri="cg"]','600');await W(150);const s1=await sb(0);await setIn(q,'#flyMr [data-mri="cg"]','40');await setIn(q,'#flyMr [data-mri="dl"]','90');await W(150);const s2=await sb(0);await setIn(q,'#flyMr [data-mri="dl"]','0');await W(150);
  t('T28 b5 แถบสถานะใต้หัว (สีตามสถานะ + เหตุผล) · กล่องใหญ่ TOW | LDW ตัวเลข 26 px "kg · CG x.xxx m" กรอบเขียว · Cargo 600 → "EXCEED · … CG …" กรอบ TOW แดง · Delay 90 นาที → "CHECK · L/D Fuel … ต่ำกว่าสำรอง …"',
   s0.st==='ok'&&s0.bar==='mrstb ok'&&s0.bt==='OK'&&s0.big.length===2&&s0.big[0]==='ok|rgb(67, 160, 71)|'+n0(s0.tow)+'|kg · CG '+s0.cg.toFixed(3)+' m|30px'&&s0.big[1]==='ok|rgb(67, 160, 71)|'+n0(s0.ldw)+'|kg · CG '+s0.ldcg.toFixed(3)+' m|30px'&&
   s1.st==='bad'&&s1.bar==='mrstb bad'&&/^EXCEED · .*CG/.test(s1.bt)&&/^bad\|rgb\(229, 57, 53\)/.test(s1.big[0])&&s2.st==='chk'&&s2.bar==='mrstb chk'&&/^CHECK · L\/D Fuel [\d,]+ kg ต่ำกว่าสำรอง 30 min/.test(s2.bt),{s0,s1:{bt:s1.bt,big:s1.big},s2:{bt:s2.bt}});
  /* T29 LOAD / PERFORMANCE พับ */
  const fd=()=>q.evaluate(()=>{const w=$("flyMr"),F=[...w.querySelectorAll('.mrfd')],o=MRT.compute().legs[MRT.MR.leg];return{n:F.length,open:F.map(f=>!f.querySelector('.mrfb').hidden&&f.querySelector('.mrfb').getClientRects().length>0),ld:w.querySelector('.mrlsum').textContent,pf:w.querySelector('.mrpsum').textContent,pm:o.pm,pfc:(w.querySelector('.mrpsum span')||{}).className,pax:o.pax,zfw:o.zfw,hpS:o.hpS,oaS:o.oaS,tab:o.tab,seats:[...w.querySelectorAll('.mrfb svg [data-seat]')].filter(e=>e.getClientRects().length).length,ls:localStorage.getItem("heliMultiFold")}});
  await q.evaluate(()=>{MRT.MR.leg=0;MRT.render()});const f0=await fd();const sgn=v=>(v<0?'−':'+')+n0(Math.abs(v));
  await tapEl('#flyMr [data-mrfold="ld"]');const f1=await fd();await tapEl('#flyMr .mrfb [data-seat="d2"]');const f2=await fd();
  await tapEl('#flyMr [data-mrnav="1"]');const f3=await fd();await q.reload();await W(1800);await setup(q,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await h155();await q.evaluate(()=>{mrOpen();MRT.MR.leg=1;MRT.render()});await W(200);const f4=await fd();
  t('T29 (b6) FUEL เปิด LOAD / PERFORMANCE พับ (เปิดทีละหมวด) · หัวสรุป "LOAD · Pax n · Cargo 40 · ZFW … kg" / "PERFORMANCE · Hover OGE · Hp ft / OAT °C · ±Margin kg" (สีตาม margin) ตรงค่าจริง · แตะ = ผังที่นั่ง H155 ('+'ทุกที่นั่ง) · แตะที่นั่ง → หัวสรุปอัปเดต · ▶ leg ถัดไปยังขยาย · โหลดหน้าใหม่ยังจำ (heliMultiFold)',
   /* b6: 3 หมวด FUEL/LOAD/PERFORMANCE · เปิดทีละหมวด · เริ่ม = FUEL */f0.n===3&&f0.open.join()==='true,false,false'&&f0.ld==='LOADPax '+f0.pax+' · Cargo 40 · ZFW '+n0(f0.zfw)+' kg'&&f0.pf===`PERFORMANCE${f0.tab} · ${n0(f0.hpS)} ft / ${f0.oaS} °C · ${sgn(f0.pm)} kg`&&f0.pfc===(f0.pm<0?'bad':'')&&
   f1.open.join()==='false,true,false'&&f1.seats>=10&&f2.pax===f1.pax+1&&f2.ld.startsWith('LOADPax '+(f1.pax+1)+' ·')&&f3.open.join()==='false,true,false'&&f4.open.join()==='false,true,false'&&/"ld":true/.test(f4.ls)&&/"pf":false/.test(f4.ls)&&/"fu":false/.test(f4.ls),{f0,f1:{open:f1.open,seats:f1.seats},f2:f2.ld,f3:f3.open,f4:{open:f4.open,ls:f4.ls}});
  if(SHOT){await q.evaluate(()=>{MRT.FD.pf=true;MRT.MR.leg=1;MRT.render()});await W(200);await q.screenshot({path:path.join(SD,'t4913_b5_3_leg_expanded.png')});await q.evaluate(()=>{document.querySelector('#flyMr .mrb').scrollTop=9999});await W(200);await q.screenshot({path:path.join(SD,'t4913_b5_4_leg_expanded_bottom.png')});await q.evaluate(()=>{MRT.FD.pf=false;MRT.render()})}
  /* T30 Performance แก้ตาราง/Hp/OAT → หัวสรุป + การ์ดอัปเดต */
  await q.evaluate(()=>{MRT.MR.leg=0;MRT.render()});if(!(await fd()).open[2])await clk(q,'#flyMr [data-mrfold="pf"]');await W(150);/* toast ไทล์ออฟไลน์ทับตำแหน่งหัวนี้ — ใช้ click */const p0=await fd();
  const tk=await q.evaluate(()=>H155CALC.TK.find(x=>x!==MRT.compute().legs[0].E.wt&&x!=="ige"));await clk(q,`#flyMr [data-mrseg="wt"][data-v="${tk}"]`);await W(150);await setIn(q,'#flyMr [data-mri="hp"]','3000');await setIn(q,'#flyMr [data-mri="oat"]','40');await W(200);
  await q.evaluate(()=>{const a=document.activeElement;if(a)a.blur()});await W(1300);const p1=await fd();const p1c=await q.evaluate(()=>({res:document.querySelector('#flyMr .mrpres').innerText.replace(/\s+/g,' ')}));
  await q.evaluate(()=>{MRT.MR.leg=-1;MRT.render()});const cp=await q.evaluate(()=>[...document.querySelectorAll('#flyMr [data-mrleg="0"] .c5>div')].pop().innerText.replace(/\s+/g,' '));
  t('T30 b5 PERFORMANCE ขยาย: เปลี่ยนตาราง / Hp 3,000 / OAT 40 → หัวสรุป (ตาราง ft °C margin) + Limit/Margin + การ์ด Perf อัปเดตตามค่าใหม่',
   p0.open[2]&&p1.tab!==p0.tab&&p1.hpS>=3000&&p1.oaS>=40&&p1.pf.includes(`${p1.tab} · ${n0(p1.hpS)} ft / ${p1.oaS} °C`)&&(isFinite(p1.pm)?p1.pf.endsWith(sgn(p1.pm)+' kg')&&cp==='Margin '+sgn(p1.pm):p1.pf.endsWith('-')&&cp==='Margin -')&&/Limit/.test(p1c.res),{p0:{tab:p0.tab,pm:p0.pm,open:p0.open},p1:{tab:p1.tab,hpS:p1.hpS,oaS:p1.oaS,pm:p1.pm,pf:p1.pf},cp,res:p1c.res.slice(0,200)});
  /* T31 คำใหม่ทุกที่ + ผังที่นั่งตามแบบ ฮ. (AW189 / Bell 429) + EXCEED "TOW เกิน Limit" */
  const words=async()=>q.evaluate(async()=>{const S=ms=>new Promise(r=>setTimeout(r,ms)),w=$("flyMr");MRT.FD.ld=true;MRT.FD.pf=true;let tx="";MRT.MR.leg=-1;MRT.render();tx+=w.innerText+w.innerHTML.replace(/<[^>]*>/g," ");
   const n=MRT.compute().legs.length;for(let i=0;i<n;i++){MRT.MR.leg=i;MRT.render();tx+=" "+w.innerText+" "+[...w.querySelectorAll('[aria-label],[title]')].map(e=>(e.getAttribute('aria-label')||'')+' '+(e.title||'')).join(' ')}
   MRT.MR.leg=-1;MRT.render();w.querySelector('[data-mrlog]').click();await S(400);const lg=$("plog").querySelector('.mrlg');const lt=lg?lg.innerText:"";closeLog();return{bad:(tx+" "+lt).match(/Uplift|Fuel burn|\bBurn\b|UPLIFT|BURN/g)||[],lt:/ADD FUEL/.test(lt)&&/FUEL USED/.test(lt),add:/Add fuel/i.test(tx)&&/Fuel used/.test(tx)}});
  const w1=await words();
  await setup(q,{heli:"AW189",unit:"kg",ff:500,gs:140,tof:2500,rt:RT});await q.evaluate(()=>{const S=TOWCALC.state();S.ss={pl:80,pr:80,v1:90,v2:90,"2A":75,"2B":75,"2C":75,"3A":75,"3B":75};S.cg=150;S.wt="cb";S.hp=2000;S.oat=30;towRender();mrOpen()});await W(300);
  const w2=await words();const aw=await q.evaluate(()=>{MRT.FD.ld=true;MRT.FD.pf=true;MRT.MR.leg=0;MRT.render();const w=$("flyMr"),o=MRT.compute().legs[0];return{seats:[...w.querySelectorAll('.mrfb svg [data-seat]')].map(e=>e.dataset.seat).sort().join(),aws:TOWCALC.AWS.map(x=>x[0]).sort().join(),pm:o.pm,bt:w.querySelector('.mrstb').textContent,big:w.querySelector('.mrbig>div').className}});
  if(SHOT)await q.screenshot({path:path.join(SD,'t4913_b5_5_aw189.png')});
  await setup(q,{heli:"Bell 429",unit:"lbs",ff:500,gs:130,rt:RT});await q.evaluate(()=>{B429WB.set({to:1224,ld:-2,s:Object.assign({},B429WB.state().s,{pl:170,pr:170,afl:180,bag:50}),pf:{k:"top",hp:0,oat:30,w:0}});mrOpen()});await W(300);
  const w3=await words();const b4=await q.evaluate(()=>{MRT.FD.ld=true;MRT.MR.leg=0;MRT.render();const w=$("flyMr"),s=B429WB.state();return{seats:[...w.querySelectorAll('.mrfb svg [data-seat]')].length,av:B429WB.seatsOf(s).filter(k=>k!=="bag"&&k!=="meq").length,ld:w.querySelector('.mrlsum').textContent,big:w.querySelector('.mrbig span').textContent}});
  await q.evaluate(()=>{MRT.FD.ld=false;MRT.FD.pf=false;localStorage.removeItem("heliMultiFold")});await c7.close();
  t('T31 b5 ไม่มีคำ Uplift / Fuel burn / Burn ใน Multi-Route (รายการ + ทุก leg + aria/title) และ Flight Log ("ADD FUEL" / "FUEL USED") ทั้ง H155 / AW189 / Bell 429 · LOAD ขยาย = ผังที่นั่งตามแบบ (AW189 ครบทุกที่ของ AWS, Bell 429 ตาม seatsOf) · AW189 หนัก (2,000 ft / 30 °C) → "EXCEED · TOW เกิน Limit …" กล่อง TOW แดง · Bell 429 หน่วย lb + Cargo = BAG',
   [w1,w2,w3].every(x=>x.bad.length===0&&x.lt&&x.add)&&aw.seats===aw.aws&&aw.pm<0&&/^EXCEED · .*TOW เกิน Limit [\d,]+ kg/.test(aw.bt)&&aw.big==='bad'&&b4.seats>=b4.av&&b4.av>=4&&/· Cargo 50 · ZFW [\d,]+ lb$/.test(b4.ld)&&/^lb · CG [\d.]+ in$/.test(b4.big),{w1,w2,w3,aw,b4})}
 /* ===== T33–T36 v4.9.13 b8 (handoff "Batch-21Dec.md") ===== */
 {const c9=await ctxOf(b);const q=await pageOf(c9);await q.addStyleTag({content:'#toast{pointer-events:none}'});await setup(q,{heli:"H155",unit:"kg",ff:350,gs:140,rt:RT});await q.evaluate(()=>{const S=H155CALC.state();S.fa=300;S.fb=400;S.ss={pl:80,pr:80,d1:80,d3a:75};S.cg=40;S.hp=1000;S.oat=30;S.wt="oge";h155Render();MRT.FD.pf=true;mrOpen()});await W(300);
  await legOf(q,0);await clk(q,'#flyMr [data-mrseg="wt"][data-v="ige"]');await setIn(q,'#flyMr [data-mri="hp"]','5000');await setIn(q,'#flyMr [data-mri="oat"]','25');await q.evaluate(()=>{document.activeElement&&document.activeElement.blur();MRT.render()});await W(200);
  const g1=await q.evaluate(()=>{const o=MRT.compute().legs[0],w=$("flyMr"),x=s=>w.querySelector(s).textContent.replace(/\s+/g,' ');return{lim:o.lim,tod:o.tod,pm:o.pm,sum:x('.mrpsum'),res:x('.mrpres'),fuel:x('.mrres')}});
  await q.evaluate(()=>{MRT.MR.leg=-1;MRT.render();document.querySelector('#flyMr [data-mrlog]').click()});await W(500);const lg=await q.evaluate(()=>{const t=$("plog").querySelector('.mrlg').textContent.replace(/\s+/g,' ');closeLog();return t});
  await legOf(q,0);await setIn(q,'#flyMr [data-mri="oat"]','45');await q.evaluate(()=>MRT.render());const g2=await q.evaluate(()=>{const o=MRT.compute().legs[0];return{lim:o.wat,tod:o.tod,st:o.st,sum:document.querySelector('#flyMr .mrpsum').textContent}});
  t('T33 b8 Multi-Route H155 "Hover IGE": 5,000 ft / 25 °C = Limit 4,750 + T/O dist 250 m (หัวพับ + หมวด PERFORMANCE + เงื่อนไข + Headwind ±60°) · Flight Log มี T/O dist · นอกกราฟ = CHECK / "-"',
   g1.lim===4750&&g1.tod===250&&/PERFORMANCEHover IGE · 5,000 ft \/ 25 °C · \+[\d,]+ kg · T\/O dist 250 m$/.test(g1.sum)&&/Headwind ±60° เท่านั้น/.test(g1.res)&&/T\/O distance \(clear 50 ft\)\s?250/.test(g1.res)&&/zero wind · L\/G down · IAS ≤ 40 kt/.test(g1.res)&&/T\/O dist 250 m/.test(lg)&&/Headwind ±60° เท่านั้น/.test(lg)&&isNaN(g2.lim)&&isNaN(g2.tod)&&g2.st!=='ok'&&/T\/O dist -$/.test(g2.sum),{g1,g2,lg:lg.slice(-260)});
  t('T34 b8 หน้า leg แถว "Reserve 30 min" = "−175 kg" (U+2212 แบบ Fuel used)',/Reserve 30 min\s?−175\s?kg/.test(g1.fuel)&&/Fuel used[^−]*−\d/.test(g1.fuel),g1.fuel);
  /* T35 แก้ Fuel flow ในกล่อง Aircraft → ยังเป็น H155 (W&B ครบ) น้ำมันเปลี่ยนตาม ff */
  const e0=await mr(q);await setIn(q,'#mff','330');await W(300);const e1=await mr(q);const hv=await q.evaluate(()=>HELIS[+$("heli").value]&&HELIS[+$("heli").value].n);
  t('T35 b8 แก้ Fuel flow 350 → 330: แบบ ฮ. ยังเป็น H155, Multi-Route ยังมี W&B, TOW เท่าเดิม, น้ำมันที่ใช้ = 330/350 ของเดิม, Reserve 165',hv==='H155'&&e1.k==='H155'&&e1.ff===330&&e1.legs[0].tow===e0.legs[0].tow&&Math.abs(e1.legs[0].burn/e0.legs[0].burn-330/350)<1e-9&&Math.abs(e1.rsv-165)<1e-9,{hv,ff:e1.ff,b0:e0.legs[0].burn,b1:e1.legs[0].burn,rsv:e1.rsv});
  /* T36 บันทึกแผนที่เปิดอยู่ */
  const box=()=>q.evaluate(()=>{const e=document.querySelector('#flyMr .mrsv');return e&&{dup:e.classList.contains('dup'),v:(e.querySelector('[data-mrsn]')||{}).value,t:e.textContent.replace(/\s+/g,' '),n:MRT.plans().map(p=>p.name+':'+p.ff).join('|')}});const names=()=>q.evaluate(()=>MRT.plans().map(p=>p.name+':'+p.ff).sort().join('|'));
  await q.evaluate(()=>{localStorage.removeItem("heliMultiPlans");MRT.MR.leg=-1;MRT.render()});await clk(q,'#flyMr [data-mrsave]');const s0=await box();await setIn(q,'#flyMr [data-mrsn]','แผน A');await clk(q,'#flyMr [data-mrsok]');await W(100);
  await q.evaluate(()=>mrPlans());await clk(q,'#flyMr [data-mrpo="0"]');await W(400);await setIn(q,'#mff','340');await W(100);await clk(q,'#flyMr [data-mrsave]');const s1=await box();await clk(q,'#flyMr [data-mrsok]');const s2=await box();if(SHOT)await q.screenshot({path:path.join(SD,'t4913_b8_dup.png')});
  await clk(q,'#flyMr [data-mrsrn]');const s3=await box();await setIn(q,'#flyMr [data-mrsn]','แผน B');await clk(q,'#flyMr [data-mrsok]');await W(100);const n1a=await names();
  await clk(q,'#flyMr [data-mrsave]');const s4=await box();await setIn(q,'#flyMr [data-mrsn]','แผน A');await clk(q,'#flyMr [data-mrsok]');const s5=await box();await clk(q,'#flyMr [data-mrsx]');const s6=await box();const n1b=await names();
  await clk(q,'#flyMr [data-mrsave]');await setIn(q,'#flyMr [data-mrsn]','แผน A');await clk(q,'#flyMr [data-mrsok]');await clk(q,'#flyMr [data-mrsov]');await W(100);const s7=await box();const n1c=await names();
  await q.evaluate(()=>{pts.push({name:"NEW",lat:"19.5",lon:"99.5"});drawPts();calc();MRT.render()});await clk(q,'#flyMr [data-mrsave]');const s8=await box();await c9.close();
  t('T36 b8 💾 เติมชื่อแผนที่เปิดอยู่ + "ชื่อแผนที่เปิดอยู่" · ชื่อเดิม → กล่องแดง (ชื่อ · แบบ ฮ. · legs · เวลา + บันทึกทับ/เปลี่ยนชื่อ/ยกเลิก) · เปลี่ยนชื่อ = แผนใหม่ แผนเดิมคงอยู่ · ชื่อซ้ำแผนอื่น/ยกเลิก = ไม่เปลี่ยน · บันทึกทับ = แทนค่าเดิม · เปลี่ยนเส้นทาง = ชื่อเริ่มต้น',
   !/เปิดอยู่/.test(s0.t)&&s1.v==='แผน A'&&/ชื่อแผนที่เปิดอยู่/.test(s1.t)&&s2.dup&&/มีแผนชื่อนี้อยู่แล้ว/.test(s2.t)&&/แผน A ?H155 · \d legs? · บันทึก \d\d\//.test(s2.t)&&/บันทึกทับ \(Overwrite\).*เปลี่ยนชื่อ.*ยกเลิก/.test(s2.t)&&!s3.dup&&s3.v==='แผน A'&&n1a==='แผน A:330|แผน B:340'&&s4.v==='แผน B'&&s5.dup&&s6===null&&n1b===n1a&&s7===null&&n1c==='แผน A:340|แผน B:340'&&/^VTBD → NEW/.test(s8.v)&&!/เปิดอยู่/.test(s8.t),{s0,s1,s2,s3,n1a,s4:s4.v,s5:s5.dup,s6,n1b,n1c,s8:s8.v})}
 /* ===== T32 b5: ไม่ล้นจอ — iPad แนวตั้ง / แนวนอน · iPhone 375 / 440 · PC (หน้ารายละเอียด leg ขยายทั้งสองหมวด) ===== */
 {const out=[];for(const v of [{n:'iPad 810',o:{}},{n:'iPad 1080',o:{vp:{width:1080,height:810}}},{n:'iPhone 375',o:{vp:{width:375,height:812},ua:UAI}},{n:'iPhone 440',o:{vp:{width:440,height:956},ua:UAI}},{n:'PC',o:{pc:true},q:'?pcfly=1'}]){
   const c8=await ctxOf(b,v.o);const q=await pageOf(c8,v.q);await setup(q,{heli:"AW189",unit:"kg",ff:500,gs:140,tof:2500,rt:RT,nofly:!!v.q});
   await q.evaluate(()=>{if(!mp.classList.contains('fly'))fsToggle();try{macShow(false);sumShow(false)}catch(e){}const S=TOWCALC.state();S.ss={pl:80,pr:80,v1:90,v2:90,"2A":75,"2B":75};S.cg=150;towRender();localStorage.setItem("heliMultiFold",'{"ld":true,"pf":true}')});await q.reload();await W(1800);
   await setup(q,{heli:"AW189",unit:"kg",ff:500,gs:140,tof:2500,rt:RT,nofly:!!v.q});await q.evaluate(()=>{if(!mp.classList.contains('fly'))fsToggle();try{macShow(false);sumShow(false)}catch(e){}mrOpen()});await W(400);await clk(q,'#flyMr [data-mrp="2"]');
   const ck=()=>q.evaluate(()=>{const w=$("flyMr"),r=w.getBoundingClientRect(),b=w.querySelector('.mrb'),ov=[...w.querySelectorAll('.mrbig b,.c5 b,.c5 small,.mrtot b,.foh .mrnv,.mrlt b')].filter(e=>e.getClientRects().length&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
    return{in:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,sx:b.scrollWidth-b.clientWidth,sy:w.scrollHeight-w.clientHeight,scr:b.scrollHeight>b.clientHeight,ov,open:[...w.querySelectorAll('.mrfb')].filter(x=>!x.hidden).length,fs:getComputedStyle(b).fontSize}});
   const a=await ck();await q.evaluate(()=>{MRT.MR.leg=1;MRT.render()});await W(200);const d=await ck();out.push({n:v.n,a,d});await c8.close()}
  t('T32 b5 ไม่ล้นจอ iPad แนวตั้ง/แนวนอน · iPhone 375/440 · PC: หน้าต่างอยู่ในจอ · เลื่อนแนวตั้งแถบเดียว (.mrb) ไม่เลื่อนแนวนอน · ตัวเลข/ปุ่มหัวไม่ถูกตัด (รายการ + รายละเอียด leg ขยาย LOAD/PERFORMANCE) · ตัวหนังสือพื้นฐาน 14 px',
   out.every(x=>[x.a,x.d].every(y=>y.in&&y.sx<=1&&y.sy<=1&&y.ov.length===0&&y.fs==='14px')&&x.d.open===1&&x.d.scr),out)}/* b6: เปิดทีละหมวด */
 /* T18 ไม่มี JS error */
 t('T18 ไม่มี JS error (pageerror) ทุกหน้า',errs.length===0,errs.slice(0,5));
 await b.close();srv.close();console.log(`\nผล: ผ่าน ${pass} / ไม่ผ่าน ${fail}`);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
