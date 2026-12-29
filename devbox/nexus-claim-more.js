// LSH Devbox: three Nexus Claim pages that used to be only a description: Accounting Beta, Project Details and Admin. They read the same case grids
// (nexus-claim.js); projects and users are kept in S.saf. The real pages could not be seen in public, so their layout is ours.
(window.CMS_ADD=window.CMS_ADD||[]).push(H=>{
const {esc,M,money,us,plus,save,render,toast,LIVE,TODAY,AREAS,tbl,row,dlg,say,P,b,tab,tabset}=H,n0=v=>+String(v||0).replace(/[$,]/g,'')||0;
const X=()=>H.S.saf=H.S.saf||{n:10,proj:[{id:1,n:'Lien balance checks before year end',lead:'Marcus Bell',due:'2026-12-31',st:'Open',m:['navarro']},{id:2,n:'Fact sheets due in the mass tort cases',lead:'You',due:'2027-01-15',st:'Open',m:['prescott']}],
 users:[{id:1,n:'Marcus Bell',role:'Case manager',on:1},{id:2,n:'Dana Whitcomb',role:'Office manager',on:1},{id:3,n:'Front Desk',role:'Intake',on:1}]};
const get=(k,i)=>X()[k].find(x=>x.id===+i),done=t=>{save();render();toast(t)},cs=m=>`<a href="#claim-m-${m.id}">${m.no} ${esc(m.name)}</a>`,bar=(x,p)=>`<div class="tools"><p>${p}</p><span class="sp"></span>${x}</div>`,ms=()=>H.ms.map(m=>[m.id,m.no+' '+m.name]);

const exps=()=>H.ms.flatMap(m=>H.SAX(m).exp.map((r,i)=>({m,r,i})));
LIVE.acctb=()=>{const t=['Expenses','Settlement deposits','Trust balances'],c=tab('Case accounting',t),l=exps(),wait=l.filter(x=>x.r.st!=='Paid');
 return tabset('Case accounting',t)+(c===t[0]?bar('',`${wait.length} expense${wait.length===1?'':'s'} not paid yet, ${money(wait.reduce((a,x)=>a+n0(x.r.amt),0))}.`)+tbl(['Case','Payee','Type','Amount','Status',''],l.map(({m,r,i})=>row([cs(m),esc(r.payee),esc(r.type),money(n0(r.amt)),esc(r.st),r.st==='Paid'?'':b(r.st==='Check Pending'?'Mark as paid':'Request check','saxp',`data-m="${m.id}" data-i="${i}"`)])),'No case expenses yet. Add one on a case, under Expenses.')
 :c===t[1]?tbl(['Case','From','Settlement','Received','Date'],H.ms.flatMap(m=>H.SAX(m).sett.map(r=>row([cs(m),esc(r.who),money(n0(r.amt)),n0(r.got)?money(n0(r.got)):'Not received yet',us(r.d)]))),'No settlements yet.')
 :bar('','This money belongs to the clients. The attorney approves every payment from it.')+tbl(['Case','Client','Held in trust'],H.ms.filter(m=>m.trust).map(m=>row([cs(m),esc(m.client),money(m.trust)])),'No client money in trust.'))};
P.saxp=d=>{const r=H.SAX(M(d.m)).exp[+d.i],pay=r.st==='Check Pending';r.st=pay?'Paid':'Check Pending';done(pay?'Expense marked as paid':'Check requested. The bookkeeper prints it once the attorney approves')};

LIVE.proj=()=>bar(b('New project','sapj','','go'),'Work that covers many cases at once.')+tbl(['Project','Lead','Due','Cases','Status',''],X().proj.map(p=>row([`<b>${esc(p.n)}</b>`,esc(p.lead),us(p.due),p.m.map(M).filter(Boolean).map(cs).join('<br>')||'None yet',p.st,b('Edit','sapj',`data-i="${p.id}"`)+b('Add case','sapjc',`data-i="${p.id}"`)+b(p.st==='Open'?'Close project':'Reopen','sapjx',`data-i="${p.id}"`)])),'No projects yet.');
P.sapj=d=>{const p=d.i&&get('proj',d.i);dlg(p?'Edit project':'New project',[['n','Project name','text',p?.n||''],['lead','Lead',['You',...X().users.map(u=>u.n)],p?.lead],['due','Due date','date',p?.due||plus(TODAY,14)]],v=>{p?Object.assign(p,v):X().proj.push({id:X().n++,...v,st:'Open',m:[]});return ['Project saved']})};
P.sapjc=d=>{const p=get('proj',d.i),l=ms().filter(x=>!p.m.includes(x[0]));if(!l.length)return toast('Every case is already in this project');dlg('Add a case to the project',[['m','Case',l]],v=>{p.m.push(v.m);return ['Case added']},'Add case',`<p>${esc(p.n)}</p>`)};
P.sapjx=d=>{const p=get('proj',d.i);p.st=p.st==='Open'?'Closed':'Open';done('Project '+(p.st==='Open'?'reopened':'closed'))};

LIVE.admin=()=>{const t=['Users','Case statuses','WorkPlans'],c=tab('Admin',t),A=Object.values(AREAS);
 return tabset('Admin',t)+(c===t[0]?bar(b('Add user','sausr','','go'),'Give each person only the access their job needs.')+tbl(['User','Role','Status',''],[row([`<b>${esc(H.ME||'You')}</b>`,'Paralegal','Active','']),...X().users.map(u=>row([`<b>${esc(u.n)}</b>`,esc(u.role),u.on?'Active':'Inactive',b('Edit','sausr',`data-i="${u.id}"`)+b(u.on?'Deactivate':'Activate','sausx',`data-i="${u.id}"`)]))])
 :c===t[1]?tbl(['Case group','Statuses, in order','Open cases'],A.map(a=>row([`<b>${a.n}</b>`,a.stages.map(s=>s[0]).join(', '),H.ms.filter(m=>AREAS[m.area]===a).length])))
 :tbl(['Case group','WorkPlan','Tasks it adds',''],Object.entries(AREAS).flatMap(([k,a])=>a.stages.map((s,i)=>s[1].length?row([a.n,`<b>${s[0]}</b>`,s[1].length,b('View tasks','sawp',`data-k="${k}" data-i="${i}"`)]):'').filter(Boolean))))};
P.sausr=d=>{const u=d.i&&get('users',d.i);dlg(u?'Edit user':'Add user',[['n','Name','text',u?.n||''],['role','Role',['Attorney','Paralegal','Case manager','Intake','Office manager'],u?.role]],v=>{u?Object.assign(u,v):X().users.push({id:X().n++,...v,on:1});return ['User saved']},'Save','<p>Use a made-up person.</p>')};
P.sausx=d=>{const u=get('users',d.i);u.on=u.on?0:1;done(u.n+(u.on?' can sign in again':' can no longer sign in'))};
P.sawp=d=>{const s=AREAS[d.k].stages[+d.i];say('WorkPlan: '+s[0],`<ol>${s[1].map(t=>`<li>${esc(t)}</li>`).join('')}</ol><p>Use Assign WorkPlan on a case to add these tasks.</p>`)};
return {};
});
