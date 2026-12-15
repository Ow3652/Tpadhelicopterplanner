// ทดสอบเรดาร์ฝนกรมอุตุฯ (TMD RadarGis) + หน้าต่าง WX + ป้ายมุมล่างซ้าย (v4.9.11)
// Playwright/Chromium จำลอง iPad แนวตั้ง (ไม่ใช่ iPad จริง) · ภาพเรดาร์จำลองผ่าน context.route (ไม่ต่อ radargis.tmd.go.th จริง)
// ภาพจำลอง = สี่เหลี่ยมแดงรอบกรุงเทพฯ (13.75N 100.50E) ในภาพโปร่งใสขนาดเท่าขอบ TMDB · ภาพมีถึงเวลา LATEST (ช่อง 15 นาทีปัจจุบัน − 30 นาที) หลังจากนั้นตอบ 404
// รัน: node tests/t4911.js (เปิดเซิร์ฟเวอร์ชั่วคราวพอร์ต 8791 เอง) · ตั้ง SHOT=1 เพื่อบันทึกภาพไว้ใน /tmp
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');const zlib=require('zlib');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'tmd-'));fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8791);
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':typeof x==='string'?x:JSON.stringify(x));ok?pass++:fail++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
/* ---------- PNG จำลอง ---------- */
const crcT=new Int32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c});
const crc=b=>{let c=-1;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return(c^-1)>>>0};
const chunk=(ty,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(ty),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
function png(w,h,px){const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;for(let x=0;x<w;x++){const c=px(x,y),o=y*(w*4+1)+1+x*4;raw[o]=c[0];raw[o+1]=c[1];raw[o+2]=c[2];raw[o+3]=c[3]}}
 const hd=Buffer.alloc(13);hd.writeUInt32BE(w,0);hd.writeUInt32BE(h,4);hd[8]=8;hd[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hd),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
const B=[[3.7700921364886226,90.89809645478132],[22.17252444511399,110.53300005721367]];
const my=la=>{const s=Math.sin(la*Math.PI/180);return 0.5-Math.log((1+s)/(1-s))/(4*Math.PI)};
const IW=800,IH=760,bx=(100.5-B[0][1])/(B[1][1]-B[0][1])*IW,by=(my(13.75)-my(B[1][0]))/(my(B[0][0])-my(B[1][0]))*IH;
const RED=png(IW,IH,(x,y)=>Math.abs(x-bx)<=14&&Math.abs(y-by)<=14?[255,0,0,255]:[0,0,0,0]);
const NOW=Date.now(),LATEST=Math.floor(NOW/900e3)*900e3-2*900e3;
const st=ms=>{const d=new Date(ms),z=n=>String(n).padStart(2,'0');return d.getUTCFullYear()+z(d.getUTCMonth()+1)+z(d.getUTCDate())+'_'+z(d.getUTCHours())+z(d.getUTCMinutes())};
const req=[];
async function mockTmd(ctx,mode){await ctx.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await ctx.route(/radargis\.tmd\.go\.th/,r=>{const u=r.request().url();req.push(u);if(mode==='off')return r.abort();
  const m=u.match(/_(?:T(\d{3})_)?(\d{8})_(\d{4})_UTC\.png$/);if(!m)return r.fulfill({status:404,body:''});
  const v=Date.UTC(+m[2].slice(0,4),+m[2].slice(4,6)-1,+m[2].slice(6,8),+m[3].slice(0,2),+m[3].slice(2)),base=m[1]?v-(+m[1])*60000:v;
  if(base>LATEST)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:'image/png',body:RED})})}
