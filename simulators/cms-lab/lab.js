// CMS Practice Lab: state, shared blocks, practice checks and the seven replicas. In a function of its own, because the Portal's
// app.js and portal.js keep their names on the page.
(() => {
// State, routing and the shared building blocks every replica uses.
const {TODAY,AREAS,SEED,mk,task,note,time}=window.CMS_DATA,FILES=window.CMS_FILES;
let KEY='lsh-cms-lab-1';   // (the signed-in person's username is added at boot, so two trainees on one computer never share work)
const $=(s,r=document)=>r.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fresh=()=>({m:JSON.parse(JSON.stringify(SEED)),did:{},sent:{},timer:null,auto:[],n:111});
let S=fresh(),SYS=null,R={},undo=null;
const load=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.m)&&x.m.length)S={...fresh(),...x}}catch(e){}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const M=id=>S.m.find(m=>m.id===id);
const money=n=>'$'+Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const D=iso=>new Date(iso+'T12:00:00');
const fmt=iso=>iso?D(iso).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'No date';
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const plus=(from,n)=>{const d=D(from);if(String(n)[0]==='m'){const k=d.getDate();d.setMonth(d.getMonth()+ +String(n).slice(1));if(d.getDate()!==k)d.setDate(0)}else d.setDate(d.getDate()+n);return iso(d)};
const late=t=>!t.done&&t.due&&t.due<TODAY;
const val=(m,k)=>{for(const g of Object.values(m.f))for(const r of g)if(r[0]===k)return r[1];return''};
const unb=m=>m.time.filter(t=>!t.b).reduce((a,t)=>a+t.h*t.r,0);
const owed=m=>m.bills.filter(b=>b.st!=='Draft').reduce((a,b)=>a+b.amt,0);
const stage=m=>AREAS[m.area].stages[m.stage]?.[0]||'';
const go=(...p)=>{location.hash=p.filter(Boolean).join('-')};
const toast=(t,u)=>{const e=$('#lab-toast');undo=u||null;e.innerHTML=`<span>${esc(t)}</span>${u?'<button data-a="undo">Undo</button>':''}`;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,6000)};
// A practice task counts only on the matter it names, and only with what it asks for (its optional test), so the score means something.
const did=(k,m,x={})=>{if(!SYS)return;const l=S.did[SYS]=S.did[SYS]||[],t=SYSTEMS[SYS].do.find(t=>t[0]===k);if(!t||l.includes(k)||(t[2]&&m?.id!==t[2])||(t[3]&&!t[3](x,m)))return;l.push(k);if(l.length===SYSTEMS[SYS].do.length&&S.sent[SYS]!==100)setTimeout(()=>sendScore(SYS),0)};
// The score goes to the trainer the way every Elev8 simulator's does (Sim.saveResult), then the account's own list is read back,
// because saveResult never reports a failure and the trainee should not be told a lost score arrived.
let sending=false;
const sendScore=async sys=>{if(sending)return;const s=SYSTEMS[sys],l=S.did[sys]||[],n=l.length;if(!n)return toast('Finish at least one practice task first');
 const score=Math.round(n/s.do.length*100),scenario=s.n+'-style';sending=true;let ok=false;
 try{const last=async()=>{const r=await Sim.fetchRetry('/api/sim-results?limit=1',{credentials:'include',cache:'no-store'});const j=await r.json();return j&&j.success?(j.results||[])[0]||{}:null};
  const before=await last();if(before){await Sim.saveResult({simulator:'CMS Practice Lab',scenario,score,summary:`${n} of ${s.do.length} practice tasks done`,details:{tasks:s.do.map(t=>({task:t[1],done:l.includes(t[0])}))}});
   const after=await last();ok=!!after&&after.id!==before.id&&after.simulator==='CMS Practice Lab'&&after.scenario===scenario&&Number(after.score)===score}}catch(e){ok=false}
 sending=false;if(ok){S.sent[sys]=score;save();if(!$('#lab-dlg').open)render()}
 toast(ok?`Score saved to your account: ${s.n}-style, ${score}%`:'Your score could not be saved. Check your connection and sign-in, then use Send my score')};
// Automatic time capture (used by the Smokeball-style replica): real elapsed time between actions, one minute at least.
let mark=Date.now();
const auto=(m,x)=>{const now=Date.now(),min=Math.max(1,Math.ceil((now-mark)/60000));mark=now;if(SYS==='smokeball'&&m)S.auto.push({m:m.id,x,min})};
const done=(k,msg,m,what,x)=>{if(k)did(k,m,x);auto(m,what||msg);save();render();if(msg)toast(msg)};

