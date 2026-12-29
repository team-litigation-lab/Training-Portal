// LSH Devbox: Nexus Filing, the federal courts' filing site after CM/ECF: open a civil case, file a document event by event, the notice of
// electronic filing, the mailing lists, the account's e-mail page and the transaction log. The screens follow the pictures in two district courts'
// public manuals (see SIMULATORS.md). The court is real; every case, party, judge and document here is invented, nothing is sent and nothing is paid.
window.CMS_SITES.push((H,K)=>{
const {esc,us,plus,save,render,toast,ask,shut,go,TODAY,A,F,did,docBody}=H,{opts,out}=K;
const VC='Velvet Crown Beauty Brands, Inc.',CL='Crown Lane Distribution, LLC',ATT='Theodora Calder',ME_='calder@calderwhitmore.example',TEAM='casefilings@calderwhitmore.example',DIST='Northern District of Illinois';
const L=(h,t,c='',x='')=>`<a href="#filing-${h}" class="${c}" ${x}>${t}</a>`,b=(t,a,d='',c='')=>`<button type="button" class="${c}" data-a="${a}" ${d}>${t}</button>`;
const NC=(x='')=>`<div class="bs"><button>Next</button>${b('Clear','cfclear')}${x}</div>`;

// ---- the firm's practice folder: what the Browse button offers. bad: why a file must not be filed
const cap=(p,no,t)=>`Court: United States District Court, ${DIST}\nCase: ${p} v. ${VC}, et al.\nNumber: ${no}\nDocument: ${t}`;
const DOCS={
'Colvin Complaint.pdf':{pg:14,m:'Colvin, new case',x:`${cap('Marguerite Ann Colvin','To be assigned','Complaint and Jury Demand')}
Plaintiff: Marguerite Ann Colvin
Defendant 1: ${VC}
Defendant 2: ${CL}
Parties:
- Plaintiff Marguerite Ann Colvin is a citizen of Louisiana and lives in Lake Charles.
- Defendant ${VC} is an Illinois corporation with its principal place of business in Chicago, Cook County.
- Defendant ${CL} is a company whose members are all citizens of Georgia.
Claims:
- Plaintiff used Velvet Crown relaxers in Louisiana from 1998 to 2021 and was diagnosed with uterine cancer in 2023.
- Strict liability, negligence and failure to warn. Damages are more than $75,000.
Jury: Plaintiff demands a trial by jury on all issues.
Signed: /s/ ${ATT}, Calder Whitmore Mass Tort Group`},
'Colvin Civil Cover Sheet.pdf':{pg:2,m:'Colvin, new case',x:`Form: Civil Cover Sheet
Plaintiff: Marguerite Ann Colvin
County of residence of first listed plaintiff: Outside Illinois (Calcasieu Parish, Louisiana)
Defendants: ${VC}; ${CL}
County of residence of first listed defendant: Cook
Basis of jurisdiction: 4, Diversity
Citizenship of plaintiff: 2, Citizen of Another State
Citizenship of defendant: 4, Incorporated or Principal Place of Business in This State
Nature of suit: 367, Health Care/Pharmaceutical Personal Injury Product Liability
Origin: 8, Multidistrict Litigation, Direct File
Cause of action: 28:1332 Diversity, Product Liability
Class action: No
Demand: $75,000
Jury demand: Yes, by the plaintiff
Previously dismissed: No
Related case: MDL No. 3060, ${DIST}, Judge Miriam Castellaw`},
'Colvin Complaint, draft 2.docx':{pg:14,m:'Colvin, new case',bad:'It is a draft in Word format.',x:'Status: Draft with the attorney’s comments\nThis is an earlier draft of the complaint. The signed version is the PDF.'},
'Colvin Retainer Agreement.pdf':{pg:5,m:'Colvin, new case',bad:'The retainer agreement is private between the client and the firm.',x:'Client: Marguerite Ann Colvin\nFirm: Calder Whitmore Mass Tort Group\nThis agreement is confidential between the client and the firm.'},
'Prescott Motion for Extension of Time.pdf':{pg:4,m:'Prescott',x:`${cap('Tanya Renee Prescott','1:26-cv-14417','Plaintiff’s Motion for Extension of Time to Serve Her Plaintiff Fact Sheet')}
Request: Move the Plaintiff Fact Sheet date from January 8, 2027 to February 8, 2027
Reasons:
- Radiation records and salon records were requested and have not arrived.
- Exhibit A lists each request, its date and its status.
Position of the other side: ${VC} does not oppose. ${CL} has not appeared.
Signed: /s/ ${ATT}`},
'Prescott Exhibit A, records request log.pdf':{pg:2,m:'Prescott',bad:'It shows the client’s full birth date and Social Security number. Those must be redacted before filing.',x:`Exhibit: A, Records request log
Patient: Tanya Renee Prescott
Date of birth: 03/14/1979
Social Security number: 000-00-6112
Provider | Requested | Status
Southeast Texas Cancer Center | 12/02/2026 | Waiting
Crown & Glory Salon | 12/02/2026 | Waiting`},
'Prescott Exhibit A, redacted.pdf':{pg:2,m:'Prescott',x:`Exhibit: A, Records request log (redacted)
Patient: Tanya Renee Prescott
Year of birth: 1979
Social Security number: xxx-xx-6112
Provider | Requested | Status
Southeast Texas Cancer Center | 12/02/2026 | Waiting
Crown & Glory Salon | 12/02/2026 | Waiting`},
'Prescott Certificate of Service.pdf':{pg:1,m:'Prescott',x:`${cap('Tanya Renee Prescott','1:26-cv-14417','Certificate of Service')}
Served: Motion for Extension of Time, with Exhibit A
On: December 8, 2026
How: ${CL} by U.S. Mail, first class. All other counsel through the court’s electronic filing system.
Signed: /s/ ${ATT}`},
'Prescott Plaintiff Fact Sheet, draft.pdf':{pg:38,m:'Prescott',bad:'A Plaintiff Fact Sheet is served on the other side, not filed with the court, and this one is a draft.',x:'Status: Draft, December 2026\nPlaintiff: Tanya Renee Prescott\nThe court’s order says fact sheets are served on defense counsel. They are not filed on the docket.'}};
const FO='C:\\Practice\\';

// ---- events, by the links of the Civil Events page: key, link, page title, event names
const CAT={
 compl:['Initiating Complaints and Other Pleadings','Complaints, Amended Complaints and Other Pleadings',['Civil Case - Complaint','Civil Case - Complaint, Amended','Civil Case - Complaint, Intervenor','Civil Case - Complaint, Third Party','Civil Case - Counterclaim','Civil Case - Crossclaim','Civil Case - Notice of Removal','Civil Case - Petition for Writ of Habeas Corpus','Civil Case - Petition for Writ of Mandamus','Civil Case - Petition, Initiating Document','Misc. Case - Initiating Document, Other']],
 svc:['Service of Process','Service of Process',['Acknowledgment of Service','Affidavit of Service','Certificate of Service','Request for Summons','Summons Returned Executed','Summons Returned Unexecuted','Waiver of Service Returned Executed']],
 ans:['Answers to Complaints/Amended Complaints','Answers to Complaints',['Answer to Amended Complaint','Answer to Complaint','Answer to Counterclaim','Answer to Crossclaim']],
 oans:['Other Answers','Other Answers',['Answer to Interpleader Complaint','Answer to Writ of Garnishment']],
 mot:['Motions','Motions',['Amend/Correct','Appoint Counsel','Compel','Consolidate Cases','Default Judgment','Dismiss','Extension of Time','Extension of Time to Answer','Extension of Time to File Response/Reply','Leave to File Excess Pages','Protective Order','Remand','Substitute Party','Summary Judgment','Withdraw as Attorney']],
 resp:['Responses, Replies and Supplemental Briefs','Responses, Replies and Supplemental Briefs',['Affidavit in Support','Brief in Support','Exhibit','Reply to Response to Motion','Response to Motion','Supplemental Brief']],
 app:['Applications/Petitions/Requests','Applications, Petitions and Requests',['Application to Proceed Without Prepaying Fees','Request for Clerk’s Entry of Default','Request for Status Conference']],
 not:['Notices','Notices',['Attorney Appearance','Change of Address/Contact Information','Notice of Hearing on Motion','Notice of Voluntary Dismissal','Notice (Other)']],
 tri:['Trial Documents','Trial Documents',['Exhibit List','Proposed Jury Instructions','Trial Brief','Witness List']],
 apl:['Appeal Documents','Appeal Documents',['Designation of Record on Appeal','Notice of Appeal','Notice of Cross Appeal']],
 oth:['Other Documents','Other Documents',['Disclosure Statement (Rule 7.1)','Joint Discovery Plan','Status Report','Stipulation','Stipulation of Dismissal']],
 dis:['Discovery Documents','Discovery Documents',['Certificate of Service of Discovery','Notice of Deposition','Witness Disclosure']],
 post:['Post-Judgment Collection Documents','Post-Judgment Collection Documents',['Abstract of Judgment','Bill of Costs','Writ of Execution, Request']]};
const FIRST='Civil Case - Complaint',MOT='Extension of Time',COS='Certificate of Service';
const ACAT=['Affidavit','Certificate of Service','Civil Cover Sheet','Declaration','Exhibit(s)','Index of Exhibits','Proposed Order','Supplement'];
const JUR=['1 (U.S. Government Plaintiff)','2 (U.S. Government Defendant)','3 (Federal Question)','4 (Diversity)','5 (Local Question)'];
const CAUSE=['05:552 Freedom of Information Act','15:1114 Trademark Infringement','15:1692 Fair Debt Collection Act','18:1836 Defend Trade Secrets Act','28:1331 Federal Question','28:1332 Diversity-Breach of Contract','28:1332 Diversity-Personal Injury','28:1332 Diversity-Product Liability','28:1441 Petition for Removal','28:2254 Petition for Writ of Habeas Corpus','29:201 Fair Labor Standards Act','42:1983 Civil Rights Act','42:2000e Job Discrimination'];
const NOS=['0 (zero)','110 (Insurance)','190 (Contract: Other)','350 (Motor Vehicle)','360 (P.I.: Other)','365 (Personal Inj. Prod. Liability)','367 (Personal Injury: Health Care/Pharmaceutical Personal Injury Product Liability)','368 (P.I.: Asbestos)','440 (Civil Rights: Other)','442 (Civil Rights: Jobs)','710 (Labor: Fair Standards)','840 (Trademark)','890 (Other Statutory Actions)'];
const ORI=['1 (Original Proceeding)','2 (Removal from State Court)','3 (Remanded from Appellate Court)','4 (Reinstated or Reopened)','5 (Transferred from Another District)','6 (Multidistrict Litigation - Transfer)','8 (Multidistrict Litigation - Direct File)'];
const CIT=['1 (Citizen of This State)','2 (Citizen of Another State)','3 (Citizen or Subject of a Foreign Country)','4 (Incorporated or Principal Place of Business in This State)','5 (Incorporated and Principal Place of Business in Another State)','6 (Foreign Nation)'];
const JD=['n (None)','p (Plaintiff)','d (Defendant)','b (Both)'],CA_=['n (No Class Action Alleged)','y (Class Action Alleged)'],CTY=['Boone','Cook','DeKalb','DuPage','Grundy','Kane','Kendall','Lake','LaSalle','McHenry','Will','Winnebago','XX US, Outside State','XX Outside US'],FEE=['pd (paid)','fp (in forma pauperis)','pend (IFP pending)','wv (waived or USA)'];
const ROLE={pla:'Plaintiff',dft:'Defendant',mov:'Movant',intv:'Intervenor'};
const POOL=[['Bramwell','Odessa'],['Coleman','Marguerite'],['Colvin','Margaret','Anne'],['Colvin','Marcus'],['Crown Lane Distributors'],[CL],['Crown Lane Holdings, Inc.'],['Dunmore','Keisha'],['Prescott','Lorraine'],['Prescott','Tanya','Renee'],['Velvet Crown Beauty Brands'],[VC],['Velvet Crown Salon Supply, LLC']];

// ---- what is saved: opened cases, filings, the account's e-mail, the log
const C=()=>K.st('filing',()=>({cases:[],add:{},n:14988,rc:4417,ml:{two:[]},seen:false,log:[]}));
const shortNo=no=>{const [,o,y,n]=no.match(/(\d+):\d\d(\d\d)cv(\d+)/);return `${o}:${y}-cv-${n}`};
const cases=()=>[...(K.cases||[]).filter(c=>c.court==='ilndc').map(c=>({id:c.id,no:shortNo(c.no),t:c.t,f:c.f,jdg:'Miriam Castellaw',ours:c.id==='c1',p:c.p.map(p=>({l:p[0],f:p[1],m:p[2],ro:p[3]==='Plaintiff'?'pla':'dft'})),dk:c.dk||[[c.f,1,`COMPLAINT filed by ${c.p[0][1]} ${c.p[0][0]}; Jury Demand.`,24],[c.f,2,'CIVIL Cover Sheet',2]]})),...C().cases.map(c=>({...c,dk:[],ours:(C().add[c.id]||[]).some(e=>e.att)}))];
const cs=id=>cases().find(c=>c.id===id),adds=id=>C().add[id]||[],full=p=>[p.f,p.m,p.l,p.g].filter(Boolean).join(' '),last=p=>p.f?`${p.l}, ${[p.f,p.m].filter(Boolean).join(' ')}`:p.l;
const byNo=s=>{const m=String(s||'').toLowerCase().replace(/\s/g,'').match(/^(?:(\d)[:\-])?(\d{2}|\d{4})-?(?:cv)?-?(\d{1,6})$/);return m?cases().find(c=>{const [,o,y,n]=c.no.match(/(\d):(\d\d)-cv-(\d+)/);return (!m[1]||m[1]===o)&&y===m[2].slice(-2)&& +n=== +m[3]}):null};
const clock=()=>{const [h,m]=K.now().split(':');return `${h%12||12}:${m} ${h<12?'AM':'PM'} CST`},log=(no,x)=>C().log.unshift({d:`${us(TODAY)} ${K.now()}`,no,x});

// ---- the frame
const ARR='<i class="dn" aria-hidden="true"></i>';
const EV=k=>L('ev-1-'+k,CAT[k][0]);
const PAGE=`<h2 class="ce">Civil Events</h2><div class="evs"><div><section><h3>Open a Case</h3>${L('open','Open a Civil Case')}${out('Open a Miscellaneous Case')}${b('Open a Sealed Civil Case','cfseal','','lk')}</section><section><h3>Initial Pleadings and Service</h3>${['compl','svc','ans','oans'].map(EV).join('')}</section><section><h3>Motions and Related Filings</h3>${['mot','resp'].map(EV).join('')}</section><section><h3>Applications, Petitions, Requests, and Related Filings</h3>${EV('app')}</section></div><div><section><h3>Other Filings</h3>${['not','tri','apl','oth','dis'].map(EV).join('')}</section></div><div><section><h3>Post-Judgment Filings</h3>${EV('post')}</section><section><h3>Sealed Filings</h3>${b('Sealed Documents','cfseal','','lk')}</section></div></div>`;
const UT=[['Your Account',[['mail','Maintain Your Account'],['log','View Your Transaction Log']]],['Mailings',[['list','Mailing Info for a Case']]]],RE=[['Civil Reports',[['query','Docket Sheet']]]];
const men=(t,l)=>`<details class="menu"><summary>${t}${ARR}</summary><div>${l.map(([h,x])=>`<b>${h}</b>${x.map(([k,n])=>L(k,n)).join('')}`).join('')}</div></details>`;
const page=(t,x)=>`<div class="cmf"><nav class="cb"><b class="word">COURT <i>FILING</i></b>${L('civil','C<u>i</u>vil'+ARR)}${b('Crimi<u>n</u>al'+ARR,'cfcrim','','tl')}${L('query','<u>Q</u>uery')}${men('Reports',RE)}${men('<u>U</u>tilities',UT)}${L('search','<u>S</u>earch')}${b('L<u>o</u>gout','cfout','','tl')}${b('?','cfhelp','title="Help" aria-label="Help"','hp')}</nav><main>${t?`<h2 class="ct">${t}</h2>`:''}${x}</main><footer class="pf2"><b>Practice folder:</b> the firm’s documents for these filings are ready to read. ${b('Open the practice folder','cffolder','','lk')}</footer></div>`;

// ---- opening a case
let O=null,W=null;   // (a filing in progress; like the real site, nothing is kept until the last Next)
const line=(l,x,c='')=>`<label class="cfl ${c}"><b>${l}</b>${x}</label>`,sel=(n,o,v,first)=>`<select name="${n}" id="cf-${n}">${opts(o,v,first)}</select>`;
const tree=(ps,no,btns,edit)=>`<aside class="tree"><div class="tb1">${btns}</div><div class="tb1 ce2">${b('Collapse All','cftree','data-k="0"','lk')}${b('Expand All','cftree','data-k="1"','lk')}</div><ul><li class="tn">${no}</li>${ps.map((p,i)=>`<li><details class="pt2" open><summary><b>${esc(full(p))}</b> <small>${p.ro}</small></summary>${edit?`<span>${b('Edit','cfpe',`data-i="${i}" aria-label="Edit ${esc(full(p))}"`,'lk')} ${b('Delete','cfpd',`data-i="${i}" aria-label="Delete ${esc(full(p))}"`,'lk rd')}</span>`:''}<span>Alias ${(p.al||[]).map(esc).join(', ')} ${edit?b('Add','cfal',`data-i="${i}" aria-label="Add an alias"`,'lk'):''}</span><span>Corporate Parent or other affiliate</span><span>Attorney ${p.ro==='pla'&&!edit?ATT:''}</span></details></li>`).join('')}</ul></aside>`;
const RED='<p class="big1">DO NOT ENTER ANY ADDRESS INFORMATION FOR YOUR PARTY UNLESS THE PARTY IS PRO SE.</p><p class="blu">Enter party using upper and lower case letters. Refer to the Party Name Data Conventions on the Court website.</p><p class="blu">Example: Plumbers Local 123 (<u>NOT</u> TRUSTEES OF PLUMBERS LOCAL UNION 123)<br>[Note: <i>Trustees of</i> is entered in the following Party Text field]</p>';
const OV=[
 ()=>`<p class="red">Only enter information in the <i>Other court name</i> and <i>Other court number</i> field if filing a Notice of Removal.</p><form data-f="cfo0" class="gf"><div class="rw">${line('Office',sel('off',['Chicago','Rockford'],O.off))}${line('Case type',sel('ty',['cv'],'cv'))}</div><p><b>Date filed:</b> ${us(TODAY)}</p>${line('Other court name',`<input name="ocn" value="${esc(O.ocn||'')}">`)}${line('Other court number',`<input name="oc" value="${esc(O.oc||'')}">`)}${NC()}</form>`,
 ()=>{const d=O.d||{},fl=(n,l,o,v)=>line(l,`${sel(n,o,v,n==='cause'?'':null)}`)+`<label class="fl">Filter: <input data-wc="cffil" data-n="${n}" aria-label="Filter ${l}"></label>${b('Clear filter','cfcf',`data-n="${n}"`)}`;
  return `<p class="blu">Much of the information needed for this screen is found on the civil cover sheet. <span class="red">Be sure to enter the appropriate county.</span></p><form data-f="cfo1" class="gf sf"><div class="rw">${line('Jurisdiction',sel('jur',JUR,d.jur||JUR[2]),'w')}</div><div class="rw">${fl('cause','Cause of action',CAUSE,d.cause).replace('class="cfl ','class="cfl w ')}</div><div class="rw">${fl('nos','Nature of suit',NOS,d.nos||NOS[0]).replace('class="cfl ','class="cfl w ')}</div><div class="rw">${line('Origin',sel('ori',ORI,d.ori||ORI[0]),'w')}</div><div class="rw">${line('Citizenship plaintiff',sel('cp',CIT,d.cp,''),'w')}</div><div class="rw">${line('Citizenship defendant',sel('cd',CIT,d.cd,''),'w')}</div><div class="rw">${line('Jury demand',sel('jd',JD,d.jd||JD[0]))}${line('Class action',sel('ca',CA_,d.ca||CA_[0]))}${line('Demand ($000)',`<input name="dem" class="s" inputmode="numeric" value="${esc(d.dem||'')}">`)}</div><div class="rw">${line('Arbitration code','<select name="arb" class="s"><option></option></select>')}${line('County',sel('cty',CTY,d.cty||'Cook'))}</div><div class="rw">${line('Fee status',sel('fee',FEE,d.fee||FEE[0]))}${line('Fee date',`<input name="fd" class="s" value="${us(TODAY)}" readonly>`)}${line('Date transfer','<input name="dt" class="s">')}</div>${NC()}</form>`},
 ()=>{const e=O.ed;return RED+`<div class="spl">${tree(O.p,'1:26-cv-?????',b('Add New Party','cfnew')+b('Create Case','cfcreate'),1)}<section>${e?`<h3>Party Information</h3><form data-f="cfparty" class="gf pi">${[['l','Last name'],['f','First name'],['m','Middle name'],['g','Generation'],['ti','Title']].map(([n,l])=>line(l,`<input name="${n}" value="${esc(e[n]||'')}">`)).join('')}${line('Role',`<select name="ro" id="cf-ro">${opts(Object.entries(ROLE).map(([k,v])=>[k,`${v} (${k}:pty)`]),e.ro||'dft')}</select>`)}${line('Pro se',sel('ps',['No','Yes'],'No'))}${[['ad','Address 1'],['ci','City'],['stt','State'],['zip','Zip'],['ph','Phone']].map(([n,l])=>line(l,`<input name="${n}" value="${esc(e[n]||'')}">`)).join('')}${line('Party text',`<input name="tx" value="${esc(e.tx||'')}">`)}${line('Corporation',sel('co',['no','yes'],e.co||'no'))}${line('Notice',sel('nt',['yes','no'],'yes'))}<div class="bs"><button>${e.i!=null?'Save Party':'Add Party'}</button></div></form>`
  :`<h3>Search for a party</h3><form data-f="cfps" class="gf"><div class="rw">${line('Last / Business Name',`<input name="l" id="cf-l" value="${esc(O.q?.l||'')}">`)}${line('First Name',`<input name="f" value="${esc(O.q?.f||'')}">`)}${line('Middle Name',`<input name="m" class="s" value="${esc(O.q?.m||'')}">`)}</div><div class="bs"><button>Search</button></div></form>${O.hit?`<h3>Search Results</h3>${O.hit.length?`<select id="cf-hit" size="6" aria-label="Search Results">${O.hit.map((p,i)=>`<option value="${i}">${esc(p[1]?`${p[0]}, ${p.slice(1).join(' ')}`:p[0])}</option>`).join('')}</select>`:'<p>No person found.</p>'}<div class="bs">${O.hit.length?b('Select Party','cfpick'):''}${b('Create New Party','cfmake')}</div>`:''}`}</section></div>`},
 ()=>{const c=cs(O.id);return c?`<p class="op">Case Number ${c.no.slice(2).replace('-cv','')} has been opened.</p><p>${b('Docket Lead Event?','cflead',`data-i="${c.id}"`,'lk')}</p>${review(c.bad,b('Ask the Help Desk to void this case','cfvoid',`data-i="${c.id}"`))}`:`<p>That case was voided. ${L('open','Open a Civil Case')} again.</p>`}];
// what a reviewer in the clerk's office would say; ours, not the real site's
const review=(l,x='',ok='The entries match the documents in the practice folder.')=>l?`<section class="rev ${l.length?'no':'ok'}"><h3>Practice check</h3>${l.length?`<p>On the real site you could not change this yourself. You would call the court’s Help Desk. Here is what they would find:</p><ul>${l.map(t=>`<li>${t}</li>`).join('')}</ul><div class="bs">${x}</div>`:`<p>${ok}</p>`}</section>`:'';
const same=(p,l,f,m,ro)=>p.l===l&&(p.f||'')===f&&(p.m||'')===m&&p.ro===ro;
const chkOpen=o=>{const d=o.d,e=[],n=(k,v,t)=>{if(d[k]!==v)e.push(`${t} should be ${v}, as on the civil cover sheet.`)};
 if(o.ocn||o.oc)e.push('Other court name and number are only for a Notice of Removal.');
 n('jur',JUR[3],'Jurisdiction');n('cause','28:1332 Diversity-Product Liability','Cause of action');n('nos',NOS[6],'Nature of suit');n('ori',ORI[6],'Origin');n('cp',CIT[1],'Citizenship plaintiff');n('cd',CIT[3],'Citizenship defendant');n('jd',JD[1],'Jury demand');n('ca',CA_[0],'Class action');n('cty',CTY[12],'County');n('fee',FEE[0],'Fee status');if(d.dem!=='75')e.push('Demand is entered in thousands. $75,000 is 75.');
 for(const [l,f,m,ro] of [['Colvin','Marguerite','Ann','pla'],[VC,'','','dft'],[CL,'','','dft']])if(!o.p.some(p=>same(p,l,f,m,ro)))e.push(`${[f,m,l].filter(Boolean).join(' ')} should be a ${ROLE[ro].toLowerCase()}, spelled exactly as in the complaint’s caption.`);
 if(o.p.length>3)e.push('There are more parties than the complaint names.');if(o.p.some(p=>p.ad||p.ci||p.stt||p.zip||p.ph))e.push('Address information was entered for a party who has a lawyer.');return e};
F.cfo0=(_,v)=>{Object.assign(O,v);step('open',2)};
F.cfo1=(_,v)=>{O.d=v;if(!v.cause)return toast('Cause of action is required');if(v.nos===NOS[0])return toast('Nature of suit is required');if(v.jur===JUR[3]&&(!v.cp||!v.cd))return toast('Citizenship is required when Jurisdiction is Diversity');if(v.dem&&!/^\d{1,4}$/.test(v.dem))return toast('Demand is a number in thousands, up to four digits');step('open',3)};
F.cfps=(_,v)=>{if(v.l.length<2)return toast('Enter at least two letters of the last or business name');O.q=v;const w=(a,q)=>(a||'').toLowerCase().startsWith((q||'').toLowerCase());O.hit=POOL.filter(p=>w(p[0],v.l)&&w(p[1],v.f)&&w(p[2],v.m));render()};
A.cfpick=()=>{const e=document.getElementById('cf-hit');if(!e?.value)return toast('Click a name in the list first');const p=O.hit[+e.value];O.ed={l:p[0],f:p[1]||'',m:p[2]||'',ro:'dft'};render()};
A.cfmake=()=>{O.ed={l:O.q.l,f:O.q.f,m:O.q.m,ro:'dft'};render()};
A.cfnew=()=>{if(!O)return;O.ed=O.hit=O.q=null;render()};
F.cfparty=(_,v)=>{if(!v.l)return toast('Last name is required');const i=O.ed.i,p={...v,al:O.p[i]?.al};if(i!=null)O.p[i]=p;else O.p.push(p);O.ed=O.hit=O.q=null;render();toast(`${full(p)} is in the case as ${ROLE[p.ro].toLowerCase()}`)};
A.cfpe=d=>{O.ed={...O.p[+d.i],i:+d.i};render()};A.cfpd=d=>{O.p.splice(+d.i,1);O.ed=null;render()};
A.cfal=d=>ask(`<form class="form" data-f="cfal" data-i="${d.i}"><h2>Add an alias</h2><p>Only if the caption gives one, such as “formerly known as”.</p><label>Alias<input name="x" required></label><footer>${b('Cancel','shut')}<button class="go">Add</button></footer></form>`);
F.cfal=(_,v,f)=>{const p=O.p[+f.dataset.i];(p.al=p.al||[]).push(v.x);shut();render()};
A.cftree=d=>document.querySelectorAll('#lab .pt2').forEach(e=>e.open=d.k==='1');
A.cfcreate=()=>{if(!O.p.some(p=>p.ro==='pla')||!O.p.some(p=>p.ro==='dft'))return toast('Add every plaintiff and every defendant first');ask(`<div class="form"><h2>Create the case?</h2><p>Case will be created with ${O.p.length} parties. If anything is wrong, choose No and correct it now.</p><ul>${O.p.map(p=>`<li>${esc(full(p))}, ${ROLE[p.ro].toLowerCase()}</li>`).join('')}</ul><footer>${b('No','shut')}${b('Yes','cfyes','','go')}</footer></div>`)};
A.cfyes=()=>{const s=C(),id='n'+s.n,pl=O.p.find(p=>p.ro==='pla'),df=O.p.filter(p=>p.ro==='dft'),bad=chkOpen(O);s.cases.push({id,no:`1:26-cv-${s.n}`,t:`${pl.l} v. ${df[0].l}${df.length>1?', et al.':''}`,f:TODAY,jdg:'',p:O.p,d:O.d,bad});s.n+=7;log(`1:26-cv-${id.slice(1)}`,'Civil case opened');O.id=id;O.done=true;shut();did('open',null,{ok:!bad.length});save();step('open',4)};
A.cfvoid=d=>{const s=C();s.cases=s.cases.filter(c=>c.id!==d.i);delete s.add[d.i];save();O=null;toast('The Help Desk voided the case. Open it again, once');go('filing','open')};
A.cflead=d=>{W={k:'compl',cs:d.i,ev:'',att:[],q:{}};step('ev',1,'compl')};
K.CH.cffil=t=>{const s=document.getElementById('cf-'+t.dataset.n),q=t.value.toLowerCase(),l=t.dataset.n==='cause'?CAUSE:NOS,m=l.filter(x=>x.toLowerCase().includes(q));s.innerHTML=opts(m,m.length===1?m[0]:'','')};
A.cfcf=d=>{const f=document.querySelector(`#lab [data-wc=cffil][data-n="${d.n}"]`);f.value='';K.CH.cffil(f)};

// ---- filing a document: the screens, in order, for the event chosen
const step=(p,i,k)=>{const h=`#filing-${p}-${i}${k?'-'+k:''}`;location.hash===h?render():location.hash=h};
const isC=()=>W.ev===FIRST,STEPS=()=>['ev','no',...(cs(W.cs)&&!cs(W.cs).ours?['warn']:[]),'filer',...(cs(W.cs)&&!cs(W.cs).ours?['aty']:[]),...(isC()?['vs']:[]),'doc',...(isC()?['cty','prev','comp','jury','fee','feew','pay','sum']:[]),...(['svc','resp'].includes(W.k)?['link']:[]),'text','fin'];
const radios=(n,l,v)=>l.map(([k,t])=>`<label class="rd2"><input type="radio" name="${n}" value="${k}" ${k===v?'checked':''}> ${t}</label>`).join('');
const pickP=(c,t,k,x='')=>`<div class="spl">${tree(c.p,'',b(k==='filer'?'Pick Filer':'Pick Party','cfno'),0)}<section><p class="blu">${t}</p><form data-f="cfs" data-k="${k}"><div class="two3"><div><h3>Select the Party:</h3><select name="p" multiple size="6" aria-label="Select the Party">${c.p.map((p,i)=>`<option value="${i}" ${(W[k]||[]).includes(i)?'selected':''}>${esc(last(p))} [${p.ro}]</option>`).join('')}</select></div><b class="orr">OR</b><div><h3>Select a Group:</h3>${radios('g',[['','No Group'],['dft','All Defendants'],['pla','All Plaintiffs'],['all','All Parties']],W[k+'G']||'')}</div></div>${NC(x)}</form></section></div>`;
const fileRow=(i,f)=>`${b('Browse...','cfbr',`data-i="${i}"`)}<span class="fn">${f?esc(f):'No file selected.'}</span>`;
const text=()=>{const c=cs(W.cs),who=W.filerG==='pla'||W.filerG==='dft'||W.filerG==='all'?({pla:'All Plaintiffs',dft:'All Defendants',all:'All Parties'})[W.filerG]:W.filer.map(i=>full(c.p[i])).join(', '),q=W.q,T=esc(W.txt||''),mid=T?' '+T:'';
 const at=W.att.length?` (Attachments: ${W.att.map((a,i)=>`# ${i+1} ${esc([a.c,a.d].filter(Boolean).join(' '))}`).join(', ')})`:'',end=`${at} (${ATT.split(' ').reverse().join(', ')})`;
 if(isC()){const vs=W.vsG?({pla:'All Plaintiffs',dft:'All Defendants',all:'All Parties'})[W.vsG]:W.vs.map(i=>full(c.p[i])).join(', ');
  return [`COMPLAINT`,`${mid} filed by ${esc(who)} against ${esc(vs)}${q.jury==='y'?' with Jury Demand':''}. ${q.sum==='y'?'<i class="b1">Plaintiff requests summons issued.</i>':'<i class="b1">No summons requested.</i>'} ${q.fee==='m'?`Filing fee $ 405, receipt number ${W.rc}.`:'Fee not paid.'} <i class="g1">County of 1st Plaintiff: ${esc(q.c2)} - County Where Action Arose: ${esc(q.c1)} - County of 1st Defendant: ${esc(q.c3)}. [Previously dismissed case: ${q.prev==='y'?'Yes':'No'}] [Possible companion case(s): ${q.comp==='y'?esc([q.court,q.num,q.judge].filter(Boolean).join(', ')):'None'}]</i>${end}`]}
 const n=W.k==='mot'?`MOTION for ${esc(W.ev)}`:esc(W.ev).toUpperCase(),ln=(W.link||[]).length?` re ${W.link.map(x=>`${x} ${esc(entries(c).find(e=>e.n===x)?.short||'')}`).join(', ')}`:'';
 return [`${W.pre?esc(W.pre)+' ':''}${n}`,`${mid}${ln} filed by ${esc(who)}.${end}`]};
const entries=c=>[...c.dk.filter(e=>e[1]).map(e=>({n:String(e[1]),d:e[0],x:esc(e[2]),pg:e[3],short:e[2].split(/[.;(]/)[0]})),...adds(c.id)];
const TIPS=`<div class="tip"><p class="red"><u>Filing Tips</u></p><ol><li>Attach the pleading as the <b>Main Document</b>.</li><li>Attach <b>Exhibits</b> starting at <b>Attachment 1</b>. Pick Exhibit(s) as the Category and put only the letter or number in the Description.</li><li>With a complaint, attach the <b>Civil Cover Sheet</b> as the last attachment.</li><li>Redact Social Security numbers, birth dates, minors’ names and account numbers before filing.</li></ol></div>`;
const FEEW='<p class="red">The required filing fee must be paid online using a credit card.</p><p class="red"><span class="blu">WARNING:</span> After payment of the filing fee, you <u>MUST</u> continue with the docket transaction until its completion. Failure to continue will result in your credit card being charged, with no record of your entry on the case docket.</p>';
const SV={
 ev:()=>`<form data-f="cfs" data-k="ev" class="evf"><input id="cf-evq" type="search" data-wc="cfevq" aria-label="Find an event"><div class="two3"><div><p><b>Available Events</b> (click to select an event)</p><select name="ev" id="cf-ev" size="11" data-wc="cfev" aria-label="Available Events">${opts(CAT[W.k][2],W.ev)}</select></div><div><p><b>Selected Event</b></p><output id="cf-sel">${esc(W.ev)||'&nbsp;'}</output></div></div>${NC()}</form>`,
 no:()=>`<form data-f="cfs" data-k="no"><label class="cno"><b>Civil Case Number</b><input name="no" id="cf-no" value="${W.cs?cs(W.cs).no:''}" placeholder="26-12345" autocomplete="off"></label>${b('Find This Case','cffind')}<p id="cf-found"></p>${NC()}</form>`,
 warn:()=>`<form data-f="cfs" data-k="warn"><p class="red">You are not an attorney of record on this case. Please verify that you have entered the correct case number.</p>${NC()}</form>`,
 filer:c=>pickP(c,'Select the filer.','filer',b('New Filer','cfnf')),
 aty:c=>`<form data-f="cfs" data-k="aty"><p><b>The following attorney/party associations do not exist for the above case(s).<br>If you do not intend to be an attorney of record and appear on the front of the docket, remove the first checkbox by the corresponding party.</b></p>${who(c).map(p=>`<p class="as"><label class="rd2"><input type="checkbox" name="a" checked> ${esc(full(p))} (pty:${p.ro}) represented by ${ATT} (aty)</label> <label class="rd2"><input type="checkbox" name="lead"> Lead</label> <label class="rd2"><input type="checkbox" name="nt" checked> Notice</label></p>`).join('')}<p class="red">Note: if you uncheck Notice, you will NOT receive Notices of Electronic Filing in this case.</p>${NC()}</form>`,
 vs:c=>pickP(c,'Select the party "As to" or "Against" (Not the filer!)','vs',b('New Party','cfnf')),
 doc:()=>`${TIPS}<form data-f="cfs" data-k="doc" class="df"><p><b>Select the pdf document and any attachments.</b></p>${W.err?`<p class="err" role="alert">ERROR: Document is not a well-formed PDF document: ${esc(W.err)}. Choose the PDF version.</p>`:''}<h3>Main Document</h3><p class="fr">${fileRow('m',W.main)}</p><hr><div class="atr hd"><b>Attachments</b><b>Category</b><b>Description</b><span></span></div>${[...W.att,{}].map((a,i)=>`<div class="atr"><div><b>${i+1}.</b> ${fileRow(i,a.f)}</div><select name="c${i}" aria-label="Category ${i+1}">${opts(ACAT,a.c,'')}</select><input name="d${i}" value="${esc(a.d||'')}" aria-label="Description ${i+1}">${a.f?b('Remove','cfrm',`data-i="${i}"`):'<span></span>'}</div>`).join('')}<hr>${NC()}</form>`,
 cty:()=>`<form data-f="cfs" data-k="cty"><p class="blu">Enter the requested <u>county</u> information. If the action arose or if a party resides outside of Illinois, enter <i>Out of State</i> or <i>Out of Country</i>. If the party is the U.S. Government, enter <i>USA</i>.</p>${[['c1','Enter county in which action arose:'],['c2','Enter county in which the first listed plaintiff resides:'],['c3','Enter county in which the first listed defendant resides:']].map(([n,t])=>`<label class="qn">${t} <input name="${n}" value="${esc(W.q[n]||'')}"></label><hr>`).join('')}${NC()}</form>`,
 prev:()=>`<form data-f="cfs" data-k="prev"><p>Has this case been previously dismissed from this or another court?</p>${radios('prev',[['y','yes'],['n','no']],W.q.prev||'n')}${NC()}</form>`,
 comp:()=>`<form data-f="cfs" data-k="comp"><p>Are there any pending or previously discontinued or dismissed companion cases in this or any other court, including state court?</p><p>Companion cases are matters in which it appears substantially similar evidence will be offered or the same or related parties are present and the cases arise out of the same transaction or occurrence.</p>${radios('comp',[['y','yes'],['n','no']],W.q.comp||'n')}<fieldset class="cmp"><legend>If yes, enter the following:</legend>${[['court','Name of the Court:'],['num','Case Number:'],['judge','Judge Name:']].map(([n,t])=>`<label class="qn">${t} <input name="${n}" value="${esc(W.q[n]||'')}"></label>`).join('')}</fieldset>${NC()}</form>`,
 jury:()=>`<form data-f="cfs" data-k="jury"><p><b>Does this complaint include a jury demand?</b></p>${radios('jury',[['y','Yes'],['n','No']],W.q.jury)}${NC()}</form>`,
 fee:()=>`<form data-f="cfs" data-k="fee"><p>Select one of the following</p>${radios('fee',[['m','fee mandatory'],['u','filing on behalf of United States'],['i','ifp application will be filed'],['w','fee waiver included in accordance with 28 USC 1916']],W.q.fee||'m')}${NC()}</form>`,
 feew:()=>`<form data-f="cfs" data-k="feew">${W.q.fee==='m'?FEEW:'<p>No filing fee is collected for this choice.</p>'}${NC()}</form>`,
 pay:()=>W.q.fee!=='m'?`<form data-f="cfs" data-k="pay"><p>No payment is needed.</p>${NC()}</form>`:W.rc?`<form data-f="cfs" data-k="pay"><p><b>Payment received.</b> Receipt number ${W.rc}. Do not go back. Continue until the filing is complete.</p>${NC()}</form>`:`<form data-f="cfs" data-k="pay" class="payb"><h2>Pay Filing Fee for Illinois Northern District Court (practice)</h2><div><p class="red">* Required Information</p><section><h3>Payment Amount</h3><p>Amount Due <i class="red">*</i> <b>$405.00</b></p></section><section><h3>Select a Payment Method</h3><label class="rd2"><input type="radio" name="pm" value="card"> <span><b>Practice card on file</b><br>Calder Whitmore Mass Tort Group<br>No real card. Nothing is charged.</span></label><label class="rd2 off"><input type="radio" disabled> Enter a credit card</label><label class="rd2 off"><input type="radio" disabled> Enter an ACH account</label></section><p>Never type a real card or bank account into a practice screen.</p><div class="bs"><button>Next</button>${b('Cancel','cfcan')}</div></div></form>`,
 sum:()=>`<form data-f="cfs" data-k="sum"><p>To accomplish service of this complaint, please select one of the following. Note - Court staff will electronically issue a summons within one business day.</p>${radios('sum',[['y','Summons Requested'],['n','No Summons Requested at this Time']],W.q.sum)}${NC()}</form>`,
 link:c=>`<form data-f="cfs" data-k="link"><p><b>Select the document(s) this filing relates to.</b></p>${entries(c).map(e=>`<label class="rd2"><input type="checkbox" name="ln" value="${e.n}" ${(W.link||[]).includes(e.n)?'checked':''}> <span>${us(e.d)} <b>${e.n}</b> ${e.x}</span></label>`).join('')}${NC()}</form>`,
 text:()=>{const [a,z]=text(),base=W.pre?a.slice(esc(W.pre).length+1):a,T=esc(W.txt||'');return `<form data-f="cfs" data-k="text"><div class="dtx"><b>Docket Text: Modify as Appropriate.</b><div>${W.k==='mot'?`<select name="pre" aria-label="Kind of motion">${opts(['Agreed','Amended','Corrected','Emergency','Joint','Unopposed'],W.pre,'')}</select> `:''}${base} <input name="txt" value="${T}" aria-label="Add to the docket text">${T?z.replace(' '+T,''):z}</div></div>${NC()}</form>`},
 fin:()=>`<form data-f="cfs" data-k="fin"><div class="dtx"><b>Docket Text: Final Text</b><div class="ar">${text().join('')}</div></div><p class="blu"><span class="red">Attention!!</span> Pressing the NEXT button on this screen commits this transaction. You will have no further opportunity to modify this transaction if you continue.</p><p><b><i>Source Document Path (for confirmation only):</i></b><br>${[W.main,...W.att.map(a=>a.f)].map(f=>`${esc(FO+f)} &nbsp; pages: ${DOCS[f].pg}`).join('<br>')}</p>${NC()}</form>`};
const who=c=>W.filerG?c.p.filter(p=>W.filerG==='all'||p.ro===W.filerG):(W.filer||[]).map(i=>c.p[i]);
const grab=()=>{const f=document.querySelector('#lab form.df');if(f)W.att.forEach((a,i)=>{a.c=f[`c${i}`].value;a.d=f[`d${i}`].value.trim()});return f};
const nextI=k=>STEPS().indexOf(k)+2;
const SN={
 ev:v=>{if(!v.ev)return 'Click an event in the list first';if(v.ev!==W.ev){W.ev=v.ev;W.filer=W.vs=W.link=null}},
 no:v=>{const c=byNo(v.no);if(!c)return 'Invalid case number. Type it as 26-14417 or 1:26-cv-14417';if(W.cs!==c.id){W.cs=c.id;W.filer=W.vs=W.link=null;W.filerG=W.vsG=''}},
 doc:(v,f)=>{const n=W.att.length,x=[v[`c${n}`],v[`d${n}`]];grab();if(!W.main)return 'You must select a document to file';if(x[0]||x[1])return `Attachment ${n+1} has a category or description but no file`;const w=[W.main,...W.att.map(a=>a.f)].find(z=>!/\.pdf$/.test(z));if(w){W.err=w;render();return ' '}W.err='';if(W.att.some(a=>!a.c&&!a.d))return 'Each attachment needs a category or a description'},
 cty:v=>{if(!v.c1||!v.c2||!v.c3)return 'Fill in all three counties';Object.assign(W.q,v)},prev:v=>{W.q.prev=v.prev},comp:v=>{if(v.comp==='y'&&!v.num)return 'Enter the companion case’s number';Object.assign(W.q,v)},
 jury:v=>{if(!v.jury)return 'Choose Yes or No';W.q.jury=v.jury},fee:v=>{if(!W.rc)W.q.fee=v.fee},sum:v=>{if(!v.sum)return 'Choose one of the two';W.q.sum=v.sum},
 pay:v=>{if(W.q.fee==='m'&&!W.rc){if(v.pm!=='card')return 'Choose the practice card on file';W.rc=`PRACTICE-${String(C().rc++).padStart(6,'0')}`;save();toast('Practice payment recorded. Nothing was charged')}},
 link:(v,f)=>{W.link=new FormData(f).getAll('ln')},text:v=>{W.txt=v.txt;W.pre=v.pre||''},warn:()=>{},feew:()=>{},
 aty:(v,f)=>{W.assoc=[...f.querySelectorAll('[name=a]')].every(e=>e.checked);W.nt=[...f.querySelectorAll('[name=nt]')].every(e=>e.checked)}};
for(const k of ['filer','vs'])SN[k]=(v,f)=>{const l=new FormData(f).getAll('p').map(Number);if(!v.g&&!l.length)return k==='filer'?'Select the filer':'Select the party the filing is against';W[k]=v.g?[]:l;W[k+'G']=v.g};
F.cfs=(_,v,f)=>{if(!W)return render();const k=f.dataset.k;if(k==='fin')return commit();const e=SN[k](v,f);if(e){if(e.trim())toast(e);return}const i=nextI(k);W.max=Math.max(W.max||1,i);step('ev',i,W.k)};
A.cfclear=()=>{const f=document.querySelector('#lab main form');if(!f)return;if(f.classList.contains('df')){W.main='';W.att=[];W.err='';return render()}f.reset();f.querySelectorAll('input:not([type=radio],[type=checkbox],[readonly])').forEach(i=>i.value='');f.querySelectorAll('select[multiple] option').forEach(o=>o.selected=false)};
K.CH.cfev=t=>{document.getElementById('cf-sel').textContent=t.value};
K.CH.cfevq=t=>{const q=t.value.toLowerCase();document.getElementById('cf-ev').innerHTML=opts(CAT[W.k][2].filter(x=>x.toLowerCase().includes(q)),W.ev)};
A.cffind=()=>{const c=byNo(document.getElementById('cf-no').value);document.getElementById('cf-found').innerHTML=c?`<b>${c.no}</b> ${esc(c.t)}`:'<span class="red">Invalid case number</span>'};
A.cfbr=d=>{grab();folder(d.i)};
const folder=(i,open)=>ask(`<div class="form wide fold2"><h2>${i==null?'Practice folder':'Choose a file'}</h2><p>${esc(FO)} The firm’s practice documents. Your own computer’s files are never used here.</p>${[...new Set(Object.values(DOCS).map(x=>x.m))].map(m=>`<h3>${m}</h3>${Object.entries(DOCS).filter(x=>x[1].m===m).map(([n,x])=>`<div class="fi"><span>${esc(n)}<small>${x.pg} page${x.pg>1?'s':''}</small></span>${b('Read','cfread',`data-n="${esc(n)}" data-i="${i??''}" aria-label="Read ${esc(n)}"`)}${i==null?'':b('Choose','cfuse',`data-n="${esc(n)}" data-i="${i}" aria-label="Choose ${esc(n)}"`,'go')}</div>`).join('')}`).join('')}<footer>${b('Close','shut')}</footer></div>`);
A.cffolder=()=>{grab();folder()};
const paper=n=>`<article class="paper"><p class="mock">MOCK DOCUMENT. Fictional, for training only.</p><h2>${esc(n.replace(/\.\w+$/,''))}</h2>${docBody(DOCS[n].x)}</article>`;
A.cfread=d=>ask(`<div class="form wide">${paper(d.n)}<footer>${d.i?b('Back to the folder','cfback',`data-i="${d.i}"`):b('Back to the folder','cffolder')}${d.i?b('Choose this file','cfuse',`data-n="${esc(d.n)}" data-i="${d.i}"`,'go'):''}</footer></div>`);
A.cfback=d=>folder(d.i);
A.cfuse=d=>{if(d.i==='m')W.main=d.n;else{const a=W.att[+d.i]||(W.att[+d.i]={});a.f=d.n}W.err='';shut();render()};
A.cfrm=d=>{grab();W.att.splice(+d.i,1);render()};

// ---- the last Next: the entry goes on the docket, and the notice comes back
const mailed=c=>{const s=C(),l=[[ATT,ME_]];s.ml.two.filter(x=>x.on==='Yes').forEach(x=>l.push([ATT,x.e]));if(c.id==='c1')l.push(['Russell Ong','ong@ongfarrow.example']);return l};
const paperTo=c=>c.id==='c1'?[CL+', 88 Practice Parkway, Atlanta, GA 30301']:c.p.filter(p=>p.ro==='dft').map(full);
const goodMotion=()=>adds('c1').filter(e=>e.task==='motion'&&!e.bad.length&&!e.err);
const check=(c,n)=>{const e=[],fs=[W.main,...W.att.map(a=>a.f)],f=who(c),has=(x,re)=>W.att.some(a=>a.f===x&&re(a));let task='';
 for(const x of fs)if(DOCS[x].bad)e.push(`${esc(x)} should not be on the public docket. ${DOCS[x].bad}`);
 if(isC()){task='compl';const o=C().cases.find(x=>x.id===c.id);if(!o)e.push('This case already has a complaint. A new complaint belongs in the new case you opened.');else if(o.bad.length)e.push('The case itself was opened with wrong details. See its opening page, have it voided and open it again.');
  if(W.main!=='Colvin Complaint.pdf')e.push('The main document should be the signed complaint.');if(!has('Colvin Civil Cover Sheet.pdf',a=>a.c==='Civil Cover Sheet'))e.push('The Civil Cover Sheet should be attached, with that category.');
  if(!f.length||f.some(p=>p.ro!=='pla'))e.push('The filer should be the plaintiff.');const v=W.vsG?c.p.filter(p=>W.vsG==='all'||p.ro===W.vsG):W.vs.map(i=>c.p[i]);if(v.length!==c.p.filter(p=>p.ro==='dft').length||v.some(p=>p.ro!=='dft'))e.push('The complaint is against both defendants, and only them.');
  const q=W.q,os=x=>/^out of state$/i.test(x);if(!os(q.c1)||!os(q.c2)||!/^cook( county)?$/i.test(q.c3))e.push('Counties: the action arose Out of State, the plaintiff lives Out of State and the first defendant is in Cook.');if(q.prev==='y')e.push('The case was not dismissed before.');if(q.comp!=='y'||!/3060/.test(q.num))e.push('The cover sheet lists a related case, MDL No. 3060.');if(q.jury!=='y')e.push('The complaint has a jury demand.');if(q.fee!=='m')e.push('The filing fee is due.');if(q.sum!=='y')e.push('The task asks for a summons.');if(!W.assoc||!W.nt)e.push('Leave the attorney linked to the plaintiff, with Notice checked, or the firm gets no notices.')}
 else if(W.k==='mot'){task='motion';if(c.id!=='c1')e.push('This is not Tanya Prescott’s case. Hers is 1:26-cv-14417.');if(W.ev!==MOT)e.push('The event should be Extension of Time.');if(W.main!=='Prescott Motion for Extension of Time.pdf')e.push('The main document should be the motion.');if(!has('Prescott Exhibit A, redacted.pdf',a=>a.c==='Exhibit(s)'&&/^a$/i.test(a.d)))e.push('The redacted Exhibit A should be attached, with the category Exhibit(s) and the description A.');if(f.length!==1||f[0].ro!=='pla')e.push('The filer should be the plaintiff.')}
 else if(W.ev===COS){task='cos';if(c.id!=='c1')e.push('This is not Tanya Prescott’s case. Hers is 1:26-cv-14417.');if(W.main!=='Prescott Certificate of Service.pdf')e.push('The main document should be the certificate of service.');if(f.length!==1||f[0].ro!=='pla')e.push('The filer should be the plaintiff.');const g=goodMotion().map(x=>x.n);if(!g.length)e.push('File the motion for extension of time correctly first. The certificate says it was served.');else if((W.link||[]).length!==1||!g.includes(W.link[0]))e.push(`Link it to your motion, document ${g[0]}, and to nothing else.`);if(!C().seen)e.push('Look at Utilities, Mailing Info for a Case first, to see who does not get the electronic notice.')}
 return {task,e}};
const commit=()=>{const c=cs(W.cs),s=C(),n=String(Math.max(0,...entries(c).map(e=>+e.n))+1),{task,e}=check(c,n),[a,z]=text();if(isC()){const o=s.cases.find(x=>x.id===c.id);if(o)o.jdg='Miriam Castellaw'}
 const x={n,d:TODAY,tm:clock(),x:a+z,short:a.replace(/<[^>]+>/g,''),pg:DOCS[W.main].pg,files:[W.main,...W.att.map(a=>a.f)],desc:W.att.map(a=>[a.c,a.d].filter(Boolean).join(' ')),filer:who(c).map(full).join(', '),title:CAT[W.k][1],att:c.ours||W.assoc!==false,task,bad:e,to:mailed(c),by:paperTo(c)};
 (s.add[c.id]=s.add[c.id]||[]).push(x);log(c.no,x.short+', document '+n);W=null;if(task)did(task,null,{ok:!e.length});save();go('filing','nef',c.id,n)};
A.cferr=d=>{const e=adds(d.i).find(e=>e.n===d.n);e.err=true;e.x='<b>DOCUMENT FILED IN ERROR.</b> '+e.x;save();render();toast('The Help Desk marked the entry. Now file the right document')};
A.cfnf=()=>toast('Every party you need is already in this case');A.cfno=()=>toast('Pick from the list on the right');
A.cfcan=()=>{toast('Payment canceled. The complaint is not filed until you pay and finish');step('ev',nextI('fee'),W.k)};

// ---- the other pages
const askNo=(f,t)=>`<form data-f="${f}"><label class="cno"><b>${t}</b><input name="no" id="cf-no" required placeholder="26-12345" autocomplete="off"></label>${NC()}</form>`;
const stampOf=(c,e)=>{let h=7;const s=c.no+e.n+e.x;return Array.from({length:64},(_,i)=>{h=(h*31+s.charCodeAt(i%s.length)+i)>>>0;return (h%16).toString(16)}).join('')};
const head=c=>`<p class="cl">${L('docket-'+c.id,`${c.no} ${esc(c.t)}`)}</p>`;
const V={
 home:()=>`<div class="hm"><h2>United States District Court<br>${DIST}<br>Practice Document Filing System</h2><p class="ntu2"><b>PRACTICE COPY</b><br>This is a training page. Nothing here reaches a court, and there is no sign-in. Never type a real user name, password or card number.</p><p>Welcome. You are filing for attorney ${ATT}, Calder Whitmore Mass Tort Group. Choose ${L('civil','Civil')} to open a case or file a document.</p><hr><p><i>On the real system, a filing made with an attorney’s account counts as that attorney’s signature, and a mistake cannot be taken back. Always have the attorney approve it first.</i></p></div>`,
 civil:()=>PAGE,
 query:()=>askNo('cfq','Case Number')+`<p>Cases on this practice system: ${cases().map(c=>L('docket-'+c.id,c.no)).join(', ')}.</p>`,
 search:()=>`<form data-f="cfsr"><label class="cno"><b>Search menus and events</b><input name="q" id="cf-q" value="${esc(SQ)}"></label><div class="bs"><button>Search</button></div></form>${SQ?(l=>l.length?`<ul class="srl">${l.map(([k,e])=>`<li>${L('ev-1-'+k,esc(e))} <small>${CAT[k][0]}</small></li>`).join('')}</ul>`:'<p>No event has those words.</p>')(Object.entries(CAT).flatMap(([k,c])=>c[2].map(e=>[k,e])).filter(x=>x[1].toLowerCase().includes(SQ.toLowerCase()))):''}`,
 list:a=>{const c=cs(a[0]);return c?head(c)+`<h3>Mailing Information for a Case ${c.no}</h3><h3>Electronic Mail Notice List</h3><p>The following are those who are currently on the list to receive e-mail notices for this case.</p><ul class="mll">${mailed(c).map(([n,e])=>`<li><b>${n}</b><br>${esc(e)}</li>`).join('')}</ul><h3>Manual Notice List</h3><p>The following is the list of attorneys and parties who are <b>not</b> on the list to receive e-mail notices for this case (who therefore require manual noticing).</p><ul class="mll">${paperTo(c).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:askNo('cfml','Enter the case number for mailing information')},
 log:()=>`<h3>Transaction Log</h3>${C().log.length?`<table class="lt stack"><thead><tr><th>Date</th><th>Case Number</th><th>Text</th></tr></thead><tbody>${C().log.map(x=>`<tr><td>${x.d}</td><td>${x.no}</td><td>${x.x}</td></tr>`).join('')}</tbody></table>`:'<p>There are no transactions yet. Everything you file shows here.</p>'}`,
 mail:a=>{const s=C().ml;if(a[0]!=='e')return `<h3>${ATT}</h3><dl class="ac"><dt>Office</dt><dd>Calder Whitmore Mass Tort Group</dd><dt>Bar status</dt><dd>Active</dd><dt>Primary e-mail</dt><dd>${ME_}</dd><dt>Secondary e-mail</dt><dd>${s.two.map(x=>esc(x.e)).join(', ')||'None'}${E?' <span class="red">Changes are not saved until you choose Submit.</span>':''}</dd></dl><div class="bs">${b('Email information...','cfml1')}${b('Submit','cfml2')}${b('Clear','cfml3')}</div>`;
  const two=E||s.two,x=ES!=null?two[ES]||{}:null;return `<div class="em2"><div><p><b>Primary e-mail address:</b><br>${ME_}</p><p><b>Secondary e-mail addresses:</b></p>${two.map((x,i)=>b(esc(x.e),'cfes',`data-i="${i}"`,'lk')).join('')}${b('add new e-mail address','cfes',`data-i="${two.length}"`,'lk')}</div><div>${x?`<form data-f="cfem"><h3>Configuration options</h3><label class="qn">E-mail address <input name="e" id="cf-e" value="${esc(x.e||'')}"></label><p>Should this e-mail address receive notices?</p>${radios('on',[['Yes','Yes'],['No','No']],x.on||'Yes')}<p>How should notices be sent to this e-mail address?</p>${radios('how',[['filing','Per Filing'],['sum','Summary Report']],x.how||'sum')}<p>In what format should notices be sent to this e-mail address?</p>${radios('fmt',[['HTML','HTML'],['Text','Text']],x.fmt||'Text')}<p>Should this e-mail address receive general announcement notices from this court?</p>${radios('gen',[['Yes','Yes'],['No','No']],x.gen||'No')}<div class="bs"><button>Save this address</button></div></form>`:'<p>Click an address to see its options, or add a new one.</p>'}</div></div><div class="bs">${b('Return to Person Information Screen','cfret')}</div>`},
 docket:a=>{const c=cs(a[0]);if(!c)return V.query();return `<header class="dh2"><b>U.S. District Court<br>${DIST}<br>CIVIL DOCKET FOR CASE #: ${c.no}</b></header><p>${esc(c.t)}<br>Assigned to: ${c.jdg?'Honorable '+c.jdg:'Not assigned yet'}<br>Date Filed: ${us(c.f)}</p><table class="lt stack"><thead><tr><th>Date Filed</th><th>#</th><th>Docket Text</th></tr></thead><tbody>${entries(c).map(e=>`<tr><td>${us(e.d)}</td><td>${e.files?L(`nef-${c.id}-${e.n}`,e.n):e.n}</td><td>${e.x} (Entered: ${us(e.d)})</td></tr>`).join('')||'<tr><td colspan="3">Nothing is filed yet. The complaint must be filed right after the case is opened.</td></tr>'}</tbody></table><p>${L('list-'+c.id,'Mailing Info for this case')}</p>`},
 nef:a=>{const c=cs(a[0]),e=c&&adds(c.id).find(e=>e.n===a[1]);if(!e)return `<p>That notice is not here. Look on the ${L('query','docket')}.</p>`;return `${head(c)}<div class="nef"><p class="mid"><b>U.S. District Court</b></p><p class="mid"><b>${DIST}</b></p><h3>Notice of Electronic Filing</h3><p>The following transaction was entered by ${ATT.split(' ').reverse().join(', ')} on ${us(e.d)} at ${e.tm} and filed on ${us(e.d)}</p><dl><dt>Case Name:</dt><dd>${esc(c.t)}</dd><dt>Case Number:</dt><dd>${L('docket-'+c.id,c.no)}</dd><dt>Filer:</dt><dd>${esc(e.filer)}</dd><dt>Document Number:</dt><dd>${b(e.n,'cfdoc',`data-n="${esc(e.files[0])}"`,'lk')}</dd>${c.jdg?`<dt>Judge(s) Assigned:</dt><dd>${c.jdg} (presiding)</dd>`:''}</dl><p><b>Docket Text:</b><br><span class="nt2">${e.x}</span></p><p><b>${c.no} Notice has been electronically mailed to:</b></p>${e.to.map(([n,x])=>`<p>${n} &nbsp; ${esc(x)}</p>`).join('')}<p><b>${c.no} Notice has been delivered by other means to:</b></p>${e.by.map(x=>`<p>${esc(x)}</p>`).join('')||'<p>None</p>'}<p>The following document(s) are associated with this transaction:</p>${e.files.map((f,i)=>`<p><b>Document description:</b> ${i?esc(e.desc[i-1]):'Main Document'}<br><b>Original filename:</b> ${b(esc(f),'cfdoc',`data-n="${esc(f)}"`,'lk')}<br><b>Electronic document Stamp:</b><br><span class="stp">[PRACTICE STAMP, Date=${us(e.d)}, FileNumber=${c.no.slice(-5)}-${i}] ${stampOf(c,{...e,n:e.n+i})}</span></p>`).join('')}<div class="bs">${b('Print or save as PDF','print')}</div></div>${e.err?'<p class="red">The Help Desk marked this entry as filed in error.</p>':e.task?review(e.bad,b('Ask the Help Desk to mark it as filed in error','cferr',`data-i="${c.id}" data-n="${e.n}"`),'The right document, in the right case, with the right event. Save the notice to the client’s file.'):''}`}};
const TT={query:'Query',search:'Search',list:'Mailing Info for a Case',log:'View Your Transaction Log',mail:'Maintain Your Account',docket:'Docket Sheet',nef:'Notice of Electronic Filing'};
let SQ='',E=null,ES=null;
F.cfsr=(_,v)=>{SQ=v.q;render()};
F.cfq=(_,v)=>{const c=byNo(v.no);c?go('filing','docket',c.id):toast('Invalid case number. Type it as 26-14417 or 1:26-cv-14417')};
F.cfml=(_,v)=>{const c=byNo(v.no);c?go('filing','list',c.id):toast('Invalid case number. Type it as 26-14417 or 1:26-cv-14417')};
A.cfml1=()=>{E=E||C().ml.two.map(x=>({...x}));ES=null;go('filing','mail','e')};
A.cfes=d=>{E=E||C().ml.two.map(x=>({...x}));ES=+d.i;render();document.getElementById('cf-e')?.focus()};
F.cfem=(_,v)=>{if(!v.e){E.splice(ES,1);ES=null;return render()}if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.e))return toast('That is not a complete e-mail address');E[ES]=v;ES=null;render();toast('Now return to the Person Information Screen and choose Submit')};
A.cfret=()=>go('filing','mail');A.cfml3=()=>{E=null;render()};
A.cfml2=()=>{if(E)C().ml.two=E;E=null;const x=C().ml.two.find(x=>x.e.toLowerCase()===TEAM);did('mail',null,{ok:!!x&&x.on==='Yes'&&x.how==='filing'&&x.fmt==='HTML'});save();render();toast('Your account information was updated')};
A.cfdoc=d=>ask(`<div class="form wide">${paper(d.n)}<footer>${b('Close','shut')}</footer></div>`);
A.cfseal=()=>toast('Sealed papers need a court order and follow other steps. They are not part of this practice copy');
A.cfcrim=()=>toast('Criminal filings are not part of this practice copy');A.cfout=()=>toast('There is no sign-in here, so there is nothing to log out of');
A.cfhelp=()=>ask(`<div class="form"><h2>Help</h2><p>Type a case number as 26-14417, 1:26-cv-14417 or 26-cv-14417.</p><p>Each filing goes the same way: the event, the case number, the filer, the PDF, the docket text, then a last Next that files it. Before the last Next you can use your browser’s Back button, or choose any menu to stop. After it, only the court’s Help Desk can fix a mistake.</p><footer>${b('Close','shut')}</footer></div>`);

const view=p=>{const [k='home',...a]=p;
 if(k==='open'){const i=+a[0]||1;if(i===1&&!a[0]||!O)O={off:'Chicago',p:[]};if(O.done&&i<4)O={off:'Chicago',p:[]};const max=O.done?4:O.d?.cause&&O.d.nos!==NOS[0]?3:2,j=O.done?4:Math.min(i,O.off&&i>1?max:1);return page('Open a Civil Case',OV[j-1]())}
 if(k==='ev'){const i=+a[0]||1,c0=CAT[a[1]]?a[1]:'compl';if(i===1&&(!W||W.k!==c0))W={k:c0,cs:'',ev:'',att:[],q:{},max:1};
  if(!W||i>1&&i>(W.max||1))return page(CAT[c0][1],`<p>No filing is in progress. Nothing is kept until the last Next. Start again from ${L('civil','Civil')}.</p>`);
  const s=STEPS()[i-1]||'ev',c=cs(W.cs);if(!['ev','no'].includes(s)&&!c)return page(CAT[W.k][1],`<p>Start again from ${L('civil','Civil')}.</p>`);return page(CAT[W.k][1],(c&&s!=='ev'&&s!=='no'?head(c):'')+SV[s](c))}
 if(k==='list'&&a[0]==='c1'&&!C().seen){C().seen=true;save()}
 const v=V[k]?k:'home';return page(TT[v]||'',V[v](a))};
return {filing:{n:'Nexus Filing',like:'CM/ECF',icon:'📤',fn:'Federal court filing',spec:'Federal courts',best:'Anyone who files papers in federal court',
 about:'The federal courts’ filing system. Open a new civil case, file a complaint, a motion or a certificate of service, and get the court’s notice.',
 how:'Read the documents in the practice folder first (its link is at the bottom of every page). Then choose Civil. Nothing is filed until the last Next, and after that it cannot be changed.',
 do:[['open','Colvin: open her new civil case. Take every entry from the civil cover sheet and the party names from the complaint, and leave out addresses',null,x=>x.ok],
  ['compl','Colvin: file the complaint in the case you opened, with the civil cover sheet attached. Pay with the practice card and ask for a summons',null,x=>x.ok],
  ['motion','Prescott, 1:26-cv-14417: file her motion for extension of time with Exhibit A attached. The folder has two versions of the exhibit, and only one may be public',null,x=>x.ok],
  ['cos','Prescott: check Mailing Info for the case to see who gets no electronic notice, then file the certificate of service and link it to your motion',null,x=>x.ok],
  ['mail',`Add ${TEAM} to the attorney’s account as a secondary e-mail that gets a notice per filing in HTML, and submit the change`,null,x=>x.ok]],
 pages:()=>['home','civil','open','open-2','ev-1-compl','ev-1-mot','ev-4-mot','query','search','list','list-c1','log','mail','mail-e','docket-c1','docket-c3','nef-c1-99'],view}};
});