(async()=>{const b=await chromium.launch();
const UA='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ctx=await b.newContext({viewport:{width:810,height:1080},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:UA});await mockTmd(ctx);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8791/');await p.waitForTimeout(1500);
await p.evaluate(()=>{try{localStorage.removeItem('heliWxTmd')}catch(e){}if(!mp.classList.contains('fly'))flyOn()});await W(500);
/* T1 หน้าต่าง WX */
await p.tap('#flyT [data-fk="wx"]');await W(300);
const w1=await p.evaluate(()=>{const P=$('flyPk');return{vis:!P.hidden&&P.getClientRects().length>0,head:P.querySelector('.foh b').textContent,src:[...P.querySelectorAll('[data-pw]')].map(b=>b.textContent),prod:[...P.querySelectorAll('[data-pwp]')].map(b=>b.textContent),tm:[...P.querySelectorAll('[data-pwt]')].map(b=>b.textContent),dim:P.querySelectorAll('.pkdim').length,h:Math.min(...[...P.querySelectorAll('[data-pw],[data-pwp],[data-pwt]')].map(b=>b.getBoundingClientRect().height))}});
t('T1 แตะ WX เปิดหน้าต่าง WX · RAIN RADAR: แหล่ง Off/RainViewer/TMD · dBZ/Rain rate/Lightning · ล่าสุด/Nowcast (จางเมื่อไม่ใช่ TMD) · ปุ่มสูง ≥ 56 px',w1.vis&&/WX/.test(w1.head)&&w1.src.length===3&&/TMD/.test(w1.src[2])&&w1.prod.length===3&&w1.tm.length===2&&w1.dim===2&&w1.h>=56,w1);
/* T2 เลือก TMD → หาภาพล่าสุดจากชื่อไฟล์ */
await p.tap('#flyPk [data-pw="tmd"]');await W(1500);
const w2=await p.evaluate(()=>({mode:WX.mode,n:WX.frames.length,idx:WX.idx,last:WX.frames.length?WX.frames[WX.frames.length-1].u:'',first:WX.frames.length?WX.frames[0].u:'',on:document.querySelector('#flyT [data-fk="wx"]').classList.contains('on'),sel:$('wxm').value,lab:$('wxt2').textContent,pk:!$('flyPk').hidden,tmdOn:$('flyPk').querySelector('[data-pw="tmd"]').classList.contains('on')}));
t('T2 TMD: WX.mode=tmd · 8 ภาพ (ย้อนหลัง 2 ชม.) · ภาพล่าสุด = LATEST ('+st(LATEST)+') · ปุ่ม WX ติดสี · #wxm = tmd',w2.mode==='tmd'&&w2.n===8&&w2.idx===7&&w2.last.endsWith('DBZ_OVERLAY_'+st(LATEST)+'_UTC.png')&&w2.first.endsWith(st(LATEST-7*900e3)+'_UTC.png')&&w2.on&&w2.sel==='tmd'&&w2.tmdOn&&/ล่าสุด/.test(w2.lab),w2);
/* T3 ตำแหน่งภาพบนแผนที่ */
await p.tap('#flyPk [data-fx]');await W(200);
await p.evaluate(()=>{M.z=9;const S=256*512;M.cx=(100.5+180)/360*S;const s=Math.sin(13.75*Math.PI/180);M.cy=(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*S;$('wxo').value=100;$('wx').style.opacity=1;try{macShow(false);sumShow(false)}catch(e){}drawMap(false)});await W(600);
const ctr=await p.evaluate(()=>{const r=mp.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,up:typeof rotUp==='function'?rotUp():false}});
const shot=await p.screenshot();if(process.env.SHOT)fs.writeFileSync('/tmp/t4911_map.png',shot);
const pix=await p.evaluate(async({b64,pts})=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const k=im.width/innerWidth;return pts.map(([X,Y])=>[...x.getImageData(Math.round(X*k),Math.round(Y*k),1,1).data].slice(0,3))},{b64:shot.toString('base64'),pts:[[ctr.x+25,ctr.y+25],[ctr.x-100,ctr.y-30],[ctr.x+200,ctr.y+180],[ctr.x-220,ctr.y]]});
const red=c=>c[0]>200&&c[1]<60&&c[2]<60;
t('T3 ภาพเรดาร์ซ้อนตรงตำแหน่ง: สี่เหลี่ยมแดงจำลองรอบกรุงเทพฯ (±125 px ที่ซูม 9) อยู่กลางจอ · นอกสี่เหลี่ยมไม่แดง',!ctr.up&&red(pix[0])&&red(pix[1])&&!red(pix[2])&&!red(pix[3]),{ctr,pix});
const big=await p.evaluate(()=>{M.z=13;drawMap(false);const imgs=[...document.querySelectorAll('#wx img')].filter(i=>i.getClientRects().length&&i.getBoundingClientRect().width>4000).length;const k=$('wxk');return{imgs,kw:k.width,kh:k.height,disp:getComputedStyle(k).display}});
t('T3 b ซูม 13: วาดลง canvas #wxk ขนาดจอ (ไม่มี img ขนาดหมื่นพิกเซล)',big.imgs===0&&big.kw<=810*2+2&&big.disp!=='none',big);
await p.evaluate(()=>{M.z=9;drawMap(false)});await W(300);
/* T4 ป้ายมุมล่างซ้าย */
const fb=await p.evaluate(()=>{const e=$('wxfb'),r=e.getBoundingClientRect(),B=$('flyB').getBoundingClientRect(),m=mp.getBoundingClientRect(),z=$('flyZl'),zr=z&&z.getClientRects().length?z.getBoundingClientRect():null;return{vis:!e.hidden&&r.height>0,txt:e.textContent,cls:(e.querySelector('.wt i')||{}).className,l:r.left-m.left,b:r.bottom,Bt:B.top,zt:zr?zr.top:null,sw:e.querySelectorAll('.wl .s i').length,wxb:getComputedStyle($('wxb')).display}});
t('T4 ป้ายโหมดบิน: "🌧 TMD dBZ hh:mm LT" + "n min ago" (30–45 นาที = สีส้ม) + แถบสี 4 ช่อง · ชิดซ้าย อยู่เหนือแถบ INFO/ป้าย Zoom · ไม่แสดงกล่อง #wxb',fb.vis&&/TMD dBZ \d\d:\d\d LT/.test(fb.txt)&&(m=>m&&+m[1]>20&&+m[1]<=60)(fb.txt.match(/(\d+) min ago/))&&fb.cls==='warn'&&fb.sw===4&&fb.l<=12&&fb.b<=fb.Bt&&(fb.zt==null||fb.b<=fb.zt+1)&&fb.wxb==='none',fb);
await p.tap('#wxfb');await W(300);
t('T4 b แตะป้าย → เปิดหน้าต่าง WX',await p.evaluate(()=>!$('flyPk').hidden&&$('flyPk').k!==undefined&&/WX/.test($('flyPk').querySelector('.foh b').textContent)));
/* T5 แถบเวลา / ความเข้ม */
const w5=await p.evaluate(async()=>{const s=$('pkWs');s.value=2;s.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,100));const a={idx:WX.idx,max:+s.max,lab:$('pkWt').textContent,ws:$('wxs').value};
 const o=$('pkWo');o.value=60;o.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,50));a.op=getComputedStyle($('wx')).opacity;a.ov=$('pkWoV').textContent;a.fb=$('wxfb').textContent;return a});
