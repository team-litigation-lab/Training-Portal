// LSH Devbox, Work management: the start group of the famous work tools, and the blocks they share. Each tool adds itself through window.CMS_WORK
// (work-cards.js after Trello, work-grid.js after monday.com, work-pages.js after Notion, work-projects.js after Asana, work-spaces.js after
// ClickUp, work-channels.js after Slack) and keeps what it saves in S.wk[its key].
// A tool's practice tasks are read from its saved work after every change (W.ok), so a task counts however the trainee got there.
(window.CMS_GROUPS=window.CMS_GROUPS||[]).push(H=>{
const {$,esc,M,fmt,plus,D,did,save,render,toast,A,F,I,ic,AREAS,TODAY}=H;
Object.assign(I,{wdots:'M5 12v.1M12 12v.1M19 12v.1',wx:'M6 6l12 12M18 6L6 18',wclip:'M8 12l6-6a3 3 0 014 4l-8 8a5 5 0 01-7-7l8-8',wlines:'M4 6h16M4 11h16M4 16h10',weye:'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 9a3 3 0 100 6 3 3 0 000-6z',wfun:'M4 6h16M7 12h10M10 18h4',wsort:'M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4',wboard:'M4 4h5v15H4zM11 4h5v10h-5zM18 4h2v13h-2z',wrocket:'M13 4c4-1 6-1 7 0 1 1 1 3 0 7l-7 7-7-7zM6 11l-3 1 3-5h4M13 18l-1 3 5-3v-4M15 9h.1',wat:'M12 8a4 4 0 100 8 4 4 0 000-8zM16 8v6c0 3 4 2 4-2a8 8 0 10-3 6',wup:'M12 19V5M6 11l6-6 6 6',whide:'M3 3l18 18M5 8c-1 1-2 2-3 4 5 8 13 8 16 5M10 6c5-1 9 1 12 6l-2 3',wtable:'M3 5h18v14H3zM3 10h18M9 10v9',wbook:'M4 5h5v15H4zM9 5h5v15H9zM15 6l4-1 3 14-4 1z',wtrash:'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',wsmile:'M12 3a9 9 0 100 18 9 9 0 000-18zM8 14c2 3 6 3 8 0M9 9v.1M15 9v.1',wflag:'M6 21V4h12l-3 4 3 4H6',wrobot:'M5 8h14v11H5zM12 8V4M9 13v.1M15 13v.1',wlock:'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',wleft:'M11 6l-6 6 6 6M18 6l-6 6 6 6',wcopy:'M8 8h12v12H8zM16 8V4H4v12h4'});
const ME='You',nm=n=>n===ME?H.ME||'You':n,ATT=Object.values(AREAS).map(a=>a.atty),PPL=[ME,'M. Bell','C. Ruiz',...ATT];
const HUE=['#1f845a','#5e4db2','#ae2e24','#0055cc','#a54800','#206a83','#943d73','#4c6b1f','#6b3fa0','#0b5e98','#8a4b08'];
const face=(n,x='')=>`<span class="wav" style="background:${HUE[Math.max(0,PPL.indexOf(n))%HUE.length]}" title="${esc(nm(n))}">${esc(nm(n).split(/[\s.]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span>${x}`;
const Z={},C={},DROP={},P={};A.w=d=>Z[d.w](d);F.w=(m,v,f)=>Z[f.dataset.w]({...f.dataset,...v},f);
const b=(t,k,d='',c='',l='')=>`<button type="button" class="${c}" data-a="w" data-w="${k}" ${d} ${l?`title="${esc(l)}" aria-label="${esc(l)}"`:''}>${t}</button>`;
const menu=(t,x,c='',l='')=>`<details class="menu ${c}"><summary ${l?`title="${esc(l)}" aria-label="${esc(l)}"`:''}>${t}</summary><div>${x}</div></details>`;
const opt=(l,v)=>l.map(o=>{const [a,x]=Array.isArray(o)?o:[o,o];return `<option value="${esc(a)}" ${a===v?'selected':''}>${esc(x)}</option>`}).join('');
const dm=d=>d?D(d).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'',ago=n=>plus(TODAY,-n);
const when=c=>c.d===TODAY?'Today':c.d===ago(1)?'Yesterday':fmt(c.d);
// People's own words, with @names shown as mentions
const say=t=>PPL.reduce((h,n)=>h.split('@'+esc(nm(n))).join(`<span class="wat">@${esc(nm(n))}</span>`),esc(t).replace(/\n/g,'<br>'));
const X=(k,seed)=>{const w=H.S.wk=H.S.wk||{};return w[k]=w[k]||seed()};
// The shared case files' tasks: the same work the trainee sees in every other prototype
const jobs=()=>H.S.m.filter(m=>!/^n\d/.test(m.id)).flatMap(m=>m.tasks.map((t,i)=>({id:m.id+'_'+i,m:m.id,t:t.t,due:t.due||'',done:!!t.done,who:/^M\. Bell$/.test(t.who)?'M. Bell':ME,area:m.area})));
const files=m=>(M(m)?.docs||[]).map(d=>d[0]),fileBtn=(m,n)=>H.docBtn(M(m),[n]);
let SYS='';const check=()=>{const s=T[SYS];if(s)for(const [k] of s.do)did(k,null,W.st[SYS]())};
const ok=(msg,undo)=>{const id=document.activeElement?.id;check();save();render();if(id&&!$('#lab-dlg').open)$('#'+CSS.escape(id))?.focus({preventScroll:true});if(msg)toast(msg,undo)};
// What is being typed is kept through a redraw; so is how far a pane was scrolled
const DR={},SC={},typed=(k,v='')=>esc(DR[k]??v),clear=k=>{delete DR[k]};
document.addEventListener('input',e=>{const t=e.target;if(t.dataset?.dr)DR[t.dataset.dr]=t.value;if(t.dataset?.wi&&t.closest('#lab .wk'))C[t.dataset.wi](t,t.dataset)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.wc&&t.closest('#lab .wk'))C[t.dataset.wc](t,t.dataset)});
document.addEventListener('scroll',e=>{const k=e.target.dataset?.keep;if(k)SC[k]=[e.target.scrollTop,e.target.scrollLeft]},true);
// Drag and drop: [data-drag="kind:id"] onto [data-drop="kind:place"]; the card it lands on, if any, gives the position
let held=null;const inLab=e=>e.target.closest?.('#lab .wk');
document.addEventListener('dragstart',e=>{const t=inLab(e)&&e.target.closest('[data-drag]');if(!t||!t.draggable)return;held=t.dataset.drag.split(':');e.dataTransfer.setData('text/plain',held[1]);e.dataTransfer.effectAllowed='move';setTimeout(()=>t.classList.add('held'),0)});
const spot=e=>{const z=held&&inLab(e)&&e.target.closest(`[data-drop^="${held[0]}:"]`);return z||null};
document.addEventListener('dragover',e=>{const z=spot(e);document.querySelectorAll('#lab .over').forEach(x=>x!==z&&x.classList.remove('over'));if(z){e.preventDefault();z.classList.add('over')}});
document.addEventListener('drop',e=>{const z=spot(e);if(!z)return;e.preventDefault();const on=e.target.closest('[data-drag]'),r=on?.getBoundingClientRect(),[k,id]=held;held=null;DROP[k](id,z.dataset.drop.slice(k.length+1),on?.dataset.drag.split(':')[1]||'',!!r&&e.clientY>r.top+r.height/2)});
// A menu that opens past the edge of its pane is brought into view
document.addEventListener('toggle',e=>{const t=e.target;if(t.open&&t.matches?.('#lab .wk .menu'))t.lastElementChild.scrollIntoView({block:'nearest',inline:'nearest'})},true);
document.addEventListener('dragend',()=>{held=null;document.querySelectorAll('#lab .held,#lab .over').forEach(x=>x.classList.remove('held','over'))});
const move=(l,x,at,after)=>{const i=l.indexOf(x);if(at===x)return;l.splice(i,1);const j=at?l.indexOf(at):-1;l.splice(j<0?l.length:j+(after?1:0),0,x)};
// The app fills the window under the yellow bar; its own panes scroll
const fit=()=>{const e=$('#lab .wk');if(e)e.style.setProperty('--h',Math.max(560,innerHeight-Math.round(e.getBoundingClientRect().top+scrollY))+'px')};
addEventListener('resize',fit);H.AFTER.push(()=>{fit();for(const e of document.querySelectorAll('#lab [data-keep]')){const s=SC[e.dataset.keep];if(s)[e.scrollTop,e.scrollLeft]=s}});
// A month to look at, moved with its arrows. items: [date, html]
const MO={};Z.mon=d=>{MO[d.k]=d.n==='0'?0:(MO[d.k]||0)+ +d.n;render()};
const month=(k,items)=>{const t=D(TODAY.slice(0,8)+'01');t.setMonth(t.getMonth()+(MO[k]||0));const y=t.getFullYear(),m=t.getMonth(),n=new Date(y,m+1,0).getDate(),p=String(m+1).padStart(2,'0');let c='<div class="off"></div>'.repeat(t.getDay());for(let i=1;i<=n;i++){const d=`${y}-${p}-${String(i).padStart(2,'0')}`,l=items.filter(x=>x[0]===d);c+=`<div class="${d===TODAY?'now':''} ${l.length?'':'none'}"><b>${i}</b>${l.map(x=>x[1]).join('')}</div>`}
 return `<div class="wmon"><header><h2>${t.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2><span class="sp"></span>${b('‹','mon',`data-k="${k}" data-n="-1"`,'','Previous month')}${b('Today','mon',`data-k="${k}" data-n="0"`)}${b('›','mon',`data-k="${k}" data-n="1"`,'','Next month')}</header><div class="wcal">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<i>${x}</i>`).join('')}${c}</div></div>`};
const bars=(l,max=Math.max(1,...l.map(x=>x[1])))=>`<div class="wbars">${l.map(([n,v,c])=>`<div><span>${esc(n)}</span><i><u style="width:${v/max*100}%;background:${c}"></u></i><b>${v}</b></div>`).join('')}</div>`;
// A menu of people to mention in the box with that id, a date to click, and one person to choose
Z.wment=d=>{const t=document.getElementById(d.box);t.value=(t.value+' @'+nm(d.n)+' ').trimStart();t.dispatchEvent(new Event('input',{bubbles:true}));t.parentElement.closest('form').querySelectorAll('details').forEach(x=>x.open=false);t.focus()};
const at=(box,c='lft')=>menu(ic('wat'),PPL.filter(n=>n!==ME).map(n=>b(face(n)+esc(nm(n)),'wment',`data-box="${box}" data-n="${esc(n)}"`)).join(''),c,'Mention someone');
const date=(k,d,v,l,t=dm(v))=>`<span class="wdt ${v&&v<TODAY?'late':v===TODAY?'now':''}"><span>${v?t:ic('cal')}</span><input type="date" data-wc="${k}" ${d} value="${v||''}" aria-label="${esc(l)}" title="${esc(l)}"></span>`;
const one=(k,d,v,l,full)=>menu(v?face(v)+(full?esc(nm(v)):''):`<i class="wno">${ic('user')}</i>${full?'No assignee':''}`,`<b>Assignee</b>${PPL.map(n=>b(face(n)+esc(nm(n)),k,`${d} data-n="${esc(n)}" aria-pressed="${n===v}"`)).join('')}${v?b(ic('wx')+'Remove assignee',k,`${d} data-n=""`):''}`,'wone lft',`${l}: ${v?nm(v):'nobody'}`);
// A panel whose saved answer is checked against the practice tasks
const dlg=(h,l,f,...r)=>H.dlg(h,l,v=>{const o=f(v);if(Array.isArray(o))check();return o},...r);
const W={H,Z,C,DROP,dlg,at,date,one,b,menu,opt,dm,ago,when,say,X,jobs,files,fileBtn,ok,typed,clear,move,month,bars,face,nm,PPL,ATT,ME,st:{},use:k=>{SYS=k},ment:PPL.map(n=>'@'+nm(n))};
// (the phone systems, phone-tools.js, are a group of their own and join through W.join: the same redraw, drafts and task checks serve them)
const T={};W.sys=()=>SYS;W.join=l=>{for(const k in l){const v=l[k].view;l[k].view=p=>{SYS=k;return `<div class="wk">${v(p)}</div>`}}Object.assign(T,l);return l};H.WK=W;
return {key:'work',title:'Work management and team tools',icon:'🗂️',lead:'Boards, pages and task lists that offices everywhere use to run their work.',sys:W.join(Object.assign({},...(window.CMS_WORK||[]).map(f=>f(H,W))))};
});
