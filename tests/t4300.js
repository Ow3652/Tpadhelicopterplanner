// ทดสอบ PWA v4.3.0 (Playwright/Chromium จำลอง ไม่ใช่ iPad จริง)
// รัน: node tests/t4300.js  (ต้องมีไฟล์แอป pwa/ และ index จากโฟลเดอร์โปรเจกต์)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const http=require('http');const os=require('os');
const ROOT=path.resolve(__dirname,'..');
const APP=fs.readdirSync(ROOT).filter(f=>/^Tpad helicopter planner v\d+\.\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).pop();
const SITE=fs.mkdtempSync(path.join(os.tmpdir(),'pwa-'));
function put(n,d){fs.writeFileSync(path.join(SITE,n),d)}
fs.copyFileSync(path.join(ROOT,APP),path.join(SITE,'index.html'));
for(const f of fs.readdirSync(path.join(ROOT,'pwa')))fs.copyFileSync(path.join(ROOT,'pwa',f),path.join(SITE,f));
const MIME={'.html':'text/html;charset=utf-8','.js':'application/javascript','.json':'application/json','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);
 if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'max-age=600'});r.end(fs.readFileSync(f))});
let pass=0,fail=0;const t=(l,ok,x)=>{console.log(ok?'PASS':'FAIL',l,x===undefined?'':x);ok?pass++:fail++};
// Tpadterrain (ข้อมูลความสูง GitHub Pages) ต้องบล็อกด้วย: ไม่มีคำว่า tile ในที่อยู่ ถ้าเครื่องต่อเน็ตได้ แผ่นจริงจะเข้าแคช tiles-auto (P3/P5 นับแคชผิด)
const mocks=async c=>{await c.route(/tile|arcgis|openstreetmap|opentopomap|rainviewer|cartocdn|aviationweather|fonts\.g|script\.google\.com|ow3652\.github\.io\/Tpadterrain/,r=>r.abort())};
(async()=>{
await new Promise(r=>srv.listen(8767,r));const U='http://localhost:8767/';
const ver=(APP.match(/v(\d+\.\d+\.\d+)/)||[])[1];
const swv=(fs.readFileSync(path.join(SITE,'sw.js'),'utf8').match(/VERSION = '([^']+)'/)||[])[1];
t('P0 sw.js VERSION == เลขเวอร์ชันของไฟล์แอป ('+ver+')',swv===ver,swv);
{const swb=(fs.readFileSync(path.join(SITE,'sw.js'),'utf8').match(/BUILD = '([^']+)'/)||[])[1],mb=(fs.readFileSync(path.join(SITE,"index.html"),"utf8").match(/<meta name="tpad-build" content="([^"]+)"/)||[])[1];t('P0 v4.8.1 b14 <meta tpad-build> == VERSION-BUILD ของ sw.js ('+swv+'-'+swb+')',mb===swv+'-'+swb,mb)}
const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1280,height:800}});await mocks(c);
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.waitForTimeout(1500);
/* v4.8.1 b11: แอปลงทะเบียน SW หลังหน้าโหลด (ไม่ใช่ทันที) — รอจริงจน activated (waitForFunction ที่คืน Promise ไม่รอ) */
for(let i=0;i<40;i++){if(await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!(r&&r.active&&r.active.state==='activated')}))break;await p.waitForTimeout(500)}
const st=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();const ks=await caches.keys();const c=ks.length?await caches.open(ks[0]):null;const ents=c?(await c.keys()).map(x=>new URL(x.url).pathname):[];return{act:!!(r&&r.active),state:r&&r.active&&r.active.state,ks,ents,man:document.querySelector('link[rel=manifest]').href}});
t('P1 SW active',st.act&&st.state==='activated',st.state);
t('P1 cache ชื่อ tpad-'+ver+'-<build>',st.ks.length===1&&st.ks[0].startsWith('tpad-'+ver+'-b'),st.ks);
t('P1 precache ครบ 6 รายการ',['/index.html','/manifest.json','/icon-192.png','/icon-512.png','/apple-touch-icon.png'].every(x=>st.ents.includes(x))&&st.ents.some(x=>x==='/'),st.ents);
const mj=await (await p.request.get(U+'manifest.json')).json();t('P1 manifest ใช้ได้ (standalone, start_url ./)',mj.display==='standalone'&&mj.start_url==='./'&&mj.icons.length>=2);
for(const i of mj.icons){const r=await p.request.get(U+i.src);t('P1 icon '+i.src+' 200',r.status()===200)}
// รีโหลดให้หน้าอยู่ใต้ SW
await p.reload();await p.waitForTimeout(1200);
t('P2 หน้าถูกควบคุมโดย SW',await p.evaluate(()=>!!navigator.serviceWorker.controller));
// ออฟไลน์
await c.setOffline(true);
await p.reload();await p.waitForTimeout(1800);
const ti=await p.title();t('P2 เปิดตอนออฟไลน์ได้ (title)',/วางแผนเส้นทางบินเฮลิคอปเตอร์ v 4\./.test(ti),ti);
t('P2 แถบ "ออฟไลน์" แสดงสั้นๆ และไม่รับการกด (pointer-events:none)',await p.evaluate(()=>{const e=document.querySelector('#pwabar .pwoff');return !!e&&getComputedStyle(e).pointerEvents==='none'}));
t('P2 มีไอคอนออฟไลน์ในแถบหัว',await p.evaluate(()=>{const i=document.getElementById('offi');return !!i&&i.getBoundingClientRect().width>10&&!!i.closest('.hr')}));
await p.waitForTimeout(4500);
t('P2 แถบข้อความหายเองใน ~4 วินาที แต่ไอคอนยังอยู่',await p.evaluate(()=>!document.querySelector('#pwabar .pwoff')&&!!document.getElementById('offi')));
t('P2 แอปทำงาน (แผนที่/แท็บมี)',await p.evaluate(()=>!!document.querySelector('#map,.tabs,[role=tablist]')||document.querySelectorAll('button').length>20));
const nav=await p.evaluate(()=>fetch('index.html').then(r=>r.status).catch(()=>-1));t('P2 index.html ตอบจากแคช',nav===200,nav);
await c.setOffline(false);await p.waitForTimeout(800);
t('P2 กลับออนไลน์ ไอคอนออฟไลน์หาย',await p.evaluate(()=>!document.getElementById('offi')&&!document.querySelector('#pwabar .pwoff')));
// อัปเดต
let html=fs.readFileSync(path.join(SITE,'index.html'),'utf8');
put('index.html',html.replace('</body>','<!--UPDATED-MARK--></body>').replace(/v 4\.\d+\.\d+/g,'v 9.9.9'));
put('sw.js',fs.readFileSync(path.join(SITE,'sw.js'),'utf8').replace("VERSION = '"+ver+"'","VERSION = '9.9.9'"));
await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));
await p.waitForSelector('#pwaupd',{timeout:15000}).catch(()=>{});
t('P3 มีแถบ "มีเวอร์ชันใหม่" ให้เลือก',await p.evaluate(()=>!!document.querySelector('#pwaupd')));
t('P3 ยังเป็นเวอร์ชันเดิม (ไม่สลับเอง)',/ v 4\./.test(await p.title())&&!(await p.content()).includes('UPDATED-MARK'));
await p.click('#pwaupd .pwlater');
t('P3 กด "ภายหลัง" แถบหาย และยังเป็นเวอร์ชันเดิม',await p.evaluate(()=>!document.querySelector('#pwaupd'))&&/ v 4\./.test(await p.title()));
await p.reload();await p.waitForTimeout(1500);
t('P3 โหลดซ้ำ (ยังไม่กดอัปเดต) แถบกลับมาถามอีก',await p.evaluate(()=>!!document.querySelector('#pwaupd'))||await p.waitForSelector('#pwaupd',{timeout:8000}).then(()=>true).catch(()=>false));
await Promise.all([p.waitForNavigation({timeout:15000}).catch(()=>{}),p.click('#pwaupd button:not(.pwlater)')]);
await p.waitForTimeout(2000);
t('P3 กด "อัปเดตตอนนี้" แล้วได้เวอร์ชันใหม่',(await p.title()).includes('9.9.9')&&(await p.content()).includes('UPDATED-MARK'),await p.title());
const ks2=await p.evaluate(()=>caches.keys());t('P3 ลบแคชเวอร์ชันเก่า เหลือแคชใหม่อันเดียว',ks2.length===1&&ks2[0].startsWith('tpad-9.9.9-'),ks2);
t('P* ไม่มี pageerror',errs.length===0,errs.slice(0,2));
await c.close();
// file://
const c2=await b.newContext();await mocks(c2);const p2=await c2.newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));
await p2.goto('file://'+path.join(ROOT,APP));await p2.waitForTimeout(2000);
t('P4 file:// ไม่ลงทะเบียน SW และไม่มีแถบ',await p2.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistrations().catch(()=>[]);return r.length===0&&!document.querySelector('#pwaupd')}));
t('P4 file:// ไม่มี pageerror',e2.length===0,e2.slice(0,2));
// v4.8.1 b12: service worker — ภาพแผนที่ค้าง (สัญญาณแย่) เลิกรอใน 15 วินาที · ตัดแคชอัตโนมัติด้วยการประมาณขนาด
{const c3=await b.newContext();await c3.route(/rainviewer|aviationweather|fonts\.g|script\.google\.com|arcgis|opentopomap|cyclosm|openstreetmap\.fr|ow3652\.github\.io\/Tpadterrain/,r=>r.abort());
 let hang=true;const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
 await c3.route(/tile\.openstreetmap\.org/,r=>{if(hang)return;r.fulfill({contentType:'image/png',body:png,headers:{'Access-Control-Allow-Origin':'*'}})});
 const q=await c3.newPage();await q.goto(U);for(let i=0;i<40;i++){if(await q.evaluate(()=>!!navigator.serviceWorker.controller))break;if(i===20)await q.reload();await q.waitForTimeout(500)}
 const ctl=await q.evaluate(()=>!!navigator.serviceWorker.controller);
 const t0=Date.now();const r1=await q.evaluate(()=>fetch('https://tile.openstreetmap.org/12/3191/1889.png',{mode:'cors'}).then(r=>'ok '+r.status,e=>'err')).catch(()=>'x');const el=Date.now()-t0;
 t('P5 SW ภาพแผนที่ค้าง → เลิกรอใน 15 วินาที (ไม่ค้างไม่สิ้นสุด)',ctl&&r1==='err'&&el>=13000&&el<22000,{ctl,r1,el});
 hang=false;
 const tr=await q.evaluate(async()=>{const sw=navigator.serviceWorker.controller;sw.postMessage({t:'tilecfg',auto:true,capMB:1});await new Promise(r=>setTimeout(r,300));
  const c=await caches.open('tiles-auto');for(let i=0;i<60;i++)await c.put('https://tile.openstreetmap.org/fake/'+i+'.png',new Response('x',{headers:{'x-sz':'50000'}}));
  const n0=(await c.keys()).length;for(let i=0;i<45;i++)await fetch('https://tile.openstreetmap.org/12/'+(3000+i)+'/1889.png',{mode:'cors'}).catch(()=>{});
  for(let k=0;k<30;k++){await new Promise(r=>setTimeout(r,200));if((await c.keys()).length<60)break}const ks=await c.keys();let tot=0;for(const k of ks){const r=await c.match(k);tot+=r?+r.headers.get('x-sz')||0:0}return{n0,n1:ks.length,tot}});
 t('P5 SW ตัดแคชอัตโนมัติเมื่อเกินเพดาน (ประมาณขนาดจากตัวอย่าง) ขนาดรวมหลังตัด ≤ เพดาน',tr.n0===60&&tr.n1<60&&tr.tot<=1024*1024,tr);
 await c3.close()}