// ---------- blocks ----------
const btn=(t,a,d='',c='')=>`<button type="button" class="${c}" data-a="${a}" ${d}>${esc(t)}</button>`;
const link=(m,t)=>`<a href="#${SYS}-m-${m.id}">${esc(t||m.name)}</a>`;
const tbl=(h,rows,empty='Nothing here yet.')=>rows.length?`<div class="scroll"><table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:`<p class="empty">${empty}</p>`;
const row=(cells,q)=>`<tr ${q?`data-q="${esc(q.toLowerCase())}"`:''}>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`;
const panel=(t,b,x='',c='')=>`<section class="panel ${c}"><header><h3>${t}</h3>${x}</header>${b}</section>`;
const finder=p=>`<input type="search" id="find" class="find" placeholder="${p}" aria-label="${p}">`;
const areaPick=()=>`<select id="areaPick" class="find" aria-label="Practice area"><option value="">All practice areas</option>${Object.entries(AREAS).map(([k,a])=>`<option value="${k}">${a.n}</option>`).join('')}</select>`;
const word=()=>SYSTEMS[SYS].word;
const matterList=(cols)=>{const C={no:['Number',m=>m.no],name:['Name',m=>link(m)],client:['Client',m=>esc(m.client)],area:['Practice area',m=>AREAS[m.area].n],stage:['Stage',m=>`<span class="chip">${esc(stage(m))}</span>`],atty:['Attorney',m=>esc(AREAS[m.area].atty)],next:['Next date',m=>{const d=m.dates.filter(d=>d[0]>=TODAY).sort()[0];return d?`${fmt(d[0])}<small>${esc(d[1])}</small>`:'None set'}],tags:['Tags',m=>m.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join(' ')],trust:['Trust',m=>money(m.trust)],unb:['Unbilled',m=>money(unb(m))]};
 return `<div class="tools">${finder(`Find a ${word().toLowerCase()}, client or number`)}${areaPick()}</div>`+tbl(cols.map(c=>C[c][0]),S.m.map(m=>row(cols.map(c=>C[c][1](m)),[m.no,m.name,m.client,m.opp,m.area,m.tags.join(' ')].join(' '))))+'<p class="empty" id="none" hidden>No match. Try a shorter name.</p>'};
const taskList=(ms,extra)=>{const l=ms.flatMap(m=>m.tasks.map((t,i)=>({m,t,i}))).sort((a,b)=>a.t.done-b.t.done||(a.t.due||'9').localeCompare(b.t.due||'9'));
 return l.length?`<ul class="tasks">${l.map(({m,t,i})=>`<li class="${t.done?'done':late(t)?'late':''}"><input type="checkbox" id="tk-${m.id}-${i}" data-c="task" data-m="${m.id}" data-i="${i}" ${t.done?'checked':''}><label for="tk-${m.id}-${i}">${esc(t.t)}${ms.length>1?`<small>${esc(m.name)}</small>`:''}</label><span class="due">${late(t)?'Overdue, ':''}${fmt(t.due)}</span>${extra?extra(m,t,i):''}</li>`).join('')}</ul>`:'<p class="empty">No tasks yet.</p>'};
const taskForm=m=>`<form class="line" data-f="task" data-m="${m.id}"><input id="nt-${m.id}" name="t" required placeholder="New task" aria-label="New task"><input id="nd-${m.id}" name="due" type="date" aria-label="Due date"><button>Add task</button></form>`;
const noteForm=(m,l='note')=>`<form class="box" data-f="note" data-m="${m.id}"><input id="ns-${m.id}" name="s" required placeholder="Subject" aria-label="Subject"><textarea id="nx-${m.id}" name="x" required rows="2" placeholder="What happened, who said it, and the next step" aria-label="${l}"></textarea><button>Save ${l}</button></form>`;
const noteList=m=>m.notes.length?`<ul class="notes">${m.notes.map((n,i)=>`<li><b>${esc(n.s)}</b><span class="due">${fmt(n.d)}, ${esc(n.by)}</span><p>${esc(n.x)}</p>${btn('Delete','delNote',`data-m="${m.id}" data-i="${i}"`,'quiet')}</li>`).join('')}</ul>`:'<p class="empty">No notes yet.</p>';
const docForm=m=>`<form class="line" data-f="doc" data-m="${m.id}"><input id="dn-${m.id}" name="n" required placeholder="File name, such as Marriage certificate.pdf" aria-label="File name"><input id="df-${m.id}" name="f" placeholder="Folder" aria-label="Folder"><button>Log document</button></form>`;
const docBtn=(m,d)=>`<button type="button" class="doc" data-a="open" data-m="${m.id}" data-n="${esc(d[0])}">${esc(d[0])}</button>`;
// A mock document drawn from files.js: "Label: value" rows, "- " lists, "a | b" tables, anything else a paragraph.
const docBody=t=>{let h='',mode='';const shutM=()=>{h+=mode==='dl'?'</dl>':mode==='ul'?'</ul>':mode==='tb'?'</tbody></table></div>':'';mode=''},want=x=>{if(mode!==x){shutM();h+=x==='dl'?'<dl>':x==='ul'?'<ul>':'<div class="scroll"><table><tbody>';mode=x;return true}return false};
 for(const l of t.split('\n')){let r;if(l.startsWith('- ')){want('ul');h+=`<li>${esc(l.slice(2))}</li>`}
  else if(l.includes(' |')){const c=want('tb')?'th':'td';h+=`<tr>${l.split('|').map(x=>`<${c}>${esc(x.trim())}</${c}>`).join('')}</tr>`}
  else if((r=l.match(/^([^:.]{2,60}):(?: (.+))?$/))){if(r[2]){want('dl');h+=`<dt>${esc(r[1])}</dt><dd>${esc(r[2])}</dd>`}else{shutM();h+=`<h4>${esc(r[1])}</h4>`}}
  else{shutM();h+=`<p>${esc(l)}</p>`}}shutM();return h};
const paper=(m,name)=>{const f=FILES[m.id]?.[name];return f?`<article class="paper"><p class="mock">MOCK DOCUMENT. Fictional, for training only.</p><h2>${esc(f[0])}</h2>${docBody(f[1])}</article>`:''};
const docList=(m,extra)=>tbl(['File','Folder','Date',...(extra?[extra[0]]:[])],m.docs.map((d,i)=>row([docBtn(m,d),esc(d[1]),fmt(d[2]),...(extra?[extra[1](d,i)]:[])])));
const partyList=m=>tbl(['Role','Name','Details'],m.p.map(p=>row(p.map(esc))));
const partyForm=(m,l)=>`<form class="line" data-f="party" data-m="${m.id}"><input id="pr-${m.id}" name="r" required placeholder="Role, such as Expert witness" aria-label="Role"><input id="pn-${m.id}" name="n" required placeholder="Name" aria-label="Name"><button>Add ${l}</button></form>`;
const fieldGrid=(m,g)=>`<div class="fields">${m.f[g].map((r,i)=>`<label>${esc(r[0])}<input id="f-${m.id}-${Object.keys(m.f).indexOf(g)}-${i}" data-c="field" data-m="${m.id}" data-g="${esc(g)}" data-i="${i}" value="${esc(r[1])}" placeholder="Not entered"></label>`).join('')}</div>`;
const dateList=ms=>{const l=ms.flatMap(m=>m.dates.map(d=>({m,d}))).sort((a,b)=>a.d[0].localeCompare(b.d[0]));return tbl(['Date','Event',word()],l.map(({m,d})=>row([`<b>${fmt(d[0])}</b><small>${D(d[0]).toLocaleDateString('en-US',{weekday:'long'})}</small>`,esc(d[1]),link(m)])))};
const dateForm=m=>`<form class="line" data-f="date" data-m="${m.id}"><input id="ev-${m.id}" name="t" required placeholder="Event or deadline" aria-label="Event"><input id="ed-${m.id}" name="d" type="date" required aria-label="Date"><button>Add event</button></form>`;
const month=()=>{const [y,mo]=TODAY.split('-').map(Number),first=new Date(y,mo-1,1).getDay(),n=new Date(y,mo,0).getDate();const ev=S.m.flatMap(m=>m.dates.map(d=>({m,d})));let c='';for(let i=0;i<first;i++)c+='<div class="off"></div>';for(let k=1;k<=n;k++){const i=`${y}-${String(mo).padStart(2,'0')}-${String(k).padStart(2,'0')}`;c+=`<div class="${i===TODAY?'now':''}"><b>${k}</b>${ev.filter(e=>e.d[0]===i).map(e=>`<a href="#${SYS}-m-${e.m.id}">${esc(e.d[1])}</a>`).join('')}</div>`}
 return `<h3 class="mon">December 2026</h3><div class="cal"><i>Sun</i><i>Mon</i><i>Tue</i><i>Wed</i><i>Thu</i><i>Fri</i><i>Sat</i>${c}</div>`};
const timeList=ms=>{const l=ms.flatMap(m=>m.time.map(t=>({m,t})));return tbl(['Date','Work done',word(),'Who','Hours','Amount','Status'],l.map(({m,t})=>row([fmt(t.d),esc(t.x),link(m),esc(t.by),t.h.toFixed(1),money(t.h*t.r),t.b?'Billed':'Unbilled'])),'No time entries yet.')};
const timeForm=m=>`<form class="line" data-f="time" data-m="${m.id}"><input id="tx-${m.id}" name="x" required placeholder="Work done" aria-label="Work done"><input id="th-${m.id}" name="h" type="number" step="0.1" min="0.1" max="24" required placeholder="Hours" aria-label="Hours"><button>Add time entry</button></form>`;
const billList=ms=>{const l=ms.flatMap(m=>m.bills.map((b,i)=>({m,b,i})));return tbl(['Bill',word(),'Date','Amount','Status',''],l.map(({m,b,i})=>row([esc(b.no),link(m),fmt(b.d),money(b.amt),`<span class="chip">${b.st}</span>`,b.st==='Draft'?btn('Send to attorney','sendBill',`data-m="${m.id}" data-i="${i}"`):''])),'No bills yet. Bills are made from unbilled time.')};
const billBox=m=>`<p class="sum"><b>${money(unb(m))}</b> unbilled time ${unb(m)?btn('Create draft bill','bill',`data-m="${m.id}"`,'go'):''}</p>`+billList([m]);
const contacts=()=>{const l=S.m.flatMap(m=>m.p.map(p=>({m,p})));return `<div class="tools">${finder('Find a contact')}</div>`+tbl(['Name','Role',word()],l.map(({m,p})=>row([`<b>${esc(p[1])}</b><small>${esc(p[2])}</small>`,esc(p[0]),link(m)],p.join(' ')+m.name)))+'<p class="empty" id="none" hidden>No match.</p>'};
const stagePick=(m,l='Stage')=>`<label class="pick">${l}<select id="st-${m.id}" data-c="stage" data-m="${m.id}">${AREAS[m.area].stages.map((s,i)=>`<option value="${i}" ${i===m.stage?'selected':''}>${s[0]}</option>`).join('')}</select></label>`;
const details=m=>`<dl><dt>Client</dt><dd>${esc(m.client)}</dd><dt>Phone</dt><dd>${esc(m.phone)||'Not entered'}</dd><dt>Email</dt><dd>${esc(m.email)||'Not entered'}</dd><dt>Practice area</dt><dd>${AREAS[m.area].n}</dd><dt>Attorney</dt><dd>Atty. ${esc(AREAS[m.area].atty)}</dd><dt>Other side</dt><dd>${esc(m.opp)||'None'}</dd></dl>`;
const recent=(ms,n=6)=>{const l=ms.flatMap(m=>[...m.notes.map(x=>[x.d,'Note',x.s,m]),...m.time.map(x=>[x.d,'Time',x.x,m]),...m.docs.map(x=>[x[2],'Document',x[0],m])]).filter(x=>x[0]<=TODAY).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,n);return `<ul class="notes slim">${l.map(x=>`<li><b>${esc(x[2])}</b><span class="due">${x[1]}, ${fmt(x[0])}${ms.length>1?', '+esc(x[3].name):''}</span></li>`).join('')}</ul>`};
const soon=()=>{const t=S.m.flatMap(m=>m.tasks.map((t,i)=>({m,t,i}))).filter(x=>!x.t.done&&x.t.due<=TODAY);return t.length?`<ul class="tasks">${t.map(({m,t,i})=>`<li class="${late(t)?'late':''}"><input type="checkbox" id="sn-${m.id}-${i}" data-c="task" data-m="${m.id}" data-i="${i}"><label for="sn-${m.id}-${i}">${esc(t.t)}<small>${esc(m.name)}</small></label><span class="due">${late(t)?'Overdue':'Today'}</span></li>`).join('')}</ul>`:'<p class="empty">Nothing due today.</p>'};
const report=()=>{const h={};for(const m of S.m){const k=AREAS[m.area].n;h[k]=h[k]||[0,0,0];h[k][0]++;h[k][1]+=m.tasks.filter(t=>!t.done).length;h[k][2]+=m.time.reduce((a,t)=>a+t.h,0)}return tbl(['Practice area',word()+'s open','Open tasks','Hours logged'],Object.entries(h).map(([k,v])=>row([k,v[0],v[1],v[2].toFixed(1)])))};
const VIEWS={list:['',()=>''],tasks:['Tasks',()=>taskList(S.m)],cal:['Calendar',()=>month()+dateList(S.m)],contacts:['Contacts',contacts],time:['Time entries',()=>timeList(S.m)],bills:['Billing',()=>billList(S.m)],docs:['Documents',()=>`<div class="tools">${finder('Find a document')}</div>`+tbl(['File','Folder',word()],S.m.flatMap(m=>m.docs.map(d=>row([docBtn(m,d),esc(d[1]),link(m)],d[0]+m.name))))+'<p class="empty" id="none" hidden>No match.</p>'],reports:['Reports',report]};

// ---------- dialogs and actions ----------
const ask=h=>{const d=$('#lab-dlg');d.innerHTML=h;d.showModal()};
const shut=()=>$('#lab-dlg').close();
const newMatter=()=>ask(`<form class="form" data-f="matter"><h2>New ${word().toLowerCase()}</h2>
<label>Practice area<select id="nm-a" name="area">${Object.entries(AREAS).map(([k,a])=>`<option value="${k}">${a.n}</option>`).join('')}</select></label>
<label>Client name<input id="nm-c" name="client" required></label><label>Other side, if any<input id="nm-o" name="opp"></label>
<label>${word()} name<input id="nm-n" name="name" required placeholder="Such as Rivera, Purchase of 14 Oak Street"></label>
<label>Phone<input id="nm-p" name="phone"></label><label>Email<input id="nm-e" name="email" type="email"></label>
<div id="conf" class="conf">Type the names to check for conflicts.</div>
<footer>${btn('Cancel','shut')}<button class="go">Open ${word().toLowerCase()}</button></footer></form>`);
const words=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu,' ').split(/\s+/).filter(w=>w.length>2&&!['the','and','llc','inc','group','company','estate'].includes(w));
const conflict=q=>{const w=words(q);if(!w.length)return[];const out=[];for(const m of S.m)for(const n of new Set([m.client,m.opp,...m.p.map(p=>p[1])])){if(!n)continue;const k=words(n);const hit=w.filter(x=>k.includes(x)).length;if(hit===w.length&&hit===k.length)out.push(['Match',n,m]);else if(hit&&(k.includes(w.at(-1))||w[0]===k[0]&&w[0].length>5))out.push(['Similar name',n,m])}return out.slice(0,6)};
const addTasks=(m,l)=>l.forEach((t,i)=>m.tasks.push(task(t,plus(TODAY,i+1))));
const setStage=(m,i,tasks)=>{m.stage=i;const l=tasks||[];addTasks(m,l);m.notes.unshift(note(TODAY,'Moved to '+stage(m),l.length?l.length+' tasks added.':'No tasks added.','System'))};
const merge=(m,form)=>{const a=AREAS[m.area];const g=[['Firm',a.firm],['Attorney',a.atty],['Client',m.client],['Other side',m.opp],['Phone',m.phone],['Email',m.email],...Object.values(m.f).flat()];return `<article class="paper"><h2>${esc(form)}</h2><p>${esc(m.name)}</p>${g.map(([k,v])=>`<p><span>${esc(k)}</span>${v?`<b>${esc(v)}</b>`:'<mark>Missing: fill in on the file</mark>'}</p>`).join('')}<p>Training draft for attorney review. Not an official form.</p></article>`};
const A={
 open(d){const m=M(d.m),f=AREAS[m.area].forms.find(f=>d.n===f+' - draft.docx');ask(`<div class="form wide"><p class="due">${esc(d.n)}</p>${paper(m,d.n)||(f?merge(m,f):'<p>You logged this file by name only, so there is nothing to open.</p>')}<footer>${btn('Close','shut','','go')}</footer></div>`)},
 send(){sendScore(SYS)}, print(){window.print()},
 undo(){if(undo){undo();undo=null;$('#lab-toast').hidden=true;save();render()}},
 shut, newMatter,
 reset(){ask(`<div class="form"><h2>Start over?</h2><p>This puts back the original files and clears your practice in every replica on this browser.</p><footer>${btn('Keep my work','shut')}${btn('Start over','resetYes','','go')}</footer></div>`)},
 resetYes(){S=fresh();shut();done('','Original files are back')},
 delNote(d){const m=M(d.m),n=m.notes.splice(+d.i,1)[0];save();render();toast('Note deleted',()=>m.notes.splice(+d.i,0,n))},
 bill(d){const m=M(d.m),amt=unb(m),old=m.time.filter(t=>!t.b);if(!amt)return;old.forEach(t=>t.b=true);m.bills.push({no:'INV-'+m.no+'-'+(m.bills.length+1),d:TODAY,amt,st:'Draft'});done('bill','Draft bill created for '+money(amt),m,'Prepared draft bill')},
 sendBill(d){const m=M(d.m);m.bills[+d.i].st='With attorney';done('sendbill','Sent to the attorney for approval',m)},
 timer(d){if(S.timer){const m=M(S.timer.m),min=Math.max(1,Math.ceil((Date.now()-S.timer.t)/60000)),h=Math.ceil(min/6)/10;S.timer=null;save();render();ask(`<form class="form" data-f="timer" data-m="${m.id}"><h2>Save time entry</h2><p>${esc(m.name)}. ${min} min, rounded up to ${h.toFixed(1)} hours.</p><label>What did you do?<input id="tm-x" name="x" required placeholder="Such as Drafted letter to opposing counsel"></label><label>Hours<input id="tm-h" name="h" type="number" step="0.1" min="0.1" value="${h}" required></label><footer>${btn('Discard','shut')}<button class="go">Save entry</button></footer></form>`)}
  else{const id=d.m||R.id;if(!id)return toast('Open a '+word().toLowerCase()+' first, then start the timer');S.timer={m:id,t:Date.now()};save();render();toast('Timer started')}},
 step(d){const m=M(d.m),i=+d.i,s=AREAS[m.area].stages[i];ask(`<form class="form" data-f="step" data-m="${m.id}" data-i="${i}"><h2>Change step: ${s[0]}</h2><p>From ${esc(stage(m))}. Check what this step will create.</p><fieldset><legend>Tasks</legend>${s[1].map((t,k)=>`<label class="chk"><input type="checkbox" id="sp-${k}" name="t" value="${esc(t)}" checked>${esc(t)}</label>`).join('')||'None'}</fieldset><label>File note<textarea id="sp-n" name="note" rows="2" placeholder="Why the file is moving"></textarea></label><footer>${btn('Cancel','shut')}<button class="go">Change step</button></footer></form>`)},
 form(d){const m=M(d.m);ask(`<div class="form wide">${merge(m,d.n)}<footer>${btn('Close','shut')}${btn('Save to the file','saveForm',`data-m="${m.id}" data-n="${esc(d.n)}"`,'go')}</footer></div>`)},
 saveForm(d){const m=M(d.m);m.docs.unshift([d.n+' - draft.docx','Drafts',TODAY]);shut();done('form','Draft saved to the file',m,'Drafted '+d.n,{form:d.n})},
 sync(d){const m=M(d.m);AREAS.immigration.forms.slice(0,4).forEach((f,i)=>m.forms[f]=m.forms[f]||['Data sent','Data sent','Missing answers','Ready for review'][i]);done('sync','Client data sent to the forms app',m)},
 share(d){const m=M(d.m),x=m.docs[+d.i];x[3]=x[3]?0:1;done(x[3]?'share':'',x[3]?'Shared with the client':'No longer shared',m,'',{n:x[0]})},
 portal(d){const m=M(d.m);did('portal',m);save();render();ask(`<div class="form wide portal"><h2>${esc(m.client)}'s portal</h2><p>This is what the client sees. Nothing else on the file is visible.</p><h3>Documents</h3>${m.docs.filter(x=>x[3]).map(x=>`<p>${esc(x[0])}</p>`).join('')||'<p class="empty">No shared documents.</p>'}<h3>Messages</h3>${m.msgs.map(x=>`<p><b>${x.by==='client'?'Client':'Firm'}</b> ${esc(x.x)}</p>`).join('')||'<p class="empty">No messages.</p>'}<footer>${btn('Close client view','shut','','go')}</footer></div>`)},
 autoAll(){S.auto.forEach(a=>{const m=M(a.m);if(m)m.time.push(time(TODAY,a.x,Math.ceil(a.min/6)/10,m.rate))});const n=S.auto.length;S.auto=[];if(n)did('auto');save();render();toast(n+' captured activities turned into time entries')},
 autoDrop(d){const x=S.auto.splice(+d.i,1)[0];save();render();toast('Activity removed',()=>S.auto.splice(+d.i,0,x))},
 billTask(d){const m=M(d.m),t=m.tasks[+d.i];ask(`<form class="form" data-f="billtask" data-m="${m.id}" data-i="${d.i}"><h2>Bill this task</h2><label>Description<input id="bt-x" name="x" value="${esc(t.t)}" required></label><label>Hours<input id="bt-h" name="h" type="number" step="0.1" min="0.1" value="0.3" required></label><footer>${btn('Cancel','shut')}<button class="go">Create time entry</button></footer></form>`)},
 flow(d){const m=M(d.m);ask(`<form class="form" data-f="flow" data-m="${m.id}"><h2>Apply a workflow</h2><p>Pick a ${AREAS[m.area].n.toLowerCase()} template. Its tasks go on the ${word().toLowerCase()} one day apart.</p><label>Workflow<select id="wf" name="i">${AREAS[m.area].stages.map((s,i)=>s[1].length?`<option value="${i}" ${i===m.stage?'selected':''}>${s[0]} (${s[1].length} tasks)</option>`:'').join('')}</select></label><footer>${btn('Cancel','shut')}<button class="go">Apply workflow</button></footer></form>`)},
 untag(d){const m=M(d.m),t=m.tags.splice(+d.i,1)[0];save();render();toast('Tag removed',()=>m.tags.splice(+d.i,0,t))},
 chain(d){const m=M(d.m),c=AREAS[m.area].chain;ask(`<form class="form" data-f="chain" data-m="${m.id}"><h2>Start a deadline chain</h2><label>${c[0]}<input id="ch-d" name="d" type="date" required></label><div id="chp"><p>${c[1].map(x=>x[1]).join(', ')}.</p></div><p>Training rule only. The attorney confirms every deadline, holidays and court rules included.</p><footer>${btn('Cancel','shut')}<button class="go">Add to calendar</button></footer></form>`)}
};
const F={
 task(m,v){m.tasks.push(task(v.t,v.due));done('task','Task added',m,'Added task: '+v.t)},
 note(m,v){m.notes.unshift(note(TODAY,v.s,v.x,'You'));done('note','Saved to the file',m,v.s,v)},
 doc(m,v){m.docs.unshift([v.n,v.f||'General',TODAY]);done('doc','Document logged',m,'Filed '+v.n)},
 party(m,v){m.p.push([v.r,v.n,'']);const c=conflict(v.n).filter(x=>x[2]!==m);done('party',c.length?`Added. Conflict check: ${c[0][0].toLowerCase()} on ${c[0][2].name}`:'Added. No conflict match found',m,'',v)},
 date(m,v){m.dates.push([v.d,v.t]);done('date','Added to the calendar',m)},
 time(m,v){m.time.push(time(TODAY,v.x,+v.h,m.rate));done('time','Time entry added',m,'',v)},
 timer(m,v){m.time.push(time(TODAY,v.x,+v.h,m.rate));shut();done('timer','Time entry saved',m)},
 billtask(m,v,f){m.time.push(time(TODAY,v.x,+v.h,m.rate));m.tasks[+f.dataset.i].done=true;shut();done('billtask','Task done and billed',m)},
 step(m,v,f){const t=new FormData(f).getAll('t');setStage(m,+f.dataset.i,t);if(v.note)m.notes.unshift(note(TODAY,'Step change',v.note,'You'));shut();done('step','Step changed',m,'',{i:+f.dataset.i})},
 flow(m,v){const l=AREAS[m.area].stages[+v.i][1];addTasks(m,l);shut();done('flow',l.length+' tasks added',m,'',{i:+v.i})},
 tag(m,v){if(!m.tags.includes(v.t))m.tags.push(v.t);done('tag','Tag added',m,'',v)},
 chain(m,v){AREAS[m.area].chain[1].forEach(([n,t])=>m.dates.push([plus(v.d,n),t]));shut();done('chain','Deadline chain added',m,'',v)},
 msg(m,v){m.msgs.push({by:'firm',x:v.x,d:TODAY});done('msg','Message sent in the practice portal',m)},
 feed(m,v){const x=v.x,tag=/#[\w-]+/.test(x),at=x.match(/@(\w+)/);m.notes.unshift(note(TODAY,at?'Task for @'+at[1]:'Note',x,'You'));if(tag)did('hash',m);if(at){m.tasks.push({...task(x.replace(/@\w+\s*/,'').trim()||'Follow up',plus(TODAY,1)),who:at[1]});did('mention',m,{who:at[1]})}done('',at?'Posted, and a task was created for '+at[1]:'Posted to the feed',m)},
 matter(_,v){const id='n'+S.n,no='00'+S.n++;const o=mk(id,v.area,no,v.client,v.name,0,{phone:v.phone,email:v.email,opp:v.opp,desc:'New file.',f:{'Case details':AREAS[v.area].vit.map(k=>[k,''])},p:[['Client',v.client,''],...(v.opp?[['Opposing party',v.opp,'']]:[])],dates:[],tasks:AREAS[v.area].stages[0][1].map((t,i)=>task(t,plus(TODAY,i+1))),docs:[],notes:[note(TODAY,'File opened','Conflict check: '+(conflict(v.client).concat(conflict(v.opp)).map(c=>`${c[0].toLowerCase()} ${c[1]} (${c[2].name})`).join('; ')||'no match')+'.','System')],time:[]});S.m.push(o);shut();did('new');save();go(SYS,'m',id);toast(word()+' opened with its first tasks')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&b.closest('#lab'))A[b.dataset.a]?.(b.dataset);if(!e.target.closest('details.menu'))document.querySelectorAll('#lab details.menu[open]').forEach(d=>d.open=false)});
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset.f||!f.closest('#lab'))return;e.preventDefault();const v=Object.fromEntries(new FormData(f));for(const k in v)if(typeof v[k]==='string')v[k]=v[k].trim();if([...f.querySelectorAll('[required]')].some(i=>!i.value.trim()))return toast('Fill in the required boxes first');F[f.dataset.f](M(f.dataset.m),v,f)});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.c==='task'){const m=M(d.m);m.tasks[+d.i].done=t.checked;done(t.checked?'check':'',t.checked?'Task done':'Task reopened',m,'Completed task: '+m.tasks[+d.i].t)}
 if(d.c==='field'){const m=M(d.m);m.f[d.g][+d.i][1]=t.value;did('field',m,{f:m.f[d.g][+d.i][0],v:t.value.trim()});auto(m,'Updated '+m.f[d.g][+d.i][0]);save();count();toast('Saved')}
 if(d.c==='stage'){const m=M(d.m),i=+t.value,l=SYS==='filevine'?AREAS[m.area].stages[i][1]:[];setStage(m,i,l);done('stage',l.length?`Phase changed. The taskflow added ${l.length} tasks`:'Moved to '+stage(m),m,'',{i})}
 if(t.id==='sysPick')go(t.value);
 if(t.id==='areaPick')filter()});
