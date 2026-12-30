// LSH Devbox crawler: opens every prototype the start page lists, follows every link, presses every kind of button, menu and form once (pop-ups
// included), and puts the saved work back before each press. It fails on a script error, a button that does nothing, a page or pop-up that shows a
// broken value, a control hidden under another, a page that scrolls sideways or is nearly empty, unreadable text, and a page that only describes itself.
// It finds the prototypes by itself, so a new one is covered the day it is added. It does not check that a result is right: the other devbox-*.cjs do.
// Usage: node .github/scripts/devbox-crawl.cjs [prototype,prototype]   (WIDTH=375 for a phone; SHARD=1/3 for the first third; needs `npm i playwright`)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.cwd(), W = +process.env.WIDTH || 1360, PAGES = 4;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
// What may rightly change nothing: going to today when it is today, clearing what is empty, a report run again, a file button with no file, the last record.
const FINE = /~(Today|today|Clear|Clear all|Reset|Import|Run report|»|Record Pertain To|Location\(s\))~/;
// What may rightly sit under something else: a booked time on a clinic calendar, and the search icon whose box opens over it.
const UNDER = /BUTTON "(:?\d*:?\d\d|Book .*|Search)"/;
let rows = [];
const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), body = await new Promise(r => { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => r(b)); });
    const send = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/api/me') return send({ success: true, user: { username: 'labut', fullName: 'Lei Abut', userType: 'Trainee', batchId: 'B250926' } });
    if (u.pathname === '/api/sim-results') { if (req.method !== 'POST') return send({ success: true, results: rows.slice(0, 1) }); rows.unshift({ id: rows.length + 1, ...JSON.parse(body) }); return send({ success: true }); }
    if (u.pathname.startsWith('/api/')) return send({ success: true });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
});
const inpage=async({sys,W})=>{
 const L=window.CMSLab,out={sys,routes:0,clicks:0,dialogs:0,forms:0,issues:[],stubs:{},ext:{}},seenI=new Set();
 const app=()=>document.getElementById('lab-app'),dlg=()=>document.getElementById('lab-dlg'),toast=()=>document.getElementById('lab-toast');
 let ctx='',spy=0;window.print=()=>{spy++};window.open=()=>{spy++;return null};HTMLAnchorElement.prototype.click=function(){spy++};
 if(navigator.clipboard)navigator.clipboard.writeText=async()=>{spy++};
 // a smooth scroll starts a frame or more after the press, later than the wait below on a slow machine: scrolled at once, so a jump that moves the page always shows
 const jump=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(o){return jump.call(this,o&&typeof o==='object'?{...o,behavior:'instant'}:o)};
 const issue=(t,d)=>{const k=t+'|'+d;if(seenI.has(k))return;seenI.add(k);out.issues.push([t,d,ctx])};
 addEventListener('error',e=>issue('error',(e.message||'')+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));addEventListener('unhandledrejection',e=>issue('error','promise '+e.reason));
 const snap=JSON.stringify(L.state);
 const restore=()=>{const S=L.state,f=JSON.parse(snap);for(const k in S)delete S[k];Object.assign(S,f)};
 const tick=(n=0)=>new Promise(r=>setTimeout(r,n));
 const goto=async h=>{restore();toast().hidden=true;toast().innerHTML='';if(dlg().open)dlg().close();
  if(location.hash==='#'+h)dispatchEvent(new HashChangeEvent('hashchange'));else{const p=new Promise(r=>addEventListener('hashchange',r,{once:true}));location.hash=h;await Promise.race([p,tick(300)])}
  await tick(4)};   // (a link pressed a moment ago may still be redrawing the page)
 const ids=()=>{const s=new Set();const w=o=>{if(Array.isArray(o))o.forEach(w);else if(o&&typeof o==='object'){if(typeof o.id==='string')s.add(o.id);Object.values(o).forEach(w)}};w(L.state);return s};
 let ID=ids();const norm=h=>h.split('-').map((x,i)=>i&&(ID.has(x)||/^\w*\d{2,}\w*$/.test(x))?'*':x).join('-');
 const vals=()=>[...document.querySelectorAll('#lab input,#lab select,#lab textarea')].map(e=>e.type==='checkbox'||e.type==='radio'?+e.checked:e.value).join('|')+[...document.querySelectorAll('#lab details')].map(d=>+d.open).join('');
 const sig=()=>[location.hash,app().innerHTML,dlg().open?dlg().innerHTML:'',toast().hidden?'':toast().innerHTML,JSON.stringify(L.state),vals(),spy,document.activeElement?.id||'',scrollY].join('\u0001');
 const nameOf=e=>(e.innerText||e.getAttribute('aria-label')||e.title||e.name||e.id||'').trim().replace(/\s+/g,' ').slice(0,50);
 const keyOf=e=>[e.tagName,e.type||'',e.dataset.a||'',e.dataset.k||'',e.dataset.c||e.dataset.wc||e.dataset.mc||'',e.id&&e.tagName!=='BUTTON'?e.id.replace(/\d+/g,'#').replace(/-[a-z]+(?=-|$)/g,x=>ID.has(x.slice(1))?'-*':x):'',nameOf(e).replace(/[\d$.,]+/g,'#').slice(0,30),(e.getAttribute('href')||'')&&norm(e.getAttribute('href'))].join('~');
 const ctl='a,button,summary,select,input[type=checkbox],input[type=radio],[data-a]';
 const bad=()=>{const t=(dlg().open?dlg().innerText:'')+'\n'+app().innerText+'\n'+(toast().hidden?'':toast().innerText),m=t.match(/.{0,30}(undefined|NaN|\[object|Invalid Date|\bnull\b).{0,20}/);if(m)issue('broken value',m[0].trim())};
 const lum=c=>{const f=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const rgb=s=>{const m=s.match(/-?[\d.]+(?:e-\d+)?/g);if(!m)return [0,0,0,0];const n=m.map(Number);if(/^color\(srgb/.test(s))return n.map((v,i)=>i<3?v*255:v);if(!/^rgb/.test(s))return [0,0,0,0.5];return n};
 const contrast=root=>{for(const e of root.querySelectorAll('*')){if(![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())||e.closest('option,svg')||!e.checkVisibility({opacityProperty:true}))continue;const r=e.getBoundingClientRect();if(r.width<4||r.height<4)continue;let b=e,bg=null;while(b){const c=getComputedStyle(b);if(c.backgroundImage!=='none')break;const x=rgb(c.backgroundColor);if(x.length<4||x[3]===1){bg=x;break}if(x[3]>0)break;b=b.parentElement}if(!bg)continue;const f=rgb(getComputedStyle(e).color);if(f.length>3&&f[3]<1)continue;const a=lum(f),d=lum(bg),q=(Math.max(a,d)+.05)/(Math.min(a,d)+.05);if(q<3&&!e.closest(':disabled,[aria-disabled=true]'))issue('low contrast',`${e.tagName}.${String(e.className).slice(0,20)} "${nameOf(e).slice(0,25)}" ${q.toFixed(1)} ${f.slice(0,3).map(Math.round)}/${bg.slice(0,3).map(Math.round)}`)}};
 const covered=()=>{const top=[...app().querySelectorAll('.appw [role=dialog],.appw .npk')].find(x=>x.checkVisibility())||app();   // (a card, item or page opened over its board covers the board on purpose)
  for(const e of top.querySelectorAll(top===app()?'.appw a,.appw button,.appw select,.appw input,.appw summary':'a,button,select,input,summary')){if(!e.checkVisibility()||e.disabled)continue;let r=e.getBoundingClientRect(),x;if(r.width<2||r.height<2){issue('zero size',e.tagName+' '+nameOf(e));continue}const hit=()=>{r=e.getClientRects()[0]||e.getBoundingClientRect();x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return x&&(e.contains(x)||x.tagName==='LABEL'&&x.contains(e)||e.closest('label')?.contains(x))};if(hit())continue;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});if(!hit())issue('covered',`${e.tagName} "${nameOf(e)}" by ${x?x.tagName+'.'+String(x.className?.baseVal??x.className).slice(0,20):'nothing'}`)}scrollTo(0,0)};
 const note=()=>{const t=toast().hidden?'':toast().innerText;if(/not acted out/i.test(t))issue('only describes itself',t.slice(0,60));if(/not part of this practice/i.test(t)){const k=t.slice(0,60);out.stubs[k]=(out.stubs[k]||0)+1}};
 const queue=[sys],known=new Set(queue),clickN={},keyN={};
 const learn=()=>{for(const a of document.querySelectorAll('#lab a[href]')){const h=a.getAttribute('href');if(!h.startsWith('#')){out.ext[h]=1;continue}const x=h.slice(1);if(h==='#')issue('empty link',nameOf(a));if((x===sys||x.startsWith(sys+'-'))&&!known.has(x)){known.add(x);queue.push(x)}}};
 const fill=f=>{for(const i of f.elements){if(!i.name||i.disabled||i.readOnly)continue;if(i.tagName==='SELECT'){if(!i.value){const o=[...i.options].find(o=>o.value);if(o)i.value=o.value}}else if(i.type==='checkbox'||i.type==='radio'){if(i.required)i.checked=true}else if(!i.value&&i.type!=='file')i.value=i.type==='date'?'2026-12-15':i.type==='time'?'10:00':i.type==='number'?(i.min&&+i.min>1?i.min:'1'):i.type==='email'?'a@example.com':i.type==='month'?'2026-12':'Test'}};
 const t0=Date.now(),MAX=1e9;
 while(queue.length){const h=queue.shift();ctx=h;const nn=norm(h);if((clickN[nn]||0)>=3)continue;await goto(h);out.routes++;learn();bad();
  if(document.documentElement.scrollWidth>innerWidth+1)issue('scrolls sideways',norm(h));
  const main=app().innerText.trim();if(/not acted out/i.test(main))issue('only describes itself',h);if(main.length<120)issue('nearly empty page',h);
  const n=norm(h);clickN[n]=(clickN[n]||0)+1;if(clickN[n]>1){continue}
  await tick(h===sys?400:0);contrast(app());covered();
  const base=[...app().querySelectorAll(ctl)],list=[];
  base.forEach((e,i)=>{if(!e.closest('.appw')||e.disabled)return;const k=keyOf(e);keyN[k]=(keyN[k]||0)+1;if(keyN[k]>1)return;list.push(i)});
  const forms=[...app().querySelectorAll('.appw form')].map((f,i)=>i).filter(i=>{const k='F'+(app().querySelectorAll('.appw form')[i].dataset.f||'none');keyN[k]=(keyN[k]||0)+1;return keyN[k]<=1});
  const act=async(e,where,trail)=>{ // returns true if changed
   const tag=e.tagName,nm=nameOf(e)||keyOf(e);out.clicks++;ctx=h+' > '+trail;
   const a=e.dataset.a,b=sig(),href=e.getAttribute('href');
   if(tag==='SELECT'){const o=[...e.options].find(o=>!o.selected&&!o.disabled);if(!o)return;const pre=app().innerHTML+JSON.stringify(L.state)+(toast().hidden?'':'t')+dlg().innerHTML;e.value=o.value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));await tick(12);if(!e.form&&pre===app().innerHTML+JSON.stringify(L.state)+(toast().hidden?'':'t')+dlg().innerHTML&&!e.closest('dialog')&&![...document.querySelectorAll('#lab tr,#lab li')].some(r=>r.hidden||r.style.display==='none'))issue('dead select',keyOf(e));bad();return}
   if(tag==='INPUT'){const pre=app().innerHTML+JSON.stringify(L.state)+(toast().hidden?'':'t');const E=document.createEvent('MouseEvents');e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await tick(8);if(!e.form&&!e.closest('dialog')&&e.isConnected&&pre===app().innerHTML+JSON.stringify(L.state)+(toast().hidden?'':'t'))issue('checkbox does nothing',keyOf(e));return}
   const f=e.form;if(f&&tag==='BUTTON'&&e.type==='submit'&&!a){fill(f);out.forms++}
   const b2=sig();
   if(tag==='A')e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));else e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
   await tick(tag==='A'?25:10);
   if(sig()===b2){await tick(120);if(sig()===b2){const cur=tag==='A'&&(href==='#'+h||e.getAttribute('aria-current')||location.hash===href)||e.getAttribute('aria-pressed')==='true'||e.getAttribute('aria-current')||e.getAttribute('aria-selected')==='true'||/\b(on|now|cur|active|sel)\b/.test(e.className)||e.checked;const opt=a==='undefined';issue(cur?'no change (already current)':'DEAD',keyOf(e)+(where?' in dialog':''))}}
   if(tag==='A'&&href&&href.startsWith('#')&&href!=='#'&&location.hash!==href&&!e.dataset.a&&href.slice(1)!==h&&!location.hash)issue('link went nowhere',href);
   bad();note();learn()};
  for(const i of list){await goto(h);const e=app().querySelectorAll(ctl)[i];if(!e||e.tagName==='A'&&(e.getAttribute('href')||'').startsWith('/'))continue;const nm=nameOf(e)||e.dataset.a||e.tagName;
   if(e.tagName==='A'&&e.getAttribute('href')&&!e.dataset.a&&e.getAttribute('href').startsWith('#')){const x=e.getAttribute('href').slice(1);if(x===sys||x.startsWith(sys+'-')||x==='start')continue} // followed by the route crawl
   await act(e,0,nm);
   if(dlg().open){out.dialogs++;contrast(dlg());const dk=[...dlg().querySelectorAll(ctl)];const todo=[];dk.forEach((x,j)=>{const k='D'+keyOf(x)+(dlg().querySelector('form')?.dataset.f||'');keyN[k]=(keyN[k]||0)+1;if(keyN[k]<=1||x.type==='submit'&&!x.dataset.a&&keyN[k]<=3)todo.push(j)});
    if(!dk.length)issue('dialog with no way out',nm);
    if(dlg().scrollWidth>dlg().clientWidth+2)issue('dialog scrolls sideways',nm);
    for(const j of todo){await goto(h);const e2=app().querySelectorAll(ctl)[i];if(!e2)break;e2.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await tick(5);if(!dlg().open)break;const x=dlg().querySelectorAll(ctl)[j];if(x&&!x.disabled)await act(x,1,nm+' > '+(nameOf(x)||x.dataset.a||x.id))}}
  }
  for(const i of forms){await goto(h);const f=app().querySelectorAll('.appw form')[i];if(!f)continue;ctx=h+' > form '+f.dataset.f;out.forms++;fill(f);const b=sig();f.requestSubmit?f.requestSubmit():0;await tick(15);if(sig()===b){await tick(120);if(sig()===b){const inv=[...f.elements].find(x=>x.willValidate&&!x.checkValidity());issue(inv?'form blocked by '+inv.name:'DEAD form',f.dataset.f||f.outerHTML.slice(0,80))}}bad();learn();}
 }
 restore();out.ms=Date.now()-t0;return out};
