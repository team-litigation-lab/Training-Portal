// LSH Devbox: what the medical records request sites share: the practice client folder a trainee attaches files from, the check of an authorization, and
// small pieces of a page. Used by sites-patient.js, sites-order.js, sites-gather.js, sites-obtain.js and sites-sync.js. Nothing is really uploaded.
window.CMS_SITES.push((H,K)=>{
const {esc,us,TODAY,A,ask,shut,toast,docBody}=H,b=(t,a,d='',c='')=>`<button type="button" class="${c}" data-a="${a}" ${d}>${t}</button>`;
const YN='Yesenia Navarro',TP='Tanya Prescott',paper=(who,dob,what,s,e,sig,x)=>`Patient: ${who}\nDate of birth: ${dob}\nRecords released: ${what}\nTreatment dates covered: ${us(s)} to ${us(e)}\nSigned: ${us(sig)}\nExpires: ${us(x)}`;
const med='Medical and billing records, any provider',doc=(n,w,dob,what,s,e,sig,x,kind='med')=>({n,w,s,e,x,kind,t:paper(w,dob,what,s,e,sig,x)});
// w: whose, s and e: the dates it covers, x: the last day it is good, kind: what it releases
const DOCS={
 ny:doc('Navarro authorization, signed 12-02-2026.pdf',YN,'04/18/1988',med,'2026-05-12','2026-12-08','2026-12-02','2027-12-02'),
 ny0:doc('Navarro authorization, signed 05-20-2026.pdf',YN,'04/18/1988',med,'2026-05-12','2026-11-20','2026-05-20','2026-11-20'),
 emp:doc('Navarro employment authorization, signed 12-02-2026.pdf',YN,'04/18/1988','Payroll, attendance and personnel records, Crestline Packing Co.','2026-01-01','2026-12-08','2026-12-02','2027-12-02','emp'),
 yo:doc('Navarro Y authorization, signed 11-30-2026.pdf','Yolanda Navarro','09/02/1971',med,'2025-01-01','2026-11-30','2026-11-30','2027-11-30'),
 tp:doc('Prescott authorization, signed 12-04-2026.pdf',TP,'03/14/1979',med,'2010-01-01','2026-12-04','2026-12-04','2027-12-04'),
 tp0:doc('Prescott authorization, signed 02-24-2026.pdf',TP,'03/14/1979',med,'2010-01-01','2026-02-24','2026-02-24','2026-08-24'),
 blank:{n:'Blank authorization form.pdf',w:'',s:'',e:'',x:'',kind:'',t:'Patient: [ blank ]\nTreatment dates covered: [ blank ]\nSigned: [ not signed ]'}};
const same=(a,c)=>String(a).trim().toLowerCase().replace(/\s+/g,' ')===String(c).toLowerCase();
Object.assign(K,{b,DOCS,same,
 // why a records office would send this authorization back, or '' when it is good
 bad:(k,who,s,e,kind='med')=>{const d=DOCS[k];return !d?'No signed authorization is attached.':!d.w?'The authorization is blank and not signed.':!same(who,d.w)?'The authorization names a different patient.':d.x<TODAY?`The authorization expired on ${us(d.x)}.`:d.kind!==kind?'The authorization does not release this type of record.':d.s>s||d.e<e?'The dates requested are not covered by the authorization.':''},
 // a file chooser that keeps the rest of the form as typed
 up:(id,c='',t='Choose File')=>`<span class="upf">${b(t,'kfpick',`data-i="${id}"`,c)} <b id="${id}-n">No file chosen</b><input type="hidden" name="${id}" id="${id}"></span>`,
 dl:(l,c='')=>`<dl class="${c}">${l.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`,
 table:(h,l,c='',none='Nothing here yet.')=>`<div class="scroll"><table class="stack ${c}"><thead><tr>${h.map(x=>`<th>${x||'<span class="vh">Action</span>'}</th>`).join('')}</tr></thead><tbody>${l.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}">${none}</td></tr>`}</tbody></table></div>`,
 give:(n,l)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['PRACTICE FILE. Fictional, for training only.',...l].join('\r\n')],{type:'text/plain'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)},
 show:(t,x,foot='')=>ask(`<div class="form wide pfd"><article class="paper"><p class="mock">MOCK DOCUMENT. Fictional, for training only.</p><h2>${esc(t)}</h2>${docBody(x)}</article><footer>${foot}${b('Close','shut','','go')}</footer></div>`),
 // the ticked boxes of one name in a form
 all:(f,n)=>[...f.querySelectorAll(`[name="${n}"]:checked`)].map(e=>e.value)});
A.kfpick=d=>ask(`<div class="form wide pfd"><h2>Practice client folder</h2><p>Read a file before you attach it. Nothing on your computer is opened or sent.</p><ul class="pk">${Object.entries(DOCS).map(([k,f])=>`<li><b>${esc(f.n)}</b><span>${b('Read','kfread',`data-k="${k}" data-i="${d.i}"`)}${b('Attach','kfset',`data-k="${k}" data-i="${d.i}"`,'go')}</span></li>`).join('')}</ul><footer>${b('Cancel','shut')}</footer></div>`);
A.kfread=d=>K.show(DOCS[d.k].n.replace(/\.pdf$/,''),DOCS[d.k].t,b('Back to the folder','kfpick',`data-i="${d.i}"`)+b('Attach','kfset',`data-k="${d.k}" data-i="${d.i}"`));
A.kfset=d=>{const i=document.getElementById(d.i);if(i){i.value=d.k;document.getElementById(d.i+'-n').textContent=DOCS[d.k].n}shut();toast('File attached')};
// a box that filters the table rows in its own section as you type
document.addEventListener('input',e=>{if(!e.target.matches?.('#lab [data-rowq]'))return;const q=e.target.value.toLowerCase().trim();e.target.closest('section').querySelectorAll('tbody tr').forEach(r=>{r.hidden=!r.textContent.toLowerCase().includes(q)})});
return {}});
