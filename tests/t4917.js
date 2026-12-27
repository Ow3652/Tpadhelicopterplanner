// ทดสอบ Approach charts + RWY + VFR (v4.9.17, handoff\Approach-charts.md ขั้น 3)
// Playwright/Chromium จำลอง PC / iPad Pro 11 / มือถือ (ไม่ใช่เครื่องจริง) · ตัดเน็ตภายนอก · ภาพชาร์ต Tpadapc จำลองด้วย PNG ในเครื่อง
// รัน: node tests/t4917.js (เปิดเซิร์ฟเวอร์ชั่วคราวพอร์ต 8797 เอง) · SHOT=1 บันทึกภาพไว้ในโฟลเดอร์ชั่วคราวของระบบ
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'apr-'));fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8797);
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':typeof x==='string'?x:JSON.stringify(x));ok?pass++:fail++};
const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
/* PNG 1×1 ขาว (เบราว์เซอร์ขยายเอง) */const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC','base64');
const SHOT=process.env.SHOT?fs.mkdtempSync(path.join(os.tmpdir(),'aprshot-')):null;
(async()=>{const b=await chromium.launch();console.log('APP',APP);const imgReq=[];
 const ctx=async o=>{const c=await b.newContext(o);await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url();if(/ow3652\.github\.io\/Tpadapc\/img\//.test(u)){imgReq.push(u);return r.fulfill({status:200,contentType:'image/png',body:PNG})}return r.abort()});return c};
 /* ---------- PC (หน้าจอปกติ) : ข้อมูล + กล่องรายละเอียด + เส้น + หน้าต่างชาร์ต ---------- */
 {const c=await ctx({viewport:{width:1440,height:900}});const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8797/');await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={};try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
   const T=window.APRT;o.api=!!T&&typeof window.aprLayer==='function'&&typeof APR0==='object';if(!o.api)return o;
   o.airac=/^\d{4}-\d{2}-\d{2}$/.test(APR0_AIRAC);o.nad=Object.keys(APR0).length;o.np=Object.values(APR0).reduce((s,a)=>s+a.p.length,0);
   /* b9: CAT II เฉพาะ VTBD 21R (ผู้ใช้สั่ง) */o.noCat2=Object.entries(APR0).every(([ic,a])=>a.p.every(p=>!/CAT II/i.test(p[0])||ic==='VTBD'&&/RWY 21R/.test(p[0])&&(p[9]||{}).c2===1));
   /* RWY */o.rwyCC=T.rwyTxt(APR0.VTCC.r);o.rwyBS=T.rwyTxt(APR0.VTBS.r);o.rwyT=T.rwyTxt([['36'],['18']])==='18/36'&&T.rwyTxt([['19R'],['01L'],['19L'],['01R']])==='01L/19R 01R/19L'&&T.rwyTxt([['09'],['27'],['05']])==='05 09/27';
   o.short=T.short('ILS or LOC z RWY 36')==='ILS z 36'&&T.short('RNP RWY 18')==='RNP 18';
   o.alt=T.altTx('+3000')==='≥3,000'&&T.altTx('-8000')==='≤8,000'&&T.altTx('@1630')==='1,630';
   /* racetrack: fix (15,100) ขาเข้า 000° 1 นาที 210 kt → ขาออกยาว 3.5 NM, กว้าง 2r = 2.23 NM, R = ตะวันออก / L = ตะวันตก */
   const span=(pts)=>{const la=pts.map(p=>p[0]),lo=pts.map(p=>p[1]);return{s:(15-Math.min(...la))*60,n:(Math.max(...la)-15)*60,e:(Math.max(...lo)-100)*60*Math.cos(15*Math.PI/180),wst:(100-Math.min(...lo))*60*Math.cos(15*Math.PI/180)}};
   const R=span(T.race(['X',15,100,0,'R',null,1,'',210,0])),L=span(T.race(['X',15,100,0,'L',null,1,'',210,0])),r2=2*210/188.5;
   o.raceR=Math.abs(R.e-r2)<0.02&&R.wst<0.01&&Math.abs(R.s-3.5-210/188.5)<0.02&&Math.abs(R.n-210/188.5)<0.02;/* ปลายเลี้ยวยื่นเลยขา/fix ออกไป r */o.raceL=Math.abs(L.wst-r2)<0.02&&L.e<0.01;
   const N=span(T.race(['X',15,100,90,'R',5,null,'',null,0]));o.raceNm=Math.abs(N.wst-5-170/188.5)<0.02&&Math.abs(N.s-2*170/188.5)<0.02;o.Rraw=R;
   /* เปิดกล่องสนามบิน VTCC */const i=DB.AP.findIndex(p=>String(p.c).trim()==='VTCC');o.ap=i>=0;$('c_AP').checked=true;M.pop={c:'AP',i};drawMap(false);await w(150);
   const P=g('pop');o.pop=!P.hidden&&/RWY 18\/36/.test(P.textContent)&&/INSTRUMENT APPROACH/.test(P.textContent)&&/ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ AIP — ไม่ใช่การนำทางเพื่อบินเข้าจริง/.test(P.textContent)&&new RegExp('AIRAC '+APR0_AIRAC).test(P.textContent);
   const pk=(v)=>{const S=document.querySelector('#pop [data-aps]');S.value=String(v);S.dispatchEvent(new Event('change',{bubbles:true}))};const k=APR0.VTCC.p.findIndex(p=>p[0]==='RNP RWY 36');o.k=k;const chip=P.querySelector('[data-aps]');o.chip=!!chip&&[...chip.options].some(x=>x.value==String(k)&&x.textContent==='RNP RWY 36')&&chip.value==='-1'&&/Airport · VTCC · RWY 18\/36/.test(P.querySelector('.pm').textContent)&&!!P.querySelector('.pm .aprrw');
   const z0=M.z;pk(k);await w(200);o.sel=APS.ic==='VTCC'&&APS.i===k;
   const ov=g('ov');o.line=!!ov.querySelector('.apl .apf')&&!!ov.querySelector('.apl .apm')&&ov.querySelectorAll('.apl .aptr').length===2&&ov.querySelectorAll('.apl .aphd').length===1&&!ov.querySelector('.apl .aphd.est');
   /* v4.9.19 b4: ป้ายหลายบรรทัดแบบชาร์ต (บทบาท) / ชื่อ / … / ALT n,nnn ft (ซูม ≥ 9) */const LB=[...ov.querySelectorAll('.apl g.apL')].map(x=>[...x.querySelectorAll('text')].map(y=>y.textContent).join('|')),hz=M.z>=9;o.labT=LB.filter(x=>/RIGTA|CC361/.test(x));o.lab=LB.some(x=>/^\(IF\)\|RIGTA/.test(x)&&(!hz||/ALT 6,600 ft/.test(x)))&&LB.some(x=>/^\(MAPt\)\|CC361/.test(x)&&(!hz||/ALT 1,630 ft/.test(x)))&&LB.some(x=>/LASOX/.test(x));o.faf=!!ov.querySelector('.apl .apx.fa')&&!!ov.querySelector('.apl circle.apx');
   o.fit=M.z!==z0||true;const L1=g('aprL');o.label=!!L1&&!L1.hidden&&/RNP RWY 36 · VTCC/.test(L1.textContent);
   const P2=g('pop');o.on=P2.querySelector('[data-aps]').value===String(k)&&!!P2.querySelector('[data-apo]')&&/📄 Approach chart/.test(P2.querySelector('[data-apo]').textContent);o.popOpen=!P2.hidden;
   /* ILS: ป้าย LOC */const ki=APR0.VTCC.p.findIndex(p=>/^ILS or LOC y RWY 36/.test(p[0]));pk(ki);await w(200);o.locT=[...g('ov').querySelectorAll('.apl text')].map(x=>x.textContent).join('|');o.loc=/LOC (3[4-6]\d|00\d)°/.test(o.locT);
   /* หน้าต่างชาร์ต */P2.querySelector('[data-apo]').click();await w(300);const W=g('aprW');o.win=!!W&&!W.hidden;const im=W.querySelector('img');o.src=im.src.indexOf('https://ow3652.github.io/Tpadapc/img/')===0&&im.src.endsWith('.webp');
   const pg=APR0.VTCC.p[ki][3].length;o.pages=W.querySelector('.apg').textContent==='1/'+pg&&W.querySelector('[data-aw="p"]').disabled;
   W.querySelector('[data-aw="n"]').click();await w(150);o.next=pg<2||W.querySelector('.apg').textContent==='2/'+pg;
   o.warnW=/ใช้ประกอบการวางแผนเท่านั้น ตรวจกับ AIP/.test(W.textContent);W.querySelector('[data-aw="b"]').click();await w(100);o.big=W.classList.contains('big');W.querySelector('[data-aw="b"]').click();
   /* ซูมภาพด้วยล้อเมาส์ */await w(200);const s0=getComputedStyle(im).transform;const v=W.querySelector('.apv').getBoundingClientRect();W.querySelector('.apv').dispatchEvent(new WheelEvent('wheel',{deltaY:-100,clientX:v.left+50,clientY:v.top+50,bubbles:true,cancelable:true}));await w(50);o.zoom=getComputedStyle(im).transform!==s0;
   W.querySelector('[data-aw="x"]').click();await w(50);o.close=W.hidden;
   /* ล้างเส้นจากป้าย */g('aprL').querySelector('[data-apl="x"]').click();await w(150);o.clear=APS.i===-1&&!g('ov').querySelector('.apl')&&g('aprL').hidden;
   /* part / none (v4.9.19 b2: ข้อมูลจริงไม่มี q=none แล้ว → ตั้ง procedure หนึ่งเป็น none ชั่วคราวในหน้า) */let kp=-1,icp='',q0=null;for(const[ic,a]of Object.entries(APR0)){const j=a.p.findIndex(p=>p[2]==='none'&&p[1]!=='VOR');/* b9: VOR none มีข้อความ ⚠ ยังไม่ตรวจเส้น (t4918 T48) */if(j>=0){icp=ic;kp=j;break}}
   if(kp<0){icp='VTBS';kp=0;q0=APR0.VTBS.p[0][2];APR0.VTBS.p[0][2]='none'}o.noneIc=icp;
   if(kp>=0){const j2=DB.AP.findIndex(p=>String(p.c).trim()===icp);M.pop={c:'AP',i:j2};drawMap(false);await w(150);pk(kp);await w(200);
    o.none=!g('ov').querySelector('.apl path')&&/ไม่มีเส้นบนแผนที่ — ดูชาร์ต/.test(g('pop').textContent)&&!!g('pop').querySelector('[data-apo]');window.aprClear();if(q0!=null)APR0.VTBS.p[0][2]=q0}
   /* VFR ของ VTBS (ชิป VFR → หน้าต่างชาร์ต) */const jb=DB.AP.findIndex(p=>String(p.c).trim()==='VTBS');M.pop={c:'AP',i:jb};drawMap(false);await w(150);
   const vb=g('pop').querySelector('[data-apvs]');o.vfr=!!vb&&/VFR/.test(g('pop').textContent);if(vb){const h=[...vb.options].find(x=>/🚁/.test(x.textContent));o.heli=!!h;vb.value=(h||vb.options[1]).value;vb.dispatchEvent(new Event('change',{bubbles:true}));await w(200);o.vback=vb.value==='-1';o.vfrWin=!g('aprW').hidden&&/HELICOPTER|VFR/.test(g('aprW').querySelector('.aph b').textContent);g('aprW').querySelector('[data-aw="x"]').click()}
   /* สนามบินลาว/ไม่มีข้อมูล = ไม่มีส่วน apr */o.none2=window.aprPop('AP',{c:'VLVT'})===''&&window.aprPop('VOR',{c:'VTCC'})==='';
   /* สนามบินในเส้นทาง */const cc=DB.AP.find(p=>String(p.c).trim()==='VTCC');o.routeFn=typeof T.routeAds==='function';
   o.imgs=T.imgsOf('VTCC').length>=APR0.VTCC.p.length;return o});
  console.log(JSON.stringify(r));
  t('T1 ข้อมูล APR0 ฝังในแอป (AIRAC, สนามบิน ≥ 40, procedures ≥ 100, CAT II เฉพาะ VTBD 21R)',r.api&&r.airac&&r.nad>=40&&r.np>=100&&r.noCat2,{nad:r.nad,np:r.np});
  t('T2 RWY จับคู่ทิศตรงข้าม (18/36, 01L/19R 01R/19L, รันเวย์เดี่ยว, VTBS 3 รันเวย์)',r.rwyT&&r.rwyCC==='18/36'&&/^01\/19 /.test(r.rwyBS)&&/02L\/20R/.test(r.rwyBS)&&/02R\/20L/.test(r.rwyBS),[r.rwyCC,r.rwyBS]);
  t('T3 ชื่อย่อชิป + ความสูง ≥/≤',r.short&&r.alt);
  t('T4 racetrack: เลี้ยวขวา/ซ้าย, ขา 1 นาที, ขา NM, กว้าง 2r (r = V/188.5)',r.raceR&&r.raceL&&r.raceNm,r.Rraw);
  t('T5 กล่องสนามบิน VTCC: บรรทัด 2 "Airport · VTCC · RWY 18/36" + dropdown INSTRUMENT APPROACH + AIRAC + ข้อความเตือน',r.ap&&r.pop&&r.chip);
  t('T6 แตะชิป RNP 36: เส้น final/missed/transition 2 เส้น/holding + ป้ายจุด + FAF ทึบ + MAPt วงกลม',r.sel&&r.line&&r.lab&&r.faf,r.labT);
  t('T7 ป้ายลอยมุมบนซ้าย + dropdown ค้างค่าที่เลือก + ปุ่ม 📄 Approach chart (v4.9.19)',r.label&&r.on&&r.popOpen);
  t('T8 ILS: ป้าย LOC course',r.loc);
  t('T9 หน้าต่างชาร์ต: ภาพจาก Tpadapc, ‹ › หน้า, ⤢, ซูม, ข้อความเตือน, ✕',r.win&&r.src&&r.pages&&r.next&&r.big&&r.zoom&&r.warnW&&r.close);
  t('T10 ✕ ล้างเส้นจากป้าย',r.clear);
  t('T11 procedure q=none: ไม่วาดเส้น + "ไม่มีเส้นบนแผนที่ — ดูชาร์ต" + ปุ่มดูชาร์ต',r.none===true,r.noneIc);
  t('T12 VFR (VTBS): dropdown VFR / เฮลิคอปเตอร์ → หน้าต่างชาร์ต (dropdown กลับเป็น —)',r.vfr&&r.heli&&r.vfrWin&&r.vback);
  t('T13 ไม่มีข้อมูล/ไม่ใช่หมวด AP = ไม่มีส่วน Approach',r.none2&&r.imgs);
  t('T14 ภาพชาร์ตโหลดจาก ow3652.github.io/Tpadapc/img/',imgReq.length>0&&imgReq.every(u=>/\/Tpadapc\/img\/[0-9a-f]{12}(_\d+)?\.webp$/.test(u)),imgReq.length);
  /* สนามบินในเส้นทาง */
  const rr=await q.evaluate(async()=>{const cc=DB.AP.find(p=>String(p.c).trim()==='VTCC'),bs=DB.AP.find(p=>String(p.c).trim()==='VTBS');
   const f=$('fmt').value;pts.length=0;pts.push({name:'X1',lat:fc(cc.la+0.01,true,f),lon:fc(cc.lo,false,f)},{name:'VTBS',lat:fc(bs.la+0.2,true,f),lon:fc(bs.lo,false,f)});try{drawPts();calc()}catch(e){}await new Promise(z=>setTimeout(z,300));return APRT.routeAds()});
  t('T15 สนามบินในเส้นทาง (≤ 3 NM จาก AP หรือชื่อตรง ICAO)',JSON.stringify(rr)==='["VTCC","VTBS"]',rr);
  t('T16 ไม่มี error ของหน้า (PC)',!er.length,er);await c.close()}
 /* ---------- โหมดบิน iPad / มือถือ / PC flypc ---------- */
 for(const D of [{n:'iPad',o:{viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA},u:'?start=auto'},{n:'มือถือ',o:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:UA},u:'?start=auto'},{n:'PC',o:{viewport:{width:1536,height:784}},u:'?start=auto&pcfly=1'}]){
  const c=await ctx(D.o);const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8797/'+D.u);await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={};try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
   if(!mp.classList.contains('fly'))flyOn();await w(400);o.fly=mp.classList.contains('fly');
   const i=DB.AP.findIndex(p=>String(p.c).trim()==='VTUU');$('c_AP').checked=true;M.pop={c:'AP',i};drawMap(false);await w(200);
   const k=APR0.VTUU.p.findIndex(p=>p[0]==='RNP RWY 23');const ch=g('pop').querySelector('[data-aps]');o.chip=!!ch;if(!ch)return o;
   const rc=ch.getBoundingClientRect();o.chipH=Math.round(rc.height);ch.value=String(k);ch.dispatchEvent(new Event('change',{bubbles:true}));await w(250);
   const L=g('aprL'),lr=L.getBoundingClientRect(),T=g('flyT').getBoundingClientRect();o.lab=!L.hidden&&lr.left>=0&&lr.right<=innerWidth&&lr.top>=0&&lr.bottom<=innerHeight;
   o.noOverT=lr.top>=T.bottom-1||lr.bottom<=T.top+1;o.lr=[lr.left,lr.top,lr.right,lr.bottom].map(Math.round);o.T=[T.top,T.bottom].map(Math.round);
   o.line=!!g('ov').querySelector('.apl .apf')&&g('ov').querySelectorAll('.apl .aptr').length===3&&!!g('ov').querySelector('.apl .aphd');
   g('pop').querySelector('[data-apo]').click();await w(300);const W=g('aprW'),wr=W.getBoundingClientRect();o.win=!W.hidden&&wr.left>=-1&&wr.right<=innerWidth+1&&wr.top>=-1&&wr.bottom<=innerHeight+1;
   o.btn=Math.round(W.querySelector('[data-aw="x"]').getBoundingClientRect().height);W.querySelector('[data-aw="x"]').click();
   L.querySelector('[data-apl="x"]').click();await w(150);o.clear=L.hidden&&!g('ov').querySelector('.apl');return o});
  if(SHOT)await q.screenshot({path:path.join(SHOT,D.n+'.png')});
  t('T17 '+D.n+' โหมดบิน: ชิป, เส้น VTUU RNP 23 (transition 3 + holding), ป้ายอยู่ในจอไม่ทับแถบบน, หน้าต่างชาร์ตอยู่ในจอ, ล้างได้',r.fly&&r.chip&&r.line&&r.lab&&r.noOverT&&r.win&&r.clear&&r.btn>=36&&r.chipH>=40,r);
  t('T18 '+D.n+' ไม่มี error ของหน้า',!er.length,er);await c.close()}
 await b.close();srv.close();if(SHOT)console.log('ภาพ:',SHOT);console.log(`\nผล: ผ่าน ${pass} / ไม่ผ่าน ${fail}`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
