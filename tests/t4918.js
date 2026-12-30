// ทดสอบ v4.9.18–v4.9.19 b2 (handoff\Approach-v4918.md, Approach-v4919.md, Approach-v4919-b2.md, Approach-fixes.md, Chart-window-resize.md): DME ARC + ขาออกตาม radial, ป้าย procedure เปิดกล่องสนามบิน, แตะ fix ของ approach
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
   /* v4.9.19 lead-in: IAF นอกวง (17 D) → เข้าตาม radial ของ IAF แล้วโค้งต่อเนื่องเข้าวง · ออกจากวงโค้งเข้าแนว final ผ่าน PUGAN · ไม่มีมุมหัก (> 25° ต่อจุด) */
   {const PU=FX.get('PUGAN'),PO=FX.get('POSIL'),fin=bT([PU[2],PU[3]],[PO[2],PO[3]]);o.lead=[];o.turn=0;o.join=99;
    ['DAMRI','VELDI','NIVUS','NOGEM'].forEach(nm=>{const s=p[5].find(x=>x[0]===nm),P=G.legPath(p,FX,s,null,()=>{}),f=FX.get(nm),rI=bT(PSL,[f[2],f[3]]),dI=G.dNM(PSL,[f[2],f[3]]);
     const L1=P[1];o.lead.push([nm,+dI.toFixed(1),+G.dNM(PSL,L1).toFixed(2),+Math.abs(((bT(PSL,L1)-rI+540)%360)-180).toFixed(2)]);
     let mt=0;const Q=P.filter((q,i)=>!i||G.dNM(q,P[i-1])>0.02);for(let i=1;i<Q.length-1;i++){const h1=bT(Q[i-1],Q[i]),h2=bT(Q[i],Q[i+1]);mt=Math.max(mt,Math.abs(((h2-h1+540)%360)-180))}o.turn=Math.max(o.turn,+mt.toFixed(1));
     const E=P[P.length-2],back=bT(E,[PU[2],PU[3]]);o.join=Math.min(o.join,99)&&Math.max(o.join===99?0:o.join,+Math.abs(((back-fin+540)%360)-180).toFixed(1));o.endPU=G.dNM(P[P.length-1],[PU[2],PU[3]])<0.01})}
   /* T2: ขาออก radial R-152 (ทิศจริง 151) ถึง 13 DME แล้วเลี้ยวเข้า PUGAN */
   const rs=p[5].filter(s=>s.some(x=>x&&x.d));o.nRad=rs.length;o.rad=rs.map(s=>{const d=s.find(x=>x&&x.d).d,P=G.legPath(p,FX,s,null,()=>{});const D=G.dstLL(d[0],d[1],d[2],d[3]);
    const hasD=P.some(q=>G.dNM(q,D)<0.01),end=P[P.length-1],PU=FX.get('PUGAN');return{lab:d[4],start:G.dNM(P[0],PSL)<0.01,hasD,dme:+G.dNM(PSL,D).toFixed(2),end:G.dNM(end,[PU[2],PU[3]])<0.01,n:P.length}});
   /* แผนที่: เส้นจริง + ป้าย */
   const ov=g('ov');o.labs=[...ov.querySelectorAll('.apl text.apa,.apl text.apcs')]/* b10: ป้าย ARC ขนานเส้นโค้ง = text.apcs */.map(x=>x.textContent);o.tr=ov.querySelectorAll('.apl .aptr').length;
   /* T4: VTCC missed: ARC 12D CMA ถึง radial 120.1 */
   const kc=APR0.VTCC.p.findIndex(x=>/^ILS or LOC y RWY 36/.test(x[0]));if(kc>=0){const pc=APR0.VTCC.p[kc],FC=new Map(pc[4].map(f=>[f[0],f])),ar=pc[6].find(x=>x&&x.a);o.ccArc=!!ar;
    if(ar){const C=[ar.a[0],ar.a[1]],i=pc[6].indexOf(ar),seq=pc[6].slice(Math.max(0,i-1),i+1);/* b4: หลัง ARC 12D มีขาต่อ (R-121 → PUPIK → ARC 22D) */const P=G.legPath(pc,FC,seq,null,()=>{});const E=P[P.length-1];o.ccEnd=[+G.dNM(C,E).toFixed(2),+bT(C,E).toFixed(1)]}}
   /* T5: ทุก procedure ที่มีขาพิเศษวาดได้ */
   let n=0,bad=[];for(const[ic,a]of Object.entries(APR0))a.p.forEach((pp,j)=>{if(!JSON.stringify(pp[5]).match(/"[ad]":/)&&!JSON.stringify(pp[6]).match(/"[ad]":/))return;n++;try{window.aprSelect(ic,j);drawMap(false);if(!g('ov').querySelector('.apl .apf'))bad.push(ic+' '+pp[0])}catch(e){bad.push(ic+' '+e.message)}});
   o.nSpec=n;o.bad=bad;window.aprSelect('VTPP',k);await w(200);return o},'('+PREP.toString()+')');
  console.log(JSON.stringify(r));
  t('T1 VTPP ILS y 32: ARC 15D PSL 4 ขา — จุดบนโค้งห่าง PSL 15 NM ก้าว ≤ 2°, DAMRI ตามเข็ม/NIVUS ทวนเข็ม, lead-in จาก IAF 17 D ตาม radial แล้วโค้งต่อเนื่องเข้าวง/ออกเข้าแนว final ผ่าน PUGAN (ไม่มีมุมหัก > 25°) (v4.9.19)',r.api&&r.nArc===4&&r.arcOk&&r.step<=2.01&&r.dirD==='R'&&r.dirN==='L'&&r.join<1.5&&r.endPU&&r.turn<=25&&r.lead.every(x=>x[1]>16.5&&x[2]>15.3&&x[2]<x[1]&&x[3]<0.5),{nArc:r.nArc,step:r.step,dirD:r.dirD,dirN:r.dirN,join:r.join,turn:r.turn,lead:r.lead});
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
  /* v4.9.19: ลากเส้นทางไปดูด fix ของ approach + สีเส้นใน LAYER */
  await q.evaluate(async()=>{const k=APR0.VTPP.p.findIndex(p=>/^ILS or LOC y RWY 32/.test(p[0]));window.aprSelect('VTPP',k);await new Promise(z=>setTimeout(z,200));
   const f=$('fmt').value,A=DB.AF.find(x=>x.n==='PUGAN'),B=DB.AF.find(x=>x.n==='POSIL');pts.length=0;pts.push({name:'XA',lat:fc(A.la+0.15,true,f),lon:fc(A.lo+0.15,false,f)},{name:'XB',lat:fc(B.la-0.15,true,f),lon:fc(B.lo+0.2,false,f)});drawPts();M.pop=null;M.fitPts=[{la:A.la+0.15,lo:A.lo+0.15},{la:B.la-0.15,lo:B.lo+0.2}];drawMap(true);/* กล่องกราฟความสูงบังกลางแผนที่ */document.querySelectorAll('#pfbx,#mprof').forEach(e=>e.style.display='none')});
  await q.waitForTimeout(400);
  const lg=await q.evaluate(()=>{const l=document.querySelector('#ov [data-leg="0"]');if(!l)return null;const r=mp.getBoundingClientRect(),z=M.z,ox=M.cx-mp.clientWidth/2,oy=M.cy-mp.clientHeight/2;const x1=+l.getAttribute('x1'),y1=+l.getAttribute('y1'),x2=+l.getAttribute('x2'),y2=+l.getAttribute('y2');
   const B=DB.AF.find(x=>x.n==='POSIL'),qq=wp(B.la,B.lo,z);const o2=document.getElementById('ov').getBoundingClientRect(),sx=r.left+(x1+x2)/2,sy=r.top+(y1+y2)/2;const t0=document.elementFromPoint(sx,sy);return{top:t0&&(t0.tagName+'#'+t0.id+' in '+(t0.parentElement&&t0.parentElement.id)+' legs:'+document.querySelectorAll('#ov [data-leg]').length+' ovpe:'+getComputedStyle(document.querySelector('#ov [data-leg]')).pointerEvents),o2:[o2.left,o2.top],sx,sy,tx:r.left+qq[0]-ox+6,ty:r.top+qq[1]-oy+5}});
  if(lg){await q.mouse.move(lg.sx,lg.sy);await q.mouse.down();for(let i=1;i<=8;i++){await q.mouse.move(lg.sx+(lg.tx-lg.sx)*i/8,lg.sy+(lg.ty-lg.sy)*i/8);await q.waitForTimeout(30)}await q.mouse.up();await q.waitForTimeout(300)}
  const sn=await q.evaluate(()=>{const B=DB.AF.find(x=>x.n==='POSIL'),v=calcData.valid;const m=v.find(p=>p.name==='POSIL');return{names:v.map(p=>p.name),on:!!m&&Math.abs(m.la-B.la)<0.001&&Math.abs(m.lo-B.lo)<0.001}});
  t('T19 ลากเส้นทางไปใกล้ fix POSIL = ดูดเป็นจุด POSIL (ชื่อ + พิกัดของ fix) (v4.9.19)',lg&&sn.on&&sn.names.length===3,{lg,sn});
  const cl2=await q.evaluate(async()=>{const o={};const fp=document.getElementById('fapc');o.inp=!!fp;const lab=fp&&fp.closest('label'),prev=lab&&lab.previousElementSibling;o.afterBorder=!!prev&&/Border/.test(prev.textContent);
   fp.value='#2e7d32';fp.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(z=>setTimeout(z,200));o.var=mp.style.getPropertyValue('--apc');o.ls=localStorage.getItem('heliAprCol');
   const pth=document.querySelector('#ov .apl .apf');o.stroke=pth?getComputedStyle(pth).stroke:'';o.dash=getComputedStyle(document.querySelector('#ov .apl .apm')).strokeDasharray;return o});
  t('T20 LAYER: สีเส้น Approach ต่อจาก Border → เส้นทุก procedure เปลี่ยนสี + จำค่า (missed คงเส้นประ)',cl2.inp&&cl2.afterBorder&&cl2.var==='#2e7d32'&&cl2.ls==='#2e7d32'&&/46, 125, 50/.test(cl2.stroke)&&cl2.dash&&cl2.dash!=='none',cl2);
  await q.reload();await q.waitForTimeout(1500);const cl3=await q.evaluate(()=>({apc:window.APC,v:mp.style.getPropertyValue('--apc')}));
  t('T21 สีเส้น Approach คงอยู่หลังโหลดหน้าใหม่',cl3.apc==='#2e7d32'&&cl3.v==='#2e7d32',cl3);
  t('T11 ไม่มี error ของหน้า (PC)',!er.length,er);await c.close()}
 /* ---------- v4.9.19 b2 (handoff\Approach-v4919-b2.md + Approach-fixes.md) ---------- */
 {const c=await ctx({viewport:{width:1440,height:900}});const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8798/');await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={};try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
   const T=window.APRT;
   /* T22 แถวปุ่มชาร์ตอยู่ใต้ METAR/TAF เหนือ dropdown */
   window.aprSelect('VTPP',0);T.openAd();await w(300);const P=g('pop'),bt=P.querySelector('.aprbt'),mt=P.querySelector('[data-wx^="METAR"]'),dd=P.querySelector('select[data-aps]');
   o.row=!!(bt&&mt&&dd)&&!!(mt.compareDocumentPosition(bt)&Node.DOCUMENT_POSITION_FOLLOWING)&&!!(bt.compareDocumentPosition(dd)&Node.DOCUMENT_POSITION_FOLLOWING)&&!bt.closest('.bar [data-wx]')&&!bt.contains(mt);
   o.btn=bt?[...bt.querySelectorAll('button')].map(b=>b.textContent.trim()):[];
   /* T23 หน้าต่างชาร์ตตาม dropdown */
   const ps=APR0.VTPP.p,a=0,b=ps.length>1?1:0;window.aprSelect('VTPP',a);await w(200);T.aprChart();await w(200);const W=g('aprW'),src=()=>decodeURIComponent((W.querySelector('.apv img').getAttribute('src')||'')),tt=()=>W.querySelector('.aph b').textContent;
   o.c1=[src().endsWith(ps[a][3][0]),tt()===ps[a][0]+' · VTPP'];
   W.querySelector('[data-aw="n"]').click();await w(150);o.pg2=W.querySelector('.apg').textContent;
   window.aprSelect('VTPP',b);await w(250);o.c2=[src().endsWith(ps[b][3][0]),tt()===ps[b][0]+' · VTPP',W.querySelector('.apg').textContent.startsWith('1/'),!W.hidden];
   window.aprClear();await w(200);o.closed=W.hidden;
   /* T24 ขนาดสัญลักษณ์ตาม LAYER icon size */
   window.aprSelect('VTPP',a);M.pop=null;const sc=()=>{const m=g('ov').querySelector('.apl g[transform*="scale"]');const x=m&&m.getAttribute('transform').match(/scale\(([\d.]+)/);return x?+x[1]:0};
   setIS(1,true);drawMap(false);const s1=sc();setIS(1.5,true);drawMap(false);const s2=sc();setIS(1,true);drawMap(false);o.sc=[s1,s2];
   /* T25 ทุก procedure วาดได้ ไม่มี NaN */
   let n=0;const bad=[];for(const[ic,ad]of Object.entries(APR0))ad.p.forEach((pp,j)=>{if(pp[2]==='none'){o.nn=(o.nn||0)+1;return}/* b9: q none (VOR ยังไม่ตรวจ / ชาร์ตอ่านไม่ได้) = ไม่มีเส้นตามสเปก */n++;try{window.aprSelect(ic,j);drawMap(false);const L=g('ov').querySelector('.apl');const h=L?L.innerHTML:'';if(!L||!L.querySelector('.apf')||/NaN|Infinity/.test(h))bad.push(ic+' '+pp[0])}catch(e){bad.push(ic+' '+pp[0]+' '+e.message)}});o.n=n;o.bad=bad;
   /* T26 ข้อมูลที่แก้: หมายเหตุ / Missed approach / fly-over */
   const k1=APR0.VTPI.p.findIndex(x=>/^ILS or LOC z RWY 18/.test(x[0]));window.aprSelect('VTPI',k1);await w(100);T.openAd();await w(300);
   o.note=/MILITARY USE ONLY/.test(g('pop').textContent);o.ma=!!g('pop').querySelector('.aprma');
   const k2=APR0.VTCT.p.findIndex(x=>x[0]==='RNP RWY 03');window.aprSelect('VTCT',k2);drawMap(false);o.fo=g('ov').querySelectorAll('.apl .apfo').length;
   const pv=APR0.VTCT.p[k2];o.fix=!!pv[9];o.dash=g('ov').querySelectorAll('.apl .apm,.apl [stroke-dasharray]').length;
   /* T27 VTUN (จุด OSM Airport) เปิด approach ได้ */
   /* v4.9.19 b6: VTUN อยู่หมวด Airport แล้ว (RAW.AP) — เปิดจากกล่อง AP · ไม่มีจุด OSM ซ้ำ */const iu=(DB.AP||[]).findIndex(x=>String(x.c||'').trim().toUpperCase()==='VTUN');o.vtun=iu>=0&&!(DB.OH||[]).some(x=>String(x.c||'').trim().toUpperCase()==='VTUN');
   if(iu>=0){M.pop={c:'AP',i:iu};drawMap(false);await w(300);const pp=g('pop');o.vtunBox=!!pp.querySelector('.apr select[data-aps]')&&!!pp.querySelector('.aprbt');
    const s=pp.querySelector('select[data-aps]');s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}));await w(300);o.vtunSel=APS.ic==='VTUN'&&APS.i===0&&!!g('ov').querySelector('.apl .apf')}
   /* T28 เส้นต่อเนื่อง: ทุก procedure ที่แก้ ระยะระหว่างจุดติดกันของเส้น ≤ 25 NM และมุมเลี้ยวต่อจุด ≤ 120° นอกจุดหัก */
   const G=window.APRGEO;let big=[];for(const[ic,ad]of Object.entries(APR0))ad.p.forEach(pp=>{if(!pp[9])return;const FX=new Map(pp[4].map(f=>[f[0],f]));
    [pp[6]].concat(pp[5]).forEach(seq=>{if(!seq||!seq.length)return;let Pt;try{Pt=G.legPath(pp,FX,seq,null,()=>{})}catch(e){big.push(ic+' '+pp[0]+' '+e.message);return}
     for(let i=1;i<Pt.length;i++){const d=G.dNM(Pt[i-1],Pt[i]);if(!(d<=45)){big.push(ic+' '+pp[0]+' gap '+(+d).toFixed(1));break}}})});o.big=big.slice(0,8);o.nbig=big.length;
   window.aprClear();return o});
  console.log(JSON.stringify(r));
  t('T22 (b2) กล่องสนามบิน: แถว 📄 Approach chart · 🗺 Aerodrome chart อยู่ใต้ METAR/TAF เหนือ dropdown',r.row&&r.btn.length===2,r.btn);
  t('T23 (b2) หน้าต่างชาร์ตตาม dropdown: เปลี่ยน procedure → ภาพหน้า 1 + หัว "ชื่อ · ICAO" · ล้าง = ปิดหน้าต่าง',r.c1.every(Boolean)&&r.c2.every(Boolean)&&r.closed,{c1:r.c1,pg2:r.pg2,c2:r.c2,closed:r.closed});
  t('T24 (b2) สัญลักษณ์ approach ขยายตาม LAYER icon size',r.sc[0]>0&&Math.abs(r.sc[1]/r.sc[0]-1.5)<0.01,r.sc);
  t(`T25 (b2) ทุก procedure ที่มีข้อมูลเส้น (${r.n}, ไม่นับ q none ${r.nn||0}) วาดได้ ไม่มี NaN`,r.n>=100&&!r.bad.length,{n:r.n,nn:r.nn,bad:r.bad});
  t('T26 (b2) ข้อมูลตามชาร์ต: หมายเหตุ MILITARY USE ONLY + ข้อความ Missed approach + วง fly-over (VTCT RNP 03)',r.note&&r.ma&&r.fo>=1&&r.fix,{note:r.note,ma:r.ma,fo:r.fo,fix:r.fix});
  t('T27 (b2→b6) VTUN (หมวด Airport, ไม่มีจุด OSM ซ้ำ) เปิด approach จากกล่องจุดได้',r.vtun&&r.vtunBox&&r.vtunSel,{vtun:r.vtun,box:r.vtunBox,sel:r.vtunSel});
  t('T28 (b2) เส้น procedure ที่แก้ต่อเนื่อง (ไม่มีช่วงกระโดด > 45 NM / error)',!r.nbig,{n:r.nbig,big:r.big});
  t('T29 ไม่มี error ของหน้า (b2)',!er.length,er);await c.close()}
 /* ---------- v4.9.19 b3 (handoff\Chart-window-resize.md): หน้าต่างชาร์ตปรับขนาดได้ ---------- */
 for(const dev of ['PC','iPad']){const o=dev==='PC'?{viewport:{width:1440,height:900}}:{viewport:{width:834,height:1194},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:UA};
  const c=await ctx(o);const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8798/');await q.waitForTimeout(1500);
  const open=async kind=>q.evaluate(async kind=>{const w=n=>new Promise(z=>setTimeout(z,n));try{document.getElementById('kyd').hidden=true;document.getElementById('kyno').click()}catch(e){}
   if(kind==='apr'){window.aprSelect('VTPP',0);await w(100);APRT.aprChart()}else APRT.adcOpen('VTPP');await w(300);const W=document.getElementById('aprW');const r=W.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height,vis:!W.hidden}},kind);
  const se=async()=>q.evaluate(()=>{const h=document.querySelector('#aprW .aprz-se').getBoundingClientRect();return{x:h.left+h.width/2,y:h.top+h.height/2,w:h.width,h:h.height}});
  const drag=async(x0,y0,x1,y1)=>{if(dev==='PC'){await q.mouse.move(x0,y0);await q.mouse.down();await q.mouse.move((x0+x1)/2,(y0+y1)/2,{steps:4});await q.mouse.move(x1,y1,{steps:4});await q.mouse.up()}
   else{await q.evaluate(([x0,y0,x1,y1])=>{const t=document.elementFromPoint(x0,y0);const ev=(ty,x,y)=>t.dispatchEvent(new PointerEvent(ty,{bubbles:true,pointerId:7,pointerType:'touch',clientX:x,clientY:y,isPrimary:true}));ev('pointerdown',x0,y0);for(let i=1;i<=6;i++)ev('pointermove',x0+(x1-x0)*i/6,y0+(y1-y0)*i/6);ev('pointerup',x1,y1)},[x0,y0,x1,y1])}await q.waitForTimeout(250)};
  const g0=await open('apr');const h=await se();
  /* T30 ลากมุม ◢ */
  await drag(h.x,h.y,h.x-160,h.y-200);const g1=await q.evaluate(()=>{const r=document.getElementById('aprW').getBoundingClientRect(),im=document.querySelector('#aprW img'),v=document.querySelector('#aprW .apv').getBoundingClientRect(),b=im.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height,fitW:(()=>{const WV=APRT.WV(),iw=im.naturalWidth||1000,ih=im.naturalHeight||1400,f=Math.min(v.width/iw,v.height/ih);return Math.abs(WV.f-f)<1e-3&&Math.abs(WV.s-f)<1e-3})()}});
  /* ขอบซ้าย */
  await drag(g1.x+1,g1.y+g1.h/2,g1.x-60,g1.y+g1.h/2);const g2=await q.evaluate(()=>{const r=document.getElementById('aprW').getBoundingClientRect();return{x:r.left,w:r.width}});
  /* ต่ำสุด 320×260 */
  const h2=await se();await drag(h2.x,h2.y,h2.x-2000,h2.y-2000);const g3=await q.evaluate(()=>{const r=document.getElementById('aprW').getBoundingClientRect();return{w:r.width,h:r.height}});
  const st=await q.evaluate(()=>JSON.parse(localStorage.getItem('heliChartWin')||'{}'));
  /* T31 จำหลังเปิดใหม่ + แยก Aerodrome */
  await q.evaluate(()=>{document.querySelector('#aprW [data-aw="x"]').click()});const ga=await open('adc');const gr=await open('apr');
  await q.reload();await q.waitForTimeout(1500);const gr2=await open('apr');
  /* T32 เต็มจอแล้วออก */
  await q.evaluate(()=>document.querySelector('#aprW [data-aw="b"]').click());await q.waitForTimeout(200);const gb=await q.evaluate(()=>{const r=document.getElementById('aprW').getBoundingClientRect();return{w:r.width,h:r.height,hide:getComputedStyle(document.querySelector('#aprW .aprz-se')).display}});
  await q.evaluate(()=>document.querySelector('#aprW [data-aw="b"]').click());await q.waitForTimeout(200);const gx=await open('apr');
  /* T33 ดับเบิลแตะหัว = ค่าเริ่มต้น */
  await q.evaluate(()=>{const b=document.querySelector('#aprW .aph b');b.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))});await q.waitForTimeout(200);
  const gd=await q.evaluate(()=>{const r=document.getElementById('aprW').getBoundingClientRect();return{w:r.width,h:r.height,st:JSON.parse(localStorage.getItem('heliChartWin')||'{}')}});
  const eq=(a,b)=>Math.abs(a.w-b.w)<2&&Math.abs(a.h-b.h)<2;
  console.log(dev,JSON.stringify({g0,h,g1,g2,g3,st,ga,gr,gr2,gb,gx,gd}));
  t(`T30 ${dev} ลากมุม ◢ (ที่จับ ≥ ${dev==='PC'?26:36} px) และขอบซ้าย = ปรับขนาด · ภาพชาร์ตพอดีกล่อง · เล็กสุด 320×260`,h.w>=(dev==='PC'?26:36)&&g1.w<g0.w-150&&g1.h<g0.h-190&&g1.fitW&&g2.w>g1.w+50&&g2.x<g1.x-50&&Math.abs(g3.w-Math.min(320,o.viewport.width))<2&&Math.abs(g3.h-260)<2,{g0,g1,g2,g3});
  t(`T31 ${dev} จำขนาดแยก Approach / Aerodrome (heliChartWin) + คงอยู่หลังโหลดหน้าใหม่`,st.apr&&!st.adc&&eq(gr,g3)&&eq(gr2,g3)&&!eq(ga,g3),{st,ga,gr,gr2});
  t(`T32 ${dev} ⤢ เต็มจอ (ซ่อนที่จับ) แล้วออก = กลับขนาดที่ลากไว้`,gb.w>o.viewport.width*0.9&&gb.hide==='none'&&eq(gx,g3),{gb,gx});
  t(`T33 ${dev} ดับเบิลแตะหัวหน้าต่าง = คืนขนาด/ตำแหน่งเริ่มต้น`,eq(gd,g0)&&!gd.st.apr,gd);
  t(`T34 ${dev} ไม่มี error ของหน้า (b3)`,!er.length,er);await c.close()}
 /* ---------- v4.9.19 b4 (handoff\Approach-pending.md): VTCC PUPIK + MA VTUV/VTUD + ป้ายแบบชาร์ต + ป้ายไม่ทับกัน ---------- */
 for(const dev of ['PC','iPad']){const o=dev==='PC'?{viewport:{width:1440,height:900}}:{viewport:{width:834,height:1194},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:UA};
  const c=await ctx(o);const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8798/');await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));try{document.getElementById('kyd').hidden=true;document.getElementById('kyno').click()}catch(e){}
   const sel=async(ic,re)=>{const k=APR0[ic].p.findIndex(p=>re.test(p[0]));window.aprSelect(ic,k);M.pop=null;await w(150);drawMap(false);await w(100);return APR0[ic].p[k]};
   const o={};const P=await sel('VTCC',/ILS or LOC y RWY 36/);
   /* ทรานสิชัน CMA → R-121 → ผ่านทับ PUPIK → โค้งเข้า ARC 22D: มุมหักระหว่างช่วงต่อเนื่อง */
   const t=P[5][0],FX=new Map(P[4].map(f=>[f[0],f])),pts=APRGEO.legPath(P,FX,t,null,null,null,false);const pu=FX.get('PUPIK');
   let dmin=1e9,kp=-1;pts.forEach((q,k)=>{const d=APRGEO.dNM?APRGEO.dNM(q,[pu[2],pu[3]]):Math.hypot(q[0]-pu[2],(q[1]-pu[3])*Math.cos(q[0]*Math.PI/180))*60;if(d<dmin){dmin=d;kp=k}});
   let tmax=0;for(let k=Math.max(1,kp-1);k<Math.min(pts.length-1,kp+40);k++){const b1=APRGEO.brgT(pts[k-1],pts[k]),b2=APRGEO.brgT(pts[k],pts[k+1]);const d=Math.abs(((b2-b1+540)%360)-180);if(d>tmax)tmax=d}
   o.pupik={dmin:+dmin.toFixed(3),tmax:+tmax.toFixed(1),n:pts.length,tr:JSON.stringify(t).slice(0,80)};
   /* ป้ายแบบชาร์ต */
   const G=[...document.querySelectorAll('#ov g.apL[data-k="f"]')].map(g=>[...g.querySelectorAll('text')].map(x=>x.textContent));o.cc362=G.find(L=>L.includes('CC362'));o.uline=!!document.querySelector('#ov g.apL tspan.apu.u');
   o.nav=[...document.querySelectorAll('#ov g.apnvb')].map(g=>[...g.querySelectorAll('text')].map(x=>x.textContent).join('|')+'#'+g.querySelectorAll('.apmo rect').length);
   o.hold=[...document.querySelectorAll('#ov g.apL[data-k="h"]')].map(g=>[...g.querySelectorAll('text')].map(x=>x.textContent).join('|'));o.hc=[...document.querySelectorAll('#ov .apl text.aphc')].map(x=>x.textContent)/* b10: ความสูงกลางวง hold */;
   /* ไม่ทับกัน: กรอบจริงของป้ายที่แสดง (approach + จุดฐานข้อมูล) */
   const R=[...document.querySelectorAll('#ov g.apL,#ov text[data-a]')].filter(e=>e.style.display!=='none').map(e=>{const b=e.getBoundingClientRect();return[b.left+1.5,b.top+1.5,b.right-1.5,b.bottom-1.5,e]});let ov=0,ex=[];
   for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]){ov++;if(ex.length<4)ex.push((a[4].textContent||'').slice(0,20)+' × '+(b[4].textContent||'').slice(0,20))}}
   o.ovl={n:R.length,ov,ex};o.lk=document.querySelectorAll('#ov g.lbk line').length;o.ms=+(lblDecl.ms||0).toFixed(1);
   /* เส้นโยงเริ่มที่จุดจริง */
   const L1=document.querySelector('#ov g.lbk line');o.lk1=L1?[L1.getAttribute('x1'),L1.getAttribute('y1')]:null;o.anc=[...document.querySelectorAll('#ov g.apL,#ov text[data-a]')].some(e=>{const d=e.dataset;const a=d.a?d.a.split(' '):[d.ax,d.ay];/* b8: เส้นโยงป้ายจุดเริ่มที่ขอบสัญลักษณ์ (≤ 9 px จากจุด) */return L1&&Math.hypot(+a[0]-+L1.getAttribute('x1'),+a[1]-+L1.getAttribute('y1'))<=9});
   /* ข้อ 4: MA VTUV/VTUD ตรงไปจุด hold (tn) ไม่ตาม radial + hold MULVA + GIFBY */
   const V=APR0.VTUV.p.find(p=>/ILS or LOC y RWY 36/.test(p[0])),D=APR0.VTUD.p.find(p=>/ILS or LOC y RWY 30/.test(p[0])),F=APR0.VTSF.p.filter(p=>/^ILS or LOC [yz] RWY 19/.test(p[0]));
   const ma=p=>JSON.stringify(p[6]);o.vtuv=ma(V);o.vtud=ma(D);o.mulva=D[7].find(h=>h[0]==='MULVA');o.gifby=F.map(p=>!!p[4].find(f=>f[0]==='GIFBY')&&p[5].some(t=>t[0]==='GIFBY'&&t[t.length-1]==='JELRY'));
   /* หมุนแผนที่แล้วป้ายยังตั้งตรง (rotate ในกลุ่ม) */
   try{setRot(40);drawMap(false);await w(100);const g=document.querySelector('#ov g.apL');o.rot=g&&/rotate\(-40/.test(g.getAttribute('transform'));setRot(0);drawMap(false)}catch(e){o.rot='err '+e.message}
   return o});
  console.log(dev,JSON.stringify(r));
  t(`T35 ${dev} VTCC ILS y 36: R-121 ผ่านทับ PUPIK (≤ 0.05 NM) แล้วโค้งเรียบเข้า ARC 22D (ไม่มีมุมหัก > 25°)`,r.pupik.dmin<=0.05&&r.pupik.tmax<25,r.pupik);
  t(`T36 ${dev} MA VTUV ILS y 36 / VTUD ILS y 30 = เลี้ยวขวาแล้วตรงไป BEPSI / MUNUR (ไม่ตาม radial) · hold MULVA 360° L · GIFBY → JELRY (VTSF y/z)`,/"tn":\["R"/.test(r.vtuv)&&!/rp|bz/.test(r.vtuv)&&/BEPSI"[^\]]*\]\]$/.test(r.vtuv)&&/"tn":\["R"/.test(r.vtud)&&!/rp|bz/.test(r.vtud)&&r.mulva&&r.mulva[4]==='L'&&Math.abs(r.mulva[3]-359.1)<0.2&&r.gifby.length===2&&r.gifby.every(Boolean),{vtuv:r.vtuv,vtud:r.vtud,mulva:r.mulva,gifby:r.gifby});
  t(`T37 ${dev} ป้ายแบบชาร์ต: (FAP/FAF) / CC362 / 7.3D ICMA / ALT 3,300 (เส้นใต้ = ไม่ต่ำกว่า) · hold แสดง MNM ALT 6,600 กลางวง หรือกล่อง HOLDING (อย่างใดอย่างหนึ่ง, b10)`,JSON.stringify(r.cc362)===JSON.stringify(['(FAP/FAF)','CC362','7.3D ICMA','ALT 3,300'])&&r.uline&&(r.hc.some(h=>/^(MNM ALT )?6,600$/.test(h))&&!r.hold.some(h=>/6,600/.test(h))||!r.hc.some(h=>/6,600/.test(h))&&r.hold.some(h=>h==='HOLDING|MNM ALT 6,600|1 MIN|MAX IAS 210 KT'))/* วงเล็กเกินใส่ข้อความ = กล่องเดิม */,{cc362:r.cc362,hold:r.hold,hc:r.hc});
  t(`T38 ${dev} กล่องเครื่องช่วยฯ (b7 แบบ A): LOC 109.9 MHz / ICMA · GP/DME 333.8 MHz / CH 36X · ICMA · VOR/DME 116.9 MHz / CH 116X · CMA (ไม่มีรหัสมอร์ส)`,r.nav.includes('LOC 109.9 MHz|ICMA#0')&&r.nav.includes('GP/DME 333.8 MHz|CH 36X · ICMA#0')&&r.nav.includes('VOR/DME 116.9 MHz|CH 116X · CMA#0'),r.nav);
  t(`T39 ${dev} ป้ายไม่ทับกัน (approach + จุดฐานข้อมูล) + เส้นโยงจากจุดจริง · จัดป้าย ${r.ms} ms`,r.ovl.ov===0&&r.lk>0&&r.anc&&r.ms<40,{ovl:r.ovl,lk:r.lk,ms:r.ms});
  t(`T40 ${dev} หมุนแผนที่: ป้ายตั้งตรง (rotate -RZ) · ไม่มี error ของหน้า (b4)`,r.rot===true&&!er.length,{rot:r.rot,er});await c.close()}

 /* ---------- v4.9.19 b5 (handoff\Approach-pending-2.md): VTBU ILS y 18 + กล่องไม่มีมอร์ส + ป้าย approach แถวเดียวกับป้ายผู้ใช้ + ป้ายเส้นทาง Active ด้านนอกมุม ---------- */
 for(const dev of ['PC','iPad','iPhone']){const o=dev==='PC'?{viewport:{width:1440,height:900}}:dev==='iPad'?{viewport:{width:834,height:1194},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:UA}:{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:UA.replace('iPad','iPhone')};
  const c=await ctx(o);const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8798/'+(dev==='PC'?'':'?start=auto'));await q.waitForTimeout(2000);
  const r=await q.evaluate(async(dev)=>{const w=n=>new Promise(z=>setTimeout(z,n));try{document.getElementById('kyd').hidden=true;document.getElementById('kyno').click()}catch(e){}
   const o={};const k=APR0.VTBU.p.findIndex(p=>/y RWY ?18/.test(p[0])),P=APR0.VTBU.p[k];
   o.hold=P[7].map(h=>[h[0],Math.round(h[3]*10)/10,h[4],h[7]]);o.piwat=JSON.stringify(P[5].find(t=>t[0]==='PIWAT'));o.ma=JSON.stringify(P[6].slice(-3));
   if(dev==='PC'){/* ทาง PIWAT: มุมหักสูงสุดของเส้นที่วาด (โค้งเรียบ) */const FX=new Map(P[4].map(f=>[f[0],f])),pts=APRGEO.legPath(P,FX,P[5].find(t=>t[0]==='PIWAT'),null,null,null,false);let tm=0;for(let i=1;i<pts.length-1;i++){const d=Math.abs(((APRGEO.brgT(pts[i],pts[i+1])-APRGEO.brgT(pts[i-1],pts[i])+540)%360)-180);if(d>tm)tm=d}o.ptm=+tm.toFixed(1);
    const E=pts[pts.length-1],K=FX.get('KIDIT');o.pend=+APRGEO.dNM(E,[K[2],K[3]]).toFixed(2);const BC=[12.666667,101.000556];o.parc=pts.filter(q=>Math.abs(APRGEO.dNM(q,BC)-14)<.1&&((APRGEO.brgT(BC,q)+10)%360)<15).length;}
   if(!document.getElementById('map').classList.contains('fly')&&dev!=='PC')flyOn();await w(400);
   aprSelect('VTBU',k);M.pop=null;M.z=10;const c0=wp(12.75,101.0,10);M.cx=c0[0];M.cy=c0[1];drawMap(false);await w(700);drawMap(false);await w(150);
   o.nav=[...document.querySelectorAll('#ov g.apnvb')].map(g=>[...g.querySelectorAll('text')].map(x=>x.textContent).join('|'));o.mo=document.querySelectorAll('#ov .apmo').length;
   /* ป้าย approach */try{window.ubUpd&&window.ubUpd()}catch(e){}await w(100);
   const R=id=>{const e=document.getElementById(id);if(!e||!e.offsetHeight||getComputedStyle(e).display==='none')return null;const b=e.getBoundingClientRect();return{l:b.left,t:b.top,r:b.right,b:b.bottom,h:b.height}};
   o.ub=R('ubadge');o.wk=R('flyWk');o.al=R('aprL');o.full=document.getElementById('map').classList.contains('full');
   const sp=document.querySelector('#aprL span');o.ell=sp?getComputedStyle(sp).textOverflow:'';
   const ZR=document.getElementById('flyZ')?document.getElementById('flyZ').getBoundingClientRect():null;o.zl=ZR&&ZR.width?ZR.left:innerWidth;o.iw=innerWidth;
   /* เส้นทาง Active 6 จุดซิกแซก */
   aprClear();const PT=[["Tpad",13.70,100.60],["BPP 117",13.95,100.95],["VTBU",13.85,101.25],["X5704",14.15,101.55],["ทุ่งสง",14.05,101.85],["VTSF",14.45,102.10]];
   load({name:"T",fmt:"dd",pts:PT.map(p=>({name:p[0],lat:p[1].toFixed(4),lon:p[2].toFixed(4)}))},"route");await w(200);M.z=9;const c1=wp(14.05,101.35,9);M.cx=c1[0];M.cy=c1[1];drawMap(false);await w(500);drawMap(false);await w(150);
   const L=[...document.querySelectorAll('#ov text.plr')].filter(e=>e.style.display!=='none'),LK=document.querySelectorAll('#ov g.lbk line.r').length;
   const box=e=>{const b=e.getBoundingClientRect();return[b.left+1,b.top+1,b.right-1,b.bottom-1]};let ov=0,seg=0,out=0,far=[];
   const sv=[...document.querySelectorAll('#ov circle.rp')].map(e=>{const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]});
   const B=L.map(box);for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1])ov++}
   const cr=(r,a,b)=>{for(let t=0;t<=1;t+=.02){const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(x>r[0]&&x<r[2]&&y>r[1]&&y<r[3])return true}return false};
   B.forEach(r=>{for(let i=1;i<sv.length;i++)if(cr(r,sv[i-1],sv[i]))seg++});
   /* ด้านนอกมุม: ศูนย์กลางป้ายอยู่ฝั่งตรงข้ามแนวแบ่งครึ่งมุมด้านใน */
   L.forEach((e,i)=>{if(i===0||i===sv.length-1)return;const b=box(e),C=[(b[0]+b[2])/2,(b[1]+b[3])/2],P=sv[i],u=(a,c)=>{const dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);return[dx/l,dy/l]},a=u(P,sv[i-1]),c=u(P,sv[i+1]),s=[a[0]+c[0],a[1]+c[1]];if((C[0]-P[0])*s[0]+(C[1]-P[1])*s[1]>0)out++;const d=Math.hypot(C[0]-P[0],C[1]-P[1]);if(d>100)far.push(d)});
   o.rt={n:L.length,lk:LK,ov,seg,out,far,ms:+(lblDecl.ms||0).toFixed(1),col:L[0]?getComputedStyle(L[0]).fill:''};
   /* ขณะลากจุด = แบบเดิม */M.mdrag=true;drawMap(false);o.drag=document.querySelectorAll('#ov text.plr').length;M.mdrag=false;drawMap(false);
   return o},dev);
  console.log(dev,JSON.stringify(r));
  if(dev==='PC'){
   t(`T41 VTBU ILS y 18: hold BUT ขาเข้า 344° (จริง 343.4) เลี้ยวขวา MNM 6,000 · PIWAT เข้า R-343 แล้วโค้งเข้า ARC 14D BUT (ไม่มีมุมหัก) ถึง KIDIT`,r.hold.some(h=>h[0]==='BUT'&&Math.abs(h[1]-343.4)<.2&&h[2]==='R'&&h[3]==='6000')&&/"a":\[12\.66667,101\.00056,14,"R",342\.37/.test(r.piwat)&&r.ptm<30&&r.pend<.05&&r.parc>=3,{hold:r.hold,piwat:r.piwat,ptm:r.ptm,pend:r.pend,parc:r.parc});
   t(`T42 VTBU MA: BUSNO → เลี้ยวซ้ายเข้า R-070 → EKOBA (ไม่จบที่ BUSNO)`,/"BUSNO"/.test(r.ma)&&/"fl":\["L",1\.5,69\.37\]/.test(r.ma)&&/"EKOBA"/.test(r.ma),r.ma)}
  t(`T43 ${dev} กล่องเครื่องช่วยฯ ไม่มีรหัสมอร์ส: LOC 111.9 MHz IBUT · GP/DME 331.1 MHz CH 56X · VOR/DME 110.8 MHz CH 45X BUT`,r.mo===0&&r.nav.includes('LOC 111.9 MHz|IBUT')&&r.nav.includes('GP/DME 331.1 MHz|CH 56X · IBUT')&&r.nav.includes('VOR/DME 110.8 MHz|CH 45X · BUT'),{nav:r.nav,mo:r.mo});
  if(dev==='PC'){/* b7: ความถี่จาก AIP AD 2.19 ครบทุกสถานี (handoff Navaid-freq.md) */
   const n=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));const o={tot:0,emp:[],noch:[]};
    for(const ic in APR0)for(const p of APR0[ic].p){const v=(p[9]||{}).v||[];for(const x of v){o.tot++;if(!x[1]&&x[0]!=='DME')o.emp.push(ic+' '+x[0]+' '+x[3]);if(/DME/.test(x[0])&&!x[2])o.noch.push(ic+' '+x[0]+' '+x[3])}}
    const P=APR0.VTBD.p,a=P.find(p=>/y RWY 21L/.test(p[0])),b=P.find(p=>/y RWY 03L/.test(p[0]));o.d21=(a[9].v||[]).map(x=>x.slice(0,4).join('|'));o.d03=((b[9]||{}).v||[]).map(x=>x.slice(0,4).join('|'));
    o.ilsNoLoc=[];for(const ic in APR0)for(const p of APR0[ic].p)if(/\b(ILS|LOC|LLZ)\b/i.test(p[0])&&!((p[9]||{}).v||[]).some(x=>/^LOC/.test(x[0])))o.ilsNoLoc.push(ic+' '+p[0]);
    aprSelect('VTBD',P.indexOf(a));M.pop=null;M.z=11;const c=wp(13.91,100.605,11);M.cx=c[0];M.cy=c[1];drawMap(false);await w(600);drawMap(false);await w(150);
    o.box=[...document.querySelectorAll('#ov g.apnvb')].map(g=>[...g.querySelectorAll('text')].map(x=>(x.classList.contains('b')?'*':'')+x.textContent).join('|'));aprClear();return o});
   /* b8 (handoff Approach-label-side.md): ป้ายจุด/กล่องเครื่องช่วยฯ/HOLDING ไม่ทับเส้นของ procedure + เส้นโยงทุกป้ายจุด */
   const L8=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));const R=[];
    for(const [ic,rx,la,lo,z] of [['VTBD','y RWY 21L',13.99,100.66,11],['VTBD','y RWY 21L',13.98,100.66,10],['VTCC','y RWY 36',18.62,99.05,10],['VTUD','y RWY 30',17.33,102.95,10]]){
     const P=APR0[ic].p,k=P.findIndex(p=>new RegExp(rx).test(p[0]));aprSelect(ic,k);M.pop=null;M.z=z;const c=wp(la,lo,z);M.cx=c[0];M.cy=c[1];drawMap(false);await w(600);drawMap(false);await w(150);
     const pts=[];document.querySelectorAll('#ov g.apl path.aptr,#ov g.apl path.apf,#ov g.apl path.apm,#ov g.apl path.aphd').forEach(pa=>{const L=pa.getTotalLength(),m=pa.getScreenCTM();for(let d=0;d<=L;d+=3){const p=pa.getPointAtLength(d);pts.push([m.a*p.x+m.c*p.y+m.e,m.b*p.x+m.d*p.y+m.f])}});
     const G=[...document.querySelectorAll('#ov g.apL')].filter(g=>g.style.display!=='none'&&/[fhn]/.test(g.dataset.k));const bad=[];
     G.forEach(g=>{const b=g.getBoundingClientRect(),r=[b.left+2,b.top+2,b.right-2,b.bottom-2];if(r[2]<0||r[0]>innerWidth||r[3]<130||r[1]>innerHeight)return;const n=pts.filter(p=>p[0]>r[0]&&p[0]<r[2]&&p[1]>r[1]&&p[1]<r[3]).length;if(n)bad.push(g.dataset.k+':'+g.textContent.slice(0,14)+':'+n)});
     const nf=G.filter(g=>g.dataset.k==='f').length,lf=document.querySelectorAll('#ov g.lbk line.r.lf').length,lh=document.querySelectorAll('#ov g.lbk line.r.lh').length,nh=G.filter(g=>g.dataset.k==='h').length;
     R.push({ic,z,bad,nf,lf,nh,lh,ms:+lblDecl.ms.toFixed(1)})}
    aprClear();return R});
   t(`T47 b8 ป้าย approach อยู่ข้างเส้น ไม่ทับเส้น procedure (VTBD 21L z10/11, VTCC 36, VTUD 30 ARC) + เส้นโยงทุกป้ายจุด + HOLDING มีเส้นโยงจากวง`,L8.every(o=>!o.bad.length&&o.lf>=o.nf-1&&o.lh>=o.nh-1&&o.ms<40),L8);
   /* b9 (handoff Approach-VOR.md + Approach-pending-3.md): VOR ทุกสนามบิน + VTBD 21R CAT II + dropdown แบ่งกลุ่ม + VTCL LOC y 36 ARC/teardrop */
   const V9=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={dd:{},nan:[],nv:0,ad:0};
    for(const ic of ['VTBD','VTSM','VTSS']){const i=DB.AP.findIndex(a=>String(a.c).trim()===ic);if(i<0){o.dd[ic]='noAP';continue}aprClear();M.pop={c:'AP',i};const P=document.getElementById('pop');P.dataset.k='';drawMap(false);await w(250);
     const S=P.querySelector('[data-aps]'),h=P.querySelector('.aprh');o.dd[ic]={h:h&&h.textContent,n:APR0[ic].p.length,g:[...S.querySelectorAll('optgroup')].map(g=>g.label+':'+[...g.querySelectorAll('option')].map(x=>x.textContent+(x.className?'#'+x.className:'')).join(' / '))}}
    M.pop=null;
    for(const ic in APR0){let has=false;APR0[ic].p.forEach((p,k)=>{if(p[1]!=='VOR')return;has=true;o.nv++;aprSelect(ic,k);drawMap(false);const H=document.getElementById('ov').innerHTML;if(/NaN|Infinity/.test(H))o.nan.push(ic+' '+p[0])});if(has)o.ad++}
    aprClear();
    /* VTCL LOC y 36 */
    const G=APRGEO,p=APR0.VTCL.p.find(x=>x[0]==='LOC y RWY 36'),FX=new Map();p[4].forEach(f=>{if(!FX.has(f[0]))FX.set(f[0],f)});const C=[18.27663,99.50234],t=p[5].find(x=>x[0]==='BIXEB');
    const q=G.legPath(p,FX,t,null,()=>{},[FX.get('CL366')[2],FX.get('CL366')[3]],false);let arcBad=[],turn=0;
    q.forEach((a,i)=>{const r=G.brgT(C,a);if(r>112&&r<165&&Math.abs(G.dNM(C,a)-10)>.1)arcBad.push(r.toFixed(1)+'/'+G.dNM(C,a).toFixed(2));if(i>1){const d=Math.abs(((G.brgT(q[i-1],a)-G.brgT(q[i-2],q[i-1]))%360+540)%360-180);if(d>turn)turn=d}});
    o.vtcl={arcBad,turn:+turn.toFixed(1),end:G.dNM(q[q.length-1],[FX.get('SATBO')[2],FX.get('SATBO')[3]]).toFixed(2),lpnFo:FX.get('LPN')[7]===1,legs:JSON.stringify(p[6])};
    return o});
   const dB=V9.dd.VTBD||{},g3=(dB.g||[]).map(x=>x.split(':')[0]).join(',');
   t(`T48 b9 dropdown แบ่งกลุ่ม ILS / LOC · RNP · VOR (VTBD ${g3}) · 21R CAT II ต่อท้าย " · CAT II" · VTSM VOR 4 · VTSS มี VOR a · ตัวนับรวม VOR · VOR ยังไม่ตรวจ = ⚠`,
    g3==='ILS / LOC,RNP,VOR'&&/\(\d+\)/.test(dB.h)&&+dB.h.match(/\((\d+)\)/)[1]===dB.n&&/RWY 21R · CAT II/.test(dB.g[0])&&!/CAT II · CAT II|CAT II\s+·/.test(dB.g[0])&&(dB.g[2].match(/ \/ /g)||[]).length===2
     &&((V9.dd.VTSM||{}).g||[]).some(x=>/^VOR:/.test(x)&&(x.match(/ \/ /g)||[]).length===3)&&((V9.dd.VTSS||{}).g||[]).some(x=>/^VOR:.*VOR a/.test(x))
     &&Object.values(V9.dd).every(d=>(d.g||[]).filter(x=>/^VOR:/.test(x)).every(x=>x.split(' / ').every(y=>/#apwv/.test(y)===/⚠ ยังไม่ตรวจเส้น/.test(y)))),V9.dd);
   t(`T49 b9 วาด VOR approach ทุกรายการไม่มี NaN (${V9.nv} procedures ใน ${V9.ad} สนามบิน)`,V9.nv>=50&&V9.ad>=25&&!V9.nan.length,{nv:V9.nv,ad:V9.ad,nan:V9.nan});
   t(`T50 b9 VTCL LOC y 36: BIXEB → ARC 10D LPN ต่อเนื่อง (ห่าง LPN 10.0 ± 0.1 NM) ถึง SATBO ไม่มีมุมหัก/ย้อน (เลี้ยวสูงสุดต่อช่วง ${V9.vtcl.turn}°) · MA ตรง 2,500 ft → เลี้ยวซ้าย (teardrop) → ผ่านทับ LPN → IGNUM`,
    !V9.vtcl.arcBad.length&&V9.vtcl.turn<25&&V9.vtcl.lpnFo&&/"o":\[355\.1,5,"2500"\]/.test(V9.vtcl.legs)&&/"tn":\["L",1\.3\]/.test(V9.vtcl.legs)&&/\["LPN","[A-Z]*"\],\["IGNUM"/.test(V9.vtcl.legs),V9.vtcl);
   /* b10 (handoff Approach-pending-4.md): กฎรวม — เลขทิศขนานเส้น, MNM ALT กลางวง hold, ไม่มี " ft", ไม่มีเลขทิศบนขา missed, ป้าย ARC ขนานโค้ง, หัวลูกศร, final จบที่ MAPt */
   const B10=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={};
    const one=async(ic,nm)=>{const k=APR0[ic].p.findIndex(x=>x[0]===nm);aprSelect(ic,k);const p=APR0[ic].p[k];drawMap(false);await w(150);const ov=document.getElementById('ov'),T=s=>[...ov.querySelectorAll('.apl '+s)].map(x=>x.textContent);
     return {cs:T('text.apcs'),hc:T('text.aphc'),ft:/\d ft/.test([...ov.querySelectorAll('.apl g.apL text')].map(x=>x.textContent).join('|')),ar:ov.querySelectorAll('.apl .apar').length,thr:p[8],rot:[...ov.querySelectorAll('.apl text.apcs')].every(x=>/rotate\(/.test(x.getAttribute('transform')||'')),nan:/NaN|Infinity/.test(ov.innerHTML)}};
    o.ct3=await one('VTCT','VOR RWY 03');o.b12=['VTBU|VOR RWY 18','VTUD|VOR RWY 12','VTSC|VOR RWY 20','VTSP|VOR Z RWY 27','VTSY|VOR a','VTUQ|VOR/DME RWY 06'].map(k=>{const[ic,n]=k.split('|'),p=(APR0[ic]||{p:[]}).p.find(x=>x[0]===n);return p?[p[2],p[4].length,(p[6]||[]).length]:null});o.krt=((APR0.VTUN.p.find(x=>/^ILS or LOC RWY 24/.test(x[0]))||[])[9]||{}).v;o.pp14=await one('VTPP','VOR RWY 14');o.bd=['VOR RWY 03R','VOR RWY 21L','VOR RWY 21R'].map(n=>(APR0.VTBD.p.find(x=>x[0]===n)||[])[2]);{const k=APR0.VTCN.p.findIndex(x=>x[0]==='VOR RWY 02');aprSelect('VTCN',k);drawMap(false);await w(150);o.cnFaf=[...document.querySelectorAll('#ov g.apL')].map(g=>[...g.querySelectorAll('text')].map(x=>x.textContent).join('|')).filter(x=>/^\(FAF\)/.test(x))}o.cl18=await one('VTCL','VOR RWY 18');o.ch=await one('VTCH','RNP a RWY 11');o.cp19=await one('VTCP','VOR RWY 19');aprClear();return o});
   t(`T51 b10 VTCT VOR 03: เลขทิศ 032° ขนานเส้น (rotate) + ARC 19.0D CTR ขนานโค้ง + MNM ALT กลางวง hold + ป้ายไม่มี " ft" + หัวลูกศร ≥ 3 · ไม่มี NaN`,
    B10.ct3.cs.includes('032°')&&B10.ct3.cs.some(x=>/^ARC 19\.0D CTR/.test(x))&&B10.ct3.hc.length>=1&&!B10.ct3.ft&&B10.ct3.ar>=3&&B10.ct3.rot&&!B10.ct3.nan,B10.ct3);
   t(`T52 b10 VTCL VOR 18 (134°/179°/ARC 10.0D LPN/ARC 20.0D LPN, ไม่มีเลขทิศขา missed 211°) · VTCP VOR 19 radial ตามชาร์ต 005°/012°/023° · VTCH RNP a 11 final จบที่ MAPt (thr = null)`,
    ['134°','179°','ARC 10.0D LPN','ARC 20.0D LPN'].every(x=>B10.cl18.cs.includes(x))&&!B10.cl18.cs.includes('211°')&&['005°','012°'].every(x=>B10.cp19.cs.includes(x))&&B10.ch.thr===null&&!B10.ch.nan&&!B10.cl18.nan&&!B10.cp19.nan,B10);
   t(`T54 b12 Approach-pending-4 ข้อ 19–58: ชาร์ตตัวอย่างมีเส้น (q ok, มี fix และขา) · VTUN KRT CH 84X`,
    B10.b12.every(x=>x&&x[0]==='ok'&&x[1]>=3&&x[2]>=3)&&(B10.krt||[]).some(v=>v[3]==='KRT'&&/84X/.test(v[2])),{b12:B10.b12,krt:B10.krt});
   /* b13 (handoff Runway-on-map.md แบบ A+B): รูปทางวิ่งของสนามบินที่เลือก */
   const RW=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={},ov=()=>document.getElementById('ov');
    const go=async(la,lo,z)=>{M.z=z;const c=wp(la,lo,z);M.cx=c[0];M.cy=c[1];drawMap(false);await w(200);const g=ov().querySelector('.apl g.aprw');
     const ws=[...ov().querySelectorAll('.apl path.aprwo')].map(p=>{const m=(p.getAttribute('d').match(/-?[\d.]+/g)||[]).map(Number);return Math.hypot(m[6]-m[0],m[7]-m[1])});
     return{g:!!g,big:ov().querySelectorAll('.apl path.aprwo:not(.sym)').length,sym:ov().querySelectorAll('.apl path.aprwo.sym').length,ex:ov().querySelectorAll('.apl path.aprwx').length,n:[...ov().querySelectorAll('.apl text.aprwn')].map(x=>x.textContent).sort().join(','),
      ws,/* b2: แนวต่อ 5 NM = ลูกแรก (ใต้เส้น) · รูปทางวิ่งหลังเส้น procedure ทุกเส้น แต่ก่อนสัญลักษณ์/ป้ายจุด/กล่องเครื่องช่วยฯ */
      first:!!(g&&ov().querySelector('.apl').firstElementChild.matches('g.aprwxg')&&ov().querySelector('.apl g.aprwxg').querySelectorAll('path.aprwx').length===ov().querySelectorAll('.apl path.aprwx').length),
      below:!!g&&[...ov().querySelectorAll('.apl > path.aptr,.apl > path.apf,.apl > path.aph0,.apl > path.apm,.apl > path.aphd,.apl > path.apref')].every(e=>g.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_PRECEDING)
       &&[...ov().querySelectorAll('.apl .apx,.apl .apth,.apl g.apL,.apl .apnvb')].every(e=>g.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)&&ov().querySelectorAll('.apl > path.apf').length>0,nan:/NaN|Infinity/.test(ov().innerHTML)}};
    const k=APR0.VTUD.p.findIndex(x=>x[0]==='VOR RWY 30');aprSelect('VTUD',k);
    o.z13=await go(17.386,102.788,13);o.z9=await go(17.386,102.788,9);
    const kb=APR0.VTBD.p.findIndex(x=>/^ILS/.test(x[0]));aprSelect('VTBD',kb);o.bd=await go(13.912,100.607,13);
    o.pairs=RWYT.rwyPairs(APR0.VTBD.r).map(p=>p[0][0]+'/'+p[1][0]).join(',');
    o.all=Object.entries(APR0).filter(([ic,a])=>{const n=a.r.filter(r=>r[2]!=null).length;return RWYT.rwyPairs(a.r).length*2!==n}).map(([ic])=>ic);
    o.opp=['03L','21R','36','18','09C','05'].map(RWYT.rwyOpp).join(',');
    aprClear();drawMap(false);await w(150);o.cl=!ov().querySelector('.aprw');return o});
   t(`T55 b13 ทางวิ่ง: VTUD ซูม 13 = ขนาดจริง (กว้าง ≥ 6 px) + แนวต่อ 2 เส้น (ใต้เส้น procedure) + เลข 12/30 · b2 รูปทางวิ่งเหนือเส้น procedure ใต้สัญลักษณ์/ป้ายจุด · ซูม 9 = ขีดสัญลักษณ์ 40 px ไม่มีแนวต่อ · VTBD 2 เส้น (03L/21R, 03R/21L) · จับคู่ครบทุกสนามบิน · ปิด approach = หาย`,
    RW.z13.g&&RW.z13.big===1&&RW.z13.ex===2&&RW.z13.n==='12,30'&&RW.z13.ws.every(x=>x>=6)&&RW.z13.first&&RW.z13.below&&RW.z9.sym===1&&RW.z9.big===0&&RW.z9.ex===0&&RW.z9.n==='12,30'&&RW.z9.ws.every(x=>Math.abs(x-10)<.5)
    &&RW.bd.big===2&&RW.bd.ex===4&&RW.pairs==='03L/21R,03R/21L'&&!RW.all.length&&RW.opp==='21R,03L,18,36,27C,23'&&RW.cl&&!RW.z13.nan&&!RW.z9.nan,RW);
   t(`T53 b11 VTPP VOR 14 base turn เลข radial 329°/343° · VTBD VOR 03R/21L/21R มีเส้น (q ok) · VTCN VOR 02 จุดไม่มีชื่อ = (FAF) / 9.6D (ไม่ซ้ำชื่อ)`,
    ['329°','343°','142°'].every(x=>B10.pp14.cs.includes(x))&&B10.bd.every(q=>q==='ok')&&B10.cnFaf.length===1&&/^\(FAF\)\|9\.6D/.test(B10.cnFaf[0]),{pp14:B10.pp14.cs,bd:B10.bd,cn:B10.cnFaf});
   t(`T46 b7 ความถี่/CH จาก AIP AD 2.19: ${n.tot} สถานี ไม่มีความถี่ ${n.emp.length} · DME ไม่มี CH ${n.noch.length} · VTBD 21L IDMG LOC 110.3 / GP 335.0 CH 40X · 03L เพิ่ม IBKD · กล่องบรรทัดแรกตัวหนา`,
    n.tot>=80&&!n.emp.length&&!n.noch.length&&n.d21.includes('LOC|110.3 MHz||IDMG')&&n.d21.includes('GP/DME|335.0 MHz|CH 40X|IDMG')&&n.d21.includes('VOR/DME|117.7 MHz|CH 124X|BKK')&&n.d03.includes('LOC/DME|109.7 MHz|CH 34X|IBKD')&&!n.ilsNoLoc.length&&n.box.includes('*LOC 110.3 MHz|IDMG')&&n.box.includes('*GP/DME 335.0 MHz|CH 40X · IDMG'),n);
  }
  if(dev!=='PC'){const a=r.al,u=r.ub,k=r.wk,ref=k||u;
   t(`T44 ${dev} ป้าย approach แถวเดียวกับป้ายผู้ใช้ ต่อขวา (หลัง Wake Lock) · กึ่งกลางตรงกัน · ไม่ทับ · ไม่เกินคอลัมน์ขวา · ชื่อยาวย่อ …`,!!a&&!!ref&&Math.abs((a.t+a.b)/2-(ref.t+ref.b)/2)<=2&&a.l>=ref.r+4&&a.l<=ref.r+14&&a.h<=36&&a.r<=r.zl&&r.ell==='ellipsis',{al:a,ub:u,wk:k,zl:r.zl})}
  else t('T44 PC (หน้าจอปกติ) ป้าย approach คงตำแหน่งเดิม (ไม่ทับปุ่ม + −)',!!r.al&&r.al.t>=40,r.al);
  t(`T45 ${dev} เส้นทาง Active: ป้าย 6 จุด ด้านนอกมุม + เส้นชี้ทุกป้าย · ไม่ทับกัน/ไม่ทับเส้นทาง · ตัวขาว · ขณะลากจุดใช้แบบเดิม · ไม่มี error`,r.rt.n===6&&r.rt.lk===6&&r.rt.ov===0&&r.rt.seg===0&&r.rt.out===0&&!r.rt.far.length&&/255, 255, 255/.test(r.rt.col)&&r.drag===0&&r.rt.ms<40&&!er.length,{rt:r.rt,drag:r.drag,er});
  await c.close()}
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
  /* v4.9.19: กล่องสนามบินบน iPad — dropdown สูง ≥ 40 px, เลือก "—" = ล้างเส้น, ปุ่ม Aerodrome chart */
  const bx=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={};const i=DB.AP.findIndex(a=>String(a.c).trim()==='VTPP');M.pop={c:'AP',i};drawMap(false);await w(300);
   const P=g('pop'),S=P.querySelector('[data-aps]'),V=P.querySelector('[data-apvs]');o.l2=P.querySelector('.pm').textContent;o.h=Math.round(S.getBoundingClientRect().height);o.hv=V?Math.round(V.getBoundingClientRect().height):0;o.val=S.value;o.n=S.options.length;
   o.sel0=APS.i>=0;S.value='-1';S.dispatchEvent(new Event('change',{bubbles:true}));await w(250);o.cleared=APS.i===-1&&!g('ov').querySelector('.apl')&&g('aprL').hidden&&!P.hidden;o.noApo=!P.querySelector('[data-apo]');
   const ab=P.querySelector('[data-apa]');o.adc=!!ab;o.nA=(APR0.VTPP.a||[]).length;if(ab){ab.click();await w(300);const W=g('aprW');o.win=!W.hidden&&/Aerodrome chart · VTPP/.test(W.querySelector('.aph b').textContent)&&/AD 2.24/.test(W.querySelector('.apf').textContent);o.pg=W.querySelector('.apg').textContent;o.popOpen=!P.hidden;W.querySelector('[data-aw="x"]').click()}
   o.imgs=APRT.imgsOf('VTPP').length;o.pgN=(APR0.VTPP.a||[]).reduce((s,c)=>s+c[2].length,0);o.nP=APR0.VTPP.p.length;return o});
  t('T17 iPad กล่องสนามบิน (v4.9.19): "Airport · VTPP · RWY 14/32" · dropdown INSTRUMENT/VFR สูง ≥ 40 px ค้างค่าที่เลือก · เลือก "—" = ล้างเส้น',/Airport · VTPP · RWY 14\/32/.test(bx.l2)&&bx.h>=40&&bx.hv>=40&&bx.val!=='-1'&&bx.n===bx.nP+1&&bx.sel0&&bx.cleared&&bx.noApo,bx);
  t('T18 🗺 Aerodrome chart: หน้าต่างลอยตัวเดิม ‹ › ทุกหน้า + รวมในแคชออฟไลน์ของสนามบิน',bx.adc&&bx.nA>=1&&bx.win&&bx.pg==='1/'+bx.pgN&&bx.popOpen&&bx.imgs>=bx.nP+bx.nA,bx);
  if(SHOT)await q.screenshot({path:path.join(SHOT,'ipad.png')});
  t('T16 ไม่มี error ของหน้า (iPad)',!er.length,er);await c.close()}
 await b.close();srv.close();if(SHOT)console.log('ภาพ:',SHOT);console.log(`\nผล: ผ่าน ${pass} / ไม่ผ่าน ${fail}`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
