// ทดสอบ Bell 412EPI W&B + Performance (v4.9.16, handoff\Bell412EPI-WB.md)
// Playwright/Chromium จำลอง iPad Pro 11 แนวตั้ง + PC (ไม่ใช่ iPad จริง) · ตัดเน็ตภายนอกทั้งหมด
// รัน: node tests/t4916.js (เปิดเซิร์ฟเวอร์ชั่วคราวพอร์ต 8794 เอง) · ตั้ง SHOT=1 เพื่อบันทึกภาพหน้าต่างไว้ในโฟลเดอร์ชั่วคราวของระบบ
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'b412-'));fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8794);
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':typeof x==='string'?x:JSON.stringify(x));ok?pass++:fail++};
const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
(async()=>{const b=await chromium.launch();console.log('APP',APP);
 for(const pc of [false,true]){const er=[];const c=await b.newContext(pc?{viewport:{width:1536,height:784}}:{viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA});
  await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8794/?start=auto'+(pc?'&pcfly=1':''));await q.waitForTimeout(1500);const L=pc?'PC':'iPad';
  const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={},near=(a,b,e)=>Math.abs(a-b)<=(e==null?0.1:e);try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
   localStorage.removeItem('heliB412wb');if(!mp.classList.contains('fly'))flyOn();await w(300);const X=window.B412WB,h=g('heli'),set=n=>{h.value=String(HELIS.findIndex(x=>x.n===n));h.dispatchEvent(new Event('change',{bubbles:true}))};
   o.api=!!X&&X.TYPE==='Bell 412EPI';if(!X)return o;
   set('AW189');await w(80);o.hid=g('mtow412').hidden&&!g('tof').readOnly;
   set('Bell 412EPI');await w(120);o.show=!g('mtow412').hidden&&g('mtow412').getClientRects().length>0&&g('mtowb').hidden&&g('tof').readOnly;
   /* ข้อมูลพื้นฐาน */o.ew=X.AC[0][0]==='2613'&&X.AC[0][3]===7794.6&&X.AC[0][5]===1105918&&X.OIL[1]===24.5&&X.OIL[3]===4143;
   o.tbl=X.FL.length===39&&X.FL[6]===397&&X.FL[38]===2247&&X.BL.length===21&&X.BAG[20][0]===400&&X.BAG[20][1]===113200&&X.BAG[1][1]===4900;
   /* Bell Most FWD: EW + 2 นักบิน + 4 FWD + 5 MID + 2 O/B fwd (170 lb) + oil + fuel 397 (แถว 58.3 gal; ใบ Bell ใช้ 396.7 → 10,425.8 / 132.8) */
   const P=170,sF={};['pr','pl','f1','f2','f3','f4','m1','m2','m3','m4','m5','o1','o2'].forEach(k=>sF[k]=P);
   const cF=X.calc({ac:'2613',s:sF,bag:0,to:397,ld:-1,pf:{k:'igeT',hp:0,oat:30}});o.fwdW=cF.to.w;o.fwdCG=cF.to.cg;o.fwd=near(cF.to.w,10425.8+0.3)&&near(cF.to.cg,132.8,0.05)&&cF.fwd.f===397&&cF.k.to.ok;
   /* Bell Most AFT: EW + นักบิน 170 @47 + oil + fuel 2,247 (ใบ Bell 2,247.4 → 10,236.5 / 142.5) */
   const cA=X.calc({ac:'2613',s:{pr:P},bag:0,to:2247,ld:-1,pf:{k:'igeT',hp:0,oat:30}});o.aftW=cA.to.w;o.aftCG=cA.to.cg;o.aft=near(cA.to.w,10236.5-0.4)&&near(cA.to.cg,142.5,0.05)&&cA.k.to.ok&&cA.fwd.f===397;
   /* envelope */o.env=near(X.fwdL(11900),135.1,1e-6)&&near(X.aftL(11900),141.4,1e-6)&&X.fwdL(8000)===130&&X.aftL(8000)===144&&near(X.fwdL(6400),130.4,1e-6)&&X.chk(12000,138).why==='W'&&X.chk(6300,138).why==='LOW'&&X.chk(9000,129.9).why==='FWD'&&X.chk(11900,141.5).why==='AFT'&&X.chk(11900,138).ok;
   /* ล็อก T/O fuel + สลับ ฮ. */X.set({to:1020,ld:-1});await w(80);o.tof=g('tof').value==='1020'&&g('tof').readOnly;
   set('Bell 429');await w(120);o.to429=g('tof').readOnly&&g('mtow412').hidden&&!g('mtowb').hidden;
   set('Bell 412EPI');await w(120);o.back412=g('tof').readOnly&&g('tof').value==='1020';
   set('H155');await w(120);o.toH=g('tof').readOnly;set('AW189');await w(120);o.free=!g('tof').readOnly&&!document.querySelector('.hwtfn:not([hidden])')?.isConnected;
   set('Bell 412EPI');await w(120);o.re=g('tof').readOnly;
   /* หน้าต่าง: แตะช่อง #tof ที่ล็อก = เปิด */g('b412w').hidden=true;g('tof').click();await w(80);const W=g('b412w');o.open=!W.hidden;
   const svg=W.querySelector('.b12map svg');o.svg=!!svg&&svg.getAttribute('viewBox')==='0 0 260 580'&&svg.querySelectorAll('[data-seat]').length===15&&/FS 138\.00/.test(svg.textContent)&&/BAG/.test(svg.textContent);
   /* น้ำหนักต่อคน kg|lb */o.ppDef=X.state().pu==='kg'&&X.state().pv===77&&X.ppLb()===169.8;
   W.querySelector('[data-seat="m3"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(50);o.tapOn=X.state().s.m3===169.8&&!!W.querySelector('[data-bs="m3"]');
   W.querySelector('[data-bpu="lb"]').click();await w(50);o.toLb=X.state().pu==='lb'&&X.state().pv===169.8&&W.querySelector('[data-bpv]').value==='169.8';
   const pv=W.querySelector('[data-bpv]');pv.value='200';pv.dispatchEvent(new Event('change',{bubbles:true}));await w(50);
   W.querySelector('[data-seat="o4"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(50);o.tapLb=X.state().s.o4===200;
   const bs=W.querySelector('[data-bs="o4"]');bs.value='180';bs.dispatchEvent(new Event('change',{bubbles:true}));await w(50);o.edit=X.state().s.o4===180;
   W.querySelector('[data-bpu="kg"]').click();await w(50);o.kgRow=W.querySelector('[data-bs="o4"]').value===String(Math.round(180/2.20462*10)/10);
   W.querySelector('[data-seat="m3"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(50);o.tapOff=!('m3' in X.state().s);
   o.ls=!!JSON.parse(localStorage.getItem('heliB412wb')||'null').s.o4;
   /* ตัวเลือกเฉพาะแถว */const fs=W.querySelector('[data-bf="to"]'),bg=W.querySelector('[data-bg]');o.opts=fs.options.length===40&&W.querySelector('[data-bf="ld"]').options.length===41&&bg.options.length===21;
   bg.value='100';bg.dispatchEvent(new Event('change',{bubbles:true}));await w(50);const cb=X.calc();o.bag=cb.bag[0]===100&&cb.bag[1]===25300;
   /* กราฟ: T/O, L/D, Most FWD เท่านั้น */X.set({to:1020,ld:544});await w(50);const ch=W.querySelector('.b4ch svg').textContent;o.chart=/T\/O/.test(ch)&&/L\/D/.test(ch)&&/Most FWD/.test(ch)&&!/ZFW|Most AFT/.test(ch);
   X.set({to:340});await w(50);o.same=/T\/O = Most FWD/.test(W.querySelector('.b4ch svg').textContent);
   /* Performance */const pr=k=>X.perf(X.calc(),Object.assign({},X.state().pf,k));
   const p1=pr({k:'igeT',hp:10000,oat:50});o.out=p1.ar.length===1&&p1.ar[0].st==='out'&&/นอกกราฟ/.test(X.perfTxt(p1.ar[0])[1]);
   const p2=pr({k:'ogeT',hp:4000,oat:20});o.oge=p2.ar.length===2&&p2.ar[0].lim===11570&&p2.ar[1].lim===11900;
   const p3=pr({k:'igeM',hp:5000,oat:-40});o.ige=p3.ar[0].lim===11890;const p4=pr({k:'ogeM',hp:10000,oat:30});o.ogem=p4.ar[0].lim===8540&&p4.ar[1].lim===8540;
   X.set({to:1020,ld:-2,pf:{k:'igeT',hp:4000,oat:-20}});await w(50);W.querySelector('[data-bpk="ogeT"]').click();await w(50);o.snap=X.state().pf.oat===0&&X.state().pf.k==='ogeT';
   const sel=W.querySelector('select[data-bp="oat"]');sel.value='20';sel.dispatchEvent(new Event('change',{bubbles:true}));await w(50);
   const ar=W.querySelectorAll('.b12ar>div');o.areas=ar.length===2&&ar[0].classList.contains('a')&&ar[1].classList.contains('b')&&/AREA A/.test(ar[0].textContent)&&/11,570 lb/.test(ar[0].textContent)&&/Margin available|Exceed/.test(ar[0].textContent);
   const pt=W.querySelector('.b4pf').textContent;o.caut=/CAUTION: OGE hover may result in violation of H-V limitations/.test(pt)&&/Area B: tail rotor\/cyclic margin/.test(pt)&&/อ่านค่าจากกราฟ RFM \(ค่าประมาณ\)/.test(pt)&&/ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ RFM/.test(W.textContent);
   const c2=X.calc(),m=p=>p.ar[0].m;o.margin=Math.round(m(X.perf(c2)))===Math.round(11570-c2.to.w)&&/Margin available \d[\d,]* lb \(\d[\d,]* kg\)/.test(ar[0].textContent);
   /* เลื่อนแนวนอนไม่ได้ */const bb=W.querySelector('.b4b');o.noX=bb.scrollWidth<=bb.clientWidth+1;const rc=W.getBoundingClientRect();o.inView=rc.left>=-1&&rc.right<=innerWidth+1&&rc.top>=-1;
   /* Flight log */const lg=logWB('Bell 412EPI');o.log=/BELL 412EPI/.test(lg)&&/<svg/.test(lg)&&/Area A/.test(lg)&&/Area B/.test(lg)&&/Most FWD/.test(lg)&&/fill="#000"/.test(lg)&&logWB('Bell 412EP')==='';
   o.sum=/TOW/.test(g('mtow412').textContent)&&/✓ ผ่าน|✗ นอกเกณฑ์/.test(g('mtow412').textContent);
   /* ปิด ✕ */W.querySelector('[data-bx]').click();await w(30);o.close=W.hidden;
   /* เปลี่ยนเป็น ฮ. อื่นซ่อนหน้าต่าง */X.open();await w(30);set('AW189');await w(120);o.hideOther=W.hidden&&g('mtow412').hidden;set('Bell 412EPI');await w(80);X.open();await w(80);
   return o});
  if(process.env.SHOT){await q.screenshot({path:path.join(os.tmpdir(),'b412_'+L+'.png')});console.log('shot',path.join(os.tmpdir(),'b412_'+L+'.png'))}
  const bad=Object.keys(r).filter(k=>r[k]===false);
  t(`T1 ${L}: โมดูล B412WB + บรรทัดสรุป #mtow412 เฉพาะ Bell 412EPI + ข้อมูล 2613/oil/ตาราง`,r.api&&r.hid&&r.show&&r.ew&&r.tbl,bad);
  t(`T2 ${L}: Most FWD ตามใบ Bell (fuel แถว 397 lb) = ${r.fwdW&&r.fwdW.toFixed(1)} lb @ ${r.fwdCG&&r.fwdCG.toFixed(2)} (ใบ Bell 10,425.8 @ 132.8 ใช้ 396.7 lb)`,r.fwd,{w:r.fwdW,cg:r.fwdCG});
  t(`T3 ${L}: Most AFT ตามใบ Bell (fuel แถว 2,247 lb) = ${r.aftW&&r.aftW.toFixed(1)} lb @ ${r.aftCG&&r.aftCG.toFixed(2)} (ใบ Bell 10,236.5 @ 142.5 ใช้ 2,247.4 lb)`,r.aft,{w:r.aftW,cg:r.aftCG});
  t(`T4 ${L}: CG envelope (130.4/6400 … 135.1–141.4/11900) + เกิน 11,900 / ต่ำกว่า 6,400`,r.env);
  t(`T5 ${L}: ล็อก #tof = T/O fuel · สลับ Bell 429 / H155 / AW189 ไปมา ล็อกถูกตัว`,r.tof&&r.to429&&r.back412&&r.toH&&r.free&&r.re,{tof:r.tof,to429:r.to429,back412:r.back412,toH:r.toH,free:r.free,re:r.re});
  t(`T6 ${L}: หน้าต่าง + ผังแบบที่ 5 (260×580, 15 เบาะ, ⊕ FS 138.00, BAG) · แตะเบาะ · น้ำหนักต่อคน kg|lb · แก้รายคน · จำค่า`,r.open&&r.svg&&r.ppDef&&r.tapOn&&r.toLb&&r.tapLb&&r.edit&&r.kgRow&&r.tapOff&&r.ls,bad);
  t(`T7 ${L}: น้ำมัน/สัมภาระเลือกเฉพาะแถว (Fuel 39 แถว, Baggage 21) · 100 lb @ 253`,r.opts&&r.bag);
  t(`T8 ${L}: กราฟ CG มีเฉพาะ T/O, L/D, Most FWD (ไม่มี ZFW) + "T/O = Most FWD"`,r.chart&&r.same);
  t(`T9 ${L}: Performance 4 กราฟ · ค่าตรงช่อง · นอกกราฟ · OGE Area A/B (4,000 ft 20 °C = 11,570 / 11,900) · OAT ปรับตามกราฟ · Margin`,r.out&&r.oge&&r.ige&&r.ogem&&r.snap&&r.areas&&r.caut&&r.margin,bad);
  t(`T10 ${L}: ไม่เลื่อนแนวนอน · อยู่ในจอ · Flight log · ✕ ปิด · ฮ. อื่นซ่อน`,r.noX&&r.inView&&r.log&&r.sum&&r.close&&r.hideOther,bad);
  t(`T11 ${L}: ไม่มี error`,!er.length,er);
  await c.close()}
 await b.close();srv.close();console.log(`\n${pass} PASS / ${fail} FAIL`);process.exit(fail?1:0)})();
