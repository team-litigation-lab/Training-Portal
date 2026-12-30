// LSH Devbox, Mass tort tools: the start group of systems made only for mass torts, the invented claimants they share, and small blocks of a page.
// Each system adds itself through window.CMS_MASS (mass-qualify.js after SimplyConvert, mass-track.js after CasePacer, mass-fact.js after MDL
// Centrality) and keeps its own copy of what a trainee changes in S.mt[its key]. Prescott and Colvin are the shared matters of data.js and
// history.js, with the same facts; every other claimant, the makers, the products and the orders are invented.
(window.CMS_GROUPS=window.CMS_GROUPS||[]).push(H=>{
const {$,esc,us,fmt,did,save,render,toast,ask,shut,btn,ic,I,A,F,M,docBody,TODAY}=H;
Object.assign(I,{mbell:'M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4',mflow:'M4 5h6v5H4zM14 14h6v5h-6zM7 10v6h7',mmerge:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',mchart:'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3',mpeople:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 010 6M17 14c3 1 4 3 4 6',mbuild:'M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3',mlist:'M4 5h16v14H4zM4 10h16M9 5v14',mchat:'M4 5h16v11H9l-5 4z',mstar:'M12 4l2.500 5 5.500.8-4 3.900 1 5.500-5-2.700-5 2.700 1-5.500-4-3.900 5.500-.8z',mmenu:'M4 7h16M4 12h16M4 17h16',mpen:'M4 20l1-4L16 5l3 3L8 19z',mtrash:'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',mclock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2'});
const FIRM='Calder Whitmore Mass Tort Group',ATT='Atty. Renata Calder',VC='Velvet Crown Beauty Brands, Inc.',MDL='Hair Relaxer, MDL No. 3060',MESH='Fallbrook Hernia Mesh',me=()=>H.ME||'You';
// Claimants: filed = the day the complaint was filed; a fact sheet is due 60 days later (Case Management Order No. 9 below)
const c=(id,first,last,dob,city,st,lit,inj,dx,use,filed,x={})=>({id,first,last,n:first+' '+last,ln:`${last}, ${first}`,dob,city,st,lit,inj,dx,use,filed,ph:'(555) 555-01'+x.p,em:`${first}.${last}@example.com`.toLowerCase(),...x});
const PEOPLE=[
 {...c('prescott','Tanya','Prescott','1979-03-14','Beaumont','TX',MDL,'Endometrial cancer','2023-09-12',['1991','2022','Every 8 weeks'],'2026-11-09',{hr:'HR-2026-0417',cv:'1:26-cv-14417'}),ph:'(409) 555-0182'},
 {...c('colvin','Marguerite','Colvin','','Lake Charles','LA',MDL,'Uterine cancer','2023',['1998','2021',''],'',{hr:'HR-2026-0462'}),ph:'(337) 555-0119'},
 c('barrios','Ivonne','Barrios','1974-08-02','Hialeah','FL',MDL,'Endometrial cancer','2024-02-06',['1994','2020','Every 6 weeks'],'2026-10-12',{p:21,hr:'HR-2026-0388',cv:'1:26-cv-13120'}),
 c('ambrose','Corliss','Ambrose','1968-11-23','Biloxi','MS',MDL,'Uterine cancer','2023-11-15',['1988','2017','Every 8 weeks'],'2026-10-30',{p:22,hr:'HR-2026-0405',cv:'1:26-cv-14058'}),
 c('teague','Josephine','Teague','1971-05-09','Mobile','AL',MDL,'Ovarian cancer','2024-05-21',['1990','2019','Every 4 weeks'],'2026-09-22',{p:23,hr:'HR-2026-0351',cv:'1:26-cv-12077'}),
 c('armitage','Vernetta','Armitage','1966-01-30','Macon','GA',MDL,'Uterine cancer','2022-10-04',['1985','2016','Every 6 weeks'],'2026-08-14',{p:24,hr:'HR-2026-0297',cv:'1:26-cv-10933'}),
 c('folsom','Nadine','Folsom','1977-12-17','Dayton','OH',MDL,'Endometrial cancer','2025-01-20',['1996','2018','Every 6 weeks'],'',{p:25,hr:'HR-2026-0471'}),
 c('sayles','Winifred','Sayles','1970-04-26','Shreveport','LA',MDL,'Ovarian cancer','2025-06-02',['1992','2021','Every 8 weeks'],'',{p:26,hr:'HR-2026-0480'}),
 c('stroud','Genevieve','Stroud','1959-07-11','Knoxville','TN',MESH,'Mesh removal surgery','2024-03-18',['2019','2024',''],'2025-04-08',{p:27,hr:'FM-2025-0112',cv:'3:25-cv-00418'}),
 c('nott','Percival','Nott','1963-02-08','Paducah','KY',MESH,'Chronic pain, infection','2024-08-27',['2020','2024',''],'2025-07-15',{p:28,hr:'FM-2025-0164',cv:'3:25-cv-00902'}),
 c('rusk','Adela','Rusk','1972-09-19','Little Rock','AR',MESH,'Mesh removal surgery','2025-02-11',['2021','2025',''],'2026-03-03',{p:29,hr:'FM-2026-0021',cv:'3:26-cv-00217'})];
const P=id=>PEOPLE.find(p=>p.id===id),pfs=p=>p.filed?H.plus(p.filed,60):'';
// The practice papers these systems open and attach. w: whose, ty: what kind of paper it is
const DOCS={
 teaserve:{w:'teague',ty:'Correspondence',n:'Fact sheet service confirmation, Teague.pdf',d:'2026-11-18',t:`Case: Teague v. ${VC}\nNumber: 1:26-cv-12077\nPlaintiff: Josephine Teague\nPaper: Plaintiff Fact Sheet\nFinished by the client: November 16, 2026\nServed on the defendants: November 18, 2026\nServed by: Upload to the fact sheet website\nThe website confirmed the service on screen at 3:42 p.m.`},
 sayret:{w:'sayles',ty:'Retainer',n:'Retainer agreement, Sayles.pdf',d:'2026-12-04',t:`Client: Winifred Sayles, Shreveport, LA\nFirm: ${FIRM}\nMatter: ${MDL}\nFee: 40% of any recovery, after the case costs\nSigned by the client: December 4, 2026\nSigned for the firm: ${ATT}, December 4, 2026`},
 folq:{w:'folsom',ty:'Questionnaire',n:'Exposure questionnaire, Folsom.pdf',d:'2026-11-30',t:`Client: Nadine Folsom, Dayton, OH\nProduct: Velvet Crown No-Lye Relaxer\nFirst used: 1996\nLast used: 2018\nHow often: Every 6 weeks\nWhere: At home, and at a salon for weddings\nProof: Two photos and a store receipt from 2015\nDiagnosis: Endometrial cancer, January 20, 2025\nHospital: Miami Valley Practice Hospital, Dayton`},
 bardec:{w:'barrios',ty:'Declaration',n:'Declaration, Barrios, signed 12-07-2026.pdf',d:'2026-12-07',ok:1,t:`Case: Barrios v. ${VC}\nPlaintiff: Ivonne Barrios\nI declare under penalty of perjury that the answers in my Plaintiff Fact Sheet are true and complete to the best of my knowledge.\nSigned: Ivonne Barrios\nDate: December 7, 2026`},
 bardec0:{w:'barrios',ty:'Declaration',n:'Declaration, Barrios, draft.pdf',d:'2026-12-01',bad:'This declaration is a draft. The client has not signed it.',t:`Case: Barrios v. ${VC}\nPlaintiff: Ivonne Barrios\nI declare under penalty of perjury that the answers in my Plaintiff Fact Sheet are true and complete to the best of my knowledge.\nSigned: [ not signed ]\nDate: [ blank ]`},
 barrec:{w:'barrios',ty:'Medical Records',n:'Medical records, Barrios.pdf',d:'2026-11-24',ok:1,t:'Patient: Ivonne Barrios\nDate of birth: 08/02/1974\nProvider: Palmetto Practice Women’s Center, Hialeah, FL\nPathology date: 02/06/2024\nDiagnosis: Endometrial adenocarcinoma\nSurgery: 03/14/2024'},
 armpha:{w:'armitage',ty:'Pharmacy Authorization',n:'Pharmacy authorization, Armitage, signed 12-01-2026.pdf',d:'2026-12-01',ok:1,t:'Patient: Vernetta Armitage\nDate of birth: 01/30/1966\nRecords released: Pharmacy records, 1985 to today\nSigned: 12/01/2026\nExpires: 12/01/2027'},
 armpha0:{w:'armitage',ty:'Pharmacy Authorization',n:'Pharmacy authorization, Armitage, signed 10-20-2025.pdf',d:'2025-10-20',bad:'This authorization expired on 10/20/2026.',t:'Patient: Vernetta Armitage\nDate of birth: 01/30/1966\nRecords released: Pharmacy records, 1985 to today\nSigned: 10/20/2025\nExpires: 10/20/2026'},
 armdef:{w:'armitage',ty:'Deficiency Notice',n:'Deficiency notice, Armitage, 11-20-2026.pdf',d:'2026-11-20',t:`From: Ong Farrow LLP, for ${VC}\nTo: ${FIRM}\nDate: November 20, 2026\nPlaintiff: Vernetta Armitage\nDocument: Plaintiff Fact Sheet, served October 9, 2026\nProblem: The pharmacy authorization served with the Fact Sheet has expired.\nWhat to send: A new signed pharmacy authorization, with an amended Fact Sheet.\nLast day to cure: December 20, 2026`},
 stragr:{w:'stroud',ty:'Settlement',n:'Settlement award letter, Stroud.pdf',d:'2026-11-23',t:`Program: Fallbrook Hernia Mesh Settlement (practice)\nClaimant: Genevieve Stroud, FM-2025-0112\nAward: $85,000.00\nDate of the award: November 23, 2026\nPaid to: ${FIRM}, client trust account`},
 strlien:{w:'stroud',ty:'Lien/Subrogation',n:'Final lien letter, Stroud.pdf',d:'2026-12-02',t:'From: Tennessee Valley Practice Health Plan\nMember: Genevieve Stroud\nFirst amount claimed: $9,870.00\nReduced final amount: $4,250.00\nGood until: January 31, 2027'},
 strexp:{w:'stroud',ty:'Expenses',n:'Case expense receipts, Stroud.pdf',d:'2026-11-30',t:'Expense | Date | Amount | For\nCourt filing fee | 04/08/2025 | $405.00 | Genevieve Stroud\nHospital records | 05/06/2025 | $62.00 | Genevieve Stroud\nImplant and lot number search | 06/17/2025 | $118.00 | Genevieve Stroud\nRadiology films | 09/02/2025 | $74.00 | Percival Nott, posted here by mistake'}};
const ORDERS=[['101','1','2025-02-06','Transfer Order','Judicial Panel','This order sends the hair relaxer cases to one judge for the work before trial.','order'],
 ['118','24','2025-04-15','Case Management Order No. 2','Court','Subject: Leadership\nThe Court names the lead and liaison lawyers for the plaintiffs. Papers for all cases go in the master docket.','order'],
 ['143','61','2025-09-08','Master Long Form Complaint','Plaintiffs’ Leadership','Subject: Claims against all makers\nEach plaintiff adopts this complaint with a Short Form Complaint in the plaintiff’s own case.','complaint'],
 ['176','112','2026-01-20','Case Management Order No. 6','Court','Subject: Direct filing\nA new plaintiff may file straight into this MDL. The filing fee is paid in each case.','order'],
 ['204','158','2026-06-02','Case Management Order No. 9','Court','Subject: Plaintiff Fact Sheets\n- Each plaintiff serves a complete, signed Plaintiff Fact Sheet within 60 days of the date the complaint was filed.\n- Signed authorizations are served with the Fact Sheet.\n- Defendants send any deficiency notice through this website.\n- A plaintiff has 30 days from the date of the notice to cure the deficiency.\n- A plaintiff who does not cure may be ordered to show cause why the case should not be dismissed.','order'],
 ['221','187','2026-08-25','Joint Status Report No. 7','Liaison Counsel','Subject: Numbers of cases\nThe parties report the filed cases, the served fact sheets and the open deficiencies.','report'],
 ['239','214','2026-10-19','Case Management Order No. 11','Court','Subject: Bellwether pool\nEach side picks ten cases for the first trial pool by February 26, 2027. Only a case with a complete Fact Sheet can be picked.','order']];
const Z={},C={};A.mt=d=>Z[d.w]?.(d);F.mt=(_,v,f)=>Z[f.dataset.w]({...f.dataset,...v},f);
const b=(t,k,d='',cl='',l='')=>`<button type="button" class="${cl}" data-a="mt" data-w="${k}" ${d} ${l?`title="${esc(l)}" aria-label="${esc(l)}"`:''}>${t}</button>`;
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.mc&&t.closest('#lab .mtx'))C[t.dataset.mc](t,t.dataset)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset?.mi&&t.closest('#lab .mtx'))C[t.dataset.mi](t,t.dataset)});
// The box a trainee types in keeps its place when the page is drawn again
const redraw=()=>{const e=document.activeElement,id=e?.closest?.('#lab .mtx')&&e.id,at=id&&e.selectionStart;render();const n=id&&document.getElementById(id);if(n){n.focus({preventScroll:true});try{n.setSelectionRange(at,at)}catch(x){}}};
const ok=(msg,undo)=>{save();redraw();if(msg)toast(msg,undo)};
const K=H.MT={H,Z,C,b,ok,data:{},redraw,FIRM,ATT,VC,MDL,MESH,me,PEOPLE,P,pfs,DOCS,ORDERS,
 st:(k,seed)=>{const s=H.S.mt=H.S.mt||{};return s[k]=s[k]||seed()},
 opts:(l,v,first)=>(first!=null?`<option value="">${first}</option>`:'')+l.map(o=>{const [k,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(t)}</option>`}).join(''),
 menu:(t,x,cl='',l='')=>`<details class="menu ${cl}"><summary ${l?`aria-label="${esc(l)}" title="${esc(l)}"`:''}>${t}</summary><div>${x}</div></details>`,
 table:(h,rows,none='Nothing here yet.',cl='')=>`<div class="scroll"><table class="stack ${cl}"><thead><tr>${h.map(x=>`<th>${x||'<span class="vh">Action</span>'}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x??''}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}">${none}</td></tr>`}</tbody></table></div>`,
 dl:l=>`<dl>${l.map(([k,v])=>`<dt>${k}</dt><dd>${v||'<span class="non">Not entered</span>'}</dd>`).join('')}</dl>`,
 // a practice paper to read, and the folder of one claimant to attach from
 doc:k=>`<button type="button" class="doc" data-a="mt" data-w="read" data-k="${k}">${esc(DOCS[k].n)}</button>`,
 paper:(t,x,foot='')=>ask(`<div class="form wide"><article class="paper"><p class="mock">MOCK DOCUMENT. Fictional, for training only.</p><h2>${esc(t)}</h2>${docBody(x)}</article><footer>${foot}${btn('Close','shut','','go')}</footer></div>`),
 // a claimant's papers: the shared matters keep theirs in data.js, the others in DOCS
 papers:id=>M(id)?M(id).docs.map(d=>[H.docBtn(M(id),d),esc(d[1]),us(d[2])]):Object.entries(DOCS).filter(([,d])=>d.w===id).map(([k,d])=>[K.doc(k),d.ty,us(d.d)]),
 folder:(id,k,h='Practice client folder')=>ask(`<div class="form wide"><h2>${h}</h2><p>Read a file before you attach it. Nothing on your computer is opened or sent.</p><ul class="mtpk">${Object.entries(DOCS).filter(([,d])=>d.w===id&&d.ty!=='Deficiency Notice').map(([q,d])=>`<li><b>${esc(d.n)}</b><span>${b('Read','read',`data-k="${q}" data-r="${id}" data-then="${k}"`)}${b('Attach',k,`data-k="${q}" data-i="${id}"`,'go')}</span></li>`).join('')||'<li>No papers in this folder yet.</li>'}</ul><footer>${btn('Cancel','shut')}</footer></div>`),
 down:(n,rows)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[['PRACTICE FILE. Fictional, for training only.'],...rows].map(r=>r.map(x=>`"${String(x??'').replace(/<[^>]+>/g,'').replace(/"/g,'""')}"`).join(',')).join('\r\n')],{type:'text/csv'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);toast('File downloaded')}};
Z.read=d=>K.paper(DOCS[d.k].n.replace(/\.pdf$/,''),DOCS[d.k].t,d.r?b('Back to the folder','back',`data-i="${d.r}" data-then="${d.then}"`):'');
Z.back=d=>K.folder(d.i,d.then);
const T=Object.assign({},...(window.CMS_MASS||[]).map(f=>f(H,K)));
// On a phone each cell shows its column's name, so a row reads as a small card
const named=x=>x.replace(/<table class="stack[\s\S]*?<\/table>/g,t=>{const h=[...t.matchAll(/<th[ >][\s\S]*?<\/th>/g)].map(m=>/class="vh"|<input/.test(m[0])?'':m[0].replace(/<[^>]+>/g,'').replace(/ [↑↓]$/,''));return t.replace(/<tr[ >][\s\S]*?<\/tr>/g,r=>{let i=0;return r.replace(/<td>/g,()=>`<td data-l="${h[i++]||''}">`)})});
for(const k in T){const v=T[k].view;T[k].view=p=>`<div class="mtx">${named(v(p))}</div>`}
return {key:'mass',title:'Mass tort tools',icon:'💊',lead:'Systems made only for mass torts: hundreds of people with claims about the same product.',sys:T};
});