t('T5 แถบเวลาในหน้าต่าง WX: เลื่อนไปภาพที่ 3 → WX.idx=2 ป้าย "นาทีที่แล้ว" · ความเข้ม 60% → #wx opacity 0.6',w5.idx===2&&w5.max===7&&w5.ws==='2'&&/นาทีที่แล้ว/.test(w5.lab)&&Math.abs(+w5.op-.6)<.01&&w5.ov==='60%',w5);
await p.tap('#flyPk [data-pwy]');await W(1600);
const w5b=await p.evaluate(()=>({play:!!WX.play,btn:$('flyPk').querySelector('[data-pwy]').textContent,idx:WX.idx}));
t('T5 b ▶ เล่นภาพเคลื่อนไหว (ปุ่มเป็น ❚❚ ภาพเลื่อนไป — v4.9.11 b2 เปลี่ยนจาก ⏸ ที่ iPad แสดงเป็นสี่เหลี่ยม)',w5b.play&&w5b.btn==='❚❚'&&w5b.idx>2,w5b);
await p.tap('#flyPk [data-pwy]');await W(200);
/* T6 Rain rate + Nowcast */
await p.tap('#flyPk [data-pwp="rr"]');await W(1200);
const w6=await p.evaluate(()=>({tp:WX.tp,n:WX.frames.length,last:WX.frames.length?WX.frames[WX.frames.length-1].u:'',on:$('flyPk').querySelector('[data-pwp="rr"]').classList.contains('on'),fb:$('wxfb').textContent,leg:$('wxfb').querySelectorAll('.wl .s i').length}));
t('T6 Rain rate: ไฟล์ RAINRATE_OVERLAY ล่าสุด · ปุ่มติดสี · ป้าย "TMD Rain rate"',w6.tp==='rr'&&w6.n===8&&/leaflet_overlay_rainrate\/TMD20_DBZ_MP_MONSOON_RAINRATE_OVERLAY_/.test(w6.last)&&w6.last.endsWith(st(LATEST)+'_UTC.png')&&w6.on&&/TMD Rain rate/.test(w6.fb),w6);
await p.tap('#flyPk [data-pwt="nc"]');await W(1200);
const w7=await p.evaluate(()=>({tt:WX.tt,n:WX.frames.length,idx:WX.idx,f0:WX.frames[0]&&WX.frames[0].u,f11:WX.frames[11]&&WX.frames[11].u,fb:$('wxfb').textContent,lab:$('wxt2').textContent,max:+$('pkWs').max}));
t('T7 Nowcast: 12 ภาพ T015…T180 จากภาพฐาน LATEST · ป้าย "+15 min →" · แถบเวลา 0–11',w7.tt==='nc'&&w7.n===12&&w7.idx===0&&w7.f0.endsWith('RAINRATE_NOWCAST_OVERLAY_T015_'+st(LATEST+900e3)+'_UTC.png')&&w7.f11.endsWith('_T180_'+st(LATEST+12*900e3)+'_UTC.png')&&/TMD Rain rate Nowcast \+15 min →/.test(w7.fb)&&/\+15 นาที/.test(w7.lab)&&w7.max===11,w7);
/* T8 จำค่า */
await p.tap('#flyPk [data-pwp="lt"]');await W(1200);
const lt=await p.evaluate(()=>({u:WX.frames[0]&&WX.frames[0].u,leg:[...$('wxfb').querySelectorAll('.wl .n span')].map(s=>s.textContent)}));
t('T8 Lightning Nowcast: ไฟล์ leaflet_overlay_lightning_nowcast · คำอธิบาย Watch/Warning/Severe',/leaflet_overlay_lightning_nowcast\/TMD20_DBZ_MP_MONSOON_LIGHTNING_NOWCAST_OVERLAY_T015_/.test(lt.u)&&lt.leg[0]==='Watch'&&/Severe/.test(lt.leg[2]),lt);
await p.reload();await W(2500);
const w8=await p.evaluate(()=>({mode:WX.mode,tp:WX.tp,tt:WX.tt,n:WX.frames.length,ls:localStorage.getItem('heliWxTmd')}));
t('T8 b โหลดหน้าใหม่: จำ TMD / Lightning / Nowcast (heliOpt + heliWxTmd)',w8.mode==='tmd'&&w8.tp==='lt'&&w8.tt==='nc'&&w8.n===12,w8);
/* T9 หน้าจอปกติ: แถวเลือกชนิดภาพใน #wxb */
const w9=await p.evaluate(async()=>{if(mp.classList.contains('fly'))flyOff();await new Promise(r=>setTimeout(r,500));const a={fly:mp.classList.contains('fly'),tr:!$('wxtr').hidden,tp:$('wxtp').value,tt:$('wxtt').value,fb:$('wxfb').hidden,wxb:!$('wxb').hidden&&getComputedStyle($('wxb')).display!=='none',h:$('wxh').textContent,opt:[...$('wxm').options].map(o=>o.value).join()};
 $('wxtp').value='dbz';$('wxtp').dispatchEvent(new Event('change'));$('wxtt').value='now';$('wxtt').dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,1200));a.after={tp:WX.tp,tt:WX.tt,n:WX.frames.length,h:$('wxh').textContent,leg:$('wxl').textContent};return a});
