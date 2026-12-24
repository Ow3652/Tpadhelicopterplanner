// ทดสอบ v4.9.18 (handoff\Approach-v4918.md): DME ARC + ขาออกตาม radial, ป้าย procedure เปิดกล่องสนามบิน, แตะ fix ของ approach
// Playwright/Chromium จำลอง PC / iPad Pro 11 (ไม่ใช่เครื่องจริง) · ตัดเน็ตภายนอก
// รัน: node tests/t4918.js (เปิดเซิร์ฟเวอร์ชั่วคราวพอร์ต 8798 เอง) · SHOT=1 บันทึกภาพไว้ในโฟลเดอร์ชั่วคราวของระบบ
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'apr18-'));fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8798);
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':typeof x==='string'?x:JSON.stringify(x));ok?pass++:fail++};
const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const SHOT=process.env.SHOT?fs.mkdtempSync(path.join(os.tmpdir(),'apr18shot-')):null;
/* เลือก VTPP ILS y RWY 32 + ฟังก์ชันช่วยในหน้า */
const PREP=async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id);try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
 const k=APR0.VTPP.p.findIndex(p=>/^ILS or LOC y RWY 32/.test(p[0]));window.aprSelect('VTPP',k);await w(300);return k};
(async()=>{const b=await chromium.launch();console.log('APP',APP);
 const ctx=async o=>{const c=await b.newContext(o);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());return c};
 /* ---------- PC ---------- */
 {const c=await ctx({viewport:{width:1440,height:900}});const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8798/');await q.waitForTimeout(1500);
  const r=await q.evaluate(async PREPs=>{const PREP=eval(PREPs);const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={};
   const k=await PREP();o.k=k;const G=window.APRGEO;o.api=!!G;if(!G)return o;const p=APR0.VTPP.p[k],FX=new Map(p[4].map(f=>[f[0],f])),PSL=[16.77028,100.29139];
   /* T1: ขา ARC — ทุกจุดบนโค้งห่าง PSL 15 NM, ก้าวละ ≤ 2° */
   const arcs=p[5].filter(s=>s.some(x=>x&&x.a));o.nArc=arcs.length;const lb=[];let ok=true,mx=0;
   arcs.forEach(s=>{const P=G.legPath(p,FX,s,null,t=>lb.push(t));const A=P.filter(q=>Math.abs(G.dNM(PSL,q)-15)<0.05);if(A.length<5)ok=false;
    for(let i=1;i<A.length;i++){const d=Math.abs(((window.APRGEO.dNM?0:0)+(Math.atan2(1,1)*0)));const b1=bT(PSL,A[i-1]),b2=bT(PSL,A[i]);const dd=Math.abs(((b2-b1+540)%360)-180);mx=Math.max(mx,dd)}});
   function bT(a,b){const f1=a[0]*Math.PI/180,f2=b[0]*Math.PI/180,dl=(b[1]-a[1])*Math.PI/180;return(Math.atan2(Math.sin(dl)*Math.cos(f2),Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl))*180/Math.PI+360)%360}
   o.arcOk=ok;o.step=+mx.toFixed(2);
   /* ทิศ R (DAMRI = ตามเข็ม: radial เพิ่ม) / L (NIVUS = ทวนเข็ม) */
   const dirOf=nm=>{const s=p[5].find(x=>x[0]===nm);const P=G.legPath(p,FX,s,null,()=>{}).filter(q=>Math.abs(G.dNM(PSL,q)-15)<0.05);const a=bT(PSL,P[0]),b2=bT(PSL,P[Math.min(4,P.length-1)]);return((b2-a+540)%360)-180>0?'R':'L'};
   o.dirD=dirOf('DAMRI');o.dirN=dirOf('NIVUS');
   /* ปลายโค้งอยู่บนแนว final ผ่าน PUGAN (ทิศ PUGAN→POSIL) */
   {const s=p[5].find(x=>x[0]==='DAMRI'),P=G.legPath(p,FX,s,null,()=>{}),PU=FX.get('PUGAN'),PO=FX.get('POSIL');const A=P.filter(q=>Math.abs(G.dNM(PSL,q)-15)<0.05),E=A[A.length-1];
    const fin=bT([PU[2],PU[3]],[PO[2],PO[3]]),back=bT(E,[PU[2],PU[3]]);o.join=+Math.abs(((back-fin+540)%360)-180).toFixed(1)}
   /* T2: ขาออก radial R-152 (ทิศจริง 151) ถึง 13 DME แล้วเลี้ยวเข้า PUGAN */
   const rs=p[5].filter(s=>s.some(x=>x&&x.d));o.nRad=rs.length;o.rad=rs.map(s=>{const d=s.find(x=>x&&x.d).d,P=G.legPath(p,FX,s,null,()=>{});const D=G.dstLL(d[0],d[1],d[2],d[3]);
    const hasD=P.some(q=>G.dNM(q,D)<0.01),end=P[P.length-1],PU=FX.get('PUGAN');return{lab:d[4],start:G.dNM(P[0],PSL)<0.01,hasD,dme:+G.dNM(PSL,D).toFixed(2),end:G.dNM(end,[PU[2],PU[3]])<0.01,n:P.length}});
   /* แผนที่: เส้นจริง + ป้าย */
   const ov=g('ov');o.labs=[...ov.querySelectorAll('.apl text.apa')].map(x=>x.textContent);o.tr=ov.querySelectorAll('.apl .aptr').length;
   /* T4: VTCC missed: ARC 12D CMA ถึง radial 120.1 */
   const kc=APR0.VTCC.p.findIndex(x=>/^ILS or LOC y RWY 36/.test(x[0]));if(kc>=0){const pc=APR0.VTCC.p[kc],FC=new Map(pc[4].map(f=>[f[0],f])),ar=pc[6].find(x=>x&&x.a);o.ccArc=!!ar;
    if(ar){const C=[ar.a[0],ar.a[1]],i=pc[6].indexOf(ar),seq=pc[6].slice(Math.max(0,i-1));const P=G.legPath(pc,FC,seq,null,()=>{});const E=P[P.length-1];o.ccEnd=[+G.dNM(C,E).toFixed(2),+bT(C,E).toFixed(1)]}}
   /* T5: ทุก procedure ที่มีขาพิเศษวาดได้ */
   let n=0,bad=[];for(const[ic,a]of Object.entries(APR0))a.p.forEach((pp,j)=>{if(!JSON.stringify(pp[5]).match(/"[ad]":/)&&!JSON.stringify(pp[6]).match(/"[ad]":/))return;n++;try{window.aprSelect(ic,j);drawMap(false);if(!g('ov').querySelector('.apl .apf'))bad.push(ic+' '+pp[0])}catch(e){bad.push(ic+' '+e.message)}});
   o.nSpec=n;o.bad=bad;window.aprSelect('VTPP',k);await w(200);return o},'('+PREP.toString()+')');
  console.log(JSON.stringify(r));
  t('T1 VTPP ILS y 32: ARC 15D PSL 4 ขา — จุดบนโค้งห่าง PSL 15 NM ก้าว ≤ 2°, DAMRI ตามเข็ม/NIVUS ทวนเข็ม, ปลายโค้งอยู่บนแนว final ผ่าน PUGAN',r.api&&r.nArc===4&&r.arcOk&&r.step<=2.01&&r.dirD==='R'&&r.dirN==='L'&&r.join<1.5,{nArc:r.nArc,step:r.step,dirD:r.dirD,dirN:r.dirN,join:r.join});
  t('T2 ขาออก PSL R-152 / R-165 ถึง 13 DME แล้วเลี้ยวเข้า PUGAN',r.nRad===2&&r.rad.every(x=>x.start&&x.hasD&&Math.abs(x.dme-13)<0.02&&x.end&&x.n>8)&&/CAT A,B/.test(r.rad[0].lab)&&/CAT C,D/.test(r.rad[1].lab),r.rad);
  t('T3 แผนที่: เส้น transition 6 เส้น + ป้าย ARC 15D PSL / R-152 / R-165',r.tr===6&&r.labs.includes('ARC 15D PSL')&&r.labs.some(x=>/^R-152 PSL/.test(x))&&r.labs.some(x=>/^R-165 PSL/.test(x)),{tr:r.tr,labs:r.labs});
  t('T4 VTCC missed: ARC 12D CMA สิ้นสุดที่ radial 120.1° (ทิศจริง)',r.ccArc&&r.ccEnd&&Math.abs(r.ccEnd[0]-12)<0.05&&Math.abs(r.ccEnd[1]-120.1)<0.6,r.ccEnd);
  t('T5 ทุก procedure ที่มี ARC/radial วาดได้ไม่มี error',r.nSpec>=15&&!r.bad.length,{n:r.nSpec,bad:r.bad});
  if(SHOT)await q.screenshot({path:path.join(SHOT,'pc-vtpp.png')});
  /* T6: ดับเบิลคลิกป้าย = กล่องสนามบิน · คลิกเดียว = ไม่เปิดกล่อง · ✕ ดับเบิลไม่เปิด */
  const sp=q.locator('#aprL span');await q.evaluate(()=>{M.pop=null;drawMap(false)});await sp.click();await q.waitForTimeout(500);
  const one=await q.evaluate(()=>({pop:!!M.pop,hid:document.getElementById('pop').hidden}));
  await sp.dblclick();await q.waitForTimeout(400);
  const dbl=await q.evaluate(()=>{const P=document.getElementById('pop');return{c:M.pop&&M.pop.c,ic:M.pop&&String(DB.AP[M.pop.i].c).trim(),vis:!P.hidden,txt:/INSTRUMENT APPROACH/.test(P.textContent),sel:APS.ic==='VTPP'&&APS.i>=0,call:getComputedStyle(document.getElementById('aprL')).webkitTouchCallout||''}});
  t('T6 PC: คลิกป้ายครั้งเดียวไม่เปิดกล่อง, ดับเบิลคลิกป้าย = กล่องสนามบิน VTPP (เส้นยังอยู่)',!one.pop&&dbl.c==='AP'&&dbl.ic==='VTPP'&&dbl.vis&&dbl.txt&&dbl.sel,{one,dbl});
  /* T7: แตะ fix PUGAN บนแผนที่ (เมาส์จริง) = กล่อง fix */
  await q.evaluate(()=>{M.pop=null;$('c_VOR').checked=true;drawMap(false)});await q.waitForTimeout(200);
  const hitXY=async nm=>q.evaluate(nm=>{const i=DB.AF.findIndex(f=>f.n===nm);const e=document.querySelector('#ov [data-poi="AF:'+i+'"]');if(!e)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},nm);
  let xy=await hitXY('PUGAN');if(xy){await q.mouse.click(xy[0],xy[1]);await q.waitForTimeout(300)}
  const fx=await q.evaluate(()=>{const P=document.getElementById('pop');return{c:M.pop&&M.pop.c,vis:!P.hidden,t:P.textContent,add:!!P.querySelector('[data-add^="AF:"]'),my:!!P.querySelector('[data-apfm]'),rul:!!P.querySelector('[data-rul^="AF:"]')}});
  t('T7 แตะ fix PUGAN = กล่อง fix (ชื่อ, IF, procedure · VTPP, พิกัด, radial/DME จาก PSL, ข้อความเตือน, ปุ่ม ➕ 📍 📏)',xy&&fx.c==='AF'&&fx.vis&&/PUGAN/.test(fx.t)&&/IF/.test(fx.t)&&/ILS y 32 · VTPP/.test(fx.t)&&/R-\d{3} \/ \d+\.\dD PSL/.test(fx.t)&&/ใช้ประกอบการวางแผนเท่านั้น/.test(fx.t)&&fx.add&&fx.my&&fx.rul,{xy,c:fx.c,t:fx.t.slice(0,220)});
  /* T8: ➕ เพิ่มเข้าเส้นทาง + 📍 จุดของฉัน */
  await q.click('#pop [data-add^="AF:"]');await q.waitForTimeout(200);
  const ad=await q.evaluate(()=>pts.some(p=>p.name==='PUGAN'));await q.evaluate(()=>{pts.length=0;drawPts()});
  /* PUGAN อยู่ในเส้นทางแล้ว (จุดในเส้นทางทับบนสุด) → เปิดกล่อง fix โดยตรง */await q.evaluate(()=>{M.pop={c:'AF',i:DB.AF.findIndex(f=>f.n==='PUGAN')};drawMap(false)});await q.waitForTimeout(200);
  await q.click('#pop [data-apfm]').catch(()=>{});await q.waitForTimeout(300);
  const my=await q.evaluate(()=>({my:DB.MY.some(p=>p.n==='PUGAN'&&/ILS y RWY 32|ILS or LOC y RWY 32/.test(p.note||'')),pop:M.pop&&M.pop.c}));
  t('T8 ➕ เพิ่ม PUGAN เข้าเส้นทาง + 📍 เก็บเป็นจุดของฉัน',ad&&my.my,{ad,my});
  /* T9: แตะสัญลักษณ์ PSL ของ approach ที่ทับ VOR PSL = กล่อง fix ของ approach (ไม่ใช่รายการให้เลือก) */
  await q.evaluate(()=>{const k=APR0.VTPP.p.findIndex(p=>/^ILS or LOC y RWY 32/.test(p[0]));window.aprSelect('VTPP',k);M.pop=null;drawMap(false)});await q.waitForTimeout(500);xy=await hitXY('PSL');const top9=xy&&await q.evaluate(xy=>{const t=document.elementFromPoint(xy[0],xy[1]);return t.tagName+' '+(t.id||t.getAttribute('class')||'')},xy);if(xy){await q.mouse.click(xy[0],xy[1]);await q.waitForTimeout(300)}
  const ps=await q.evaluate(top9=>({top9,c:M.pop&&M.pop.c,menu:!!document.querySelector('#cmenu:not([hidden])'),t:document.getElementById('pop').textContent.slice(0,80),vor:DB.VOR.some(v=>String(v.c).trim()==='PSL')}),top9);
  t('T9 แตะ PSL (ทับ VOR ในฐานข้อมูล) = กล่อง fix ของ approach (IAF)',xy&&ps.c==='AF'&&!ps.menu&&/PSL/.test(ps.t)&&/IAF/.test(ps.t)&&ps.vor,ps);
  /* T10: ✕ ที่ป้ายล้างเส้น + ปิดกล่อง fix · ดับเบิลคลิก ✕ ไม่เปิดกล่องสนามบิน */
  await q.locator('#aprL [data-apl="x"]').dblclick();await q.waitForTimeout(400);
  const cl=await q.evaluate(()=>({pop:M.pop,sel:APS.i,lab:document.getElementById('aprL').hidden,ov:!!document.querySelector('#ov .apl'),af:(DB.AF||[]).length}));
  t('T10 ✕ ล้างเส้น/ปิดกล่อง fix และไม่นับเป็นดับเบิลคลิก',!cl.pop&&cl.sel===-1&&cl.lab&&!cl.ov&&cl.af===0,cl);
  t('T11 ไม่มี error ของหน้า (PC)',!er.length,er);await c.close()}
 /* ---------- iPad (โหมดบิน, สัมผัส) ---------- */
 {const c=await ctx({viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA});const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8798/?start=auto');await q.waitForTimeout(1500);
  await q.evaluate(async PREPs=>{const PREP=eval(PREPs);if(!mp.classList.contains('fly'))flyOn();await new Promise(z=>setTimeout(z,300));await PREP();try{const m=document.getElementById('mac');if(m&&!m.hidden)document.getElementById('macx').click()}catch(e){}M.pop=null;drawMap(false)},'('+PREP.toString()+')');
  await q.waitForTimeout(300);
  const L=await q.evaluate(()=>{const e=document.querySelector('#aprL span'),r=e.getBoundingClientRect(),cs=getComputedStyle(document.getElementById('aprL'));return{x:r.left+r.width/2,y:r.top+r.height/2,call:cs.webkitTouchCallout||cs.getPropertyValue('-webkit-touch-callout')||'',us:cs.userSelect||cs.webkitUserSelect}});
  /* กดค้าง 600 ms (pointer + touch ของ CDP) */
  const cdp=await c.newCDPSession(q);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:L.x,y:L.y}]});await q.waitForTimeout(650);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await q.waitForTimeout(500);
  const lp=await q.evaluate(()=>({c:M.pop&&M.pop.c,ic:M.pop&&M.pop.c==='AP'&&String(DB.AP[M.pop.i].c).trim(),vis:!document.getElementById('pop').hidden,sel:APS.i>=0}));
  t('T12 iPad: กดค้างป้าย 0.6 วินาที = กล่องสนามบิน VTPP (ป้ายกัน callout/เลือกข้อความ)',lp.c==='AP'&&lp.ic==='VTPP'&&lp.vis&&lp.sel&&/none/.test(L.us),{lp,L});
  /* แตะ 2 ครั้งเร็ว */
  await q.evaluate(()=>{M.pop=null;drawMap(false)});await q.waitForTimeout(200);
  await q.touchscreen.tap(L.x,L.y);await q.waitForTimeout(120);await q.touchscreen.tap(L.x,L.y);await q.waitForTimeout(500);
  const dt=await q.evaluate(()=>({c:M.pop&&M.pop.c,ic:M.pop&&M.pop.c==='AP'&&String(DB.AP[M.pop.i].c).trim()}));
  t('T13 iPad: แตะป้าย 2 ครั้ง = กล่องสนามบิน',dt.c==='AP'&&dt.ic==='VTPP',dt);
  /* แตะ fix POSIL */
  await q.evaluate(()=>{M.pop=null;drawMap(false)});await q.waitForTimeout(200);
  const xy=await q.evaluate(()=>{const i=DB.AF.findIndex(f=>f.n==='POSIL');const e=document.querySelector('#ov [data-poi="AF:'+i+'"]');if(!e)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
  if(xy){await q.touchscreen.tap(xy[0],xy[1]);await q.waitForTimeout(400)}
  const fx=await q.evaluate(()=>{const P=document.getElementById('pop'),r=P.getBoundingClientRect();return{c:M.pop&&M.pop.c,vis:!P.hidden,t:P.textContent.slice(0,120),in:r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}});
  t('T14 iPad: แตะ fix POSIL = กล่อง fix (FAF) อยู่ในจอ',xy&&fx.c==='AF'&&fx.vis&&/POSIL/.test(fx.t)&&/FA[FP]/.test(fx.t)&&fx.in,{xy,fx});
  /* -D→ เมื่อมีตำแหน่ง */
  const dto=await q.evaluate(async()=>{MLP.on=true;MLP.la=16.9;MLP.lo=100.2;const P=document.getElementById('pop');P.dataset.k='';drawMap(false);await new Promise(z=>setTimeout(z,200));const b=P.querySelector('[data-dt^="P:AF:"]');if(!b)return{b:false};b.click();await new Promise(z=>setTimeout(z,300));return{b:true,dt:!!(window.DT||typeof DT!=='undefined'&&DT),n:typeof DT!=='undefined'&&DT&&DT.t&&DT.t.n}});
  t('T15 iPad: มีตำแหน่ง GPS → ปุ่ม Direct to ไปยัง fix',dto.b&&dto.n==='POSIL',dto);
  if(SHOT)await q.screenshot({path:path.join(SHOT,'ipad.png')});
  t('T16 ไม่มี error ของหน้า (iPad)',!er.length,er);await c.close()}
 await b.close();srv.close();if(SHOT)console.log('ภาพ:',SHOT);console.log(`\nผล: ผ่าน ${pass} / ไม่ผ่าน ${fail}`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
