// LSH Devbox: the client paths, practice tasks that cross systems (Sandy, December 2026). Each path follows one made-up client from the first call through
// four systems. Each step looks at the work itself, so what the trainee did in one system is there in the next. Nothing is added to any prototype until the
// trainee starts a path. A path's finished steps sit in S.did[key] and its score in S.sent[key], beside the prototypes' own; S[key] says that it is started,
// and S.pathOn which one the bar shows. This file holds the engine and the injury path; path-family.js holds the family law path, path-mass.js the mass tort one.
window.CMS_PATHS=window.CMS_PATHS||[];
window.CMS_PATHS.unshift((H,U)=>{
const {btn,go,render,save,toast,A,TODAY,us}=H,KEY='path',NAME='Beatrix Lindgren',LEAD='pl1',DOB='1950-07-07',DOI='2026-10-30',MID='0TR1AA1AA09',HOSP='Arlington Regional Medical Center',AGREE='Engagement agreement, contingency fee',POR='Beneficiary Proof of Representation';
const S=()=>H.S,same=(a,b)=>String(a||'').replace(/[^a-z0-9]/gi,'').toUpperCase()===b;
// ---------- the client's things in each system (undefined until they exist) ----------
const lead=()=>U.lead(LEAD),matter=()=>U.matter(LEAD),inj=()=>matter()?.ij||{},arl=()=>(inj().med||[]).find(r=>/arlington/i.test(r.prov)&&r.first===DOI);
const reqs=()=>(S().site?.request?.r||[]).filter(r=>r.name===NAME),good=r=>r.p==='arl'&&r.dob===DOB&&r.type==='Medical Records'&&r.s===DOI&&r.e===DOI&&['nw','bn','ok'].includes(r.st);
const cases=()=>Object.values(S().site?.recovery?.c||{}).filter(c=>c.rep&&c.mid===MID),fine=c=>c.type==='Liability Insurance'&&c.doi===DOI&&c.dx.join()==='S39.012A',mine=()=>cases().find(fine);
const FORM=['Phone intake',[['Taken by','Front desk, 12/07/2026'],['Name',NAME],['Date of birth',us(DOB)],['Date of accident',us(DOI)],['Type of accident','Auto accident. Passenger in a ride-share'],['Other driver','Gareth Pell'],['Where she was treated',HOSP+', Riverside, CA. One visit, on the day of the accident'],['Health insurance','Medicare, number '+MID],['How she heard about us','A neighbor'],['What happened','Her ride-share was hit from the side by a driver who ran a red light. Her low back has hurt since then.']]];
const text=rows=>rows.map(r=>r.join(': ')).join('\n');
const PAPERS=[['Phone intake, Lindgren.pdf','Intake',text(FORM[1])],
 ['Medical authorization, Lindgren.pdf','Authorizations',`Patient: ${NAME}\nDate of birth: ${us(DOB)}\nRelease to: Santoro Injury Law Group\nTreatment dates covered: ${us(DOI)} to ${us(TODAY)}\nSigned: ${us(TODAY)}\nExpires: 12/08/2027`],
 ['Medicare Proof of Representation, Lindgren.pdf','Medicare',`Medicare beneficiary: ${NAME}\nMedicare number: ${MID}\nRepresentative: Santoro Injury Law Group, attorney\nSigned by the client: ${us(TODAY)}\nSigned by the attorney: ${us(TODAY)}\nStart date: None given\nEnd date: None given`]];
const RECORD=`Patient: ${NAME}\nDate of birth: ${us(DOB)}\nHospital: ${HOSP}\nDate of visit: ${us(DOI)}\nComplaint: Low back pain after a car crash. She was a back seat passenger\nX-ray: No broken bones\nDiagnosis from this visit: S39.012A, strain of muscle, fascia and tendon of lower back, initial encounter\nPast history: Sprain of the right shoulder, S43.401A, in 2019. Healed. No shoulder complaint today\nPlan: Rest, pain medicine, and see her own doctor if it does not improve`;

// ---------- the steps: key, system, what to do, where, is it done, and what else ----------
// pre: what the other people in the story do before this step (safe to run again). news: how the trainee hears of it. no: what is wrong, if something is
const at=t=>()=>`injury-m-${matter()?.id||''}${t?'-'+t:''}`,lost=()=>!lead()||lead().status==='Not hired'||lead().status==='Hired'&&matter()?.area!=='pi'?'Beatrix is no longer an open injury lead here. Choose Start this path over':'';
const STEPS=[
 {k:'qualify',s:'intake',t:'Open Beatrix Lindgren’s lead and read her phone intake. Choose Qualify, read the conflict check, and qualify her for Personal injury.',at:()=>'intake-lead-'+LEAD,ok:()=>lead()?.st>=2&&lead().area==='pi'&&lead().status!=='Not hired',no:()=>lost()||(lead().st>=2&&lead().area!=='pi'?'She is qualified under a different practice area. Choose Qualify again and pick Personal injury':'')},
 {k:'agree',s:'intake',t:`Send her the engagement agreement. Under Quick actions, choose Generate Document, pick “${AGREE}”, and send it for e-signature.`,at:()=>'intake-lead-'+LEAD,ok:()=>lead()?.docs.some(d=>d.t===AGREE&&d.st!=='Draft'),no:()=>lost()||(lead().docs.length?'Check the template, and tick Send it for e-signature. A personal injury client signs the contingency fee agreement':'')},
 {k:'hire',s:'intake',news:'Beatrix signed the agreement.',t:'Choose Convert to Hired and open a Personal injury matter for her.',at:()=>'intake-lead-'+LEAD,pre:()=>{const l=lead(),d=l?.docs.find(d=>d.t===AGREE&&d.st==='Sent');if(d){d.st='Signed';l.log.unshift({d:TODAY,k:'Email',s:'Signed the agreement',x:'Beatrix: “I signed it. Thank you for calling me back so fast.”',in:1});return 1}},ok:()=>matter()?.area==='pi',no:lost},
 {k:'incident',s:'injury',news:'The matter you opened is now a case here, with her signed forms under Documents.',t:'On the Lindgren case, open Documents and read the phone intake. Then open Incident, and enter the date of loss and the case type.',at:at('docs'),pre:()=>{const m=matter();if(!m||m.docs.some(d=>d[0]===PAPERS[0][0]))return;m.txt=m.txt||{};for(const [n,f,x] of PAPERS){m.docs.push([n,f,TODAY]);m.txt[n]=x}return 1},ok:()=>inj().inc?.d===DOI&&inj().inc.type==='Auto accident',no:()=>inj().inc?.d&&'The date of loss or the case type does not match the phone intake'},
 {k:'medicare',s:'injury',t:'Under Health Insurance, add Medicare with her Medicare number from the phone intake.',at:at('hi'),ok:()=>(inj().hi||[]).some(r=>/medicare/i.test(r.co)&&same(r.no,MID)),no:()=>(inj().hi||[]).length?'Compare the company and the member number with the phone intake':''},
 {k:'provider',s:'injury',t:'Under Medical Treatment, add the hospital that treated her, with the date of her visit as the first visit.',at:at('med'),ok:()=>!!arl(),no:()=>(inj().med||[]).length?'Compare the hospital’s name and the first visit with the phone intake':''},
 {k:'request',s:'request',t:'Find the same hospital and request her Medical Records for the day of the accident only. Attach her signed medical authorization.',at:()=>'request',ok:()=>reqs().some(good),no:()=>{const r=reqs()[0];return !r?'':['rj','is'].includes(r.st)?'The hospital sent the request back. Open it to read why':'Compare the provider, record type, date of birth and dates with the phone intake, then send a new request'}},
 {k:'asked',s:'injury',t:'Go back to the case. Under Medical Treatment, use the menu on the hospital’s card to mark its records as requested.',at:at('med'),ok:()=>['Requested','Received'].includes(arl()?.rec)},
 {k:'records',s:'request',news:'The hospital has her records ready. The fee is $42.00.',t:'Open her request, pay the invoice, then choose Read on the records. Note the diagnosis code for this accident.',at:()=>{const r=reqs().find(good);return 'request'+(r?'-view-'+r.id:'')},pre:()=>{const r=reqs().find(good);if(r?.st!=='nw')return;Object.assign(r,{st:'bn',amt:42,inv:'AR-21014',pg:18,txt:RECORD});r.cm.push([TODAY,HOSP,'Emergency department chart, certified copy, is uploaded.']);return 1},ok:()=>reqs().some(r=>good(r)&&r.st==='ok'&&r.seen),no:()=>reqs().some(good)?'':'Her request was cancelled. Send a new one'},
 {k:'report',s:'recovery',t:'Medicare does not know about this accident yet. Report a liability case for Beatrix, with only the diagnosis code that belongs to it.',at:()=>'recovery-report',ok:()=>!!mine(),no:()=>cases().length?'The case you reported has the wrong date, insurance type or diagnosis codes. Compare it with the hospital record':'',undo:'pathundo'},
 {k:'proof',s:'recovery',t:'Open her new case and send Medicare the signed Proof of Representation. The date it was signed is on the copy in the case system, under Documents.',at:()=>{const c=mine();return 'recovery-'+(c?'c-'+c.id+'-auth':'cases')},ok:()=>{const c=mine();return !!c&&c.auth.some(a=>a.t===POR&&a.rep==='Attorney'&&a.s===TODAY&&!a.e)&&(c.la||[]).includes('Lindgren_POR_signed.pdf')},no:()=>{const c=mine();return !c?'Her Medicare case is gone. Report it again':c.la?'Compare the form, the representation type, the start date and the file with her signed Proof of Representation, then send it again':''}},
 {k:'note',s:'injury',t:'Finish the loop. On the Lindgren case, write a note with the Medicare case ID, so the whole team can find it.',at:at('notes'),ok:()=>{const c=mine(),m=matter();return !!c&&!!m&&m.notes.some(n=>`${n.s} ${n.x}`.replace(/\D/g,'').includes(c.no))},no:()=>mine()?'':'Her Medicare case is gone. Report it again, then use its new case ID'}];
const dropCases=()=>{const r=S().site?.recovery;if(r){for(const c of cases()){delete r.c[c.id];r.list=r.list.filter(i=>i!==c.id)}r.log=r.log.filter(x=>x.l!=='Lindgren')}};
A.pathundo=()=>{dropCases();save();go('recovery','report');render();toast('The practice case was taken back. Report it again')};
return {key:KEY,name:NAME,lead:LEAD,tag:'Injury Client',steps:STEPS,
 intro:`${NAME} was hurt as a passenger on ${us(DOI)}. She is on Medicare. Take her from the first call to a reported Medicare case, one system at a time.`,done:`You took ${NAME} from the first call to Medicare.`,gone:'lead, case, records request and Medicare case',
 link:x=>x.no?.()&&x.s==='recovery'&&!mine()&&x.k!=='report'?'recovery-report':x.at(),
 begin(){const w=H.LW();if(!w.docs.some(d=>d[0]===AGREE))w.docs.push([AGREE,'E-signature']);
  if(!lead())w.leads.push({id:LEAD,n:NAME,ph:'(951) 555-0174',em:'beatrix.lindgren@example.com',area:'',src:'Phone call',val:0,d:'2026-12-07',st:0,status:'Pending',opp:'Gareth Pell',form:JSON.parse(JSON.stringify(FORM)),log:[{d:'2026-12-07',k:'Note',s:'First call',x:'Beatrix called about an accident on '+us(DOI)+'. The front desk filled in the phone intake.'}],tasks:[],forms:[],docs:[]})},
 drop(){const q=S().site?.request;dropCases();if(q){const l=reqs().map(r=>r.id);q.r=q.r.filter(r=>!l.includes(r.id));q.cart=q.cart.filter(r=>!l.includes(r));q.log=q.log.filter(x=>x[3]!==NAME)}}};
});