t('T9 หน้าจอปกติ: กล่องชั้นฝนมีแถว TMD (ชนิดภาพ/เวลา) · ป้ายโหมดบินซ่อน · ตัวเลือก #wxm มี tmd · เปลี่ยนเป็น dBZ/ล่าสุดได้',!w9.fly&&w9.tr&&w9.tp==='lt'&&w9.tt==='nc'&&w9.fb&&w9.wxb&&w9.opt==='off,radar,tmd,fc'&&w9.after.tp==='dbz'&&w9.after.tt==='now'&&w9.after.n===8&&/เรดาร์กรมอุตุฯ dBZ/.test(w9.after.h)&&/≥50 dBZ/.test(w9.after.leg),w9);
/* T10 RainViewer / Off */
const w10=await p.evaluate(async()=>{flyOn();await new Promise(r=>setTimeout(r,400));window.wxPick();await new Promise(r=>setTimeout(r,100));$('flyPk').querySelector('[data-pw="radar"]').click();await new Promise(r=>setTimeout(r,300));
 const a={mode:WX.mode,on:document.querySelector('#flyT [data-fk="wx"]').classList.contains('on'),rv:$('flyPk').querySelector('[data-pw="radar"]').classList.contains('on'),dim:$('flyPk').querySelectorAll('.pkdim').length,wk:getComputedStyle($('wxk')).display};
 $('flyPk').querySelector('[data-pw="off"]').click();await new Promise(r=>setTimeout(r,300));a.off={mode:WX.mode,on:document.querySelector('#flyT [data-fk="wx"]').classList.contains('on'),fb:$('wxfb').hidden,slider:!!$('pkWs')};return a});
