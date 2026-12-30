// LSH Devbox: the Legal websites group of the start page, for public websites legal staff use every day. Each site has a file of its own
// (sites-records.js, sites-filing.js, sites-request.js and so on), adds itself to window.CMS_SITES and draws its own pages. The medical
// records sites have a group of their own, Medical records requests. Every case, owner and number in them is invented.
window.CMS_SITES=window.CMS_SITES||[];window.CMS_GROUPS=window.CMS_GROUPS||[];
{let MEDREC;
window.CMS_GROUPS.push(H=>{const {$,esc,toast,save,A,shut}=H;
const K={
 // what each site remembers, beside the matters in the saved work
 st:(k,seed)=>{const s=H.S.site=H.S.site||{};return s[k]=s[k]||seed()},
 opts:(l,v,first)=>(first!=null?`<option value="">${first}</option>`:'')+l.map(o=>{const [k,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(t)}</option>`}).join(''),
 out:(t,c='',h='')=>`<button type="button" class="lk ${c}" data-a="siteout" data-t="${esc(t)}">${h||esc(t)}</button>`,
 // a named file for the trainee's own computer
 file:(n,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)},
 csv:rows=>rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\r\n'),
 now:()=>new Date().toLocaleTimeString('en-US',{hour12:false}),
 CH:{},
 // the practice sheet under a site: answers the trainee writes down, each checked as one task; [task, question, kind, label, choices]
 sheet:(k,l)=>{const a=K.st('sheet',()=>({}))[k]||{},ok=H.S.did[k]||[];return `<section class="psh"><h2>Practice sheet</h2><p>Not part of the site. Write down what you found, as you would for the file.</p>${l.map(([t,q,y,lab,o])=>`<form data-f="psh"><b>${q}</b><input type="hidden" name="t" value="${t}"><input type="hidden" name="k" value="${k}"><label>${lab}${y==='sel'?`<select name="v">${K.opts(o,a[t],'Choose')}</select>`:`<input name="v" type="${y}" value="${esc(a[t]||'')}" autocomplete="off">`}</label><button class="go">Check</button><span class="${ok.includes(t)?'ok':''}">${ok.includes(t)?'✓ Correct':''}</span></form>`).join('')}</section>`}};
H.F.psh=(_,v)=>{if(!v.v)return toast('Write your answer first');const s=K.st('sheet',()=>({}));(s[v.k]=s[v.k]||{})[v.t]=v.v;H.did(v.t,null,{v:v.v});save();H.render();toast((H.S.did[v.k]||[]).includes(v.t)?'Correct, and counted':'Not quite. Look at the site again')};
A.siteout=d=>toast(`${d.t} opens another website on the real site. It is not part of this practice copy`);
document.addEventListener('change',e=>{const d=e.target.dataset;if(d&&d.wc&&e.target.closest('#lab'))K.CH[d.wc]?.(e.target,d)});
const ALL=Object.assign({},...window.CMS_SITES.map(add=>add(H,K))),MED=['request','retrieve','patient','order','gather','obtain','sync'],part=yes=>Object.fromEntries(Object.entries(ALL).filter(([k])=>MED.includes(k)===yes));
MEDREC=({key:'medrec',title:'Medical records requests',icon:'📁',sys:part(true),lead:'The websites used to ask hospitals and clinics for a client’s records, with invented clients and orders already in them.'});
return {key:'sites',title:'Legal websites',icon:'🌐',sys:part(false),lead:'The websites legal staff use every day, with invented records that match the mock case files.'}});
window.CMS_GROUPS.push(()=>MEDREC)}