// ========== the engine ==========
window.CMS_GROUPS=window.CMS_GROUPS||[];
window.CMS_GROUPS.push(H=>{
const {esc,save,render,toast,ask,btn,A}=H,S=()=>H.S;
const U={lead:id=>S().lw?.leads.find(l=>l.id===id),matter:id=>{const i=U.lead(id)?.mid;return i&&S().m.find(m=>m.id===i)}};
const PS=window.CMS_PATHS.map(f=>f(H,U)),by=k=>PS.find(p=>p.key===k)||PS[0],on=p=>!!S()[p.key],did=p=>S().did[p.key]||[],now=p=>p.steps.find(x=>!did(p).includes(x.k)),link=(p,x)=>'#'+(p.link?p.link(x):x.at());
const cur=()=>{const p=by(S().pathOn);return on(p)?p:PS.find(on)};   // the path the bar shows
H.PATHS=Object.fromEntries(PS.map(p=>[p.key,{n:'Client path: '+p.name,do:p.steps.map(x=>[x.k,x.t])}]));
// looks at the work before each redraw, and ticks off every step that is done, in order. pre: what other people do before a step (safe to run again)
// sync: a path's own people and papers, there only while it is started (they are not saved, so each redraw sets them again)
H.pathCheck=()=>{for(const p of PS){p.sync?.(on(p),did(p));if(!on(p))continue;const l=S().did[p.key]=did(p);let x,ch=false;while((x=now(p))){if(x.pre?.())ch=true;if(!x.ok())break;l.push(x.k);ch=true}p.sync?.(true,l);if(ch){save();if(!x&&S().sent[p.key]!==100)setTimeout(()=>H.sendScore(p.key),0)}}};
// (after a box that saves without a redraw: only the bar changes, so nobody loses their place)
H.pathTick=()=>{H.pathCheck();const e=document.querySelector('#lab .pathbar');if(e)e.outerHTML=H.pathBar(location.hash.slice(1).split('-')[0])};

// ---------- what the trainee sees ----------
const real=k=>`<b class="like">${esc(H.ANY(k).like.replace(/^.*\((MSPRP|eFileCA)\)$/,'$1').replace(/ \(Datavant, Formerly.*$/,''))}</b>`,who=k=>`${real(k)} (${H.ANY(k).n})`,sent=p=>S().sent[p.key]!=null?`Saved to your account: ${S().sent[p.key]}%.`:'Your score saves on its own when every step is done.',D=p=>`data-k="${p.key}"`;
// the bar under the yellow one, in every prototype, while a path is open
H.pathBar=sys=>{const p=cur();if(!p||S()[p.key].hide)return '';const x=now(p),n=did(p).length,nav=`<a href="#${p.key}">All steps</a>${btn('Hide','pathhide',D(p))}`;
 if(!x)return `<div class="pathbar"><div><b class="pn">Client path finished</b><p>${p.done} ${sent(p)}</p></div><nav>${nav}</nav></div>`;
 const no=x.no?.()||'';return `<div class="pathbar"><div><b class="pn">${p.name}: step ${n+1} of ${p.steps.length}</b><p>${x.news?`<em>${x.news}</em> `:''}${x.s===sys?'':`Next, in ${who(x.s)}: `}${x.t}</p>${no?`<p class="no">${no}.${x.undo?' '+btn(x.undoes||'Take that case back',x.undo):''}</p>`:''}</div><nav><a class="go" href="${link(p,x)}">${x.s===sys?'Show me where':'Go there'}</a>${nav}</nav></div>`};
// in the Practice panel of every prototype (the start page has no card for the paths: Sandy, December 2026)
H.pathLinks=()=>`<nav><b>Follow one client across four systems</b>${PS.map(p=>`<a href="#${p.key}">${p.tag}: ${on(p)?`${did(p).length} of ${p.steps.length} done`:`${p.steps.length} steps`}</a>`).join('')}</nav>`;
const page=p=>{const x=now(p);return `<div class="sim-wrap"><div class="sim-card pathpage"><nav class="fbar"><a href="#start">All systems</a>${PS.filter(q=>q!==p).map(q=>`<a href="#${q.key}">${q.tag}: ${q.name}</a>`).join('')}${on(p)?btn('Start this path over','pathover',D(p)):''}</nav><header><h1>${p.tag}: ${p.name}</h1><p>${p.intro} A bar at the top of each system shows the next step.</p><p class="sy">${[...new Set(p.steps.map(x=>x.s))].map(real).join(', then ')}</p></header><ol>${p.steps.map((q,i)=>{const d=did(p).includes(q.k),c=on(p)&&q===x;return `<li class="${d?'ok':c?'now':''}"><i aria-hidden="true">${d?'✓':i+1}</i><div><small>${who(q.s)}${d?' · Done':c?' · Next':''}</small><p>${q.t}</p></div></li>`}).join('')}</ol><footer>${!on(p)||x?btn(on(p)?'Continue':'Start the path','pathgo',D(p),'go'):''}${on(p)&&did(p).length&&S().sent[p.key]!==100?btn('Send my score','pathsend',D(p)):''}${on(p)?`<p>${sent(p)}</p>`:''}</footer><p>Every person, case and number is made up. The practice tasks inside each prototype are separate and stay as they are.</p></div></div>`};

// ---------- start, hide, start over ----------
const begin=p=>{p.begin();S()[p.key]={}};
A.pathgo=d=>{const p=by(d.k);if(!on(p))begin(p);S().pathOn=p.key;delete S()[p.key].hide;H.pathCheck();save();const x=now(p),h=x?link(p,x).slice(1):p.key;location.hash.slice(1)===h?render():location.hash=h};
A.pathhide=d=>{S()[d.k].hide=1;save();render();toast('The path is hidden. Continue it from the Practice button')};
A.pathsend=d=>H.sendScore(d.k);
A.pathover=d=>{const p=by(d.k);ask(`<div class="form"><h2>Start this path over?</h2><p>This removes ${p.name}’s ${p.gone}, and clears the steps of this path. Everything else you did stays.</p><footer>${btn('Keep my work','shut')}${btn('Start the path over','pathoverYes',D(p),'go')}</footer></div>`)};
// (takes the matter out of every list that points at it, so no page looks for a case that is gone)
const prune=(o,id)=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){if(Array.isArray(o[k]))o[k]=o[k].filter(x=>x!==id&&!(x&&typeof x==='object'&&[x.m,x.mid,x.l].includes(id)));prune(o[k],id)}};
A.pathoverYes=d=>{const p=by(d.k),s=S(),i=U.lead(p.lead)?.mid;p.drop();
 if(i){if(s.timer?.m===i)s.timer=null;s.m=s.m.filter(m=>m.id!==i);prune(s,i)}if(p.lead){s.lw.leads=s.lw.leads.filter(l=>l.id!==p.lead);prune(s.lw,p.lead)}delete s.did[p.key];delete s.sent[p.key];begin(p);save();H.shut();render();toast('The path is back at its first step')};
return {key:'path',title:'Client path',icon:'🧭',lead:'',sys:{},page:p=>PS.some(q=>q.key===p[0])?{name:'Client path',html:page(by(p[0]))}:null};
});