t('T10 RainViewer ยังใช้ได้ (canvas TMD ซ่อน, แถว TMD จาง) · Off = ปิดชั้นฝน ปุ่ม WX ไม่ติดสี ป้ายหาย',w10.mode==='radar'&&w10.on&&w10.rv&&w10.dim===2&&w10.wk==='none'&&w10.off.mode==='off'&&!w10.off.on&&w10.off.fb&&!w10.off.slider,w10);
/* T11 ต่อ radargis ไม่ได้ */
{const c2=await b.newContext({viewport:{width:810,height:1080},isMobile:true,hasTouch:true,userAgent:UA});await mockTmd(c2,'off');const q=await c2.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));await q.goto('http://localhost:8791/');await q.waitForTimeout(1200);
 const r=await q.evaluate(async()=>{if(!mp.classList.contains('fly'))flyOn();await new Promise(r=>setTimeout(r,300));window.wxPick();$('flyPk').querySelector('[data-pw="tmd"]').click();await new Promise(r=>setTimeout(r,2500));return{err:WX.err,fb:$('wxfb').textContent,pk:$('flyPk').textContent.includes('radargis')}});
 t('T11 ต่อ radargis ไม่ได้: แจ้ง "โหลดภาพเรดาร์กรมอุตุฯ ไม่ได้" ในหน้าต่าง · ป้าย "⚠ No data" · ไม่มี JS error',/โหลดภาพเรดาร์กรมอุตุฯ ไม่ได้/.test(r.err)&&/No data/.test(r.fb)&&r.pk&&!e2.length,{r,e2});await c2.close()}
/* T12 PC เต็มจอ (flypc) */
{const c3=await b.newContext({viewport:{width:1536,height:695}});await mockTmd(c3);const q=await c3.newPage();const e3=[];q.on('pageerror',e=>e3.push(e.message));await q.goto('http://localhost:8791/?pcfly=1');await q.waitForTimeout(1200);
 await q.evaluate(()=>{if(!mp.classList.contains('fly'))flyOn();});await q.waitForTimeout(400);await q.click('#flyT [data-fk="wx"]');await q.waitForTimeout(200);await q.click('#flyPk [data-pw="tmd"]');await q.waitForTimeout(1500);
 const r=await q.evaluate(()=>{const P=$('flyPk').getBoundingClientRect(),f=$('wxfb').getBoundingClientRect();return{pc:document.body.classList.contains('flypc'),ph:Math.round(P.height),inView:P.bottom<=innerHeight+1&&P.top>=0,fb:f.height>0&&f.bottom<=innerHeight,n:WX.frames.length}});
 if(process.env.SHOT)await q.screenshot({path:'/tmp/t4911_pc.png'});
 t('T12 PC เต็มจอ: หน้าต่าง WX อยู่ในจอ · ป้ายแสดง · โหลด 8 ภาพ · ไม่มี JS error',r.inView&&r.fb&&r.n===8&&!e3.length,{r,e3});await c3.close()}
