// LSH Devbox: Nexus eFile, the state courts' e-filing site after Tyler's eFile & Serve (the eFileCA courts of California use it): the dashboard, the six-step
// envelope (case, parties, filings, service, fees, summary), filing history, rejected envelopes, service contacts. The screens follow the pictures in
// the vendor's public user guide (see SIMULATORS.md). The courts are real; every case, person and document is invented, nothing is sent or paid.
window.CMS_SITES.push((H,K)=>{
const {esc,us,plus,save,render,toast,ask,shut,go,TODAY,A,F,did,docBody}=H,{opts,CH}=K;
const L=(h,t,c='',x='')=>`<a href="#efile-${h}" class="${c}" ${x}>${t}</a>`,b=(t,a,d='',c='')=>`<button type="button" class="${c}" data-a="${a}" ${d}>${t}</button>`;
const P={home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',find:'M3 8h18v5M3 8v11h9M9 8V5h6v3M16 13a3 3 0 100 6 3 3 0 000-6zM18.500 18.500L22 22',hist:'M8 3h9l4 4v11H8zM4 7v14h13M11 9h6M11 13h6',mark:'M6 3h12v18l-6-5-6 5z',tpl:'M3 5h18v14H3zM3 9h18M7 13h10',firm:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-5 12-5 12 0M16 11a3 3 0 100-6M18 15c2 1 3 3 3 5',serv:'M4 3h16v18H4zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM8 17c0-3 8-3 8 0',rep:'M6 3h9l4 4v14H6zM9 17v-4M12 17V9M15 17v-6',mail:'M3 6h14v12H3zM3 6l7 6 7-6M20 13v6M17 16h6',case:'M3 8h18v11H3zM9 8V5h6v3',help:'M12 3a9 9 0 100 18 9 9 0 000-18zM9.500 9.500c0-3 5-3 5 0 0 2-2.500 2-2.500 4M12 16.500v.5',info:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7v.5',bars:'M4 6h16M4 12h16M4 18h16',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-5 16-5 16 0'};
const ic=n=>`<svg class="ef-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`,WARN='<b class="ef-w" title="Required" role="img" aria-label="Required">!</b>';
const WH='Elena Whitmore',HO='Eleanor Hollister',ATTS=[WH,HO,'Victoria Ashford'],USER='Practice Filer',CNO='26PDFL02214',ITO='kito@itopark.example';

// ---- the courts, and what each one takes on this practice system
const PAS='Los Angeles Superior Court - Pasadena Courthouse',MOSK='Los Angeles Superior Court - Stanley Mosk Courthouse';
const LOC={[PAS]:['Family'],[MOSK]:['Family','Probate'],'Kern Superior Court - Metropolitan Division':['Civil','Family','Probate'],'Orange Superior Court - Lamoreaux Justice Center':['Family'],'San Diego Superior Court - Central Courthouse':['Civil','Family','Probate']};
const LET='Decedent’s Estate - Letters of Administration',DIS='Dissolution with Minor Children';
const TYPE={Civil:['Breach of Contract','Personal Injury - Motor Vehicle','Other Civil Petition'],Family:[DIS,'Dissolution without Minor Children','Domestic Violence Prevention','Legal Separation with Minor Children','Nullity','Parentage'],Probate:['Conservatorship',LET,'Decedent’s Estate - Probate of Will','Guardianship','Trust']};
const NEED={Civil:['Plaintiff','Defendant'],Family:['Petitioner','Respondent'],Probate:['Petitioner','Decedent']},MORE=['Heir','Interested Person','Minor Child','Third Party'];
const RFO='Request for Order',IED='Income and Expense Declaration',POS='Proof of Service of Summons',PLA='Petition for Letters of Administration',DUT='Duties and Liabilities of Personal Representative',SUP='Confidential Supplement to Duties and Liabilities';
const CODE={Civil:['Answer','Complaint','Motion'],Family:['Declaration of Disclosure','Declaration Under UCCJEA',IED,'Judgment','Notice of Appearance','Petition for Dissolution','Proof of Service by Mail',POS,RFO,'Request to Enter Default','Response to Petition','Responsive Declaration to Request for Order','Stipulation and Order','Summons'],Probate:[SUP,'Creditor’s Claim',DUT,'Inventory and Appraisal','Notice of Petition to Administer Estate',PLA,'Petition for Probate of Will','Proposed Order','Waiver of Bond']};
const FEE={Answer:435,Complaint:435,Motion:60,'Petition for Dissolution':435,'Response to Petition':435,[RFO]:60,'Stipulation and Order':20,[PLA]:435,'Petition for Probate of Will':435};
const ACC=[['card','Practice Firm Card','Credit Card, practice only','12/2028','Active'],['waiver','Fee Waiver','Waiver','','Active'],['old','Old Practice Card','Credit Card, practice only','06/2025','Inactive']];
const $$=n=>'$'+n.toFixed(2),EO='eFile Only',ES='eFile and Serve';

// ---- the firm's practice folder: what the Select files button offers. bad: why the clerk or the attorney would send it back
const cap=(c,no,f)=>`Court: Superior Court of California, County of Los Angeles\nCase: ${c}\nCase number: ${no}\nForm: ${f}`;
const G1='Marriage of Castellanos',G2='Estate of Kevin James Brennan',G3='Marriage of Fairbanks',FNO='26PDFL02291',NF='Noelle Fairbanks',EV='Everett Fairbanks';
const D={
'Castellanos Filing Instructions.pdf':{pg:1,m:G1,bad:'It is the attorney’s private note to you.',x:`From: Atty. ${WH}
Date: 12/08/2026
Case: Marriage of Castellanos, Los Angeles Superior Court, Pasadena Courthouse
1. Marco was served on 12/02. File the signed proof of service (FL-115) today. eFile Only. It is filed on behalf of our client, Ana, and there is no fee.
2. The clerk sent back our Request for Order. Read why, copy the envelope, correct it and send it again.
3. Marco now has a lawyer, Kenji Ito. His notice of appearance is in this folder. Add him to our service contacts, and serve him with both papers of the Request for Order through the e-filing site.
Fees go on the Practice Firm Card. Ana is the party responsible for fees and I am the filing attorney.`},
'Castellanos Proof of Service FL-115, signed.pdf':{pg:2,m:G1,x:`${cap('Marriage of Castellanos',CNO,'FL-115, Proof of Service of Summons')}
Person served: Marco Castellanos
Papers served: Petition (FL-100), Summons (FL-110), UCCJEA declaration (FL-105) and a blank Response (FL-120)
Served: 12/02/2026, 6:40 p.m., in person, 1180 E. Orange Grove Blvd, Pasadena
Server: Valley Legal Process, registered process server
Signed: /s/ Valley Legal Process, 12/03/2026`},
'Castellanos Proof of Service FL-115, unsigned.pdf':{pg:2,m:G1,bad:'The process server has not signed it.',x:`${cap('Marriage of Castellanos',CNO,'FL-115, Proof of Service of Summons')}
Person served: Marco Castellanos
Served: 12/02/2026
Server: Valley Legal Process
Signed: Blank`},
'Castellanos Request for Order FL-300.pdf':{pg:6,m:G1,x:`${cap('Marriage of Castellanos',CNO,'FL-300, Request for Order')}
Asked by: Petitioner, Ana Castellanos
Orders asked for: Child custody and visitation, child support, spousal support, use of the family home
Hearing date: To be set by the clerk
Signed: /s/ Ana Castellanos and /s/ ${WH}, 12/04/2026`},
'Castellanos Income and Expense Declaration FL-150.pdf':{pg:9,m:G1,bad:'The pay stubs in it show the client’s full Social Security number. Court rules allow only the last four digits.',x:`${cap('Marriage of Castellanos',CNO,'FL-150, Income and Expense Declaration')}
Party: Ana Castellanos
Employer: City of Pasadena, since 2013
Attached: Two months of pay stubs
Social Security number on the stubs: 000-00-7351
Signed: /s/ Ana Castellanos, 12/04/2026`},
'Castellanos Income and Expense Declaration FL-150, redacted.pdf':{pg:9,m:G1,x:`${cap('Marriage of Castellanos',CNO,'FL-150, Income and Expense Declaration')}
Party: Ana Castellanos
Employer: City of Pasadena, since 2013
Attached: Two months of pay stubs
Social Security number on the stubs: xxx-xx-7351
Signed: /s/ Ana Castellanos, 12/04/2026`},
'Castellanos Notice of Appearance, from Mr. Ito.pdf':{pg:1,m:G1,bad:'It is the other side’s paper, and they have already filed it.',x:`${cap('Marriage of Castellanos',CNO,'Notice of appearance')}
Party: Marco Castellanos, Respondent
Attorney: Kenji Ito, Ito & Park LLP
Date: 12/07/2026
Mr. Ito appears for the Respondent and accepts electronic service at this address only.
Email for service: ${ITO}`},
'Brennan Filing Instructions.pdf':{pg:1,m:G2,bad:'It is the attorney’s private note to you.',x:`From: Atty. ${HO}
Date: 12/08/2026
Matter: Estate of Kevin James Brennan
Siobhan signed this morning. Please open the probate case today at the Los Angeles Superior Court, Stanley Mosk Courthouse.
Case type: Kevin left no will, so this is for letters of administration.
Parties: Siobhan Brennan is the petitioner and I am her attorney. Kevin James Brennan is the decedent. He died on 10/14/2026. Do not add the heirs or Denise Farrell as parties.
Papers: Three filings in one envelope, each with its own filing code. All eFile Only, on behalf of Siobhan.
- The petition, DE-111
- Duties and liabilities, DE-147
- The confidential supplement, DE-147S. Set its security to Confidential. The other two are Public.
Fees go on the Practice Firm Card. Siobhan is responsible for fees.`},
'Brennan Petition DE-111, signed.pdf':{pg:4,m:G2,x:`${cap('Estate of Kevin James Brennan, Decedent','To be assigned','DE-111, Petition for Letters of Administration')}
Petitioner: Siobhan Brennan, sister of the decedent
Date of death: 10/14/2026
Residence: 2276 Brigden Road, Pasadena, Los Angeles County
Will: None found
Signed: /s/ Siobhan Brennan and /s/ ${HO}, 12/08/2026`},
'Brennan Petition DE-111, draft.docx':{pg:4,m:G2,bad:'It is a draft in Word format. The court takes signed papers in PDF only.',x:'Form: DE-111, Petition for Letters of Administration\nStatus: Draft with open questions for the client\nSigned: Blank'},
'Brennan Duties and Liabilities DE-147.pdf':{pg:2,m:G2,x:`${cap('Estate of Kevin James Brennan, Decedent','To be assigned','DE-147, Duties and Liabilities of Personal Representative')}
Signed: /s/ Siobhan Brennan, 12/08/2026`},
'Brennan Confidential Supplement DE-147S.pdf':{pg:1,m:G2,conf:1,x:`${cap('Estate of Kevin James Brennan, Decedent','To be assigned','DE-147S, Confidential Supplement to Duties and Liabilities')}
Personal representative: Siobhan Brennan
Date of birth: 07/09/1966
Driver’s license: Practice number D0000000
This form is confidential and is not part of the public file.`},
'Brennan Asset List.pdf':{pg:1,m:G2,bad:'It is the client’s private list, not a court paper.',x:'Prepared by: Siobhan Brennan\nHouse, 2276 Brigden Road: $1,180,000\nLife insurance, payable to the estate: $150,000'},
// (the family law client path, path-family.js: offered only once that path is started)
'Fairbanks Filing Instructions.pdf':{pg:1,m:G3,bad:'It is the attorney’s private note to you.',x:`From: Atty. ${WH}
Date: 12/08/2026
Matter: Marriage of Fairbanks, a new divorce case
Noelle signed this morning. Please open the case today at the Los Angeles Superior Court, Pasadena Courthouse.
Case type: Dissolution with minor children. They have one daughter, Elsie, age 6.
Parties: Noelle Fairbanks is the petitioner and I am her attorney. Everett Fairbanks is the respondent. He has no lawyer yet. Do not add Elsie as a party.
Papers: Three filings in one envelope, each with its own filing code. All Public, all eFile Only, on behalf of Noelle. Use signed papers only.
- The petition, FL-100
- The summons, FL-110
- The UCCJEA declaration, FL-105
Fees go on the Practice Firm Card. Noelle is the party responsible for fees and I am the filing attorney.
A process server will hand Everett his copies. Nobody is served through the e-filing site.`},
'Fairbanks Petition FL-100, signed.pdf':{pg:3,m:G3,x:`${cap(G3,'To be assigned','FL-100, Petition for Dissolution of Marriage')}
Petitioner: ${NF}
Respondent: ${EV}
Date of marriage: 06/14/2014
Date of separation: 10/05/2026
Minor children: One
Signed: /s/ ${NF} and /s/ ${WH}, 12/08/2026`},
'Fairbanks Petition FL-100, not signed.pdf':{pg:3,m:G3,bad:'Nobody has signed it.',x:`${cap(G3,'To be assigned','FL-100, Petition for Dissolution of Marriage')}
Petitioner: ${NF}
Respondent: ${EV}
Signed: Blank`},
'Fairbanks Summons FL-110.pdf':{pg:2,m:G3,x:`${cap(G3,'To be assigned','FL-110, Summons')}
To: ${EV}`},
'Fairbanks UCCJEA Declaration FL-105.pdf':{pg:2,m:G3,x:`${cap(G3,'To be assigned','FL-105, Declaration Under UCCJEA')}
Children: One, living in Pasadena with the petitioner
Signed: /s/ ${NF}, 12/08/2026`},
// already filed: read from the envelope, not from the folder
'Petition FL-100.pdf':{pg:3,x:`${cap('Marriage of Castellanos',CNO,'FL-100, Petition for Dissolution of Marriage')}\nPetitioner: Ana Castellanos\nRespondent: Marco Castellanos\nMinor children: Two\nSigned: /s/ Ana Castellanos and /s/ ${WH}, 12/01/2026`},
'Summons FL-110.pdf':{pg:2,x:`${cap('Marriage of Castellanos',CNO,'FL-110, Summons')}\nTo: Marco Castellanos`},
'UCCJEA Declaration FL-105.pdf':{pg:2,x:`${cap('Marriage of Castellanos',CNO,'FL-105, Declaration Under UCCJEA')}\nChildren: Two, living in Pasadena with the petitioner`},
'Stipulation, Thornbury.pdf':{pg:3,x:`${cap('Marriage of Thornbury','26PDFL01877','Stipulation and Order')}\nSubject: Holiday visitation schedule`}};

// ---- what is saved: envelopes, drafts, contacts, bookmarks
const per=(t,f,m,l,at='',x={})=>({t,k:'p',f,m,l,at,...x}),ANA=()=>[per('Petitioner','Ana','','Castellanos',WH),per('Respondent','Marco','','Castellanos')];
const fil=(code,lead,st,x={})=>({code,ft:EO,ref:'00101',desc:'',com:'',on:[0],lead,sec:'Public',ats:[],cc:'',pc:'',st,...x});
const C=()=>window.CMS_HISTORY.more('ef',K.st('efile',()=>({n:17263904,dn:88214,pn:13207,drafts:[],marks:[CNO],cs:[{f:'Practice',l:'Filer',e:'filer@practicefirm.example',firm:'Practice Firm',ad:''}],cases:[{no:CNO,t:G1,loc:PAS,cat:'Family',ty:DIS,ps:ANA()},{no:'26PDFL01877',t:'Marriage of Thornbury',loc:PAS,cat:'Family',ty:DIS,ps:[per('Petitioner','Joel','','Thornbury',WH),per('Respondent','Carys','','Thornbury')]}],env:[
 {id:17251830,d:'2026-12-04',tm:'3:52 PM',no:CNO,t:G1,loc:PAS,cat:'Family',ty:DIS,ps:ANA(),sv:[],pay:'card',res:0,fa:WH,fee:60,fs:[fil(RFO,'Castellanos Request for Order FL-300.pdf','Rejected'),fil(IED,'Castellanos Income and Expense Declaration FL-150.pdf','Rejected')],why:['The Income and Expense Declaration shows a full Social Security number on the attached pay stubs. Redact it to the last four digits (California Rules of Court, rule 1.201) and submit the whole envelope again.']},
 {id:17240077,d:'2026-12-02',tm:'10:15 AM',no:'26PDFL01877',t:'Marriage of Thornbury',loc:PAS,cat:'Family',ty:DIS,ps:[per('Petitioner','Joel','','Thornbury',WH),per('Respondent','Carys','','Thornbury')],sv:[],pay:'card',res:0,fa:WH,fee:20,fs:[fil('Stipulation and Order','Stipulation, Thornbury.pdf','Accepted',{ref:'00093'})]},
 {id:17231166,d:'2026-12-01',tm:'11:08 AM',no:CNO,t:G1,loc:PAS,cat:'Family',ty:DIS,ps:ANA(),sv:[],pay:'card',res:0,fa:WH,fee:435,fs:[fil('Petition for Dissolution','Petition FL-100.pdf','Accepted'),fil('Summons','Summons FL-110.pdf','Accepted'),fil('Declaration Under UCCJEA','UCCJEA Declaration FL-105.pdf','Accepted')]}]})));
const nm=p=>p.k==='e'?p.org:[p.f,p.m,p.l,p.sx].filter(Boolean).join(' '),byE=id=>C().env.find(e=>String(e.id)===String(id)),byD=id=>C().drafts.find(e=>String(e.id)===String(id)),byC=no=>C().cases.find(c=>c.no===no);
const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,''),copy=x=>JSON.parse(JSON.stringify(x));
const now=()=>{const [h,m]=K.now().split(':');return `${h%12||12}:${m} ${h<12?'AM':'PM'}`};
const newDraft=x=>{const s=C(),d={id:s.dn++,d:TODAY,tm:now(),no:'',t:'',loc:'',cat:'',ty:'',ps:[],fs:[],sv:[],pay:'',res:'',fa:'',ftype:'',calc:0,max:1,...x};s.drafts.unshift(d);save();return d};
const intoCase=(c,x={})=>newDraft({no:c.no,t:c.t,loc:c.loc,cat:c.cat,ty:c.ty,ps:copy(c.ps),max:2,...x});

// ---- the frame: white top bar, icon rail, grey page
const RAIL=[['home','home','Dashboard'],['search','find','Case Search'],['history','hist','Filing History'],['bookmarks','mark','Bookmarks'],['templates','tpl','Templates'],['firm','firm','Firm Management'],['contacts','serv','Firm Service Contacts'],['reports','rep','Reports']];
let RO=false,PG='home',FX={},ED=null,Q=null;
const page=(on,title,x,right='',foot='')=>`<div class="ef"><header class="ef-top">${b(ic('bars'),'efrail','aria-label="Menu" title="Menu"','ef-ib')}<b class="ef-cn">Superior Courts of California</b><span class="ef-tr">${b(ic('help')+'<i>Help</i>','efhelp','','ef-ib')}${b(ic('user')+`<i>${USER}</i>`,'efme','','ef-ib ef-av')}</span></header>
<div class="ef-body ${RO?'open':''}"><nav class="ef-rail" aria-label="Dashboard menu">${RAIL.map(([k,i,t])=>L(k,ic(i)+`<span>${t}</span>`,k===on?'on':'',`title="${t}" aria-label="${t}"`)).join('')}</nav><div class="ef-page">${title?`<div class="ef-title"><h2>${title}</h2>${right}</div>`:''}<main>${x}</main><footer class="ef-foot"><span class="ef-pills">${b('Support','efhelp','','ef-sup')}${b('Practice folder','effolder','','ef-sup alt')}</span>${foot}</footer></div></div></div>`;
const mf=(l,x,req,h='')=>`<label class="ef-mf"><span>${l}${req?' <i>*</i>':''}</span>${x}${h?`<small>${h}</small>`:''}</label>`,inp=(n,v='',x='')=>`<input name="${n}" id="ef-${n}" value="${esc(v)}" autocomplete="off" ${x}>`,sel=(n,l,v,f='Select...',x='')=>`<select name="${n}" id="ef-${n}" ${x}>${opts(l,v,f)}</select>`;
const card=(t,x,c='',r='')=>`<section class="ef-card ${c}">${t?`<div class="ef-ch"><h3>${t}</h3>${r}</div>`:''}${x}</section>`;
const tbl=(h,rows)=>`<table class="ef-t stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`,tr=(h,c)=>`<tr>${c.map((x,i)=>`<td data-l="${h[i]}">${x}</td>`).join('')}</tr>`,T=(h,rows)=>tbl(h,rows.map(r=>tr(h,r)));
const chip=s=>`<b class="ef-chip ${s.toLowerCase()}">${s}</b>`,note=(x,c='')=>`<p class="ef-note ${c}">${x}</p>`;
const who=e=>e.no?`Case # ${e.no}`:`Envelope # ${e.id}`,title=e=>e.t||(e.ps.map(nm).filter(Boolean).join(' / ')||'New case');

// ---- the six steps of an envelope
const STEP=['Case Information','Parties','Filings','Service','Fees','Summary'];
const helpT=['This is the court where you are filing your case.','This is the type of case you are filing (Family, Probate, or Civil).','If you can’t find your case type, change the case category to see other case types.'];
const facts=l=>`<dl class="ef-dl">${l.map(([k,v])=>`<div><dt>${k}</dt><dd>${v||'None'}</dd></div>`).join('')}</dl>`;
const partyT=(d,ed)=>{const h=['Party Type','Party Name','Lead Attorney',...(ed?['Actions']:[])];return T(h,d.ps.map((p,i)=>[`${ed&&!nm(p)?WARN:''}${p.t}${ed&&NEED[d.cat]?.includes(p.t)?' <i class="ef-r">*</i>':''}`,nm(p)?esc(nm(p)):b('+ Add party details','efparty',`data-i="${i}" aria-label="Add party details, ${p.t}"`,'ef-ln'),p.at||'',...(ed?[nm(p)&&!d.no?b('Edit','efparty',`data-i="${i}" aria-label="Edit ${esc(nm(p))}"`,'ef-ln')+(NEED[d.cat].includes(p.t)?'':' '+b('Delete','efpdel',`data-i="${i}" aria-label="Delete ${esc(nm(p))}"`,'ef-ln')):'']:[])]))};
const filT=(d,ed)=>{const h=['Filing Code','Filing Type','Description','Documents',...(ed?['Actions']:[])];return T(h,d.fs.map((f,i)=>[esc(f.code),f.ft,esc(f.desc)||'None',[[f.lead,f.sec],...f.ats.map(a=>[a.f,a.sec])].map(([n,s])=>`${esc(n)} <em>(${s})</em>`).join('<br>'),...(ed?[b('Edit','effed',`data-i="${i}" aria-label="Edit ${esc(f.code)}"`,'ef-ln')+' '+b('Delete','effdel',`data-i="${i}" aria-label="Delete ${esc(f.code)}"`,'ef-ln')]:[])]))};
const total=d=>d.pay==='waiver'?0:d.fs.reduce((a,f)=>a+(FEE[f.code]||0),0);
const feeT=d=>`<dl class="ef-fee">${d.fs.map(f=>`<div><dt>${esc(f.code)}</dt><dd>${$$(d.pay==='waiver'?0:FEE[f.code]||0)}</dd></div>`).join('')}<div><dt>Convenience fee (none here, nothing is charged)</dt><dd>$0.00</dd></div><div class="tot"><dt>Grand Total</dt><dd>${$$(total(d))}</dd></div></dl>`;
const svT=(d,ed)=>d.ps.map((p,i)=>{const l=d.sv.filter(x=>x.p===i);return `<div class="ef-sv"><div class="ef-ch"><h4>${esc(nm(p))} <em>${p.t}</em></h4><b class="ef-cnt">${l.length} contact${l.length===1?'':'s'}</b></div>${l.map(x=>`<p>${esc(x.n)}, ${esc(x.e)} <em>EServe</em> ${ed?b('Remove','efsvdel',`data-e="${esc(x.e)}" data-p="${i}" aria-label="Remove ${esc(x.n)}"`,'ef-ln'):''}</p>`).join('')}${ed?`<details class="menu"><summary>+ Add service contact</summary><div>${b('Add me','efsvme',`data-p="${i}"`)}${b('Add from firm service contacts','efsvfirm',`data-p="${i}"`)}${b('Add from public list','efsvpub')}</div></details>`:''}</div>`}).join('');
const SV=[
 d=>card('',`<h3 class="ef-big">Case Information</h3>${d.no?note(`You are filing into case # <b>${d.no}</b>. The court’s own details cannot be changed here.`)+facts([['Case Number',d.no],['Case Name',d.t],['Court location',d.loc],['Case category',d.cat],['Case type',d.ty]]):mf('Court location',sel('loc',Object.keys(LOC),d.loc,'Select...','data-wc="efci"'),1,helpT[0])+mf('Case category',sel('cat',LOC[d.loc]||[],d.cat,'Select...','data-wc="efci"'),1,helpT[1])+mf('Case type',sel('ty',TYPE[d.cat]||[],d.ty,'Select...','data-wc="efci"'),1,helpT[2])}`,'nar'),
 d=>card('',`<h3 class="ef-big">Parties</h3>${partyT(d,1)}${d.no?note('These are the parties the court has on this case.'):`<p>${b('+ Add More','efpadd','','ef-ol')}</p>`}`),
 d=>card('',`<div class="ef-ch"><h3 class="ef-big">Filings</h3><span>Max Envelope Size: <b>2.10 GB</b></span></div>${d.fs.length?filT(d,1)+`<p>${b('+ Add More','effadd','','ef-ol')}</p>`:`<div class="ef-none">${ic('hist')}<b>No Filings Added Yet</b><span>At least one filing is required to complete the filing process.</span>${b('+ Add filing','effadd','','ef-go')}</div>`}`),
 d=>card('',`<h3 class="ef-big">Service Contacts</h3>${d.fs.some(f=>f.ft===ES)?'':note('No filing in this envelope is marked eFile and Serve, so nobody will be served.')}${svT(d,1)}`),
 d=>`<form data-f="effees" id="ef-ff" class="ef-two">${card('Payment Information',`<div class="ef-g">${mf('Payment Account',sel('pay',ACC.filter(a=>a[4]==='Active').map(a=>[a[0],a[1]]),d.pay,'Select...','data-wc="effee"'),1)}${mf('Party Responsible for Fees',sel('res',d.ps.map((p,i)=>[i,nm(p)]),d.res,'Select...','data-wc="effee"'),1)}${mf('Filing Attorney',sel('fa',ATTS,d.fa,'Select...','data-wc="effee"'),1)}${mf('Filer Type',sel('ftype',['Default'],'Default',null))}</div><p>${b('+ Add payment account','efacct','','ef-ln')}</p>`)}${card('Fee Breakdown',d.calc?feeT(d):`<p>Fill in the payment information, then calculate.</p>${b('Calculate Fees','efcalc','','ef-go')}`)}</form>`,
 d=>{const ed=i=>L(`draft-${d.id}-${i}`,'Edit','ef-ol',`aria-label="Edit ${STEP[i-1]}"`);return `<form data-f="efsub" id="ef-ff">${card('Submission Agreements <i class="ef-r">*</i>',`<label class="ef-ck"><input type="checkbox" name="ok" value="1"> I have checked that Social Security and financial account numbers are redacted, as California Rules of Court, rule 1.201, requires.</label><label class="ef-ck"><input type="checkbox" name="ok2" value="1"> The attorney has reviewed this filing and approved it.</label><p class="ef-note red" id="ef-agr">You must accept the Submission Agreements.</p>`)}</form>${card('Case Information',(d.from?note(`This is a copy of envelope ${d.from}. Please verify all information before submitting.`):'')+facts([...(d.no?[['Case Number',d.no]]:[]),['Court location',d.loc],['Case category',d.cat],['Case type',d.ty]]),'',ed(1))}${card('Parties',partyT(d),'',ed(2))}${card('Filings',filT(d),'',ed(3))}${card('Service Contacts',svT(d),'',ed(4))}${card('Fees',facts([['Payment Account',ACC.find(a=>a[0]===d.pay)?.[1]],['Party Responsible for Fees',esc(nm(d.ps[d.res]))],['Filing Attorney',d.fa]])+feeT(d),'',ed(5))}`}];
// what stops the next step
const STOP=[d=>!(d.loc&&d.cat&&d.ty)&&'Fill in the court location, case category and case type',d=>d.ps.some(p=>!nm(p))&&'Add the details of every required party',d=>!d.fs.length&&'At least one filing is required',d=>d.fs.some(f=>f.ft===ES)&&!d.sv.length&&'You chose eFile and Serve. Add at least one service contact',d=>!(d.pay&&d.res!==''&&d.fa)?'Fill in the payment account, the party responsible and the filing attorney':!d.calc&&'Choose Calculate Fees first'];
const draftView=(d,i,sub)=>{const n=Math.min(i,d.max);if(n===3&&sub==='f'){if(ED&&ED.d===d.id)return filingView(d)}
 return page('',d.no?`Case # ${d.no} - ${esc(d.t)}`:'New Case Filing',`<ol class="ef-steps">${STEP.map((s,k)=>`<li class="${k+1===n?'on':k+1<d.max||k+1<n?'ok':''}">${k+1<=d.max&&k+1!==n?L(`draft-${d.id}-${k+1}`,`<b>${k+1<d.max?'✓':k+1}</b><u>${s}</u>`):`<span ${k+1===n?'aria-current="step"':''}><b>${k+1}</b><u>${s}</u></span>`}</li>`).join('')}</ol>${SV[n-1](d)}`,`<span class="ef-dn">Draft # ${d.id} ${ic('info')}</span>`,
 `<span class="ef-nav">${b('Save Draft and Exit','efexit','','ef-ol')}<span></span>${n>1?L(`draft-${d.id}-${n-1}`,`← ${STEP[n-2]}`,'ef-ol'):''}${n<6?b(`${STEP[n]} →`,'efnext',`data-d="${d.id}" data-n="${n}"`,'ef-go'):b('Submit','efsubmit','','ef-go')}</span>`)};
// one filing: requirements, additional services, communications
const TABS=['Filing Requirements','Additional Services','Communications'];
const docRow=(l,k,f,s,req)=>`<div class="ef-doc"><b>${l}${req?' <i class="ef-r">*Required</i>':''}</b><span>${f?`${esc(f)} <em>${D[f].pg} page${D[f].pg>1?'s':''}</em>`:'Drag files here or'} ${b(f?'Replace':'Select files','efpick',`data-k="${k}" aria-label="${f?'Replace':'Select files for'} ${l}"`,'ef-ol')}${f&&!req?b('Remove','efunpick',`data-k="${k}" aria-label="Remove ${esc(f)}"`,'ef-ln'):''}</span>${f?mf('Security',sel('sec'+k,['Public','Confidential'],s||'','Select...'),1):''}</div>`;
const filingView=d=>{const f=ED.f,t=ED.tab;return page('',d.no?`Case # ${d.no} - ${esc(d.t)}`:'New Case Filing',`<form data-f="effil" class="ef-win"><div class="ef-bar"><h3>Edit Filing Details</h3>${b('×','effcan','aria-label="Close"','ef-x')}</div><div class="ef-tabs">${TABS.map((x,i)=>b(x+(i===0&&!(f.code&&f.lead&&f.ft)?WARN:''),'eftab',`data-i="${i}"`,i===t?'on':'')).join('')}</div>
${t===0?card('Filing Type <i class="ef-r">*Required</i>',`<div class="ef-ty">${[[EO,'Pick eFile Only to just electronically file your papers.'],[ES,'Electronically file your papers with the court and have your documents sent to the selected service contacts.']].map(([v,x])=>`<label><input type="radio" name="ft" value="${v}" ${f.ft===v?'checked':''}><b>${v}</b><span>${x}</span></label>`).join('')}</div>`)+card('Filing Information',`<div class="ef-g one">${mf('Filing Code',sel('code',CODE[d.cat]||[],f.code),1)}${mf('Client Reference Number',inp('ref',f.ref))}${mf('Filing Description',inp('desc',f.desc))}${mf('Comments to Court',`<textarea name="com" id="ef-com" rows="2">${esc(f.com)}</textarea>`)}</div><fieldset class="ef-on"><legend>Filing on behalf of <i class="ef-r">*</i></legend>${d.ps.map((p,i)=>`<label class="ef-ck"><input type="checkbox" name="on" value="${i}" ${f.on.includes(i)?'checked':''}> ${esc(nm(p))}, ${p.t}</label>`).join('')}</fieldset>`)+card('Upload Documents',`<p>If you have more than one lead document to file, add another filing for it.</p>${docRow('Lead Document','m',f.lead,f.sec,1)}${f.ats.map((a,i)=>docRow('Attachment '+(i+1),i,a.f,a.sec)).join('')}${docRow('Attachments','n','')}`)
 :t===1?card('Additional Services',`<p>Extra services, such as certified copies, that the court offers with this filing. None are needed for these cases.</p><label class="ef-ck"><input type="checkbox" name="cert" value="1" ${f.cert?'checked':''}> Certified copy</label>`)
 :card('Communications',`<p>If you want someone to receive emails, enter their email address below. If the court rejects a filing, these addresses do not receive the notice.</p>${mf('Courtesy Copies',inp('cc',f.cc),0,'These people receive a file-stamped copy if the court accepts the filing.')}${mf('Preliminary Copies',inp('pc',f.pc),0,'These people receive a copy as soon as the filing is submitted. It is not file-stamped.')}`)}
<div class="ef-end">${b('Cancel','effcan','','ef-ol')}<button class="ef-go">Save</button></div></form>`,`<span class="ef-dn">Draft # ${d.id} ${ic('info')}</span>`)};
const grab=()=>{const m=document.querySelector('#lab form[data-f=effil]');if(!m||!ED)return;const v=Object.fromEntries(new FormData(m)),f=ED.f;for(const k of ['ft','code','ref','desc','com','cc','pc'])if(k in v)f[k]=v[k].trim();if(ED.tab===0)f.on=new FormData(m).getAll('on').map(Number);if(ED.tab===1)f.cert=!!v.cert;if('secm' in v)f.sec=v.secm;f.ats.forEach((a,i)=>{if(`sec${i}` in v)a.sec=v['sec'+i]})};
const cur=()=>byD((location.hash.match(/^#efile-draft-(\d+)/)||[])[1]);
CH.efci=t=>{const d=cur();if(!d)return;d[t.name]=t.value;if(t.name==='loc'){if(!LOC[t.value]?.includes(d.cat))d.cat=d.ty=''}if(t.name==='cat'||t.name==='loc')if(!TYPE[d.cat]?.includes(d.ty))d.ty='';
 if(d.cat&&!NEED[d.cat].every(n=>d.ps.some(p=>p.t===n))){d.ps=NEED[d.cat].map(n=>per(n,'','',''));d.fs=[];d.sv=[];d.res=''}d.calc=0;d.max=Math.min(d.max,1);save();render();document.getElementById('ef-'+t.name)?.focus()};
CH.effee=t=>{const d=cur();if(!d)return;d[t.name]=t.name==='res'&&t.value!==''?+t.value:t.value;d.calc=0;d.max=Math.min(d.max,5);save();render();document.getElementById('ef-'+t.name)?.focus()};
A.efnext=x=>{const d=byD(x.d),n=+x.n,e=STOP[n-1](d);if(e)return toast(e);d.max=Math.max(d.max,n+1);save();go('efile','draft',d.id,n+1);scrollTo(0,0)};
A.efexit=()=>{go('efile','drafts');toast('Your draft is saved. Find it under Filing History, Filing Drafts')};
A.efcalc=()=>{const d=cur();if(!(d.pay&&d.res!==''&&d.fa))return toast('Fill in the payment account, the party responsible and the filing attorney');d.calc=1;save();render()};
F.effees=()=>A.efcalc();
A.efacct=()=>toast('The practice card is already set up. Never type a real card or bank number here');
// parties
const partyForm=(d,i,p)=>ask(`<form class="form ef-dlg" data-f="efp" data-i="${i}"><h2>Edit Party Details</h2><div class="ef-tg"><label><input type="radio" name="k" value="p" data-wc="efpk" ${p.k==='p'?'checked':''}> Person</label><label><input type="radio" name="k" value="e" data-wc="efpk" ${p.k==='e'?'checked':''}> Entity</label></div>
${i<0?mf('Party Type',sel('t',MORE,p.t),1):`<p><b>Party Type:</b> ${p.t}</p>`}<h3>Party Information</h3><div class="ef-g"><div class="ef-pp" ${p.k==='e'?'hidden':''}>${mf('First Name',inp('f',p.f),1)}${mf('Middle Name',inp('m',p.m))}${mf('Last Name',inp('l',p.l),1)}${mf('Suffix',sel('sx',['Jr.','Sr.','II','III'],p.sx))}</div><div class="ef-pe" ${p.k==='e'?'':'hidden'}>${mf('Entity Name',inp('org',p.org),1)}</div>${p.t==='Decedent'?mf('Date of Death',inp('dod',p.dod,'type="date"'),1):''}</div>
<h3>Contact Information</h3><div class="ef-g">${mf('Address',inp('ad',p.ad))}${mf('City',inp('ci',p.ci))}${mf('State',sel('stt',['California','Oregon','Nevada','Arizona'],p.stt))}${mf('ZIP Code',inp('zip',p.zip))}</div><h3>Attorney Information</h3>${mf('Lead Attorney',sel('at',ATTS,p.at,'None (self-represented)'))}<footer>${b('Cancel','shut')}<button class="go">Save</button></footer></form>`);
CH.efpk=t=>{const f=t.form;f.querySelector('.ef-pp').hidden=t.value==='e';f.querySelector('.ef-pe').hidden=t.value!=='e'};
A.efparty=x=>{const d=cur();partyForm(d,+x.i,d.ps[+x.i])};A.efpadd=()=>partyForm(cur(),-1,per('','','',''));
A.efpdel=x=>{const d=cur(),i=+x.i;d.ps.splice(i,1);d.fs.forEach(f=>f.on=f.on.filter(o=>o!==i).map(o=>o>i?o-1:o));d.sv=d.sv.filter(s=>s.p!==i).map(s=>({...s,p:s.p>i?s.p-1:s.p}));d.res='';d.calc=0;save();render()};
F.efp=(_,v,f)=>{const d=cur(),i=+f.dataset.i,o=d.ps[i],p={...v,t:i<0?v.t:o.t};if(!p.t)return toast('Choose the party type');if(p.k==='e'?!p.org:!(p.f&&p.l))return toast(p.k==='e'?'Enter the entity’s name':'Enter the first and last name');if('dod' in v&&!v.dod)return toast('Enter the date of death');if(i<0)d.ps.push(p);else d.ps[i]=p;save();shut();render()};
// filings
A.effadd=()=>{const d=cur();ED={d:d.id,i:-1,tab:0,f:fil('','','',{ref:'',ft:'',on:[],sec:''})};go('efile','draft',d.id,3,'f')};
A.effed=x=>{const d=cur();ED={d:d.id,i:+x.i,tab:0,f:copy(d.fs[+x.i])};go('efile','draft',d.id,3,'f')};
A.effdel=x=>{const d=cur();d.fs.splice(+x.i,1);d.calc=0;d.max=Math.min(d.max,3);save();render()};
A.eftab=x=>{grab();ED.tab=+x.i;render()};A.effcan=()=>{const d=cur();ED=null;go('efile','draft',d.id,3)};
F.effil=()=>{grab();const d=cur(),f=ED.f,no=t=>{if(ED.tab){ED.tab=0;render()}toast(t)};if(!f.ft)return no('Choose the filing type');if(!f.code)return no('Choose the filing code');if(!f.on.length)return no('Choose who the filing is on behalf of');if(!f.lead)return no('Select the lead document');if(!f.sec||f.ats.some(a=>!a.sec))return no('Choose the security of each document');
 if([f.lead,...f.ats.map(a=>a.f)].some(n=>!/\.pdf$/.test(n)))return no('The court takes PDF files only. Choose the PDF');if(ED.i<0)d.fs.push(f);else d.fs[ED.i]=f;d.calc=0;ED=null;save();go('efile','draft',d.id,3)};
const folder=k=>ask(`<div class="form wide"><h2>${k==null?'Practice folder':'Select a file'}</h2><p>The firm’s practice documents. Your own computer’s files are never used here.</p>${[G1,G2,...(H.S.path2?[G3]:[])].map(g=>`<h3>${g}</h3>${Object.entries(D).filter(x=>x[1].m===g).map(([n,x])=>`<div class="ef-fi"><span>${esc(n)} <small>${x.pg} page${x.pg>1?'s':''}</small></span>${b('Read','efread',`data-n="${esc(n)}" data-k="${k??''}" aria-label="Read ${esc(n)}"`)}${k==null?'':b('Choose','efuse',`data-n="${esc(n)}" data-k="${k}" aria-label="Choose ${esc(n)}"`,'go')}</div>`).join('')}`).join('')}<footer>${b('Close','shut')}</footer></div>`);
const paper=(n,st)=>`<article class="paper"><p class="mock">MOCK DOCUMENT. Fictional, for training only.</p>${st?`<p class="ef-stamp">PRACTICE FILE STAMP<br>Electronically FILED ${us(st.d)} ${st.tm}<br>Superior Court of California, County of Los Angeles<br>Case # ${st.no}</p>`:''}<h2>${esc(n.replace(/\.\w+$/,''))}</h2>${docBody(D[n].x)}</article>`;
A.effolder=()=>{grab();folder()};A.efpick=x=>{grab();folder(x.k)};A.efback=x=>folder(x.k||null);
A.efread=x=>ask(`<div class="form wide">${paper(x.n)}<footer>${b('Back to the folder','efback',`data-k="${x.k}"`)}${x.k?b('Choose this file','efuse',`data-n="${esc(x.n)}" data-k="${x.k}"`,'go'):''}</footer></div>`);
A.efuse=x=>{if(!ED)return shut();const f=ED.f;if(x.k==='m')f.lead=x.n;else if(x.k==='n')f.ats.push({f:x.n,sec:''});else f.ats[+x.k].f=x.n;shut();render()};
A.efunpick=x=>{grab();ED.f.ats.splice(+x.k,1);render()};
// service contacts on an envelope
const addSv=(p,c)=>{const d=cur();if(d.sv.some(x=>x.e===c.e&&x.p===p))return toast('That contact is already on this party');d.sv.push({p,n:`${c.f} ${c.l}`,e:c.e});save();shut();render()};
A.efsvme=x=>addSv(+x.p,{f:'Practice',l:'Filer',e:'filer@practicefirm.example'});A.efsvpub=()=>toast('The public list is empty on this practice copy. Use the firm’s own service contacts');
A.efsvfirm=x=>ask(`<div class="form"><h2>Firm Service Contacts</h2>${C().cs.map((c,i)=>`<div class="ef-fi"><span>${esc(c.f)} ${esc(c.l)}<br><small>${esc(c.e)}</small></span>${b('Add','efsvadd',`data-i="${i}" data-p="${x.p}" aria-label="Add ${esc(c.f)} ${esc(c.l)}"`,'go')}</div>`).join('')}<p>Not in the list? Save this draft, then add the person under Firm Service Contacts.</p><footer>${b('Close','shut')}</footer></div>`);
A.efsvadd=x=>addSv(+x.p,C().cs[+x.i]);A.efsvdel=x=>{const d=cur();d.sv=d.sv.filter(s=>!(s.e===x.e&&s.p===+x.p));save();render()};

// ---- submitting: the practice clerk reads the envelope at once and accepts or rejects it, with the reasons a clerk or the attorney would give
H.EF={text:n=>D[n].x,PAS,DIS,WH,FNO};   // (for path-family.js)
const review=d=>{const w=[],files=d.fs.flatMap(f=>[{n:f.lead,s:f.sec},...f.ats.map(a=>({n:a.f,s:a.sec}))]);let task='';
 for(const x of files){if(D[x.n].bad)w.push(`${x.n} cannot be filed. ${D[x.n].bad}`);if(D[x.n].conf&&x.s!=='Confidential')w.push(`${x.n} must have its security set to Confidential.`);if(!D[x.n].conf&&!D[x.n].bad&&x.s!=='Public')w.push(`${x.n} is a public paper. Its security should be Public.`)}
 const one=(code,file)=>{const l=d.fs.filter(f=>f.code===code&&f.lead===file);if(!l.length){if(!d.fs.some(f=>f.lead===file))w.push(`${file} should be the lead document of its own filing.`);else w.push(`${file} has the wrong filing code. It should be ${code}.`)}else if(l.length>1)w.push(`${file} is in the envelope twice.`);return l[0]};
 const count=n=>{if(d.fs.length!==n)w.push(`The envelope should have ${n===1?'one filing':n+' filings'}, not ${d.fs.length}.`);if(d.fs.some(f=>f.ats.length))w.push('Each paper is a filing of its own here. None of them is an attachment.')};
 const pay=(p,a)=>{if(d.pay!=='card')w.push('The client has no fee waiver. Use the Practice Firm Card.');if(nm(d.ps[d.res])!==p)w.push(`The party responsible for fees should be ${p}.`);if(d.fa!==a)w.push(`The filing attorney should be ${a}.`);const i=d.ps.findIndex(x=>nm(x)===p);if(d.fs.some(f=>f.on.length!==1||f.on[0]!==i))w.push(`Every paper is filed on behalf of ${p}, and nobody else.`)};
 if(!d.no&&H.S.path2&&(d.cat==='Family'||files.some(x=>D[x.n].m===G3))){if(d.loc!==PAS)w.push('The case belongs at the Pasadena Courthouse, Los Angeles Superior Court.');if(d.ty!==DIS)w.push('The case type should be Family, Dissolution with Minor Children.');
  const pe=d.ps.find(p=>p.t==='Petitioner'),re=d.ps.find(p=>p.t==='Respondent');if(!pe||nm(pe)!==NF)w.push(`The petitioner should be ${NF}.`);else if(pe.at!==WH)w.push(`The petitioner’s lead attorney should be ${WH}.`);if(!re||nm(re)!==EV)w.push(`The respondent should be ${EV}.`);else if(re.at)w.push('The respondent has no attorney yet.');if(d.ps.length>2)w.push('Only the petitioner and the respondent are parties. A child is not a party.');
  one('Petition for Dissolution','Fairbanks Petition FL-100, signed.pdf');one('Summons','Fairbanks Summons FL-110.pdf');one('Declaration Under UCCJEA','Fairbanks UCCJEA Declaration FL-105.pdf');count(3);if(d.fs.some(f=>f.ft!==EO))w.push('Nobody is served through the site. Every filing should be eFile Only.');pay(NF,WH)}
 else if(!d.no){task='probate';if(d.loc!==MOSK)w.push('The case belongs at the Stanley Mosk Courthouse, Los Angeles Superior Court.');if(d.cat!=='Probate'||d.ty!==LET)w.push('The case type should be Probate, letters of administration. There is no will.');
  const pe=d.ps.find(p=>p.t==='Petitioner'),de=d.ps.find(p=>p.t==='Decedent');if(!pe||nm(pe)!=='Siobhan Brennan')w.push('The petitioner should be Siobhan Brennan.');else if(pe.at!==HO)w.push(`The petitioner’s lead attorney should be ${HO}.`);if(!de||nm(de)!=='Kevin James Brennan')w.push('The decedent should be Kevin James Brennan, with his middle name.');else{if(de.dod!=='2026-10-14')w.push('The date of death does not match the petition. It is 10/14/2026.');if(de.at)w.push('The decedent has no attorney.')}if(d.ps.length>2)w.push('Only the petitioner and the decedent are entered as parties.');
  one(PLA,'Brennan Petition DE-111, signed.pdf');one(DUT,'Brennan Duties and Liabilities DE-147.pdf');one(SUP,'Brennan Confidential Supplement DE-147S.pdf');count(3);if(d.fs.some(f=>f.ft!==EO))w.push('Nobody is served through the site yet. Every filing should be eFile Only.');pay('Siobhan Brennan',HO)}
 else{if(d.no!==CNO)w.push(`This is not the Castellanos case. Theirs is ${CNO}.`);
  if(d.fs.some(f=>f.code===RFO||/FL-300|FL-150/.test(f.lead))){task='refile';one(RFO,'Castellanos Request for Order FL-300.pdf');one(IED,'Castellanos Income and Expense Declaration FL-150, redacted.pdf');count(2);if(d.fs.some(f=>f.ft!==ES))w.push('Mr. Ito must be served with both papers. Each filing should be eFile and Serve.');const r=d.ps.findIndex(p=>p.t==='Respondent');if(!d.sv.some(s=>s.e.toLowerCase()===ITO&&s.p===r))w.push(`Mr. Ito (${ITO}) should be a service contact of the Respondent, Marco.`)}
  else{task='pos';one(POS,'Castellanos Proof of Service FL-115, signed.pdf');count(1);if(d.fs.some(f=>f.ft!==EO))w.push('The attorney asked for eFile Only.')}pay('Ana Castellanos',WH)}
 return {task,w}};
A.efsubmit=()=>{document.getElementById('ef-ff')?.requestSubmit()};
F.efsub=(_,v)=>{const d=cur(),s=C(),stop=STOP.map(f=>f(d)).find(Boolean);if(!v.ok||!v.ok2){const e=document.getElementById('ef-agr');e.scrollIntoView({block:'center'});return toast('You must accept the Submission Agreements')}if(stop)return toast(stop);
 const {task,w}=review(d),ok=!w.length,e={...copy(d),id:s.n,d:TODAY,tm:now(),fee:ok?total(d):0,why:w,fs:copy(d.fs).map(f=>({...f,st:ok?'Accepted':'Rejected'})),mine:1};s.n+=7;s.drafts=s.drafts.filter(x=>x!==d);
 if(ok&&!e.no){e.no=task?'26STPB'+s.pn++:FNO;e.t=task?G2:G3;s.cases.push({no:e.no,t:e.t,loc:e.loc,cat:e.cat,ty:e.ty,ps:copy(e.ps)})}s.env.unshift(e);if(task)did(task,null,{ok});save();
 // (a new address closes any window, so this one opens right after it)
 addEventListener('hashchange',()=>ask(`<div class="form ef-sent"><h2>Envelope Submitted</h2><span class="ef-rk" aria-hidden="true">🚀</span><p><b>Envelope # ${e.id} has been submitted successfully.</b></p><p>On the real site the clerk reviews it later, often the next court day. Here the practice clerk has already looked: ${chip(ok?'Accepted':'Rejected')}</p><footer>${b('Return to dashboard','efhome')}${b('View Receipt','shut','','go')}</footer></div>`),{once:true});go('efile','env',e.id)};
A.efhome=()=>{shut();go('efile','home')};

// ---- filing history and one envelope
const acts=e=>`<details class="menu ef-act"><summary>Actions</summary><div>${L('env-'+e.id,'Envelope details')}${e.no?b('File Into Case','efinto',`data-n="${e.no}"`):''}${e.no?b('View Service Contacts','efvsc',`data-i="${e.id}"`):''}${e.no?b('Bookmark case','efmark',`data-n="${e.no}"`):''}${e.fs[0].st==='Rejected'?b('Copy Envelope','efcopy',`data-i="${e.id}"`):'<span class="ef-off">Copy Envelope</span>'}</div></details>`;
const envCard=e=>`<article class="ef-env"><header><span>Submitted: ${us(e.d)} ${e.tm}</span><span class="ef-ac">${acts(e)}</span></header><div class="ef-eh">${ic(e.no?'case':'mail')}<div><span>${esc(title(e))}</span><h3>${L('env-'+e.id,who(e))}</h3>${e.no?`<span>Envelope # ${e.id}</span>`:''}</div><p>Submitted By: <b>${USER}</b><br>Filing Attorney: <b>${e.fa}</b></p></div>${T(['Filing Status','Filing Code','Filing Type','Filing Description','Client Ref #'],e.fs.map(f=>[chip(f.st),esc(f.code),f.ft,esc(f.desc)||'None',esc(f.ref)||'None']))}</article>`;
const side=on=>`<nav class="ef-side" aria-label="Filing lists">${L('history','Filing History',on==='h'?'on':'')}${L('drafts','Filing Drafts',on==='d'?'on':'')}</nav>`;
const listed=()=>C().env.filter(e=>(!FX.loc||e.loc===FX.loc)&&(!FX.st||e.fs.some(f=>f.st===FX.st))&&(!FX.no||clean(e.no).includes(clean(FX.no)))&&(!FX.en||String(e.id).includes(FX.en)));
A.effilter=()=>ask(`<form class="form ef-dlg" data-f="effx"><h2>Filters</h2><p>${Object.values(FX).filter(Boolean).length} filter applied ${b('Reset all','effx0','','ef-ln')}</p>${mf('Location',sel('loc',Object.keys(LOC),FX.loc,'Any Location'))}${mf('Status',sel('st',['Accepted','Rejected'],FX.st,'All Statuses'))}${mf('Case Number',inp('no',FX.no))}${mf('Envelope Number',inp('en',FX.en))}<footer>${b('Close','shut')}<button class="go">Apply Filter</button></footer></form>`);
F.effx=(_,v)=>{FX=v;shut();render()};A.effx0=()=>{FX={};shut();render()};
A.efinto=x=>{const c=byC(x.n);if(c)go('efile','draft',intoCase(c).id,2)};
A.efmark=x=>{const s=C(),i=s.marks.indexOf(x.n);i<0?s.marks.push(x.n):s.marks.splice(i,1);save();render();toast(i<0?'The case is bookmarked':'The bookmark is removed')};
A.efcopy=x=>{const e=byE(x.i),d=newDraft({...copy(e),id:C().dn++,d:TODAY,tm:now(),from:e.id,calc:0,max:5,why:undefined,mine:undefined});d.fs.forEach(f=>delete f.st);save();go('efile','draft',d.id,1);toast('A copy is open. Check every step, then submit it')};
A.efvsc=x=>{const e=byE(x.i);ask(`<div class="form"><h2>Case Service Contacts</h2>${svT(e)}<footer>${b('Close','shut')}</footer></div>`)};
A.efdoc=x=>{const e=byE(x.i),f=e.fs[+x.f],n=x.n,st=x.k==='c';if(st&&e.no===FNO&&/FL-100/.test(n)&&!e.seen){e.seen=1;save();render()}ask(`<div class="form wide">${paper(n,st&&e)}<footer>${b('Close','shut')}${b('Print or save as PDF','print','','go')}</footer></div>`);if(e.id===17231166&&f.lead===n&&+x.f===0)did('stamp',null,{ok:st})};
const envView=e=>page('history',`Envelope Details - ${who(e)}`,`${e.why?.length?`<section class="ef-card ef-rej"><div class="ef-ch"><h3>Rejected: reason from the ${e.mine?'practice ':''}clerk</h3></div><ul>${e.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul><p>No fee was charged. ${b('Copy Envelope','efcopy',`data-i="${e.id}"`,'ef-go')}</p></section>`:e.mine?`<section class="ef-card ef-acc"><h3>Accepted by the practice clerk</h3><p>Everything matches the attorney’s instructions. ${e.fs.some(f=>f.ft===ES)?'The service contacts were sent their copies. ':''}Save the court copy to the client’s file.</p></section>`:''}
${card('Envelope',facts([['Envelope ID',e.id],['Submitted Date',`${us(e.d)} ${e.tm}`],['Submitted By',USER]]))}${card('Case Information',facts([['Case Number',e.no||'Not assigned yet'],['Location',e.loc],['Case Category',e.cat],['Case Type',e.ty]]))}${card('Parties',partyT(e))}
${card('Filings',e.fs.map((f,i)=>`<details class="ef-fd" ${e.fs.length===1||e.mine?'open':''}><summary>${chip(f.st)} <b>${esc(f.code)}</b> <span>${f.ft}</span></summary>${T(['Document','Security','Download'],[[f.lead,f.sec],...f.ats.map(a=>[a.f,a.sec])].map(([n,s])=>[esc(n),s,b('Original File','efdoc',`data-i="${e.id}" data-f="${i}" data-n="${esc(n)}" data-k="o" aria-label="Original File, ${esc(n)}"`,'ef-ln')+' '+(f.st==='Accepted'?b('Court Copy','efdoc',`data-i="${e.id}" data-f="${i}" data-n="${esc(n)}" data-k="c" aria-label="Court Copy, ${esc(n)}"`,'ef-ln'):'')]))}</details>`).join(''))}
${card('Service Contacts',svT(e))}${card('Fees',facts([['Payment Account',ACC.find(a=>a[0]===e.pay)?.[1]],['Filing Attorney',e.fa],['Party Responsible',esc(nm(e.ps[e.res]))],['Total',$$(e.why?.length?0:e.fee)]]))}`,`<span class="ef-ac">${b('Print','print','','ef-go')}${L('history','Close','ef-ol')}</span>`);

// ---- the other pages
const mini=(h,l,lk)=>card(h,`<div class="ef-ml">${l.join('')||'<p>Nothing here yet.</p>'}</div>${lk}`,'ef-m');
const findForm=()=>`<form data-f="effind">${card('',`<h3 class="ef-big">Search for Case</h3>${mf('Location',sel('loc',Object.keys(LOC),Q?.loc),1)}<div class="ef-tg"><label><input type="radio" name="by" value="no" data-wc="efby" ${Q?.by!=='nm'?'checked':''}> Search by Case Number</label><label><input type="radio" name="by" value="nm" data-wc="efby" ${Q?.by==='nm'?'checked':''}> Search by Party Name</label></div>${note('If you are not sure your case number is correct, refer to the formatting instructions for the selected court. Los Angeles family cases look like 26PDFL01234.')}${mf(Q?.by==='nm'?'Party Name':'Case Number',inp('q',Q?.q),1)}<div class="ef-end">${L('home','Cancel','ef-ol')}<button class="ef-go">Search</button></div>`,'nar')}</form>`;
const caseT=l=>l.map(c=>`<article class="ef-env"><div class="ef-eh">${ic('case')}<div><span>${esc(c.t)}</span><h3>Case # ${c.no}</h3><span>${c.loc}<br>${c.cat}, ${c.ty}</span></div><p class="ef-ac">${b(C().marks.includes(c.no)?'Remove bookmark':'Bookmark','efmark',`data-n="${c.no}" aria-label="Bookmark ${c.no}"`,'ef-ol')}${b('File into case','efinto',`data-n="${c.no}" aria-label="File into case ${c.no}"`,'ef-go')}</p></div></article>`).join('');
CH.efby=t=>{const f=t.form;Q={loc:f.loc.value,by:t.value,q:''};render()};
F.effind=(_,v)=>{Q=v;if(!v.loc)return toast('Choose the court location');if(!v.q)return toast(v.by==='nm'?'Enter a party’s name':'Enter the case number');go('efile','results')};
const found=()=>C().cases.filter(c=>c.loc===Q.loc&&(Q.by==='nm'?c.ps.some(p=>nm(p).toLowerCase().includes(Q.q.toLowerCase())):clean(c.no)===clean(Q.q)));
const fm=on=>`<nav class="ef-side" aria-label="Firm management">${[['firm','Firm Details'],['firm-att','Attorneys'],['firm-pay','Payment Accounts']].map(([k,t])=>L(k,t,k===on?'on':'')).join('')}</nav>`;
const V={
 home:()=>{const s=C();return page('home','',`<div class="ef-dash">${card('Start Filing',`<p>Click on START FILING to select your filing options.</p>${L('start','Start filing','ef-go wide')}`,'ef-m')}
 ${mini('Filing History',s.env.slice(0,3).map(e=>`<div>${L('env-'+e.id,who(e))}<span>Envelope # ${e.id} Submitted ${us(e.d)} ${e.tm}</span><span>Filings: ${e.fs[0].st} (${e.fs.length})</span></div>`),L('history','View filing history','ef-vw'))}
 ${mini('Drafts',s.drafts.slice(0,3).map(d=>`<div>${L(`draft-${d.id}-${d.max}`,d.no?'Case # '+d.no:'Draft # '+d.id)}<span>Draft # ${d.id} Started ${us(d.d)} ${d.tm}</span></div>`),L('drafts','View my drafts','ef-vw'))}
 ${mini('Case Search',Q?.q?[`<div>${L('results',`${Q.by==='nm'?'Party':'Case #'} ‘${esc(Q.q)}’`)}<span>${Q.loc}</span></div>`]:[],L('search','Search cases','ef-vw'))}
 ${mini('Bookmarks',s.marks.map(byC).filter(Boolean).map(c=>`<div>${b(`${c.no} - ${esc(c.t)}`,'efinto',`data-n="${c.no}"`,'ef-ln')}<span>${c.loc}</span></div>`),L('bookmarks','View my bookmarks','ef-vw'))}
 ${mini('Templates',[],L('templates','View my templates','ef-vw'))}</div>${note('This is a training page. Nothing here reaches a court, and there is no sign-in. Never type a real password, card number or client detail.')}`)},
 start:()=>page('',`${L('home','←','ef-bk','aria-label="Back to the dashboard"')} Start Filing`,`<div class="ef-st">${card('',`<span class="ef-rd">${ic('mail')}</span><h3>File New Case</h3><p>If you do not have a case number and you want to start a new case for the first time.</p>${b('Start new case','efnew','','ef-go wide')}`)}${card('',`<span class="ef-rd">${ic('find')}</span><h3>File Into Existing Case</h3><p>If the case was started by you or someone else and you have the case number or names of the parties to find the case.</p>${L('search','File into existing case','ef-go wide')}`)}</div>`),
 search:()=>page('search','Case Search',findForm()),
 results:()=>{if(!Q?.loc||!Q.q)return V.search();const l=found();return page('search','Case Search Results',`<p>${l.length} result${l.length===1?'':'s'} for <b>${esc(Q.q)}</b>, ${Q.loc}. ${L('search','Change the search')}</p>${caseT(l)||card('No Results Found','<p>Check the court location and the number. An accepted envelope in Filing History shows the case number exactly as the court wrote it.</p>')}`)},
 history:()=>{const l=listed();return page('history','Filing History',`<div class="ef-sp">${side('h')}<div class="ef-li"><p class="ef-ch"><span>Sort by: <b>Newest to Oldest</b></span><span>${l.length} result${l.length===1?'':'s'}</span></p>${l.map(envCard).join('')||'<p>No envelope fits these filters.</p>'}</div></div>`,b('Filter','effilter','','ef-go'))},
 drafts:()=>page('history','Filing Drafts',`<div class="ef-sp">${side('d')}<div class="ef-li">${C().drafts.map(d=>`<article class="ef-env"><div class="ef-eh">${ic('hist')}<div><span>${esc(title(d))}</span><h3>${L(`draft-${d.id}-${d.max}`,'Draft # '+d.id)}</h3><span>${d.no?'Case # '+d.no:'New case'}. Started ${us(d.d)} ${d.tm}</span></div><p class="ef-ac">${b('Delete','efddel',`data-i="${d.id}" aria-label="Delete draft ${d.id}"`,'ef-ol')}${L(`draft-${d.id}-${d.max}`,'Resume','ef-go',`aria-label="Resume draft ${d.id}"`)}</p></div></article>`).join('')||'<p>You have no drafts. A filing you start is saved here until you submit it.</p>'}</div></div>`),
 bookmarks:()=>page('bookmarks','Bookmarks',caseT(C().marks.map(byC).filter(Boolean))||'<p>You have no bookmarks.</p>'),
 templates:()=>page('templates','Templates',card('Templates','<p>There are no templates yet. A template saves the parts of a filing that repeat. These practice cases do not need one.</p>')),
 firm:a=>{const k=a[0];return page('firm','Firm Management',`<div class="ef-sp">${fm(k?'firm-'+k:'firm')}<div>${k==='att'?card('Attorneys',T(['Name','Bar number','Status'],ATTS.map((x,i)=>[x,'PRACTICE-'+(101+i),chip('Active')]))):k==='pay'?card('Firm Payment Accounts',T(['Account Name','Payment Type','Expiration Date','Status'],ACC.map(x=>[x[1],x[2],x[3]||'None',chip(x[4])])),'',b('+ Add account','efacct','','ef-go')):card('Firm Details',facts([['Firm Name','Practice Firm'],['Address','100 Practice Way, Los Angeles, CA 90012'],['Phone','(213) 555-0100'],['Firm Administrator',USER]]))}</div></div>`)},
 contacts:()=>page('contacts','Service Contacts',card('Firm Service Contacts',T(['First Name','Last Name','Email Address','Firm Name','Actions'],C().cs.map((c,i)=>[esc(c.f),esc(c.l),esc(c.e),esc(c.firm)||'None',b('Edit','efcon',`data-i="${i}" aria-label="Edit ${esc(c.f)} ${esc(c.l)}"`,'ef-ln')+' '+(i?b('Delete','efcdel',`data-i="${i}" aria-label="Delete ${esc(c.f)} ${esc(c.l)}"`,'ef-ln'):'')])),'',b('+ Add Contact','efcon','data-i="-1"','ef-go'))),
 reports:()=>page('reports','Reports',card('Filing Totals',facts([['Envelopes',C().env.length],['Accepted',C().env.filter(e=>e.fs[0].st==='Accepted').length],['Rejected',C().env.filter(e=>e.fs[0].st==='Rejected').length],['Court fees charged',$$(C().env.reduce((a,e)=>a+(e.why?.length?0:e.fee),0))]])))};
A.efnew=()=>go('efile','draft',newDraft({}).id,1);
A.efddel=x=>{const s=C();s.drafts=s.drafts.filter(d=>String(d.id)!==x.i);save();render()};
A.efcon=x=>{const c=C().cs[+x.i]||{};ask(`<form class="form ef-dlg" data-f="efcon" data-i="${x.i}"><h2>${+x.i<0?'Add':'Update'} Service Contact</h2><div class="ef-g">${mf('First Name',inp('f',c.f,'required'),1)}${mf('Last Name',inp('l',c.l,'required'),1)}</div>${mf('Email Address',inp('e',c.e,'required'),1)}${mf('Firm Name',inp('firm',c.firm))}${mf('Administrative Copy',inp('ad',c.ad),0,'An assistant’s address that gets a copy of everything served.')}<footer>${b('Cancel','shut')}<button class="go">Save</button></footer></form>`)};
F.efcon=(_,v,f)=>{if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.e))return toast('That is not a complete email address');const s=C(),i=+f.dataset.i;if(i<0)s.cs.push(v);else s.cs[i]=v;did('contact',null,{ok:v.e.toLowerCase()===ITO&&/^kenji$/i.test(v.f)&&/^ito$/i.test(v.l)});save();shut();render();toast(`${v.f} ${v.l} is saved. Check the address letter by letter`)};
A.efcdel=x=>{C().cs.splice(+x.i,1);save();render()};
A.efrail=()=>{RO=!RO;render()};A.efme=()=>toast('You are the practice filer. There is no sign-in on this copy');
A.efhelp=()=>ask(`<div class="form"><h2>Support</h2><p>An envelope goes to one case and can hold several filings. Each filing has one lead document and its own filing code.</p><p><b>eFile Only</b> sends the paper to the court. <b>eFile and Serve</b> also sends it to the service contacts you pick.</p><p>A rejected envelope is not filed. Read the reason in Envelope details, then use Actions, Copy Envelope, to correct it and send it again.</p><p>The documents and the attorney’s instructions are in the Practice folder, at the bottom of every page.</p><footer>${b('Close','shut')}</footer></div>`);

const view=p=>{const [k='home',...a]=p;if(k==='draft'){const d=byD(a[0]);return d?draftView(d,+a[1]||1,a[2]):V.drafts()}if(k==='env'){const e=byE(a[0]);return e?envView(e):V.history()}return (V[k]||V.home)(a)};
return {efile:{n:'Nexus eFile',like:'eFile & Serve (eFileCA)',icon:'📨',fn:'State court e-filing',spec:'California courts',best:'Anyone who files papers in state court',
 about:'The e-filing site of many state courts, set up for California. Build an envelope step by step, serve the other side, and fix one the clerk sent back.',
 how:'Open the Practice folder at the bottom of the page and read the attorney’s filing instructions first. Then follow the six steps of an envelope. The practice clerk accepts or rejects it at once and says why.',
 do:[['stamp','Castellanos: find the accepted petition in Filing History, open its envelope and get the court’s stamped copy. Note the case number',null,x=>x.ok],
  ['pos','Castellanos: file the proof of service of summons into the existing case, as the attorney’s instructions say',null,x=>x.ok],
  ['contact','Castellanos: add the other side’s lawyer to the Firm Service Contacts, from his notice of appearance',null,x=>x.ok],
  ['refile','Castellanos: the clerk rejected the Request for Order. Read why, copy the envelope, correct it, serve the other side’s lawyer and submit it again',null,x=>x.ok],
  ['probate','Brennan: open the new probate case with its three filings in one envelope, as the attorney’s instructions say',null,x=>x.ok]],
 pages:()=>{const s=C();if(!s.drafts.length){newDraft({});intoCase(byC(CNO),{max:4,fs:[fil(POS,'Castellanos Proof of Service FL-115, signed.pdf','')]});}const [i,n]=s.drafts;return ['home','start','search','results','history','drafts','bookmarks','templates','firm','firm-att','firm-pay','contacts','reports','env-17251830','env-17231166',...[1,2,3,4].map(k=>`draft-${i.id}-${k}`),`draft-${n.id}-1`,'draft-1-1']},view}};
});