const bad = ([t, d]) => t === 'error' || t === 'broken value' || t === 'nearly empty page' || t === 'scrolls sideways' || t === 'empty link' || t === 'dialog with no way out' || t === 'only describes itself'
    || t === 'DEAD' && !FINE.test(d) || t === 'covered' && !UNDER.test(d) || t === 'low contrast' && parseFloat(d.match(/" ([\d.]+) /)[1]) < 1.6;
(async () => {
    await new Promise(r => server.listen(0, r)); const base = `http://localhost:${server.address().port}`, failures = [], sum = { n: 0, routes: 0, clicks: 0 };
    const open = async browser => { const ctx = await browser.newContext({ viewport: { width: W, height: 850 } }); await ctx.route(x => x.hostname !== 'localhost', r => r.abort()); const p = await ctx.newPage(); p.on('dialog', d => d.dismiss()); await p.goto(base + '/devbox/index.html#start'); await p.waitForSelector('#lab .drops'); return p; };
    // (a browser each, so the crawls really do run side by side)
    const first = await chromium.launch(), p0 = await open(first), all = await p0.evaluate(() => [...Object.keys(window.CMSLab.SYSTEMS), ...window.CMSLab.GROUPS.flatMap(g => Object.keys(g.sys))]); await first.close();
    const [part, of] = (process.env.SHARD || '1/1').split('/').map(Number);
    const queue = process.argv[2] ? process.argv[2].split(',') : all.sort((a, b) => /claim|reach|dash|connect/.test(b) - /claim|reach|dash|connect/.test(a)).filter((_, i) => i % of === part - 1);
    await Promise.all(Array.from({ length: Math.min(PAGES, queue.length) }, async () => {
        const browser = await chromium.launch();
        for (let k; (k = queue.shift());) { const p = await open(browser); try { const r = await p.evaluate(inpage, { sys: k, W }); sum.n++; if (process.env.TIMES) console.log(k, Math.round(r.ms / 1000) + 's', r.routes, r.clicks); sum.routes += r.routes; sum.clicks += r.clicks; for (const i of r.issues.filter(bad)) failures.push(`${k}: ${i.join(' | ')}`); } catch (e) { failures.push(`${k}: the crawl stopped, ${String(e).slice(0, 200)}`); } await p.context().close(); }
        await browser.close();
    }));
    server.close(); if (failures.length) { console.log(failures.slice(0, 300).join('\n') + `\n${failures.length} problems`); process.exit(1); }
    console.log(`LSH Devbox crawler, ${W}px: ${sum.n} prototypes, ${sum.routes} pages opened, ${sum.clicks} buttons and menus pressed, nothing broken.`);
})();