/* v4.9.11 b2 T14 เล่นวนซ้ำ · T15 ⟳ Refresh · T16 ย่อหน้าต่าง WX */
{await p.evaluate(()=>{if(!mp.classList.contains('fly'))flyOn();try{localStorage.setItem('heliWxMini','0');WXMINI.set(false)}catch(e){}window.wxPick();$('flyPk').querySelector('[data-pw="tmd"]').click()});await W(2500);
 await p.evaluate(()=>{WX.idx=0;$('flyPk').querySelector('[data-pwy]').click()});const seq=[];for(let k=0;k<16;k++){seq.push(await p.evaluate(()=>WX.idx));await W(700)}
 const st=await p.evaluate(()=>({play:!!WX.play,n:WX.frames.length}));const wrap=seq.some((v,i)=>i&&v<seq[i-1]),last=seq.filter(v=>v===st.n-1).length;
 t('T14 เล่นวนซ้ำ (Loop): ถึงภาพล่าสุดค้างไว้ แล้วเริ่มภาพแรกใหม่ ยังเล่นอยู่จนกว่าจะกดหยุด',st.play&&wrap&&last>=2,{seq,st});
 const n0=req.length;const r15=await p.evaluate(async()=>{const b=$('flyPk').querySelector('[data-pwr]');b.click();const spin=b.classList.contains('wxspin')||($('flyPk').querySelector('[data-pwr]')||{}).classList.contains('wxspin');await new Promise(r=>setTimeout(r,1500));return{spin,play:!!WX.play,n:WX.frames.length,err:WX.err}});
 const r15b=await p.evaluate(async()=>{WX.play&&wxPlay(false);const b=$('wxr');b.click();await new Promise(r=>setTimeout(r,800));return{has:!!b,spin:b.classList.contains('wxspin')}});
 t('T15 ⟳ Refresh: ดึงภาพใหม่ทันที (มีคำขอ radargis) · ปุ่มหมุน · กำลังเล่นอยู่ก็เล่นต่อ · ปุ่ม #wxr ในกล่องชั้นฝนหน้าจอปกติใช้ได้',req.length>n0&&r15.spin&&r15.play&&r15.n===8&&!r15.err&&r15b.has,{reqs:req.length-n0,r15,r15b});
 const r16=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));window.wxPick();await w(100);const hdr=!!$('flyPk').querySelector('.foh [data-pwm]');$('flyPk').querySelector('[data-pwm]').click();await w(1300);
  const M=$('flyWm'),r=M.getBoundingClientRect(),f=$('wxfb').getBoundingClientRect(),a={hdr,pk:$('flyPk').hidden,vis:!M.hidden&&r.height>0,btn:[...M.querySelectorAll('button')].map(b=>b.textContent),txt:M.textContent.replace(/[▶❚⟳⤢\s]/g,''),above:r.bottom<=f.top+1&&Math.abs(r.left-f.left)<=2,ls:localStorage.getItem('heliWxMini'),h:Math.min(...[...M.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height))};
  M.querySelector('[data-wmy]').click();await w(200);a.play1=!!WX.play;a.b1=M.querySelector('[data-wmy]').textContent;M.querySelector('[data-wmy]').click();await w(200);a.play2=!!WX.play;
  document.querySelector('#flyT [data-fk="menu"]').click();await w(200);a.withMenu=!M.hidden;document.querySelector('#flyT [data-fk="menu"]').click();await w(100);
  document.querySelector('#flyT [data-fk="wx"]').click();await w(200);a.wxBtn=M.hidden&&!$('flyPk').hidden&&$('flyPk').querySelector('.foh b').textContent.includes('WX');a.ls2=localStorage.getItem('heliWxMini');
  $('flyPk').querySelector('[data-pwm]').click();await w(300);M.querySelector('[data-wmx]').click();await w(200);a.exp=M.hidden&&!$('flyPk').hidden;
  $('flyPk').querySelector('[data-pwm]').click();await w(300);$('flyPk').hidden||0;$('wxm').value='off';$('wxm').dispatchEvent(new Event('change'));await w(1200);a.off=M.hidden;$('wxm').value='tmd';$('wxm').dispatchEvent(new Event('change'));await w(2000);a.back=!M.hidden;WXMINI.set(false);$('flyPk').hidden=true;return a});
 t('T16 ย่อหน้าต่าง WX (▁): เหลือแถบ ▶/❚❚ · ⟳ · ⤢ (ไม่มีเวลา) อยู่ชิดซ้ายเหนือป้ายเรดาร์ · ปุ่มสูง ≥ 44 px · เล่น/หยุดได้ · เปิด Menu แถบยังอยู่ · ปุ่ม WX/⤢ = ขยายกลับ · จำสถานะ · ปิดเรดาร์ = แถบหาย',
  r16.hdr&&r16.pk&&r16.vis&&r16.btn.length===3&&r16.txt===''&&r16.above&&r16.ls==='1'&&r16.h>=44&&r16.play1&&r16.b1==='❚❚'&&!r16.play2&&r16.withMenu&&r16.wxBtn&&r16.ls2==='0'&&r16.exp&&r16.off&&r16.back,r16)}
if(process.env.SHOT){await p.evaluate(()=>{window.wxPick()});await W(200);await p.screenshot({path:'/tmp/t4911_pad.png'})}
t('T13 ไม่มี JS error (iPad)',!errs.length,errs);
console.log(`\n${pass} PASS / ${fail} FAIL`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(2)});
