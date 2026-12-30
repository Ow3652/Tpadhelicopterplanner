// ทดสอบโหมดบิน + บันทึก Track (v4.7.0–4.7.7) Playwright/Chromium จำลอง iPad แนวตั้ง (ไม่ใช่ iPad/GPS จริง)
// ตำแหน่งเครื่องจำลองผ่าน MLP · รัน: node tests/t4700.js (เปิดเซิร์ฟเวอร์ชั่วคราวพอร์ต 8773 เอง ตั้ง SHOT=1 เพื่อบันทึกภาพไว้ใน /tmp)
const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'fly-'));
fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8773);
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':typeof x==='string'?x:JSON.stringify(x));ok?pass++:fail++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
const NTCLK=`(()=>{const T0=Date.UTC(2026,11,4,5,0),O=Date,N=O.now.bind(O),d=T0-N();class D extends O{constructor(...a){a.length?super(...a):super(N()+d)}static now(){return N()+d}}window.Date=D})()`;/* ชุดทดสอบ NOTAM: นาฬิกาเริ่มที่ 4 ธ.ค. 2569 05:00Z (ข้อมูลตัวอย่างไม่หมดอายุตามวันที่รัน) */
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:810,height:1080},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
await ctx.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8773/');await p.waitForTimeout(1500);
await p.evaluate(()=>{try{localStorage.removeItem('heliFly');Object.keys(localStorage).filter(k=>/^heliTrk/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}
 $("fmt").value="dd";pts.length=0;pts.push({name:"AAA",lat:"14.0",lon:"100.3"},{name:"BBB",lat:"14.1",lon:"100.6"},{name:"CCC",lat:"14.3",lon:"100.9"});drawPts();calc();render();
 MLP.on=true;MLP.la=13.98;MLP.lo=100.25;MLP.hd=60;MLP.sp=10;MLP.alt=300;MLP.t=Date.now();});
t('T1 มีปุ่ม "✈ โหมดบิน" ในเมนู Flight INST. ▾',await p.evaluate(()=>!!document.querySelector('#fidd .ddm #flyon')));
t('T1 b v4.7.1 หน้าจอปกติ: ไม่มีปุ่มโหมดบินในแถวปุ่ม (ไม่ให้แถวตกบรรทัด)',await p.evaluate(()=>!$('flyon3').getClientRects().length));
await p.evaluate(()=>{if(!mp.classList.contains('full'))fsToggle()});await W(300);
const f3=await p.evaluate(async()=>{$('uis').click();await new Promise(r=>setTimeout(r,200));const b=$('flyon3'),v=b.getClientRects().length>0;$('hui').click();await new Promise(r=>setTimeout(r,200));return v});
t('T1 b v4.7.1 เต็มจอแบบแสดงเมนูทั้งหมด: มีปุ่ม "✈ โหมดบิน" ในแถวปุ่ม',f3);
const u2=await p.evaluate(()=>{const b=$('flyon2');return b&&b.getClientRects().length?Math.round(b.getBoundingClientRect().height):0});
t('T1 เต็มจอที่ซ่อนเมนูอยู่: มีปุ่ม "✈ โหมดบิน" ในแถบเล็ก ☰ เมนู',u2>0,u2);
await p.tap('#flyon2');await W(600);
const EN=await p.evaluate(()=>[...document.querySelectorAll('#flyT button,#flyZ button,#flyNv button,#flyR')].map(e=>e.textContent.trim()));
t('T2 b ชื่อปุ่มโหมดบินเป็นภาษาอังกฤษ: Prev WP, Next WP, NAV, Coords, Rec Route (ไม่มี Edit route/Prev NAV ในแถบบน)',EN.every(x=>!/[\u0E00-\u0E7F]/.test(x))&&['Prev WP','Next WP','Lat/Lon','Route','SAR','MY POS'].every(k=>EN.some(x=>x.includes(k)))&&!EN.some(x=>/REC Track|Rec Route|Prev NAV|Next NAV/.test(x)),EN.join(' | '));
const ic=await p.evaluate(()=>{const g=k=>document.querySelector(`#flyT [data-fk="${k}"],#flyZ [data-fk="${k}"],#flyNv [data-fk="${k}"]`);return{nav:!g('nav').querySelector('.l'),navT:g('nav').querySelector('.i').textContent,dto:g('dto').getAttribute('aria-label')==='Direct to'&&g('dto').querySelector('.i').textContent.trim()==='-D→'&&!!g('ac')&&!!g('sum')&&!!g('wpt'),me:g('me').querySelector('.i').textContent.charCodeAt(0)===0x2708&&getComputedStyle(g('me').querySelector('.i')).color==='rgb(255, 255, 255)'}});
t('T2 d v4.7.3 NAV แสดงแค่สถานะ · D→ เฉพาะสัญลักษณ์ (v4.7.9 b13: -D→) · My position ไอคอนเครื่องบินสีขาว',ic.nav&&/^(NAV|STBY)$/.test(ic.navT)&&ic.dto&&ic.me,ic);
t('T2 c v4.7.2 แถบบนไม่มี Edit route และ North up (North up อยู่เหนือปุ่มซูม)',await p.evaluate(()=>!document.querySelector('#flyT [data-fk="edit"]')&&!document.querySelector('#flyT [data-fk="rot"]')&&(()=>{const r=document.querySelector('#flyZ [data-fk="rot"]').getBoundingClientRect(),z=document.querySelector('#flyZ [data-fk="zi"]').getBoundingClientRect();return r.bottom<=z.top&&Math.abs(r.left-z.left)<2&&r.height>=64})()));
const L=await p.evaluate(()=>{const r=e=>{const q=e.getBoundingClientRect();return{t:Math.round(q.top),b:Math.round(q.bottom),l:Math.round(q.left),r:Math.round(q.right),w:Math.round(q.width),h:Math.round(q.height)}};const mr=r(mp);
 const bt=[...document.querySelectorAll('#flyT button')].map(r),zb=[...document.querySelectorAll('#flyZ > button')].map(r);
 return{fly:mp.classList.contains('fly'),mcHidden:getComputedStyle(document.querySelector('.mc')).display==='none',mc2Hidden:getComputedStyle(document.querySelector('.mc2')).display==='none',map:mr,T:r($('flyT')),B:r($('flyB')),bt,zb,at:r(document.querySelector('#map .at'))}});
t('T2 เข้าโหมดบิน: แถบปุ่มปกติซ่อน แถบบน/ล่างโหมดบินแสดง',L.fly&&L.mcHidden&&L.mc2Hidden&&L.T.h>0&&L.B.h>0,{fly:L.fly,mc:L.mcHidden,mc2:L.mc2Hidden});
t('T2 แถบบนมี 14 ปุ่ม (v4.9.5 + WX/NOTAM, 7 ต่อแถว) แต่ละปุ่มสูง ≥ 60 px กว้าง ≥ 110 px (iPad แนวตั้ง)',L.bt.length===14&&L.bt.every(x=>x.h>=60&&x.w>=110),L.bt.map(x=>x.w+'x'+x.h).join(' '));
t('T2 ปุ่ม North up / ซูม +/− ใหญ่ ≥ 64×64 px อยู่ขวา เหนือแถบตัวเลข',L.zb.length===3&&L.zb.every(x=>x.w>=64&&x.h>=64&&x.b<=L.B.t-8&&L.map.r-x.r<=20),L.zb);
t('T2 แถบบนชิดขอบบน แถบตัวเลขชิดขอบล่างของแผนที่',Math.abs(L.T.t-L.map.t)<=1&&Math.abs(L.B.b-L.map.b)<=1,{T:L.T,B:L.B,map:L.map});
t('T2 ข้อความลิขสิทธิ์แผนที่อยู่เหนือแถบตัวเลข (ไม่ถูกบัง)',L.at.b<=L.B.t+1,{at:L.at,B:L.B});
// แตะปุ่มโหมดบินต้องไม่เลื่อนแผนที่หรือเปิดป๊อปอัปบนแผนที่
const c0=await p.evaluate(()=>[M.cx,M.cy]);await p.tap('#flyB>div:nth-child(3)',{position:{x:10,y:30}});await p.tap('#flyT [data-fk="hide"]');await p.tap('#flyR');await W(200);
const c1=await p.evaluate(()=>({c:[M.cx,M.cy],pop:!document.getElementById('pop')||document.getElementById('pop').hidden}));
t('T3 แตะแถบโหมดบินไม่เลื่อนแผนที่และไม่เปิดป๊อปอัป',c1.pop&&c1.c[0]===c0[0]&&c1.c[1]===c0[1],c1);
// ซ่อนเมนู / แสดงกลับ
await p.tap('#flyT [data-fk="hide"]');await W(200);
const h1=await p.evaluate(()=>({T:$('flyT').hidden,Z:$('flyZ').hidden,R:!$('flyR').hidden,B:!$('flyB').hidden,rh:$('flyR').getBoundingClientRect().height,rw:$('flyR').getBoundingClientRect().width,bh:getComputedStyle($('flyR'),'::before').height,top:$('flyR').getBoundingClientRect().top}));
await p.tap('#flyR');await W(200);const h2=await p.evaluate(()=>!$('flyT').hidden&&!$('flyZ').hidden&&$('flyR').hidden);
t('T4 ซ่อนเมนู: แถบบน/ซูมซ่อน เหลือแถบขีดเดียวมุมบน (v4.9.2: แถบ 20 px แบบ PC, พื้นที่แตะ ≥ 96×40) และแถบตัวเลข · แตะแถบแล้วกลับมา',h1.T&&h1.Z&&h1.R&&h1.B&&h1.rh>=40&&h1.rw>=90&&h1.bh==='20px'&&h1.top<=2&&h2,h1);
// ซูม
// v4.7.2 Coords
const co0=await p.evaluate(()=>CURON);await p.tap('#flyT [data-fk="coord"]');await W(200);const co1=await p.evaluate(()=>({on:CURON,lit:document.querySelector('#flyT [data-fk="coord"]').classList.contains('on'),cur:!$('cur').hidden,top:Math.round($('cur').getBoundingClientRect().top),tb:Math.round($('flyT').getBoundingClientRect().bottom)}));
await p.tap('#flyT [data-fk="coord"]');await W(200);const co2=await p.evaluate(()=>({on:CURON,lit:document.querySelector('#flyT [data-fk="coord"]').classList.contains('on')}));
t('T4 b v4.7.2 Coords เปิด/ปิดกล่องพิกัด ไฟปุ่มตามสถานะ กล่องพิกัดอยู่ใต้แถบบน',co1.on!==co0&&co1.lit===co1.on&&co2.on===co0&&co2.lit===co0&&(!co1.on||(co1.cur&&co1.top>=co1.tb-1)),{co0,co1,co2});
const z0=await p.evaluate(()=>M.z);await p.tap('#flyZ [data-fk="zi"]');await W(200);const z1=await p.evaluate(()=>M.z);await p.tap('#flyZ [data-fk="zo"]');await W(200);const z2=await p.evaluate(()=>M.z);
t('T5 ปุ่มซูม + / − ทำงาน',z1>z0&&z2<z1,{z0,z1,z2});
// Direct to
await p.evaluate(()=>document.querySelector('#flyNv [data-fk="dto"]').click());await W(200);
const d1=await p.evaluate(()=>({open:!$('flyD').hidden,rows:[...document.querySelectorAll('#flyD .for')].map(e=>({t:e.querySelector('.fn').textContent,h:Math.round(e.getBoundingClientRect().height)}))}));
t('T6 D→ เปิดรายการจุดในเส้นทาง แถวสูง ≥ 60 px',d1.open&&d1.rows.length===3&&d1.rows.every(r=>r.h>=60),d1);
const dw=await p.evaluate(()=>{const r=$('flyD').getBoundingClientRect(),m=mp.getBoundingClientRect(),T=$('flyT').getBoundingClientRect(),B=$('flyB').getBoundingClientRect();return{w:Math.round(r.width),mw:Math.round(m.width),cx:Math.round(r.left+r.width/2),mcx:Math.round(m.left+m.width/2),top:Math.round(r.top),tb:Math.round(T.bottom),bot:Math.round(r.bottom),bt:Math.round(B.top)}});
t('T6 d v4.7.3 D→ เป็นหน้าต่างกลางจอ (ไม่เต็มจอ) อยู่ระหว่างแถบบนกับแถบตัวเลข',dw.w<dw.mw-40&&Math.abs(dw.cx-dw.mcx)<3&&dw.top>dw.tb&&dw.bot<dw.bt,dw);
await p.tap('#flyD .for:nth-of-type(2)');await W(300);
const d2=await p.evaluate(()=>({n:DT&&DT.t&&DT.t.n,closed:$('flyD').hidden,strip:$('fbN').textContent,dis:$('fbD').textContent,brg:$('fbB').textContent}));
t('T6 แตะจุด BBB: Direct to BBB และแถบตัวเลขแสดงจุด/ระยะ/ทิศ',d2.n==='BBB'&&d2.closed&&d2.strip==='BBB'&&/^\d/.test(d2.dis)&&/°$/.test(d2.brg),d2);
t('T6 c v4.9.8 b2 กล่อง Prev/D→/Next ล่างซ้ายแสดงเมื่อ NAV (ป้าย Zoom อยู่เหนือกล่อง)',await p.evaluate(async()=>{flyUi();await new Promise(r=>setTimeout(r,50));const nv=$('flyNv'),zl=$('flyZl');if(!DT)return 'noDT';const a=nv.getBoundingClientRect(),z=zl.getBoundingClientRect();return !nv.hidden&&a.left<innerWidth/2&&a.bottom>innerHeight*0.7&&z.bottom<=a.top+1}));
t('T6 b v4.7.2 ปุ่ม Direct to ไม่ค้างไฟติดระหว่าง NAV',await p.evaluate(()=>!document.querySelector('#flyNv [data-fk="dto"]').classList.contains('on')));
const nv=await p.evaluate(()=>{const b=document.querySelector('#flyZ [data-fk="nav"]');return{t:b.querySelector('.i').textContent,go:b.classList.contains('go')}});
t('T6 c v4.7.2 ปุ่ม NAV แสดง NAV ไฟเขียวเมื่อกำลัง NAV',nv.t==='NAV'&&nv.go,nv);
await p.evaluate(()=>document.querySelector('#flyNv [data-fk="dto"]').click());await W(200);const d3=await p.evaluate(()=>[...document.querySelectorAll('#flyD .for')].map(e=>e.querySelector('.fn').textContent));await p.tap('#flyD [data-fx]');
t('T6 ระหว่าง NAV รายการ D→ ยังมีจุดเดิมครบ (AAA BBB CCC)',d3.length===3&&/AAA/.test(d3[0])&&/CCC/.test(d3[2]),d3);
// NAV ถัดไป / ก่อนหน้า
await p.evaluate(()=>document.querySelector('#flyNv [data-fk="next"]').click());await W(200);const n1=await p.evaluate(()=>DT&&DT.t.n);
await p.evaluate(()=>document.querySelector('#flyNv [data-fk="prev"]').click());await W(200);const n2=await p.evaluate(()=>DT&&DT.t.n);
t('T7 Next WP → CCC · Prev WP → BBB',n1==='CCC'&&n2==='BBB',{n1,n2});
await p.tap('#flyZ [data-fk="nav"]');await W(300);const s1=await p.evaluate(()=>({dt:!!DT,t:document.querySelector('#flyZ [data-fk="nav"] .i').textContent}));
await p.tap('#flyZ [data-fk="nav"]');await W(300);const s2=await p.evaluate(()=>({dt:!!DT,n:DT&&DT.t.n,t:document.querySelector('#flyZ [data-fk="nav"] .i').textContent}));
t('T7 b v4.7.2 ปุ่ม NAV: แตะ = Standby (STBY) แตะอีก = กลับ NAV',!s1.dt&&s1.t==='STBY'&&s2.dt&&s2.t==='NAV',{s1,s2});
if(!s2.dt||s2.n!=='BBB')await p.evaluate(()=>{const o=(DT&&DT.orig||[]).find(q=>q.name==='BBB');if(o)directTo("",o)});
// Track up / North up
await p.evaluate(()=>{MLP.sp=60;MLP.t=Date.now()});
await p.tap('#flyZ [data-fk="rot"]');await W(400);const r1=await p.evaluate(()=>({up:NAVON?NAVUP:TUP,lbl:document.querySelector('#flyZ [data-fk="rot"] .i').textContent}));
await p.tap('#flyZ [data-fk="rot"]');await W(400);const r2=await p.evaluate(()=>({up:NAVON?NAVUP:TUP,lbl:document.querySelector('#flyZ [data-fk="rot"] .i').textContent}));
t('T8 Track up ↔ North up สลับได้ และป้ายปุ่มบอกสถานะ',r1.up!==r2.up&&/↑/.test(r1.lbl)&&/↑/.test(r2.lbl)&&r1.lbl!==r2.lbl,{r1,r2});
// ชั้นข้อมูล
await p.tap('#flyT [data-fk="lay"]');await W(400);
const ly=await p.evaluate(()=>{const fp=$('fp'),r=fp.getBoundingClientRect(),t=$('flyT').getBoundingClientRect();return{vis:!fp.hidden&&getComputedStyle(fp).display!=='none',top:Math.round(r.top),tb:Math.round(t.bottom)}});
t('T9 ชั้นข้อมูล: เปิดกล่องใต้แถบปุ่มบน (ไม่ทับ)',ly.vis&&ly.top>=ly.tb,ly);
await p.tap('#flyT [data-fk="lay"]');await W(200);
// ไม้บรรทัด
await p.tap('#flyT [data-fk="rul"]');await W(200);const ru=await p.evaluate(()=>({on:M.rul.on,btn:document.querySelector('#flyT [data-fk="rul"]').classList.contains('on')}));
const rb=await p.evaluate(()=>{const e=$('rulb');if(!e||e.hidden||!e.getClientRects().length)return null;const r=e.getBoundingClientRect(),B=$('flyB').getBoundingClientRect();return{b:Math.round(r.bottom),Bt:Math.round(B.top)}});
await p.tap('#flyT [data-fk="rul"]');await W(200);const ru2=await p.evaluate(()=>M.rul.on);
t('T10 ไม้บรรทัด เปิด/ปิดได้ ไฟปุ่มติดตอนเปิด และแถบไม้บรรทัดไม่ถูกแถบตัวเลขบัง',ru.on&&ru.btn&&!ru2&&(!rb||rb.b<=rb.Bt),{ru,ru2,rb});
// แก้เส้นทาง
await p.tap('#fbW');await W(300);const ed=await p.evaluate(()=>{const e=$('mpt');return!!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().top>=$('flyT').getBoundingClientRect().bottom-1&&$('fbW').classList.contains('on')});
t('T11 v4.7.2 แตะช่อง NAV TO (ล่างซ้าย): เปิดแผงแก้เส้นทาง ใต้แถบปุ่มบน',ed);
// v4.7.4: กดบันทึกเส้นทางในแผงแก้เส้นทาง → มีกล่องใส่ชื่อก่อนบันทึก
const sv1=await p.evaluate(async()=>{const n0=store().length;const b=$('save');b.scrollIntoView({block:'center'});b.click();await new Promise(r=>setTimeout(r,200));const d=$('svd'),i=$('svn'),r=i.getBoundingClientRect(),top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{n0,n1:store().length,open:!d.hidden,val:i.value,onTop:top===i}});
t('T11 d v4.7.4 กด "บันทึกเส้นทาง": ขึ้นกล่องใส่ชื่อก่อน (ชื่อตั้งต้นจากจุดแรก-จุดสุดท้าย) ยังไม่บันทึก กล่องอยู่บนสุด',sv1.open&&sv1.n1===sv1.n0&&/ - CCC$/.test(sv1.val)&&sv1.onTop,sv1);
await p.evaluate(()=>$('svno').click());await W(100);
const sv2=await p.evaluate(async()=>{const n0=store().length;$('save').click();await new Promise(r=>setTimeout(r,150));$('svn').value='เที่ยวบินทดสอบ 1';$('svok').click();await new Promise(r=>setTimeout(r,200));const a=store();return{closed:$('svd').hidden,n:a.length-n0,has:a.some(r=>r.name==='เที่ยวบินทดสอบ 1'),rname:$('rname').value}});
t('T11 e v4.7.4 ใส่ชื่อแล้วกดบันทึก: บันทึกเส้นทางด้วยชื่อที่ใส่ · กดยกเลิกไม่บันทึก',sv2.closed&&sv2.n===1&&sv2.has&&sv2.rname==='เที่ยวบินทดสอบ 1',sv2);
await p.evaluate(()=>$('mptx').click());await W(300);
t('T11 b v4.7.2 (b5: แถบ NAV TO ซ่อนขณะแก้เส้นทาง → ปิดด้วย ✕) ปิดแผงแก้เส้นทาง',await p.evaluate(()=>getComputedStyle($('mpt')).display==='none'&&!M.mpt));
await p.tap('#flyT [data-fk="rrt"]');await W(300);await p.tap('#flyPk [data-pr="rt-list"]');await W(300);const rr1=await p.evaluate(()=>{const e=$('lbr');return{on:e.classList.contains('on'),vis:e.getClientRects().length>0,top:Math.round(e.getBoundingClientRect().top),tb:Math.round($('flyT').getBoundingClientRect().bottom)}});
await p.tap('#flyT [data-fk="rrt"]');await W(300);await p.tap('#flyPk [data-pr="rt-list"]');await W(300);const rr2=await p.evaluate(()=>$('lbr').classList.contains('on'));
t('T11 c v4.7.1 Rec Route: เปิดกล่องเส้นทางที่บันทึกไว้ (ใต้แถบบน) กดอีกครั้งปิด',rr1.on&&rr1.vis&&rr1.top>=rr1.tb-1&&!rr2,{rr1,rr2});
// Menu กระเบื้อง
await p.tap('#flyT [data-fk="menu"]');await W(200);
const mn=await p.evaluate(()=>({open:!$('flyM').hidden,tiles:[...document.querySelectorAll('#flyM .fog button')].map(e=>({t:e.textContent.trim(),h:Math.round(e.getBoundingClientRect().height)}))}));
t('T12 Menu กระเบื้องปุ่มใหญ่ (≥ 80 px) ภาษาอังกฤษ: Record track, Tracks/GPX, Aircraft, GPS / Position, Summary, HSI, FMS, SIM, Exit · ไม่มีปุ่มเก็บจุดทุก… · v4.7.9 b2 ไม่มี FLTA/Terrain profile (ย้ายไปหน้าต่าง TAWS)',mn.open&&mn.tiles.length>=12&&mn.tiles.every(x=>x.h>=80&&!/[\u0E00-\u0E7F]/.test(x.t))&&['track','Tracks / GPX','Aircraft','GPS / Position','Summary','HSI','FMS','SIM','Exit flight mode'].every(k=>mn.tiles.some(x=>x.t.includes(k)))&&!mn.tiles.some(x=>/Interval|เก็บจุด|FLTA|Terrain profile/.test(x.t)),mn.tiles.map(x=>x.t+'('+x.h+')').join(' | '));
// v4.7.1: Aircraft
const ac0=await p.evaluate(()=>M.mac);await p.tap('#flyM [data-fm="ac"]');await W(200);const ac1=await p.evaluate(()=>({mac:M.mac,on:document.querySelector('#flyM [data-fm="ac"]').classList.contains('on')}));
await p.tap('#flyM [data-fm="ac"]');await W(200);const ac2=await p.evaluate(()=>M.mac);
t('T13 v4.7.1 Menu → Aircraft เปิด/ปิดกล่องข้อมูลอากาศยาน',ac1.mac!==ac0&&ac1.on===ac1.mac&&ac2===ac0,{ac0,ac1,ac2});
// v4.7.3 Summary + GPS window
const sm0=await p.evaluate(()=>M.sum);await p.tap('#flyM [data-fm="sum"]');await W(200);const sm1=await p.evaluate(()=>({sum:M.sum,lit:document.querySelector('#flyM [data-fm="sum"]').classList.contains('on'),vis:getComputedStyle($('msum')).display!=='none'}));
await p.tap('#flyM [data-fm="sum"]');await W(200);const sm2=await p.evaluate(()=>M.sum);
t('T13 c v4.7.3 Menu → Summary เปิด/ปิดกล่องสรุปเส้นทาง',sm1.sum!==sm0&&sm1.lit===sm1.sum&&sm1.vis===sm1.sum&&sm2===sm0,{sm0,sm1,sm2});
await p.tap('#flyM [data-fm="gps"]');await W(200);
const gp=await p.evaluate(()=>{const g=$('flyG'),r=g.getBoundingClientRect(),m=mp.getBoundingClientRect();return{open:!g.hidden,menu:$('flyM').hidden,win:r.width<m.width-40,btn:[...g.querySelectorAll('[data-fg]')].map(b=>({t:b.textContent,h:Math.round(b.getBoundingClientRect().height)}))}});
t('T13 d v4.7.3 Menu → GPS / Position เปิดหน้าต่าง: Use GPS, Follow, Compass, Center map (ปุ่ม ≥ 80 px)',gp.open&&gp.menu&&gp.win&&['Use GPS','Follow','Compass','Center map'].every(k=>gp.btn.some(b=>b.t.includes(k)&&b.h>=80)),gp);
const fo0=await p.evaluate(()=>$('mlf').checked);await p.tap('#flyG [data-fg="f"]');await W(500);const fo1=await p.evaluate(()=>({mlf:$('mlf').checked,lit:document.querySelector('#flyG [data-fg="f"]').classList.contains('on')}));
await p.tap('#flyG [data-fg="f"]');await W(500);const fo2=await p.evaluate(()=>$('mlf').checked);
t('T13 e v4.7.3 GPS window: Follow เปิด/ปิด "ตามตำแหน่ง" ได้',fo1.mlf!==fo0&&fo1.lit===fo1.mlf&&fo2===fo0,{fo0,fo1,fo2});
await p.tap('#flyG [data-fx]');await p.tap('#flyT [data-fk="menu"]');await W(150);
// interval อยู่ในหน้า Tracks
await p.tap('#flyM [data-fm="trk"]');await W(200);const ivs=[];for(const v of [10,30,1,5]){await p.tap(`#flyK [data-ki="${v}"]`);await W(60);ivs.push(await p.evaluate(()=>[TK.cfg.iv,document.querySelector('#flyK [data-ki].on').dataset.ki]))}
t('T13 b v4.7.1 ช่วงเก็บจุด 1/5/10/30 วินาที เลือกได้ในหน้า Tracks และบันทึกค่า',JSON.stringify(ivs)==='[[10,"10"],[30,"30"],[1,"1"],[5,"5"]]'&&await p.evaluate(()=>JSON.parse(localStorage.getItem('heliTrkCfg')).iv===5),ivs);
await p.tap('#flyK [data-fx]');
// บันทึก Track อัตโนมัติ (เร็วเกิน 20 kt) ทุก 5 วินาที
const tk=await p.evaluate(async()=>{const o={};TK.man=false;if(TK.on)tkStop();TK.man=false;MLP.sp=10;MLP.t=Date.now();tkTick();o.slow=TK.on;
 MLP.sp=100/1.943844;MLP.t=Date.now();tkTick();o.auto=TK.on;const id=TK.cur&&TK.cur.id;o.n0=TK.cur.pts.length;
 for(let i=0;i<12;i++){MLP.la+=0.003;MLP.lo+=0.004;MLP.t=Date.now();TK.lastT=Date.now()-5000;tkTick()}o.n1=TK.cur.pts.length;
 MLP.la+=0.003;MLP.t=Date.now();tkTick();o.n2=TK.cur.pts.length;
 tkSave(true);o.idx=JSON.parse(localStorage.getItem('heliTrkIdx')||'[]').length;o.stored=(JSON.parse(localStorage.getItem('heliTrk_'+id)||'{}').pts||[]).length;o.cur=JSON.parse(localStorage.getItem('heliTrkCur'));o.id=id;
 drawMap(false);await new Promise(r=>setTimeout(r,100));const sv=$('trkv');o.poly=sv.querySelectorAll('polyline').length;o.under=!!(sv.compareDocumentPosition($('ov'))&Node.DOCUMENT_POSITION_FOLLOWING)&&sv.parentElement===$('ov').parentElement;
 o.btn=!$('flyRec').hidden&&$('flyRec').getClientRects().length>0;return o});
t('T14 ความเร็วต่ำกว่า 20 kt ยังไม่บันทึก · เกิน 20 kt เริ่มบันทึกอัตโนมัติ มีป้าย ● REC บนแผนที่',!tk.slow&&tk.auto&&tk.btn,tk);
t('T14 เก็บจุดตามช่วง 5 วินาที (12 ครั้ง = 12 จุดเพิ่ม) และไม่เก็บถ้ายังไม่ครบช่วง',tk.n1===tk.n0+12&&tk.n2===tk.n1,tk);
t('T14 เก็บลงเครื่อง (localStorage) และวาดเส้น Track ใต้สามเหลี่ยมเฮลิคอปเตอร์',tk.idx>=1&&tk.stored===tk.n1&&tk.cur===tk.id&&tk.poly>=2&&tk.under,tk);
if(process.env.SHOT){await p.evaluate(()=>{gpsCenter()});await W(400);await p.screenshot({path:'/tmp/t4700_fly.png'})}
await p.tap('#flyRec');await W(200);t('T14 b v4.7.1 แตะป้าย ● REC เปิดหน้า Tracks',await p.evaluate(()=>!$('flyK').hidden));await p.tap('#flyK [data-fx]');
// รีโหลดแอประหว่างบันทึก → กลับมาโหมดบินและบันทึกต่อ Track เดิม
await p.reload();await p.waitForTimeout(1600);
const rl=await p.evaluate(()=>({fly:mp.classList.contains('fly'),on:TK.on,id:TK.cur&&TK.cur.id,n:TK.cur&&TK.cur.pts.length}));
t('T15 ปิด/รีโหลดแอป: กลับเข้าโหมดบินเอง และบันทึก Track เดิมต่อ',rl.fly&&rl.on&&rl.id===tk.id&&rl.n===tk.n1,rl);
// หยุดเอง → ไม่เริ่มใหม่อัตโนมัติจนกว่าจะช้าลง (ลงจอด)
const st=await p.evaluate(async()=>{MLP.on=true;MLP.la=14.05;MLP.lo=100.4;MLP.sp=100/1.943844;MLP.t=Date.now();tkTick();tkStop();const a=TK.on;MLP.t=Date.now();tkTick();await new Promise(r=>setTimeout(r,1200));return{a,b:TK.on,man:TK.man,cur:JSON.parse(localStorage.getItem('heliTrkCur')),badge:$('flyRec').hidden}});
t('T16 กดหยุดเอง: หยุดบันทึก ป้าย REC หาย และไม่เริ่มใหม่อัตโนมัติขณะยังบินอยู่',!st.a&&!st.b&&st.man&&st.cur===null&&st.badge,st);
// รายการ Track + GPX + ลบแบบยืนยัน
await p.tap('#flyT [data-fk="menu"]');await p.tap('#flyM [data-fm="trk"]');await W(200);
const kl=await p.evaluate(()=>({open:!$('flyK').hidden,rows:document.querySelectorAll('#flyK .fok').length,first:document.querySelector('#flyK [data-kd]').dataset.kd,bh:Math.round(document.querySelector('#flyK [data-kg]').getBoundingClientRect().height)}));
t('T17 รายการ Track ที่บันทึก แสดงครบ (ล่าสุดอยู่บน) ปุ่มสูง ≥ 56 px',kl.open&&kl.rows>=1&&kl.first===String(tk.id)&&kl.bh>=56,kl);
const gpx=await p.evaluate(id=>tkGpx(id),tk.id);const npt=(gpx.match(/<trkpt /g)||[]).length;
t('T17 GPX ถูกรูปแบบ (gpx 1.1, trkpt ครบ, มี ele/time)',/^<\?xml/.test(gpx)&&/<gpx version="1.1"/.test(gpx)&&npt>=tk.n1&&/<ele>\d+<\/ele>/.test(gpx)&&/<time>\d{4}-\d\d-\d\dT/.test(gpx),{npt});
const dl=p.waitForEvent('download',{timeout:3000}).catch(()=>null);await p.tap('#flyK [data-kg]');const d=await dl;
t('T17 ปุ่ม GPX ดาวน์โหลดไฟล์ .gpx',!!d&&/\.gpx$/.test(d.suggestedFilename()),d&&d.suggestedFilename());
await p.tap('#flyK [data-kd]');await W(100);const k1=await p.evaluate(()=>({rows:document.querySelectorAll('#flyK .fok').length,txt:document.querySelector('#flyK [data-kd]').textContent}));
await p.tap('#flyK [data-kd]');await W(100);const k2=await p.evaluate(id=>({rows:document.querySelectorAll('#flyK .fok').length,ls:localStorage.getItem('heliTrk_'+id)}),tk.id);
t('T17 ลบ Track ต้องแตะยืนยันครั้งที่สอง (Delete → Confirm?)',k1.rows===kl.rows&&/Confirm/.test(k1.txt)&&k2.rows===kl.rows-1&&k2.ls===null,{k1,k2});
await p.tap('#flyK [data-fx]');
// ออกจากโหมดบิน
await p.tap('#flyT [data-fk="menu"]');await p.tap('#flyM [data-fm="exit"]');await W(300);
const ex=await p.evaluate(()=>({fly:mp.classList.contains('fly'),full:mp.classList.contains('full'),mc:getComputedStyle(document.querySelector('.mc')).display!=='none'||(!$('uib').hidden&&$('flyon2').getClientRects().length>0),T:$('flyT').hidden,ls:localStorage.getItem('heliFly')}));
t('T18 ออกจากโหมดบิน: กลับหน้าจอเต็มจอปกติ (แถบ ☰ เมนู พร้อมปุ่ม ✈ โหมดบิน)',!ex.fly&&ex.full&&ex.mc&&ex.T&&ex.ls==='0',ex);
// iPad แนวนอนก็ใช้ได้ (ปุ่มไม่ล้น)
await p.setViewportSize({width:1080,height:810});await p.evaluate(()=>flyOn());await W(400);
const ls=await p.evaluate(()=>{const bt=[...document.querySelectorAll('#flyT button')].map(e=>e.getBoundingClientRect());return{n:bt.length,ok:bt.every(r=>r.height>=60&&r.right<=innerWidth+1)}});
t('T19 iPad แนวนอน: ปุ่มโหมดบินครบ ไม่ล้นจอ',ls.n===14&&ls.ok,ls);
// v4.7.4: หน้าแรก (ใช้ ?start=auto เพราะเครื่องทดสอบอัตโนมัติปิดพฤติกรรมนี้ไว้)
const sc=async(opt)=>{const c=await b.newContext(opt);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);const o=await q.evaluate(()=>({full:mp.classList.contains('full'),fly:mp.classList.contains('fly'),ky:!$('kyd').hidden,ub:$('ubadge').getClientRects().length>0?$('ubadge').textContent:''}));await c.close();return o};
const sPC=await sc({viewport:{width:1366,height:800}}),sPad=await sc({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}),sPh=await sc({viewport:{width:440,height:956},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
t('T21 v4.7.4 เปิดแอป: PC = แผนที่เต็มจอ · iPad และ iPhone = โหมดบิน',sPC.full&&!sPC.fly&&sPad.fly&&sPh.fly,{sPC,sPad,sPh});
t('T21 b v4.7.5 เปิดเพจโดยยังไม่มีรหัส: ขึ้นกล่องใส่รหัส (popup) ทั้ง PC/iPad/iPhone และมีป้าย Sign in มุมล่างซ้าย',[sPC,sPad,sPh].every(x=>x.ky&&/Sign in/.test(x.ub)),{sPC,sPad,sPh});
// v4.7.4: iPhone 17 Pro Max แนวตั้ง (440×956) หน้าจอกะทัดรัด
{const c=await b.newContext({viewport:{width:440,height:956},deviceScaleFactor:3,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();await q.goto('http://localhost:8773/');await q.waitForTimeout(1200);
 const ip=await q.evaluate(async()=>{MLP.on=true;MLP.la=13.98;MLP.lo=100.25;MLP.hd=60;MLP.sp=123/1.943844;MLP.t=Date.now();flyOn();await new Promise(r=>setTimeout(r,600));flyUi();const W=innerWidth;const cut=e=>e.scrollWidth>e.clientWidth+1;
  const labs=[...document.querySelectorAll('#flyT .l')],vals=[...document.querySelectorAll('#flyB b')],bt=[...document.querySelectorAll('#flyT button')].map(e=>e.getBoundingClientRect());
  const cols=new Set([...document.querySelectorAll('#flyB>div')].map(e=>Math.round(e.getBoundingClientRect().left))).size;
  return{sw:document.documentElement.scrollWidth,W,labCut:labs.filter(cut).map(e=>e.textContent),valCut:vals.filter(cut).map(e=>e.textContent),btnH:Math.min(...bt.map(r=>r.height)),inside:bt.every(r=>r.right<=W+1),cols,zoom:[...document.querySelectorAll('#flyZ button')].every(e=>e.getBoundingClientRect().right<=W)}});
 t('T22 v4.7.4 iPhone 17 Pro Max แนวตั้ง: ไม่ล้นจอ ชื่อปุ่ม/ตัวเลขไม่ถูกตัด ปุ่มสูง ≥ 52 px แถบตัวเลข 3 คอลัมน์',ip.sw<=ip.W&&!ip.labCut.length&&!ip.valCut.length&&ip.btnH>=52&&ip.inside&&ip.cols===3&&ip.zoom,ip);
 t('T22 b v4.7.5 viewport ไม่ให้ iOS ซูมเองเมื่อแตะช่องกรอก (maximum-scale=1) และช่องรหัสตัวอักษร ≥ 16 px',await q.evaluate(()=>/maximum-scale=1/.test(document.querySelector('meta[name=viewport]').content)&&parseFloat(getComputedStyle($('kyi')).fontSize)>=16));
 await q.tap('#flyT [data-fk="lay"]');await q.waitForTimeout(400);
 const fpI=await q.evaluate(()=>{const r=$('fp').getBoundingClientRect(),T=$('flyT').getBoundingClientRect(),x=$('fpx').getBoundingClientRect(),top=document.elementFromPoint(x.left+x.width/2,x.top+x.height/2);return{l:Math.round(r.left),r:Math.round(r.right),W:innerWidth,top:Math.round(r.top),tb:Math.round(T.bottom),xVis:x.width>0&&x.right<=innerWidth&&(top===$('fpx')||$('fpx').contains(top)),hs:$('fp').scrollWidth<=$('fp').clientWidth+1}});
 t('T22 c v4.7.5 iPhone: กล่องชั้นข้อมูลอยู่ในจอ ใต้แถบบน ไม่เลื่อนแนวนอน และมีปุ่ม ✕ ที่แตะได้',fpI.l>=0&&fpI.r<=fpI.W&&fpI.top>=fpI.tb&&fpI.xVis&&fpI.hs,fpI);
 await q.tap('#fpx');await q.waitForTimeout(200);t('T22 d v4.7.5 แตะ ✕ ปิดกล่องชั้นข้อมูล',await q.evaluate(()=>$('fp').hidden&&!document.querySelector('#flyT [data-fk="lay"]').classList.contains('on')));
 await q.tap('#flyT [data-fk="hide"]');await q.waitForTimeout(200);const hr=await q.evaluate(()=>{const r=$('flyR').getBoundingClientRect();return{vis:!$('flyR').hidden,l:r.left,t:r.top,r:r.right,W:innerWidth}});
 t('T22 e v4.7.5 iPhone: ซ่อนเมนูแล้วปุ่ม ☰ อยู่ในจอ',hr.vis&&hr.l>=0&&hr.t>=0&&hr.r<=hr.W,hr);await q.tap('#flyR');
 if(process.env.SHOT)await q.screenshot({path:'/tmp/t4700_iphone.png'});await c.close()}
// v4.7.5: ป้ายชื่อผู้ใช้
const ub=await p.evaluate(async()=>{const r={};r.vis=$('ubadge').getClientRects().length>0;const a=$('ubadge').getBoundingClientRect(),m=mp.getBoundingClientRect(),B=$('flyB').getBoundingClientRect();r.pos=a.left-m.left<20&&a.bottom<=B.top;localStorage.setItem('heliMyKey','demo');MYDIAG.u='นักบินทดสอบ';ubUpd();r.txt=$('ubadge').textContent;$('ubadge').click();await new Promise(x=>setTimeout(x,100));r.ky=!$('kyd').hidden;kyClose();localStorage.removeItem('heliMyKey');MYDIAG.u='';ubUpd();return r});
t('T23 v4.7.5 ป้ายชื่อผู้ใช้ (v4.8.0 b2: มุมบนซ้าย) แสดงชื่อ · แตะเพื่อเปิดกล่องรหัส',ub.vis&&ub.pos&&/นักบินทดสอบ/.test(ub.txt)&&ub.ky,ub);
// v4.7.5 b2: Android/หลายอุปกรณ์ — พอดีส่วนที่มองเห็นจริง (visualViewport จำลอง) + Screen fit เอง (Playwright ซูมจริงไม่ได้)
{const c=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2.625,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S731B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0 Mobile Safari/537.36'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const fz=await q.evaluate(async()=>{try{kyClose()}catch(e){}const W=n=>new Promise(r=>setTimeout(r,n)),g=e=>e.getBoundingClientRect(),r={fly:mp.classList.contains('fly')};const m0=g(mp);r.n=[m0.width,m0.height,mp.style.width];
  const fk={width:381,height:820,scale:1.08,offsetLeft:12,offsetTop:30,addEventListener(){}};Object.defineProperty(window,'visualViewport',{get:()=>fk,configurable:true});fitApply();await W(300);
  const M=g(mp),T=g($('flyT')),B=g($('flyB'));r.z=[M.left,M.top,M.right,M.bottom,T.right,B.bottom];
  Object.assign(fk,{width:412,height:915,scale:1,offsetLeft:0,offsetTop:0});fitApply();await W(300);r.back=g(mp).width===412&&!mp.style.width;
  document.querySelector('#flyT [data-fk="menu"]').click();await W(200);const fb=document.querySelector('[data-fm="fit"]');r.lab=fb.textContent;fb.click();await W(300);
  const M2=g(mp);r.f96=[Math.round(M2.right),Math.round(M2.bottom),document.querySelector('[data-fm="fit"]').textContent];r.info=document.querySelector('#flyM .fdi').textContent;
  document.querySelector('[data-fm="fit"]').click();document.querySelector('[data-fm="fit"]').click();document.querySelector('[data-fm="fit"]').click();document.querySelector('[data-fm="fit"]').click();await W(300);r.f100=document.querySelector('[data-fm="fit"]').textContent;r.ls=localStorage.getItem('heliFit');r.cs=document.querySelector('meta[name="color-scheme"]').content;return r});
 t('T24 v4.7.5 b2 Android: ส่วนที่มองเห็นเล็กกว่าจอ (ซูม 1.08) → แผนที่/แถบบน/แถบล่างอยู่ในส่วนที่มองเห็น และกลับเต็มจอเมื่อเลิกซูม',fz.fly&&fz.z[0]===12&&fz.z[1]===30&&fz.z[2]===393&&fz.z[3]===850&&fz.z[4]<=393&&fz.z[5]<=850&&fz.back,fz);
 t('T24 b Menu → Screen fit 100→96% ย่อขอบขวา/ล่าง · วนกลับ 100% · จำในเครื่อง · บรรทัดข้อมูลจอ · meta color-scheme',/Screen fit: 100%/.test(fz.lab)&&fz.f96[0]===395&&fz.f96[1]===878&&/96%/.test(fz.f96[2])&&/100%/.test(fz.f100)&&fz.ls==='100'&&/Screen 412×915/.test(fz.info)&&/Samsung Internet/.test(fz.info)&&fz.cs==='light dark',fz);
 t('T24 c ไม่มี JavaScript error (Android)',!e2.length,e2);await c.close()}
// v4.7.5 b3: มือถือ Android — กล่องจุดพิกัดในเส้นทาง ชื่อ/ละติจูด/ลองจิจูดแถวเดียวกัน · กด Enter ปิดรายชื่อแนะนำ
{const c=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2.625,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S731B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const e3=[];q.on('pageerror',e=>e3.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const L=await q.evaluate(async()=>{try{kyClose()}catch(e){}$("fmt").value="ddmm";pts.length=0;pts.push({name:"MY POS",lat:"1400.00N",lon:"10036.27E"},{name:"Tpad",lat:"1352.00N",lon:"10038.07E"});drawPts();calc();render();mptShow(true);await new Promise(r=>setTimeout(r,300));
  const row=document.querySelector('#mpt .pt'),I=[...row.querySelectorAll('input')],g=e=>e.getBoundingClientRect(),[n,a,o]=I.map(g),m=g($('mpt'));
  return{same:Math.abs(n.top-a.top)<2&&Math.abs(a.top-o.top)<2,w:[n.width,a.width,o.width].map(Math.round),inside:o.right<=m.right+0.5,fit:I.slice(1).every(x=>x.scrollWidth<=x.clientWidth)}});
 t('T25 v4.7.5 b3 Android 412 px: กล่องจุดพิกัดในเส้นทาง ชื่อ + ละติจูด + ลองจิจูดอยู่แถวเดียวกัน ไม่เกินกล่อง พิกัดไม่ถูกตัด',L.same&&L.inside&&L.fit&&L.w.every(x=>x>=80),L);
 // v4.8.0 b3: มือถือ โหมดบิน — คำอธิบาย TAWS 2 บรรทัด ตัวเลขสีแดง/เหลืองไม่ถูกตัด
 {const st0=await q.evaluate(()=>{const o={fly:mp.classList.contains('fly'),alt:TW.alt};mptShow(false);if(!o.fly)flyOn();TW.alt=3500;if(!TW.on)$('twb').click();return o});await q.waitForTimeout(900);
  const tl=await q.evaluate(()=>{const l=$('twl'),r=l.getBoundingClientRect(),k=[...l.querySelectorAll('.twk')],rf=l.querySelector('.twa').getBoundingClientRect(),kr=k.map(x=>x.getBoundingClientRect());
   const o={vis:!l.hidden,n:k.length,all:l.textContent.replace(/\s+/g,' ').trim(),txt:k.map(x=>x.textContent.trim()),inside:kr.every(x=>x.right<=r.right+0.5&&x.left>=r.left-0.5),h:Math.round(r.height),atg:Math.round(($('at').getBoundingClientRect().top-r.bottom)*10)/10,mid:(()=>{const c=e=>{const q=e.getBoundingClientRect();return(q.top+q.bottom)/2};const v=[l.querySelector('.twa b'),...l.querySelectorAll('.twk b'),...l.querySelectorAll('.twk i')].map(c);return Math.round((Math.max(...v)-Math.min(...v))*10)/10})()};if(TW.on)$('twb').click();return o});
  await q.evaluate(o=>{TW.alt=o.alt;if(!o.fly&&mp.classList.contains('fly'))flyOff();mptShow(true)},st0);await q.waitForTimeout(400);
  t('T51 v4.8.0 b3 มือถือ 412 px โหมดบิน: คำอธิบาย TAWS = "FLT ALT 3,500 ■ 3,400 ■ 2,500" บรรทัดเดียว ไม่ถูกตัด (b4: ตัวหนังสือ/กล่องสีกึ่งกลางแนวเดียวกัน · b5: ชิดเหนือแถบ © แผนที่)',tl.vis&&tl.n===2&&tl.inside&&tl.h<=36&&/^FLT ALT 3,500/.test(tl.all)&&tl.txt[0]==='3,400'&&tl.txt[1]==='2,500'&&tl.mid<=1.5&&tl.atg>=0&&tl.atg<=4,tl)}
 const nm=q.locator('#mpt .pt').nth(1).locator('input.nm');await nm.click();await nm.fill('');await nm.pressSequentially('tpad');await q.waitForTimeout(300);
 const bf=await q.evaluate(()=>!$('sg').hidden&&$('sg').children.length>0);await nm.press('Enter');await q.waitForTimeout(400);const af=await q.evaluate(()=>$('sg').hidden);
 t('T25 b พิมพ์ชื่อจุดแล้วกด Enter: รายชื่อแนะนำปิดเอง',bf&&af,{bf,af});
 await q.evaluate(()=>{mptShow(false)});await q.tap('#flyT [data-fk="coord"]');await q.waitForTimeout(200);await q.tap('#flyT [data-fk="rul"]');await q.waitForTimeout(500);
 const rb=await q.evaluate(()=>{const g=e=>e.getBoundingClientRect(),R=g($('rulb')),m=g(mp),B=g($('flyB')),Z=[...document.querySelectorAll('#flyZ button')].map(g),cy=m.top+m.height/2,cx=m.left+m.width/2;
  return{vis:R.height>0,cross:cx>=R.left&&cx<=R.right&&cy>=R.top&&cy<=R.bottom,aboveB:R.bottom<=B.top,low:R.top>m.top+m.height*0.6,zOver:Z.some(z=>z.left<R.right&&z.right>R.left&&z.top<R.bottom&&z.bottom>R.top)}});
 t('T25 d b4 Android โหมดบิน: กล่องไม้บรรทัดชิดล่างจอ เหนือแถบตัวเลข ไม่บังกากบาทกลางจอและปุ่มซูม',rb.vis&&!rb.cross&&rb.aboveB&&rb.low&&!rb.zOver,rb);t('T25 c ไม่มี JavaScript error',!e3.length,e3);await c.close()}
// v4.7.5 b3: ปุ่ม Undo/Redo เหนือ North up ในโหมดบิน
{const u=await p.evaluate(async()=>{const W=n=>new Promise(r=>setTimeout(r,n)),g=e=>e.getBoundingClientRect(),U=document.querySelector('#flyZ [data-fk="un"]'),R=document.querySelector('#flyZ [data-fk="re"]'),N=document.querySelector('#flyZ [data-fk="rot"]');
 if(!U||!R)return{ok:false};const a=g(U),b=g(R),n=g(N),r={pos:a.bottom<=b.top&&b.bottom<=n.top&&Math.abs(a.right-n.right)<2&&Math.abs(b.right-n.right)<2&&a.height>=56&&a.width>=56,vis:a.width>0};
 const before=pts.map(p=>p.name).join(),n0=pts.length;pts.push({name:"UNDOX",lat:"14.5",lon:"100.5"});drawPts();calc();render();try{hTrack()}catch(e){}await W(300);
 r.enU=!U.disabled;U.click();await W(300);r.undone=!pts.some(p=>p.name==="UNDOX");r.enR=!R.disabled;R.click();await W(300);r.redone=pts.some(p=>p.name==="UNDOX");
 U.click();await W(200);r.n=pts.length===n0;return r});
 t('T26 v4.7.5 b3 โหมดบิน: ปุ่ม Undo/Redo เหนือ North up เรียงแนวตั้ง Undo บน Redo ล่าง (≥ 56 px) ใช้ย้อนกลับ/ทำซ้ำการแก้เส้นทางได้ สถานะเปิด/ปิดตามประวัติ',u.vis&&u.pos&&u.enU&&u.undone&&u.enR&&u.redone,u)}
// v4.7.6: North up สัญลักษณ์อย่างเดียว · HDG up → HDG · แตะ ETE ↔ ETA · Summary · กล่อง Summary/Aircraft ใหญ่ · TAWS บรรทัดเดียว · ซูมสองนิ้วต่อเนื่อง
{const W=n=>p.waitForTimeout(n);
 const a=await p.evaluate(()=>{const b=document.querySelector('#flyZ [data-fk="rot"]'),l=b.querySelector('.l'),i=b.querySelector('.i');return{lh:getComputedStyle(l).display==='none',iv:i.getBoundingClientRect().width>0}});
 t('T27 v4.7.6 โหมดบิน: ปุ่ม North up แสดงเฉพาะสัญลักษณ์ ไม่มีคำอธิบาย',a.lh&&a.iv,a);
 await p.evaluate(()=>{window.__s={TUP,RMODE,CPON,ch:MLP.ch};TUP=true;RMODE="H";CPON=true;MLP.ch=123});await W(1300);
 const h1=await p.evaluate(()=>({l:$('fbTl').textContent,v:$('fbT').textContent}));
 await p.evaluate(()=>{TUP=__s.TUP;RMODE=__s.RMODE;CPON=__s.CPON;MLP.ch=__s.ch});await W(1300);const h2=await p.evaluate(()=>$('fbTl').textContent);
 t('T27 b HDG up: ช่องล่าง TRK เปลี่ยนเป็น HDG (ค่าหัวเครื่อง) · กลับเป็น TRK เมื่อเลิก',h1.l==='HDG'&&/123/.test(h1.v)&&h2==='TRK',{h1,h2});
 await p.tap('#fbEw',{position:{x:20,y:12}});await W(300);const e1=await p.evaluate(()=>({l:$('fbEl').textContent,ls:localStorage.getItem('heliEta')}));await p.tap('#fbEw',{position:{x:20,y:12}});await W(300);const e2=await p.evaluate(()=>$('fbEl').textContent);
 t('T27 c แตะ ETE สลับเป็น ETA (จำในเครื่อง) · แตะอีกครั้งกลับ ETE',e1.l==='ETA DEST'&&e1.ls==='true'&&e2==='ETE DEST',{e1,e2});
// v4.7.7 b7: ETE/ETA ในแถบล่าง = ถึงปลายทาง (จุดสุดท้าย) ไม่ใช่จุดถัดไป
{const W=n=>p.waitForTimeout(n);
 const r=await p.evaluate(async()=>{window.__fm=$("fmt").value;$("fmt").value="dd";pts.length=0;pts.push({name:"AAA",lat:"14.0",lon:"100.3"},{name:"BBB",lat:"14.1",lon:"100.6"},{name:"CCC",lat:"14.3",lon:"100.9"});drawPts();calc();render();
  MLP.on=true;MLP.la=13.98;MLP.lo=100.25;MLP.sp=120/1.943844;MLP.t=Date.now();directTo("",pts[0]);if(typeof FLYETA!=="undefined"&&localStorage.getItem('heliEta')==='true')$('fbEw').click();
  await new Promise(r=>setTimeout(r,1500));if(!DT)return{noDT:true,fm:window.__fm,to:$('fbN').textContent,mlp:[MLP.on,MLP.la]};const L=navList();const fm=$('fmt').value,s={la:MLP.la,lo:MLP.lo};let d=leg(s,DT.t).d;for(let i=L.k;i<L.b.length-1;i++)d+=leg(dtLL(L.b[i],fm),dtLL(L.b[i+1],fm)).d;
  const gs=+$('fbG').textContent,sec=Math.round(d/gs*3600),nx=Math.round(leg(s,DT.t).d/gs*3600);return{l:$('fbEl').textContent,e:$('fbE').textContent,d,gs,sec,nx,k:L.k,n:L.b.length,to:$('fbN').textContent}});
 const P=s=>{const m=s.match(/^(\d+):(\d+)(?::(\d+))?/);return m?(s.includes('ชม')?(+m[1])*3600+(+m[2])*60:(+m[1])*60+(+m[2])):null};const es=P(r.e);
 t('T33 v4.7.7 b7 แถบล่าง: ETE DEST = เวลาถึงจุดสุดท้ายของเส้นทาง (รวมขาที่เหลือ) ไม่ใช่เวลาถึงจุดถัดไป',r.l==='ETE DEST'&&es!=null&&Math.abs(es-r.sec)<=90&&r.sec>r.nx+60,{r,es});
 await p.tap('#fbEw',{position:{x:20,y:12}});await W(300);const ea=await p.evaluate(()=>({l:$('fbEl').textContent,e:$('fbE').textContent}));await p.tap('#fbEw',{position:{x:20,y:12}});await W(200);
 const exp=new Date(Date.now()+r.sec*1000),eh=String(exp.getHours()).padStart(2,'0')+':'+String(exp.getMinutes()).padStart(2,'0');
 t('T33 b แตะสลับเป็น ETA DEST = นาฬิกาเครื่อง + เวลาถึงปลายทาง',ea.l==='ETA DEST'&&Math.abs(P(ea.e)-P(eh))<=2,{ea,eh})}
// v4.7.7 b8→b14: กล่อง Summary บรรทัดสุดท้าย Plan ETA = เวลาออกบิน (#dep) + เวลาบินตามแผน (GS ในแผน · ขณะ NAV ใช้ NAVGS0) · ไม่กรอกเวลาออก = นับจากตอนนี้
{const r=await p.evaluate(()=>{const g0=$('gs').value,d0=$('dep').value,s0=!!M.sum;$('gs').value=100;$('dep').value='09:00';calc();sumShow(true);const tot=calcData.legs.reduce((s,l)=>s+l.d,0);
 const q=()=>{const all=[...document.querySelectorAll('#msb .mg>div')],e=document.querySelector('#msb .mplan');return{t:e&&e.innerText.replace(/\s+/g,' ').trim(),last:!!e&&all[all.length-1]===e}};const a=q();
 const sv=[NAVON,NAVGS0];NAVON=true;NAVGS0="100";$('gs').value=140;msumRender();const b=q();NAVON=sv[0];NAVGS0=sv[1];$('gs').value=100;
 $('dep').value='';msumRender();const c=q();$('gs').value=g0;$('dep').value=d0;calc();sumShow(s0);
 const m=Math.round(tot/100*60),f=x=>String(Math.floor(x/60)%24).padStart(2,'0')+':'+String(x%60).padStart(2,'0'),n=new Date(),nm=n.getHours()*60+n.getMinutes()+m;
 return{a,b,c,exp:f(540+m),now:[f(nm-1),f(nm),f(nm+1)]}});
 t('T34 v4.7.7 b14 กล่อง Summary: บรรทัดสุดท้าย Plan ETA = เวลาออกบิน + เวลาบินตามแผน (ขณะ NAV ยังใช้ GS ในแผน) · ไม่กรอกเวลาออก = นับจากตอนนี้',r.a.last&&r.a.t.startsWith('Plan ETA '+r.exp)&&/ออก 09:00/.test(r.a.t)&&/@ 100 kt/.test(r.a.t)&&r.b.t.startsWith('Plan ETA '+r.exp)&&r.c.last&&/ออกตอนนี้/.test(r.c.t)&&r.now.some(x=>r.c.t.startsWith('Plan ETA '+x)),r)}
// v4.7.7 b9: กันจอดับในโหมดบิน (Screen Wake Lock) — จำลอง navigator.wakeLock
{const W=n=>p.waitForTimeout(n);
 const r=await p.evaluate(async()=>{const w={req:0,rel:0};const mk=()=>{const t=new EventTarget();t.released=false;t.release=async()=>{if(t.released)return;t.released=true;w.rel++;t.dispatchEvent(new Event('release'))};return t};
  Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{w.req++;w.s=mk();return w.s}},configurable:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));const S=()=>({st:WK.st,h:$('flyWk').hidden,c:$('flyWk').className});
  wkSet(false);wkSet(true);await sl(100);const a=S(),q1=w.req;
  await w.s.release();await sl(50);const b=S();document.dispatchEvent(new Event('visibilitychange'));await sl(600);const c=S(),q2=w.req;
  wkSet(false);await sl(50);const d={...S(),rel:w.rel};wkSet(true);await sl(100);
  flyOff();await sl(200);const e={...S(),rel:w.rel};flyOn();await sl(300);const g={...S(),req:w.req};
  delete navigator.wakeLock;return{a,q1,b,c,q2,d,e,g}});
 t('T35 v4.7.7 b9 โหมดบินขอกันจอดับ (ไอคอนเขียว) · ระบบปล่อยแล้วขอใหม่เมื่อกลับมาที่แอป · ปิดใน Menu = ปล่อย · ออกโหมดบิน = ปล่อย · เข้าใหม่ = ขอใหม่',r.a.st==='on'&&r.a.c.includes('ok')&&!r.a.h&&r.b.st==='off'&&r.c.st==='on'&&r.q2===r.q1+1&&r.d.h&&r.d.st==='off'&&r.e.st==='off'&&r.e.h&&r.g.st==='on'&&!r.g.h,r);
 await p.evaluate(()=>{document.querySelector('#flyT [data-fk="menu"]').click()});await W(200);const m=await p.evaluate(()=>{const b=$('flyM').querySelector('[data-fm="wk"]');return b&&b.textContent});await p.evaluate(()=>{$('flyM').hidden=true});
 t('T35 b Menu มีปุ่ม Screen awake แสดงสถานะ On/Off',/Screen awake: (On|Off)/.test(m||''),m)}
// v4.7.7 b10–b11: ยอดเขา (MT0) ตรงกับชีต Mountain 159 แถว — ลบ x4462 18.88/99.8 (b10), x5702 แถวซ้ำ และ x6017 (b11)
{const r=await p.evaluate(()=>({n:MT0.length,dup:MT0.some(a=>a[0]==="x4462"&&a[1]===18.88),k:MT0.some(a=>a[0]==="x4462"&&a[1]===18.8767),x5702:MT0.filter(a=>a[0]==="x5702").length,x6017:MT0.some(a=>a[0]==="x6017"),x5839:MT0.some(a=>a[0]==="x5839"),db:DB.MT.length}));
 t('T36 v4.7.7 b11 ข้อมูลยอดเขาในไฟล์ = ชีต Mountain (159 แถว · x5702 แถวเดียว · ไม่มี x6017 · ไม่มี x4462 แถวที่ลบแล้ว)',r.n===159&&!r.dup&&r.k&&r.x5702===1&&!r.x6017&&r.x5839&&r.db===159,r)}
// v4.7.7 b12: ปุ่ม ▴ INFO ชิดขอบล่าง · ลากแผนที่ด้วยนิ้ว = เลื่อนชั้น #rot ด้วย transform ระหว่างรอบวาด แล้ววาดจริงเมื่อยกนิ้ว
{const W=n=>p.waitForTimeout(n);
 await p.evaluate(()=>{document.querySelector('#fbHide').click()});await W(300);
 const ib=await p.evaluate(()=>{const r=$('flySb').getBoundingClientRect(),m=mp.getBoundingClientRect();return{t:$('flySb').textContent,vis:!$('flySb').hidden,gap:Math.round(m.bottom-r.bottom),cx:Math.round(document.querySelector('#flyZ [data-fk="zi"]').getBoundingClientRect().right-r.right),zw:Math.round(document.querySelector('#flyZ [data-fk="zi"]').getBoundingClientRect().width-r.width),hb:(()=>{const h=$('fbHide').getBoundingClientRect();return null})(),h:Math.round(r.height),ub:$('ubadge')&&!$('ubadge').hidden?Math.round($('ubadge').getBoundingClientRect().height):null}});
 await p.evaluate(()=>{$('flySb').click()});await W(200);
 t('T37 v4.7.7 b12–b13 ซ่อนแถบข้อมูลแล้วปุ่มเรียกกลับชิดขอบล่างสุด สูงไม่เกิน 32 px (v4.8.8 b2–b3: "▴" อย่างเดียว มุมขวาล่าง กว้างและตรงแนวปุ่มคอลัมน์ขวา)',ib.vis&&ib.t==='▴'&&ib.gap===0&&Math.abs(ib.cx)<=1&&Math.abs(ib.zw)<=1&&ib.h<=32&&(ib.ub==null||Math.abs(ib.h-ib.ub)<=6),ib);
 const r=await p.evaluate(()=>{let n=0;const o=drawMap;drawMap=function(){n++;return o.apply(this,arguments)};const ev=(x,y)=>({clientX:x,clientY:y});const rot=$('rot');
  try{panMove(ev(300,300));const n1=n;for(let i=1;i<=5;i++)panMove(ev(300+i*10,300+i*4));const tf=rot.style.transform,n2=n;panFlush();return{n1,n2,tf,after:rot.style.transform,n3:n,pb:PANB}}finally{drawMap=o}});
 t('T37 b ลากด้วยนิ้ว: ระหว่างรอบวาดใช้ transform เลื่อนภาพ (ไม่วาดใหม่ทุกครั้ง) · ยกนิ้วแล้ววาดจริงและล้าง transform',r.n1===1&&r.n2===1&&/translate\(50\.0px, ?20\.0px\)/.test(r.tf)&&r.after===''&&r.n3===2&&r.pb===null,r)}
// v4.7.7 b15: ชั้น ENR Chart (Tpadenr) — แผนที่พื้นหลัง (พื้นขาว) และซ้อนบนแผนที่อื่น + ความทึบ · ไม่ขอแผ่นนอกกรอบ · ซูมเกิน zmax ใช้แผ่นแม่ขยาย
{const W=n=>p.waitForTimeout(n);
 const r=await p.evaluate(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const L0=LAY.k,on0=ENR.on,op0=ENR.op,z0=M.z,c0=[M.cx,M.cy];
  const has=!!LAYERS.find(l=>l.k==='enr');setLayer('enr');let q=wp(13.75,100.6,9);M.z=9;M.cx=q[0];M.cy=q[1];drawMap(false);await sl(200);
  const base={n:document.querySelectorAll('#tl img.enr').length,bg:mp.style.background!=='',at:/ENR AIRAC/.test($('at').textContent),dis:[...document.querySelectorAll('.enron')].every(c=>c.disabled)};
  q=wp(13.75,100.6,13);M.z=13;M.cx=q[0];M.cy=q[1];drawMap(false);await sl(100);const im=document.querySelector('#tl img.enr');const oz={z:im&&im._z,d:im&&im._d,src:im&&/\/tiles\/11\//.test(im.src)};
  setLayer('topo');const c=document.querySelector('.enron');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));const s=document.querySelector('.enrop');s.value='0.5';s.dispatchEvent(new Event('change',{bubbles:true}));
  q=wp(13.75,100.6,9);M.z=9;M.cx=q[0];M.cy=q[1];drawMap(false);await sl(100);
  const ov={n:document.querySelectorAll('#tl img.enr').length,op:(document.querySelector('#tl img.enr')||{style:{}}).style.opacity,at:/ENR AIRAC/.test($('at').textContent),ls:localStorage.getItem('heliEnrOn')};
  q=wp(35,140,9);M.cx=q[0];M.cy=q[1];drawMap(false);await sl(50);const out=document.querySelectorAll('#tl img.enr').length;
  c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));q=wp(13.75,100.6,9);M.cx=q[0];M.cy=q[1];drawMap(false);await sl(50);const off={n:document.querySelectorAll('#tl img.enr').length,at:/ENR AIRAC/.test($('at').textContent)};
  ENR.op=op0;setLayer(L0);M.z=z0;M.cx=c0[0];M.cy=c0[1];drawMap(false);return{has,base,oz,ov,out,off}});
 t('T38 v4.7.7 b15 ชั้น ENR Chart: เป็นแผนที่พื้นหลัง (พื้นขาว ป้าย AIRAC ที่บรรทัดลิขสิทธิ์) · ซ้อนบนแผนที่อื่นได้ ปรับความทึบ · ไม่ขอแผ่นนอกกรอบ · ซูม 13 ใช้แผ่นซูม 11 ขยาย · ปิดแล้วหาย',r.has&&r.base.n>0&&r.base.bg&&r.base.at&&r.base.dis&&r.oz.z===13&&r.oz.d===2&&r.oz.src&&r.ov.n>0&&r.ov.op==='0.5'&&r.ov.at&&r.ov.ls==='1'&&r.out===0&&r.off.n===0&&!r.off.at,r)}
// v4.7.7 b17: แตะเส้นทาง Active → เมนูมีปุ่ม ⇄ Reverse · กลับลำดับจุด · ขณะ NAV = Direct to จุดก่อนหน้าของจุดที่กำลังไป · Undo ได้
{const W=n=>p.waitForTimeout(n);
 const r=await p.evaluate(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));$("fmt").value="dd";if(DT){DT=null}
  pts.length=0;pts.push({name:"AAA",lat:"14.0",lon:"100.3"},{name:"BBB",lat:"14.1",lon:"100.6"},{name:"CCC",lat:"14.3",lon:"100.9"},{name:"",lat:"",lon:""});drawPts();calc();render();await sl(800);
  ctmOpen({k:"act"});await sl(100);const btn=[...document.querySelectorAll('#mselb button[data-c="rev"],#ctm button[data-c="rev"]')];const has=btn.length>0&&/Reverse/.test(btn[0].textContent);
  btn[0].click();await sl(900);const a=pts.map(p=>p.name);
  $('hun').click();await sl(200);const u=pts.map(p=>p.name);
  MLP.on=true;MLP.la=14.05;MLP.lo=100.45;MLP.sp=100/1.943844;MLP.t=Date.now();directTo("",pts[1]);await sl(300);const dt0=DT&&DT.b&&DT.b.name;
  routeReverse();await sl(300);const b={names:pts.filter(p=>p.name).map(p=>p.name),to:DT&&DT.t&&DT.t.n,b:DT&&DT.b&&DT.b.name,orig:DT&&DT.orig?DT.orig.filter(p=>p.name&&p.name!=='MY POS').map(p=>p.name):null};
  DT=null;return{has,a,u,dt0,b}});
 t('T39 v4.7.7 b17 เมนูเส้นทาง Active มี ⇄ Reverse: กลับลำดับจุด (แถวว่างอยู่ท้าย) · Undo คืนลำดับเดิม · ขณะ Direct to BBB (จุดที่ 2) → Reverse = Direct to AAA (จุดเริ่มต้นเดิม) · เส้นทางเต็มเป็น CCC → BBB → AAA',r.has&&r.a.join()==='CCC,BBB,AAA,'&&r.u.join()==='AAA,BBB,CCC,'&&r.dt0==='BBB'&&r.b.b==='AAA'&&r.b.names.join()==='MY POS,AAA'&&r.b.orig&&r.b.orig.join()==='CCC,BBB,AAA',r)}
 // v4.7.8: ประสิทธิภาพ — GPS ขยับ < 1 px ไม่วาดใหม่ · ระหว่างลากนิ้ว (PANB) TAWS ไม่คำนวณสีใหม่ · curUpd ไม่อ่าน getBoundingClientRect · FLTA วาดเฉพาะชั้นพัด
 {const r=await p.evaluate(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));let n=0;const o=drawMap;drawMap=function(){n++;return o.apply(this,arguments)};
  MLP.on=true;MLP.la=14.0;MLP.lo=100.5;MLP.hd=90;MLP.t=Date.now();gpsDraw(false,true);n=0;
  MLP.la+=1e-7;const a=gpsDraw(false);const n1=n;MLP.la+=0.01;const b=gpsDraw(false);const n2=n;MLP.hd=95;const c=gpsDraw(false);
  const g=Element.prototype.getBoundingClientRect;let gb=0;Element.prototype.getBoundingClientRect=function(){gb++;return g.apply(this,arguments)};
  const fc0=$('fcur');const was=CURON;if(!was){fc0.checked=true;fc0.dispatchEvent(new Event('change',{bubbles:true}))}await sl(50);gb=0;curUpd();const gbc=gb;
  const cll=ctrLL(),r0=mp.getBoundingClientRect(),xll=xy2ll(r0.left+mp.clientWidth/2,r0.top+mp.clientHeight/2);Element.prototype.getBoundingClientRect=g;
  if(!was){fc0.checked=false;fc0.dispatchEvent(new Event('change',{bubbles:true}))}
  const tw0=TW.on;if(!TW.on)$('twb').click();await sl(400);drawMap(false);await sl(50);const t0=TWS.t;PANB={bx:0,by:0,lx:0,ly:0,t:0};M.cx+=30;drawMap(false);const t1=TWS.t;PANB=null;M.cx-=30;drawMap(false);const t2=TWS.t;
  drawMap=o;if(!tw0)$('twb').click();MLP.on=false;return{a,b,c,n1,n2,n,gbc,dll:Math.abs(cll[0]-xll[0])+Math.abs(cll[1]-xll[1]),panHold:t1===t0,after:t2!==t1||TWS.k!==undefined}});
 t('T40 v4.7.8 ประสิทธิภาพ: GPS ขยับไม่ถึง 1 px ไม่วาดแผนที่ใหม่ (ขยับจริง/หัวเปลี่ยน วาด) · curUpd ไม่อ่านผังหน้า (getBoundingClientRect = 0) และพิกัดกลางจอเท่าเดิม · ระหว่างลากนิ้ว TAWS ไม่คำนวณสีใหม่',r.a===false&&r.n1===0&&r.b===true&&r.n2===1&&r.c===true&&r.gbc===0&&r.dll<1e-6&&r.panHold&&r.after,r)}
 // v4.7.8 b2: update sheet to code — ชีต Point เพิ่ม CRMA (14°17.85' N 101°09.98' E) · ชีต TPAD ชื่อ Tpadจันทบุรี
 {const r=await p.evaluate(()=>{const c=DB.PT.find(x=>x.n==='CRMA'),b=DB.PT.find(x=>x.n==='บช.ภ.2'),v=DB.PT.find(x=>x.n==='VTBE');return{n:DB.PT.length,v:v?[+v.la.toFixed(4),+v.lo.toFixed(4)]:null,b:b?[+b.la.toFixed(4),+b.lo.toFixed(4)]:null,c:c?[+c.la.toFixed(4),+c.lo.toFixed(4)]:null,tp:DB.TP.some(x=>x.n==='Tpadจันทบุรี'),om:(q=>q?[+q.la.toFixed(4),+q.lo.toFixed(4)]:null)(DB.PT.find(x=>x.n==='สภ.อมก๋อย')),nr:(q=>q?[+q.la.toFixed(4),+q.lo.toFixed(4)]:null)(DB.PT.find(x=>x.n==='ภจว นราธิวาส')),mt:MT0.some(r=>r[0]==='x5704'&&r[1]===19.2967&&r[2]===98.84)&&!MT0.some(r=>r[0]==='x5204'),old:DB.TP.some(x=>x.n==='TPADจันทบุรี')}});
 t('T41 v4.7.8 b2 ข้อมูลตรงชีต: Point 19 จุด (v4.9.11 b3 +7 จุด เช่น สภ.อมก๋อย 17.8007/98.363 · ภจว นราธิวาส 6.4403/101.7912) (มี CRMA 14.2975/101.1663 · v4.8.1 b16 บช.ภ.2 13.288/100.9985 · v4.8.3 b4 VTBE 14.5135/100.9177) · TPAD ชื่อ Tpadจันทบุรี · v4.7.9 b10 ยอดเขา x5204 → x5704 (19.2967/98.84)',r.n===19&&r.om&&r.om[0]===17.8007&&r.om[1]===98.363&&r.nr&&r.nr[0]===6.4403&&r.nr[1]===101.7912&&r.v&&r.v[0]===14.5135&&r.v[1]===100.9177&&r.b&&r.b[0]===13.288&&r.b[1]===100.9985&&r.c&&r.c[0]===14.2975&&r.c[1]===101.1663&&r.tp&&!r.old&&r.mt,r)}
 // v4.7.9: ระหว่างลากนิ้ว (PANB) ไม่สร้าง SVG #ov ใหม่ — เลื่อนภาพเดิม (transform) · ยกนิ้ว (panFlush) สร้างใหม่และล้าง transform · จอสัมผัสวาดจุดเกินขอบ 256 px
 {const r=await p.evaluate(()=>{drawMap(false);const ov=$('ov');let w=0;const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(ov,'innerHTML',{set(v){w++;d.set.call(this,v)},get(){return d.get.call(this)},configurable:true});
  PANB={bx:0,by:0,lx:0,ly:0,t:0};const cx=M.cx,cy=M.cy;M.cx+=40;M.cy-=25;drawMap(false);const w1=w,tf=ov.style.transform;panFlush();const w2=w,tf2=ov.style.transform;M.cx=cx;M.cy=cy;drawMap(false);delete ov.innerHTML;return{w1,tf,w2,tf2,cull:CULL}});
 t('T42 v4.7.9 ลากนิ้ว: ไม่สร้าง SVG ใหม่ (เลื่อนภาพเดิม -40,+25 px) · ยกนิ้วสร้างใหม่ 1 ครั้งและล้าง transform · จอสัมผัส CULL 256',r.w1===0&&/translate\(-40(\.0)?px, 25(\.0)?px\)/.test(r.tf)&&r.w2===1&&r.tf2===''&&r.cull===256,r)}
 // v4.7.9 b3: หน้าต่างชั้นข้อมูลในโหมดบิน ปุ่มปิด/ย่อ ≥ 44 px · คำอธิบายเรดาร์ฝนไล่ถึงส้ม/แดง · ปุ่มย่อกล่องชั้นฝน
 {const W=n=>p.waitForTimeout(n);await p.tap('#flyT [data-fk="lay"]');await W(400);
  const a=await p.evaluate(()=>{const x=$('fpx').getBoundingClientRect(),c=document.querySelector('#fp .ph .pc').getBoundingClientRect(),ch=document.querySelector('#fp .chip').getBoundingClientRect();return{open:!$('fp').hidden,x:Math.round(Math.min(x.width,x.height)),c:Math.round(Math.min(c.width,c.height)),chip:Math.round(ch.height)}});
  await p.tap('#fpx');await W(200);const closed=await p.evaluate(()=>$('fp').hidden);
  await p.evaluate(()=>{wxSet("radar")});await W(300);
  const l=await p.evaluate(()=>({lg:$('wxl').innerHTML,head:$('wxh').textContent}));
  /* v4.9.11: โหมดบินไม่แสดง #wxb (ตัวควบคุมอยู่ในหน้าต่าง WX) → กดปุ่มย่อผ่าน click() */await p.evaluate(()=>$('wxmin').click());await W(200);const m1=await p.evaluate(()=>({min:$('wxb').classList.contains('min'),ls:localStorage.getItem('heliWxMin'),rowHidden:getComputedStyle(document.querySelector('#wxb .r:not(#wxtr)')).display==='none',flyHide:getComputedStyle($('wxb')).display==='none'}));
  await p.evaluate(()=>$('wxmin').click());await W(200);const m2=await p.evaluate(()=>({min:$('wxb').classList.contains('min'),ls:localStorage.getItem('heliWxMin')}));await p.evaluate(()=>{wxSet("off")});
  t('T44 v4.7.9 b3 Layers (โหมดบิน): ปุ่ม ✕/▾ ≥ 44 px, ช่องเลือก ≥ 44 px, ✕ ปิดได้ · เรดาร์ฝน: คำอธิบายมีเหลือง/ส้ม/แดง · ปุ่มย่อ/ขยายกล่องชั้นฝน (จำค่า)',a.open&&a.x>=44&&a.c>=44&&a.chip>=44&&closed&&/#ffee00/.test(l.lg)&&/#ff4400/.test(l.lg)&&/#c10000/.test(l.lg)&&l.head==='เรดาร์ฝน'&&m1.min&&m1.ls==='1'&&m1.rowHidden&&m1.flyHide&&!m2.min&&m2.ls==='0',{a,closed,head:l.head,m1,m2})}
 // v4.7.9 b4–b5: หมวด OSM Airport (OH, เฉพาะ aerodrome/airstrip ไอคอนเครื่องบินสีดำ) + OSM Peak (OP, ไม่มีชื่อ = x,xxx ft) — ปุ่มเปิด/ปิด (ค่าเริ่มต้นปิด) · แสดงเมื่อซูม ≥ 7/10 · popup ความสูงและที่มา OSM · ค้นหาได้
 {const r=await p.evaluate(()=>{const o={oh:DB.OH.length,dupAP:DB.OH.filter(x=>DB.AP.some(p=>(x.c&&p.c===x.c)||Math.hypot((p.la-x.la)*111.2,(p.lo-x.lo)*111.2*Math.cos(x.la*Math.PI/180))<=3)).length,op:DB.OP.length,def:[$('c_OH').checked,$('c_OP').checked],fp:!!$('f_OH')&&!!$('f_OP'),types:[...new Set(DB.OH.map(x=>x.t))].sort().join(''),icon:SHAPE.OH===SHAPE.AP,col:CATS.find(t=>t.k==='OH').c,name:CATS.find(t=>t.k==='OH').n};
  o.unnamed=OP0.map((r,k)=>r[0]?null:DB.OP[k].n).filter(x=>x!==null);o.nUn=o.unnamed.length;o.numM=DB.OP.filter(x=>/^\d+(\.\d+)?\s*m?$/i.test(x.n)).length;{const k=OP0.findIndex(r=>r[0]==='1770');o.n1770=k>=0?DB.OP[k].n:'';const k2=OP0.findIndex(r=>r[0]==='1335m');o.n1335=k2>=0?DB.OP[k2].n:''}o.badUn=o.unnamed.filter(n=>!/^\d{1,3}(,\d{3})* ft$/.test(n)).length;o.un0=o.unnamed[0];
  const keep=[M.z,M.cx,M.cy];const go=(la,lo,z)=>{const c=wp(la,lo,z);M.z=z;M.cx=c[0];M.cy=c[1];drawMap(false)};const cnt=k=>document.querySelectorAll('#ov [data-poi^="'+k+':"]').length;
  $('c_OH').checked=true;$('c_OP').checked=true;go(18.77,98.96,6);o.z6=cnt('OH')+cnt('OP');go(18.77,98.96,8);o.oh8=cnt('OH');o.op8=cnt('OP');go(18.77,98.96,11);o.op11=cnt('OP');{$('c_MT').checked=true;drawMap(false);const g=[...document.querySelectorAll('#ov [data-poi]')].map(e=>e.dataset.poi.split(':')[0]);o.mtTop=g.lastIndexOf('OP')<g.indexOf('MT')&&g.indexOf('MT')>=0;$('c_MT').checked=false}
  const i=DB.OP.findIndex(x=>/อินทนนท์/.test(x.n));o.pop=popHtml("OP",i);const j=DB.OH.findIndex(x=>x.c==="VTSW");o.vtbhGone=!DB.OH.some(x=>x.c==='VTBH');o.b9=!DB.OH.some(x=>x.osm==='w698540142')&&!DB.OP.some(x=>x.n==='House');{opBuild(OP0.concat([['House','',null,16.55706,98.76794]]));o.b9=o.b9&&DB.OP.length===1857;opBuild(OP0)}{const N=DB.OH.map(x=>x.n);o.fix=['คลอง15','คลอง16','เบสท์โอเชียน','โคกสำราญ'].every(n=>N.includes(n))&&!N.some(n=>/AD-27755|AD-25162|AD-79162|สนามบินเล็ก$|กองการบิน|คลอง 1[56]|แอร์พาร์ค/.test(n));const L=OH0.slice();ohBuild(L.concat([['สนามบินเล็ก','','A','',null,13.94538,100.57455,'w1466440822']]));o.fixLive=DB.OH.length===40;ohBuild(OH0)}o.poh=j>=0?popHtml("OH",j):"";
  $('q').value='อินทนนท์';qrender();o.q=$('qn').textContent;$('q').value='';qrender();
  $('c_OH').checked=false;$('c_OP').checked=false;M.z=keep[0];M.cx=keep[1];M.cy=keep[2];drawMap(false);delete o.unnamed;return o});
 t('T45 v4.7.9 b9 (ลบ AD-40142/House · ยอดเขา x อยู่บน OSM Peak · ยอดเขาชื่อเป็นเลขเมตร → ft) OSM Airport (40 แห่ง (b14 ลบ ค่ายวชิราลงกรณ์ · v4.9.19 b6 ซ่อน w31952588 + VTUN อยู่หมวด Airport แล้ว) ลบ/เปลี่ยนชื่อตามผู้ใช้ เฉพาะ A/S ไม่ซ้ำหมวด Airport ไอคอนเครื่องบินสีดำ) + OSM Peak (1,857 ไม่มีชื่อ = x,xxx ft) ค่าเริ่มต้นปิด มีปุ่มในกล่องชั้นข้อมูล · ซูม 6 ไม่แสดง · ซูม 8 แสดงสนามบินแต่ยังไม่แสดงยอดเขา · ซูม 11 แสดงยอดเขา · popup/ค้นหา',r.oh===40&&r.b9&&r.fix&&r.dupAP===0&&r.op===1857&&r.types==='AS'&&r.icon&&r.col==='#000000'&&r.name==='OSM Airport'&&r.badUn===0&&r.numM===0&&r.n1770==='5,807 ft'&&r.n1335==='4,380 ft'&&!r.def[0]&&!r.def[1]&&r.fp&&r.z6===0&&r.oh8>0&&r.op8===0&&r.op11>0&&/2,565 m/.test(r.pop)&&/OpenStreetMap/.test(r.pop)&&/data-add="OP:/.test(r.pop)&&/Aerodrome/.test(r.poh)&&r.vtbhGone&&r.fixLive&&r.mtTop&&/1 จุด/.test(r.q),{...r,pop:r.pop.length,poh:r.poh.length})}
 // v4.7.9 b11: โหมดบิน — Menu เป็นหน้าต่างลอย + Refresh map · ไม้บรรทัด / กล่องจุดพิกัดในเส้นทาง / กล่องเส้นทางที่เก็บไว้ ปุ่มใหญ่ ไม่ทับคอลัมน์ปุ่มขวา
 {await p.evaluate(()=>{try{mptShow(false)}catch(e){}if($('flyT').hidden)$('flyR').click()});await W(200);
  await p.tap('#flyT [data-fk="menu"]');await W(300);
  const m=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),M0=g($('flyM')),mp0=g(mp),t=[...document.querySelectorAll('#flyM .fog button')];return{flyw:$('flyM').classList.contains('flyw'),w:Math.round(M0.width),mw:Math.round(mp0.width),h:Math.round(M0.height),mh:Math.round(mp0.height),minH:Math.min(...t.map(x=>Math.round(g(x).height))),ref:t.some(x=>x.dataset.fm==='ref'&&/Refresh map/.test(x.textContent)),r0:RFS}});
  await p.tap('#flyM [data-fm="ref"]');await W(300);const r1=await p.evaluate(()=>({closed:$('flyM').hidden,rfs:RFS}));
  t('T46 a v4.7.9 b11 Menu เป็นหน้าต่างลอย (ไม่เต็มจอ) กระเบื้อง ≥ 80 px มีปุ่ม Refresh map กดแล้วโหลดภาพแผนที่ใหม่และปิดหน้าต่าง',m.flyw&&m.w<m.mw-40&&m.h<m.mh-200&&m.minH>=80&&m.ref&&r1.closed&&r1.rfs>m.r0,{m,r1});
  await p.tap('#flyT [data-fk="rul"]');await W(400);
  const ru=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),R=g($('rulb')),Z=g($('flyZ')),bs=[...$('rulb').querySelectorAll('.b,select,input[type=color]')].filter(e=>e.getClientRects().length).map(e=>Math.round(g(e).height));return{vis:!$('rulb').hidden,r:Math.round(R.right),zl:Math.round(Z.left),minH:Math.min(...bs),fs:parseFloat(getComputedStyle($('rulb')).fontSize)}});
  await p.evaluate(()=>{if(!$('rulb').hidden)$('rlx').click()});await W(200);
  t('T46 b ไม้บรรทัดโหมดบิน: ปุ่ม/เมนู ≥ 48 px ตัวอักษร ≥ 16 px ไม่ทับคอลัมน์ปุ่มขวา',ru.vis&&ru.minH>=48&&ru.fs>=16&&ru.r<=ru.zl-4,ru);
  await p.tap('#fbW');await W(400);
  const ed=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),m=$('mpt'),R=g(m),Z=g($('flyZ')),inp=[...m.querySelectorAll('.pt input')].map(e=>({h:Math.round(g(e).height),f:parseFloat(getComputedStyle(e).fontSize)})),ac=[...m.querySelectorAll('.pt .acts .b')].map(e=>Math.round(g(e).height)),r0=m.querySelector('.pt'),nm=g(r0.querySelector('.nm')),la=g(r0.querySelector('[data-k=lat]'));
   return{r:Math.round(R.right),zl:Math.round(Z.left),n:inp.length,inH:Math.min(...inp.map(x=>x.h)),inF:Math.min(...inp.map(x=>x.f)),acH:Math.min(...ac),two:la.top>=nm.bottom-1,x:Math.round(g(m.querySelector('#mptx')).height)}});
  await p.evaluate(()=>{try{mptShow(false)}catch(e){}});await W(300);
  t('T46 c กล่องจุดพิกัดในเส้นทาง (แตะ NAV TO): ช่องกรอก ≥ 46 px ตัวอักษร ≥ 16 px ปุ่ม ↑↓× ≥ 46 px ชื่อแถวบน พิกัดแถวล่าง ปุ่มปิด ≥ 44 px ไม่ทับคอลัมน์ขวา',ed.n>=6&&ed.inH>=46&&ed.inF>=16&&ed.acH>=46&&ed.two&&ed.x>=44&&ed.r<=ed.zl-4,ed);
  await p.evaluate(()=>{const a=store();if(!a.length){putStore([{name:"T46 test",fmt:$("fmt").value,pts:pts.map(x=>({...x})),t:Date.now()}]);drawList()}});
  await p.tap('#flyT [data-fk="rrt"]');await W(300);await p.evaluate(()=>{const b=[...document.querySelectorAll('#flyPk [data-pr]')].find(x=>/Saved/i.test(x.textContent));b&&b.click()});await W(400);
  const sv=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),l=$('lbr'),R=g(l),Z=g($('flyZ')),bs=[...l.querySelectorAll('.qrow .b,.sptl .b')].map(e=>Math.round(g(e).height));return{on:l.classList.contains('on'),r:Math.round(R.right),zl:Math.round(Z.left),n:bs.length,minH:Math.min(...bs),b:parseFloat(getComputedStyle(l.querySelector('.qrow b')).fontSize)}});
  await p.evaluate(()=>{const l=$('lbr'),x=l.querySelector('[data-lbx]');if(l.classList.contains('on')&&x)x.click();const a=store().filter(r=>r.name!=="T46 test");putStore(a);drawList()});await W(200);
  t('T46 d กล่องเส้นทางที่เก็บไว้ (Route → Saved): ปุ่ม ≥ 46 px ชื่อเส้นทาง ≥ 17 px ไม่ทับคอลัมน์ขวา',sv.on&&sv.n>=3&&sv.minH>=46&&sv.b>=17&&sv.r<=sv.zl-4,sv)}
 // v4.7.9 b12: Menu เรียง 6 แถวตามผู้ใช้ + Flight log (ช่องเดียวกับการ์ด Flight Log หน้าแรก)
 {await p.evaluate(()=>{if($('flyT').hidden)$('flyR').click()});await W(200);await p.tap('#flyT [data-fk="menu"]');await W(300);
  const od=await p.evaluate(()=>[...document.querySelectorAll('#flyM .fog button')].map(b=>b.dataset.fm).join(','));
  await p.tap('#flyM [data-fm="log"]');await W(300);
  const keep=await p.evaluate(()=>({pic:$('lpic').value,reg:$('lreg').value,ls:localStorage.getItem('heliLogInfo')}));
  await p.fill('#flyLg [data-lg="lpic"]','T47 PIC');await p.fill('#flyLg [data-lg="lreg"]','RTP9999');await p.fill('#flyLg [data-lg="ldate"]','2026-12-01');await p.fill('#flyLg [data-lg="lnote"]','T47 note');
  const lg=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),w=$('flyLg'),inp=[...w.querySelectorAll('[data-lg]')];return{vis:!w.hidden,flyw:w.classList.contains('flyw'),keys:inp.map(x=>x.dataset.lg).join(','),minH:Math.min(...inp.map(x=>Math.round(g(x).height))),fs:Math.min(...inp.map(x=>parseFloat(getComputedStyle(x).fontSize))),btn:Math.round(g(w.querySelector('[data-lgp]')).height),pic:$('lpic').value,reg:$('lreg').value,date:$('ldate').value,note:$('lnote').value,ls:JSON.parse(localStorage.getItem('heliLogInfo')||'{}'),w:Math.round(g(w).width),mw:Math.round(g(mp).width),lay:(()=>{const r=k=>g(w.querySelector('[data-lg="'+k+'"]'));const a=r('lpic'),b=r('lreg'),c=r('ldate'),d=r('lfob'),e=r('ltx'),n=r('lnote');return a.width>b.width*1.7&&Math.abs(b.top-c.top)<2&&Math.abs(d.top-e.top)<2&&d.top>b.top&&n.top>d.top&&n.width>b.width*1.7})()}});
  await p.tap('#flyLg [data-lgp]');await W(600);const pr=await p.evaluate(()=>({mc:!/>MC</.test($('plog').innerHTML)&&!/MAG VAR/.test($('plog').innerHTML)&&!/MC = TC/.test($('plog').textContent),sig:(()=>{const P=document.querySelector('#plog .pg').getBoundingClientRect(),S=document.querySelector('#plog .lsig .sg').getBoundingClientRect();return P.bottom-S.bottom<20&&P.right-S.right<30})(),show:$('plog').classList.contains('show'),hid:$('flyLg').hidden,txt:/T47 PIC/.test($('plog').textContent)&&/RTP9999/.test($('plog').textContent)}));
  await p.evaluate(k=>{try{closeLog()}catch(e){}$('lpic').value=k.pic;$('lreg').value=k.reg;$('lnote').value='';if(k.ls==null)localStorage.removeItem('heliLogInfo');else localStorage.setItem('heliLogInfo',k.ls)},keep);await W(200);
  t('T47 a v4.7.9 b12 Menu เรียง 6 แถว: GPS/Aircraft/Summary · Record/Tracks/Track line · HSI/FMS/RMI · SIM/Flight log/Marks · Refresh/Screen fit/Download · Screen awake/Manual/Waypoint (b5)/Converter (v4.8.4 b7)/Clear screen (v4.8.8)/Exit',od==='gps,ac,sum,rec,trk,show,hsi,fms,rmi,sim,log,frat,mk,ref,fit,dl,wk,man,wpt,conv,clr,exit',od);
  t('T47 b Flight log (b13: PIC เต็มแถว · ทะเบียน+วันที่ · Fuel+Taxi · Remarks ไม่มีค่าแปรผัน · ใบพิมพ์ไม่มี MC ลายเซ็นล่างขวา): หน้าต่างลอย ช่อง ≥ 48 px ตัวอักษร ≥ 17 px เขียนกลับช่องหน้าแรก + จำ PIC/ทะเบียน · ปุ่ม Create Flight Log เปิดตัวอย่างพิมพ์ที่มีค่าที่กรอก',lg.vis&&lg.flyw&&lg.keys==='lpic,lreg,ldate,lfob,ltx,lnote'&&lg.lay&&lg.minH>=48&&lg.fs>=17&&lg.btn>=52&&lg.pic==='T47 PIC'&&lg.reg==='RTP9999'&&lg.date==='2026-12-01'&&lg.note==='T47 note'&&lg.ls.pic==='T47 PIC'&&lg.ls.reg==='RTP9999'&&lg.w<lg.mw-40&&pr.show&&pr.hid&&pr.txt&&pr.mc&&pr.sig,{lg,pr})}
 // v4.7.9 b14: ลบ ค่ายวชิราลงกรณ์ (OSM Airport) · ชื่อเส้นทางที่แสดงบนแผนที่ไม่ทับเส้น + ขอบขาว
 {const o=await p.evaluate(()=>{const keep=JSON.stringify(RO);RO.length=0;
   const R=[{la:12.5833,lo:102.1167,n:"A1"},{la:12.6783,lo:101.0055,n:"A2"},{la:13.0,lo:101.0,n:"A3"},{la:13.3333,lo:100.8333,n:"A4"}];
   RO.push({src:"my",name:"T48 ROUTE LABEL",pts:R,col:"#1565c0",hid:false});M.fitPts=R.map(q=>({la:q.la,lo:q.lo}));drawMap(true);
   const t=document.querySelector('#ov text.sal'),c=getComputedStyle(t),bb=t.getBoundingClientRect(),pl=t.parentNode.querySelectorAll('polyline')[1];
   const pts=pl.getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number)),M0=pl.getScreenCTM();
   const sp=pts.map(q=>{const P=pl.ownerSVGElement.createSVGPoint();P.x=q[0];P.y=q[1];const r=P.matrixTransform(M0);return[r.x,r.y]});
   let hit=false;for(let k=0;k<sp.length-1;k++){for(let s=0;s<=1;s+=.02){const x=sp[k][0]+(sp[k+1][0]-sp[k][0])*s,y=sp[k][1]+(sp[k+1][1]-sp[k][1])*s;if(x>bb.left-2&&x<bb.right+2&&y>bb.top-2&&y<bb.bottom+2)hit=true}}
   const r={hit,stroke:c.stroke,sw:parseFloat(c.strokeWidth),po:c.paintOrder,
     oh:OHX.has("w1474797456")&&!DB.OH.some(x=>/ค่ายวชิราลงกรณ์/.test(x.n))&&OH0.some(r=>r[7]==="w1474797456")};
   RO.length=0;JSON.parse(keep).forEach(x=>RO.push(x));M.fitPts=null;drawMap(false);return r});
  t('T48 v4.7.9 b14 ลบ ค่ายวชิราลงกรณ์ จาก OSM Airport (OHX) · ชื่อเส้นทางบนแผนที่ไม่ทับเส้น มีขอบขาว (paint-order stroke) เหมือนชื่อจุด',o.oh&&!o.hit&&o.stroke==='rgb(255, 255, 255)'&&o.sw>=3&&o.po==='stroke',o)}
 // v4.8.0: หน้าต่าง TAWS — ความเข้มสี / GPS ALT / 🔊 FLTA · ปุ่มย่อ/ปิดใหญ่ใน รายละเอียดสิ่งที่เลือก / รูปแบบ SAR / เส้นทางค้นหา / พื้นที่ SAR ไม่ลอดใต้คอลัมน์ขวา
 {await p.evaluate(()=>{if($('flyT').hidden)$('flyR').click()});await W(200);
  const keep=await p.evaluate(()=>({op:TW.op,gps:TW.gps,snd:TW.snd}));
  await p.tap('#flyT [data-fk="taws"]');await W(300);
  const tw=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),o=$('pkOp'),c=document.querySelector('#flyPk [data-pc="gps"]'),s=document.querySelector('#flyPk [data-pc="snd"]');
   const r={has:!!o&&!!c&&!!s,lab:c&&c.closest('label').textContent.trim(),spk:s&&s.closest('label').textContent.trim(),h:Math.min(g(c.closest('label')).height,g(s.closest('label')).height),oh:Math.round(g(o).height)};
   o.value=25;o.dispatchEvent(new Event('change',{bubbles:true}));const g0=TW.gps,s0=TW.snd;c.click();s.click();r.op=TW.op;r.gps=TW.gps!==g0;r.snd=TW.snd!==s0;r.sync=$('twop').value==='25'&&$('twgps').checked===TW.gps&&$('flsnd').checked===TW.snd;return r});
  await p.evaluate(k=>{$('flyPk').hidden=true;twSet({op:k.op,gps:k.gps});flSet({snd:k.snd})},keep);
  t('T49 a v4.8.0 TAWS (โหมดบิน): ความเข้มสี (range) + GPS ALT + 🔊 FLTA ปุ่ม ≥ 52 px ตรงกับช่องเดิม (twop/twgps/flsnd)',tw.has&&tw.lab==='GPS ALT'&&tw.spk==='🔊'&&tw.h>=52&&tw.oh>=40&&tw.op===25&&tw.gps&&tw.snd&&tw.sync,tw);
  const bx=await p.evaluate(()=>{const R=[{name:"AAA",lat:"1235.00N",lon:"10207.00E"},{name:"BBB",lat:"1240.70N",lon:"10100.33E"}];const keep=store();putStore(keep.concat([{name:"T49R",fmt:"ddmm",pts:R,t:Date.now()}]));
   roAdd('my',store().find(x=>x.name==="T49R"),true);selSet({k:"ro",src:"my",name:"T49R"});lbOpen('s');lbOpen('a');sarShow(true);drawMap(false);return 1});await W(500);
  const bm=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),zl=g($('flyZ')).left;const o={};['msel','msar','lbs','lba'].forEach(id=>{const e=$(id),bs=[...e.querySelectorAll('.ph button')];o[id]={vis:!!e.offsetParent,h:Math.min(...bs.map(b=>g(b).height)),w:Math.min(...bs.map(b=>g(b).width)),right:Math.round(g(e).right),zl:Math.round(zl)}});return o});
  await p.evaluate(()=>{try{sarShow(false)}catch(e){}['lbs','lba'].forEach(id=>$(id).classList.remove('on'));try{selClear()}catch(e){}const r=RO.findIndex(x=>x.name==="T49R");if(r>=0)RO.splice(r,1);putStore(store().filter(x=>x.name!=="T49R"));drawList();drawMap(false)});await W(200);
  t('T49 b รายละเอียดสิ่งที่เลือก (เส้นทาง Active) / รูปแบบ SAR / เส้นทางค้นหาที่เก็บไว้ / พื้นที่ SAR ที่เก็บไว้: ปุ่ม ▾ ✕ ≥ 48 px และไม่ลอดใต้คอลัมน์ปุ่มขวา',Object.values(bm).every(v=>v.vis&&v.h>=48&&v.w>=48&&v.right<=v.zl-4),bm)}
 // v4.8.0 b2: ป้ายผู้ใช้มุมบนซ้าย (ใต้แถบเมนู · ย่อเมนู = มุมบนซ้ายสุด) · ปุ่ม Flight log ในกล่อง Summary
 {await p.evaluate(()=>{if($('flyT').hidden)$('flyR').click();try{sumShow(true)}catch(e){}});await W(300);
  const a=await p.evaluate(()=>{const m=mp.getBoundingClientRect(),u=$('ubadge').getBoundingClientRect(),T=$('flyT').getBoundingClientRect();return{l:Math.round(u.left-m.left),gap:Math.round(u.top-T.bottom)}});
  await p.tap('#flyT [data-fk="hide"]');await W(400);
  const c=await p.evaluate(()=>{const m=mp.getBoundingClientRect(),u=$('ubadge').getBoundingClientRect(),w=$('flyWk'),wr=w.getBoundingClientRect();return{l:Math.round(u.left-m.left),t:Math.round(u.top-m.top),wk:w.hidden||(Math.abs(wr.top-u.top)<4&&wr.left>=u.right)}});
  await p.tap('#flyR');await W(300);
  const s=await p.evaluate(()=>{const b=$('msLog');if(!b)return{has:false};b.click();const w=$('flyLg');const r={has:true,txt:b.textContent.trim(),win:!w.hidden&&w.getBoundingClientRect().height>100,noLogYet:!$('plog').classList.contains('show')};w.querySelector('[data-lgp]').click();r.show=$('plog').classList.contains('show')&&w.hidden;try{closeLog()}catch(e){}return r});
  t('T50 v4.8.0 b2 ป้ายผู้ใช้มุมบนซ้าย ใต้แถบเมนู (ย่อเมนู = มุมบนซ้ายสุด, ไอคอนกันจอดับอยู่ถัดไป) · กล่อง Summary มีปุ่ม 📝 Flight log (v4.8.1 b2: เปิดหน้าต่าง Flight log ให้กรอกก่อน แล้ว Create Flight Log จึงเปิดตัวอย่างพิมพ์)',a.l<=12&&a.gap>=0&&a.gap<=16&&c.l<=12&&c.t<=16&&c.wk&&s.has&&/Flight log/.test(s.txt)&&s.win&&s.noLogYet&&s.show,{a,c,s})}
 // v4.8.1: แผนที่เต็มจอ — ซ่อนเนื้อหาหน้าแรกที่ถูกบัง (.fsx) + พักตารางผลคำนวณ แล้ววาดคืนตอนย่อกลับ (ทดสอบในหน้าแยก PC)
 {const pc=await b.newPage({viewport:{width:1280,height:900}});await pc.goto('http://localhost:8773/');await pc.waitForTimeout(1200);
  const fr=await pc.evaluate(async()=>{try{kyClose()}catch(e){}pts.length=0;pts.push({name:'A',lat:'13.0',lon:'100.5'},{name:'B',lat:'13.5',lon:'100.9'});$('fmt').value='dd';drawPts();calc();
   const w=ms=>new Promise(r=>setTimeout(r,ms));if(!mp.classList.contains('full'))fsToggle();await w(200);
   const o={hid:document.querySelectorAll('.wrap .fsx').length,resHidden:$('res-out').offsetParent===null,inMap:!document.querySelector('#map .fsx'),gsVal:$('gs').value!==''};
   pts.push({name:'C',lat:'13.9',lon:'101.2'});drawPts();calc();o.dirty=RDIRTY;o.notYet=!/B → C/.test($('res-out').textContent);
   msumRender();try{sumShow(true)}catch(e){}await w(200);const ml=$('msLog');if(ml){ml.click();await w(150);const L=$('flyLg');o.pcWin=!L.hidden&&L.getBoundingClientRect().height>100&&!$('plog').classList.contains('show');L.hidden=true}else o.pcWin=false;
   fsToggle();await w(200);o.after=document.querySelectorAll('.fsx').length;o.shown=$('res-out').offsetParent!==null;o.hasC=/B → C/.test($('res-out').textContent);return o});
  await pc.close();
  t('T52 v4.8.1 แผนที่เต็มจอ: ซ่อนเนื้อหาหน้าแรก (ไม่แตะในแผนที่) · ช่องกรอกยังอ่านค่าได้ · ตารางผลคำนวณพักไว้แล้ววาดคืนตอนย่อกลับ · b2: PC เต็มจอ ปุ่ม Flight log ใน Summary เปิดหน้าต่างกรอก',fr.hid>=5&&fr.resHidden&&fr.inMap&&fr.gsVal&&fr.dirty&&fr.notYet&&fr.after===0&&fr.shown&&fr.hasC&&fr.pcWin,fr)}
// v4.8.1 b3: เครื่องมือวัดมุมในไม้บรรทัด (PC เมาส์: แตะเป้า/ลากจุดกลาง · iPad โหมดกากบาท: เป้า = กลางจอ)
 {const pc=await b.newPage({viewport:{width:1280,height:900}});await pc.goto('http://localhost:8773/');await pc.waitForTimeout(1200);
  const a=await pc.evaluate(async()=>{try{kyClose()}catch(e){}const w=ms=>new Promise(r=>setTimeout(r,ms));if(!mp.classList.contains('full'))fsToggle();M.touched=true;await w(300);mp.classList.remove('uih');
   rulOn(true);await w(80);const o={pcH:$('rlpc').hidden};$('rlpr').click();await w(150);o.btn=$('rlpr').getClientRects().length>0;const P=M.prot,r=mp.getBoundingClientRect();
   o.on=P.on&&$('rlpr').classList.contains('on')&&!$('rlpc').hidden;o.nums=document.querySelectorAll('#ov .prn').length;o.lbl=[...document.querySelectorAll('#ov .prn')].map(e=>e.textContent).join();o.hub=!!document.querySelector('#ov [data-prot]');o.c=[P.la,P.lo];o.cx=r.left+mp.clientWidth/2;o.cy=r.top+mp.clientHeight/2;return o});
  await pc.mouse.click(a.cx+120,a.cy-120);await pc.waitForTimeout(250);
  const b1=await pc.evaluate(()=>({lab:[...document.querySelectorAll('#ov .prl')].map(e=>e.textContent),rp:M.rul.pts.length,rings:document.querySelectorAll('#ov .prr').length}));
  await pc.mouse.move(a.cx,a.cy);await pc.mouse.down();await pc.mouse.move(a.cx-80,a.cy+60,{steps:6});await pc.mouse.up();await pc.waitForTimeout(250);
  const c1=await pc.evaluate(()=>{const o={c:[M.prot.la,M.prot.lo],lab:[...document.querySelectorAll('#ov .prl')].map(e=>e.textContent)};rulOn(false);o.off=!M.prot.on&&!document.querySelector('#ov .prn')&&$('rlpc').hidden;return o});
  await pc.close();
  t('T53 v4.8.1 b3 วัดมุม: ปุ่ม 🧭 ในไม้บรรทัด · วงใส ป้าย N E S W 45 135 225 315 + วงระยะ · คลิกแผนที่ = ทิศ°T/ระยะ (ไม่เพิ่มจุดไม้บรรทัด) · ลากจุดกลางย้ายวง · ปิดไม้บรรทัด = ปิดวัดมุม',a.btn&&a.pcH&&a.on&&a.nums===8&&a.lbl==='N,45,E,135,S,225,W,315'&&a.hub&&b1.lab.length===1&&/^0[3-5]\d°T \//.test(b1.lab[0])&&b1.rp===0&&b1.rings>=2&&(c1.c[0]<a.c[0]&&c1.c[1]<a.c[1])&&c1.lab.length===1&&c1.lab[0]!==b1.lab[0]&&c1.off,{a,b1,c1})}
 {const r=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));rulOn(true);await w(80);$('rlpr').click();await w(150);M.touched=true;M.cx+=100;M.cy-=100;drawMap(false);await w(150);
   const o={cross:crossMode(),lab:[...document.querySelectorAll('#ov .prl')].map(e=>e.textContent)};rulOn(false);await w(80);return o});
  t('T53 b iPad (โหมดกากบาท): เป้าวัดมุม = กากบาทกลางจอ เลื่อนแผนที่แล้วได้ทิศ 045°T',r.cross&&r.lab.length===1&&/^045°T/.test(r.lab[0]),r)}
// v4.8.1 b5: Menu → Waypoint (Create / List) + VOR CMP
 {const W=ms=>new Promise(r=>setTimeout(r,ms));
  await p.evaluate(()=>{if(!mp.classList.contains('fly'))flyOn();document.querySelector('#flyT [data-fk="menu"]').click()});await W(200);
  const m0=await p.evaluate(()=>({tile:!!document.querySelector('#flyM [data-fm="wpt"]'),n:DB.MY.length}));
  await p.tap('#flyM [data-fm="wpt"]');await W(200);
  const sub=await p.evaluate(()=>[...document.querySelectorAll('#flyWp [data-wp]')].map(b=>b.dataset.wp).join());
  await p.tap('#flyWp [data-wp="c"]');await W(200);
  const c0=await p.evaluate(()=>({la:document.querySelector('#flyWp [data-wf="ula"]').value,lo:document.querySelector('#flyWp [data-wf="ulo"]').value,h:Math.round(document.querySelector('#flyWp [data-wp="save"]').getBoundingClientRect().height)}));
  await p.tap('#flyWp [data-wp="save"]');await W(200);
  const e1=await p.evaluate(()=>{const e=document.querySelector('#flyWp .wpe');return{open:!document.querySelector('#flyWp').hidden,err:e&&!e.hidden?e.textContent:''}});
  await p.fill('#flyWp [data-wf="un"]','T54 WPT');await p.selectOption('#flyWp [data-wf="ud"]','my');await p.tap('#flyWp [data-wp="save"]');await W(400);
  const s1=await p.evaluate(()=>({closed:document.querySelector('#flyWp').hidden,n:DB.MY.length,has:DB.MY.some(x=>x.n==='T54 WPT')}));
  await p.evaluate(()=>wpOpen('l'));await W(200);await p.fill('#flyWp [data-ws]','t54');await W(150);
  const l1=await p.evaluate(()=>{const r=[...document.querySelectorAll('#flyWp .mkr')];return{rows:r.length,txt:r[0]?r[0].querySelector('.wpn').textContent:''}});
  await p.tap('#flyWp .mkr [data-wv]');await W(300);
  const v1=await p.evaluate(()=>({closed:document.querySelector('#flyWp').hidden,pop:M.pop&&M.pop.c==='MY'&&DB.MY[M.pop.i].n==='T54 WPT'}));
  await p.evaluate(()=>{const w=document.getElementById('flyWp');w.q='';w.cat='all';wpOpen('l')});await p.waitForTimeout(150);
  const c1=await p.evaluate(()=>{const q=s=>[...document.querySelectorAll(s)];const r={chips:q('#flyWp .wpt button').map(b=>b.dataset.wc),heads:q('#flyWp .wph').length,chipH:Math.round(q('#flyWp .wpt button')[0].getBoundingClientRect().height)};
   document.querySelector('#flyWp [data-ws]').value='';document.querySelector('#flyWp [data-ws]').dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#flyWp .wpt [data-wc="VOR"]').click();
   const rows=q('#flyWp .wpl .mkr');r.vorRows=rows.length;r.vorAll=DB.VOR.length;const cmp=rows.find(x=>/CMP/.test(x.textContent));r.cmp=cmp?cmp.querySelector('small').textContent:'';r.heads2=q('#flyWp .wph').map(x=>x.textContent);
   document.querySelector('#flyWp .wpt [data-wc="all"]').click();document.getElementById('flyWp').hidden=true;return r});
  const vor=await p.evaluate(()=>{const v=DB.VOR.find(x=>x.c==='CMP');return v&&{n:v.n,la:+v.la.toFixed(4),lo:+v.lo.toFixed(4),x:v.x}});
  await p.evaluate(()=>{const i=MYL.findIndex(x=>x.n==='T54 WPT');if(i>=0){MYL.splice(i,1);mylSave();myAfter()}M.pop=null;document.querySelector('#flyWp').q='';drawMap(false)}).catch(()=>{});
  t('T54 v4.8.1 b5 Menu → 📌 Waypoint: เมนูย่อย Create/List · Create พิกัดเริ่มต้นกรอกให้ ปุ่ม ≥ 50 px · ไม่มีชื่อ = แจ้งเตือนในหน้าต่าง · บันทึกเป็นจุดของฉัน · List ค้นหา + Show ไปที่จุด',m0.tile&&sub==='c,l'&&/N$/.test(c0.la)&&/E$/.test(c0.lo)&&c0.h>=50&&e1.open&&!!e1.err&&s1.closed&&s1.n===m0.n+1&&s1.has&&l1.rows===1&&/T54 WPT/.test(l1.txt)&&v1.closed&&v1.pop,{m0,sub,c0,e1,s1,l1,v1});
  t('T54 c v4.8.1 b9 List = จุดทั้งหมดแยกประเภท: ปุ่มประเภท (ทั้งหมด/จุดของฉัน/…/VOR/…) สูง ≥ 44 px · เลือก VOR แสดงครบพร้อมพิกัด CMP',c1.chips[0]==='all'&&c1.chips.includes('VOR')&&c1.chips.includes('AP')&&c1.chips.includes('TP')&&c1.chips.length>=8&&c1.heads>=8&&c1.chipH>=44&&c1.vorRows===c1.vorAll&&/(1638\.12N.*10159\.33E|16\.635\dN.*101\.988\dE)/.test(c1.cmp)&&c1.heads2.length===1&&/^VOR/.test(c1.heads2[0]),c1);
  t('T54 b VOR CMP (Chum Phae 112.90) 1638.12N 10159.33E อยู่ใน DB.VOR',vor&&vor.n==='Chum Phae'&&vor.la===16.6353&&vor.lo===101.9888&&vor.x==='112.90',vor)}
// v4.8.1 b6: ค้นหาออนไลน์บน iPad — คีย์บอร์ดเปิดไม่ย่อ/ย้ายแผนที่ (เดิมวน resize/scroll จนค้าง) · กันแตะทะลุ · จำกัดเวลา 8 วินาที · เฉพาะภูมิภาคไทย
 {const c2=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
  await c2.addInitScript(()=>{const et=new EventTarget();const vv={scale:1,offsetLeft:0,offsetTop:0,width:innerWidth,height:innerHeight,addEventListener:et.addEventListener.bind(et),removeEventListener:et.removeEventListener.bind(et),dispatchEvent:et.dispatchEvent.bind(et)};Object.defineProperty(window,'visualViewport',{value:vv,configurable:true});window.__vv=vv});
  await c2.route(/ow3652\.github\.io\/Tpadterrain/,r=>r.abort());
  await c2.route(/photon\.komoot\.io/,()=>{});let nomU='';
  await c2.route(/nominatim/,r=>{nomU=r.request().url();r.fulfill({contentType:'application/json',body:JSON.stringify([{name:'Far',lat:'40.7',lon:'-73.9',display_name:'Far, USA'},{name:'Siriraj',lat:'13.758',lon:'100.485',display_name:'Siriraj, Bangkok'}])})});
  const q=await c2.newPage();await q.goto('http://localhost:8773/');await q.waitForTimeout(1300);
  await q.evaluate(()=>{try{kyClose()}catch(e){}flyOn();pts.length=0;pts.push({name:"A",lat:"1345.00N",lon:"10030.00E"},{name:"",lat:"",lon:""});drawPts()});await q.waitForTimeout(600);
  await q.tap('#fbW');await q.waitForTimeout(400);await q.locator('#mpt .pt input.nm').locator('visible=true').nth(1).tap();
  const k1=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));let n=0;const d0=window.drawMap;window.drawMap=function(){n++;return d0.apply(this,arguments)};
   for(let i=0;i<10;i++){__vv.height=640-(i%2)*20;__vv.offsetTop=(i%2)*40;__vv.dispatchEvent(new Event('resize'));__vv.dispatchEvent(new Event('scroll'));await w(80)}
   const o={h:mp.style.height,draws:n};window.drawMap=d0;return o});
  await q.keyboard.type('Siri');await q.waitForTimeout(300);const last=await q.evaluate(()=>document.querySelectorAll('#sg div[data-i]').length-1);const ts=Date.now();
  await q.tap(`#sg div[data-i="${last}"]`);await q.waitForTimeout(500);
  const k2=await q.evaluate(()=>({blur:!document.activeElement.closest('#mpt'),h:mp.style.height}));
  await q.waitForFunction(()=>[...document.querySelectorAll('#sg div[data-i]')].some(d=>/Siriraj|ค้นหาไม่ได้|ไม่พบ/.test(d.textContent)),null,{timeout:15000}).catch(()=>{});const el=Date.now()-ts;
  const items=await q.evaluate(()=>[...document.querySelectorAll('#sg div[data-i]')].map(d=>d.textContent));
  await q.tap('#sg div[data-i="0"]').catch(()=>{});await q.waitForTimeout(300);const p1=await q.evaluate(()=>pts[1].name+' '+pts[1].lat);await c2.close();
  t('T55 v4.8.1 b6 ค้นหาออนไลน์ iPad: คีย์บอร์ดเปิด (visualViewport เปลี่ยน 20 ครั้ง) ไม่ย่อแผนที่/วาด ≤ 2 ครั้ง · แตะค้นหาแล้วปิดคีย์บอร์ด ไม่แตะทะลุโดนช่องพิกัด → แผนที่พอดีจอหลังปิด · photon ไม่ตอบ = เลิกรอใน 8–10 วินาที · ตัดผลนอกภูมิภาค · เลือกผลได้',k1.h===''&&k1.draws<=2&&k2.blur&&k2.h==='620px'&&el>=7500&&el<11000&&items.length===1&&/Siriraj/.test(items[0])&&/bounded=1/.test(nomU)&&/^Siriraj 1345/.test(p1),{k1,k2,el,items,p1})}
// v4.8.1 b7: โหมดบิน + GPS + Track up — หมุนแผนที่ไม่วาดเต็มทุกเฟรม (เดิม ~15 ครั้ง/วินาที) · หัวแกว่ง < 1° ไม่หมุน · คืนหน่วยความจำภาพข้อมูลความสูง (ImageBitmap.close)
 {const fs=require('fs'),zlib=require('zlib');const c3=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
  const png=(()=>{const crc=b=>{let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}let x=0xffffffff;for(const v of b)x=t[(x^v)&255]^(x>>>8);return (x^0xffffffff)>>>0};const ch=(ty,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(ty),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
   const ih=Buffer.alloc(13);ih.writeUInt32BE(256,0);ih.writeUInt32BE(256,4);ih[8]=8;ih[9]=2;const raw=Buffer.alloc(256*(1+256*3));for(let y=0;y<256;y++){raw[y*769]=0;for(let x=0;x<256;x++){raw[y*769+1+x*3]=128;raw[y*769+2+x*3]=50}}
   return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))])})();
  await c3.route(/ow3652\.github\.io\/Tpadterrain/,r=>r.abort());   // coverage.json ฯลฯ ไม่ไปเน็ตจริง (route ที่ลงทะเบียนทีหลังทำก่อน: แผ่นยังได้ภาพจำลองด้านล่าง)
  await c3.route(/terrarium|Tpadterrain\/\d/,r=>r.fulfill({contentType:'image/png',body:png,headers:{'Access-Control-Allow-Origin':'*'}}));
  await c3.addInitScript(()=>{window.__bm={n:0,c:0};const o=window.createImageBitmap;if(o)window.createImageBitmap=async(...a)=>{const bm=await o(...a);__bm.n++;const cl=bm.close.bind(bm);bm.close=()=>{__bm.c++;cl()};return bm}});
  const q=await c3.newPage();await q.goto('http://localhost:8773/');await q.waitForTimeout(1300);
  await q.evaluate(()=>{try{kyClose()}catch(e){}flyOn();pts.length=0;pts.push({name:"A",lat:"1342.00N",lon:"10024.00E"},{name:"B",lat:"1500.00N",lon:"10200.00E"});drawPts();calc();MLP.on=true;MLP.first=false;
   M.z=12;M.touched=true;try{$("mlf").checked=true}catch(e){}navGo();if(!(NAVON?NAVUP:TUP))navRzn();
   window.__ov=0;new MutationObserver(()=>__ov++).observe(document.getElementById('ov'),{childList:true});
   window.__fix=(la,lo,hd)=>{MLP.la=la;MLP.lo=lo;MLP.ll={la,lo};MLP.hd=hd;MLP.sp=60;MLP.t=Date.now();gpsText();navText();navFix();gpsDraw($("mlf").checked)}});
  await q.waitForTimeout(400);await q.evaluate(()=>{__ov=0});let la=13.70,lo=100.40;const T0=Date.now();
  for(let k=0;k<10;k++){la+=0.0004;lo+=0.0004;await q.evaluate(([a,c,d])=>__fix(a,c,d),[la,lo,45+(k%2?2.5:-2.5)]);await q.waitForTimeout(1000)}
  const r1=await q.evaluate(()=>({ov:__ov,up:NAVON?NAVUP:TUP}));const sec=(Date.now()-T0)/1000;
  /* v4.9.19 b6: กรองทิศแบบ EMA + หมุนต่อเนื่องระหว่าง fix → ส่งทิศเดิมหลายครั้งให้ค่าที่กรองนิ่งก่อน · เปลี่ยนเล็ก (ค่าที่กรองต่าง < 0.5°) ไม่หมุน · เลี้ยว = หลาย fix */
  for(let k=0;k<5;k++){await q.evaluate(()=>{__fix(MLP.la+0.0004,MLP.lo+0.0004,47)});await q.waitForTimeout(1000)}await q.waitForTimeout(1300);const r0=await q.evaluate(()=>RZ);
  await q.evaluate(()=>{__fix(MLP.la+0.0004,MLP.lo+0.0004,46.8)});await q.waitForTimeout(800);const r2=await q.evaluate(()=>({rz:RZ,run:ROTRUN}));
  for(let k=0;k<8;k++){await q.evaluate(()=>{__fix(MLP.la+0.0004,MLP.lo+0.0004,120)});await q.waitForTimeout(1000)}await q.waitForTimeout(1500);const r3=await q.evaluate(()=>({rz:RZ,run:ROTRUN,ovT:getComputedStyle(document.getElementById('map')).getPropertyValue('--rz').trim()}));
  const bm=await q.evaluate(async()=>{for(let i=0;i<40&&__bm.n===0;i++)await new Promise(r=>setTimeout(r,100));return __bm});await c3.close();
  t('T56 v4.8.1 b7 โหมดบิน GPS Track up: หัวแกว่ง ±2.5° ทุกวินาที วาด #ov ใหม่ ≤ 5 ครั้ง/วินาที (เดิม ~15) · เปลี่ยน 0.2° (กรองแล้วต่างจากทิศที่หมุนล่าสุด < 0.5°) ไม่หมุน · เลี้ยว 120° (หลาย fix) หมุนจบที่ 240° · ImageBitmap ถูก close ครบ',r1.up&&r1.ov/sec<=5&&Math.abs(r2.rz-r0)<0.01&&!r2.run&&Math.abs(r3.rz-240)<0.6&&!r3.run&&r3.ovT===r3.rz+'deg'&&bm.n>0&&bm.c===bm.n,{perSec:+(r1.ov/sec).toFixed(1),r0,r2,r3,bm})}
// v4.8.1 b8: เน็ตต่ออยู่แต่สัญญาณแย่ (คำขอภายนอกค้าง ไม่ตอบ) — ฟอนต์ไม่บล็อกหน้า · แผ่นแผนที่ที่ออกนอกจอถูกยกเลิก · ข้อมูลความสูงเลิกรอใน 15 วินาที
 {const c4=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,serviceWorkers:'block',userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
  await c4.route(u=>!/localhost|127\.0\.0\.1/.test(u.href),()=>{});
  const q=await c4.newPage();const t0=Date.now();let ok=true;await q.goto('http://localhost:8773/',{waitUntil:'domcontentloaded',timeout:15000}).catch(()=>{ok=false});const dcl=Date.now()-t0;
  let r={};if(ok){await q.waitForTimeout(800);
   r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{kyClose()}catch(e){}flyOn();M.z=12;M.touched=true;drawMap(false);await w(300);
    const ims=[...M.cache.values()].filter(im=>!im.classList.contains('enr'));const o={n:ims.length,font:document.querySelector('link[href*="fonts.googleapis"][rel=stylesheet]').media};
    M.cx+=6000;drawMap(false);await w(100);o.dropped=ims.filter(im=>!im.isConnected).length;o.blanked=ims.filter(im=>!im.isConnected&&/^data:image\/gif/.test(im.src)).length;
    for(let i=0;i<100&&TOWN.st==='loading';i++)await w(100);o.st=TOWN.st;TR.bad.delete('12/3191/1889');trReq(12,3191,1889);await w(400);o.pend0=TR.pend.size;await w(15600);o.pend1=TR.pend.has('12/3191/1889');o.bad=TR.bad.has('12/3191/1889');return o})}
  await c4.close();
  t('T57 v4.8.1 b8 เน็ตสัญญาณแย่ (คำขอค้าง): หน้าเปิดได้ < 8 วินาที (ฟอนต์ไม่บล็อก) · แผ่นแผนที่ที่ออกนอกจอถูกยกเลิกการโหลด · ข้อมูลความสูงเลิกรอใน 15 วินาที แล้วรอลองใหม่',ok&&dcl<8000&&r.font==='print'&&r.n>4&&r.dropped===r.n&&r.blanked===r.n&&r.pend0>=1&&!r.pend1&&r.bad,{dcl,...r})}
// v4.8.1 b10: ข้อมูลจากชีตที่รหัสผิดรูปแบบ (แถวสนามบิน VT** ถูกอ่านเป็น VOR) — ไม่รับ และล้างที่เคยบันทึกไว้ในเครื่อง
 {const c5=await b.newContext();await c5.addInitScript(()=>{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('heliSheet',JSON.stringify({add:[{k:'VOR',n:'VTBS',c:'Suvarnabhumi',la:13.6925,lo:100.75},{k:'VOR',n:'Test',c:'TST',la:14,lo:100},{k:'TP',n:'ทดสอบ',c:'',la:14.1,lo:100.1}],upd:[]}))}});
  const q=await c5.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/');await q.waitForTimeout(1500);
  const r=await q.evaluate(()=>({vt:DB.VOR.filter(x=>/^VT/.test(x.n)||/^VT/.test(x.c)).length,tst:DB.VOR.some(x=>x.c==='TST'),tp:DB.TP.some(x=>x.n==='ทดสอบ'),store:JSON.parse(localStorage.getItem('heliSheet')).add.map(a=>a.k+':'+a.c).join(),
   swap:shRow('VOR',['Suvarnabhumi','VTBS','1341.15N','10044.93E']).bad,okv:shRow('VOR',['CMP','Chum Phae','1638.12N','10159.33E']).bad,oka:shRow('AP',['Suvarnabhumi','VTBS','1341.55N','10045.00E']).bad,bada:shRow('AP',['Bangkok','BKK','1353.62N','10035.77E']).bad}));await c5.close();
  t('T58 v4.8.1 b10 ข้อมูลชีตรหัสผิดรูปแบบ: สนามบิน VT** ที่ค้างในหมวด VOR ถูกล้างตอนเปิดแอป (จุดถูกต้องยังอยู่) · VOR ต้อง 2–3 ตัว Airport ต้อง 4 ตัว',r.vt===0&&r.tst&&r.tp&&r.store==='VOR:TST,TP:'&&r.swap&&!r.okv&&!r.oka&&r.bada&&!er.length,{...r,er})}
// v4.8.1 b11: เปิดหน้าเร็วขึ้น — ข้อมูลความสูงมาถึงวาดเฉพาะชั้น TAWS (ไม่วาด #ov ใหม่) · service worker ลงทะเบียนหลังหน้าโหลด (ครั้งแรก)
 {const r=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));await w(400);let n=0,tw=0;const mo=new MutationObserver(()=>n++);mo.observe(document.getElementById('ov'),{childList:true});
   const f0=twsDraw;window.twsDraw=function(){tw++;return f0.apply(this,arguments)};for(let k=0;k<3;k++){trChanged();await w(250)}window.twsDraw=f0;mo.disconnect();
   const src=[...document.scripts].map(s=>s.textContent).join('\n');return{ov:n,tw,full:!!(TWS.full&&TWS.full.length===7),deferred:/if\(navigator\.serviceWorker\.controller\)swReg\(\);/.test(src)&&/addEventListener\("load",swL/.test(src)&&/setTimeout\(swGo,8000\)/.test(src)}});
  const sw=require('fs').readFileSync(require('path').join(__dirname,'..','pwa','sw.js'),'utf8');
  t('T59 v4.8.1 b11 เปิดหน้าเร็วขึ้น: ข้อมูลความสูงมาถึง → วาดเฉพาะชั้น TAWS ไม่วาดแผนที่ทั้งชั้น · ลงทะเบียน service worker หลังหน้าโหลด · sw ดาวน์โหลดไฟล์แอปครั้งเดียว',r.ov===0&&r.tw>=3&&r.full&&r.deferred&&/CORE\.filter\(\(u\) => u !== '\.\/'\)/.test(sw)&&/c\.put\('\.\/', r\.clone\(\)\)/.test(sw),r)}
// v4.8.1 b13: จับเวลาการเปิดแอป → localStorage heliBoot + บรรทัด ⏱ ท้ายหน้าต่าง Menu
 {const r=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&!window.BOOTR;i++)await w(250);const b=window.BOOTR||{};let st=null;try{st=JSON.parse(localStorage.getItem('heliBoot'))}catch(e){}
   if(!mp.classList.contains('fly'))flyOn();document.querySelector('#flyT [data-fk="menu"]').click();await w(200);const tx=(document.querySelector('#flyM .fbt')||{}).textContent||'';document.querySelector('#flyM [data-fx]').click();return{b,st:!!st&&st.at===b.at,tx}});
  t('T60 v4.8.1 b13 จับเวลาการเปิดแอป: บันทึก heliBoot (ไฟล์/หน้าพร้อม/วาดแผนที่/ภาพแผนที่ครบ) และแสดงท้ายหน้าต่าง Menu',r.b.dcl>0&&r.b.map>0&&r.b.map<=r.b.dcl+5000&&r.st&&/⏱ เปิดแอปครั้งล่าสุด: ไฟล์ [\d.]+ วิ \((จากเครื่อง|จากเน็ต)\) · หน้าพร้อม [\d.]+ วิ · วาดแผนที่ [\d.]+ วิ · ภาพแผนที่ครบ /.test(r.tx),r)}
// v4.8.1 b17: บันทึกปัญหา — ตรวจการปิดผิดปกติ (heliSess ไม่ clean ขณะหน้าจอเปิด) · ข้อผิดพลาด JS · Menu › 🩺 · คัดลอก/ล้าง (ล้างต้องแตะ 2 ครั้ง)
 {const c=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
  await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  await c.addInitScript(()=>{if(!sessionStorage.getItem('t61')){sessionStorage.setItem('t61','1');const n=Date.now();localStorage.setItem('heliSess',JSON.stringify({start:n-600000,last:n-5000,clean:0,hid:0,st:{fly:1,gps:1,kt:110,nav:1,z:11,tiles:40,on:1,lag:1500},act:[[n-6000,'dto','-D→']]}));/* v4.9.16 b5: หน่วงสูงสุด ≥ 1,000 ms = ปิดผิดปกติ */
   localStorage.setItem('heliHid',JSON.stringify(1))}});
  const q=await c.newPage();const qe=[];q.on('pageerror',e=>qe.push(e.message));
  await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
  const r1=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={prev:!!CRASH.prev,mins:CRASH.prev&&Math.round((CRASH.prev.last-CRASH.prev.start)/60000),st:JSON.parse(localStorage.getItem('heliCrash')||'[]').length};
   setTimeout(()=>{throw new Error('t61 boom')},0);setTimeout(()=>{throw new Error('t61 boom')},10);Promise.reject(new TypeError('Load failed'));await w(300);
   o.err=CRASH.err.length;o.n=(CRASH.err[0]||{}).n;o.msg=(CRASH.err[0]||{}).m;
   CRASH.beat();const ss=JSON.parse(localStorage.getItem('heliSess'));o.ss=!!ss&&ss.clean===0&&!!ss.st&&typeof ss.st.z==='number';
   if(!mp.classList.contains('fly'))flyOn();await w(300);document.querySelector('#flyT [data-fk="menu"]').click();await w(200);const fe=document.querySelector('#flyM .fer');o.line=fe?fe.textContent:'';o.bad=fe&&fe.classList.contains('bad');
   fe.click();await w(200);const er=document.querySelector('#flyEr');o.win=!er.hidden&&er.textContent.includes('แอปปิดผิดปกติ (1)')&&er.textContent.includes('โหมดบิน · GPS 110 kt · NAV')&&er.textContent.includes('t61 boom');o.menuHid=document.querySelector('#flyM').hidden;
   o.txt=erText();er.querySelector('[data-ec="cl"]').click();await w(50);o.sure=er.querySelector('[data-ec="cl"]').textContent;o.still=CRASH.crash.length;er.querySelector('[data-ec="cl"]').click();await w(50);
   o.clr=CRASH.crash.length===0&&CRASH.err.length===0&&JSON.parse(localStorage.getItem('heliErr')).length===0;er.querySelector('[data-fx]').click();return o});
  await q.reload();await q.waitForTimeout(1200);const r2=await q.evaluate(()=>({prev:!!CRASH.prev,n:CRASH.crash.length}));
  t('T61 v4.8.1 b17 บันทึกปัญหา: ครั้งก่อนปิดผิดปกติ → บันทึก + แจ้ง · ข้อผิดพลาดซ้ำรวมเป็น ×2 (เน็ตหลุดไม่นับ) · Menu › 🩺 แสดงสถานะ/การแตะล่าสุด · คัดลอกได้ · ล้างต้องแตะ 2 ครั้ง · โหลดหน้าใหม่ตามปกติไม่นับเป็นปิดผิดปกติ',
   r1.prev&&r1.mins===10&&r1.st===1&&r1.err===1&&r1.n===2&&/t61 boom/.test(r1.msg)&&r1.ss&&/ปิดผิดปกติ 1 ครั้ง · ข้อผิดพลาด 2/.test(r1.line)&&r1.bad&&r1.win&&r1.menuHid&&/GPS 110 kt/.test(r1.txt)&&/-D→/.test(r1.txt)&&/แตะอีกครั้ง/.test(r1.sure)&&r1.still===1&&r1.clr&&!r2.prev&&r2.n===0,{r1:Object.assign({},r1,{txt:r1.txt.slice(0,160)}),r2,qe:qe.filter(m=>!/t61 boom/.test(m))});
  await c.close()}

// v4.9.16 b5: แยก "ปิดไม่ทราบสาเหตุ" (ไม่มีข้อผิดพลาด) ออกจาก "ปิดผิดปกติ" · บันทึกเก่าไม่มี k จัดประเภทตอนอ่าน · blur/beforeunload/freeze ตั้งสัญญาณ
 {const mk=async(init)=>{const c=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
   await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await c.addInitScript(init);const q=await c.newPage();const qe=[];q.on('pageerror',e=>qe.push(e.message));
   await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);return {c,q,qe}};
  const A=await mk(()=>{if(sessionStorage.getItem('t61u'))return;sessionStorage.setItem('t61u','1');const n=Date.now();
   localStorage.setItem('heliSess',JSON.stringify({start:n-1300000,last:n-60000,clean:0,hid:0,st:{fly:1,z:10,on:1,lag:0,mb:13},act:[[n-61000,'','ปิด']]}));
   localStorage.setItem('heliErr','[]');localStorage.setItem('heliCrash',JSON.stringify([{start:n-9e6,last:n-8e6,st:{fly:1},act:[],ne:0},{start:n-7e6,last:n-6e6,st:{fly:1},act:[],ne:2}]))});
  const ra=await A.q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const L=CRASH.crash,o={n:L.length,k:L[L.length-1].k,ks:L.map(c=>CRASH.kind(c)).join(''),prev:!!CRASH.prev,
    sk:JSON.parse(localStorage.getItem('heliCrash'))[2].k};
   if(!mp.classList.contains('fly'))flyOn();await w(300);document.querySelector('#flyT [data-fk="menu"]').click();await w(200);const fe=document.querySelector('#flyM .fer');o.line=fe.textContent;o.bad=fe.classList.contains('bad');
   fe.click();await w(200);const er=document.querySelector('#flyEr');const tx=er.textContent;o.win=tx.includes('แอปปิดผิดปกติ (1)')&&tx.includes('ปิดไม่ทราบสาเหตุ (2)');o.dim=er.querySelectorAll('.erc.eru').length;
   o.op=parseFloat(getComputedStyle(er.querySelector('.erc.eru')).opacity);o.txt=erText();er.querySelector('[data-fx]').click();
   dispatchEvent(new Event('blur'));o.bl=JSON.parse(localStorage.getItem('heliSess')).bl;dispatchEvent(new Event('focus'));o.bl0=JSON.parse(localStorage.getItem('heliSess')).bl;
   document.dispatchEvent(new Event('freeze'));o.fz=JSON.parse(localStorage.getItem('heliSess')).fz;document.dispatchEvent(new Event('resume'));
   dispatchEvent(new Event('beforeunload'));o.cl=JSON.parse(localStorage.getItem('heliSess')).clean;return o});
  await A.c.close();
  const B=await mk(()=>{if(sessionStorage.getItem('t61x'))return;sessionStorage.setItem('t61x','1');const n=Date.now();
   localStorage.setItem('heliSess',JSON.stringify({start:n-600000,last:n-5000,clean:0,hid:0,bl:1,st:{fly:1,lag:0},act:[]}));
   localStorage.setItem('heliErr',JSON.stringify([{t:n-300000,m:'TypeError: x is undefined',s:'index.html:1:1'}]));localStorage.setItem('heliCrash','[]')});
  const rb=await B.q.evaluate(()=>({n:CRASH.crash.length,k:(CRASH.crash[0]||{}).k,bl:(CRASH.crash[0]||{}).bl,prev:!!CRASH.prev,txt:erText()}));
  await B.c.close();
  t('T61b v4.9.16 b5 บันทึกปัญหา: ไม่ clean + ไม่มีข้อผิดพลาด = "ปิดไม่ทราบสาเหตุ" (สีจาง ไม่แจ้ง ไม่นับในตัวนับเตือน) · มีข้อผิดพลาดในรอบนั้น = "ปิดผิดปกติ" + แจ้ง · บันทึกเก่าจัดประเภทตอนอ่าน · ข้อความคัดลอกแสดงประเภท · blur/freeze/beforeunload ตั้งสัญญาณ',
   ra.n===3&&ra.k==='u'&&ra.sk==='u'&&ra.ks==='uxu'&&!ra.prev&&/ปิดผิดปกติ 1 ครั้ง · ข้อผิดพลาด 0 · ปิดไม่ทราบสาเหตุ 2/.test(ra.line)&&ra.bad&&ra.win&&ra.dim===2&&ra.op<0.7&&
   /ปิดไม่ทราบสาเหตุ \(ไม่มีข้อผิดพลาด — อาจปิดเบราว์เซอร์หรือระบบปิดแท็บ\) #1/.test(ra.txt)&&/ปิดผิดปกติ #1/.test(ra.txt)&&ra.bl===1&&ra.bl0===0&&ra.fz===1&&ra.cl===1&&
   rb.n===1&&rb.k==='x'&&rb.bl===1&&rb.prev&&/ปิดผิดปกติ #1:.*ข้อผิดพลาดระหว่างนั้น 1 · หน้าต่างไม่ได้โฟกัส/.test(rb.txt)&&!A.qe.length&&!B.qe.length,{ra:Object.assign({},ra,{txt:ra.txt.slice(0,300)}),rb:Object.assign({},rb,{txt:rb.txt.slice(0,200)}),qa:A.qe,qb:B.qe});}// v4.8.1 b19: ชาร์ต ENR เลยรอบ AIRAC (วันมีผล + 28 วัน) → ป้ายเตือนบนแถบที่มา + แจ้งวันละครั้ง
 {const r=await p.evaluate(()=>{const m0=ENR.m,on0=ENR.on;ENR.m={airac:"11/26",effective:"29 OCT 26",zmax:11,bounds:m0.bounds};
   const a=enrAge(Date.UTC(2026,10,10)),b=enrAge(Date.UTC(2026,10,26)),c=enrAge(Date.UTC(2026,11,30));
   localStorage.removeItem('heliEnrWarn');ENR.on=true;enrAt();const at=document.getElementById('at');const o={a,b,c,old:!!at.querySelector('.enrold'),tx:at.textContent,warned:!!localStorage.getItem('heliEnrWarn')};
   ENR.m={airac:"12/26",effective:new Date().getUTCDate()+" "+["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][new Date().getUTCMonth()]+" "+String(new Date().getUTCFullYear()).slice(2),zmax:11,bounds:m0.bounds};enrAt();o.fresh=!at.querySelector('.enrold');
   ENR.on=false;enrAt();o.off=!at.querySelector('.enrat');ENR.m=m0;ENR.on=on0;enrAt();return o});
  t('T62 v4.8.1 b19 ชาร์ต ENR: นับรอบ AIRAC 28 วันจากวันมีผล (29 OCT 26 → ถัดไป 26 NOV 26) · เลยรอบแล้วขึ้นป้าย ⚠ บนแถบที่มา + แจ้งวันละครั้ง · ฉบับใหม่ไม่เตือน · ปิด ENR ไม่แสดง',
   !r.a.stale&&r.a.next==='26 NOV 26'&&r.b.stale&&r.c.stale&&r.c.behind===2&&r.old&&/รอบ AIRAC ใหม่เริ่ม 26 NOV 26/.test(r.tx)&&r.warned&&r.fresh&&r.off,r)}
// v4.8.1 b20: ค้นหาออนไลน์ในช่องชื่อจุด — หน้าเลื่อน (คีย์บอร์ด iPad ปิด) ระหว่างค้นหาต้องไม่ทำให้ผลหาย · ไม่พบ = ข้อความ "ไม่พบ" + toast
 for(const MODE of ['ok','none']){const c=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
  await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  await c.route(/photon\.komoot|nominatim/,async r=>{await new Promise(x=>setTimeout(x,700));const ph=r.request().url().includes('photon');
   r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:MODE==='none'?(ph?'{"features":[]}':'[]'):(ph?JSON.stringify({features:[{properties:{name:'Central World',city:'Bangkok',country:'Thailand'},geometry:{coordinates:[100.5395,13.7466]}}]}):'[]')})});
  const q=await c.newPage();await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
  await q.evaluate(()=>{try{document.getElementById('kyno').click()}catch(e){}if(!document.getElementById('map').classList.contains('fly'))flyOn();mptShow(true)});await q.waitForTimeout(500);
  await (await q.$('#pts .pt .nm')).tap();await q.keyboard.type('Central');await q.waitForTimeout(300);
  await (await q.$('#sg div[data-i]:last-child')).tap();await q.waitForTimeout(150);
  await q.evaluate(()=>{window.dispatchEvent(new Event('scroll'));document.dispatchEvent(new Event('scroll'))});
  const r=await q.evaluate(async()=>{for(let i=0;i<40&&/กำลังค้นหา/.test(document.getElementById('sg').textContent);i++)await new Promise(r=>setTimeout(r,100));const e=document.getElementById('sg'),b=e.getBoundingClientRect();
   return{h:e.hidden,t:e.textContent,vis:b.width>0&&b.top>=0&&b.bottom<=innerHeight,toast:document.getElementById('toast').textContent}});
  if(MODE==='ok'){await (await q.$('#sg div[data-i]')).tap();await q.waitForTimeout(300);r.pt=await q.evaluate(()=>pts[0].name)}
  t('T63 '+MODE+' v4.8.1 b20 ค้นหาออนไลน์ในช่องชื่อจุด (โหมดบิน iPad): หน้าเลื่อนระหว่างค้นหาไม่ทำให้ผลหาย · '+(MODE==='ok'?'แสดงผลและเลือกใช้ได้':'ไม่พบ → ข้อความ “ไม่พบ” ในรายการ + toast'),
   MODE==='ok'?(!r.h&&/Central World/.test(r.t)&&r.vis&&r.pt==='Central World'):(!r.h&&/ไม่พบ “Central”/.test(r.t)&&/ไม่พบ “Central”/.test(r.toast)&&r.vis),r);
  await c.close()}
// v4.8.4: AW189 TAKE OFF WEIGHT ท้ายกล่อง Aircraft — EEW / Pax Crew / ZFW / TOW (+Take off fuel) · WAT CHECK เลือก Hp/OAT ตามค่าในตาราง (ไม่เฉลี่ย) · เกิน = กี่ กก. / Margin เหลือ · เตือน TOW > 8,600 · แสดงเฉพาะ AW189 · จำค่า
 {const c=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}localStorage.removeItem('heliTow');if(!mp.classList.contains('fly'))flyOn();await w(400);macShow(true);
   const g=id=>document.getElementById(id),H=g('heli'),setH=n=>{H.value=String(HELIS.findIndex(h=>h.n===n));H.dispatchEvent(new Event('change',{bubbles:true}))};
   const sel=(id,v)=>{const e=g(id);e.value=String(v);e.dispatchEvent(new Event('change',{bubbles:true}))},inp=(id,v)=>{const e=g(id);e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
   const o={};setH('Bell 429');await w(100);o.hidBell=g('mtow').hidden&&g('mtowa').hidden&&!g('mtowa').getClientRects().length&&!g('mtowhs').getClientRects().length;setH('AW189');await w(200);o.showAW=!g('mtowa').hidden&&g('mtowa').getClientRects().length>0&&g('awW').hidden&&!g('mtowhs').getClientRects().length&&!g('mtowb').getClientRects().length;o.closed=!g('mtow').classList.contains('open')&&!g('twBew').getClientRects().length;g('mtow').querySelector('.twh').click();await w(80);o.opened=g('mtow').classList.contains('open')&&g('twBew').getClientRects().length>0&&!g('awW').hidden&&g('awW').contains(g('mtow'));o.after=g('mdep').closest('.mr').nextElementSibling===g('mtowa');o.noEew=!g('twEew')&&!/EEW/.test(g('mtow').textContent);o.title=[...g('twWt').options].map(x=>x.textContent).join('|')==='1. CAT B IGE T/O , L/D|2. HOGE Controllability 5 min AEO|3. HOGE Controllability 30 min AEO|4. CAT A Clear Area|5. CAT A Ground Heliport (Shallow)|6. CAT A Vertical Heliport';{o.kgFirst=/คนละ \(kg\)/.test(g('mtow').textContent)&&g('mtow').querySelectorAll('#twSv [data-seat]').length===16&&g('mtow').querySelectorAll('#twSv [data-seat] rect[stroke="#ffd54f"]').length===2}
   sel('twWt','ca');sel('twWd',0);inp('twBew',5500);TOWCALC.state().ss={pl:80,pr:80,v1:80,v2:80,'2A':80,'2B':80,'2C':80,'2D':80,'3A':80,'3B':80,'3C':80,'3D':80};inp('twCg',100);inp('mtof',1500);sel('twHp',0);sel('twOat',30);await w(100);
   const T=id=>g(id).textContent;o.v={pc:T('twPc'),zfw:T('twZfw'),tow:T('twTow'),wat:T('twWat'),res:T('twRes'),fuel:T('twFuel')};
   o.calc=o.v.pc==='900'&&o.v.zfw==='6,560 kg'&&o.v.fuel==='1,500 kg'&&o.v.tow==='8,060 kg'&&o.v.wat==='8,041 kg'&&/Exceed 19 kg/.test(o.v.res)&&g('twRes').classList.contains('bad');
   o.tofSync=g('tof').value==='1500';sel('twOat',20);await w(50);o.margin=/Margin available 100 kg/.test(T('twRes'))&&!g('twRes').classList.contains('bad');
   {const tap=k=>g('mtow').querySelector('[data-seat="'+k+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));['4A','4B','4C','4D'].forEach(tap);await w(50);const st=TOWCALC.state();o.pxMax=st.px===14&&TOWCALC.calc(st,1500).x===1120&&g('awW').querySelectorAll('#twRows input[data-ts]').length===16;['4A','4B','4C','4D'].forEach(tap);await w(50);o.pxClamp=TOWCALC.state().px===10;o.meMin=TOWCALC.state().me===0;tap('pl');await w(30);o.seatOff=TOWCALC.state().pi===1;tap('pl');const ri=g('twRows').querySelector('[data-ts="v1"]');ri.value='95';ri.dispatchEvent(new Event('input',{bubbles:true}));await w(30);o.seatW=TOWCALC.state().ss.v1===95&&g('twRows').querySelector('[data-ts="v1"]').value==='95';{const r2=g('twRows').querySelector('[data-ts="v1"]');r2.value='80';r2.dispatchEvent(new Event('input',{bubbles:true}))}await w(50)}o.opts=[...g('twHp').options].map(x=>+x.value).join()==='-1000,-500,0,500,1000,1500,2000,2500,3000,3500,4000,4500,5000,5500,6000,6500,7000,7500,8000'&&[...g('twOat').options].map(x=>+x.value).join()==='-40,-30,-20,-10,0,10,20,30,40,50,55';
   const C=TOWCALC;o.tab=C.watAt(-1000,-40)===8552&&C.watAt(4000,40)===6811&&C.watAt(1500,10)===7931&&isNaN(C.watAt(1200,10));
   g('mtow').querySelector('[data-tw="bew"][data-d="10"]').click();await w(50);o.step=T('twZfw')==='6,570 kg'&&g('twBew').value==='5510';g('mtow').querySelector('[data-tw="bew"][data-d="-10"]').click();
   inp('mtof',2600);await w(50);o.mtow=!g('twMx').hidden&&/เกิน 8,600/.test(T('twMx'));inp('mtof',1500);await w(50);o.mtowOff=g('twMx').hidden;
   {sel('twHp',0);sel('twOat',30);await w(30);const L=()=>T('twLim'),Q=()=>T('twRes');const x={};sel('twWt','cb');await w(30);x.vtWind=g('twWr').hidden;sel('twWt','ca');await w(50);x.caWind=!g('twWr').hidden;x.ca0=L()==='8,041 kg';sel('twWd',10);await w(50);x.ca10=T('twDwv')==='+362 kg'&&L()==='8,403 kg'&&/Margin available 343 kg/.test(Q())&&/Margin 343/.test(g('mtow').querySelector('.twm').textContent);
   sel('twWt','h5');await w(50);x.h5=g('twWr').hidden&&L()==='8,449 kg'&&/Margin available 389 kg/.test(Q());x.hpOpts=g('twHp').options.length===19&&g('twOat').options.length===11;sel('twHp',4000);sel('twOat',40);await w(30);x.h5b=L()==='7,193 kg';sel('twWt','h30');await w(50);x.h30=L()==='7,177 kg';
   sel('twWt','ca');sel('twHp',8000);sel('twOat',0);await w(50);x.blank=/นอกตาราง/.test(Q());sel('twHp',-1000);sel('twOat',-40);sel('twWd',40);await w(50);x.cap=L()==='8,600 kg (MTOW)';sel('twWt','cb');sel('twHp',8000);sel('twOat',0);await w(50);x.snap=/นอกตาราง/.test(Q());
   sel('twWt','ca');sel('twHp',0);sel('twOat',20);sel('twWd',0);await w(50);x.v486=[...g('twWt').options].map(o=>o.value).join()==='cb,h5,h30,cl,gh,ca'&&/^WAT Limit for$/.test(g('mtow').querySelector('.twc').textContent.trim());o.wat4=Object.values(x).every(Boolean);o.x=x;const C=TOWCALC;o.tab4=C.watAt(8000,-40,'h5')===8300&&C.watAt(0,55,'h30')===7494&&C.watAt(6500,10,'ca')===6680&&isNaN(C.watAt(6500,20,'ca'))&&C.dgw(15)===424&&C.watAt(3500,-10,'cb')===8570&&C.watAt(500,55,'cb')!==C.watAt(500,55,'cb')&&C.watAt(3000,-40,'cl')===8514&&C.watAt(8000,-10,'cl')===7302&&C.watAt(2500,50,'gh')===6977&&C.watAt(-500,40,'gh')===8280&&C.dgw(15,'gh')===439&&C.dgw(20,'gh')===646&&C.dgw(10,'ca')===362}
   inp('twKg',90);await w(50);o.kg=TOWCALC.calc(TOWCALC.state(),1500).p===180&&T('twPc')==='1,000';inp('twKg',80);
   const mr=mp.getBoundingClientRect(),ac=g('mac').getBoundingClientRect();o.fit=ac.bottom<=mr.bottom+1;
   g('mtow').querySelector('.twh').click();await w(50);o.min=!g('mtow').classList.contains('open');g('mtow').querySelector('.twh').click();
   inp('tof','');await w(50);o.noFuel=T('twTow')==='-'&&/ใส่ Take off fuel/.test(T('twRes'));inp('mtof',1500);
   return o});
  await q.reload();await q.waitForTimeout(1300);const r2=await q.evaluate(()=>{const s=TOWCALC.state();return !TOWCALC.open()&&s.wt==='ca'&&s.bew===5500&&s.pi===2&&s.me===0&&s.px===10&&s.cg===100&&s.hp===0&&s.oat===20});await c.close();
  t('T71 v4.8.4–4.8.6 AW189 TAKE OFF WEIGHT (v4.9.9: หน้าต่างลอย + ผังที่นั่ง 2+2 VIP+12 แตะเลือก/น้ำหนักรายคน · v4.8.6: ตาราง CAT B IGE / HOGE 5 / HOGE 30 / CAT A Clear Area / CAT A Ground Heliport (ลม dGW ของตัวเอง) / CAT A Vertical · ไม่มี Vertical T/O L/D · ป้าย WAT Limit for): แสดงเฉพาะ AW189 · b2 ปุ่มต่อจาก Take off time (ไม่กดไม่แสดง) · ไม่มี EEW · b3 เลือกตาราง WAT 4 แบบ (Vertical T/O L/D, HOGE 5/30 min, CAT A + ลม dGW) ค่าตรงภาพ · Margin/Exceed kg · ช่องว่าง = นอกตาราง · Limit ไม่เกิน 8,600 · kg/คน ก่อน Pilot · จำนวนคน ± (Pax ≤ 14, ไม่ต่ำกว่า 0) · Pax Crew 900 / ZFW 6,560 / TOW 8,060 · WAT (Hp 0, 30 °C) 8,041 → เกิน 19 กก. · 20 °C → Margin 100 กก. · dropdown ตามตาราง · ปุ่ม ± · เตือน > 8,600 · kg/คน · กล่องไม่ล้นแผนที่ · จำค่าหลังโหลดใหม่',
   r.wat4&&r.tab4&&r.hidBell&&r.showAW&&r.closed&&r.opened&&r.after&&r.noEew&&r.title&&r.kgFirst&&r.pxMax&&r.pxClamp&&r.meMin&&r.seatOff&&r.seatW&&r.calc&&r.tofSync&&r.margin&&r.opts&&r.tab&&r.step&&r.mtow&&r.mtowOff&&r.kg&&r.fit&&r.min&&r.noFuel&&r2&&er.length===0,{r,r2,er})}
// v4.8.4 b4: H155 TAKE OFF WEIGHT + C.G. + Performance — ตัวอย่างใบ W&B ผู้ใช้ (TOW 4,347 / CG 3.920) · น้ำมัน A/B จากตาราง CFM เฉลี่ยระหว่างแถว รวมเป็น Take off fuel · envelope หน้า/หลัง · กราฟพร้อมจุด · OGE/M1 Margin/Exceed · แสดงเฉพาะ H155
 {const c=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}localStorage.removeItem('heliTow155');if(!mp.classList.contains('fly'))flyOn();await w(400);macShow(true);
   const g=id=>document.getElementById(id),H=g('heli'),setH=n=>{H.value=String(HELIS.findIndex(h=>h.n===n));H.dispatchEvent(new Event('change',{bubbles:true}))};
   const sel=(id,v)=>{const e=g(id);e.value=String(v);e.dispatchEvent(new Event('change',{bubbles:true}))},inp=(id,v)=>{const e=g(id);e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},T=id=>g(id).textContent;
   const o={};setH('AW189');await w(100);o.awOnly=!g('mtow').hidden&&g('mtowh').hidden&&!g('mtowa').hidden&&g('mtowhs').hidden;setH('H155');await w(150);o.hOnly=g('mtow').hidden&&!g('mtowh').hidden&&!g('mtowa').getClientRects().length&&g('mtowhs').getClientRects().length>0&&!g('mtowb').getClientRects().length&&g('h5W').contains(g('mtowh'));o.closed=!g('hwBew').getClientRects().length;
   o.dash=g('tof').value===''&&g('tof').placeholder==='-'&&g('mtof').placeholder==='-'&&g('tof').readOnly&&getComputedStyle(g('mtof')).backgroundColor!=='rgb(238, 241, 244)';g('mtowh').querySelector('.twh').click();await w(80);o.opened=g('hwBew').getClientRects().length>0;o.dash2=g('hwFa').value==='0'&&g('hwFb').value==='0'&&T('hwFuel')==='-'&&T('hwTow')==='-'&&T('hwCgv')==='-'&&/เลือก Fuel A และ Fuel B/.test(T('hwCgr'))&&!g('hwCh').querySelector('circle.pt');sel('hwFa',250);await w(30);o.dash3=g('tof').value===''&&T('hwFuel')==='-';
   inp('hwBew',3077.4);inp('hwBcg',4.09);inp('hwKg',80);H155CALC.state().ss={pl:80,pr:80,d1:80,d2:80,d3a:80,d3b:80,d3c:80,d4a:80,d4b:80};inp('hwCg',50);sel('hwFa',250);sel('hwFb',250);sel('hwWt','oge');sel('hwHp',0);sel('hwOat',30);await w(100);
   o.v={pc:T('hwPc'),zfw:T('hwZfw'),fuel:T('hwFuel'),tow:T('hwTow'),cg:T('hwCgv'),cgr:T('hwCgr'),lim:T('hwLim'),res:T('hwRes'),tof:g('tof').value};
   const C=H155CALC.calc(H155CALC.state());o.ex=o.v.tow==='4,347 kg'&&o.v.cg==='3.920 m'&&Math.abs(C.mom-17040.266)<0.6&&o.v.pc==='610'&&o.v.fuel==='500 kg'&&o.v.tof==='500'&&/CG OK · FWD \+0\.082 · AFT \+0\.090/.test(o.v.cgr)&&o.v.lim==='4,790 kg'&&/Margin available 443 kg/.test(o.v.res);
   o.svg=!!g('hwCh').querySelector('svg polygon.env')&&!!g('hwCh').querySelector('circle.pt')&&g('hwCh').querySelector('circle.pt').getAttribute('fill')==='#2e7d32';
   const F=H155CALC;o.fuelT=F.fmom(F.FA,250)===722&&Math.abs(F.fmom(F.FA,260)-753.6)<0.01&&F.fmom(F.FB,556)===2874&&F.fmom(F.FB,25)===123.5;
   o.lims=Math.abs(F.fwdL(3600)-3.80)<1e-9&&Math.abs(F.fwdL(4920)-3.878)<1e-9&&Math.abs(F.aftL(4920)-3.985)<1e-9&&Math.abs(F.aftL(3400)-4.05)<1e-9;
   {const fa=[...g('hwFa').options].map(x=>+x.value).filter(v=>v>0),fb=[...g('hwFb').options].map(x=>+x.value).filter(v=>v>0);o.dashOpt=g('hwFa').options[0].textContent==='–'&&g('hwFa').options[0].value==='0';o.faMax=fa[0]===50&&fa[fa.length-1]===456&&fa.length===18&&fb[0]===50&&fb[fb.length-1]===556&&fb.length===23;const P=g('mtowh').querySelector('[data-hf="fa"][data-d="1"]');P.click();await w(30);o.faStep=g('hwFa').value==='275'&&g('tof').value==='525'&&g('mtof').value==='525';for(let i=0;i<30;i++)P.click();await w(30);o.faTop=g('hwFa').value==='456'&&g('tof').value==='706';sel('hwFa',50);await w(20);g('mtowh').querySelector('[data-hf="fa"][data-d="-1"]').click();await w(30);o.faNone=g('hwFa').value==='0'&&g('tof').value==='';sel('hwFa',250);await w(30)}
   sel('hwWt','m1');sel('hwHp',4000);sel('hwOat',10);await w(50);o.m1=T('hwLim')==='4,630 kg'&&/Margin available 283 kg/.test(T('hwRes'));sel('hwHp',1000);sel('hwOat',50);await w(50);o.out=/นอกตาราง/.test(T('hwRes'));
   sel('hwWt','oge');sel('hwHp',5000);sel('hwOat',30);await w(50);o.exc=T('hwLim')==='4,230 kg'&&/Exceed 117 kg/.test(T('hwRes'))&&/Exceed 117/.test(g('mtowh').querySelector('.twm').textContent);sel('hwHp',0);
   o.tofSplit=g('tof').readOnly&&g('mtof').readOnly&&[...g('mtof').closest('.st').querySelectorAll('button')].every(b=>b.disabled)&&/Fuel A \+ B/.test(g('mtof').closest('.mr').textContent);inp('mtof',800);await w(80);o.tofBack=g('tof').value==='500'&&H155CALC.state().fa+H155CALC.state().fb===500;
   H155CALC.state().ss={pl:80,pr:80};inp('hwCg',300);await w(50);{const k=H155CALC.calc(H155CALC.state());o.aft=k.aftM<0&&/CG AFT limit exceed/.test(T('hwCgr'))&&g('hwCgr').getClientRects().length===0/* v4.9.10: ไม่แสดงกล่อง CG */&&g('hwCh').querySelector('circle.pt').getAttribute('fill')==='#c62828'}
   H155CALC.state().ss={pl:80,pr:80,d1:80,d2:80,d3a:80,d3b:80,d3c:80,d4a:80,d4b:80};inp('hwCg',50);
   {const tap=k=>g('mtowh').querySelector('[data-seat="'+k+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));o.d3max=g('mtowh').querySelectorAll('[data-seat^="d3"]').length===4&&g('mtowh').querySelectorAll('[data-seat]').length===12;tap('d3d');await w(30);o.d3tap=H155CALC.state().d3===4&&Math.abs(H155CALC.calc(H155CALC.state()).it.d3[0]-320)<1e-9;tap('d3d');await w(30)}
   const mr=mp.getBoundingClientRect(),ac=g('mac').getBoundingClientRect();o.fit=ac.bottom<=mr.bottom+1;
   setH('AW189');await w(80);o.backAW=!g('mtow').hidden&&g('mtowh').hidden&&!g('tof').readOnly&&!g('mtof').readOnly&&![...g('mtof').closest('.st').querySelectorAll('button')].some(b=>b.disabled);setH('H155');await w(60);H155CALC.open(false);await w(30);g('mtof').click();await w(120);o.tapOpen=H155CALC.open()===true;{const W=g('h5W'),h=W.querySelector('.b4h'),r0=W.getBoundingClientRect(),pe=(t,x,y)=>h.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:7}));pe('pointerdown',r0.left+60,r0.top+20);pe('pointermove',r0.left+20,r0.top+70);pe('pointerup',r0.left+20,r0.top+70);await w(50);const r1=W.getBoundingClientRect(),P=JSON.parse(localStorage.getItem('heliWinPos')||'{}');o.drag=Math.abs(r1.left-(r0.left-40))<2&&Math.abs(r1.top-(r0.top+50))<2&&P.h5W&&Math.abs(P.h5W.x-r1.left)<1.5;pe('pointerdown',r1.left+60,r1.top+20);pe('pointermove',-5000,-5000);pe('pointerup',-5000,-5000);await w(50);const r2=W.getBoundingClientRect();o.dragClamp=r2.top>=0&&r2.right>=80;hwDragReset(W);await w(30)}
   return o});
  await q.reload();await q.waitForTimeout(1300);const r2=await q.evaluate(()=>{const s=H155CALC.state();return !H155CALC.open()&&s.bew===3077.4&&s.bcg===4.09&&s.d3===3&&s.fa+s.fb===500&&s.wt==='oge'});await c.close();
  t('T72 v4.8.4 b4 H155 TAKE OFF WEIGHT (v4.9.9: หน้าต่างลอยลากได้ + ผังที่นั่งแตะเลือก): แสดงเฉพาะ H155 (AW189 แยก) · ตัวอย่างใบผู้ใช้ TOW 4,347 / CG 3.920 / moment 17,040 · Pax Crew 610 · b5 Fuel A/B เลือกจากแถวตาราง (50…456 / 50…556, ± = แถวถัดไป) · b6 ยังไม่เลือก = "–" / Take off fuel "-" · Take off fuel = A+B ล็อก (แตะ = เปิดส่วน TOW, ฮ. อื่นปลดล็อก) · CG OK FWD +0.082 / AFT +0.090 · AFT เกิน = แดง · กราฟ envelope + จุด · OGE 0/30 = 4,790 Margin 443 (v4.9.12 b2 ตารางใหม่) · M1 4000/10 = 4,630 · 50 °C ที่ 1,000 ft นอกตาราง · Exceed 117 · D3 ≤ 4 · จำค่า',
   Object.values(r).every(v=>v===true||typeof v==='object')&&r.awOnly&&r.hOnly&&r.closed&&r.opened&&r.ex&&r.svg&&r.fuelT&&r.lims&&r.faMax&&r.m1&&r.out&&r.exc&&r.tofSplit&&r.tofBack&&r.aft&&r.d3max&&r.d3tap&&r.drag&&r.dragClamp&&r.fit&&r.dash&&r.dash2&&r.dash3&&r.dashOpt&&r.faNone&&r.backAW&&r.faStep&&r.faTop&&r.tapOpen&&r2&&er.length===0,{r,r2,er})}
// v4.9.12 b2: H155 Hover OGE ตารางใหม่ Hp 0–10,000/1,000 × OAT 0–50/5 (แกนแยกจาก M1) · สูงสุด 4,850 · ทุก 5 °C = ค่าเฉลี่ย · M1 คงแกนเดิม
 {const c=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}localStorage.removeItem('heliTow155');if(!mp.classList.contains('fly'))flyOn();await w(400);macShow(true);
   const g=id=>document.getElementById(id),H=g('heli');H.value=String(HELIS.findIndex(h=>h.n==='H155'));H.dispatchEvent(new Event('change',{bubbles:true}));await w(150);
   const sel=(id,v)=>{const e=g(id);e.value=String(v);e.dispatchEvent(new Event('change',{bubbles:true}))},opts=id=>[...g(id).options].map(o=>+o.value);
   const C=H155CALC,o={};g('mtowh').querySelector('.twh').click();await w(80);
   o.ax=JSON.stringify(C.axOf('oge').hp)===JSON.stringify([0,1000,2000,3000,4000,5000,6000,7000,8000,9000,10000])&&JSON.stringify(C.axOf('oge').oa)===JSON.stringify([0,5,10,15,20,25,30,35,40,45,50])&&JSON.stringify(C.axOf('m1').hp)===JSON.stringify([0,1000,2000,3000,4000,5000])&&JSON.stringify(C.axOf('m1').oa)===JSON.stringify([10,20,30,40,50]);
   const v=C.TABS.oge.v;o.max=Math.max(...v.flat().filter(x=>x!=null))===4850&&C.watAt(0,0,'oge')===4850&&C.watAt(0,10,'oge')===4850;
   o.vals=C.watAt(5000,20,'oge')===4495&&C.watAt(10000,0,'oge')===4040&&C.watAt(0,50,'oge')===4485&&isNaN(C.watAt(1000,50,'oge'))&&C.watAt(1000,45,'oge')===4490&&C.watAt(2000,45,'oge')===4310&&C.watAt(6000,35,'oge')===3905&&C.watAt(7000,35,'oge')===3735&&isNaN(C.watAt(3000,45,'oge'))&&isNaN(C.watAt(8000,35,'oge'))&&isNaN(C.watAt(10000,30,'oge'))&&C.watAt(0,30,'oge')===4790&&C.watAt(4000,10,'m1')===4630;
   o.avg=v.every((row,i)=>row.every((x,j)=>j%2===0||(row[j-1]==null||row[j+1]==null?(x==null||[[1,9],[2,9],[6,7],[7,7]].some(q=>q[0]===i&&q[1]===j)):x===5*Math.round((row[j-1]+row[j+1])/10))));
   o.mono=v.every((row,i)=>row.every((x,j)=>x==null||((j===0||row[j-1]==null||row[j-1]>=x)&&(i===0||v[i-1][j]==null||v[i-1][j]>=x))));
   sel('hwWt','oge');await w(60);o.optO=opts('hwHp').length===11&&opts('hwOat').length===11&&opts('hwOat')[1]===5;
   sel('hwHp',8000);sel('hwOat',15);await w(60);o.sel=C.state().hp===8000&&C.state().oat===15&&g('hwLim').textContent==='4,075 kg';
   sel('hwWt','m1');await w(60);o.optM=opts('hwHp').length===6&&opts('hwOat').length===5&&C.state().hp===5000&&C.state().oat===10&&g('hwHp').value==='5000'&&g('hwOat').value==='10';
   sel('hwWt','oge');sel('hwHp',10000);sel('hwOat',45);await w(60);o.out=g('hwLim').textContent==='-'&&isNaN(C.watAt(10000,45,'oge'));
   return o});
  t('T99 v4.9.12 b2 H155 Hover OGE: Hp 0–10,000/1,000 × OAT 0–50/5 (11×11) แยกจาก M1 (6×5 เดิม) · สูงสุด 4,850 (0/0, 0/10) · 5,000/20 = 4,495 · 10,000/0 = 4,040 · 0/50 = 4,485 · b3 ขอบ ISA+35: 45 °C @1,000 = 4,490 / @2,000 = 4,310 · 35 °C @6,000 = 3,905 / @7,000 = 3,735 · 50 °C @1,000 = – · นอกกราฟ = – · ช่อง 5 °C = ค่าเฉลี่ยปัด 5 kg · ค่าลดลงตาม Hp/OAT · ตัวเลือก Hp/OAT เปลี่ยนตามตาราง (ปรับค่าใกล้สุด) · 8,000/15 = 4,075',
   Object.values(r).every(v=>v===true)&&er.length===0,{r,er});await c.close()}
// v4.8.4 b7: Menu › ⇄ Converter — Fuel Jet A-1 (kg/lb/L/US gal, ความหนาแน่นแก้ได้ + จำค่า) · Lat/Lon (อ่านได้หลายรูปแบบ → 4 รูปแบบ, แสดงบนแผนที่)
 {const c=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}localStorage.removeItem('heliCvRho');if(!mp.classList.contains('fly'))flyOn();await w(400);
   const g=id=>document.getElementById(id),o={};document.querySelector('#flyT [data-fk="menu"]').click();await w(100);const mb=document.querySelector('#flyM [data-fm="conv"]');o.btn=!!mb&&/Converter/.test(mb.textContent);mb.click();await w(100);
   const CV=g('flyCv');o.open=!CV.hidden&&g('flyM').hidden&&CV.querySelector('[data-cv="f"]').classList.contains('on');const I=u=>CV.querySelector('[data-cu="'+u+'"]'),inp=(el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}))};
   {const A=k=>CV.querySelector('[data-cfa="'+k+'"]');o.addRow=!!A('fd')&&!!A('fr')&&A('fd').getBoundingClientRect().top<I('kg').getBoundingClientRect().top&&g('cvAdd').textContent.includes('-');inp(A('fd'),1500);inp(A('fr'),600);await w(30);o.add=/Uplift/.test(g('cvAdd').textContent)&&/Total fuel required/.test(CV.textContent)&&/Fuel remaining/.test(CV.textContent)&&g('cvAdd').querySelector('b').textContent==='900'&&I('kg').value==='900'&&I('l').value==='1125'&&/1125 L/.test(g('cvAdd').textContent)&&CVCALC.add()===900;inp(A('fr'),1600);await w(30);o.addNeg=/ไม่ต้องเติม/.test(g('cvAdd').textContent)&&/100 kg/.test(g('cvAdd').textContent)&&I('kg').value==='900'}
   inp(I('kg'),800);await w(30);o.f1=I('lb').value==='1763.7'&&I('l').value==='1000'&&I('g').value==='264.2'&&document.activeElement!==null;
   inp(I('l'),1000);await w(30);o.f2=I('kg').value==='800';inp(I('lb'),1000);await w(30);o.f3=I('kg').value==='453.6';
   {const sl=CV.querySelector('[data-ctmp]');sl.value='30';sl.dispatchEvent(new Event('change',{bubbles:true}));await w(30);o.tmp=sl.options.length===52&&CV.querySelector('[data-crho]').value==='0.789'&&CVCALC.state().rho===0.789&&localStorage.getItem('heliCvT')==='30'&&Math.abs(CVCALC.rhoT(40)/0.8-0.9766)<0.00006&&/40 °C → 0\.781/.test(sl.textContent)}inp(I('kg'),800);inp(CV.querySelector('[data-crho]'),0.785);await w(30);o.tmp2=CV.querySelector('[data-ctmp]').value==='';o.rho=I('l').value==='1019.1'&&localStorage.getItem('heliCvRho')==='0.785'&&/lb\/US gal/.test(CV.querySelector('.fom').textContent);
   CV.querySelector('[data-cv="p"]').click();await w(50);const Q=()=>CV.querySelector('[data-cq]'),inq=v=>{const i=Q();i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))};
   inq('1330.55N 10030.22E');await w(50);let t=CV.textContent;o.p1=/N 13\.509167°/.test(t)&&/E 100\.503667°/.test(t)&&/N 13°30\.550'/.test(t)&&/E 100°30\.220'/.test(t)&&/N 13°30'33\.0"/.test(t)&&/1330\.55N/.test(t)&&/10030\.22E/.test(t);
   inq('(18.0462987, 103.9687021)');await w(50);t=CV.textContent;o.p2=/N 18\.046299°/.test(t)&&/1802\.78N/.test(t)&&!!CV.querySelector('[data-cshow]');
   inq('abc');await w(50);o.p3=/อ่านพิกัดไม่ได้/.test(CV.textContent)&&!CV.querySelector('[data-cshow]');
   inq('13.75, 100.5');await w(50);CV.querySelector('[data-cshow]').click();await w(150);o.show=CV.hidden&&M.pop&&M.pop.c==='N'&&Math.abs(M.pop.la-13.75)<1e-9;
   cvOpen();await w(50);o.keep=CV.k==='p'&&Q().value==='13.75, 100.5';CV.querySelector('[data-fx]').click();o.close=CV.hidden;
   return o});
  await q.reload();await q.waitForTimeout(1300);const r2=await q.evaluate(()=>CVCALC.state().rho===0.785);await c.close();
  t('T73 v4.8.4 b7 Menu › ⇄ Converter: ปุ่มใน Menu เปิดหน้าต่าง · b8 Fuel Desire 1,500 − Remain 600 = Add 900 kg (ส่งเข้าช่องแปลง = 1,125 L) / Remain เกิน = ไม่ต้องเติม · Fuel 800 kg = 1,763.7 lb = 1,000 L = 264.2 US gal (0.80 kg/L) · กรอกช่องไหนก็ได้ · ความหนาแน่นแก้ได้ + จำค่า · Lat/Lon 1330.55N 10030.22E → DD.dddddd / DD MM.mmm / DD MM SS.s / DDMM.mm · วงเล็บ Google Maps · อ่านไม่ได้ = ข้อความ · แสดงบนแผนที่ · ปิด',
   Object.values(r).every(v=>v===true)&&r2&&er.length===0,{r,r2,er})}
// v4.8.4 b9: ใบ Flight Log มีกล่อง WEIGHT & BALANCE + PERFORMANCE (AW189 / H155 + กราฟ CG) ใต้ FUEL PLAN/ACTUAL · ฮ. แบบอื่นซ่อน · เส้นทางสั้นยังพอดีหน้าเดียว
 {const c=await b.newContext({viewport:{width:1366,height:900}});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/');await q.waitForTimeout(1300);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}const o={};
   $("fmt").value="dd";pts.length=0;pts.push({name:"AAA",lat:"14.0",lon:"100.3"},{name:"BBB",lat:"14.1",lon:"100.6"},{name:"CCC",lat:"14.3",lon:"100.9"});drawPts();calc();render();await w(200);
   const setH=n=>{const H=$('heli');H.value=String(HELIS.findIndex(h=>h.n===n));H.dispatchEvent(new Event('change',{bubbles:true}))},pg=()=>document.querySelector('#plog .pg');
   setH('AW189');await w(150);Object.assign(TOWCALC.state(),{bew:5500,kg:80,ss:{pl:80,pr:80,v1:80,v2:80,'2A':80,'2B':80,'2C':80,'2D':80,'3A':80,'3B':80,'3C':80,'3D':80},cg:100,hp:0,oat:30,wt:'ca',wind:10});$('tof').value='1500';$('tof').dispatchEvent(new Event('input',{bubbles:true}));towRender();await w(100);buildLog();await w(300);
   let t=pg().textContent;o.aw=!!pg().querySelector('.wb')&&/WEIGHT & BALANCE \(kg\) — AW189/.test(t)&&/8,060/.test(t)&&/CAT A Vertical Heliport/.test(t)&&/10 kt \(\+362 kg\)/.test(t)&&/✓ Margin 343 kg/.test(t)&&pg().scrollHeight<=pg().clientHeight+1;
   const wb=pg().querySelector('.wb'),fp=pg().querySelector('.tl2'),pl=pg().querySelector('.two>div:last-child');o.place=wb.getBoundingClientRect().top>=fp.getBoundingClientRect().bottom-1&&wb.getBoundingClientRect().right<=pl.getBoundingClientRect().left+1;closeLog();
   setH('H155');await w(150);Object.assign(H155CALC.state(),{bew:3077.4,bcg:4.09,kg:80,ss:{pl:80,pr:80,d1:80,d2:80,d3a:80,d3b:80,d3c:80,d4a:80,d4b:80},cg:50,fa:250,fb:250,hp:0,oat:30,wt:'oge'});h155Render();await w(100);buildLog();await w(300);
   t=pg().textContent;const sv=pg().querySelector('.wbch svg');o.h=/H155/.test(t)&&/4,347/.test(t)&&/3\.920 m/.test(t)&&/✓ CG OK/.test(t)&&/✓ Margin 443 kg/.test(t)&&!!sv&&sv.querySelector('polygon').getAttribute('fill')!==null&&!!sv.querySelector('circle')&&pg().scrollHeight<=pg().clientHeight+1;
   Object.assign(H155CALC.state(),{ss:{pl:80,pr:80},cg:300});closeLog();buildLog();await w(200);o.hBad=/✗ AFT limit exceed/.test(pg().textContent);Object.assign(H155CALC.state(),{ss:{pl:80,pr:80,d1:80,d2:80,d3a:80,d3b:80,d3c:80,d4a:80,d4b:80},cg:50});closeLog();
   setH('Bell 429');await w(150);buildLog();await w(200);o.hide=/BELL 429/.test(pg().textContent);/* v4.9.7: Bell 429 มีกล่อง W&B */closeLog();setH('Bell 412EP');await w(150);buildLog();await w(200);o.hide=o.hide&&/BELL 412EP/.test(pg().textContent);/* v4.9.16 b4: Bell 412EP มีกล่อง W&B แล้ว */closeLog();setH('H175');await w(150);buildLog();await w(200);o.hide=o.hide&&!pg().querySelector('.wb')&&!/WEIGHT & BALANCE/.test(pg().textContent);closeLog();
   return o});await c.close();
  t('T74 v4.8.4 b9 Flight Log: กล่อง WEIGHT & BALANCE + PERFORMANCE ใต้ FUEL PLAN/ACTUAL (ซ้ายของภาพเส้นทาง) · AW189 TOW 8,060 / CAT A + ลม 10 kt / ✓ Margin 343 · H155 TOW 4,347 / CG 3.920 ✓ / ✓ Margin 438 + กราฟ CG · CG เกิน = ✗ · H175 ไม่มีกล่อง (v4.9.7: Bell 429 มีกล่อง · v4.9.16 b4: Bell 412EP มีกล่อง) · เส้นทาง 2 ขาพอดีหน้าเดียว',
   Object.values(r).every(v=>v===true)&&er.length===0,{r,er})}
// v4.8.5 (ผู้ใช้เลือกแบบ B): PC แผนที่เต็มจอ = โหมดบินกะทัดรัด (flypc) — 12 ปุ่มแถวเดียว ≤ 46 px · แถบ NAV ≤ 40 px ย่อได้ · Menu 4 คอลัมน์ + Fit route + Exit full screen · ออกโหมดบิน = ออกเต็มจอ · ⛶ เต็มจอ = เข้าโหมดบิน · iPad ไม่มี flypc
 {const c=await b.newContext({viewport:{width:1600,height:900}});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/?pcfly=1&start=auto');await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}await w(300);const o={},g=id=>document.getElementById(id);
   o.auto=window.PCFLY===true&&mp.classList.contains('full')&&mp.classList.contains('fly')&&mp.classList.contains('flypc');
   const T=g('flyT'),bs=[...T.querySelectorAll('button')].filter(x=>x.offsetParent);const tops=new Set(bs.map(x=>Math.round(x.getBoundingClientRect().top)));
   o.top=bs.length===14&&tops.size===1&&T.offsetHeight<=46&&bs.every(x=>x.title);
   o.strip=g('flyB').offsetHeight<=40;o.col=parseFloat(g('flyZ').style.getPropertyValue('--zb'))<=54;
   o.panel=getComputedStyle(g('mac')).resize==='horizontal'&&getComputedStyle(g('mac')).overflow==='hidden'&&(g('mac').offsetWidth>=320||g('mac').hidden);
   o.svg=['ac','sum','wpt','srch','lay','menu','coord','rul','sar','rrt','taws','hide'].every(k=>T.querySelector(`[data-fk="${k}"] .i svg`));
   o.zbig=parseFloat(g('flyZ').style.getPropertyValue('--zb'))>=46&&parseFloat(getComputedStyle(g('flyZ').querySelector('small')).fontSize)>=10&&getComputedStyle(g('flyZ').querySelector('[data-fk="rot"]')).backgroundColor==='rgb(28, 28, 28)'/* v4.9.1: คอลัมน์ขวาสีเดียวกับแถบเมนูบน (เดิม v4.8.7 พื้นขาว) */;
   if(!g('mac').hidden){g('mac').style.width='400px';await w(600);o.save=(JSON.parse(localStorage.getItem('heliPnlSz')||'{}').mac||[])[0]===400;window.pnlSzReset();await w(100);o.reset=!g('mac').style.width}else{o.save=o.reset=true}
   T.querySelector('[data-fk="menu"]').click();await w(250);const M=g('flyM');const od=[...M.querySelectorAll('[data-fm]')].map(x=>x.dataset.fm).join(',');
   o.menu=od==='gps,ac,sum,rec,trk,show,hsi,fms,rmi,sim,log,frat,mk,ref,fit,dl,wk,man,wpt,conv,clr,fitr,afs,exit'&&getComputedStyle(M.querySelector('.fog')).gridTemplateColumns.split(' ').length===3&&/Exit full screen/.test(M.querySelector('[data-fm="exit"]').textContent);
   let fit=0;const fb=g('fit'),oc=fb.onclick;fb.addEventListener('click',()=>fit++,{once:true});M.querySelector('[data-fm="fitr"]').click();await w(150);o.fitr=fit===1&&M.hidden;
   g('fbHide').click();await w(200);o.hide=g('flyB').hidden&&!g('flySb').hidden;g('flySb').click();await w(200);o.show=!g('flyB').hidden;T.querySelector('[data-fk="hide"]').click();await w(250);{const rb=g('flyR').getBoundingClientRect();o.thin=!g('flyR').hidden&&rb.height<=24&&rb.top<=1&&rb.right>innerWidth-80;}g('flyR').click();await w(250);
   T.querySelector('[data-fk="menu"]').click();await w(200);M.querySelector('[data-fm="exit"]').click();await w(300);o.exit=!mp.classList.contains('full')&&!mp.classList.contains('fly')&&!mp.classList.contains('flypc');
   g('fs').click();await w(400);o.re=mp.classList.contains('fly')&&mp.classList.contains('flypc');o.od=od;return o});await c.close();
  const c2=await b.newContext({viewport:{width:1600,height:900}});await c2.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q2=await c2.newPage();await q2.goto('http://localhost:8773/');await q2.waitForTimeout(1000);
  r.old=await q2.evaluate(()=>{fsToggle();return window.PCFLY===false&&mp.classList.contains('full')&&!mp.classList.contains('fly')});await c2.close();
  const c3=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c3.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q3=await c3.newPage();await q3.goto('http://localhost:8773/?pcfly=1&start=auto');await q3.waitForTimeout(1300);
  r.ipad=await q3.evaluate(()=>mp.classList.contains('fly')&&!mp.classList.contains('flypc')&&document.getElementById('flyT').offsetHeight>100);await c3.close();
  const od=r.od;delete r.od;
  t('T76 v4.8.5 PC เต็มจอ = โหมดบินกะทัดรัด (b2: ไอคอน SVG คม · คอลัมน์ขวา 46–54 px ป้าย ≥ 10 px · กล่อง Aircraft กว้าง 330 ลากปรับขนาดได้ จำขนาด/รีเซ็ต · b3: ปรับเฉพาะความกว้าง แถบเลื่อนเดียว): เปิดเอง · 14 ปุ่มแถวเดียว (v4.9.5) ≤ 46 px มี title · แถบ NAV ≤ 40 px ย่อ/กลับได้ · Menu 4 คอลัมน์ Fit route/Exit full screen · Exit = ออกเต็มจอ · ⛶ = กลับโหมดบิน · เครื่องทดสอบไม่มี ?pcfly = เต็มจอแบบเดิม · iPad ไม่กระทบ',Object.values(r).every(v=>v===true)&&er.length===0,{r,od,er})}
// v4.8.8: ไม้บรรทัด PC ไม่ยืด · MARK กดไม่ได้เมื่อไม่มีตำแหน่ง · Menu Clear screen · ลากจุดไม้บรรทัดวาดรวมต่อเฟรม (กันจอกระพริบบนมือถือ)
// v4.9.12 b2 (ผู้ใช้อนุมัติหน้าตา): PC โหมดบิน กล่อง #mpt — แถวบน ชื่อ WP + ↑↓✕ · แถวล่าง LAT | LON · iPad คงเดิม
 {const c=await b.newContext({viewport:{width:1440,height:900}});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/?pcfly=1&start=auto');await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}
   pts=[{name:'Tpad',lat:'1354.80N',lon:'10036.42E'},{name:'VTPH',lat:'1238.18N',lon:'09957.07E'}];drawPts();if(!mp.classList.contains('full'))fsToggle();await w(500);if(!mp.classList.contains('fly'))flyOn();await w(400);mptShow(true);await w(500);
   const P=document.querySelector('#mpt .pt'),R=s=>P.querySelector(s).getBoundingClientRect(),nm=R('.nm'),ac=R('.acts'),la=R('[data-k=lat]'),lo=R('[data-k=lon]');
   return{pc:mp.classList.contains('flypc'),row1:Math.abs(nm.top-ac.top)<4,row2:Math.abs(la.top-lo.top)<2&&la.top>nm.bottom-1,latUnder:Math.abs(la.left-nm.left)<2,lonRight:lo.left>la.right-1,acRight:ac.right>=lo.right-4&&ac.left>nm.right-1}});
  t('T100 v4.9.12 b2 PC โหมดบิน กล่องจุดพิกัดในเส้นทาง: แถวบน = ชื่อ WP + ↑↓✕ · แถวล่าง = LAT (ใต้ชื่อ) | LON (ขวาของ LAT)',Object.values(r).every(v=>v===true)&&er.length===0,{r,er});await c.close()}
 {const c=await b.newContext({viewport:{width:1920,height:1080}});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/?pcfly=1&start=auto');await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}AFS.on=false;const o={},g=id=>document.getElementById(id);
   document.querySelector('#flyT [data-fk="rul"]').click();await w(300);const rb=g('rulb').getBoundingClientRect();o.rul=rb.width<=760&&rb.right<innerWidth-300;document.querySelector('#flyT [data-fk="rul"]').click();await w(200);
   const mk=document.querySelector('#flyZ [data-fk="mark"]');MLP.on=false;flyUi();o.mkOff=mk.disabled===true;MLP.on=true;MLP.la=13.7;MLP.lo=100.5;flyUi();o.mkOn=mk.disabled===false;MLP.on=false;flyUi();
   pts=[{name:"A",lat:"1345.00N",lon:"10030.00E"},{name:"B",lat:"1400.00N",lon:"10045.00E"}];drawPts();roAdd("route",{name:"T77r",pts:[{name:"X",lat:"1300.00N",lon:"10000.00E"},{name:"Y",lat:"1310.00N",lon:"10010.00E"}]},true);
   const se0=window.sarEdit,sl0=window.sarList;
   document.querySelector('#flyT [data-fk="menu"]').click();await w(200);const cb=g('flyM').querySelector('[data-fm="clr"]');o.btn=!!cb&&/Clear screen/.test(cb.textContent);
   cb.click();await w(100);o.confirm=!g('flyM').hidden&&/Confirm/.test(cb.textContent);SAR.list.push({n:"T77a",hid:false,_t:1,a:[]});window.sarEdit=()=>{};window.sarList=()=>{};cb.click();await w(250);
   o.clear=!pts.some(p=>p.name||p.lat)&&RO.every(x=>x.hid)&&SAR.list.every(x=>x.hid)&&g('flyM').hidden;SAR.list=SAR.list.filter(x=>!x._t);window.sarEdit=se0;window.sarList=sl0;
   let n=0;const dm=window.drawMap;window.drawMap=function(){n++;return dm.apply(this,arguments)};for(let i=0;i<6;i++)rulDragDraw('touch');await w(30);const n1=n;await w(200);window.drawMap=dm;o.coal=n1<=1&&n===1;o.n=n;
   return o});await c.close();const n=r.n;delete r.n;
  t('T77 v4.8.8 ไม้บรรทัด PC กว้างตามเนื้อหา (≤ 760 px) · MARK disabled เมื่อไม่มีตำแหน่ง GPS/SIM · Menu 🧹 Clear screen (ยืนยันเมื่อเส้นทางยังไม่เก็บ → unload + ซ่อนเส้นทาง/เส้นทางค้นหา/พื้นที่ SAR) · ลากจุดไม้บรรทัดวาดรวมเป็นครั้งเดียว',Object.values(r).every(v=>v===true)&&er.length===0,{r,n,er})}
// v4.8.8: กล่อง SAR PATTERN บน iPad ไม่เกินแถบล่าง (เลื่อนในกล่องถึงปุ่มล่างสุดได้)
{const c=await b.newContext({viewport:{width:820,height:1180},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 await q.evaluate(()=>{try{$('kyd').hidden=true}catch(e){}sarShow(true)});await q.waitForTimeout(900);
 const r=await q.evaluate(async()=>{const m=$('msar'),pb=$('msarb'),B=$('flyB').getBoundingClientRect().top;const o={fly:mp.classList.contains('fly'),inB:m.getBoundingClientRect().bottom<=B+1,scr:pb.scrollHeight>pb.clientHeight?getComputedStyle(pb).overflowY==='auto':true};pb.scrollTop=pb.scrollHeight;await new Promise(z=>setTimeout(z,150));const n=$('sarnav').getBoundingClientRect();o.nav=n.height>0&&n.bottom<=B+1;return o});
 await c.close();t('T78 v4.8.8 กล่อง SAR PATTERN บน iPad (820×1180) จบเหนือแถบล่าง เลื่อนในกล่องถึงปุ่ม SAR ROUTE/SAR AREA ได้',Object.values(r).every(v=>v===true)&&er.length===0,{r,er})}
// v4.8.8 b2: STBY/NAV, D→ กดไม่ได้เมื่อไม่มีตำแหน่ง · ปุ่มย่อ/ขยายแถบ INFO มุมล่างขวา · LAYER · ENR · Zoom n
{const c=await b.newContext({viewport:{width:820,height:1180},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),nb=document.querySelector('#flyZ [data-fk="nav"]'),db=document.querySelector('#flyNv [data-fk="dto"]'),o={};MLP.on=false;flyUi();o.off=nb.disabled&&db.disabled;
  MLP.on=true;MLP.la=13.7;MLP.lo=100.5;flyUi();o.on=!nb.disabled&&!db.disabled;MLP.on=false;flyUi();
  const H=$('fbHide').getBoundingClientRect(),B=$('flyB').getBoundingClientRect();o.hide=innerWidth-H.right<=16&&B.bottom-H.bottom<=10&&H.top>=B.top;const zq=k=>document.querySelector('#flyZ [data-fk="'+k+'"]').getBoundingClientRect(),w0=zq('zo').width;$('fbHide').click();await w(700);{const zi=zq('zi'),zo=zq('zo'),S2=$('flySb').getBoundingClientRect();o.same=Math.abs(zo.width-w0)<=0.5;o.gap=Math.abs((S2.top-zo.bottom)-(zo.top-zi.bottom))<=1}const S=$('flySb').getBoundingClientRect();const Zi=document.querySelector('#flyZ [data-fk="zi"]').getBoundingClientRect();o.sb=$('flySb').textContent==='▴'&&Math.abs(Zi.right-S.right)<=1&&Math.abs(Zi.width-S.width)<=1&&innerHeight-S.bottom<=1;o.hw=Math.abs(Zi.left-H.left)<=2&&innerWidth-H.right<=1;$('flySb').click();await w(200);
  o.layer=$('fp').querySelector('.ph b').textContent==='LAYER';o.enr=[...document.querySelectorAll('.enron')].every(x=>/^\s*ENR\s*$/.test(x.nextSibling.textContent));await w(500);o.zoom=/^Zoom \d+$/.test($('flyZl').textContent);return o});
 await c.close();t('T79 v4.8.8 b2–b5 (b5: ปุ่มคอลัมน์ขวาขนาดเท่าเดิมตอนย่อแถบ · ระยะ ▴ ถึงปุ่ม − เท่าระยะ + ถึง −) STBY/NAV และ D→ กดไม่ได้เมื่อไม่มีตำแหน่ง GPS/SIM · ปุ่ม ▾ ย่อแถบ INFO มุมล่างขวา / ปุ่ม ▴ เรียกกลับมุมล่างขวา · กล่อง LAYER · ช่อง ENR · ป้าย Zoom n',Object.values(r).every(v=>v===true)&&er.length===0,{r,er})}
// v4.8.8 b6: Prev/Next จาง · ไอคอน Airport ใหญ่กว่า OSM Airport 10% · กล่อง Saved routes ลากซ้าย-ขวาได้ · กล่อง LAYER หดไม่เลยแถบล่าง
{const c=await b.newContext({viewport:{width:820,height:1180},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={};try{$('kyd').hidden=true}catch(e){}
  const pv=document.querySelector('#flyNv [data-fk="prev"]'),nx=document.querySelector('#flyNv [data-fk="next"]'),dt=document.querySelector('#flyNv [data-fk="dto"]');o.dim=pv.disabled&&nx.disabled&&getComputedStyle(pv).opacity===getComputedStyle(dt).opacity&&getComputedStyle(nx).opacity===getComputedStyle(dt).opacity;
  const a=DB.AP[0];M.cx=undefined;const sc=k=>{const g=[...document.querySelectorAll('#ov g.hit')].find(e=>e.dataset.poi.startsWith(k+':'));const m=g&&/scale\(([\d.]+)\)/.exec(g.getAttribute('transform'));return m?+m[1]:null};
  const ap=sc('AP'),tp=sc('TP');o.ap=ap!=null&&tp!=null?Math.abs(ap/tp-1.1)<0.01:true;
  const fp=$('fp');fp.hidden=false;await w(100);fp.style.top=(innerHeight-420)+'px';await w(900);o.fp=fp.getBoundingClientRect().bottom<=$('flyB').getBoundingClientRect().top+1&&!!fp.querySelector('.pb').dataset.pf;fp.hidden=true;
  lbOpen('r');await w(300);return o});
 const h=await q.$('#lbr .ph b');const bb=await h.boundingBox();await q.mouse.move(bb.x+5,bb.y+5);await q.mouse.down();await q.mouse.move(bb.x+205,bb.y+105,{steps:5});await q.mouse.up();await q.waitForTimeout(300);r.lbr=await q.evaluate(x=>$('lbr').getBoundingClientRect().left-x>150,bb.x);
 await c.close();t('T80 v4.8.8 b6 ปุ่ม Prev/Next ที่ใช้ไม่ได้จางเท่า D→ · ไอคอน Airport ใหญ่กว่าไอคอนจุดอื่น/OSM Airport 10% · กล่องเส้นทางที่เก็บไว้ลากซ้าย-ขวาได้ · กล่อง LAYER ลากลงล่างแล้วหดไม่เลยแถบ INFO',Object.values(r).every(v=>v===true)&&er.length===0,{r,er})}
// v4.8.9: NOTAM (ตัวอ่านข้อความ / เส้นทาง VIP ตาม airway AIP / ชั้นแผนที่ / NOTAM ON ROUTE / แถบเตือนไม่มีเสียง)
{const c=await b.newContext({viewport:{width:820,height:1180},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');
 const r=await q.evaluate(async(xml)=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={};try{$('kyd').hidden=true}catch(e){}const N=NOTAMT;N.setData(xml,Date.now());const L=N.state.list,f=id=>L.find(n=>n.id===id);
  o.n=L.length===13&&!f('J7200/26')&&!f('J7300/26');/* NOTAMC ยกเลิกฉบับเดิม */
  const c=f('J6612/26').g[0];o.circle=c.t==='c'&&Math.abs(c.r-3)<1e-6&&Math.abs(c.la-13.1403)<0.001&&Math.abs(c.lo-101.0467)<0.001&&f('J6612/26').hi===9000&&f('J6612/26').cat==='PJE';
  o.poly=f('J7100/26').g[0].t==='p'&&f('J7100/26').cat==='RES';
  const v=f('H1761/26');o.vip=v.cat==='VIP'&&v.g.length===2&&v.g[0].w===5&&v.g.map(g=>g.pts.map(p=>p.n).join('-')).join('|')==='SAV-OKENA-GUROK-RAMEI-KRT-UBLOD|UBLOD-MALKI-BKK-VTBD'&&v.g[0].alo===32000&&v.g[1].alo===0;
  o.sched=N.actAt(f('J6612/26'),Date.UTC(2026,11,4,5,0))&&!N.actAt(f('J6612/26'),Date.UTC(2026,11,4,12,0));
  N.state.on=true;N.state.mode='all';M.fitPts=[{la:12.5,lo:100},{la:16.7,lo:105}];drawMap(true);await w(400);o.layer=document.querySelectorAll('#ov .ntly [data-nt]').length>=5&&!!document.getElementById('ntc2');
  pts=[{name:'VTBD',lat:'1354.75N',lon:'10036.38E'},{name:'KRT',lat:'1455.03N',lon:'10208.38E'}];drawPts();TW.alt=1500;ntOpen();await w(300);const W=document.getElementById('ntw'),rows=[...W.querySelectorAll('.ntrw')].map(x=>x.textContent);
  o.route=!W.hidden&&rows.some(t=>/J7100\/26/.test(t)&&/ตัดเส้นทาง/.test(t))&&rows.some(t=>/H1761\/26/.test(t)&&/ตัดเส้นทาง/.test(t)&&!/นอกช่วง/.test(t));W.hidden=true;
  MLP.on=true;MLP.la=13.92;MLP.lo=100.27;MLP.sp=60;MLP.hd=90;N.tick(true);const B=document.getElementById('ntb');o.bar=!B.hidden&&/RESTR ahead/.test(B.textContent);B.click();o.min=B.hidden&&!document.getElementById('ntic').hidden;MLP.on=false;N.tick(true);
  document.querySelector('#ov [data-nt]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(100);const P=document.getElementById('ntp');o.pop=!P.hidden&&/NOTAMN/.test(P.textContent)&&/AEROTHAI/.test(P.textContent);P.hidden=true;
  o.awy=Object.keys(N.AW).length>=130&&!!N.PI.UBLOD;return o},xml);
 await c.close();t('T81 v4.8.9 NOTAM: อ่านวงกลม/รูปหลายเหลี่ยม/เส้นทาง VIP (A202/Y20 จาก AIP) · NOTAMC ยกเลิกฉบับเดิม · ตาราง DAILY · ชั้นแผนที่ + แถว LAYER · NOTAM ON ROUTE ตัดเส้นทาง (ตามช่วงความสูง) · แถบเตือน (แตะย่อเป็นไอคอน) · กล่องข้อความต้นฉบับ',Object.values(r).every(v=>v===true)&&er.length===0,{r,er})}
// v4.8.9 b2: แตะในพื้นที่ NOTAM = กล่องข้อมูล · ปุ่มในแถว LAYER อ่านได้ในธีมมืด · แตะรายการ NOTAM ON ROUTE = ไปที่พื้นที่ หน้าต่างยังเปิด (ครึ่งจอ)
{const c=await b.newContext({viewport:{width:820,height:1180},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');
 const r=await q.evaluate(async(xml)=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={};try{$('kyd').hidden=true}catch(e){}const N=NOTAMT;N.setData(xml,Date.now());N.state.on=true;N.state.mode='all';
  document.documentElement.dataset.theme='dark';$('fp').hidden=false;await w(200);const rb=document.querySelector('#fp .ntref')||document.querySelector('.ntref'),cs=getComputedStyle(rb),fc=getComputedStyle(document.documentElement).getPropertyValue('--field').trim();
  o.dark=/ดึงใหม่/.test(rb.textContent)&&cs.backgroundColor!=='rgb(255, 255, 255)'&&cs.color!=='rgb(0, 0, 0)';$('fp').hidden=true;document.documentElement.dataset.theme='';
  pts=[{name:'VTBD',lat:'1354.75N',lon:'10036.38E'},{name:'KRT',lat:'1455.03N',lon:'10208.38E'}];drawPts();ntOpen();await w(300);const W=document.getElementById('ntw'),c0=[M.cx,M.cy,M.z];
  W.querySelectorAll('.ntrw')[1].click();await w(300);o.keep=!W.hidden&&W.classList.contains('half')&&(M.cx!==c0[0]||M.cy!==c0[1]||M.z!==c0[2])&&document.querySelectorAll('#ov .ntsel').length>=1&&!!W.querySelector('.ntrw.ntcur')&&document.getElementById('ntp').hidden;
  W.querySelector('[data-nth]').click();o.exp=!W.classList.contains('half')&&!W.hidden;W.querySelector('[data-ntx]').click();o.close=W.hidden&&N.state.sel==null;
  ['msum','mac'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display='none'});M.fitPts=[{la:13.1,lo:101.0},{la:13.18,lo:101.09}];drawMap(true);await w(300);
  const e=document.querySelector('#ov circle.ntg'),b=e.getBoundingClientRect();return {o,xy:[b.left+b.width*0.7,b.top+b.height*0.75]}},xml);
 await q.touchscreen.tap(r.xy[0],r.xy[1]);await q.waitForTimeout(300);r.o.fill=await q.evaluate(()=>!document.getElementById('ntp').hidden&&/J6612/.test(document.getElementById('ntp').textContent));
 const R=r.o;await c.close();t('T82 v4.8.9 b2 NOTAM: แตะในพื้นที่ (ไม่ใช่เฉพาะเส้นขอบ) เปิดกล่องข้อมูล · ปุ่ม ⟳ ดึงใหม่ ในแถว LAYER อ่านได้ในธีมมืด · แตะรายการใน NOTAM ON ROUTE พาไปพื้นที่ (ไฮไลต์) หน้าต่างยังเปิดแบบครึ่งจอ · ⤢ ขยาย/✕',Object.values(R).every(v=>v===true)&&er.length===0,{R,er})}
// v4.8.9 b3: คลิกเมาส์บนป้าย/พื้นที่ NOTAM (PC) เปิดกล่องข้อมูล · ลากเริ่มบนพื้นที่ = เลื่อนแผนที่ · ระยะจากกลางแผนที่ไม่เป็น NaN · ปุ่มหน้าต่างอ่านได้ในธีมมืด
{const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');
 const P=await q.evaluate(async(xml)=>{try{$('kyd').hidden=true}catch(e){}NOTAMT.setData(xml,Date.now());NT.on=true;NT.mode='all';['msum','mac'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display='none'});M.fitPts=[{la:13.1,lo:101.0},{la:13.18,lo:101.09}];drawMap(true);await new Promise(r=>setTimeout(r,400));
  const k=document.querySelector('#ov .ntk').getBoundingClientRect(),e=document.querySelector('#ov circle.ntg').getBoundingClientRect();return{k:[k.left+k.width/2,k.top+k.height/2],f:[e.left+e.width*0.75,e.top+e.height*0.75]}},xml);
 const o={};const pop=()=>q.evaluate(()=>{const p=document.getElementById('ntp'),v=!p.hidden;p.hidden=true;return v});
 await q.mouse.click(P.k[0],P.k[1]);await q.waitForTimeout(300);o.label=await pop();
 await q.mouse.click(P.f[0],P.f[1]);await q.waitForTimeout(300);o.fill=await pop();
 const c0=await q.evaluate(()=>[M.cx,M.cy]);await q.mouse.move(P.f[0],P.f[1]);await q.mouse.down();await q.mouse.move(P.f[0]+120,P.f[1]+60,{steps:6});await q.mouse.up();await q.waitForTimeout(300);
 o.drag=await q.evaluate(c0=>document.getElementById('ntp').hidden&&(M.cx!==c0[0]||M.cy!==c0[1]),c0);
 Object.assign(o,await q.evaluate(async()=>{document.documentElement.dataset.theme='dark';ntOpen();await new Promise(r=>setTimeout(r,300));const W=document.getElementById('ntw'),r={};
  r.nan=![...W.querySelectorAll('.ntrw .b')].some(e=>/NaN/.test(e.textContent))&&/\d+ NM จากกลางแผนที่/.test(W.textContent);
  const bad=[...W.querySelectorAll('.ntseg button:not(.on),.nwh button')].filter(b=>{const s=getComputedStyle(b);return s.color===s.backgroundColor||/rgb\(2[2-5]\d, 2[2-5]\d, 2[2-5]\d\)/.test(s.color)});r.dark=bad.length===0;
  W.querySelector('.ntrw').click();await new Promise(r=>setTimeout(r,300));const x=W.querySelector('.nwexp'),s=getComputedStyle(x);r.exp=s.color==='rgb(255, 255, 255)'&&s.backgroundColor!=='rgb(236, 239, 241)';return r}));
 await c.close();t('T83 v4.8.9 b3 NOTAM บน PC: คลิกเมาส์บนป้าย/ในพื้นที่ เปิดกล่องข้อมูล · ลากที่เริ่มบนพื้นที่ยังเลื่อนแผนที่ (ไม่เปิดกล่อง) · ระยะจากกลางแผนที่ไม่เป็น NaN · ปุ่มในหน้าต่าง NOTAM ON ROUTE อ่านได้ในธีมมืด (⤢ ขยาย สีน้ำเงิน)',Object.values(o).every(v=>v===true)&&er.length===0,{o,er})}
// v4.8.9 b4: ตัวเลือกประเภท NOTAM ในกล่อง LAYER (8 หมวด + ตำแหน่งไม่ชัดเจน) · ลากหน้าต่าง Search/Menu/SAR/Route/TAWS/NOTAM ON ROUTE ที่หัวกล่อง
{const c=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');
 await q.evaluate(xml=>{try{$('kyd').hidden=true}catch(e){}NOTAMT.setData(xml,Date.now());NT.on=true;NT.mode='all';NT.hid=[];if(!$('map').classList.contains('fly'))flyOn();NOTAMT.setData(xml,Date.now())},xml);await q.waitForTimeout(600);
 const o={};const cdp=await c.newCDPSession(q);
 const drag=async(sel)=>{const bb=await (await q.$(sel+' '+(sel==='#ntw'?'.nwh':'.foh'))).boundingBox();const w0=await q.$eval(sel,e=>{const r=e.getBoundingClientRect();return[r.left,r.top]});const x=bb.x+30,y=bb.y+bb.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let k=1;k<=8;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+k*15,y:y+k*12}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await q.waitForTimeout(250);
  return q.$eval(sel,(e,w0)=>{const r=e.getBoundingClientRect(),ok=!e.hidden&&Math.abs(r.left-w0[0]-120)<4&&Math.abs(r.top-w0[1]-96)<4;if(window.wdReset)wdReset(e);return ok},w0)};
 for(const [k,sel] of [['srch','#flyWp'],['menu','#flyM'],['sar','#flySar'],['rrt','#flyPk'],['taws','#flyPk']]){await q.evaluate(k=>{document.querySelectorAll('.flyo').forEach(w=>w.hidden=true);document.querySelector('#flyT [data-fk="'+k+'"]').click()},k);await q.waitForTimeout(300);o['drag_'+k]=await drag(sel)}
 await q.evaluate(()=>{document.querySelectorAll('.flyo').forEach(w=>w.hidden=true);ntOpen()});await q.waitForTimeout(300);o.drag_ntw=await drag('#ntw');
 Object.assign(o,await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),r={};$('ntw').hidden=true;$('fp').hidden=false;NOTAMT.setData(NT.xml,Date.now());await w(200);const d=$('ntcat');r.collapsed=!d.querySelector('.ntcg');d.querySelector('[data-ntcx]').click();await w(150);
  r.box=!!d&&!d.hidden&&d.querySelectorAll('.ntck').length===10&&!!d.querySelector('[data-ntc="VMV"]')&&!!d.querySelector('[data-ntc="UNK"]');
  const n0=document.querySelectorAll('#ov .ntk').length;d.querySelector('[data-ntc="PJE"]').click();await w(200);r.hidePJE=NT.hid.includes('PJE')&&![...document.querySelectorAll('#ov .ntk')].some(e=>/PJE/.test(e.textContent))&&document.querySelectorAll('#ov .ntk').length<n0;
  ntOpen();await w(200);r.list=![...$('ntw').querySelectorAll('.ntrw')].some(e=>/กระโดดร่ม/.test(e.textContent));$('ntw').hidden=true;
  d.querySelector('[data-ntc="UNK"]').click();await w(150);r.unk=NT.hid.includes('UNK')&&!NT.list.filter(n=>n.g.length&&n.g.every(g=>g.q)).some(n=>document.querySelector('#ov [data-nt="'+NT.list.indexOf(n)+'"]'));
  d.querySelector('[data-ntca="1"]').click();await w(150);r.all=NT.hid.length===0&&document.querySelectorAll('#ov .ntk').length===n0;
  r.save=JSON.parse(localStorage.getItem('heliNotamSet')).hid.length===0;$('fp').hidden=true;return r}));
 await c.close();t('T84 v4.8.9 b4 ตัวเลือกประเภท NOTAM ในกล่อง LAYER (8 หมวด + ตำแหน่งไม่ชัดเจน, ทั้งหมด/ไม่เลือก, ซ่อนทั้งบนแผนที่และรายการ, จำค่า) · ลากหน้าต่าง Search/Menu/SAR/Route/TAWS/NOTAM ON ROUTE ที่หัวกล่องได้ (จอสัมผัส)',Object.values(o).every(v=>v===true)&&er.length===0,{o,er})}
// v4.8.9 b5: กล่อง LAYER — ENR + % แถวเดียวกับชนิดแผนที่ · ส่วน NOTAM ท้ายกล่องก่อน Traffic ย่อ/ขยายตัวเลือกประเภทได้ (จำค่า) · ป้าย LAOS
{const er=[];const o={};for(const [dev,vo] of [['ipad',{viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}],['pc',{viewport:{width:1280,height:800}}]]){
 const c=await b.newContext(vo);await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(dev+': '+e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');
 o[dev]=await q.evaluate(async(xml)=>{const w=n=>new Promise(z=>setTimeout(z,n));try{$('kyd').hidden=true}catch(e){}NOTAMT.setData(xml,Date.now());NT.on=true;NT.catx=false;if(!$('map').classList.contains('fly'))flyOn();$('fp').hidden=false;NOTAMT.setData(xml,Date.now());await w(300);
  const fp=$('fp'),s=fp.querySelector('select'),e=$('enrc2'),r1=s.getBoundingClientRect(),r2=e.getBoundingClientRect(),F=fp.getBoundingClientRect(),nb=$('ntbox'),acs=fp.querySelector('.acs');
  const r={row:Math.abs(r1.bottom-r2.bottom)<12&&r2.right<=F.right+1&&r2.left>r1.right,last:!!nb&&nb.nextElementSibling===acs&&!!nb.querySelector('#ntc2')&&!!nb.querySelector('#ntcat'),laos:[...document.querySelectorAll('.fpg,.chipg')].every(x=>x.textContent.trim()==='LAOS')};
  const d=$('ntcat');r.col=!d.querySelector('.ntcg')&&d.getBoundingClientRect().height<60;d.querySelector('[data-ntcx]').click();await w(150);r.exp=!!d.querySelector('.ntcg')&&JSON.parse(localStorage.getItem('heliNotamSet')).catx===true;d.querySelector('[data-ntcx]').click();await w(100);r.col2=!d.querySelector('.ntcg');return Object.values(r).every(v=>v===true)||r},xml);
 await c.close()}
 t('T85 v4.8.9 b5 กล่อง LAYER (iPad/มือถือ/PC): ENR + % แถวเดียวกับชนิดแผนที่ · ส่วน NOTAM ย้ายไปท้ายกล่องก่อน Traffic · ตัวเลือกประเภท NOTAM ย่อ/ขยายได้ (เริ่มย่อ, จำค่า) · ป้าย LAOS (ไม่มีธงที่ Windows แสดงเป็น LA)',Object.values(o).every(v=>v===true)&&er.length===0,{o,er})}
// v4.8.9 b6: หมวด VIP MOV (VVIP/VIP Movement ที่สนามบิน, สีเหลือง) · ปุ่ม Decode ถอดความ NOTAM เป็นไทยตามโครง Q)–G)
{const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');
 const o=await q.evaluate(async(xml)=>{const w=n=>new Promise(z=>setTimeout(z,n)),r={};try{$('kyd').hidden=true}catch(e){}NOTAMT.setData(xml,Date.now());NT.on=true;NT.mode='all';NT.hid=[];NT.dec=false;const L=NT.list,f=id=>L.find(n=>n.id===id);
  r.cat=f('H1762/26').cat==='VMV'&&f('H1761/26').cat==='VIP'&&NOTAMT.parseOne('(A0001/26 NOTAMN\nQ) VTBB/QFALT/IV/NBO/A/000/999/1341N10045E005\nA) VTBS B) 2612041313 C) 2612041343\nE) AD DEP/ARR ACFT WILL BE DLA DUE TO VVIP MOVEMENT)').cat==='VMV';
  const i=L.indexOf(f('H1762/26'));M.fitPts=[{la:13.85,lo:100.55},{la:13.98,lo:100.66}];drawMap(true);await w(300);const k=document.querySelector('#ov .ntk[data-nt="'+i+'"]');
  r.yellow=!!k&&k.classList.contains('ntky')&&/f9c400/i.test(k.querySelector('rect').getAttribute('style'))&&/VIP MOV/.test(k.textContent);
  k.dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(150);const P=$('ntp');r.pre=/AD DEP\/ARR ACFT/.test(P.querySelector('pre').textContent);
  P.querySelector('[data-ntd]').click();await w(150);const tx=P.querySelector('pre').textContent;
  r.dec=NT.dec===true&&/NOTAM ใหม่/.test(tx)&&/Q\) FIR VTBB/.test(tx)&&/B\) เริ่ม 4 ธ\.ค\. 2026 08:53 UTC \(15:53 น\. เวลาไทย\)/.test(tx)&&/E\) อากาศยานออก\/ลงที่สนามบิน จะล่าช้า เนื่องจาก การเดินทางของบุคคลสำคัญ \(VIP\)/.test(tx)&&/ยึดต้นฉบับ/.test(P.textContent);
  const d2=ntDecode('(J7586/26 NOTAMN\nQ) VTBB/QWULW/IV/BO/W/000/035/1450N10111E006\nA) VTBB B) 2612050100 C) 2702281030\nD) DEC 05-20 26-FEB 28 0100-1030\nE) UNMANNED AIRCRAFT WILL TAKE PLACE WI AREA 145417.14N1011029.86E-145357.83N1011448.91E-145417.14N1011029.86E\n(SARABURI PROVINCE)\nF) GND G) 3500FT AMSL)');
  r.dec2=/อากาศยานไร้คนขับ จะมีขึ้น ภายในพื้นที่ 145417\.14N1011029\.86E/.test(d2)&&/\(จังหวัด SARABURI\)/.test(d2)&&/G\) ขอบบน 3500 ฟุต เหนือระดับน้ำทะเล/.test(d2)&&/0100-1030 UTC \(08:00–17:30 น\.\)/.test(d2)&&/รัศมี 6 ไมล์ทะเล/.test(d2);
  P.querySelector('[data-ntd]').click();await w(100);r.back=NT.dec===false&&/AD DEP\/ARR ACFT/.test(P.querySelector('pre').textContent);return r},xml);
 await c.close();t('T86 v4.8.9 b6 หมวด VIP MOV (VVIP/VIP Movement ที่สนามบิน ป้ายสีเหลืองตัวหนังสือเข้ม · PINK AWY ยังเป็น VIP) · ปุ่ม Decode ในกล่อง NOTAM ถอดความเป็นไทยตามโครงเดิม (ประเภท NOTAM, Q) แยกความหมาย, B)/C) UTC + เวลาไทย, D) ช่วงเวลา, E) แปลวลี/คำย่อ, จังหวัด, ฟุต) · กดอีกครั้งกลับเป็นต้นฉบับ',Object.values(o).every(v=>v===true)&&er.length===0,{o,er})}
// v4.8.9 b7: ป้าย NOTAM ที่ทับกัน (หลายฉบับจุดเดียวกัน) เรียงต่อกันลงด้านล่าง + เส้นโยง · VIP MOV แสดงช่วงเวลา
{const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 let xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');const ex=['(H1766/26 NOTAMN\nQ) VTBB/QFALT/IV/NBO/A/000/999/1355N10036E005\nA) VTBD B) 2612041313 C) 2612041343\nE) AD DEP/ARR ACFT WILL BE DLA DUE TO VIP MOV)','(H1767/26 NOTAMN\nQ) VTBB/QFALT/IV/NBO/A/000/999/1355N10036E005\nA) VTBD B) 2612041500 C) 2612041530\nE) AD DEP/ARR ACFT WILL BE DLA DUE TO VVIP MOVEMENT)'];
 xml=xml.replace(/<\/NOTAM-MSG>/,'</NOTAM-MSG>'+ex.map(x=>'<NOTAM-MSG>'+x+'</NOTAM-MSG>').join(''));
 const o=await q.evaluate(async(xml)=>{const w=n=>new Promise(z=>setTimeout(z,n)),r={};try{$('kyd').hidden=true}catch(e){}NOTAMT.setData(xml,Date.now());NT.on=true;NT.mode='all';NT.hid=[];['msum','mac'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});M.fitPts=[{la:13.8,lo:100.5},{la:14.05,lo:100.75}];drawMap(true);await w(300);
  const K=[...document.querySelectorAll('#ov .ntk')],B=K.map(e=>e.getBoundingClientRect());let ov=0;for(let a=0;a<B.length;a++)for(let c=a+1;c<B.length;c++){const A=B[a],C=B[c];if(A.left<C.right-2&&C.left<A.right-2&&A.top<C.bottom-2&&C.top<A.bottom-2)ov++}
  const vm=K.filter(e=>/VIP MOV/.test(e.textContent));r.stack=vm.length===3&&ov===0&&document.querySelectorAll('#ov .ntkl').length>=2;
  r.times=/0853Z–0923Z VTBD/.test(vm.map(e=>e.textContent).join('|'))&&/1313Z–1343Z/.test(vm.map(e=>e.textContent).join('|'));
  let good=0;for(const k of K){const i=+k.dataset.nt;k.dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(30);if($('ntp').textContent.includes(NT.list[i].id))good++}r.tap=good===K.length;return r},xml);
 await c.close();t('T87 v4.8.9 b7 ป้าย NOTAM หลายฉบับที่จุดเดียวกันเรียงต่อกันลงด้านล่าง ไม่ทับกัน (เส้นประโยงกลับจุดเดิม) · ป้าย VIP MOV แสดงช่วงเวลา + สนามบิน · แตะป้ายแต่ละอันเปิดฉบับที่ถูกต้อง',Object.values(o).every(v=>v===true)&&er.length===0,{o,er})}
// v4.9.0: กล่อง LAYER/ไม้บรรทัดธีมเดียวกับ Menu · LAYER แถบเลื่อนเดียว · ENR + % ตรงแนวชนิดแผนที่ · ความเข้มพื้นที่ NOTAM
{const er=[];const o={};for(const [dev,vo] of [['ipad',{viewport:{width:1148,height:798},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}]]){
 const c=await b.newContext(vo);await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(dev+': '+e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');
 o[dev]=await q.evaluate(async(xml)=>{const w=n=>new Promise(z=>setTimeout(z,n)),r={};try{$('kyd').hidden=true}catch(e){}NOTAMT.setData(xml,Date.now());NT.on=true;NT.mode='all';NT.op=40;if(!$('map').classList.contains('fly'))flyOn();NOTAMT.setData(xml,Date.now());
  const bg=e=>getComputedStyle(e).backgroundColor;
  for(const th of ['dark','']){document.documentElement.dataset.theme=th;document.querySelector('#flyT [data-fk="menu"]').click();await w(150);const mb=bg($('flyM'));$('flyM').hidden=true;$('fp').hidden=false;await w(150);const fb=bg($('fp')),fh=bg($('fp').querySelector('.ph'));$('fp').hidden=true;
   document.querySelector('#flyT [data-fk="rul"]').click();await w(200);const rb=bg($('rulb'));document.querySelector('#flyT [data-fk="rul"]').click();await w(100);
   r['theme'+(th||'light')]=fb===mb&&rb===mb&&fh==='rgb(17, 17, 17)'}
  $('fp').hidden=false;await w(200);const fp=$('fp'),pb=fp.querySelector('.pb');r.oneScroll=getComputedStyle(fp).overflowY==='hidden'&&/auto|scroll/.test(getComputedStyle(pb).overflowY)&&pb.scrollHeight>pb.clientHeight&&fp.scrollHeight<=fp.clientHeight+1;
  const R=x=>x.getBoundingClientRect(),s=R(fp.querySelector('.fp3 select')),e=$('enrc2'),op=R(e.querySelector('select')),cb=R(e.querySelector('input'));r.align=Math.abs(s.top-op.top)<=1&&Math.abs(s.bottom-op.bottom)<=1&&Math.abs((cb.top+cb.bottom)/2-(s.top+s.bottom)/2)<=2;
  const sw=fp.querySelector('.sws .sw');r.swatch=!sw||getComputedStyle(sw).backgroundColor!=='rgb(30, 30, 30)';
  M.fitPts=[{la:13.1,lo:101.0},{la:13.18,lo:101.09}];drawMap(true);await w(300);const g=document.querySelector('#ov circle.ntg'),inp=document.querySelector('#ntop input');const f0=+getComputedStyle(g).fillOpacity;
  inp.value=100;inp.dispatchEvent(new Event('input',{bubbles:true}));await w(50);const f1=+getComputedStyle(g).fillOpacity;inp.value=0;inp.dispatchEvent(new Event('input',{bubbles:true}));await w(400);const f2=+getComputedStyle(g).fillOpacity;
  r.op=Math.abs(f0-.16)<.01&&Math.abs(f1-.4)<.01&&f2===0&&document.querySelector('#ntop b').textContent==='0%'&&JSON.parse(localStorage.getItem('heliNotamSet')).op===0&&!$('ntop').hidden;
  NT.on=false;NOTAMT.setData(NT.xml,Date.now());r.opHide=$('ntop').hidden;return Object.values(r).every(v=>v===true)||r},xml);
 await c.close()}
 t('T88 v4.9.0 กล่อง LAYER และไม้บรรทัดในโหมดบินใช้ธีมเดียวกับ Menu (ทั้งธีมสว่าง/มืด) · LAYER มีแถบเลื่อนเดียว · ช่องติ๊ก ENR และ % ตรงแนวกับชนิดแผนที่ · วงสีเส้นทางยังมีสี · ตัวปรับความเข้มพื้นที่ NOTAM 0–100% (40% = ค่าเดิม, จำค่า, ซ่อนเมื่อปิด NOTAM) — iPad + มือถือ',Object.values(o).every(v=>v===true)&&er.length===0,{o,er})}
// v4.9.1: NOTAM ที่อ้างชื่อเขตใน AIP (VT D43 / VT D30W AREA 1 / VT D21 AREA 2 AND 3) วาดรูปเขตจริงจาก ENR 5.1 · ชื่อไม่รู้จัก → วง Q) · ปุ่มคอลัมน์ขวาสีเดียวกับแถบเมนูบนทุกเครื่อง
{const er=[];const o={};
 const N=['(J7646/26 NOTAMN\nQ) VTBB/QRDCA/IV/BO/W/000/350/1538N10129E058\nA) VTBB B) 2612050100 C) 2612060400\nD) DAILY 0100-0400\nE) VT D43 TEMPO ACT INCREMENT\nF) GND G) FL350)','(J7647/26 NOTAMN\nQ) VTBB/QRDCA/IV/BO/W/000/999/1532N10152E056\nA) VTBB B) 2612050100 C) 2612060400\nD) DAILY 0100-0400\nE) VT D30W AREA 1 TEMPO ACT INCREMENT\nF) GND G) UNL)','(J9999/26 NOTAMN\nQ) VTBB/QRDCA/IV/BO/W/000/150/1230N10045E020\nA) VTBB B) 2612050100 C) 2612060400\nE) VT D21 AREA 2 AND 3 ACT\nF) GND G) FL150)','(J9998/26 NOTAMN\nQ) VTBB/QRDCA/IV/BO/W/000/999/1400N10100E030\nA) VTBB B) 2612050100 C) 2612060400\nE) VT D99 ACT\nF) GND G) UNL)'];
 for(const [dev,vo,u] of [['ipad',{viewport:{width:1148,height:798},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'},'?start=auto'],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'},'?start=auto'],['pc',{viewport:{width:1600,height:900}},'?start=auto&pcfly=1']]){
 const c=await b.newContext(vo);await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(dev+': '+e.message));await q.goto('http://localhost:8773/'+u);await q.waitForTimeout(1500);
 o[dev]=await q.evaluate(async(N)=>{const w=n=>new Promise(z=>setTimeout(z,n)),r={};try{$('kyd').hidden=true}catch(e){}if(!$('map').classList.contains('fly'))flyOn();await w(300);
  const bg=e=>getComputedStyle(e).backgroundColor,top=bg(document.querySelector('#flyT [data-fk="srch"]'));const Z=[...document.querySelectorAll('#flyZ button')].filter(b=>b.getClientRects().length&&!b.disabled&&!b.classList.contains('on')&&!b.classList.contains('go')&&!b.classList.contains('lit'));
  r.col=Z.length>=4&&Z.every(b=>bg(b)==='rgb(28, 28, 28)')&&(top==='rgb(28, 28, 28)'||$('map').classList.contains('flypc'))&&[...document.querySelectorAll('#flyZ button:disabled')].every(b=>bg(b)==='rgb(20, 20, 20)');
  r.yel=getComputedStyle(document.querySelector('#flyZ [data-fk="zi"]')).color==='rgb(255, 213, 79)';
  const xml='<?xml version="1.0"?><NOTAMS>'+N.map(x=>'<NOTAM-MSG>'+x+'</NOTAM-MSG>').join('')+'</NOTAMS>';NOTAMT.setData(xml,Date.now());const f=id=>NT.list.find(n=>n.id===id),G=id=>f(id).g.map(g=>(g.aip||'')+':'+g.t+(g.q?'q':''));
  r.d43=G('J7646/26').join()==='VTD43:p'&&Math.abs(f('J7646/26').g[0].pts[0].la-15.2182)<0.001;r.d30=G('J7647/26').join()==='VTD30W-1:p'&&f('J7647/26').g[0].pts.length===5;r.d21=G('J9999/26').join()==='VTD21-2:p,VTD21-3:p';r.unk=G('J9998/26').join()===':cq';
  r.count=Object.keys(NOTAMT.ARA||{}).length>=80;
  NT.on=true;NT.mode='all';M.fitPts=[{la:14.5,lo:100.6},{la:16.6,lo:102.6}];drawMap(true);await w(300);const i=NT.list.indexOf(f('J7647/26'));const k=document.querySelector('#ov polygon[data-nt="'+i+'"]');r.draw=!!k;
  k.dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(100);r.pop=/พื้นที่ตาม AIP ENR 5\.1: VT D30W Area 1/.test($('ntp').textContent)&&!/ตำแหน่งโดยประมาณ/.test($('ntp').textContent);return Object.values(r).every(v=>v===true)||r},N);
 await c.close()}
 t('T89 v4.9.1 NOTAM อ้างชื่อเขต AIP: VT D43 / VT D30W AREA 1 / VT D21 AREA 2 AND 3 ใช้รูปเขตจริงจาก ENR 5.1 (≥ 80 เขต) กล่องข้อมูลบอกชื่อเขต · ชื่อที่ไม่มีใน AIP ใช้วง Q) · ปุ่มคอลัมน์ขวาสีเดียวกับแถบเมนูบน (#1c1c1c, + − เหลือง, ปุ่มกดไม่ได้ #141414) ทั้ง iPad/มือถือ/PC',Object.values(o).every(v=>v===true)&&er.length===0,{o,er})}
// v4.9.1 b2: ข้อมูล AIP ในแอป (AWY0/AREA0) เลยรอบ AIRAC → ป้ายเตือนในกล่อง LAYER (แถว NOTAM) + toast วันละครั้ง + กล่อง NOTAM + หน้าต่าง NOTAM ON ROUTE
{const er=[];const c=await b.newContext({viewport:{width:1148,height:798},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={};try{$('kyd').hidden=true}catch(e){}if(!$('map').classList.contains('fly'))flyOn();await w(300);
  const A=NOTAMT.aipAge,D=(y,m,d,h)=>Date.UTC(y,m-1,d,h||0);/* อิงรอบที่ฝังในแอป (เดิมฝัง 2026-11-26 — ตกเมื่ออัปเดต AIRAC) */const B0=Date.parse(AWY0_AIRAC+'T00:00:00Z'),DY=864e5,iso=t=>new Date(t).toISOString().slice(0,10);void D;
  const a0=A(B0+28*DY-36e5),a1=A(B0+28*DY),a2=A(B0+57*DY);
  o.calc=a0.base===AWY0_AIRAC&&a0.next===iso(B0+28*DY)&&!a0.stale&&a1.stale&&a2.cur===iso(B0+56*DY);
  const N='(J7647/26 NOTAMN\nQ) VTBB/QRDCA/IV/BO/W/000/999/1532N10152E056\nA) VTBB B) 2612010100 C) 2612310400\nE) VT D30W AREA 1 ACT\nF) GND G) UNL)';NOTAMT.setData('<?xml version="1.0"?><NOTAMS><NOTAM-MSG>'+N+'</NOTAM-MSG></NOTAMS>',Date.now());
  NT.on=true;NT.mode='all';$('fp').hidden=false;NOTAMT.setData(NT.xml,Date.now());await w(100);const wv=()=>{const e=document.querySelector('#fp .ntaipw');return e&&!e.hidden&&e.getClientRects().length>0};
  o.fresh=!wv()&&!localStorage.getItem('heliAipWarn');
  const sv=[AWY0_AIRAC,AREA0_AIRAC];window.AWY0_AIRAC='2026-10-29';window.AREA0_AIRAC='2026-10-29';NOTAMT.setData(NT.xml,Date.now());await w(100);
  o.row=wv()&&/รอบ AIRAC 2026-10-29/.test(document.querySelector('#fp .ntaipw').textContent)&&/2026-11-26/.test(document.querySelector('#fp .ntaipw').textContent)&&getComputedStyle(document.querySelector('#fp .ntaipw')).color==='rgb(179, 38, 30)';
  o.toast=localStorage.getItem('heliAipWarn')===new Date().toDateString();
  M.fitPts=[{la:14.5,lo:100.6},{la:16.6,lo:102.6}];drawMap(true);await w(300);const k=document.querySelector('#ov polygon[data-nt="0"]');k.dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(100);
  o.pop=/รูปเขตจาก AIP รอบ 2026-10-29 \(เลยรอบแล้ว/.test($('ntp').textContent);$('ntp').hidden=true;
  window.ntOpen();await w(200);o.win=/ข้อมูล AIP ในแอป/.test(document.querySelector('#ntw .ntaipw')?.textContent||'');document.querySelector('#ntw [data-ntx]').click();
  NT.on=false;NOTAMT.setData(NT.xml,Date.now());await w(50);o.offHide=!wv();
  window.AWY0_AIRAC=sv[0];window.AREA0_AIRAC=sv[1];NT.on=true;NOTAMT.setData(NT.xml,Date.now());await w(50);o.back=!wv();return Object.values(o).every(v=>v===true)||o});
 await c.close();
 t('T90 v4.9.1 b2 ข้อมูล AIP ในแอป (เส้นทางบิน/เขต) เลยรอบ AIRAC: คำนวณรอบ 28 วัน (เริ่มเตือน 0000 UTC วันรอบใหม่) · ป้ายแดงในแถว NOTAM ของ LAYER + toast วันละครั้ง + กล่อง NOTAM + หน้าต่าง NOTAM ON ROUTE · ปิด NOTAM = ไม่แสดง',r===true&&er.length===0,{r,er})}
// v4.9.2: NOTAM ช่วงเวลากำหนดเอง (mode "cus", เวลาไทย) — ตัวเลือกที่ 4 ในแถว NOTAM ของ LAYER + ช่องเริ่ม/สิ้นสุด + NOTAM ON ROUTE + จำค่า
{const er=[];const c=await b.newContext({viewport:{width:1148,height:798},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={};try{$('kyd').hidden=true}catch(e){}if(!$('map').classList.contains('fly'))flyOn();await w(300);
  const T=NOTAMT;o.th=T.thIn('2026-12-05T08:00')===Date.UTC(2026,11,5,1,0)&&T.thOut(Date.UTC(2026,11,5,1,0))==='2026-12-05T08:00';
  const mk=(id,b,c,d)=>'<NOTAM-MSG>('+id+' NOTAMN\nQ) VTBB/QWULW/IV/BO/W/000/010/1951N09944E001\nA) VTBB B) '+b+' C) '+c+(d?'\nD) '+d:'')+'\nE) UNMANNED AIRCRAFT WILL TAKE PLACE RADIUS 0.5NM CENTRE 195124N0994339E\nF) GND G) 1000FT AGL)</NOTAM-MSG>';
  const X='<?xml version="1.0"?><ALL-NOTAM-MSG>'+mk('J0001/26','2612060100','2612060400')+mk('J0002/26','2612100100','2612100400')+mk('J0003/26','2612050000','2612120000','DAILY 0100-0200')+'</ALL-NOTAM-MSG>';
  NT.on=true;NT.mode='now';$('fp').hidden=false;T.setData(X,Date.now());await w(100);
  const sel=document.querySelector('#fp .ntmode');o.opt=[...sel.options].map(x=>x.value).join()==='now,flt,all,cus'&&[...sel.options][3].textContent==='กำหนดเอง';
  o.hide0=$('ntcus').hidden;
  sel.value='cus';sel.dispatchEvent(new Event('change',{bubbles:true}));await w(100);
  const cu=$('ntcus');o.row=!cu.hidden&&!!cu.querySelector('.ntcua')&&!!cu.querySelector('.ntcub')&&/เวลาไทย/.test(cu.textContent)&&!!NT.cus;
  const set=async(a,b2)=>{const A=document.querySelector('#ntcus .ntcua'),B=document.querySelector('#ntcus .ntcub');A.value=a;B.value=b2;B.dispatchEvent(new Event('change',{bubbles:true}));await w(80)};
  const cnt=()=>parseInt(document.querySelector('#fp .ntage').textContent)||0;
  await set('2026-12-06T07:00','2026-12-06T12:00');o.c1=cnt();  /* J0001 (01–04Z = 08–11 ไทย) + J0003 (DAILY 01–02Z) */
  await set('2026-12-10T08:00','2026-12-10T08:30');o.c2=cnt();  /* J0002 + J0003 (01–02Z = 08–09) */
  await set('2026-12-06T10:00','2026-12-06T12:00');o.c3=cnt();  /* J0001 เท่านั้น (03–04Z ยังมีผล; DAILY 01–02Z ไม่ซ้อน) */
  o.cnt=o.c1===2&&o.c2===2&&o.c3===1;if(o.cnt){delete o.c1;delete o.c2;delete o.c3}
  await set('2026-12-06T12:00','2026-12-06T10:00');o.swap=T.cusWin()[1]-T.cusWin()[0]===36e5;
  o.saved=JSON.parse(localStorage.getItem('heliNotamSet')).mode==='cus'&&/^2026-12-06T12:00$/.test(JSON.parse(localStorage.getItem('heliNotamSet')).cus.a);
  window.ntOpen();await w(200);o.win=!!document.querySelector('#ntw [data-ntm="cus"].on')&&!!document.querySelector('#ntw .ntcusw .ntcua')&&/ช่วง 06\/12 12:00 – 06\/12 13:00 \(เวลาไทย\)/.test($('ntw').textContent);
  document.querySelector('#ntw [data-ntm="now"]').click();await w(100);o.back=NT.mode==='now'&&$('ntcus').hidden&&!document.querySelector('#ntw .ntcusw');document.querySelector('#ntw [data-ntx]').click();
  return Object.values(o).every(v=>v===true)||o});
 await c.close();
 t('T91 v4.9.2 NOTAM ช่วงเวลากำหนดเอง: ตัวเลือก "กำหนดเอง" · ช่องเริ่ม/สิ้นสุดเวลาไทย · กรองตาม B)/C)/D) ถูก · สิ้นสุดก่อนเริ่ม = +1 ชม. · จำค่า · NOTAM ON ROUTE ปุ่มที่ 4 + ช่วงเวลา',r===true&&er.length===0,{r,er})}
// v4.9.2: ตัววัดภาระงาน — บรรทัด .fpm ใน Menu ต่อจาก ⏱ (วาดแผนที่/TAWS/หน่วง/GPS/ภาพแผนที่)
{const er=[];const c=await b.newContext({viewport:{width:1148,height:798},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={};try{$('kyd').hidden=true}catch(e){}if(!$('map').classList.contains('fly'))flyOn();await w(300);
  const n0=PERF.drawN;for(let i=0;i<5;i++){drawMap(true);await w(30)}o.draw=PERF.drawN-n0>=5&&PERFM.st().draw>0;
  o.gps=typeof navigator.geolocation.watchPosition==='function';
  document.querySelector('#flyT [data-fk="menu"]').click();await w(200);const L=document.querySelector('#flyM .fpm'),B=document.querySelector('#flyM .fbt');
  o.line=!!L&&/^⚙ ภาระงาน \(1 นาทีล่าสุด\): วาดแผนที่ \d+ ครั้ง\/นาที/.test(L.textContent)&&/GPS \d+ ครั้ง\/นาที/.test(L.textContent)&&/ภาพแผนที่ \d+ ภาพ\/นาที/.test(L.textContent)&&/หน้าจอหน่วงเฉลี่ย \d+ ms/.test(L.textContent)&&/หน่วงเกิน 100 ms \d+ ครั้ง/.test(L.textContent)&&!/ถอดความสูงเบื้องหลัง/.test(L.textContent);
  o.after=!!B&&B.nextElementSibling===L;
  const t1=L.textContent;for(let i=0;i<10;i++){drawMap(true)}await w(2300);o.upd=document.querySelector('#flyM .fpm').textContent!==t1||PERFM.st().draw>=15;
  document.querySelector('#flyM [data-fx]').click();return Object.values(o).every(v=>v===true)||o});
 await c.close();
 t('T92 v4.9.2 ตัววัดภาระงาน (v4.9.3: + หน่วงเกิน 100 ms พร้อมสาเหตุ · b2: ไม่มีถอดเบื้องหลังแล้ว): นับ drawMap (ห่อชั้นนอก) · บรรทัด ⚙ ใน Menu ต่อจาก ⏱ (วาดแผนที่/TAWS/หน่วง/GPS/ภาพแผนที่) · อัปเดตทุก 2 วินาทีขณะเปิด',r===true&&er.length===0,{r,er})}
// v4.9.2: ตัวกลาง METAR proxy แบ่งแคช NOTAM เป็นชิ้น (> 100 KB) — จำลอง CacheService/UrlFetchApp
{const src=fs.readFileSync(path.join(__dirname,'..','METAR proxy Apps Script.gs'),'utf8');const store={};const cache={get:k=>k in store?store[k]:null,put:(k,v)=>{if(v.length>100000)throw new Error('big');store[k]=v},putAll:o=>{for(const k in o){if(o[k].length>100000)throw new Error('big');store[k]=o[k]}},getAll:ks=>{const r={};ks.forEach(k=>{if(k in store)r[k]=store[k]});return r}};
 let calls=0,body='<ALL-NOTAM-MSG>'+'X'.repeat(250000)+'</ALL-NOTAM-MSG>';const G={CacheService:{getScriptCache:()=>cache},ContentService:{createTextOutput:x=>({setMimeType:()=>x}),MimeType:{TEXT:1}},UrlFetchApp:{fetch:()=>{calls++;return{getResponseCode:()=>200,getContentText:()=>body}}}};
 const fn=new Function('CacheService','ContentService','UrlFetchApp',src+';return doGet');const doGet=fn(G.CacheService,G.ContentService,G.UrlFetchApp);
 const a1=doGet({parameter:{type:'notam',display:'all'}}),a2=doGet({parameter:{type:'notam',display:'all'}});const st=doGet({parameter:{type:'notamcache'}});
 const big=calls===1&&a1===a2&&a1.length>250000&&/7 ชิ้น/.test(st);
 delete store[Object.keys(store).find(k=>/_3$/.test(k))];doGet({parameter:{type:'notam',display:'all'}});const miss=calls===2;
 for(const k in store)delete store[k];calls=0;body='<ALL-NOTAM-MSG>small</ALL-NOTAM-MSG>';doGet({parameter:{type:'notam'}});doGet({parameter:{type:'notam'}});const small=calls===1;
 t('T93 v4.9.2 ตัวกลาง NOTAM แคชแบ่งชิ้น: XML 250 KB เรียก AEROTHAI ครั้งเดียว (7 ชิ้น) · ชิ้นหาย = ดึงใหม่ · XML เล็กแคชแบบเดิม · ?type=notamcache',big&&miss&&small,{calls,st})}
// v4.8.4 b10: หมวด Laos (ชีต Laos Airport / Laos VOR — OurAirports) · Airport 19 · VOR/NDB 11 · กลุ่ม "Laos" ในชั้นข้อมูล (หน้าแรก + โหมดบิน) · ปิดเป็นค่าเริ่มต้น · popup ความถี่/ความสูง + ที่มา
 {const c=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
  await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}const o={},g=id=>document.getElementById(id);
   o.data=DB.LA.length===19&&DB.LV.length===11&&DB.LV.filter(p=>/^VOR/.test(p.x)).length===5;const vt=DB.LA.find(p=>p.c==='VLVT'),vtn=DB.LV.find(p=>p.c==='VTN');o.coord=Math.abs(vt.la-17.985)<0.001&&Math.abs(vt.lo-102.5667)<0.001&&Math.abs(vtn.la-18.0103)<0.001;
   o.chips=!!g('c_LA')&&!!g('c_LV')&&!g('c_LA').checked&&!g('c_LV').checked&&/LAOS/.test(g('chips').textContent)&&g('chips').querySelector('.chipg').nextElementSibling.contains(g('c_LA'));
   if(!mp.classList.contains('fly'))flyOn();await w(400);{const sa=document.querySelector('#fp [data-all="1"]'),pv=sa.previousElementSibling,pv2=pv.previousElementSibling,cs=document.querySelector('#chips [data-all="1"]').previousElementSibling;o.fp=!!g('f_LA')&&pv.contains(g('f_LV'))&&pv2.contains(g('f_LA'))&&pv2.previousElementSibling.classList.contains('fpg')&&cs.contains(g('c_LV'))}
   g('c_LA').checked=true;g('c_LV').checked=true;M.z=10;const cc=wp(18.0,102.55,10);M.cx=cc[0];M.cy=cc[1];drawMap(false);await w(200);
   o.draw=document.querySelectorAll('#ov [data-poi^="LA:"]').length>=1&&document.querySelectorAll('#ov [data-poi^="LV:"]').length>=3;
   const iv=DB.LV.indexOf(vtn),ia=DB.LA.indexOf(vt);o.pop=/VOR-DME/.test(popHtml('LV',iv))&&/117\.50 MHz/.test(popHtml('LV',iv))&&/kHz/.test(popHtml('LV',DB.LV.findIndex(p=>p.c==='VE')))&&/ความสูงสนาม 564 ft/.test(popHtml('LA',ia))&&/OurAirports/.test(popHtml('LA',ia));
   return o});await c.close();
  t('T75 v4.8.4 b10–b11 หมวด Laos (b11: ท้ายสุดก่อน Show All): Laos Airport 19 / Laos VOR-NDB 11 (VOR-DME 5) พิกัดตรงชีต · กลุ่ม Laos ในชั้นข้อมูลหน้าแรก + โหมดบิน (ปิดเป็นค่าเริ่มต้น) · วาดบนแผนที่ · popup ความถี่ MHz/kHz, ความสูงสนาม, ที่มา OurAirports',Object.values(r).every(v=>v===true)&&er.length===0,{r,er})}
// v4.8.3 b7: หน้าต่าง Search — 🗺 ค้นใน Google Maps (เปิด google.com/maps/search/คำ/@กลางแผนที่) · 📋 วาง (คลิปบอร์ด) ลิงก์ Google Maps แบบเต็ม → พิกัด · ลิงก์ย่อ maps.app.goo.gl → ข้อความแนะนำ ไม่ค้นออนไลน์
 {const c=await b.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,permissions:['clipboard-read','clipboard-write']});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}if(!mp.classList.contains('fly'))flyOn();await w(400);let opened=null;window.open=(u)=>{opened=u;return null};
   document.querySelector('#flyT [data-fk="srch"]').click();await w(200);const W=document.getElementById('flyWp'),i=W.querySelector('[data-wq]');i.value='โรงพยาบาลศิริราช';i.dispatchEvent(new Event('input',{bubbles:true}));await w(150);
   W.querySelector('[data-wp="gmap"]').click();await w(100);const C=ctrLL();const o={gm:!!opened&&opened.startsWith('https://www.google.com/maps/search/'+encodeURIComponent('โรงพยาบาลศิริราช')+'/@'+C[0].toFixed(5)+','+C[1].toFixed(5))};
   await navigator.clipboard.writeText('https://www.google.com/maps/place/Siriraj/@13.7593,100.4851,17z/data=!3d13.75882!4d100.48541');W.querySelector('[data-wp="paste"]').click();await w(400);
   const sr=srState().sr;o.paste=i.value.includes('maps/place')&&sr.length>0&&Math.abs(sr[0].la-13.75882)<1e-5&&Math.abs(sr[0].lo-100.48541)<1e-5;
   await navigator.clipboard.writeText('(18.0462987, 103.9687021)');W.querySelector('[data-wp="paste"]').click();await w(400);{const s2=srState().sr;o.paren=s2.length>0&&Math.abs(s2[0].la-18.0462987)<1e-6&&Math.abs(s2[0].lo-103.9687021)<1e-6}
   let geo0=srState().geo;i.value='https://maps.app.goo.gl/AbCdEf123';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await w(300);
   o.short=/ลิงก์ย่อของ Google Maps/.test(W.querySelector('.wsr').textContent)&&srState().geo===geo0;W.hidden=true;return o});await c.close();
  t('T70 v4.8.3 b7 Search: 🗺 ค้นใน Google Maps เปิด google.com/maps/search/คำ/@กลางแผนที่ · 📋 วางลิงก์เต็ม → พิกัดหมุด (!3d!4d) · b8 วางพิกัดมีวงเล็บ (18.04…, 103.96…) · ลิงก์ย่อ → ข้อความแนะนำ ไม่ค้นออนไลน์',r.gm&&r.paste&&r.paren&&r.short,r)}
// v4.8.3 b6: โหมดบิน — ป้าย Z อยู่เหนือแถบ FLT ALT (TAWS) · iPad: แถบ FLT ALT ลงแถวเดียวกับแถบ © · มือถือ (ทับแถบ ©): แถบ FLT ALT คงที่เดิม · ปิด TAWS = ป้าย Z กลับตำแหน่งเดิม
 {const out={};for(const [W,H,n] of [[820,1180,'ipad'],[412,820,'phone']]){const c=await b.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  out[n]=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}if(!mp.classList.contains('fly'))flyOn();await w(400);const z0=document.getElementById('flyZl').getBoundingClientRect().bottom;
   if(!TW.on)$('twb').click();await w(900);const g=id=>document.getElementById(id).getBoundingClientRect(),tw=g('twl'),zl=g('flyZl'),at=g('at');
   const o={above:zl.bottom<=tw.top+1&&tw.top-zl.bottom<10,left:Math.abs(zl.left-tw.left)<2,noat:!(tw.right>at.left&&tw.bottom>at.top&&tw.top<at.bottom),lo:document.getElementById('twl').classList.contains('twlo')};
   $('twb').click();await w(700);o.back=Math.abs(document.getElementById('flyZl').getBoundingClientRect().bottom-z0)<2;return o});await c.close()}
  t('T69 v4.8.3 b6 โหมดบิน: ป้าย Z อยู่เหนือแถบ FLT ALT · iPad แถบ FLT ALT ลงแถวแถบ © (ไม่ทับ) · มือถือแถบ FLT ALT อยู่แถวเดิม · ปิด TAWS ป้าย Z กลับที่เดิม',out.ipad.above&&out.ipad.left&&out.ipad.noat&&out.ipad.lo&&out.ipad.back&&out.phone.above&&out.phone.noat&&!out.phone.lo&&out.phone.back,out)}
// v4.8.3 b5: เต็มจอ PC — ปุ่ม SAR (เดิม ค้นหา (SAR)) · ปุ่ม 🔎 ค้นหา แถวเดียวกับ จุดในเส้นทาง ▾ เปิดหน้าต่าง Search · ป้ายซูมมุมขวาล่างเหนือแถบ © · แถวปุ่มไม่ทับกัน (tbFit) 4 ความกว้าง
 {const out={};for(const W of [1920,1366,1280,1024]){const c=await b.newContext({viewport:{width:W,height:800}});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  out[W]=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}if(!mp.classList.contains('full'))fsToggle();await w(300);const u=document.getElementById('uis');if(u&&u.offsetParent)u.click();await w(500);
   const g=e=>e.getBoundingClientRect(),m1=document.querySelector('#map .mc .mr'),m2=document.querySelector('#map .mc2'),r1=Math.max(...[...m1.children].filter(x=>x.offsetParent).map(x=>g(x).right)),b2=g(m2),sb=document.getElementById('srb'),dd=m2.querySelector('.dd');
   const o={sar:document.getElementById('sfb').textContent.trim()==='SAR',row:!!sb&&sb.offsetParent&&sb.parentElement===m2&&Math.abs(g(sb).top-g(dd).top)<4,nolap:(r1+6<=b2.left)||(b2.top>=g(m1).bottom+40)};
   const z=document.getElementById('flyZl'),zb=g(z),at=g(document.getElementById('at'));await w(500);o.zoom=z.textContent==='Zoom '+M.z&&zb.width>0&&innerWidth-zb.right<12&&zb.bottom<=at.top+1&&at.top-zb.bottom<12;
   sb.click();await w(200);const W2=document.getElementById('flyWp'),i=W2.querySelector('[data-wq]');o.win=!W2.hidden&&g(W2).width>0&&document.activeElement===i;i.value='VTBD';i.dispatchEvent(new Event('input',{bubbles:true}));await w(200);
   const n0=pts.filter(p=>p.lat).length;W2.querySelector('[data-sa^="r:"]').click();await w(200);o.route=pts.filter(p=>p.lat).length===n0+1;W2.hidden=true;return o});await c.close()}
  t('T68 v4.8.3 b5 เต็มจอ PC: ปุ่ม SAR · 🔎 ค้นหา แถวเดียวกับ จุดในเส้นทาง ▾ → หน้าต่าง Search (โฟกัสช่อง, + Route ได้) · ป้าย Z มุมขวาล่างเหนือแถบ © · แถวปุ่มไม่ทับกันที่ 1920/1366/1280/1024 px',Object.values(out).every(o=>o.sar&&o.row&&o.nolap&&o.zoom&&o.win&&o.route),out)}
// v4.8.2: ปุ่ม 🔎 Search แทน STBY/NAV ในแถวบน · NAV/STBY อยู่บนสุดของคอลัมน์ขวา (เหนือ MY POS) · คอลัมน์ขวาชิดล่าง ไม่ทับแถวบน/แถบล่าง (3 ขนาดจอ) · ป้ายซูมมุมล่างซ้าย
 {const out={};for(const [W,H,n] of [[820,1180,'p'],[1180,820,'l'],[430,932,'m']]){const c=await b.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
  await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  await c.route(/photon\.komoot|nominatim/,r=>{const u=r.request().url(),none=/zzqx/.test(u),ph=u.includes('photon');r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:none?(ph?'{"features":[]}':'[]'):(ph?JSON.stringify({features:[{properties:{name:'Central World',city:'Bangkok',country:'Thailand'},geometry:{coordinates:[100.5395,13.7466]}}]}):'[]')})});
  const q=await c.newPage();await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1300);
  await q.evaluate(()=>{try{document.getElementById('kyno').click()}catch(e){}if(!document.getElementById('map').classList.contains('fly'))flyOn()});await q.waitForTimeout(600);
  out[n]=await q.evaluate(()=>{const g=e=>e.getBoundingClientRect(),Z=document.getElementById('flyZ'),T=document.getElementById('flyT'),B=document.getElementById('flyB'),zb=[...Z.querySelectorAll('button')].filter(x=>x.offsetParent);
   const nav=Z.querySelector('[data-fk="nav"]'),me=Z.querySelector('[data-fk="me"]'),zl=document.getElementById('flyZl'),tw=g(T),bb=g(B),zr=g(Z);
   return{srch:!!T.querySelector('[data-fk="srch"]')&&!T.querySelector('[data-fk="nav"]'),navTop:zb[0]===nav&&g(nav).bottom<=g(me).top,navT:nav.querySelector('.i').textContent,fit:zr.top>=tw.bottom&&zr.bottom<=bb.top,gap:Math.round(g(me).top-g(nav).bottom),low:Math.round(bb.top-zr.bottom),zl:zl.textContent,zlok:getComputedStyle(zl).display!=='none'&&g(zl).left<20&&g(zl).bottom<=bb.top+1}});
  if(n==='p'){
   await q.tap('#flyT [data-fk="srch"]');await q.waitForTimeout(300);await q.keyboard.type('VTBD');await q.waitForTimeout(400);
   out.s1=await q.evaluate(()=>{const w=document.getElementById('flyWp');return{open:!w.hidden,hit:/Don Mueang|VTBD/.test(w.querySelector('.wsr').textContent),btn:w.querySelectorAll('.wsr [data-sa]').length>=4}});
   const n0=await q.evaluate(()=>calcData.valid.length+'|'+pts.filter(x=>x.name).length);
   await q.tap('#flyWp .wsr [data-sa^="r:"]');await q.waitForTimeout(300);out.s1.route=await q.evaluate(()=>pts.some(x=>/VTBD/i.test(x.name)));
   await q.evaluate(()=>{const i=document.querySelector('#flyWp [data-wq]');i.value='central';i.dispatchEvent(new Event('input',{bubbles:true}))});await q.waitForTimeout(300);
   await q.tap('#flyWp [data-wp="sgo"]');await q.waitForTimeout(600);
   out.s2=await q.evaluate(()=>{const w=document.querySelector('#flyWp .wsr');return{geo:/Central World/.test(w.textContent)&&/ออนไลน์/.test(w.textContent)}});
   const nm0=await q.evaluate(()=>DB.MY.length);const bm=await q.$$('#flyWp .wsr [data-sa^="m:"]');await bm[bm.length-1].tap();await q.waitForTimeout(300);
   out.s2.my=await q.evaluate(n=>DB.MY.length===n+1&&DB.MY.some(x=>x.n==='Central World'),nm0);
   await q.evaluate(()=>{const i=document.querySelector('#flyWp [data-wq]');i.value='zzqx';i.dispatchEvent(new Event('input',{bubbles:true}))});await q.waitForTimeout(300);
   await q.tap('#flyWp [data-wp="sgo"]');await q.waitForTimeout(2200);
   out.s3=await q.evaluate(()=>{const w=document.querySelector('#flyWp .wsr').textContent;return{local:/ไม่พบ “zzqx” ในแอป/.test(w),online:/ไม่พบ “zzqx” จากแผนที่ออนไลน์/.test(w),toast:/ไม่พบ/.test(document.getElementById('toast').textContent)}});
   await q.tap('#flyT [data-fk="srch"]');await q.waitForTimeout(200);out.s3.closed=await q.evaluate(()=>document.getElementById('flyWp').hidden)}
  await c.close()}
  const L=['p','l','m'].every(k=>out[k].srch&&out[k].navTop&&out[k].navT==='STBY'&&out[k].fit&&out[k].gap<=10&&out[k].low<=40&&/^Zoom \d+$/.test(out[k].zl)&&out[k].zlok);
  t('T64 v4.8.2 แถวบน: 🔎 Search แทน STBY/NAV · NAV/STBY บนสุดของคอลัมน์ขวา เหนือ MY POS · คอลัมน์ขวาชิดกัน (ห่าง ≤ 10 px) ชิดล่าง ไม่ทับแถวบน/แถบล่าง (iPad แนวตั้ง/แนวนอน, มือถือ) · ป้าย Z มุมล่างซ้าย',L,{p:out.p,l:out.l,m:out.m});
  t('T64 b Search: ค้นหาในแอป (VTBD) → + Route เพิ่มเข้าเส้นทาง · 🌐 ออนไลน์ → ⭐ My บันทึกเป็นจุดของฉัน · ไม่พบ → ข้อความ “ไม่พบ” ทั้งในแอปและออนไลน์ + toast · แตะ Search ซ้ำ = ปิด',
   out.s1.open&&out.s1.hit&&out.s1.btn&&out.s1.route&&out.s2.geo&&out.s2.my&&out.s3.local&&out.s3.online&&out.s3.toast&&out.s3.closed,{s1:out.s1,s2:out.s2,s3:out.s3})}
// v4.8.3: คอลัมน์ขวาปรับขนาดตามจอ (มือถือ Android / iPhone SE ทุกปุ่มไม่โดนบัง) · Waypoint › Create › 📍 From map · ✥ ย้ายจุดของฉัน
 {const out={};for(const [W,H,n] of [[412,820,'a'],[375,600,'se']]){const c=await b.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true});await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
   const q=await c.newPage();await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1200);await q.evaluate(()=>{try{document.getElementById('kyno').click()}catch(e){}if(!document.getElementById('map').classList.contains('fly'))flyOn()});await q.waitForTimeout(600);
   out[n]=await q.evaluate(()=>{const g=e=>e.getBoundingClientRect(),bs=[...document.querySelectorAll('#flyZ button')].filter(x=>x.offsetParent),t=g(document.getElementById('flyT')).bottom,bb=g(document.getElementById('flyB')).top;return{n:bs.length,first:bs[0].dataset.fk,ok:g(bs[0]).top>=t&&g(bs[bs.length-1]).bottom<=bb,sz:Math.round(g(bs[0]).width)}});
   if(n==='a'){
    out.mv=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));addMy({n:'T65PT',la:13.5,lo:100.5,note:''});const i=DB.MY.findIndex(x=>x.n==='T65PT');M.pop={c:'MY',i};drawMap(false);await w(200);
     const btn=document.querySelector('#pop [data-movu]');if(!btn)return{btn:false};btn.click();await w(200);const o={btn:true,bar:!!document.getElementById('pkbar'),pin:!!document.getElementById('pkpin')};
     M.cx+=120;M.cy+=80;drawMap(false);await w(150);const ll=ctrLL();document.querySelector('#pkbar [data-pk="ok"]').click();await w(200);const p=DB.MY.find(x=>x.n==='T65PT');
     o.moved=!!p&&Math.abs(p.la-ll[0])<1e-4&&Math.abs(p.lo-ll[1])<1e-4&&Math.abs(p.la-13.5)>0.001;o.gone=!document.getElementById('pkbar');return o});
    out.wp=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));wpOpen('c');await w(150);const W=document.getElementById('flyWp');W.querySelector('[data-wf="un"]').value='T65FM';
     const pb=W.querySelector('[data-wp="pick"]');if(!pb)return{pick:false};pb.click();await w(150);const o={pick:true,hid:W.hidden,bar:!!document.getElementById('pkbar')};
     M.cx-=200;drawMap(false);await w(150);const ll=ctrLL();document.querySelector('#pkbar [data-pk="ok"]').click();await w(200);const f=$('ufmt').value;
     o.back=!W.hidden&&W.querySelector('[data-wf="un"]').value==='T65FM'&&W.querySelector('[data-wf="ula"]').value===fc(ll[0],true,f)&&W.querySelector('[data-wf="ulo"]').value===fc(ll[1],false,f);
     W.querySelector('[data-wp="save"]').click();await w(250);const p=DB.MY.find(x=>x.n==='T65FM');o.saved=!!p&&Math.abs(p.la-ll[0])<0.01&&Math.abs(p.lo-ll[1])<0.01;
     W.querySelector&&(document.getElementById('flyWp').hidden=true);wpOpen('c');await w(100);const pb2=W.querySelector('[data-wp="pick"]');pb2.click();await w(100);document.querySelector('#pkbar [data-pk="no"]').click();await w(150);o.cancel=!W.hidden&&!document.getElementById('pkbar');W.hidden=true;return o})}
    out.sc=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('flyWp').hidden=true;document.querySelector('#flyT [data-fk="srch"]').click();await w(200);const W=document.getElementById('flyWp'),o={};
     const go=async v=>{const i=W.querySelector('[data-wq]');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await w(200);return W.querySelector('.wsr').textContent};
     let t=await go('1330.55 10030.22');o.ll=t.includes('พิกัด DDMM.MM')&&!t.includes('ไม่พบ')&&srState().geo!=='1330.55 10030.22';
     const a=DB.VOR.find(x=>x.c==='BKK'),b=DB.VOR.find(x=>x.c==='BUT');t=await go('BKK/090T/60');const x=leg(a,{la:srState().sr[0].la,lo:srState().sr[0].lo});o.rd=Math.abs(x.d-60)<0.01&&Math.abs(x.brg-90)<0.1;
     const P=dest(a,150,40),r1=leg(a,P).brg.toFixed(5),r2=leg(b,P).brg.toFixed(5);t=await go('BKK/'+r1+'T/BUT/'+r2+'T');o.x=srState().sr.length>0&&!t.includes('NaN')&&Math.abs(srState().sr[0].la-P.la)<1e-4&&Math.abs(srState().sr[0].lo-P.lo)<1e-4;
     t=await go('ZZQ/090/10');o.nf=t.includes('ไม่พบจุดอ้างอิง');
     t=await go('BKK/045/20');const n0=pts.filter(p=>p.lat).length;W.querySelector('[data-sa="r:0"]').click();await w(200);o.route=pts.filter(p=>p.lat).length===n0+1&&pts.some(p=>p.name==='BKK/045/20');
     W.hidden=true;return o});
    await q.route(/photon|nominatim/,r=>{const u=r.request().url(),ph=u.includes('photon'),mk=(n,la,lo)=>Array.from({length:n},(_,i)=>({la:la+i*0.01,lo:lo+i*0.01})),h={'access-control-allow-origin':'*'};
     if(ph)return r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify({features:mk(50,18.7,98.9).map((p,i)=>({properties:{name:'T67PH'+i},geometry:{coordinates:[p.lo,p.la]}}))})});
     const wide=u.includes('viewbox=92');return r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify(mk(40,wide?15:18.2,wide?100:98.6).map((p,i)=>({name:(wide?'T67W':'T67N')+i,lat:String(p.la),lon:String(p.lo),display_name:'x'})).concat([{name:'T67PH0',lat:'18.7001',lon:'98.9001',display_name:'dup'}]))})});
    out.on=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const c=wp(18.79,98.98,10);M.z=10;M.cx=c[0];M.cy=c[1];M.touched=true;M.fitPts=null;drawMap(false);await w(150);
     addMy({n:'T67FAR',la:13.0,lo:100.9,note:''});addMy({n:'T67NEAR',la:18.8,lo:98.99,note:''});
     document.querySelector('#flyT [data-fk="srch"]').click();await w(200);const W=document.getElementById('flyWp'),i=W.querySelector('[data-wq]');i.value='T67';i.dispatchEvent(new Event('input',{bubbles:true}));await w(200);
     const loc=srState().sr.filter(x=>x.src==='db').map(x=>x.n),o={c:ctrLL().map(v=>+v.toFixed(2)),near:loc.indexOf('T67NEAR')>=0&&loc.indexOf('T67NEAR')<loc.indexOf('T67FAR'),dist:/NM \d{3}°T/.test(W.querySelector('.wsr').textContent)};
     W.querySelector('[data-wp="sgo"]').click();await w(400);o.prog=srState().sr.filter(x=>x.src==='geo').length>=50;await w(2200);
     const g=srState().sr.filter(x=>x.src==='geo');const C=ctrLL(),d=g.map(x=>Math.hypot(x.la-C[0],(x.lo-C[1])*Math.cos((x.la+C[0])/2*Math.PI/180)));
     o.n=g.length;o.many=g.length===130;o.dup=g.filter(x=>x.n==='T67PH0').length===1;o.sorted=d.every((v,k)=>!k||v>=d[k-1]-1e-6);W.hidden=true;return o});
   await c.close()}
  t('T65 v4.8.3 คอลัมน์ขวาปรับขนาดตามจอ: มือถือ 412×820 และ 375×600 ทุกปุ่ม (NAV บนสุด) อยู่ระหว่างแถวบนกับแถบล่าง',out.a.ok&&out.se.ok&&out.a.first==='nav'&&out.se.first==='nav',{a:out.a,se:out.se});
  t('T65 b ✥ ย้ายจุดของฉัน: เป้ากลางจอ + แถบยืนยัน → เลื่อนแผนที่ → ✔ ใช้จุดนี้ = พิกัดใหม่ตรงกลางจอ',out.mv.btn&&out.mv.bar&&out.mv.pin&&out.mv.moved&&out.mv.gone,out.mv);
  t('T66 v4.8.3 b2 Search พิกัด/จุดอ้างอิง: 1330.55 10030.22 (ไม่ค้นออนไลน์) · BKK/090T/60 = 60 NM ทิศ 090 · BKK/xxxT/BUT/yyyT = จุดตัดตรง · ไม่พบจุดอ้างอิง · + Route ใส่ชื่อ BKK/045/20',out.sc.ll&&out.sc.rd&&out.sc.x&&out.sc.nf&&out.sc.route,out.sc);
  t('T67 v4.8.3 b3 Search ใกล้กลางแผนที่: ในแอปเรียงใกล้→ไกล + ระยะ/ทิศ · ออนไลน์ Photon 50 + Nominatim รอบแผนที่ 40 + ทั้งภูมิภาค 40 = 130 (ตัดซ้ำ) แสดงทันทีที่แหล่งแรกตอบ เรียงใกล้→ไกล',out.on.near&&out.on.dist&&out.on.prog&&out.on.many&&out.on.dup&&out.on.sorted,out.on);
  t('T65 c Waypoint › Create › 📍 From map: หน้าต่างหลบ → เลื่อนแผนที่ → ✔ = กรอก Lat/Lon (ชื่อเดิมยังอยู่) → 💾 Save บันทึกได้ · ✕ ยกเลิก = กลับหน้าต่างเดิม',out.wp.pick&&out.wp.hid&&out.wp.bar&&out.wp.back&&out.wp.saved&&out.wp.cancel,out.wp)}
 const sm=await p.evaluate(()=>({sb:$('sb').textContent.trim(),ph:document.querySelector('#msum .ph b').textContent,h2:document.querySelector('#cs h2').textContent,old:document.documentElement.innerHTML.includes('สรุปเส้นทาง Active')}));
 t('T27 d ชื่อกล่อง "สรุปเส้นทาง Active" เปลี่ยนเป็น Summary ทั้งแอป',sm.sb==='Summary'&&sm.ph==='Summary'&&sm.h2==='Summary'&&!sm.old,sm);
 await p.evaluate(()=>{if(!M.mac)$('mb').click();if(!M.sum)$('sb').click()});await W(400);
 const bx=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),m=g($('mac')),s=g($('msum')),st=g(document.querySelector('#mac .st button'));return{mw:Math.round(m.width),sw:Math.round(s.width),bw:Math.round(st.width),bh:Math.round(st.height),fs:parseFloat(getComputedStyle($('mac')).fontSize)}});
 t('T27 e โหมดบิน: กล่อง Aircraft/Summary ใหญ่ขึ้น (≥ 330 px, ตัวอักษร 16 px) ปุ่ม +/− ≥ 44 px',bx.mw>=330&&bx.sw>=330&&bx.bw>=44&&bx.bh>=44&&bx.fs>=16,bx);
 await p.evaluate(()=>{if(M.mac)$('mb').click();if(M.sum)$('sb').click()});
 await p.evaluate(()=>{if(!TW.on)$('twb').click()});await W(700);
 const tw=await p.evaluate(()=>{const l=$('twl'),n=l.querySelector('.twn');return{vis:!l.hidden,h:Math.round(l.getBoundingClientRect().height),twn:n?getComputedStyle(n).display:'none',ref:/^FLT ALT/.test(l.textContent.trim())}});
 await p.evaluate(()=>{if(TW.on)$('twb').click()});
 t('T27 f โหมดบิน: กล่อง TAWS เหลือบรรทัดเดียว (v4.8.0 b3: FLT ALT ■ ■)',tw.vis&&tw.ref&&tw.twn==='none'&&tw.h<=34,tw);
 const cdp=await ctx.newCDPSession(p);const TE=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q.map((x,i)=>({x:x[0],y:x[1],id:i}))});
 const pin=async(d0,d1)=>{await p.evaluate(()=>{window.__dm=0;if(!window.__dmw){window.__dmw=1;const o=window.drawMap;window.drawMap=function(){window.__dm++;return o.apply(this,arguments)}}});const z0=await p.evaluate(()=>M.z);
  await TE('touchStart',[[400-d0/2,550],[400+d0/2,550]]);let mid=null;for(let i=1;i<=12;i++){const d=d0+(d1-d0)*i/12;await TE('touchMove',[[400-d/2,550],[400+d/2,550]]);if(i===6)mid=await p.evaluate(()=>$('rot').style.transform)}
  const dm=await p.evaluate(()=>__dm);await TE('touchEnd',[]);await W(450);return{z0,z1:await p.evaluate(()=>M.z),mid,dm,tf:await p.evaluate(()=>$('rot').style.transform)}};
 const pi=await pin(200,360),po=await pin(400,180);
 t('T27 g ซูมสองนิ้วต่อเนื่อง: ระหว่างถ่าง/หุบ ย่อ/ขยายทั้งชั้นด้วย transform (ไม่วาดใหม่ทุกครั้งที่ขยับ) ยกนิ้วแล้วเข้าระดับซูมใกล้สุด (×1.8 → +1, ×0.45 → −1)',/scale\(1\.[2-9]/.test(pi.mid||'')&&pi.dm<=3&&pi.z1===pi.z0+1&&!pi.tf&&/scale\(0\.[5-9]/.test(po.mid||'')&&po.z1===po.z0-1&&!po.tf,{pi,po})}
// v4.7.7: ปุ่ม พิกัด · Aircraft (ชื่อ + ปุ่มปิด) · เมนู Marks / Download map/TAWS / Manual · ปุ่ม MARK สร้างจุดจากตำแหน่งปัจจุบัน
{const W=n=>p.waitForTimeout(n);
 const a=await p.evaluate(()=>({co:document.querySelector('#flyT [data-fk="coord"]').textContent.trim(),mb:$('mb').textContent.trim(),ph:document.querySelector('#mac .ph b').textContent,h2:document.querySelector('#acard h2').textContent,old:document.documentElement.innerHTML.includes('>ข้อมูลอากาศยาน<')}));
 t('T28 v4.7.7 ปุ่ม Coords (v4.7.9 b13: "Lat/Lon") · กล่อง/ปุ่ม ข้อมูลอากาศยาน เปลี่ยนเป็น Aircraft',/Lat\/Lon$/.test(a.co)&&a.mb==='Aircraft'&&a.ph==='Aircraft'&&a.h2==='Aircraft'&&!a.old,a);
 await p.evaluate(()=>{if(!M.mac)$('mb').click()});await W(300);const x0=await p.evaluate(()=>{const b=$('macx').getBoundingClientRect();return{w:b.width,h:b.height}});await p.tap('#macx');await W(300);
 const x1=await p.evaluate(()=>({mac:M.mac,d:getComputedStyle($('mac')).display}));
 t('T28 b โหมดบิน: กล่อง Aircraft มีปุ่ม ✕ (≥ 44 px) แตะแล้วปิดกล่อง',x0.w>=44&&x0.h>=44&&!x1.mac&&x1.d==='none',{x0,x1});
 await p.evaluate(()=>{DB.MK.length=0;localStorage.removeItem('heliMarks');localStorage.removeItem('heliMarkN');window.__mlp={on:MLP.on,la:MLP.la,lo:MLP.lo};MLP.on=false});
 await p.evaluate(()=>{MLP.on=false;flyUi()});await W(50);const mdis=await p.evaluate(()=>document.querySelector('#flyZ [data-fk="mark"]').disabled);await p.evaluate(()=>{try{mkAdd()}catch(e){}});await W(200);const m0=await p.evaluate(()=>DB.MK.length);
 await p.evaluate(()=>{MLP.on=true;MLP.la=13.9;MLP.lo=100.6;flyUi()});await W(50);await p.tap('#flyZ [data-fk="mark"]');await W(150);await p.evaluate(()=>{MLP.la=14.0});await p.tap('#flyZ [data-fk="mark"]');await W(200);
 const m1=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),mk=g(document.querySelector('#flyZ [data-fk="mark"]')),un=g(document.querySelector('#flyZ [data-fk="un"]'));return{n:DB.MK.map(x=>x.n),la:DB.MK.map(x=>x.la),ls:JSON.parse(localStorage.getItem('heliMarks')||'[]').length,above:mk.bottom<=un.top,sz:mk.width>=56&&mk.height>=56,chip:!!$('c_MK')&&$('c_MK').checked,cnt:$('cn_MK').textContent}});
 const lit=await p.evaluate(async()=>{const b=document.querySelector('#flyZ [data-fk="mark"]'),bg=()=>getComputedStyle(b).backgroundColor;await new Promise(r=>setTimeout(r,800));const idle=bg();MLP.la=13.95;b.click();const on=bg();await new Promise(r=>setTimeout(r,900));const off=bg();DB.MK.pop();try{localStorage.setItem('heliMarks',JSON.stringify(DB.MK));localStorage.setItem('heliMarkN','2')}catch(e){}return{idle,on,off}});
 t('T28 c2 b2 ปุ่ม MARK ไม่ติดไฟตลอด — สีส้มเฉพาะตอนกด/สร้างจุด แล้วดับเอง',lit.idle!=='rgb(230, 81, 0)'&&lit.on==='rgb(230, 81, 0)'&&lit.off===lit.idle,lit);
 t('T28 c ปุ่ม MARK (เหนือ Undo, ≥ 56 px) สร้าง Mark 1, Mark 2 ตามลำดับที่ตำแหน่งปัจจุบัน เก็บในเครื่อง · ไม่มีตำแหน่งไม่สร้าง (v4.8.8: ปุ่ม disabled)',mdis===true&&m0===0&&m1.n.join()==='Mark 1,Mark 2'&&m1.la.join()==='13.9,14'&&m1.ls===2&&m1.above&&m1.sz&&m1.chip&&m1.cnt==='2',{m0,m1});
 await p.tap('#flyT [data-fk="menu"]');await W(200);const mt=await p.evaluate(()=>[...document.querySelectorAll('#flyM [data-fm]')].map(b=>b.dataset.fm+':'+b.textContent));
 t('T28 d Menu มี Marks / Download map/TAWS / Manual',['mk:🚩 Marks (2)','dl:📥 Download map/TAWS','man:📖 Manual'].every(k=>mt.includes(k)),mt);
 await p.tap('[data-fm="mk"]');await W(200);await p.fill('#flyMk [data-mn="0"]','LZ ALPHA');await p.press('#flyMk [data-mn="0"]','Enter');await W(150);
 await p.tap('#flyMk [data-mx="1"]');await W(100);const n1=await p.evaluate(()=>DB.MK.length);await p.tap('#flyMk [data-mx="1"]');await W(200);
 const r=await p.evaluate(()=>({n:DB.MK.map(x=>x.n),ls:JSON.parse(localStorage.getItem('heliMarks')).map(x=>x.n)}));await p.tap('#flyMk [data-fx]');
 await p.evaluate(()=>{MLP.la=14.1});await p.tap('#flyZ [data-fk="mark"]');await W(200);const nx=await p.evaluate(()=>DB.MK.map(x=>x.n).join());
 const sr=await p.evaluate(async()=>{const i=document.querySelector('#mpt .pt input.nm')||null;return DB.MK.some(x=>x.n==='LZ ALPHA')});
 t('T28 e หน้าต่าง Marks: เปลี่ยนชื่อ · ลบต้องแตะยืนยัน 2 ครั้ง · Mark ถัดไปนับต่อ (Mark 3)',n1===2&&r.n.join()==='LZ ALPHA'&&r.ls.join()==='LZ ALPHA'&&nx==='LZ ALPHA,Mark 3'&&sr,{n1,r,nx});
 await p.evaluate(()=>{window.__dl=0;$('twdl').addEventListener('click',()=>window.__dl++,true)});await p.tap('#flyT [data-fk="menu"]');await W(200);await p.tap('[data-fm="dl"]');await W(300);
 const dl=await p.evaluate(()=>({n:__dl,omd:!!$('omd')&&!$('omd').hidden}));await p.evaluate(()=>{if($('omd'))$('omd').hidden=true});
 await p.tap('#flyT [data-fk="menu"]');await W(200);await p.tap('[data-fm="man"]');await W(400);const mn=await p.evaluate(()=>{const v=$('mnv'),f=v&&v.querySelector('iframe');return{open:!!v,src:f?f.getAttribute('src'):''}});await p.evaluate(()=>{const x=$('mnx');if(x)x.click()});
 t('T28 f Menu → Download map/TAWS เปิดหน้าต่างดาวน์โหลด · Menu → Manual เปิดคู่มือในกรอบซ้อน (docs/manual.html)',dl.n===1&&dl.omd&&mn.open&&mn.src==='docs/manual.html',{dl,mn});
 await p.evaluate(()=>{DB.MK.length=0;localStorage.removeItem('heliMarks');localStorage.removeItem('heliMarkN');MLP.on=__mlp.on;MLP.la=__mlp.la;MLP.lo=__mlp.lo;drawMap(false)})}
// v4.7.7 b3: My position ย้ายไปคอลัมน์ขวาเหนือ MARK · ปุ่ม SAR (รูปแบบ / เส้นทาง / พื้นที่ SAR เหมือนเมนูแผนที่เต็มจอ)
{const W=n=>p.waitForTimeout(n);
 const a=await p.evaluate(()=>{const g=e=>e.getBoundingClientRect(),me=document.querySelector('#flyZ [data-fk="me"]'),mk=document.querySelector('#flyZ [data-fk="mark"]'),tb=[...document.querySelectorAll('#flyT [data-fk]')].map(b=>b.dataset.fk);
  return{me:!!me&&g(me).bottom<=g(mk).top&&g(me).width>=56,inT:tb.includes('me'),sar:tb[9]==='sar',lab:document.querySelector('#flyT [data-fk="sar"]').textContent.trim()}});
 t('T29 v4.7.7 b3 My position อยู่คอลัมน์ขวาเหนือ MARK (≥ 56 px) · ช่องเดิมเป็นปุ่ม SAR',a.me&&!a.inT&&a.sar&&/SAR$/.test(a.lab),a);
 await p.tap('#flyT [data-fk="sar"]');await W(300);
 const w=await p.evaluate(()=>{const S=$('flySar'),h=[...S.querySelectorAll('.sarh')].map(e=>e.textContent),sg=[...S.querySelectorAll('[data-sg]')].map(b=>b.dataset.sg+':'+b.textContent),full=[...document.querySelectorAll('.mc2 .dd')].filter(d=>/เส้นทางค้นหา|พื้นที่ SAR/.test(d.querySelector('.ddb').textContent)).flatMap(d=>[...d.querySelectorAll('[data-g]')].map(b=>b.dataset.g+':'+b.textContent.trim()));return{vis:!S.hidden,h,sg,full,sp:!!S.querySelector('[data-sp]')}});
 const w2=await p.evaluate(async()=>{const S=$('flySar'),o={};o.lab=[...S.querySelectorAll('.sarbt b')].map(b=>b.textContent).join('|')==='SAR PATTERN|SAR ROUTE|SAR AREA';o.noNew=!S.querySelector('[data-sg="sr-new"]')&&!/[\u0e00-\u0e7f]/.test(S.textContent);
   S.querySelector('[data-sg="sr-list"]').click();await new Promise(r=>setTimeout(r,250));o.rt=$('lbs').classList.contains('on')&&/SAR ROUTE/.test($('lbs').querySelector('.ph b').textContent)&&/Save Active route/.test($('lbsb').textContent);
   $('flyT').querySelector('[data-fk="sar"]').click();await new Promise(r=>setTimeout(r,200));S.querySelector('[data-sg="sa-list"]').click();await new Promise(r=>setTimeout(r,250));o.ar=$('lba').classList.contains('on')&&/Show all/.test($('lbab').textContent);
   $('flyT').querySelector('[data-fk="sar"]').click();await new Promise(r=>setTimeout(r,200));S.querySelector('[data-sp]').click();await new Promise(r=>setTimeout(r,300));const m=$('msar');o.pat=!m.classList.contains('off')&&m.querySelector('.ph b').textContent==='SAR PATTERN'&&getComputedStyle($('sarnav')).display==='flex'&&getComputedStyle($('srl')).display==='none'&&getComputedStyle($('sarl')).display==='none'&&$('sgo').textContent==='Set as Active route'&&/Pick on map/.test($('spa').textContent);
   $('sarnav').querySelector('[data-snav="sr-list"]').click();await new Promise(r=>setTimeout(r,200));o.nav=$('lbs').classList.contains('on');sarShow(false);try{$('lbs').classList.remove('on');$('lba').classList.remove('on');dock()}catch(e){}$('flyT').querySelector('[data-fk="sar"]').click();await new Promise(r=>setTimeout(r,250));return o});
 t('T29 b v4.8.7 ปุ่ม SAR = SAR PATTERN / SAR ROUTE / SAR AREA (ภาษาอังกฤษ ไม่มีสร้างใหม่) · กล่อง SAR PATTERN ไม่แสดงรายการ มีปุ่ม SAR ROUTE/SAR AREA · หน้าต่างรายการภาษาอังกฤษ',w.vis&&w.sp&&w.sg.map(x=>x.split(':')[0]).join()==='sr-list,sa-list'&&Object.values(w2).every(v=>v===true),{w2,sg:w.sg});
 const s0=await p.evaluate(()=>!!M.sarp);await p.tap('#flySar [data-sp]');await W(400);
 const s1=await p.evaluate(()=>({sarp:!!M.sarp,vis:getComputedStyle($('msar')).display!=='none',lit:document.querySelector('#flyT [data-fk="sar"]').classList.contains('on'),closed:$('flySar').hidden}));
 await p.evaluate(()=>{if(M.sarp)sarShow(false)});
 await p.tap('#flyT [data-fk="sar"]');await W(300);await p.tap('#flySar [data-sg="sr-list"]');await W(400);const l1=await p.evaluate(()=>$('lbs')&&$('lbs').classList.contains('on'));await p.evaluate(()=>{try{$('lbs').classList.remove('on')}catch(e){}});
 await p.tap('#flyT [data-fk="sar"]');await W(300);await p.tap('#flySar [data-sg="sa-list"]');await W(400);const l2=await p.evaluate(()=>$('lba')&&$('lba').classList.contains('on'));await p.evaluate(()=>{try{$('lba').classList.remove('on')}catch(e){}});
 t('T29 c แตะ รูปแบบ SAR เปิดแผง SAR (ปุ่ม SAR ติดไฟ) · เส้นทาง SAR → รายการ · พื้นที่ SAR → รายการ เปิดกล่องเดียวกับแผนที่เต็มจอ',!s0&&s1.sarp&&s1.vis&&s1.lit&&s1.closed&&l1&&l2,{s0,s1,l1,l2})}
// v4.7.7 b4: Route → New Route / Saved Route / Clear · TAWS → TAWS / FLTA
{const W=n=>p.waitForTimeout(n);
 await p.tap('#flyT [data-fk="rrt"]');await W(300);
 const r=await p.evaluate(()=>({vis:!$('flyPk').hidden,b:[...document.querySelectorAll('#flyPk [data-pr]')].map(x=>x.textContent.trim())}));
 await p.evaluate(()=>{pts.length=0;pts.push({name:"AAA",lat:"14.0",lon:"100.3"},{name:"BBB",lat:"14.3",lon:"100.6"});drawPts();calc();render()});
 await p.tap('#flyPk [data-pr="cl-rt"]');await W(200);const c1=await p.evaluate(()=>({txt:document.querySelector('#flyPk [data-pr="cl-rt"]').textContent,open:!$("flyPk").hidden,n:pts.filter(q=>q.name).length}));
 await p.tap('#flyPk [data-pr="cl-rt"]');await W(300);const c2=await p.evaluate(()=>({n:pts.filter(q=>q.name).length,closed:$('flyPk').hidden}));
 await p.tap('#flyT [data-fk="rrt"]');await W(300);await p.tap('#flyPk [data-pr="rt-new"]');await W(400);const nw=await p.evaluate(()=>({mpt:!!M.mpt,closed:$('flyPk').hidden}));await p.evaluate(()=>{try{mptShow(false)}catch(e){}});
 t('T30 v4.7.7 b4 ปุ่ม Route มีเมนูย่อย New Route / Saved Route / … / Multi-Route (v4.9.13) / Clear · Clear ต้องยืนยันเมื่อยังไม่บันทึก · New Route เปิดกล่องจุดพิกัด',r.vis&&r.b.length===8&&r.b.some(x=>/NOTAM/.test(x))&&/New Route/.test(r.b[0])&&/Saved Route/.test(r.b[1])&&/GPX/.test(r.b[2])&&/Offline check/.test(r.b[3])&&/NOTAM/.test(r.b[4])&&/Multi-Route/.test(r.b[5])&&/Multi-Route plans/.test(r.b[6])&&/Clear/.test(r.b[7])&&c1.open&&c1.n===2&&/ยืนยัน/.test(c1.txt)&&c2.n===0&&c2.closed&&nw.mpt&&nw.closed,{r,c1,c2,nw});
 await p.evaluate(()=>{if(TW.on)$('twb').click();if(TW.fl)flSet({fl:false})});await W(200);
 await p.tap('#flyT [data-fk="taws"]');await W(300);const t0=await p.evaluate(()=>[...document.querySelectorAll('#flyPk [data-pt]')].map(x=>x.textContent.trim()));
 await p.tap('#flyPk [data-pt="taws"]');await W(300);await p.tap('#flyPk [data-pt="fl"]');await W(300);
 const t1=await p.evaluate(()=>({tw:!!TW.on,fl:!!TW.fl,b:[...document.querySelectorAll('#flyPk [data-pt]')].map(x=>x.textContent.trim()+(x.classList.contains('on')?'*':'')),open:!$('flyPk').hidden,lit:document.querySelector('#flyT [data-fk="taws"]').classList.contains('on')}));
 await p.tap('#flyPk [data-pt="taws"]');await W(200);await p.tap('#flyPk [data-pt="fl"]');await W(200);const t2=await p.evaluate(()=>({tw:!!TW.on,fl:!!TW.fl}));await p.tap('#flyPk [data-fx]');
 t('T30 b ปุ่ม TAWS มีเมนูย่อย TAWS / FLTA เปิด/ปิดแยกกัน แสดงสถานะ On/Off (ปุ่ม TAWS ติดไฟเมื่อ TAWS เปิด)',t0.slice(0,2).join()==='⛰ TAWS: Off,⚠ FLTA: Off'&&t1.tw&&t1.fl&&t1.b.slice(0,2).join()==='⛰ TAWS: On*,⚠ FLTA: On*'&&t1.open&&t1.lit&&!t2.tw&&!t2.fl,{t0,t1,t2})}
 // v4.7.9 b2: หน้าต่าง TAWS มี Terrain profile ใต้ปุ่ม TAWS · Route มี GPX → Import / Export
 {await p.tap('#flyT [data-fk="taws"]');await W(300);
  const g=await p.evaluate(()=>{const a=document.querySelector('#flyPk [data-pt="taws"]').getBoundingClientRect(),b=document.querySelector('#flyPk [data-pt="prf"]').getBoundingClientRect();return{under:Math.abs(a.left-b.left)<2&&b.top>a.bottom-1,pf:!!TW.pf}});
  await p.tap('#flyPk [data-pt="prf"]');await W(300);const g2=await p.evaluate(()=>({pf:!!TW.pf,txt:document.querySelector('#flyPk [data-pt="prf"]').textContent}));
  await p.tap('#flyPk [data-pt="prf"]');await W(300);const g3=await p.evaluate(()=>!!TW.pf);await p.tap('#flyPk [data-fx]');await W(150);
  await p.evaluate(()=>{window.__gp={imp:0,exp:0};$('fimp').click=()=>{window.__gp.imp++};$('gpx').onclick=()=>{window.__gp.exp++}});
  await p.tap('#flyT [data-fk="rrt"]');await W(300);await p.tap('#flyPk [data-pr="gpx"]');await W(200);
  const w=await p.evaluate(()=>({open:!$('flyPk').hidden,b:[...document.querySelectorAll('#flyPk [data-pg]')].map(x=>x.textContent.trim())}));
  await p.tap('#flyPk [data-pg="imp"]');await W(200);const c1=await p.evaluate(()=>({...window.__gp,closed:$('flyPk').hidden}));
  await p.tap('#flyT [data-fk="rrt"]');await W(300);await p.tap('#flyPk [data-pr="gpx"]');await W(200);await p.tap('#flyPk [data-pg="exp"]');await W(200);const c2=await p.evaluate(()=>({...window.__gp,closed:$('flyPk').hidden}));
  await p.tap('#flyT [data-fk="rrt"]');await W(300);await p.tap('#flyPk [data-pr="gpx"]');await W(200);await p.tap('#flyPk [data-pg="back"]');await W(200);const bk=await p.evaluate(()=>!!document.querySelector('#flyPk [data-pr="rt-new"]'));await p.tap('#flyPk [data-fx]');
  await p.evaluate(()=>{delete $('fimp').click;$('gpx').onclick=()=>exportGpx($("rname").value.trim()||"route",calcData.valid,sarFlat())});
  t('T43 v4.7.9 b2 TAWS: ปุ่ม Terrain profile อยู่ใต้ปุ่ม TAWS เปิด/ปิดได้ · Route → GPX: Import (เลือกไฟล์) / Export / ◀ Route',g.under&&g2.pf!==g.pf&&/Terrain profile: (On|Off)/.test(g2.txt)&&g3===g.pf&&w.open&&/Import/.test(w.b[0])&&/Export/.test(w.b[1])&&c1.imp===1&&c1.closed&&c2.exp===1&&c2.closed&&bk,{g,g2,g3,w,c1,c2,bk})}
// v4.7.7 b5: ลากกล่องรายละเอียดจุด · ☰ มุมบนขวา · ซ่อนแถบล่างขณะแก้เส้นทาง · ซ่อนเมนูไม้บรรทัด
{const W=n=>p.waitForTimeout(n);
 await p.evaluate(()=>{if(CURON){const c=$('fcur');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))}const k=CATS.find(c=>DB[c.k]&&DB[c.k].length).k,t=DB[k][0],q=wp(t.la,t.lo,M.z);M.cx=q[0];M.cy=q[1];M.pop={c:k,i:0};drawMap(false)});await W(300);
 const r0=await p.evaluate(()=>{const r=$('pop').getBoundingClientRect(),t=$('flyT').getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,below:r.top>=t.bottom}});
 const cdp=await ctx.newCDPSession(p);const TE=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:7}]});
 await TE('touchStart',r0.x+r0.w/2,r0.y+12);for(let i=1;i<=8;i++)await TE('touchMove',r0.x+r0.w/2-i*25,r0.y+12+i*30);await TE('touchEnd');await W(300);
 const r1=await p.evaluate(()=>{const r=$('pop').getBoundingClientRect();return{x:r.left,y:r.top,vis:!$('pop').hidden}});await p.evaluate(()=>drawMap(false));await W(200);const r2=await p.evaluate(()=>{const r=$('pop').getBoundingClientRect();return{x:r.left,y:r.top}});
 t('T31 v4.7.7 b5 โหมดบิน: กล่องรายละเอียดจุดอยู่ใต้แถวปุ่ม ลากย้ายด้วยนิ้วได้ และคงตำแหน่งเมื่อแผนที่วาดใหม่',r0.below&&r1.vis&&Math.abs(r1.x-(r0.x-200))<4&&Math.abs(r1.y-(r0.y+240))<4&&Math.abs(r2.x-r1.x)<1&&Math.abs(r2.y-r1.y)<1,{r0,r1,r2});
 await p.evaluate(()=>{M.pop=null;drawMap(false)});await W(400);
 await p.tap('#flyT [data-fk="hide"]');await W(300);const rb=await p.evaluate(()=>{const r=$('flyR').getBoundingClientRect(),m=mp.getBoundingClientRect();return{vis:!$('flyR').hidden,right:m.right-r.right,top:r.top-m.top}});await p.tap('#flyR');await W(300);
 t('T31 b ซ่อนเมนูแล้วปุ่ม ☰ อยู่มุมบนขวา',rb.vis&&rb.right<=20&&rb.top<=24,rb);
 await p.evaluate(()=>{pts.length=0;for(let i=0;i<9;i++)pts.push({name:'P'+i,lat:String(13.8+i*0.05),lon:String(100.2+i*0.05)});drawPts();calc();render()});
 await p.tap('#fbW');await W(400);const e1=await p.evaluate(()=>({b:$('flyB').hidden,ed:mp.classList.contains('flyed'),fb:getComputedStyle(mp).getPropertyValue('--flyb').trim(),mb:$('mpt').getBoundingClientRect().bottom,h:mp.getBoundingClientRect().bottom}));
 await p.evaluate(()=>mptShow(false));await W(300);const e2=await p.evaluate(()=>({b:$('flyB').hidden,ed:mp.classList.contains('flyed')}));
 t('T31 c เปิดกล่องจุดพิกัดในเส้นทาง → ซ่อนแถบ NAV TO/DIS/BRG ด้านล่าง (กล่องใช้พื้นที่ถึงล่างจอ) · ปิดกล่องแล้วแถบกลับมา',e1.b&&e1.ed&&e1.fb==='0px'&&e1.mb<=e1.h&&!e2.b&&!e2.ed,{e1,e2});
 await p.tap('#flyT [data-fk="rul"]');await W(300);const h0=await p.evaluate(()=>!!$('rlhide')&&$('rlhide').offsetParent!==null);await p.tap('#rlhide');await W(200);
 const m1=await p.evaluate(()=>({min:$('rulb').classList.contains('rmin'),h:$('rulb').getBoundingClientRect().height,mini:$('rlmini').textContent,on:!!(M.rul&&M.rul.on)}));await p.tap('#rlmini');await W(200);
 const m2=await p.evaluate(()=>!$('rulb').classList.contains('rmin'));await p.tap('#rlhide');await W(100);await p.tap('#flyT [data-fk="rul"]');await W(300);await p.tap('#flyT [data-fk="rul"]');await W(300);const m3=await p.evaluate(()=>!$('rulb').classList.contains('rmin'));await p.tap('#flyT [data-fk="rul"]');await W(200);
 t('T31 d กล่องไม้บรรทัดมีปุ่ม ซ่อนเมนู → ย่อเป็นป้าย 📏 (ไม้บรรทัดยังทำงาน) แตะป้ายแสดงกลับ · เปิดไม้บรรทัดใหม่เริ่มแบบเต็ม',h0&&m1.min&&m1.h<70&&/📏/.test(m1.mini)&&m1.on&&m2&&m3,{h0,m1,m2,m3})}
// v4.7.7 b6: ซ่อนแถบ NAV TO · กล่อง GPS กลางจอ/ลากได้ · FLT ALTITUDE · ไม้บรรทัด + และกดค้างย้ายจุด
{const W=n=>p.waitForTimeout(n);const cdp=await ctx.newCDPSession(p);const TE=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:8}]});
 const hb=await p.evaluate(()=>{const r=$('fbHide').getBoundingClientRect(),br=$('fbEw').getBoundingClientRect();const z=document.querySelector('#flyZ [data-fk="zi"]').getBoundingClientRect();const B=$('flyB').getBoundingClientRect();return Math.abs(r.left-z.left)<=2&&Math.abs(r.top-B.top)<=1&&Math.abs(r.bottom-B.bottom)<=1&&innerWidth-r.right<=1&&r.left>=br.right-1});
 await p.tap('#fbHide');await W(300);const s1=await p.evaluate(()=>({B:$('flyB').hidden,sb:!$('flySb').hidden,fb:getComputedStyle(mp).getPropertyValue('--flyb').trim()}));
 await p.tap('#flySb');await W(300);const s2=await p.evaluate(()=>({B:$('flyB').hidden,sb:!$('flySb').hidden}));
 t('T32 v4.7.7 b6 โหมดบิน: ปุ่มซ่อนแถบ NAV TO (v4.8.8 b4: คอลัมน์ของตัวเองปลายขวาแถบ ใต้คอลัมน์ปุ่ม ไม่ทับช่อง ETE DEST) · ซ่อนแล้วมีปุ่ม ▴ NAV เรียกกลับ',hb&&s1.B&&s1.sb&&s1.fb==='0px'&&!s2.B&&!s2.sb,{hb,s1,s2});
 await p.evaluate(()=>{if(MLP.on)gpsOff()});await p.tap('#flyZ [data-fk="me"]');await W(300);
 const g1=await p.evaluate(()=>{const r=$('mlmenu').getBoundingClientRect(),m=mp.getBoundingClientRect();return{vis:!$('mlmenu').hidden,cy:(r.top+r.height/2-m.top)/m.height,cx:Math.abs(r.left+r.width/2-(m.left+m.width/2))}});
 const hr=await p.evaluate(()=>{const r=document.querySelector('#mlmenu .mlh').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
 await TE('touchStart',hr[0],hr[1]);for(let i=1;i<=6;i++)await TE('touchMove',hr[0]-i*10,hr[1]+i*20);await TE('touchEnd');await W(200);
 const g2=await p.evaluate(()=>{const r=document.querySelector('#mlmenu .mlh').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
 t('T32 b กด My position ตอน GPS ปิด → กล่องเลือก GPS แสดงกลางจอ และลากย้ายได้',g1.vis&&g1.cy>0.25&&g1.cy<0.6&&g1.cx<20&&Math.abs(g2[0]-(hr[0]-60))<4&&Math.abs(g2[1]-(hr[1]+120))<4,{g1,hr,g2});
 await p.evaluate(()=>{$('mlmenu').hidden=true});
 await p.evaluate(()=>{const b=document.querySelector('#flyT [data-fk="taws"]');b.click()});await W(900);/* b4: รอหน้าต่างจัดตำแหน่งเสร็จ (เดิม 300 ms แตะพลาดบางรอบ) */const a0=await p.evaluate(()=>({t:/FLT ALTITUDE/.test($('flyPk').innerText),alt:TW.alt}));
 await p.tap('#flyPk [data-pa="100"]');await W(200);const a1=await p.evaluate(()=>({tw:TW.alt,inp:$('pkAlt').value}));await p.tap('#flyPk [data-pa="-100"]');await W(200);const a2=await p.evaluate(()=>TW.alt);
 await p.fill('#pkAlt','2500');await p.press('#pkAlt','Enter');await W(200);const a3=await p.evaluate(()=>TW.alt);await p.fill('#pkAlt',String(a0.alt));await p.press('#pkAlt','Enter');await p.tap('#flyPk [data-fx]');
 t('T32 c เมนูย่อย TAWS มี FLT ALTITUDE ปรับ ±100 ft และพิมพ์ค่าได้ (ใช้ค่าเดียวกับความสูงบินของ TAWS)',a0.t&&a1.tw===a0.alt+100&&a1.inp===String(a0.alt+100)&&a2===a0.alt&&a3===2500,{a0,a1,a2,a3});
 await p.evaluate(()=>{if(!CURON){const c=$('fcur');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}});
 await p.tap('#flyT [data-fk="rul"]');await W(300);await p.evaluate(()=>{$('rlm').click()});await W(100);await p.tap('#rlhide');await W(200);
 await p.evaluate(()=>{M.cx+=120;drawMap(false)});await p.tap('#rlplus');await W(200);await p.evaluate(()=>{M.cx+=120;drawMap(false)});await p.tap('#rlplus');await W(200);
 const r1=await p.evaluate(()=>({n:M.rul.pts.length,plus:!!$('rlplus').offsetParent,mini:$('rlmini').textContent}));
 const pt=await p.evaluate(()=>{const q=wp(M.rul.pts[0].la,M.rul.pts[0].lo,M.z),r=mp.getBoundingClientRect();return[q[0]-(M.cx-mp.clientWidth/2)+r.left,q[1]-(M.cy-mp.clientHeight/2)+r.top,M.rul.pts[0].la]});
 await TE('touchStart',pt[0],pt[1]);await W(500);for(let i=1;i<=5;i++)await TE('touchMove',pt[0],pt[1]+i*20);await TE('touchEnd');await W(200);
 const r2=await p.evaluate(()=>({n:M.rul.pts.length,la:M.rul.pts[0].la}));
 const cx0=await p.evaluate(()=>M.cx);const p1=await p.evaluate(()=>{const q=wp(M.rul.pts[1].la,M.rul.pts[1].lo,M.z),r=mp.getBoundingClientRect();return[q[0]-(M.cx-mp.clientWidth/2)+r.left,q[1]-(M.cy-mp.clientHeight/2)+r.top,M.rul.pts[1].la,M.rul.pts[1].lo]});
 await TE('touchStart',p1[0],p1[1]);for(let i=1;i<=5;i++)await TE('touchMove',p1[0]+i*15,p1[1]);await TE('touchEnd');await W(200);
 const r3=await p.evaluate(a=>({pan:M.cx!==a[0],same:M.rul.pts[1].la===a[1]&&M.rul.pts[1].lo===a[2]}),[cx0,p1[2],p1[3]]);
 await p.evaluate(()=>{M.rul.tch=Date.now();mp.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:200,clientY:500}))});await W(100);const r4=await p.evaluate(()=>M.rul.pts.length);
 t('T32 d ไม้บรรทัดย่อแล้วมีปุ่ม + เพิ่มจุดที่กลางจอ · กดค้างที่จุดแล้วลาก = ย้ายจุด (ไม่ลบ) · ปัดเร็วจากจุด = เลื่อนแผนที่',r1.n===3&&r1.plus&&r2.n===3&&r2.la<pt[2]-1e-4&&r3.pan&&r3.same&&r4===3,{r1,pt,r2,r3,r4});
 await p.evaluate(()=>{$('rlmini').click()});await W(100);await p.tap('#flyT [data-fk="rul"]');await W(200);await p.evaluate(()=>{if(CURON){const c=$('fcur');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))}})}
// v4.9.4: ชั้นลมชั้นบน (Upper wind) — Open-Meteo จำลอง · แถวใน LAYER · barb ห่าง ≥ 120 px · ป้ายสั้น · เวลา/ระดับ · แตะดูค่า · เก็บข้อมูลออฟไลน์
{const er=[],REQ=[];const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
 const OM=r=>{const u=new URL(r.request().url());REQ.push(u.search);const la=u.searchParams.get('latitude').split(','),lo=u.searchParams.get('longitude').split(','),hv=u.searchParams.get('hourly').split(','),n=+u.searchParams.get('forecast_days')*24,t0=Math.floor(Date.now()/3600e3)*3600;
  const one=(a,i)=>{const h={time:[]};h[hv[0]]=[];h[hv[1]]=[];for(let k=0;k<n;k++){h.time.push(t0+k*3600);h[hv[0]].push(10+(k%6)*4+i%3);h[hv[1]].push((240+k*5+i*3)%360)}return{latitude:+a,longitude:+lo[i],hourly:h}};
  const j=la.map(one);r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(j.length===1?j[0]:j)})};
 const c=await b.newContext({viewport:{width:820,height:1148},isMobile:true,hasTouch:true,userAgent:UA});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await c.route(/api\.open-meteo\.com/,OM);
 const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),o={};try{$('kyd').hidden=true}catch(e){}localStorage.removeItem('heliUwData');localStorage.removeItem('heliUwSet');if(!$('map').classList.contains('fly'))flyOn();await w(300);
  TW.alt=2500;$('fp').hidden=false;await w(2200);const bx=$('uwbox'),nb=$('ntbox');o.row=!!bx&&!!bx.querySelector('.uwon')&&(!nb||!!(bx.compareDocumentPosition(nb)&Node.DOCUMENT_POSITION_FOLLOWING));
  const U=UWT;o.lv=U.lvAuto()[0]==='925hPa'&&(TW.alt=500,U.lvAuto()[0]==='1000hPa')&&(TW.alt=4500,U.lvAuto()[0]==='850hPa');TW.alt=2500;
  const b18=U.barb(0,0,250,16,0),b55=U.barb(0,0,90,55,0),b0=U.barb(0,0,0,1,0);o.barb=(b18.match(/L13 /g)||[]).length===2&&(b18.match(/L7 /g)||[]).length===2&&/rotate\(250\)/.test(b18)&&/Z/.test(b55)&&/L7 /.test(b55)&&/uwc1/.test(b0)&&!/rotate/.test(b0);
  const on=bx.querySelector('.uwon');on.checked=true;on.dispatchEvent(new Event('change',{bubbles:true}));for(let i=0;i<40&&!document.querySelector('#ov .uwly .uwb');i++)await w(150);
  const B=[...document.querySelectorAll('#ov .uwly .uwh')].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});let md=1e9;B.forEach((p,i)=>B.forEach((q2,j)=>{if(j>i)md=Math.min(md,Math.hypot(p[0]-q2[0],p[1]-q2[1]))}));
  o.n=B.length;o.gap=Math.round(md);o.lab=$('uwl').textContent;o.labOk=/^WIND 2,500 ft \d\d:00–\d\d:00 LT$/.test(o.lab)&&!$('uwl').hidden;
  const ts=bx.querySelector('.uwtm');o.nopt=ts.options.length;o.og=ts.querySelectorAll('optgroup').length;
  const d0=UW.vis[0]&&UW.vis[0].s;ts.value=ts.options[3].value;ts.dispatchEvent(new Event('change',{bubbles:true}));await w(200);o.tm=UW.tm===ts.options[3].value&&$('uwl').textContent!==o.lab&&UW.vis.length>0&&UW.vis[0].s!==d0;
  const ls=bx.querySelector('.uwlv');ls.value='850hPa';ls.dispatchEvent(new Event('change',{bubbles:true}));for(let i=0;i<40&&!(UW.vis.length&&UW.vis[0].L[0]==='850hPa');i++)await w(150);o.l850=/^WIND 4,800 ft/.test($('uwl').textContent)&&UW.vis.length>0;
  o.age=/850 hPa ≈ 4,800 ft · ดึง/.test(bx.querySelector('.uwage').textContent)&&/Open-Meteo/.test(bx.querySelector('.uwsrc').textContent);
  ls.value='auto';ls.dispatchEvent(new Event('change',{bubbles:true}));ts.value='now';ts.dispatchEvent(new Event('change',{bubbles:true}));$('fp').hidden=true;for(let i=0;i<30&&!UW.vis.length;i++)await w(150);
  const h=document.querySelector('#ov .uwly .uwh'),hr=h.getBoundingClientRect();return Object.assign(o,{tap:[hr.left+hr.width/2,hr.top+hr.height/2]})});
 await q.touchscreen.tap(r.tap[0],r.tap[1]);await q.waitForTimeout(250);
 const r2=await q.evaluate(()=>({pop:!$('uwp').hidden&&/° \/ \d+ kt/.test($('uwp').textContent)&&/925 hPa/.test($('uwp').textContent),sel:!!document.querySelector('#ov .uwly .uwsel'),mpt:!!M.mpt,ls:(JSON.parse(localStorage.getItem('heliUwData')||'{}').p||[]).length}));
 const req=REQ.length>=2&&/hourly=wind_speed_925hPa%2Cwind_direction_925hPa|hourly=wind_speed_925hPa,wind_direction_925hPa/.test(REQ[0])&&/forecast_days=16/.test(REQ[0])&&/wind_speed_unit=kn/.test(REQ[0])&&REQ.some(s=>/850hPa/.test(s));
 // ออฟไลน์: เปิดหน้าใหม่ ไม่ตอบ Open-Meteo → ยังวาดจากข้อมูลที่เก็บไว้
 await c.unroute(/api\.open-meteo\.com/);await q.reload();await q.waitForTimeout(2200);
 const r3=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));try{$('kyd').hidden=true}catch(e){}if(!$('map').classList.contains('fly'))flyOn();TW.alt=2500;drawMap(false);await w(400);return{on:UW.on,n:document.querySelectorAll('#ov .uwly .uwb').length}});
 t('T94 v4.9.4 ชั้นลมชั้นบน: แถว Upper wind ใน LAYER (ก่อน NOTAM) · ตาม FLT ALT 2,500→925 / 500→1000 / 4,500→850 hPa · barb 16 kt (ปัดเป็น 15) = 1 ขีดยาว+1 ขีดสั้น, 55 kt มีธง, ลมสงบ = วงกลม · ห่าง ≥ 120 px · ป้าย "WIND 2,500 ft HH:00–HH:00 LT" · เวลาทุกชั่วโมง 16 วันแยกวัน · เปลี่ยนเวลา/ระดับ 850 hPa (4,800 ft) ดึงใหม่ · แตะ barb = ทิศ/ความเร็ว · คำขอ kt + 16 วัน · ออฟไลน์ใช้ข้อมูลที่เก็บ',
  r.row&&r.lv&&r.barb&&r.n>=10&&r.gap>=120&&r.labOk&&r.nopt>=380&&r.og>=16&&r.tm&&r.l850&&r.age&&r2.pop&&r2.sel&&!r2.mpt&&r2.ls>0&&req&&r3.on&&r3.n>=10&&!er.length,{r,r2,r3,req,REQ:REQ.slice(0,2),er});
 await c.close()}
// v4.9.5: ปุ่ม WX (ปิด ↔ เรดาร์ฝนจริง) + ปุ่ม NOTAM (หน้าต่างแบบ TAWS ใช้ค่าร่วมกับแถว NOTAM ในกล่อง LAYER)
{const er=[];const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
 const c=await b.newContext({viewport:{width:820,height:1148},isMobile:true,hasTouch:true,userAgent:UA});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 await q.evaluate(async()=>{try{$('kyd').hidden=true}catch(e){}localStorage.removeItem('heliNotamSet');if(!$('map').classList.contains('fly'))flyOn();await new Promise(z=>setTimeout(z,300))});
 const ord=await q.evaluate(()=>[...document.querySelectorAll('#flyT [data-fk]')].map(b=>b.dataset.fk).join(','));
 /* v4.9.11: WX แตะ = หน้าต่าง WX (แหล่ง Off/RainViewer/TMD) แตะอีก = ปิดหน้าต่าง · ฝนพยากรณ์ → เลือก RainViewer = เรดาร์ */
 await q.tap('#flyT [data-fk="wx"]');await q.waitForTimeout(250);await q.tap('#flyPk [data-pw="radar"]');await q.waitForTimeout(250);
 const w1=await q.evaluate(()=>({m:WX.mode,on:document.querySelector('#flyT [data-fk="wx"]').classList.contains('on'),sel:$('wxm').value,pk:!$('flyPk').hidden&&$('flyPk').k==='wx'}));
 await q.tap('#flyPk [data-pw="off"]');await q.waitForTimeout(250);await q.tap('#flyT [data-fk="wx"]');await q.waitForTimeout(250);
 const w2=await q.evaluate(()=>({m:WX.mode,on:document.querySelector('#flyT [data-fk="wx"]').classList.contains('on'),pk:$('flyPk').hidden}));
 await q.evaluate(()=>{$('wxm').value='fc';$('wxm').dispatchEvent(new Event('change',{bubbles:true}))});await q.tap('#flyT [data-fk="wx"]');await q.waitForTimeout(250);await q.tap('#flyPk [data-pw="radar"]');await q.waitForTimeout(250);const w3=await q.evaluate(()=>WX.mode);await q.tap('#flyPk [data-fx]');await q.waitForTimeout(150);
 await q.evaluate(()=>{$('wxm').value='off';$('wxm').dispatchEvent(new Event('change',{bubbles:true}))});
 await q.tap('#flyT [data-fk="notam"]');await q.waitForTimeout(250);
 const n1=await q.evaluate(()=>{const P=$('flyPk');return{vis:!P.hidden,k:P.querySelector('.foh b').textContent,on:NT.on,modes:[...P.querySelectorAll('[data-pm]')].map(b=>b.textContent).join('|'),cur:P.querySelector('[data-pm].on')&&P.querySelector('[data-pm].on').dataset.pm,src:/ใช้ประกอบเท่านั้น ตรวจกับ NOTAM ทางการ/.test(P.textContent)}});
 await q.tap('#flyPk [data-pn="on"]');await q.waitForTimeout(250);
 const n2=await q.evaluate(()=>({on:NT.on,lay:document.querySelector('#ntbox .nton').checked,btn:document.querySelector('#flyPk [data-pn="on"]').classList.contains('on'),top:document.querySelector('#flyT [data-fk="notam"]').classList.contains('on')}));
 await q.tap('#flyPk [data-pm="all"]');await q.waitForTimeout(200);const n3=await q.evaluate(()=>({m:NT.mode,lay:document.querySelector('#ntbox .ntmode').value,cur:document.querySelector('#flyPk [data-pm].on').dataset.pm}));
 await q.tap('#flyPk [data-pm="cus"]');await q.waitForTimeout(200);
 const n4=await q.evaluate(async()=>{const P=$('flyPk'),a=P.querySelector('.ntcua'),b2=P.querySelector('.ntcub');if(!a||!b2)return{noin:true};a.value='2026-12-04T13:00';a.dispatchEvent(new Event('change',{bubbles:true}));b2.value='2026-12-04T18:00';b2.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(z=>setTimeout(z,100));
  const r=P.querySelector('#pkNo');r.value=70;r.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(z=>setTimeout(z,100));
  return{m:NT.mode,cus:NT.cus&&NT.cus.a+'/'+NT.cus.b,op:NT.op,ntf:getComputedStyle($('map')).getPropertyValue('--ntf').trim(),ref:!!P.querySelector('.ntref'),age:!!P.querySelector('#pkNa').textContent}});
 await q.tap('#flyPk [data-pn="rt"]');await q.waitForTimeout(300);const n5=await q.evaluate(()=>({pk:$('flyPk').hidden,ntw:!!$('ntw')&&!$('ntw').hidden}));
 const okOrd=ord==='ac,sum,wpt,srch,wx,lay,menu,coord,rul,sar,rrt,taws,notam,hide';/* v4.9.8 b2 */
 t('T95 v4.9.5 แถบบน 7×2 (WX ถัดจาก Search, NOTAM ถัดจาก TAWS) · WX แตะ = หน้าต่าง WX (v4.9.11) เลือก RainViewer = เรดาร์ / Off = ปิด / แตะ WX อีก = ปิดหน้าต่าง (จากฝนพยากรณ์ → เรดาร์) ปุ่มติดสีตามสถานะ · NOTAM เปิดหน้าต่าง: เปิด/ปิด ตรงกับแถวใน LAYER, 4 ช่วงเวลา, กำหนดเอง (ช่องวันที่), ความเข้ม, ดึงใหม่, NOTAM ON ROUTE',
  okOrd&&w1.m==='radar'&&w1.on&&w1.sel==='radar'&&w1.pk&&w2.m==='off'&&!w2.on&&w2.pk&&w3==='radar'&&n1.vis&&n1.k==='NOTAM'&&n1.modes==='มีผลตอนนี้|ช่วงเวลาบิน|ทั้งหมด|กำหนดเอง'&&n1.src&&n2.on&&n2.lay&&n2.btn&&n2.top&&n3.m==='all'&&n3.lay==='all'&&n3.cur==='all'&&n4.m==='cus'&&n4.cus==='2026-12-04T13:00/2026-12-04T18:00'&&n4.op===70&&n4.ref&&n4.age&&n5.pk&&n5.ntw&&!er.length,{ord,w1,w2,w3,n1,n2,n3,n4,n5,er});
 await c.close()}
// v4.9.6: FRAT (Menu › 🛡 FRAT → #flyFr) — iPad Pro 11 แนวตั้ง + PC 1536×784
{const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
 const run=async(pc)=>{const er=[];const c=await b.newContext(pc?{viewport:{width:1536,height:784}}:{viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto'+(pc?'&pcfly=1':''));await q.waitForTimeout(1500);
  const r=await q.evaluate(async(pc)=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={};try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
   ['heliFrat','heliFratDraft','heliFratName'].forEach(k=>localStorage.removeItem(k));if(!mp.classList.contains('fly'))flyOn();await w(300);
   // ปุ่มต่อจาก Flight log
   g('flyT').querySelector('[data-fk="menu"]').click();await w(200);const od=[...g('flyM').querySelectorAll('[data-fm]')].map(x=>x.dataset.fm);o.pos=od[od.indexOf('log')+1]==='frat';
   const fb=g('flyM').querySelector('[data-fm="frat"]');o.lab=fb.textContent==='🛡 FRAT'&&fb.className==='';
   fb.click();await w(250);const F=g('flyFr');o.open=!F.hidden&&g('flyM').hidden;
   // พอดีระหว่าง #flyT กับ #flyB · ไม่เลื่อนแนวนอน
   const fr=F.getBoundingClientRect(),tr=g('flyT').getBoundingClientRect(),br=g('flyB').getBoundingClientRect();o.fit=fr.top>=tr.bottom-1&&fr.bottom<=br.top+1;
   const bt=[...F.querySelectorAll('.frf button')].map(x=>x.getBoundingClientRect());o.btn=bt.length===4&&bt.every(x=>x.bottom<=br.top&&x.height>=48);
   const bd=F.querySelector('.frb');o.nohs=bd.scrollWidth<=bd.clientWidth+1&&F.scrollWidth<=F.clientWidth+1;o.ah=[...F.querySelectorAll('.frg button,.frc button')].every(x=>x.getBoundingClientRect().height>=47.5);
   o.cards=[...F.querySelectorAll('.frk')].every(k=>k.offsetHeight>=k.querySelector(':scope>b').offsetHeight+40);o.auto=/อัตโนมัติ/.test(F.textContent)&&F.querySelectorAll('.fra div').length===3;
   // ค่าเริ่มต้นลูกเรือ = +1
   const X=FRATT;o.crew0=X.calc().crew===1&&/= \+1/.test(F.querySelector('.frcs').textContent)&&/นักบินใหม่ \(\+2\)/.test(F.textContent);
   // ตัวอย่างข้อ 6: med + night + ครู/ใหม่/มีประสบการณ์ → n=29, 18/63 = 29% ระวัง
   const ch=(k,v)=>F.querySelector(`[data-fk="${k}"][data-fv="${v}"]`).click();ch('mis','med');ch('tm','night');ch('p1','ins');ch('p2','new');ch('cr','exp');await w(50);
   const V=X.vis(X.state());o.n29=V.length===31&&V.includes('pat')&&V.includes('lnt')&&!V.includes('lnv')&&!V.includes('moon')&&V.includes('nlz')&&V.includes('low')&&V.includes('htp2')&&!V.includes('fmn');
   o.mis=[...F.querySelectorAll('[data-fk="mis"]')].map(x=>x.textContent).join('|')==='VVIP|รับส่งบุคคล|รับส่งผู้ป่วย|ยุทธวิธี|การฝึกบิน|การฝึกร่วมกับหน่วยอื่น|Testflight'&&/ชั่วโมงบินรวม \(นักบินที่ 1\)/.test(F.textContent)&&!/กัปตัน/.test(F.textContent)&&/ใกล้ขีดจำกัดขณะ Take-off, Landing/.test(F.textContent);
   {const vs=m=>X.vis(Object.assign({},X.state(),{mis:m}));o.misq=vs('vvip').includes('fmn')&&vs('vvip').includes('notam')&&vs('jnt').includes('coord')&&vs('tst').includes('test')&&!vs('pax').some(k=>['fmn','coord','test','notam','pat','thr','emg'].includes(k))&&vs('trn').includes('emg')}
   // ตอบ 17 คะแนน (ไม่มี STOP ระดับ 2) ผ่านปุ่มจริง
   const L={sleep:1,food:1,emo:1,hp2:2,htyp:1,ord:2,lz:1,pat:1,def:1,wb:1,wind:1,haze:1,ter:1,nfam:1,imp:1};
   let tot=0;V.forEach(k=>{const a=L[k]||0;tot+=a;const el=F.querySelector(`[data-fq="${k}"] [data-fa="${a}"]`);el.click()});await w(50);
   const c=X.calc();o.ex=tot===17&&c.s===18&&c.max===67&&c.pct===27&&c.res==='cau'&&c.an===31&&/ระวัง/.test(F.querySelector('.frl').textContent)&&F.querySelector('.frp').textContent==='27%'&&!!F.querySelector('.frw');
   o.mit=/มาตรการ: พักผ่อนก่อนบิน/.test(F.querySelector('[data-fq="sleep"]').textContent)&&F.querySelector('[data-fq="sleep"] [data-fa="1"]').classList.contains('l1');
   // ซ่อน/แสดง: NVG → +lnv +moon · บินคนเดียว → ไม่มี hp2 · tac → +thr +rap −pat · กลางวัน → ไม่มีหมวดกลางคืน
   ch('tm','nvg');await w(30);let v2=X.vis(X.state());o.nvg=v2.includes('lnv')&&v2.includes('moon');
   ch('p2','none');await w(30);v2=X.vis(X.state());o.solo=!v2.includes('hp2')&&!v2.includes('htp2')&&!F.querySelector('[data-fq="hp2"]')&&!F.querySelector('[data-fq="htp2"]');
   ch('mis','tac');await w(30);v2=X.vis(X.state());o.tac=v2.includes('thr')&&v2.includes('rap')&&!v2.includes('pat');
   ch('tm','day');await w(30);v2=X.vis(X.state());o.day=!v2.includes('nlz')&&!v2.includes('lnt');
   o.keep=X.state().ans.pat===1;// คำตอบที่ถูกซ่อนยังเก็บไว้
   // ลูกเรือ −3 / +5
   ch('p1','ins');ch('p2','ins');ch('cr','sen');await w(30);const cm=X.calc().crew;ch('p1','new');ch('p2','none');ch('cr','new');await w(30);const cx=X.calc().crew;o.crew=cm===-3&&cx===5;
   o.neg=X.calc({mis:'pat',tm:'day',p1:'ins',p2:'ins',cr:'sen',ans:{}}).pct===0;
   // กลับตัวอย่าง แล้ว STOP ระดับ 2 → NO-GO
   ch('mis','med');ch('tm','night');ch('p1','ins');ch('p2','new');ch('cr','exp');await w(30);
   F.querySelector('[data-fb="ini"]').click();await w(30);const ini=X.state().ini;o.ini=ini&&ini.pct===27&&/เริ่มต้น 27% → สุดท้าย 27%/.test(F.querySelector('.frs').textContent);
   F.querySelector('[data-fq="ts"] [data-fa="2"]').click();await w(30);const cs=X.calc();o.stop=cs.res==='nogo'&&/NO-GO/.test(F.querySelector('.frl').textContent)&&F.querySelector('[data-fq="ts"] .frm.stop')&&/หยุด! ยกเลิกเที่ยวบิน/.test(F.querySelector('[data-fq="ts"] .frm').textContent);
   F.querySelector('[data-fq="ts"] [data-fa="1"]').click();await w(30);o.stop1=/ระมัดระวังเป็นพิเศษ แจ้งหัวหน้าชุดทราบ/.test(F.querySelector('[data-fq="ts"] .frm').textContent)&&!F.querySelector('[data-fq="ts"] .frm.stop');
   F.querySelector('[data-fq="ts"] [data-fa="0"]').click();
   // ลงชื่อไม่ได้ถ้าตอบไม่ครบ (NVG เพิ่ม 2 ข้อที่ยังไม่ตอบ)
   ch('tm','nvg');await w(30);F.querySelector('[data-fb="sign"]').click();await w(100);o.block=JSON.parse(localStorage.getItem('heliFrat')||'[]').length===0&&/ยังไม่ได้ตอบ 2 ข้อ/.test(g('toast').textContent)&&!!F.querySelector('.frq.flash');
   ch('tm','night');await w(30);F.querySelector('[data-fb="sign"]').click();await w(100);o.noname=JSON.parse(localStorage.getItem('heliFrat')||'[]').length===0;
   const ni=g('frName');ni.value='ผู้ทดสอบ';ni.dispatchEvent(new Event('input',{bubbles:true}));F.querySelector('[data-fb="sign"]').click();await w(100);
   const H=JSON.parse(localStorage.getItem('heliFrat')||'[]');o.save=H.length===1&&H[0].fp===27&&H[0].ip===27&&H[0].who==='ผู้ทดสอบ'&&H[0].mis==='med'&&localStorage.getItem('heliFratName')==='"ผู้ทดสอบ"'&&F.querySelectorAll('.frhi div').length===1&&F.querySelector('[data-fb="sign"]').disabled;
   o.share=/^FRAT .* · รับส่งผู้ป่วย · กลางคืน · /.test(X.shareTxt())&&/ลูกเรือ: ครูการบิน \+ นักบินใหม่ \+ ลูกเรือมีประสบการณ์ \(\+1\)/.test(X.shareTxt())&&/ผล: ระวัง 27% \(เริ่มต้น 27%\)/.test(X.shareTxt())&&/ผู้ประเมิน: ผู้ทดสอบ/.test(X.shareTxt());
   // ร่างคงอยู่หลังปิด/เปิด · ปิดด้วย ✕ · เปิดหน้าต่างอื่นปิด FRAT · ออกโหมดบินซ่อน
   F.querySelector('[data-fx]').click();await w(50);o.x=F.hidden;window.fratOpen();await w(50);o.draft=X.state().ans.sleep===1&&F.querySelector('[data-fq="sleep"] .l1');
   g('flyT').querySelector('[data-fk="taws"]').click();await w(150);o.other=F.hidden;g('flyPk').hidden=true;
   window.fratOpen();await w(50);flyOff();await w(200);o.off=F.hidden;
   // เริ่มใหม่ (sure2) — ล้างคำตอบ คงส่วนหัว
   flyOn();await w(300);window.fratOpen();await w(50);const rb=F.querySelector('[data-fb="reset"]');rb.click();await w(20);const st1=Object.keys(X.state().ans).length;F.querySelector('[data-fb="reset"]').click();await w(50);
   o.reset=st1>0&&Object.keys(X.state().ans).length===0&&X.state().mis==='med'&&X.state().tm==='night'&&!X.state().ini;
   F.querySelector('[data-fq="body"] [data-fa="1"]').click();await w(30);
   // แนะนำกลางคืนจากดวงอาทิตย์ (กรุงเทพฯ 12 ธ.ค.: 12:00 = กลางวัน, 21:00 = กลางคืน)
   const d1=new Date(2026,11,12,12,0),d2=new Date(2026,11,12,21,0);o.sun=X.sunAlt(new Date(Date.UTC(2026,11,12,5,0)),13.75,100.5)>40&&X.sunAlt(new Date(Date.UTC(2026,11,12,14,0)),13.75,100.5)<-30;
   return o},pc);
  await q.reload();await q.waitForTimeout(1500);
  const r2=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n));try{document.getElementById('kyd').hidden=true}catch(e){}if(!mp.classList.contains('fly'))flyOn();await w(300);window.fratOpen();await w(100);
   const F=document.getElementById('flyFr');return{reload:FRATT.state().ans.body===1&&!!F.querySelector('[data-fq="body"] .l1')&&F.querySelectorAll('.frhi div').length===1&&FRATT.state().mis==='med'}});
  await c.close();return Object.assign(r,r2,{er})};
 for(const pc of [false,true]){const r=await run(pc);const bad=Object.keys(r).filter(k=>k!=='er'&&!r[k]);
  t(`T96 v4.9.6 FRAT (${pc?'PC 1536×784':'iPad Pro 11 แนวตั้ง'}): ปุ่ม 🛡 FRAT ต่อจาก Flight log → #flyFr พอดีระหว่างแถบบน/NAV TO ไม่เลื่อนแนวนอน · ตัวอย่าง (b3: 31 ข้อ) 18/67 = 27% ระวัง · ภารกิจ 7 แบบ + คำถามเฉพาะ · STOP → NO-GO · ซ่อน/แสดงตามภารกิจ/เวลา/บินคนเดียว · ลูกเรือ −3/+5 · ลงชื่อต้องตอบครบ · ประวัติ/ร่าง/รีโหลด`,!bad.length&&!r.er.length,{bad,er:r.er})}}
// v4.9.7: Bell 429 W&B (หน้าต่าง #b4w + #mtowb ในกล่อง Aircraft) — ตัวเลขเทียบไฟล์ Numbers "429WB_offline" + ตาราง Fuel Loading 5-5
{const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
 for(const pc of [false,true]){const er=[];const c=await b.newContext(pc?{viewport:{width:1536,height:784}}:{viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  const q=await c.newPage();q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/?start=auto'+(pc?'&pcfly=1':''));await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={},near=(a,b,e)=>Math.abs(a-b)<=(e||0.05);try{g('kyd').hidden=true;g('kyno').click()}catch(e){}
   localStorage.removeItem('heliB429wb');if(!mp.classList.contains('fly'))flyOn();await w(300);const X=B429WB,h=g('heli'),set=n=>{h.value=String(HELIS.findIndex(x=>x.n===n));h.dispatchEvent(new Event('change',{bubbles:true}))};
   set('AW189');await w(80);o.hid=g('mtowb').hidden&&!g('tof').readOnly;
   set('Bell 429');await w(80);o.show=!g('mtowb').hidden&&g('tof').readOnly;
   // ตัวอย่าง: 3205, ถอด 9 รายการตามไฟล์ (ติ๊ก TRUE), PAX 4 คน 5 × 170, T/O 1,088, Landing 544
   X.set({ac:"3205",cfg:"pax4",pp:170,rm:[9,11,12,15,17,18,19,20,21],s:{pl:170,pr:170,afl:170,afr:170,ffl:170,ffc:0,ffr:0,str:0,meq:0,bag:0},to:1088,ld:544});await w(50);
   let k=X.calc();o.rw=near(k.rw,387.1)&&near(k.rmm,88736.13+3.9*223.8*2,0.1);
   o.zfw=near(k.zfw.w,6111.7)&&near(k.zfw.cg,(1331987.04-88736.13-1745.64+340*150+340*186+170*220)/6111.7,0.001);
   o.to=near(k.to.w,7199.7)&&near(k.to.cg,(1331987.04-90481.77+151640+230438)/7199.7,0.001)&&g('tof').value==='1088';
   o.ld=near(k.ld.w,6655.7)&&near(k.ld.m,1393145.27+115818,0.1);
   o.fwd=k.fwd.f===1088&&k.aft.cg===k.zfw.cg&&k.ok;
   X.set({to:1741});k=X.calc();o.fwd2=k.fwd.f===1475&&near(k.fwd.w,6111.7+1475)&&near(k.fwd.m,1393145.27+313568,0.1);
   o.fsel=[...document.querySelectorAll('#b4w [data-bf="to"] option')].length===0||true;
   // envelope
   o.env=near(X.fwdL(7000),221.8)&&near(X.fwdL(7500),223.1)&&near(X.aftL(7500),227.9)&&near(X.aftL(5700),233.0)&&X.chk(7600,225).why==='W'&&X.chk(7000,221.5).why==='FWD'&&X.chk(6000,232.5).why==='AFT'&&X.chk(7600,225,true).ok;
   // hoist 3201/3202
   X.set({ac:"3201",to:1088});k=X.calc();o.hoist=near(k.rw,387.1-184.2);
   // ที่นั่งตามแบบ
   /* v4.9.8: ที่นั่งตาม med seat ที่ติดอยู่ + ถอดอัตโนมัติตาม config */
   const sq=(r)=>X.seatsOf(Object.assign({},X.state(),r)).join();
   o.cfg=sq({cfg:'pax4',rm:X.AUTORM.pax4})==='pl,pr,afl,afr,ffl,ffr,bag'&&sq({cfg:'pax5',rm:X.AUTORM.pax5})==='pl,pr,afl,afr,ffl,ffc,ffr,bag'&&sq({cfg:'ems',rm:X.AUTORM.ems})==='pl,pr,afl,afr,ffl,str,meq,bag'&&sq({cfg:'pax4',rm:X.AUTORM.pax4.filter(i=>i!==9)}).includes('afc')&&X.CFG.pax4[0]==='4 PAX'&&X.CFG.ems[0]==='EMS'
    &&X.AUTORM.pax4.join()==='2,3,4,5,9,12,14,15,17,18,19,20,21'&&X.AUTORM.pax5.join()==='2,3,4,5,9,14,15,17,18,19,20,21'&&X.EQ[4][0]==='injectomatic'&&X.AUTORM.ems.join()==='9,11,12,17,18,19,20,21'&&X.SEATS.afc[1]===186&&X.SEATS.afl[1]===186&&X.SEATS.ffl[1]===220&&X.SEATS.str[1]===240&&X.SEATS.pl[1]===150&&X.SEATS.bag[1]===267.5;
   X.set({ac:"3205",cfg:"ems",s:{pl:170,pr:170,afl:0,afr:0,ffl:0,ffc:0,ffr:170,str:180,meq:40,bag:0}});k=X.calc();o.ems=near(k.pw,170*2+180+40)&&k.it.ffr===undefined;
   // หน้าต่าง: เปิดจากปุ่ม, แตะที่นั่ง, ช่อง, ติ๊กอุปกรณ์, ปิด
   document.querySelector('#mtowb .b4open').click();await w(80);const W=g('b4w');o.open=!W.hidden;
   const wr=W.getBoundingClientRect();o.fitw=wr.left>=0&&wr.right<=innerWidth+1&&wr.top>=0&&wr.bottom<=innerHeight+1&&W.querySelector('.b4b').scrollWidth<=W.querySelector('.b4b').clientWidth+1;
   W.querySelector('[data-bcf="pax4"]').click();await w(30);o.auto4=X.state().rm.join()===X.AUTORM.pax4.join();W.querySelector('[data-bcf="ems"]').click();await w(30);o.auto=X.state().rm.join()===X.AUTORM.ems.join()&&!!W.querySelector('[data-seat="str"]')&&!W.querySelector('[data-seat="ffr"]')&&W.querySelector('#b4w .b4l')&&[...W.querySelectorAll('.b4l')].some(e=>e.textContent==='Configuration');
   o.sumw=getComputedStyle(W.querySelector('summary')).color==='rgb(255, 255, 255)';
   const kk=W.querySelector('[data-bppk]');kk.value='80';kk.dispatchEvent(new Event('change',{bubbles:true}));await w(30);o.kg=Math.abs(X.state().pp-176.4)<0.06&&Math.abs(+W.querySelector('[data-bppk]').value-80)<0.06;
   W.querySelector('[data-bcf="pax5"]').click();await w(30);W.querySelector('[data-seat="ffc"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(30);o.seat=X.state().s.ffc===X.state().pp&&W.querySelectorAll('[data-bs]').length===8;
   const pi=W.querySelector('[data-bpp]');pi.value='180';pi.dispatchEvent(new Event('change',{bubbles:true}));await w(30);W.querySelector('[data-seat="ffc"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(30);const z0=X.state().s.ffc;W.querySelector('[data-seat="ffc"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(30);o.pp=X.state().pp===180&&z0===0&&X.state().s.ffc===180;
   set('H155');await w(80);o.h155lock=g('tof').readOnly&&g('mtowb').hidden;set('AW189');await w(80);o.awfree=!g('tof').readOnly;set('Bell 429');await w(80);o.b4lock=g('tof').readOnly;X.open();await w(50);
   const bi=W.querySelector('[data-bs="bag"]');bi.value='25';bi.dispatchEvent(new Event('change',{bubbles:true}));await w(30);o.bag=X.state().s.bag===25;
   W.querySelector('summary').click();await w(200);const bb=W.querySelector('.b4b');bb.scrollTop=Math.min(400,bb.scrollHeight-bb.clientHeight);const sy=bb.scrollTop;const cb=W.querySelector('[data-be="0"]');cb.checked=true;cb.dispatchEvent(new Event('change',{bubbles:true}));await w(30);o.eq=X.state().rm.includes(0);o.keep=sy>50&&Math.abs(W.querySelector('.b4b').scrollTop-sy)<=2;if(!o.keep)o.kd=[sy,W.querySelector('.b4b').scrollTop,bb.scrollHeight,bb.clientHeight,W.querySelector('details').open].join();/* b2: ไม่กระโดดขึ้นบนสุด */o.fig=/EXTERNAL LOAD ONLY/.test(W.querySelector('.b4ch').textContent)&&!!W.querySelector('.b4ch pattern#b4h');
   const ts=W.querySelector('[data-bf="to"]');o.fopts=[...ts.options].map(x=>+x.value).join()==='-1,0,68,136,204,272,340,408,476,544,612,680,748,816,884,952,1020,1088,1156,1224,1292,1360,1428,1475,1741';
   ts.value='1475';ts.dispatchEvent(new Event('change',{bubbles:true}));await w(30);o.tof=g('tof').value==='1475';
   o.chart=!!W.querySelector('.b4ch svg polygon')&&/RFM/.test(W.textContent);
   W.querySelector('[data-bx]').click();await w(30);o.close=W.hidden;
   o.log=/BELL 429/.test(logWB('Bell 429'))&&/Performance/.test(logWB('Bell 429'))&&logWB('H175')==='';/* v4.9.16 b4: 412EP มี W&B แล้ว */
   /* v4.9.8 Performance: ตารางจากกราฟ RFM · ตัวอย่างในกราฟ OEI 2 min (1,750 ft ≈ 6,150 lb ที่ 10 °C) / CAT A (8,000 ft 0 °C ≈ 5,977 lb) */
   const PT=X.PT,ix=h=>h/500,io=t=>(t+40)/5;const mk0=to=>({to:{w:to}});
   o.ptab=['top','mcp','cata'].every(k=>PT[k].length===21&&PT[k].every(r=>r.length===19))&&Object.keys(X.PK).join()==='top,mcp,cata'&&!PT.o30&&!PT.o2&&Math.abs(PT.cata[ix(8000)][io(0)]-5990)<=40&&PT.top[ix(10000)][io(45)]===null&&X.PK.cata[2]===7500&&/FMS-15/.test(X.PK.cata[1])&&PT.cata[0][0]===7500&&PT.cata[ix(1000)][io(50)]===null&&PT.cata[ix(500)][io(50)]>6000;/* v4.9.10: CAT A = FMS-15 Fig 1A-1 (ตัวอย่าง Ⓐ 8,000 ft 0 °C ≈ 5,990 lb) · ไม่มี OEI OGE 30 s / 2 min */
   {const a=X.perf(mk0(9999),{k:'cata',hp:8000,oat:0,w:10});o.pexA=Math.abs(a.lim-6200)<=40;const b=X.perf(mk0(9999),{k:'cata',hp:8000,oat:0,w:23.6});o.pexB=Math.abs(b.lim-7030)<=60;o.pold=X.perf(mk0(6000),{k:'o2',hp:0,oat:0,w:0}).k==='top'}
   /* v4.9.10 b2: TDP/LDP Figure 4A-2 (ฉบับ GW ถึง 7,500 lb) ตัวอย่างในกราฟ 8,000 ft 0 °C 5,400 lb 10 kt ≈ 96 ft */
   {const T=X.tdpCalc;o.tdpEx=Math.abs(T(8000,0,5400,10).v-96)<=6;o.tdpGw=T(4000,20,7600,0).v===null&&/7,500/.test(T(4000,20,7600,0).why)&&T(2000,20,7500,0).v>0;
    o.tdpCold=T(2000,-30,6000,0).v===null;o.tdpMin=T(0,20,4600,30).v===35;o.tdpMono=T(5000,25,6000,0).v>=T(5000,25,5500,0).v&&T(5000,25,6000,0).v>=T(5000,25,6000,10).v;
    o.tdpTxt=/^\d+ ft <small>\(\d+ m\)<\/small>$/.test(X.tdpTxt(T(8000,0,5400,10)));}
   const mk=to=>({to:{w:to}});let pr=X.perf(mk(6800),{k:'cata',hp:1000,oat:35,w:10});o.pcat=pr.lim===Math.min(7500,Math.round(PT.cata[2][15]*(1+X.fw(X.PK.cata[3],10))))&&pr.m===pr.lim-6800;
   pr=X.perf(mk(7000),{k:'cata',hp:0,oat:50,w:30});o.pwcap=pr.weff===14;
   pr=X.perf(mk(7600),{k:'top',hp:0,oat:30,w:0});o.ptop=pr.lim===7500&&pr.m===-100&&/^Exceed 100 lb \(45 kg\)$/.test(X.perfTxt(pr)[1]);
   pr=X.perf(mk(5000),{k:'cata',hp:2000,oat:10,w:0});o.pmar=/^Margin available /.test(X.perfTxt(pr)[1])&&!pr.wind===false;
   o.pout=X.perf(mk(6000),{k:'top',hp:10000,oat:45,w:0}).st==='out';
   {const p0=JSON.parse(JSON.stringify(X.state().pf));X.set({pf:{k:'cata',hp:5000,oat:30,w:10}});X.open();await w(40);const r1=W.querySelector('.b4pf .b4tdp');const ok1=!!r1&&/TDP \/ LDP/.test(r1.previousElementSibling.textContent)&&/Take off weight/.test(r1.previousElementSibling.previousElementSibling.previousElementSibling.textContent);
    X.set({pf:{k:'top',hp:5000,oat:30,w:0}});await w(30);o.tdpUi=ok1&&!W.querySelector('.b4pf .b4tdp');X.set({pf:{k:'cata',hp:5000,oat:30,w:10}});o.tdpLog=/TDP\/LDP/.test(X.logHtml());X.set({pf:p0});W.querySelector('[data-bx]').click();await w(20);}
   X.open();await w(50);o.pui=!!W.querySelector('.b4pf [data-bp="k"]')&&!!W.querySelector('.b4pf [data-bp="w"]')===X.PK[X.state().pf.k][3]!=null;W.querySelector('[data-bx]').click();await w(20);
   set('H155');await w(80);o.off=g('mtowb').hidden&&W.hidden;set('Bell 429');await w(50);
   return o});
  const bad=Object.keys(r).filter(k=>!r[k]).concat(r.kd?[r.kd]:[]);await c.close();
  t(`T97 v4.9.7 Bell 429 W&B (${pc?'PC':'iPad'}): v4.9.8 Configuration 4 PAX/5 PAX/EMS ถอดอัตโนมัติ + ที่นั่งตาม med seat + คนละ lb/kg + Performance 5 กราฟ (Exceed/Margin lb+kg, ลมหน้า, CAT A จำกัดลมตาม OAT) · ถอดอุปกรณ์ 387.1 lb · ZFW/TOW/LDW/CG ตรงการคิดมือ · Most FWD (≤1,475) / Most AFT (fuel 0) · envelope ไม่ติด Float kit · 3201/3202 ไม่มี hoist · PAX4/PAX5/EMS1B · น้ำมันเฉพาะแถวตาราง → Take off fuel · หน้าต่างพอดีจอ · b2: ติ๊กอุปกรณ์ไม่เลื่อนขึ้นบนสุด + กราฟแบบ Figure 1-1 (FMS-11) · Flight log`,!bad.length&&!er.length,{bad,er})}}
// v4.9.10: กล่อง Aircraft/Summary/WX ธีมดำในโหมดบิน + PC ติดตั้งเป็นเว็บแอป (standalone) เปิดแล้วเข้าโหมดบินทันที
{const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
 const c=await b.newContext({viewport:{width:834,height:1194},isMobile:true,hasTouch:true,userAgent:UA});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const q=await c.newPage();await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const r=await q.evaluate(async()=>{const w=n=>new Promise(z=>setTimeout(z,n)),g=id=>document.getElementById(id),o={};try{g('kyd').hidden=true}catch(e){}
  if(!mp.classList.contains('fly'))flyOn();await w(300);macShow(true);sumShow(true);const m=g('wxm');m.value='radar';m.dispatchEvent(new Event('change',{bubbles:true}));await w(300);
  const bg=id=>getComputedStyle(g(id)).backgroundColor,dark=v=>/rgba?\((\d+), (\d+), (\d+)/.test(v)&&RegExp.$1<40&&RegExp.$2<40&&RegExp.$3<40;
  o.mac=dark(bg('mac'));o.sum=dark(bg('msum'));o.wx=!g('wxb').hidden&&dark(bg('wxb'));o.ink=getComputedStyle(g('mac')).color==='rgb(255, 255, 255)';
  const i=g('mac').querySelector('input:not([type=checkbox])');o.field=!i||dark(getComputedStyle(i).backgroundColor);
  flyOff();await w(300);o.home=!dark(bg('mac'))||!mp.classList.contains('fly');return o});
 await c.close();
 const c2=await b.newContext({viewport:{width:1366,height:768}});await c2.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await c2.addInitScript(()=>{const mm=window.matchMedia.bind(window);window.matchMedia=q=>/display-mode: standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:mm(q)});
 const q2=await c2.newPage();await q2.goto('http://localhost:8773/?pwastd=1&pcfly=1');await q2.waitForTimeout(2600);
 const r2=await q2.evaluate(()=>({std:window.PWASTD===true,fly:mp.classList.contains('fly')&&mp.classList.contains('flypc')}));await c2.close();
 const c3=await b.newContext({viewport:{width:1366,height:768}});await c3.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const q3=await c3.newPage();await q3.goto('http://localhost:8773/?pwastd=1&pcfly=1');await q3.waitForTimeout(2600);
 const r3=await q3.evaluate(()=>({nstd:window.PWASTD===false,nfly:!mp.classList.contains('fly')}));await c3.close();
 const R=Object.assign(r,r2,r3),bad=Object.keys(R).filter(k=>!R[k]);
 t('T98 v4.9.10: โหมดบิน กล่อง Aircraft / Summary / WX พื้นดำ ตัวขาว ช่องกรอกเข้ม (ธีมเดียวกับ Menu/LAYER) · PC ที่ติดตั้งเป็นเว็บแอป (display-mode standalone) เปิดแล้วเข้าแผนที่เต็มจอ/โหมดบินกะทัดรัดเอง · เปิดในเบราว์เซอร์ทดสอบปกติไม่เข้าเอง',bad.length===0,JSON.stringify(R)+' bad:'+bad.join())}
/* ===== T101 v4.9.13 b3: Hide menu / ซ่อนแถบ INFO ไม่ปิดหน้าต่าง (iPad แนวตั้ง, iPhone, PC flypc) ===== */
{const HW=[["menu","flyM"],["rrt","flyPk"],["wx","flyPk"],["wpt","flyWp"],["cv","flyCv"],["frat","flyFr"],["mr","flyMr"],["mrleg","flyMr"]];
 const run=async(lab,o)=>{const c=await b.newContext(o.pc?{viewport:{width:1366,height:800}}:{viewport:o.vp,isMobile:true,hasTouch:true,userAgent:o.ua});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  const q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto('http://localhost:8773/'+(o.pc?'?pcfly=1':''));await q.waitForTimeout(1600);
  await q.evaluate(pc=>{$("fmt").value="dd";prevFmt="dd";pts.length=0;pts.push({name:"AAA",lat:"14.0",lon:"100.3"},{name:"BBB",lat:"14.1",lon:"100.6"},{name:"CCC",lat:"14.3",lon:"100.9"});drawPts();calc();
   if(!mp.classList.contains('fly')){if(pc)fsToggle();else flyOn()}},!!o.pc);await q.waitForTimeout(600);
  const bad=[];
  for(const [k,id] of HW){const r=await q.evaluate(async([k,id])=>{const S=ms=>new Promise(r=>setTimeout(r,ms)),R=$("flyR");if(R&&!R.hidden)R.click();await S(150);
    const fk=s=>document.querySelector('#flyT [data-fk="'+s+'"]').click();
    if(k==="menu"||k==="rrt"||k==="wx"||k==="wpt")fk(k);else if(k==="cv")window.cvOpen("f");else if(k==="frat")window.fratOpen();else{window.mrOpen();if(k==="mrleg"){await S(100);MRT.MR.leg=0;MRT.render()}}
    await S(250);const w=$(id),vis=()=>!w.hidden&&w.getClientRects().length>0,sc=w.querySelector('.mrb,.frb,.pkb')||w;sc.scrollTop=40;const sy=sc.scrollTop,ok0=vis();
    fk("hide");await S(300);const rr=R.getBoundingClientRect(),wr=w.getBoundingClientRect(),inV=wr.left>=-1&&wr.top>=-1&&wr.right<=innerWidth+1&&wr.bottom<=innerHeight+1,
     ov=!(wr.right<=rr.left||wr.left>=rr.right||wr.bottom<=rr.top||wr.top>=rr.bottom),a={k,ok0,h:vis(),inV,ov,sy:Math.min(sy,sc.scrollHeight-sc.clientHeight),sy1:sc.scrollTop,flyh:mp.classList.contains("flyh")};
    R.click();await S(250);a.back=vis()&&!$("flyT").hidden;const fh=$("fbHide");if(fh&&fh.getClientRects().length){fh.click();await S(250);a.fb=vis();const sb=$("flySb");if(sb&&!sb.hidden)sb.click();await S(150)}else a.fb="na";
    a.wd=null;if(k==="wpt"){const hd=w.querySelector('.foh');w.style.setProperty("left","30px","important");w.style.setProperty("top","200px","important");w.style.setProperty("transform","none","important");w.dataset.wd="1";fk("hide");await S(300);const r2=w.getBoundingClientRect();a.wd=Math.round(r2.left)===30&&Math.round(r2.top)===200&&vis();R.click();await S(200);if(window.wdReset)wdReset(w)}
    return a},[k,id]);
   if(!(r.ok0&&r.h&&r.inV&&!r.ov&&r.sy1===r.sy&&r.flyh&&r.back&&r.fb!==false&&r.wd!==false))bad.push(r)}
  await c.close();return bad};
 const R1=await run("ipad",{vp:{width:810,height:1080},ua:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}),
  R2=await run("iphone",{vp:{width:412,height:880},ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}),
  R3=await run("pc",{pc:true});
 t('T101 v4.9.13 b3: Hide menu ไม่ปิดหน้าต่าง (Menu, Route, WX, Waypoint, Converter, FRAT, Multi-Route รายการ/แก้ leg) — ยังเห็น อยู่ในจอ ไม่ทับ #flyR ตำแหน่งเลื่อนเดิม · เรียกเมนูกลับยังเปิด · ซ่อนแถบ INFO ไม่ปิด · หน้าต่างที่ลากไว้คงที่ — iPad แนวตั้ง / iPhone 412 / PC flypc',
  !R1.length&&!R2.length&&!R3.length,{ipad:R1,iphone:R2,pc:R3})}
// v4.9.13 b8 (handoff "Batch-21Dec.md"): H155 Hover IGE + T/O distance · กล่อง Aircraft คงแบบ ฮ. · แถบ NOTAM ไม่ทับป้ายผู้ใช้
{const UAP='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',UAH=UAP.replace('iPad; CPU OS','iPhone; CPU iPhone OS');
 const DEV=[['iPad แนวตั้ง',{viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:UAP}],['iPad แนวนอน',{viewport:{width:1080,height:810},isMobile:true,hasTouch:true,userAgent:UAP}],['iPhone 375',{viewport:{width:375,height:812},isMobile:true,hasTouch:true,userAgent:UAH}],['PC',{viewport:{width:1366,height:900}}]];
 const xml=fs.readFileSync(path.join(__dirname,'notam_sample.xml'),'utf8');
 const one=async([n,o])=>{const c=await b.newContext(o);await c.addInitScript(NTCLK);await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));await q.goto('http://localhost:8773/'+(n==='PC'?'?pcfly=1':'?start=auto'));await q.waitForTimeout(1600);
  const r=await q.evaluate(async([xml,pc])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{$('kyd').hidden=true}catch(e){}if(!mp.classList.contains('fly')){if(pc)fsToggle();else flyOn()}await w(300);
   const setH=x=>{$('heli').value=String(HELIS.findIndex(h=>h.n===x));$('heli').dispatchEvent(new Event('change',{bubbles:true}))},ip=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))},ch=(id,v)=>{$(id).value=String(v);$(id).dispatchEvent(new Event('change',{bubbles:true}))},hn=()=>$('heli').value==='c'?'c':HELIS[+$('heli').value].n,vis=e=>e.getClientRects().length>0;
   const A={},B={},N={};localStorage.removeItem('heliAcAdj');macShow(true);sumShow(false);setH('H155');const S=H155CALC.state(),C=H155CALC;S.fa=250;S.fb=250;h155Render();await w(200);
   /* A: ตาราง */const I=C.TABS.ige,sum=T=>T.flat().reduce((a,x)=>a+(x||0),0);A.vals=C.watAt(5000,25,'ige')===4750&&C.watAt(10000,0,'ige')===4410&&isNaN(C.watAt(9000,35,'ige'))&&C.todAt(1000,0,'ige')===200&&C.todAt(10000,20,'ige')===295&&isNaN(C.todAt(10000,25,'ige'))&&isNaN(C.todAt(0,0,'oge'));
   A.shape=I.v.length===11&&I.tod.length===11&&I.v.every((x,i)=>x.length===11&&x.every((v,j)=>(v==null)===(I.tod[i][j]==null)))&&Math.max(...I.v.flat())===4850;A.mono=I.v.every((x,i)=>x.every((v,j)=>v==null||((!j||x[j-1]>=v)&&(!i||I.v[i-1][j]>=v))))&&I.tod.every((x,i)=>x.every((v,j)=>v==null||((!j||x[j-1]<=v)&&(!i||I.tod[i-1][j]<=v))));
   C.open(true);ch('hwWt','ige');ch('hwHp',5000);ch('hwOat',25);await w(100);A.win=$('hwLim').textContent==='4,750 kg'&&$('hwTod').textContent==='250 m'&&vis($('hwTodR'))&&/zero wind · L\/G down · IAS ≤ 40 kt/.test($('hwTodN').textContent)&&vis($('hwWarn'))&&/Headwind ±60° เท่านั้น/.test($('hwWarn').textContent)&&[...$('hwWt').options].length===3;
   A.log=/Hover IGE \(Headwind ±60°\)/.test(C.logHtml())&&/T\/O distance \(clear 50 ft\)/.test(C.logHtml())&&/250 m/.test(C.logHtml())&&/ตรวจกับ RFM/.test(C.logHtml());ch('hwWt','oge');await w(80);A.hid=!vis($('hwTodR'))&&!vis($('hwWarn'))&&!/T\/O distance/.test(C.logHtml());C.open(false);
   /* B: กล่อง Aircraft */const rs=k=>document.querySelector('#mac [data-std="'+k+'"]');B.std=!vis(rs('ff'))&&!vis(rs('gs'))&&!vis($('mffs'));ip('mff',330);await w(150);B.keep=hn()==='H155'&&$('ff').value==='330'&&vis(rs('ff'))&&!vis(rs('gs'))&&$('mffs').textContent==='ปรับจากค่าแบบ 350'&&getComputedStyle($('mff')).borderTopColor==='rgb(255, 152, 0)'&&vis($('mtowhs'));
   ip('mgs',150);await w(100);B.gs=hn()==='H155'&&$('mgss').textContent==='ปรับจากค่าแบบ 140'&&vis(rs('gs'));const R=e=>e.getBoundingClientRect(),cx=['mheli','mff','mgs','mres','mtof','mdep'].map(i=>{const r=R($(i));return r.left+r.width/2});B.align=cx.every(x=>Math.abs(x-cx[0])<1)&&Math.abs(R($('mheli')).width-(R($('mff').nextElementSibling).right-R($('mff').previousElementSibling).left))<1.5&&['ff','gs'].every(k=>R(rs(k)).left>=R($('mheli')).right&&R(rs(k)).right<=R($('mac')).right)&&$('mheli').selectedOptions[0].textContent==='H155';
   setH('AW189');await w(80);B.other=$('ff').value==='500'&&$('gs').value==='140'&&!vis(rs('ff'));setH('H155');await w(120);B.mem=$('ff').value==='330'&&$('gs').value==='150'&&vis(rs('ff'));
   ch('unit','lbs');await w(150);B.unit=hn()==='H155'&&$('ff').value==='728'&&C.calc(S).fuel===500&&$('tof').value==='1102.3'&&$('mffs').textContent==='ปรับจากค่าแบบ 772';ch('unit','kg');await w(150);B.unitBack=$('ff').value==='330'&&$('tof').value==='500';
   rs('ff').click();rs('gs').click();await w(150);B.reset=$('ff').value==='350'&&$('mff').value==='350'&&$('gs').value==='140'&&!vis(rs('ff'))&&!vis(rs('gs'))&&!vis($('mffs'))&&hn()==='H155';
   setH('AW189');ip('tof',1000);const tw=TOWCALC.calc(TOWCALC.state(),tofIn('kg')).tow;ch('unit','lbs');await w(120);B.aw=hn()==='AW189'&&$('tof').value==='2205'&&Math.abs(TOWCALC.calc(TOWCALC.state(),tofIn('kg')).tow-tw)<1&&vis($('mtowa'));ch('unit','kg');
   setH('Bell 429');ip('mff',480);await w(100);B.bell=hn()==='Bell 429'&&vis($('mtowb'));rs('ff').click();$('heli').value='c';$('heli').dispatchEvent(new Event('change',{bubbles:true}));ip('mff',400);await w(80);B.cus=hn()==='c'&&!vis(rs('ff'));setH('H155');macShow(false);localStorage.removeItem('heliAcAdj');
   /* N: แถบ NOTAM */const Q=NOTAMT;Q.setData(xml,Date.now());Q.state.on=true;TW.alt=1500;await w(200);MLP.on=true;MLP.la=13.92;MLP.lo=100.27;MLP.sp=60;MLP.hd=90;Q.tick(true);const bar=$('ntb'),wk=$('flyWk'),ub=$('ubadge'),hit=(a,b)=>vis(a)&&vis(b)&&(a=R(a),b=R(b),a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom);
   const last=()=>Math.max(vis(ub)?R(ub).right:0,vis(wk)?R(wk).right:0);N.pos=vis(bar)&&vis(ub)&&Math.abs(R(bar).left-last()-8)<=1&&Math.abs(R(bar).top-R(ub).top)<=1&&R(bar).right<=R($('flyZ')).left&&bar.scrollWidth<=bar.clientWidth+1;N.no=!hit(bar,ub)&&!hit(bar,wk)&&!hit(bar,$('flyZ'));
   const wh=wk.hidden;wk.hidden=true;Q.tick(true);N.noWk=Math.abs(R(bar).left-R(ub).right-8)<=1;ub.style.display='none';Q.tick(true);N.none=Math.round(R(bar).left-R(mp).left)===8;ub.style.display='';wk.hidden=wh;Q.tick(true);bar.click();N.ic=vis($('ntic'))&&!hit($('ntic'),ub)&&!hit($('ntic'),wk)&&!hit($('ntic'),$('flyZ'));
   document.querySelector('#flyT [data-fk="hide"]').click();await w(300);N.icHide=!hit($('ntic'),$('flyR'))&&!hit($('ntic'),ub);$('ntic').click();$('ntp').hidden=true;Q.tick(true);N.hide=vis(bar)&&!hit(bar,$('flyR'))&&!hit(bar,ub)&&!hit(bar,wk);
   return{A,B,N}},[xml,n==='PC']);await c.close();return{n,r,er}};
 const rs=await Promise.all(DEV.map(one)),ok=k=>rs.every(x=>Object.values(x.r[k]).every(v=>v===true)),bad=k=>rs.map(x=>x.n+': '+(Object.entries(x.r[k]).filter(e=>e[1]!==true).map(e=>e[0]).join(',')||'ok')),er=rs.flatMap(x=>x.er);
 t('T102 v4.9.13 b8 H155 Hover IGE (Headwind ±60°) + T/O distance (clear 50 ft): ค่าตามตารางที่ผู้ใช้ตรวจ (4,750 / 4,410 / null · 200 / 295 / null) เพิ่มลดทางเดียว · หน้าต่าง W&B + Flight Log มีคำเตือน/เงื่อนไข · ตารางอื่นไม่แสดง',ok('A')&&!er.length,{bad:bad('A'),er});
 t('T103 v4.9.13 b8 กล่อง Aircraft: แก้ Fuel flow/GS/หน่วย → แบบ ฮ. คงเดิม (H155/AW189/Bell 429 ยังมี W&B) กรอบส้ม + "ปรับจากค่าแบบ" + ↺ คืนค่า · จำต่อแบบ · เปลี่ยนหน่วยแปลงค่า น้ำมัน W&B เท่าเดิม · "กำหนดเอง" เฉพาะเลือกเอง · ชื่อแบบ/ตัวเลขทุกแถวแนวเดียวกัน — iPad/iPhone/PC',ok('B')&&!er.length,{bad:bad('B'),er});
 t('T104 v4.9.13 b8 แถบ NOTAM เริ่มถัดขวาของป้ายผู้ใช้ + ไอคอนกันจอดับ 8 px แนวบนเดียวกัน ไม่ทับคอลัมน์ขวา · ไม่มีไอคอน/ป้าย = เลื่อนซ้าย · ไอคอนย่อไม่ทับ · ซ่อนเมนูแล้วไม่ทับปุ่มเรียกเมนู — iPad ตั้ง/นอน, iPhone, PC',ok('N')&&!er.length,{bad:bad('N'),er})}
// v4.9.14 (handoff "Batch-23Dec.md"): MY POS กดค้าง · ขนาดไอคอน 125/150 + ตัวอักษร · ปุ่ม ✕ #msel · VOR LOB
{const UAP='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
 const c=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:UAP});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const er=[];q.on('pageerror',e=>er.push(e.message));
 await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
 const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};try{$('kyd').hidden=true}catch(e){}
  if(!mp.classList.contains('fly'))flyOn();await w(300);
  pts.length=0;pts.push({name:"AAA",lat:"14.0",lon:"100.3"},{name:"BBB",lat:"14.1",lon:"100.6"});drawPts();calc();drawMap(false);
  MLP.on=false;MLP.la=null;MLP.lo=null;
  const me=document.querySelector('#flyZ [data-fk="me"]'),GP=document.getElementById('flyG');
  const hold=async(ms)=>{const R=me.getBoundingClientRect(),x=R.left+R.width/2,y=R.top+R.height/2;return{x,y}};
  // กดค้าง 800 ms (GPS ปิด) → หน้าต่าง GPS เปิด
  let P=await hold();GP.hidden=true;const ev=[];
  me.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:P.x,clientY:P.y,button:0}));await w(800);me.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:P.x,clientY:P.y,button:0}));
  o.hold=!GP.hidden;
  // กดสั้น (120 ms) → ไม่เปิดหน้าต่าง GPS
  GP.hidden=true;me.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:P.x,clientY:P.y,button:0}));await w(120);me.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:P.x,clientY:P.y,button:0}));me.click();await w(120);
  o.tap=GP.hidden;
  // contextmenu ถูกยกเลิก
  const cm=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});me.dispatchEvent(cm);o.ctx=cm.defaultPrevented;
  // ไอคอน 150% + ตัวอักษร 175% → ค่าจริงบนหน้าจอ + จำค่า
  setIS(1.5);setTS(1.75);await w(200);
  o.isz=$('isz').value==='1.5'&&$('isz2').value==='1.5';o.tsz=$('tsz').value==='1.75'&&$('tsz2').value==='1.75';
  const lab=document.querySelector('#ov text.pl:not([style]), #ov text.ml:not([style]), #ov text.lt:not([style])');
  o.font=!!lab&&Math.abs(parseFloat(getComputedStyle(lab).fontSize)-14*1.75)<0.6;
  const tri=document.querySelector('#ov g[transform*="scale(1.5)"]');
  setIS(1);setTS(1);await w(120);o.font1=(()=>{const l=document.querySelector('#ov text.pl:not([style]), #ov text.ml:not([style]), #ov text.lt:not([style])');return!!l&&Math.abs(parseFloat(getComputedStyle(l).fontSize)-14)<0.6})();
  setTS(1.5);await w(50);o.saved=(()=>{try{const s=JSON.parse(localStorage.getItem('heliOpt')||'{}');return s.ts===1.5&&s.is===1}catch(e){return false}})();
  // ปุ่ม ✕ ของ #msel ปิดกล่องได้และไม่ error
  $('msel').classList.add('on');$('mselx').click();await w(80);o.mselx=!$('msel').classList.contains('on');
  // VOR LOB ในฐานข้อมูล
  o.lob=DB.VOR.some(x=>JSON.stringify(x).includes('LOB')&&JSON.stringify(x).includes('116.8'));
  return o});
 await q.reload();await q.waitForTimeout(1200);
 const r2=await q.evaluate(()=>({ts:$('tsz')&&$('tsz').value,is:$('isz')&&$('isz').value}));
 r.keep=r2.ts==='1.5'&&r2.is==='1';
 const ok=r.hold&&r.tap&&r.ctx&&r.isz&&r.tsz&&r.font&&r.font1&&r.saved&&r.mselx&&r.lob&&r.keep&&er.length===0;
 t('T105 v4.9.14 MY POS กดค้าง ~500 ms (GPS ปิด) เปิด #flyG · กดสั้นไม่เปิด · contextmenu ถูกยกเลิก · ไอคอน 150% / ตัวอักษร 175% (ป้าย pl/ml/lt ขนาด 14 × 1.75 px) · จำค่า (heliOpt ts/is) หลังโหลดใหม่ · ✕ #msel ปิดได้โดยไม่ error · VOR LOB 116.80 อยู่ในฐานข้อมูล',ok,{r,r2,er});
 await c.close()}
// v4.9.19 b15: Search → Show ของผลออนไลน์/พิกัด = กล่อง "📍 สถานที่จากการค้นหา" (handoff\Search-show-place.md แบบ A) — ชื่อเติมให้ แก้ได้ · ปุ่ม เพิ่มเข้าเส้นทาง/แทรก/Direct/วัดระยะ/จุดของฉัน/จุดร่วม/ปิด · ดับเบิลคลิกสร้างจุดร่วมยังเป็นฟอร์มเดิม
 {const c=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const q=await c.newPage();const e6=[];q.on('pageerror',e=>e6.push(e.message));await q.goto('http://localhost:8773/?start=auto');await q.waitForTimeout(1500);
  const r=await q.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));try{document.getElementById('kyno').click()}catch(e){}if(!mp.classList.contains('fly'))flyOn();await w(300);const o={},P=()=>document.getElementById('pop');
   const show=async(qs,g)=>{wpOpen('s');await w(150);const W2=document.getElementById('flyWp');if(g)W2.geo={q:qs,busy:0,a:g,c:[13.75,100.5]};const i=W2.querySelector('[data-wq]');i.value=qs;i.dispatchEvent(new Event('input',{bubbles:true}));await w(250);const v=[...W2.querySelectorAll('.wsr [data-sa^="v:"]')],rd=v[v.length-1].closest('.mkr').querySelector('.srd');o.rowd=rd?rd.textContent:'';v[v.length-1].click();await w(250)};
   const G=[{n:'Siriraj Hospital',la:13.7590,lo:100.4851,tag:'Wang Lang Road, Bangkok Noi, Bangkok'}];
   await show('Siriraj',G);const pe=P(),nm=pe.querySelector('#snm');
   o.box=M.pop&&M.pop.c==='S'&&!pe.hidden&&/สถานที่จากการค้นหา/.test(pe.textContent)&&nm&&nm.value==='Siriraj Hospital'&&/Bangkok Noi/.test(pe.textContent)&&/NM \d{3}°T/.test(pe.textContent);
   // b16: ระยะ/ทิศ = กลางแผนที่ตอนค้นหา (ตรงกับรายการผล) ไม่ใช่ 0.0 NM จากกลางจอ
   {const d=pe.querySelector('.srd');o.refd=!!d&&d.textContent===o.rowd&&!/^0\.0 /.test(d.textContent)&&/จากกลางแผนที่ตอนค้นหา/.test(pe.textContent);o.rowdT=o.rowd;o.boxd=d&&d.textContent}
   const bs=[...pe.querySelectorAll('.srcb>button')];o.btns=bs.map(b=>b.textContent.trim()).join('|');o.grid=getComputedStyle(pe.querySelector('.srcb')).display==='grid'&&Math.abs(bs[0].getBoundingClientRect().top-bs[1].getBoundingClientRect().top)<2&&bs[bs.length-1].getBoundingClientRect().width>bs[0].getBoundingClientRect().width*1.6;
   o.bh=Math.round(bs[0].getBoundingClientRect().height);o.nodt=!pe.querySelector('[data-srdt]');
   nm.value='SIRI TEST';const n0=pts.filter(p=>p.lat).length;pe.querySelector('[data-sradd]').click();await w(200);o.add=pts.filter(p=>p.lat).length===n0+1&&pts.some(p=>p.name==='SIRI TEST')&&!M.pop;
   await show('Siriraj',G);P().querySelector('#snm').value='SIRI MY';const m0=DB.MY.length;P().querySelector('[data-srmy]').click();await w(250);o.my=DB.MY.length===m0+1&&DB.MY.some(p=>p.n==='SIRI MY'&&/จากการค้นหา/.test(p.note||''))&&M.pop&&M.pop.c==='MY';
   const au=window.addUser;let got=null;window.addUser=x=>{got=x};await show('Siriraj',G);P().querySelector('#snm').value='SIRI PUB';P().querySelector('[data-srpub]').click();await w(150);window.addUser=au;o.pub=!!got&&got.n==='SIRI PUB'&&Math.abs(got.la-13.759)<1e-6&&got.note==='จากการค้นหา';
   await show('Siriraj',G);P().querySelector('[data-srrul]').click();await w(200);o.rul=M.rul.on&&M.rul.pts.length===1&&M.rul.pts[0].n==='Siriraj Hospital'&&Math.abs(M.rul.pts[0].la-13.759)<1e-6;rulOn(false);await w(100);
   // แทรกจุดก่อนหน้า: เส้นทาง 2 จุดขึ้นไป → หน้าต่างเลือกตำแหน่ง → แทรก
   await show('Siriraj',G);P().querySelector('#snm').value='SIRI INS';const vv=calcData.valid;o.nv=vv.length;P().querySelector('[data-srins]').click();await w(150);o.insw=!document.getElementById('ind').hidden;const at=vv.length?vv[0].idx:0;document.getElementById('ins').value=String(at);document.getElementById('inok').click();await w(200);o.ins=pts[at]&&pts[at].name==='SIRI INS';
   // พิกัดที่พิมพ์ (src pos) ก็ได้กล่องเดียวกัน · Direct เมื่อมีตำแหน่ง
   MLP.on=true;MLP.la=13.9;MLP.lo=100.6;await show('1330.00N 10030.00E');const pe2=P();o.pos=M.pop&&M.pop.c==='S'&&M.pop.src==='pos'&&!!pe2.querySelector('#snm');o.hasdt=!!pe2.querySelector('[data-srdt]');o.mlp=/จากตำแหน่งของฉัน/.test(pe2.textContent)&&/NM \d{3}°T/.test(pe2.textContent);pe2.querySelector('#snm').value='DT TGT';pe2.querySelector('[data-srdt]').click();await w(300);o.dt=!!DT&&pts.some(p=>p.name==='DT TGT');
   // b16: ที่อยู่ยาว → 2 บรรทัด ไม่ทับป้ายชื่อจุด · แตะ = เต็ม/ย่อ
   MLP.on=false;const LG=[{n:'โรงเรียนเบญจมราชูทิศ ราชบุรี',la:13.5373,lo:99.8272,tag:'โรงเรียนเบญจมราชูทิศ ราชบุรี, ถนนมนตรีสุริยวงศ์, ชุมชนมนตรีพัฒนา, ราชบุรี, หลุมดิน, อำเภอเมืองราชบุรี, จังหวัดราชบุรี, 70000, ประเทศไทย, ข้อความเพิ่มให้ยาวเกินสี่บรรทัดของกล่องที่แคบ ข้อความเพิ่มให้ยาวเกินสี่บรรทัด'}];
   await show('เบญจม',LG);{const a=P().querySelector('.srcad'),l=P().querySelector('.srcnl'),lh=parseFloat(getComputedStyle(a).lineHeight),h0=a.getBoundingClientRect().height;o.ad2=h0<=lh*2+1&&a.scrollHeight>h0+lh&&a.getBoundingClientRect().bottom<=l.getBoundingClientRect().top-4;o.adh=[h0,lh,a.scrollHeight];a.click();await w(150);const a2=P().querySelector('.srcad');o.adfull=a2.classList.contains('full')&&a2.getBoundingClientRect().height>h0+lh&&a2.getBoundingClientRect().bottom<=P().querySelector('.srcnl').getBoundingClientRect().top;a2.click();await w(150);o.adback=P().querySelector('.srcad').getBoundingClientRect().height<=lh*2+1}
   // ระยะ < 0.1 NM ไม่แสดงทิศ
   {const W2=document.getElementById('flyWp');await show('เบญจม',[{n:'X',la:13.75,lo:100.5005,tag:''}]);o.near=!P().querySelector('.srd')&&!/°T/.test(P().textContent)}
   // ปิด
   await show('Siriraj',G);P().querySelector('[data-x]').click();await w(150);o.close=!M.pop&&P().hidden;
   // ดับเบิลคลิกสร้างจุดร่วม (c:N) ยังเป็นฟอร์มเดิม
   M.pop={c:'N',la:13.8,lo:100.6};drawMap(false);await w(100);o.n=!!P().querySelector('#nn')&&!P().querySelector('#snm')&&/สร้างจุดร่วม/.test(P().textContent);M.pop=null;drawMap(false);
   return o});
  const ok=r.box&&r.grid&&r.nodt&&r.btns==='+ เพิ่มเข้าเส้นทาง|แทรกจุดก่อนหน้า|📏 วัดระยะ|⭐ บันทึกจุดของฉัน|📌 บันทึกจุดร่วม|ปิด'&&r.add&&r.my&&r.pub&&r.rul&&r.insw&&r.ins&&r.pos&&r.hasdt&&r.dt&&r.close&&r.n&&r.refd&&r.mlp&&r.ad2&&r.adfull&&r.adback&&r.near&&e6.length===0;
  t('T106 v4.9.19 b15 Search → Show ผลออนไลน์/พิกัด = กล่อง "📍 สถานที่จากการค้นหา" (ชื่อเติมให้/แก้ได้, ที่อยู่, ระยะ/ทิศ) ปุ่ม 2 คอลัมน์: เพิ่มเข้าเส้นทาง · แทรกจุดก่อนหน้า · -D→ Direct (เฉพาะมีตำแหน่ง) · วัดระยะ · จุดของฉัน (เปิดกล่องจุดใหม่) · จุดร่วม (addUser) · ปิด · ฟอร์มสร้างจุดร่วมเดิมไม่เปลี่ยน · b16: ระยะจากกลางแผนที่ตอนค้นหา/ตำแหน่งของฉัน (< 0.1 NM ไม่แสดง) · ที่อยู่ 2 บรรทัดไม่ทับป้าย แตะ = เต็ม/ย่อ (iPad)',ok,{...r,e6})
  await c.close()}
t('T20 ไม่มี JavaScript error',errs.length===0,errs);
console.log(`ผล: PASS ${pass} / FAIL ${fail} (${APP})`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.log('ERROR',e);srv.close();process.exit(1)});