// (the count in the strip, without redrawing the page under someone who is typing)
const count=()=>{const e=$('#lab .drill>summary');if(e)e.textContent=`Practice: ${(S.did[SYS]||[]).length} of ${SYSTEMS[SYS].do.length} done`};
const filter=()=>{const q=($('#find')?.value||'').toLowerCase().trim(),a=$('#areaPick')?.value||'';let n=0;document.querySelectorAll('[data-q]').forEach(r=>{const ok=r.dataset.q.includes(q)&&(!a||r.dataset.q.includes(' '+a+' ')||r.dataset.q.endsWith(' '+a));r.hidden=!ok;n+=ok});const z=$('#none');if(z)z.hidden=n>0};
document.addEventListener('input',e=>{if(e.target.id==='find')filter();
 if(['nm-c','nm-o'].includes(e.target.id)){const h=[...conflict($('#nm-c').value),...conflict($('#nm-o').value)];$('#conf').innerHTML=h.length?`<b>Send to the attorney before opening:</b><ul>${h.map(c=>`<li>${c[0]}: ${esc(c[1])}, on ${esc(c[2].name)}</li>`).join('')}</ul>`:'No conflict match found.'}
 if(e.target.id==='ch-d'&&e.target.value){const m=M(e.target.form.dataset.m);$('#chp').innerHTML=`<ul>${AREAS[m.area].chain[1].map(([n,t])=>{const d=plus(e.target.value,n),w=D(d).getDay();return `<li><b>${fmt(d)}</b> ${t}${w%6===0?' (falls on a weekend)':''}</li>`}).join('')}</ul>`}});