await b.close();srv.close();
// P6 v4.8.1 b15: ภาพแผนที่ — แคชตอบช้า (Safari) ให้แข่งกับเน็ต · ทดสอบตรรกะ tileFetch ใน vm (จำลอง caches/fetch ไม่ใช่ Safari จริง)
await (async()=>{const vm=require('vm');const W=ms=>new Promise(r=>setTimeout(r,ms));let cd=0,ch=null,nd=0,nok=true,nc=0;
 class R{constructor(t,o={}){this.t=t;this.ok=o.ok!==false;this.type=o.type||'basic';this.headers=new Map()}clone(){return this}}R.error=()=>new R('err',{ok:false,type:'error'});
 const cx={self:{navigator:{onLine:true},addEventListener(){}},navigator:{onLine:true},URL,AbortController,setTimeout,clearTimeout,Headers:Map,Response:R,console,
  caches:{match:async(k,o)=>{await W(cd);return /area/.test(o.cacheName)?null:ch},open:async()=>({match:async()=>null,put:async()=>{},keys:async()=>[]})},
  fetch:async()=>{nc++;await W(nd);if(!nok)throw new TypeError('x');return new R('net')}};cx.self.caches=cx.caches;vm.createContext(cx);vm.runInContext(fs.readFileSync(path.join(ROOT,'pwa','sw.js'),'utf8'),cx);
 const ev={request:{},waitUntil(){}},u=new URL('https://a.tile.opentopomap.org/7/1/2.png');
 const T=async(l,a,b,c,d,x,n)=>{cd=a;ch=b;nd=c;nok=d;nc=0;const r=await cx.tileFetch(ev,u);t('P6 '+l,r.t===x&&(n===undefined||nc===n),r.t+' net='+nc)};
 await T('แคชเร็ว มีภาพ → ใช้แคช ไม่โหลดเน็ต',10,new R('cache'),50,true,'cache',0);
 await T('แคชเร็ว ไม่มีภาพ → เน็ต',10,null,50,true,'net');
 await T('แคชช้า 3 วิ เน็ต 0.2 วิ → ใช้เน็ต',3000,new R('cache'),200,true,'net');
 await T('แคชช้า ออฟไลน์ → รอแคช',1500,new R('cache'),10,false,'cache');
 await T('แคชช้า เน็ตช้ากว่า → แคช',1000,new R('cache'),5000,true,'cache');})();
console.log('\nสรุป',pass,'ผ่าน',fail,'ไม่ผ่าน');process.exit(fail?1:0)})();
