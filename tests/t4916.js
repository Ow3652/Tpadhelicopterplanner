// ทดสอบ Bell 412EPI / 412EP W&B + Performance (v4.9.16, handoff\Bell412EPI-WB.md, b4: handoff\Bell412EP-WB.md)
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
   /* Flight log */const lg=logWB('Bell 412EPI');o.log=/BELL 412EPI/.test(lg)&&/<svg/.test(lg)&&/Area A/.test(lg)&&/Area B/.test(lg)&&/Most FWD/.test(lg)&&/fill="#000"/.test(lg)&&/BELL 412EP 412EP/.test(logWB('Bell 412EP'))&&logWB('H175')==='';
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
 /* ---- v4.9.16 b2 (handoff\Bell412EPI-b2.md): เบาะ 34 + Multi-Route รองรับ Bell 412EPI ---- */
 {const er=[];const c=await b.newContext({viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8794/?start=auto');await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={},near=(a,b,e)=>Math.abs(a-b)<=(e==null?0.1:e);try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
   ['heliB412wb','heliMulti','heliMultiPlans','heliMultiFold'].forEach(k=>localStorage.removeItem(k));if(!mp.classList.contains('fly'))flyOn();await w(300);const X=window.B412WB,h=g('heli');
   h.value=String(HELIS.findIndex(x=>x.n==='Bell 412EPI'));h.dispatchEvent(new Event('change',{bubbles:true}));await w(120);
   /* T12 ผังเบาะ 34 */const SP={pl:[86,78,34],pr:[174,78,34],f1:[74.5,146,34],f2:[111.5,146,34],f3:[148.5,146,34],f4:[185.5,146,34],m1:[60,200,33],m2:[95,200,33],m3:[130,200,33],m4:[165,200,33],m5:[200,200,33],o1:[76,252,34],o2:[184,252,34],o3:[76,292,34],o4:[184,292,34]};
   const all={};Object.keys(SP).forEach(k=>all[k]=170);const dv=document.createElement('div');dv.style.cssText='position:fixed;left:0;top:0;width:260px';dv.innerHTML=X.seatSvg({s:all,bag:0});document.body.appendChild(dv);
   const sv=dv.querySelector('svg'),body=sv.querySelector('path'),pt=sv.createSVGPoint(),inF=(x,y)=>{pt.x=x;pt.y=y;return body.isPointInFill(pt)};o.geo=[];o.inBody=[];
   Object.keys(SP).forEach(k=>{const r=sv.querySelector(`[data-seat="${k}"] rect`),x=+r.getAttribute('x'),y=+r.getAttribute('y'),W=+r.getAttribute('width'),[cx,cy,sz]=SP[k];
    if(!(near(x+W/2,cx,.01)&&near(y+W/2,cy,.01)&&W===sz&&+r.getAttribute('height')===sz&&r.getAttribute('rx')==='9'))o.geo.push(k);
    if(![[x,y],[x+W,y],[x,y+W],[x+W,y+W]].every(p=>inF(p[0],p[1])&&p[0]>=38&&p[0]<=222))o.inBody.push(k)});
   const man=sv.querySelector('[data-seat="pr"] g'),tf=man&&man.getAttribute('transform')||'',sc=+(tf.match(/scale\(([\d.]+)\)/)||[])[1];o.head=near(3.4*sc,5.8,.05);
   const cr=sv.querySelector('circle[r="6"]');o.cross=!!cr&&+cr.getAttribute('cx')===130&&+cr.getAttribute('cy')===252;o.fsLab=[...sv.querySelectorAll('text')].some(t=>t.textContent==='FS 156.0'&&t.getAttribute('y')==='295');
   o.calcSame=near(X.calc({ac:'2613',s:{m3:170},bag:0,to:-1,ld:-1,pf:{k:'igeT',hp:0,oat:30}}).zfw.m-X.calc({ac:'2613',s:{},bag:0,to:-1,ld:-1,pf:{k:'igeT',hp:0,oat:30}}).zfw.m,170*114.7,1e-6);dv.remove();
   /* Multi-Route: เส้นทาง 5 จุด ลงที่ BBB = 2 leg */
   g('unit').value='lbs';g('ff').value='720';g('gs').value='120';g('res').value='30';g('fmt').value='dd';prevFmt='dd';pts.length=0;
   [["VTBD","13.912","100.607"],["AAA","14.5","100.9"],["BBB","15.2","101.2"],["CCC","15.9","101.0"],["VTCC","18.77","98.96"]].forEach(x=>pts.push({name:x[0],lat:x[1],lon:x[2]}));drawPts();calc();
   X.set({to:2040,ld:-2,pu:'lb',pv:170,s:{pr:170,pl:170,f1:170,f2:200},bag:100,pf:{k:'igeT',hp:0,oat:30}});await w(80);
   const rr=MRT.rec(true);rr.land=[MRT.keys(calcData.valid)[2]];mrOpen();await w(200);
   let R=MRT.compute();const L0=R.legs[0],L1=R.legs[1],dn=v=>{let r=X.FL[0];for(const f of X.FL)if(f<=v+1e-9)r=f;return r};
   o.kind=R.k==='Bell 412EPI'&&R.u==='lb'&&R.legs.length===2&&!document.querySelector('#flyMr .mrnw');
   const ex=i=>{const O=R.legs[i],S0=X.state(),tr=dn(Math.min(O.toA,2247)),lr=dn(Math.max(0,O.ldA));return X.calc(Object.assign({},S0,{s:O.E.s,bag:O.E.bag,to:tr,ld:lr,pf:O.pf}))};
   const e0=ex(0);o.leg1=L0.toA===2040&&L0.toRow===2040&&near(L0.tow,e0.to.w,1e-6)&&near(L0.cg,e0.to.cg,1e-9)&&near(L0.ldw,e0.ld.w,1e-6)&&near(L0.zfw,X.calc().zfw.w,1e-6)&&L0.pax===2&&L0.E.bag===100&&L0.ldRow===dn(L0.ldA);
   o.leg2=near(L1.toA,L0.ldA,1e-6)&&L1.toRow===dn(L1.toA)&&JSON.stringify(L1.E.s)===JSON.stringify(L0.E.s)&&L1.E.bag===100&&near(L1.tow,ex(1).to.w,1e-6);
   o.v={tow0:L0.tow,cg0:L0.cg,ld0:L0.ldA,to1:L1.toA,row1:L1.toRow};
   /* หน้า leg: LOAD ผังเบาะ + น้ำหนักรายคน + Baggage */MRT.FD.ld=true;MRT.FD.pf=true;MRT.MR.leg=0;MRT.render();await w(50);const F=g('flyMr');
   o.legUi=F.querySelectorAll('.mrseat svg [data-seat]').length===15&&F.querySelectorAll('[data-mbs]').length===4&&F.querySelector('select[data-mrs="bag"]').options.length===21&&/CG 1\d\d\.\d in/.test(F.querySelector('.mrbig').textContent)&&/ตาราง/.test(F.querySelector('.mrpres').previousElementSibling?F.textContent:'')&&F.querySelector('select[data-mrs="pk"]').options.length===4;
   o.lsum=/Pax 2 · Cargo 100 · ZFW/.test(F.querySelector('.mrlsum').textContent);
   F.querySelector('[data-seat="m3"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(60);R=MRT.compute();o.tapMr=R.legs[0].E.s.m3===170&&!('m3' in X.state().s)&&R.legs[1].E.s.m3===170&&R.legs[0].pax===3;
   const bg=F.querySelector('select[data-mrs="bag"]');bg.value='200';bg.dispatchEvent(new Event('change',{bubbles:true}));await w(60);R=MRT.compute();o.bagMr=R.legs[0].E.bag===200&&X.state().bag===100&&R.legs[1].E.bag===200;
   F.querySelector('[data-seat="m3"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(60);R=MRT.compute();o.tapOff=!('m3' in R.legs[0].E.s)&&R.legs[0].pax===2;
   /* Leg 2 แก้เองได้ ไม่กระทบ leg 1 */MRT.MR.leg=1;MRT.render();await w(50);g('flyMr').querySelector('[data-seat="o4"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(60);R=MRT.compute();o.leg2own=R.legs[1].E.s.o4===170&&!R.legs[0].E.s.o4;
   /* CG นอก envelope → EXCEED */const kk=MRT.rec(false).L[R.legs[1].G.k].h['Bell 412EPI'];kk.s={pr:170,o3:400,o4:400};kk.bag=400;R=MRT.compute();o.cgBad=R.legs[1].bad&&R.legs[1].msg.some(m=>/CG envelope/.test(m[1]));delete kk.bag;kk.s={pr:170,pl:170,f1:170,f2:200,o4:170};
   /* Performance: OGE Margin = Area A · Area B บรรทัดรอง */MRT.MR.leg=0;MRT.render();await w(50);let ps=g('flyMr').querySelector('select[data-mrs="pk"]');ps.value='ogeT';ps.dispatchEvent(new Event('change',{bubbles:true}));await w(60);
   const si=(sel,v)=>{const e=g('flyMr').querySelector(sel);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};si('[data-mri="hp"]','4000');si('[data-mri="oat"]','20');await w(60);R=MRT.compute();let P=R.legs[0];
   o.oge=P.oge&&P.lim===11570&&P.limB===11900&&near(P.pm,11570-P.tow,1e-6)&&near(P.pmB,11900-P.tow,1e-6);MRT.render();await w(50);
   const pr=g('flyMr').querySelector('.mrpres').textContent;o.ogeUi=/Limit A/.test(pr)&&/Limit B/.test(pr)&&/Area A · (Margin available|Exceed)/.test(pr)&&/Area B · (Margin available|Exceed)/.test(pr)&&/CAUTION/.test(pr)&&/ A [+−]/.test(g('flyMr').querySelector('.mrpsum').textContent);
   o.hpUp=(si('[data-mri="hp"]','4100'),si('[data-mri="oat"]','17'),R=MRT.compute(),R.legs[0].hpS===5000&&R.legs[0].oaS===20);
   ps=g('flyMr').querySelector('select[data-mrs="pk"]');ps.value='igeT';ps.dispatchEvent(new Event('change',{bubbles:true}));await w(60);si('[data-mri="hp"]','10000');si('[data-mri="oat"]','50');await w(60);R=MRT.compute();P=R.legs[0];
   o.outChk=!P.oge&&P.st!=='ok'&&P.msg.some(m=>/Performance นอกกราฟ — ตรวจ RFM/.test(m[1]))&&!isFinite(P.pm);si('[data-mri="hp"]','4000');si('[data-mri="oat"]','20');ps=g('flyMr').querySelector('select[data-mrs="pk"]');ps.value='ogeT';ps.dispatchEvent(new Event('change',{bubbles:true}));await w(60);
   /* การ์ดหน้ารายการ */MRT.MR.leg=-1;MRT.render();await w(50);o.cards=g('flyMr').querySelectorAll('.mrc .c4:not(.c3)').length===2;
   /* Flight log */MRT.MR.log=true;const lg=window.mrLogHtml();MRT.MR.log=false;o.log=/MULTI-ROUTE/.test(lg)&&/Bell 412EPI/.test(lg)&&/CG in/.test(lg)&&/A [+−][\d,]+<br>B [+−][\d,]+/.test(lg)&&/Area A/.test(lg);
   /* บันทึก/เปิดแผน */const sn=MRT.plSnap('T412');const H0=sn.rec.L[R.legs[0].G.k].h['Bell 412EPI'];o.snap=!!H0&&H0.pk==='ogeT'&&H0.bag===200&&!!H0.s&&H0.s.pr===170&&sn.hn==='Bell 412EPI';
   localStorage.setItem('heliMultiPlans',JSON.stringify([sn]));const before=JSON.stringify(MRT.compute().legs.map(o=>[o.tow,o.cg,o.pm]));MRT.state().r=[];MRT.plOpen(0);await w(200);
   o.reopen=JSON.stringify(MRT.compute().legs.map(o=>[o.tow,o.cg,o.pm]))===before;
   /* b3: Leg 2 ติ๊ก "L/D fuel ก่อนหน้า" (ค่าเริ่ม) / เอาติ๊กออก = เลือกแถว T/O Fuel เอง */
   {MRT.MR.leg=1;MRT.render();await w(50);let F2=g('flyMr'),R3=MRT.compute(),A=R3.legs[0],B=R3.legs[1];const ck=F2.querySelector('[data-mrldp]'),ts=F2.querySelector('select[data-mrf="to"]');
    o.b3def=!!ck&&ck.checked&&B.ldp&&near(B.toA,A.ldA+B.up,1e-6)&&!!ts&&ts.disabled&&ts.options.length===40&&+ts.value===B.toRow&&/CG ใช้แถว [\d,]+ lb \(ปัดลงแถว Table 5-6\)/.test(F2.textContent)&&/L\/D fuel ก่อนหน้า \+ Add Fuel/.test(F2.querySelector('.mrres').textContent);
    o.leg1No=(MRT.MR.leg=0,MRT.render(),!g('flyMr').querySelector('[data-mrldp]'));MRT.MR.leg=1;MRT.render();await w(30);
    const c2=g('flyMr').querySelector('[data-mrldp]');c2.checked=false;c2.dispatchEvent(new Event('change',{bubbles:true}));await w(60);F2=g('flyMr');R3=MRT.compute();B=R3.legs[1];
    const ts2=F2.querySelector('select[data-mrf="to"]');o.b3un=!B.ldp&&!isFinite(B.toA)&&B.st==='chk'&&B.msg.some(m=>m[1]==='เลือก T/O Fuel ของ leg นี้')&&!ts2.disabled&&ts2.value==='-1'&&/ยอดที่คำนวณได้ควรเป็น [\d,]+ lb/.test(F2.textContent);
    ts2.value='1020';ts2.dispatchEvent(new Event('change',{bubbles:true}));await w(60);R3=MRT.compute();B=R3.legs[1];
    o.b3sel=B.toA===1020&&B.toRow===1020&&near(B.ldA,1020-B.burn,1e-6)&&near(B.tow,X.calc(Object.assign({},X.state(),{s:B.E.s,bag:B.E.bag,to:1020,ld:B.ldRow,pf:B.pf})).to.w,1e-6)&&!/L\/D fuel ก่อนหน้า/.test(g('flyMr').querySelector('.mrres').textContent);
    const sp=MRT.plSnap('T412b'),H2=sp.rec.L[B.G.k].h['Bell 412EPI'];o.b3snap=H2.ldp===false&&H2.to===1020;
    localStorage.setItem('heliMultiPlans',JSON.stringify([sp]));MRT.state().r=[];MRT.plOpen(0);await w(200);R3=MRT.compute();o.b3reopen=R3.legs[1].ldp===false&&R3.legs[1].toA===1020;
    MRT.MR.leg=1;MRT.render();await w(30);const c3=g('flyMr').querySelector('[data-mrldp]');c3.checked=true;c3.dispatchEvent(new Event('change',{bubbles:true}));await w(60);R3=MRT.compute();o.b3back=R3.legs[1].ldp&&near(R3.legs[1].toA,R3.legs[0].ldA+R3.legs[1].up,1e-6)}
   const fw=g('flyMr').getBoundingClientRect();o.inView=!g('flyMr').hidden&&fw.right<=innerWidth+1&&fw.left>=-1;MRT.MR.leg=0;MRT.render();
   return o});
  if(process.env.SHOT){await q.screenshot({path:path.join(os.tmpdir(),'b412_mr.png')});console.log('shot',path.join(os.tmpdir(),'b412_mr.png'))}
  const bad=Object.keys(r).filter(k=>r[k]===false);
  t('T12 iPad: ผังเบาะ 34 (MID 33, rx 9) ตำแหน่งตามสเปก · ทุกเบาะในลำตัว · หัว r≈5.8 · ⊕ (130,252) · ป้าย FS · การคำนวณใช้ arm เดิม',!r.geo.length&&!r.inBody.length&&r.head&&r.cross&&r.fsLab&&r.calcSame,{geo:r.geo,inBody:r.inBody,head:r.head,cross:r.cross,fsLab:r.fsLab});
  t('T13 iPad: Multi-Route Bell 412EPI (lb) · Leg 1 = T/O fuel W&B · แถวน้ำมันปัดลง · TOW/CG/LDW = B412WB.calc · Leg 2 คัดจาก Leg 1',r.kind&&r.leg1&&r.leg2,r.v);
  t('T14 iPad: หน้า leg LOAD ผังเบาะ 15 + น้ำหนักรายคน + Baggage 21 แถว · แตะเบาะ/สัมภาระต่อ leg ไม่แก้หน้าต่าง W&B · Leg 2 แก้เอง · CG นอกเกณฑ์ = EXCEED',r.legUi&&r.lsum&&r.tapMr&&r.bagMr&&r.tapOff&&r.leg2own&&r.cgBad,bad);
  t('T15 iPad: PERFORMANCE 4 กราฟ · OGE Margin = Area A + Area B บรรทัดรอง + CAUTION · Hp/OAT ปัดขึ้น · นอกกราฟ = CHECK',r.oge&&r.ogeUi&&r.hpUp&&r.outChk&&r.cards,bad);
  t('T16 iPad: Flight log ตาราง Multi-Route (A/B) · บันทึก/เปิดแผนคืนค่า 412EPI ต่อ leg · หน้าต่างอยู่ในจอ',r.log&&r.snap&&r.reopen&&r.inView,bad);
  t('T18 iPad: Leg 2 ติ๊ก "L/D fuel ก่อนหน้า" (ค่าเริ่ม) = L/D ก่อน + Add Fuel · เอาติ๊กออก = เลือกแถว T/O Fuel เอง (– = CHECK) · Leg 1 ไม่มีติ๊ก · บันทึก/เปิดแผนเก็บ ldp/to',r.b3def&&r.leg1No&&r.b3un&&r.b3sel&&r.b3snap&&r.b3reopen&&r.b3back,{def:r.b3def,leg1No:r.leg1No,un:r.b3un,sel:r.b3sel,snap:r.b3snap,reopen:r.b3reopen,back:r.b3back});
  t('T17 iPad: ไม่มี error (Multi-Route)',!er.length,er);
  await c.close()}
 /* ---- v4.9.16 b4 (handoff\Bell412EP-WB.md): Bell 412EP W&B + Performance (แม่แบบเดียวกับ 412EPI) · iPad + PC ---- */
 for(const pc of [false,true]){const er=[];const c=await b.newContext(pc?{viewport:{width:1536,height:784}}:{viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8794/?start=auto'+(pc?'&pcfly=1':''));await q.waitForTimeout(1500);const L=pc?'PC':'iPad';
  const r=await q.evaluate(async(pc)=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={},near=(a,b,e)=>Math.abs(a-b)<=(e==null?0.1:e);try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
   ['heliB412wb','heliB412ep','heliMulti','heliMultiPlans','heliMultiFold'].forEach(k=>localStorage.removeItem(k));if(!mp.classList.contains('fly'))flyOn();await w(300);
   const E=window.B412EPWB,X=window.B412WB,h=g('heli'),set=n=>{h.value=String(HELIS.findIndex(x=>x.n===n));h.dispatchEvent(new Event('change',{bubbles:true}))};
   o.api=!!E&&E.TYPE==='Bell 412EP'&&X.TYPE==='Bell 412EPI'&&E!==X;if(!o.api)return o;
   /* T19 ข้อมูล */const a=E.AC[0];o.ac=E.AC.length===1&&a[3]===7000&&a[4]===143&&a[5]===1001000&&/ตัวอย่าง RFM/.test(a[6])&&E.OIL[1]===25&&E.OIL[3]===4146;
   const ar=k=>E.SEATS[k][2];o.seat=Object.keys(E.SEATS).length===15&&ar('pr')===47&&ar('pl')===47&&['f1','f2','f3','f4'].every(k=>ar(k)===87)&&['m1','m2','m3','m4','m5'].every(k=>ar(k)===117)&&ar('o1')===139&&ar('o2')===139&&ar('o3')===156&&ar('o4')===156;
   o.same=JSON.stringify(E.FUEL)===JSON.stringify(X.FUEL)&&JSON.stringify(E.BAG)===JSON.stringify(X.BAG)&&JSON.stringify(E.ENV)===JSON.stringify(X.ENV)&&E.MAXW===11900&&E.FCRIT===397&&E.TF==='5-5'&&E.TB===''&&X.TF==='5-6'&&X.TB==='5-5';
   const P=E.PK;o.pk=Object.keys(P).join()==='igeT,ogeT,ogeM'&&P.igeT[3][""].length===11&&P.igeT[3][""][0].length===19&&P.igeT[3][""][0][18]===11800&&P.igeT[3][""][10][14]===null&&P.ogeT[3].A[0][7]===11880&&P.ogeT[3].B[3][5]===11710&&P.ogeM[3].B[10][6]===8790&&P.ogeM[3].A[7][4]===10080&&P.ogeT[2].length===11&&P.igeT[2][0]===-40;
   /* T20 ตัวอย่าง Outbound flight ใน RFM */const s0={pr:190,f1:170,f2:170,f3:170,f4:170,m1:170,m2:170,m3:170,m4:170,m5:170};
   const c0=E.calc({ac:'412EP',s:s0,bag:180,to:-1,ld:-1,pf:{k:'igeT',hp:0,oat:30}});o.rfmW=c0.zfw.w;o.rfmM=c0.zfw.m;o.rfm=near(c0.zfw.w,8925,1e-6)&&near(c0.zfw.m,1219666,1e-6)&&c0.zfw.cg.toFixed(2)==='136.66';
   /* T21 สลับ ฮ. + ล็อก #tof + หน้าต่างแยก */
   set('Bell 412EPI');await w(120);X.set({to:1020,ld:-1});set('Bell 412EP');await w(150);o.show=!g('mtow412e').hidden&&g('mtow412e').getClientRects().length>0&&g('mtow412').hidden&&g('tof').readOnly&&g('tof').value==='';
   E.set({to:1360,ld:-1,s:{...s0},bag:180});await w(80);o.tof=g('tof').value==='1360'&&/TOW <b>10,285\.0<\/b>/.test(g('mtow412e').innerHTML);
   set('Bell 412EPI');await w(150);o.toEpi=g('tof').readOnly&&g('tof').value==='1020'&&g('mtow412e').hidden&&!g('mtow412').hidden;
   set('AW189');await w(150);o.free=!g('tof').readOnly;set('Bell 429');await w(150);o.lk429=g('tof').readOnly&&g('mtow412e').hidden;set('Bell 412EP');await w(150);o.back=g('tof').readOnly&&g('tof').value==='1360'&&localStorage.getItem('heliB412ep')&&JSON.parse(localStorage.getItem('heliB412wb')).to===1020;
   g('b412ew').hidden=true;g('b412w').hidden=true;g('tof').click();await w(120);const W=g('b412ew');o.open=!W.hidden&&g('b412w').hidden;
   const tx=W.textContent;o.win=/BELL 412EP W&B/.test(tx)&&!/412EPI/.test(tx)&&!!W.querySelector('.b12smp')&&/ค่าตัวอย่าง/.test(W.querySelector('.b12smp').textContent)&&/412EP \(ตัวอย่าง RFM\)/.test(tx)&&/\+ Engine oil 25 lb @ 165\.84 \(moment 4,146\)/.test(tx)&&/Table 5-5/.test(W.querySelector('[data-bf="to"]').closest('.b12rows').textContent)&&!/Table 5-5 · arm/.test(tx)&&!/FastFin/.test(tx);
   const sv=W.querySelector('.b12map svg'),lab=[...sv.querySelectorAll('text')].map(t=>t.textContent);o.svg=sv.querySelectorAll('[data-seat]').length===15&&['FS 47','FS 87','FS 117','FS 139','FS 156'].every(x=>lab.includes(x))&&/412EP แตะ/.test(sv.getAttribute('aria-label'));
   o.css=getComputedStyle(W.querySelector('.b12seat')).display==='grid'&&getComputedStyle(W).position==='fixed';
   o.btn=[...W.querySelectorAll('[data-bpk]')].map(b=>b.textContent).join('|')==='IGE|OGE · Takeoff power|OGE · Max cont. power';
   W.querySelector('[data-seat="o4"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(60);o.tap=E.state().s.o4===169.8&&!X.state().s.o4;
   const wr=W.getBoundingClientRect();o.inView=wr.left>=-1&&wr.right<=innerWidth+1&&wr.top>=-1;
   /* T22 Performance + Flight log */
   E.set({s:{...s0},bag:180,to:1360,pf:{k:'igeT',hp:0,oat:50}});await w(60);let pf=E.perf(E.calc());o.ige=pf.ar.length===1&&pf.ar[0].lim===11800&&near(pf.ar[0].m,11800-10285,1e-6)&&/density altitude limit/.test(W.querySelector('.b12ign').textContent);
   W.querySelector('[data-bpk="ogeT"]').click();await w(60);const sh=W.querySelector('select[data-bp="hp"]');sh.value='4000';sh.dispatchEvent(new Event('change',{bubbles:true}));await w(40);const so=W.querySelector('select[data-bp="oat"]');so.value='30';so.dispatchEvent(new Event('change',{bubbles:true}));await w(60);
   pf=E.perf(E.calc());o.oge=pf.oge&&pf.ar[0].lim===10890&&pf.ar[1].lim===10980&&W.querySelectorAll('.b12ar>div').length===2&&/Limit 10,890 lb/.test(W.querySelector('.b12ar .a').textContent);
   o.out=E.perf(E.calc(),{k:'ogeM',hp:10000,oat:50}).ar.every(r=>r.st==='out');
   const lg=logWB('Bell 412EP');o.log=/BELL 412EP 412EP \(ตัวอย่าง RFM\)/.test(lg)&&/อ่านค่าจากกราฟ RFM \(ค่าประมาณ\)/.test(lg)&&/ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ RFM/.test(lg)&&/OGE · Takeoff power/.test(lg)&&/Bell 412EP · Longitudinal/.test(lg)&&/BELL 412EPI/.test(logWB('Bell 412EPI'));
   if(pc)return o;
   /* T23 Multi-Route Bell 412EP */
   g('unit').value='lbs';g('ff').value='650';g('gs').value='120';g('res').value='30';g('fmt').value='dd';prevFmt='dd';pts.length=0;
   [["VTBD","13.912","100.607"],["AAA","14.5","100.9"],["BBB","15.2","101.2"],["CCC","15.9","101.0"],["VTCC","18.77","98.96"]].forEach(x=>pts.push({name:x[0],lat:x[1],lon:x[2]}));drawPts();calc();
   E.set({to:2040,ld:-2,pu:'lb',pv:170,s:{pr:170,pl:170,f1:170,m2:200},bag:100,pf:{k:'igeT',hp:0,oat:30}});W.hidden=true;await w(80);
   const rr=MRT.rec(true);rr.land=[MRT.keys(calcData.valid)[2]];mrOpen();await w(250);let R=MRT.compute();const L0=R.legs[0];
   const dn=v=>{let r=E.FL[0];for(const f of E.FL)if(f<=v+1e-9)r=f;return r},ex=E.calc(Object.assign({},E.state(),{s:L0.E.s,bag:L0.E.bag,to:dn(L0.toA),ld:dn(Math.max(0,L0.ldA)),pf:L0.pf}));
   o.mr=R.k==='Bell 412EP'&&R.u==='lb'&&R.legs.length===2&&L0.toA===2040&&near(L0.tow,ex.to.w,1e-6)&&near(L0.cg,ex.to.cg,1e-6)&&!document.querySelector('#flyMr .mrnw');
   MRT.MR.leg=1;MRT.render();await w(60);const F=g('flyMr'),B=MRT.compute().legs[1];o.mrLdp=!!F.querySelector('[data-mrldp]')&&B.ldp&&/ปัดลงแถว Table 5-5/.test(F.textContent)&&F.querySelectorAll('[data-seat]').length===15;
   MRT.MR.leg=0;MRT.render();await w(30);const pk=g('flyMr').querySelector('select[data-mrs="pk"]');o.mrPk=!!pk&&pk.options.length===3;
   const sp=MRT.plSnap('T412ep');o.mrSnap=!!sp.rec.L[L0.G.k].h['Bell 412EP']&&sp.rec.L[L0.G.k].h['Bell 412EP'].bag===100;
   return o},pc);
  const bad=Object.keys(r).filter(k=>r[k]===false);
  t(`T19 ${L}: B412EPWB แยกจาก 412EPI · EW 7,000/143.0/1,001,000 (ค่าตัวอย่าง) · Oil 25/4,146 · arm 47/87/117/139/156 · Fuel/Baggage/envelope = 412EPI · Fuel Table 5-5 · 3 กราฟ`,r.api&&r.ac&&r.seat&&r.same&&r.pk,bad);
  t(`T20 ${L}: ตัวอย่าง Outbound flight RFM = 8,925 lb · moment 1,219,666 · CG 136.66`,r.rfm,{w:r.rfmW,m:r.rfmM});
  t(`T21 ${L}: Bell 412EP บรรทัดสรุป #mtow412e + ล็อก #tof แยกสถานะจาก 412EPI · สลับ ฮ. · หน้าต่าง #b412ew (ป้ายค่าตัวอย่าง, Oil, FS, Table 5-5, ไม่มี FastFin, 3 ปุ่มกราฟ) · แตะเบาะ`,r.show&&r.tof&&r.toEpi&&r.free&&r.lk429&&r.back&&r.open&&r.win&&r.svg&&r.css&&r.btn&&r.tap&&r.inView,bad);
  t(`T22 ${L}: Performance IGE (หมายเหตุ density altitude) / OGE Area A+B / นอกกราฟ · Flight log Bell 412EP`,r.ige&&r.oge&&r.out&&r.log,bad);
  if(!pc)t('T23 iPad: Multi-Route Bell 412EP (lb) · ผล = B412EPWB.calc · Leg 2 ติ๊ก L/D fuel ก่อนหน้า (Table 5-5) · 3 กราฟ · บันทึกแผนเก็บค่า Bell 412EP',r.mr&&r.mrLdp&&r.mrPk&&r.mrSnap,bad);
  t(`T24 ${L}: ไม่มี error (Bell 412EP)`,!er.length,er);
  await c.close()}
 await b.close();srv.close();console.log(`\n${pass} PASS / ${fail} FAIL`);process.exit(fail?1:0)})();