// ---------- the seven replicas ----------
const TAB={
 notes:m=>panel('Notes',noteForm(m)+noteList(m)),tasks:m=>panel('Tasks',taskForm(m)+taskList([m])),docs:m=>panel('Documents',docForm(m)+docList(m)),
 cal:m=>panel('Calendar',dateForm(m)+dateList([m])),time:m=>panel('Time',timeForm(m)+timeList([m])),bills:m=>panel('Bills',billBox(m)),
 contacts:m=>panel('Contacts',partyForm(m,'contact')+partyList(m)),fields:m=>Object.keys(m.f).map(g=>panel(esc(g),fieldGrid(m,g))).join('')};
const tabs=(m,l,cur)=>`<nav class="tabs" aria-label="${word()} tabs">${l.map(([k,n])=>`<a href="#${SYS}-m-${m.id}-${k}" ${k===cur?'aria-current="page"':''}>${n}</a>`).join('')}</nav>`;
const timerBtn=()=>S.timer?btn('Stop timer','timer','','timer on'):btn('Start timer','timer','','timer');
const timerNote=()=>S.timer?`<span class="run">Timing ${esc(M(S.timer.m)?.name)}</span>`:'';
const menu=(l,items)=>`<details class="menu"><summary>${l}</summary><div>${items}</div></details>`;
const quick=()=>{const id=R.id||S.m[0].id;return btn(word(),'newMatter')+`<a href="#${SYS}-m-${id}-tasks">Task</a><a href="#${SYS}-m-${id}-notes">Note</a><a href="#${SYS}-m-${id}-time">Time entry</a>`};
const SYSTEMS={
clio:{n:'Clio',word:'Matter',fit:['family','estate'],best:'Family law, estate planning, general practice',sig:'Matter dashboard, timer and stage board',
 how:'Left menu for everything in the firm. Each matter opens on a dashboard of money, details and contacts. Immigration matters hand client data to a separate forms app, because the forms are not built in.',
 do:[["timer","Open Marriage of Castellanos, start the timer, stop it and save the entry","castellanos"],
  ["note","On the same matter, open Ana’s email of December 3 and write a note with her questions for the attorney","castellanos"],
  ["stage","On the Stages board, move Ember & Tide to Open","embertide",x=>x.i===1],
  ["bill","Create a draft bill on Coastline v. Halvorsen Brewing","halvorsen"],
  ["sync","On Okafor Family Petitions, send the client data to the forms app","okafor"]],
 nav:[['home','Dashboard'],['cal','Calendar'],['tasks','Tasks'],['list','Matters'],['board','Stages'],['contacts','Contacts'],['time','Activities'],['bills','Billing'],['docs','Documents'],['reports','Reports']],
 cols:['no','name','client','area','stage','next'],
 home:()=>`<div class="two">${panel('Due now',soon())}${panel('Recent activity',recent(S.m))}</div>${panel('Upcoming dates',dateList(S.m))}`,
 board:()=>{const a=R.id&&AREAS[R.id]?R.id:'business';return `<nav class="tabs">${Object.entries(AREAS).map(([k,x])=>`<a href="#clio-board-${k}" ${k===a?'aria-current="page"':''}>${x.n}</a>`).join('')}</nav><div class="board">${AREAS[a].stages.map((s,i)=>`<section><h3>${s[0]}</h3>${S.m.filter(m=>m.area===a&&m.stage===i).map(m=>`<article>${link(m)}<small>${esc(m.client)}</small>${stagePick(m,'Move to')}</article>`).join('')||'<p class="empty">No matters</p>'}</section>`).join('')}</div>`},
 tabs:[['dash','Dashboard'],['fields','Custom fields'],['time','Activities'],['cal','Calendar'],['notes','Notes'],['docs','Documents'],['tasks','Tasks'],['bills','Bills']],
 dash:m=>`<div class="figs"><div><span>Work in progress</span><b>${money(unb(m))}</b></div><div><span>Outstanding balance</span><b>${money(owed(m))}</b></div><div><span>Matter trust funds</span><b>${money(m.trust)}</b></div></div><div class="two">${panel('Details',`<p>${esc(m.desc)}</p>`+details(m)+stagePick(m,'Matter stage'))}${panel('Contacts',partyList(m))}</div>${m.area==='immigration'?panel('Forms app',`<p>Immigration forms live in a connected app. Send the client data across, then track each form here.</p>${tbl(['Form','Status'],Object.entries(m.forms).map(([k,v])=>row([esc(k),`<span class="chip">${v}</span>`])),'Nothing sent yet.')}${btn('Send client data','sync',`data-m="${m.id}"`,'go')}`):''}<div class="two">${panel('Tasks',taskList([m]))}${panel('Recent activity',recent([m]))}</div>`,
 shell:(h,b)=>`<div class="side"><nav class="rail">${h.nav}</nav><div class="col"><header class="top">${h.search}<span class="sp"></span>${timerNote()}${timerBtn()}${menu('Create new',quick())}</header><main>${b}</main></div></div>`},
actionstep:{n:'Actionstep',word:'Matter',fit:['immigration','family','business'],best:'Immigration, family and commercial work at mid-sized firms',sig:'Step-by-step workflow that creates the tasks',
 how:'Each matter type has a workflow across the top of the file. Changing step opens a screen that lists the tasks it will create. Facts sit in data collections, and people are participants.',
 do:[["step","On Whitfield and Ferreira, change the step to Filed, receipt pending","ferreira",x=>x.i===3],
  ["party","Add an interpreter as a participant on that matter","ferreira",x=>/interpret/i.test(x.r)],
  ["field","Open the practice receipt notice and enter its receipt number in the data collection","ferreira",x=>/receipt/i.test(x.f)&&x.v.replace(/\W/g,'').toUpperCase()==='IOE0999777310'],
  ["note","Write a file note about the filing","ferreira"],
  ["time","Record 0.4 hours on the matter","ferreira",x=>+x.h===0.4]],
 nav:[['home','Home'],['list','Matters'],['contacts','Contacts'],['cal','Calendar'],['tasks','Tasks'],['time','Time entries'],['bills','Billing'],['reports','Reports']],
 cols:['no','name','area','stage','client','atty'],
 home:()=>`<div class="two">${panel('My tasks',soon())}${panel('Matters by practice area',report())}</div>`,
 tabs:[['dash','Overview'],['contacts','Participants'],['fields','Data collections'],['notes','File notes'],['docs','Documents'],['tasks','Tasks'],['cal','Calendar'],['time','Time'],['bills','Billing']],
 ribbon:m=>`<ol class="ribbon">${AREAS[m.area].stages.map((s,i)=>`<li class="${i<m.stage?'past':i===m.stage?'now':''}">${btn(s[0],'step',`data-m="${m.id}" data-i="${i}" ${i===m.stage?'disabled aria-current="step"':''}`)}</li>`).join('')}</ol>`,
 dash:m=>`<div class="two">${panel('Matter summary',`<p>${esc(m.desc)}</p>`+details(m),m.stage<AREAS[m.area].stages.length-1?btn('Change step','step',`data-m="${m.id}" data-i="${m.stage+1}"`,'go'):'')}${panel('Tasks at this step',taskList([m]))}</div><div class="two">${panel('Participants',partyList(m))}${panel('Latest file notes',recent([m]))}</div>`,
 contacts:m=>panel('Participants',partyForm(m,'participant')+partyList(m)),notes:m=>panel('File notes',noteForm(m,'file note')+noteList(m)),
 shell:(h,b)=>`<header class="top"><nav class="rail flat">${h.nav}</nav>${menu('Create',quick())}</header><main>${b}</main>`},
leap:{n:'LEAP',word:'Matter',fit:['realestate','family','estate'],best:'Conveyancing, family law and general litigation',sig:'Forms that fill themselves from the matter',
 how:'The matter opens on Details and Correspondence: cards for people and tables for facts on the left, the document register on the right. Forms and precedents pull from those tables, so a blank field shows up as a gap in the form.',
 do:[["field","On the Delgado sale, find the payoff amount in the Harborline statement and enter it in the Escrow and title table","delgado",x=>/payoff/i.test(x.f)&&/187,?412/.test(x.v)],
  ["party","Add a card for the buyers’ agent","delgado",x=>/agent/i.test(x.r)],
  ["form","Open the Grant Deed form, check for missing fields and save the draft","delgado",x=>x.form==='Grant Deed'],
  ["note","Read Rosa’s email and record a file note about the chandelier","delgado",x=>/chandelier/i.test(x.s+' '+x.x)],
  ["time","Add 0.3 hours to the matter","delgado",x=>+x.h===0.3]],
 nav:[['list','Matters'],['contacts','Cards'],['cal','Calendar'],['tasks','Tasks'],['time','Time and fees'],['bills','Office accounting'],['reports','Reports']],
 cols:['no','client','name','area','atty','stage'],
 tabs:[['dash','Details and correspondence'],['forms','Forms and precedents'],['time','Time and fees'],['bills','Accounting'],['tasks','Tasks'],['cal','Critical dates']],
 dash:m=>`<div class="leap"><aside><h3>Matter details</h3><details open><summary>Summary</summary><p>${esc(m.desc)}</p>${details(m)}${stagePick(m,'Matter status')}</details><details open><summary>Cards (${m.p.length})</summary>${m.p.map(p=>`<p class="card"><b>${esc(p[1])}</b><small>${esc([p[0],p[2]].filter(Boolean).join(', '))}</small></p>`).join('')}${partyForm(m,'card')}</details>${Object.keys(m.f).map(g=>`<details open><summary>${esc(g)}</summary>${fieldGrid(m,g)}</details>`).join('')}</aside><div>${panel('Correspondence and documents',docForm(m)+docList(m),`<a class="go" href="#leap-m-${m.id}-forms">New document</a>`)}${panel('File notes',noteForm(m,'file note')+noteList(m))}</div></div>`,
 forms:m=>panel(AREAS[m.area].n+' forms and precedents',`<p>Pick one to see it filled from this matter.</p><div class="pickers">${AREAS[m.area].forms.map(f=>btn(f,'form',`data-m="${m.id}" data-n="${esc(f)}"`)).join('')}</div>`),
 bills:m=>`<div class="figs"><div><span>Trust balance</span><b>${money(m.trust)}</b></div><div><span>Unbilled time</span><b>${money(unb(m))}</b></div><div><span>Billed</span><b>${money(m.bills.reduce((a,b)=>a+b.amt,0))}</b></div></div>`+panel('Office accounting',billBox(m)),
 shell:(h,b)=>`<header class="top"><nav class="rail flat">${h.nav}</nav>${btn('New matter','newMatter','','go')}</header><main>${b}</main>`},
filevine:{n:'Filevine',word:'Project',fit:['masstort','immigration','family'],best:'High-volume firms: personal injury, mass tort, immigration, family',sig:'Activity feed with hashtags, taskflows and deadline chains',
 how:'A matter is a project. Sections run down the left, vitals sit across the top, and everything the team does lands in one feed. Changing the phase fires a taskflow, and one date can fill in a chain of deadlines.',
 do:[["hash","On the Prescott project, post an update with a hashtag, such as #records","prescott"],
  ["mention","Assign work in the feed by typing @Marcus and the task","prescott",x=>/^marcus$/i.test(x.who)],
  ["stage","Change the phase to Discovery or bellwether and see the taskflow add tasks","prescott",x=>x.i===4],
  ["chain","Start a deadline chain from the date the case was filed. The date is in the file","prescott",x=>x.d==='2026-11-09'],
  ["field","Read the Coastal Drug history and fill in Pharmacy history: the store, and the first and last year searched","prescott",x=>/pharmacy/i.test(x.f)&&/coastal/i.test(x.v)&&/2016/.test(x.v)&&/2022/.test(x.v)]],
 nav:[['list','Projects'],['tasks','Tasks'],['cal','Deadlines'],['contacts','Contacts'],['docs','Docs'],['reports','Reports']],
 cols:['name','client','area','stage','tags','next'],
 tabs:m=>[['dash','Activity'],['docs','Docs'],...Object.keys(m.f).map((g,i)=>['s'+i,g]),['contacts','Parties'],['cal','Deadlines'],['tasks','Tasks'],['time','Time']],
 vitals:m=>`<dl class="vitals">${AREAS[m.area].vit.map(k=>`<div><dt>${k}</dt><dd>${esc(val(m,k))||'Not entered'}</dd></div>`).join('')}<div><dt>Next deadline</dt><dd>${fmt(m.dates.filter(d=>d[0]>=TODAY).sort()[0]?.[0])}</dd></div></dl>`,
 dash:m=>`<form class="box" data-f="feed" data-m="${m.id}"><textarea id="feed-${m.id}" name="x" rows="3" required placeholder="Post an update. Use #tag to label it, or @name to assign a task." aria-label="Post an update"></textarea><button class="go">Post</button></form><ul class="feed">${m.notes.map(n=>`<li><b>${esc(n.by)}</b><span class="due">${fmt(n.d)}, ${esc(n.s)}</span><p>${esc(n.x).replace(/(^|\s)([#@][\w-]+)/g,'$1<span class="tag">$2</span>')}</p></li>`).join('')}</ul>`,
 cal:m=>panel('Deadlines',dateForm(m)+dateList([m]),btn('Start a deadline chain','chain',`data-m="${m.id}"`,'go')),
 contacts:m=>panel('Parties',partyForm(m,'party')+partyList(m)),
 shell:(h,b)=>`<header class="top"><nav class="rail flat">${h.nav}</nav>${btn('New project','newMatter','','go')}</header>${b}`},
mycase:{n:'MyCase',word:'Case',fit:['family','business'],best:'Solo and small firms: family law, criminal defense, civil litigation',sig:'Client portal: share, message, see what they see',
 how:'The case page keeps the stage and client on the left and tabs on the right. The working habit to learn is the portal: choose what to share, message the client there, and check their view.',
 do:[["share","On Marriage of Castellanos, share the filed petition with the client","castellanos",x=>/petition/i.test(x.n)],
  ["msg","Answer Ana’s account question in Messages without giving legal advice","castellanos"],
  ["portal","Open the client view and check what Ana can see","castellanos"],
  ["stage","Change the case stage to Disclosure and discovery from the left panel","castellanos",x=>x.i===3],
  ["bill","Create a draft bill for the case","castellanos"]],
 nav:[['home','Home'],['cal','Calendar'],['tasks','Tasks'],['contacts','Contacts'],['list','Cases'],['docs','Documents'],['bills','Billing'],['reports','Reports']],
 cols:['name','no','client','area','stage','next'],
 home:()=>`<div class="two">${panel('Today',soon())}${panel('Recent activity',recent(S.m))}</div>`,
 tabs:[['dash','Case info'],['msgs','Messages'],['docs','Documents'],['cal','Calendar'],['tasks','Tasks'],['notes','Notes'],['bills','Time and billing']],
 left:m=>`<aside class="info">${stagePick(m,'Case stage')}${details(m)}${btn('View as client','portal',`data-m="${m.id}"`)}</aside>`,
 dash:m=>panel('About this case',`<p>${esc(m.desc)}</p>`+partyList(m))+TAB.fields(m),
 msgs:m=>panel('Messages with '+esc(m.client),`<ul class="chat">${m.msgs.map(x=>`<li class="${x.by}"><p>${esc(x.x)}</p><span class="due">${x.by==='client'?esc(m.client):'You'}, ${fmt(x.d)}</span></li>`).join('')||'<li class="empty">No messages yet.</li>'}</ul><form class="box" data-f="msg" data-m="${m.id}"><textarea id="mg-${m.id}" name="x" rows="2" required placeholder="Write to the client" aria-label="Message"></textarea><button class="go">Send</button></form>`),
 docs:m=>panel('Documents',docForm(m)+docList(m,['Client can see it',(d,i)=>btn(d[3]?'Shared':'Share','share',`data-m="${m.id}" data-i="${i}" aria-pressed="${!!d[3]}"`,d[3]?'on':'')])),
 bills:m=>panel('Time',timeForm(m)+timeList([m]))+panel('Invoices',billBox(m)),
 shell:(h,b)=>`<div class="side"><nav class="rail">${h.nav}</nav><div class="col"><header class="top">${h.search}<span class="sp"></span>${timerNote()}${timerBtn()}${menu('Add item',quick())}</header><main>${b}</main></div></div>`},
smokeball:{n:'Smokeball',word:'Matter',fit:['estate','realestate','family'],best:'Solo and small firms with heavy document drafting',sig:'Automatic time capture and a forms library',
 how:'Work first, bill later. The system records each thing you do on a matter as an activity. At the end of the day you review the list, drop what is not billable and turn the rest into time entries.',
 do:[["form","On Abernathy Family Trust, draft a Pour-Over Will from the library","abernathy",x=>x.form==='Pour-Over Will'],
  ["note","Write a memo about confirming the notary and witnesses","abernathy"],
  ["check","Finish one task on the matter","abernathy"],
  ["auto","Open Activity, review what was captured and create the time entries",""],
  ["stage","Move the matter to Signing","abernathy",x=>x.i===3]],
 nav:[['list','Matters'],['activity','Activity'],['contacts','Contacts'],['tasks','Tasks'],['cal','Calendar'],['time','Time entries'],['bills','Billing'],['reports','Reports']],
 cols:['no','client','name','area','stage','unb'],
 activity:()=>panel('Captured today',`<p>Each line is something you did in this replica. The time is what really passed, with a one-minute minimum.</p>${tbl(['Matter','Activity','Minutes','Billable time',''],S.auto.map((a,i)=>row([esc(M(a.m)?.name),esc(a.x),a.min,(Math.ceil(a.min/6)/10).toFixed(1)+' h',btn('Not billable','autoDrop',`data-i="${i}"`)])),'Nothing captured yet. Work on a matter, then come back.')}`,S.auto.length?btn('Create time entries','autoAll','','go'):''),
 tabs:[['dash','Matter'],['docs','Files'],['forms','Forms library'],['notes','Memos'],['tasks','Tasks'],['cal','Events'],['time','Time']],
 ribbon:m=>`<div class="tools ribtools">${btn(AREAS[m.area].forms[0],'form',`data-m="${m.id}" data-n="${esc(AREAS[m.area].forms[0])}"`)}<a href="#smokeball-m-${m.id}-notes">New memo</a><a href="#smokeball-m-${m.id}-tasks">New task</a><a href="#smokeball-m-${m.id}-cal">New event</a><span class="cap">${S.auto.filter(a=>a.m===m.id).length} activities captured</span></div>`,
 dash:m=>`<div class="two">${panel('Matter details',`<p>${esc(m.desc)}</p>`+details(m)+stagePick(m))}${panel('Contacts',partyForm(m,'contact')+partyList(m))}</div>${TAB.fields(m)}`,
 forms:m=>panel(AREAS[m.area].n+' library',`<div class="pickers">${AREAS[m.area].forms.map(f=>btn(f,'form',`data-m="${m.id}" data-n="${esc(f)}"`)).join('')}</div>`),
 notes:m=>panel('Memos',noteForm(m,'memo')+noteList(m)),docs:m=>panel('Files',docForm(m)+docList(m)),
 shell:(h,b)=>`<div class="side"><nav class="rail">${h.nav}</nav><div class="col"><header class="top">${h.search}<span class="sp"></span>${btn('New matter','newMatter','','go')}</header><main>${b}</main></div></div>`},
practicepanther:{n:'PracticePanther',word:'Matter',fit:['family','business'],best:'Solo and small firms: family law, criminal defense, civil litigation',sig:'Tags, workflow templates and tasks billed in one step',
 how:'Everything hangs off the top menu and one New button. Tags group matters across practice areas, workflow templates add a set of tasks at once, and a finished task can go straight to a time entry.',
 do:[["tag","Tag Coastline v. Halvorsen Brewing with “Answer due”","halvorsen",x=>/^answer due$/i.test(x.t)],
  ["flow","Apply the Drafting or pleadings workflow to it","halvorsen",x=>x.i===2],
  ["billtask","Finish a task on it and bill it in one step","halvorsen"],
  ["note","Log a call with Ingrid as a note","halvorsen"],
  ["bill","Create the draft invoice","halvorsen"]],
 nav:[['home','Home'],['cal','Calendar'],['contacts','Contacts'],['list','Matters'],['tasks','Tasks'],['time','Time entries'],['bills','Invoices'],['reports','Reports']],
 cols:['name','client','area','tags','stage','unb'],
 home:()=>`<div class="figs"><div><span>Open matters</span><b>${S.m.length}</b></div><div><span>Overdue tasks</span><b>${S.m.flatMap(m=>m.tasks).filter(late).length}</b></div><div><span>Unbilled time</span><b>${money(S.m.reduce((a,m)=>a+unb(m),0))}</b></div></div><div class="two">${panel('Due now',soon())}${panel('Recent activity',recent(S.m))}</div>`,
 tabs:[['dash','Overview'],['tasks','Tasks'],['cal','Events'],['notes','Notes'],['docs','Files'],['time','Time entries'],['bills','Invoices'],['fields','Custom fields']],
 dash:m=>`${panel('Tags',`<p>${m.tags.map((t,i)=>`<span class="tag">${esc(t)} ${btn('Remove','untag',`data-m="${m.id}" data-i="${i}" aria-label="Remove tag ${esc(t)}"`)}</span>`).join(' ')||'No tags yet.'}</p><form class="line" data-f="tag" data-m="${m.id}"><input id="tg-${m.id}" name="t" required placeholder="New tag" aria-label="New tag"><button>Add tag</button></form>`)}<div class="two">${panel('Matter',`<p>${esc(m.desc)}</p>`+details(m)+stagePick(m,'Status'))}${panel('Tasks',SYSTEMS.practicepanther.tl(m),btn('Apply workflow','flow',`data-m="${m.id}"`,'go'))}</div>${panel('Contacts',partyList(m))}`,
 tl:m=>taskList([m],(m,t,i)=>t.done?'':btn('Bill it','billTask',`data-m="${m.id}" data-i="${i}"`)),
 tasks:m=>panel('Tasks',taskForm(m)+SYSTEMS.practicepanther.tl(m),btn('Apply workflow','flow',`data-m="${m.id}"`,'go')),
 shell:(h,b)=>`<header class="top"><nav class="rail flat">${h.nav}</nav><span class="sp"></span>${timerNote()}${timerBtn()}${menu('New',quick())}</header><main>${b}</main>`}
};
const strip=()=>{const s=SYSTEMS[SYS],n=(S.did[SYS]||[]).length;return `<div class="strip"><a href="#start">All systems</a><select id="sysPick" aria-label="Switch system">${Object.entries(SYSTEMS).map(([k,x])=>`<option value="${k}" ${k===SYS?'selected':''}>${x.n}-style</option>`).join('')}</select><span class="disc">Training replica, not the real product. Training date ${fmt(TODAY)}.</span><details class="menu drill"><summary>Practice: ${n} of ${s.do.length} done</summary><div><p>${s.how}</p><ol>${s.do.map(([k,t])=>`<li class="${(S.did[SYS]||[]).includes(k)?'ok':''}">${t}</li>`).join('')}</ol>${btn('Send my score','send','','go')}<p>${S.sent[SYS]!=null?`Saved to your account: ${S.sent[SYS]}%.`:'Your score saves on its own when every task is done. Send it early if you have to stop.'}</p>${btn('Start over','reset')}</div></details></div>`};
const start=()=>`<div class="start"><header><h1>CMS Practice Lab</h1><p>Seven practice replicas of case management systems many law firms use. All seven open the same ten mock case files, so you can learn one matter and work it in every system.</p></header>
<div class="cards">${Object.entries(SYSTEMS).map(([k,s])=>`<a class="sys" data-k="${k}" href="#${k}"><span class="mini" aria-hidden="true"><i></i><i></i><i></i><i></i></span><h2>${s.n}-style</h2><p>${s.sig}</p><p class="fit">${s.best}</p><b>${(S.did[k]||[]).length} of ${s.do.length} practice tasks done</b></a>`).join('')}</div>
<section class="files"><h2>Mock case files</h2>${tbl(['Matter','Practice area','Attorney','Case file','Good first system'],S.m.map(m=>{const k=Object.keys(SYSTEMS).find(k=>SYSTEMS[k].do.some(x=>x[1].includes(m.name.split(',')[0])))||Object.keys(SYSTEMS).find(k=>SYSTEMS[k].fit.includes(m.area))||'clio';return row([`<b>${esc(m.name)}</b>`,AREAS[m.area].n,'Atty. '+esc(AREAS[m.area].atty),FILES[m.id]?`<a href="#file-${m.id}">Read all ${Object.keys(FILES[m.id]).length} documents</a>`:'Your own file',`<a href="#${k}-m-${m.id}">${SYSTEMS[k].n}-style</a>`])}))}</section>
<footer><p>Built for Legal Support Help training. Clio, Actionstep, LEAP, Filevine, MyCase, Smokeball and PracticePanther are trademarks of their owners, who have no part in this lab. Layouts are simplified and real accounts will differ. Use only made-up information here. Your work stays in this browser; your scores are saved to your account.</p>${btn('Start over','reset')}</footer></div>`;
// The whole mock case file on one page, to read or print.
const caseFile=m=>`<div class="filepage"><nav class="fbar"><a href="#start">All systems and files</a>${btn('Print or save as PDF','print','','go')}</nav><header><p>${m.no}, ${AREAS[m.area].n}, ${esc(AREAS[m.area].firm)}</p><h1>${esc(m.name)}</h1><p>${esc(m.desc)}</p></header>${Object.keys(FILES[m.id]).map(n=>`<h3>${esc(n)}</h3>${paper(m,n)}`).join('')}</div>`;
function render(){
 const p=(location.hash.slice(1)||'start').split('-');SYS=SYSTEMS[p[0]]?p[0]:null;$('#lab-sys').dataset.sys=SYS||'start';
 if(!SYS){R={};const c=p[0]==='file'&&FILES[p[1]]&&SEED.find(m=>m.id===p[1]);$('#lab-app').innerHTML=c?caseFile(c):start();document.title=c?c.name+' case file':'CMS Practice Lab';return}
 const s=SYSTEMS[SYS];let v=p[1]||s.nav[0][0];R={v,id:p[2],tab:p[3]};const m=v==='m'?M(p[2]):null;if(v==='m'&&!m){v='list';R={v}}
 const h={nav:s.nav.map(([k,n])=>`<a href="#${SYS}-${k}" ${k===v||(m&&k==='list')?'aria-current="page"':''}>${n}</a>`).join(''),search:`<form data-f="jump" class="jump"><input id="jump" name="q" list="ml" placeholder="Go to a ${s.word.toLowerCase()}" aria-label="Go to a ${s.word.toLowerCase()}"><datalist id="ml">${S.m.map(m=>`<option value="${esc(m.name)}">`).join('')}</datalist></form>`};
 let b;
 if(m){const l=typeof s.tabs==='function'?s.tabs(m):s.tabs,t=l.some(x=>x[0]===R.tab)?R.tab:l.find(x=>x[0]===R.tab)?.[0]||l[0][0];R.tab=t;
  const sec=/^s\d$/.test(t)?panel(esc(Object.keys(m.f)[+t[1]]),fieldGrid(m,Object.keys(m.f)[+t[1]])):(s[t]||TAB[t])(m);
  const head=`<header class="mh"><p>${m.no}, ${AREAS[m.area].n}</p><h1>${esc(m.name)}</h1></header>`;
  b=SYS==='filevine'?`<div class="fv"><nav class="secs" aria-label="Project sections">${l.map(([k,n])=>`<a href="#filevine-m-${m.id}-${k}" ${k===t?'aria-current="page"':''}>${n}</a>`).join('')}</nav><main><div class="fvh">${head}${stagePick(m,'Phase')}</div>${s.vitals(m)}${sec}</main></div>`
   :SYS==='mycase'?`${head}<div class="mc">${s.left(m)}<div>${tabs(m,l,t)}${sec}</div></div>`
   :`${head}${s.ribbon?s.ribbon(m):''}${tabs(m,l,t)}${sec}`}
 else{const name=s.nav.find(x=>x[0]===v)?.[1]||'Matters';const own=['home','board','activity'].includes(v)&&s[v],body=v==='list'||!(own||VIEWS[v])?matterList(s.cols):(own||VIEWS[v][1])();
  b=`<header class="mh row"><h1>${name}</h1>${v==='list'?btn('New '+s.word.toLowerCase(),'newMatter','','go'):''}</header>${body}`;if(SYS==='filevine')b=`<main>${b}</main>`}
 $('#lab-app').innerHTML=strip()+`<div class="appw">${s.shell(h,b)}</div>`;document.title=s.n+'-style practice'}
F.jump=(_,v)=>{const q=v.q.toLowerCase();const m=S.m.find(m=>m.name.toLowerCase()===q)||S.m.find(m=>(m.name+m.client+m.no).toLowerCase().includes(q));m&&q?go(SYS,'m',m.id):toast('No match for that name')};
addEventListener('hashchange',()=>{mark=Date.now();const d=$('#lab-dlg');if(d.open)d.close();render();scrollTo(0,0)});
// Who is signed in decides whose work this is, so ask before the first render (Sim.restore, as every Elev8 page does).
(async()=>{const me=await Sim.restore();document.getElementById('topbar').innerHTML=Sim.topbar('cms-lab');Sim.label('CMS Practice Lab');if(me&&me.username)KEY+=':'+String(me.username).toLowerCase();load();render()})();
window.CMSLab={SYSTEMS,get state(){return S}};   // (read by .github/scripts/cms-lab.cjs)
})();
