// LSH Devbox, medical side: the one mock clinic every medical prototype opens (patients, visits, appointments, claims, documents) and the
// blocks they share. Each prototype has a file of its own (medical-med.js, medical-chart.js, medical-care.js) and adds itself to window.CMS_MED.
// Every person, insurer and law firm here is invented. Tanya Prescott is the client of the same name in the law firm's mock file (data.js).
window.CMS_MED=window.CMS_MED||[];window.CMS_GROUPS=window.CMS_GROUPS||[];
// the Medical group of the start page (lab.js draws every group the same way)
window.CMS_GROUPS.push(H=>{const K=window.MED_KIT(H),{tbl,row,esc}=H;return {key:'medical',title:'Medical',icon:'🏥',kit:K,sys:Object.assign({},...window.CMS_MED.map(add=>add(H,K))),
 get lead(){return `The systems our medical provider clients use. Each opens its own copy of the same mock injury clinic, with the same ${K.C().pt.length} patients.`},
 extra:()=>`<section class="sim-card files"><h2><span aria-hidden="true">🗂️</span> Mock patients</h2>${tbl(['Patient','Case','Insurance','Attorney','Documents'],K.C().pt.map(p=>row([`<b>${esc(K.full(p))}</b>`,esc(p.acc.x),esc(K.INS[p.ins.c][0]),p.att?esc(p.att.firm):'None',p.docs.length?`<a href="#pfile-${p.id}">Read ${p.docs.length} document${p.docs.length>1?'s':''}</a>`:'None'])))}</section>`,
 page:p=>{const q=p[0]==='pfile'&&K.P(p[1]);return q?{name:K.full(q)+' documents',html:K.patientFile(q)}:null}}});
window.MED_KIT=H=>{
const {esc,money,D,us,plus,save,toast,ask,shut,btn,ic,go,TODAY,A,F,tbl,row,did,docBody}=H;
const CLINIC={n:'Sabine Injury & Spine Clinic',addr:'2400 Calder Bend, Suite 110, Beaumont, TX 77702',ph:'(409) 555-0160'};
const PROV={okonkwo:['OKONKWO','Dr. Adaeze Okonkwo','Injury medicine'],lindqvist:['LINDQVIST','Dr. Tor Lindqvist','Orthopedics'],reyes:['REYES','Camila Reyes, PT','Physical therapy']};
const INS={meridian:['Lone Meridian Auto','Auto (PIP)'],gulfline:['Gulfline Work Injury Fund','Workers’ compensation'],brazos:['Brazos Valley Health Plan','Health'],school:['Texas Schools Employee Plan','Health'],lop:['Attorney lien (letter of protection)','Attorney']};
// (short descriptions of our own, not the code books' wording; fees are practice figures)
const CPT={99202:['New patient visit, level 2',165],99203:['New patient visit, level 3',210],99204:['New patient visit, level 4',290],99212:['Established patient visit, level 2',85],99213:['Established patient visit, level 3',125],99214:['Established patient visit, level 4',185],97110:['Therapeutic exercise, 15 minutes',65],97140:['Manual therapy, 15 minutes',55],97161:['Physical therapy evaluation',150],20553:['Trigger point injection, 3 or more muscles',160],72040:['X-ray, neck, 2 or 3 views',140],72100:['X-ray, low back, 2 or 3 views',130],73030:['X-ray, shoulder, 2 or more views',100]};
const DX={'S13.4XXA':'Sprain of neck ligaments, first treatment','S13.4XXD':'Sprain of neck ligaments, later treatment','S39.012A':'Strain of low back muscle, first treatment','S39.012D':'Strain of low back muscle, later treatment','M54.2':'Neck pain','M54.5':'Low back pain (old code, no longer accepted)','M54.50':'Low back pain, unspecified','M25.511':'Pain in right shoulder','S43.401A':'Sprain of right shoulder joint, first treatment','M62.830':'Muscle spasm of back','G44.319':'Headache after injury'};
const TYPES={'NEW PATIENT':'#cfa7fb','ORTHO FOLLOW UP':'#a3cf8d','INJURY FOLLOW UP':'#7ab8f5','THERAPY SESSION':'#e8a9ae','INJECTION':'#ffb183','RECORDS / LEGAL':'#d9b99b'};
const seed=()=>({n:300,role:'physician',log:[],pays:[],tel:[
 {id:'t1',pt:'tolliver',d:'2026-12-07',by:'Front desk',to:'Dr. Okonkwo',why:'Medication question',x:'Asks if she can take the muscle relaxer before driving. Told her the doctor will call back.',st:'Open'}],
pt:[
 {id:'tolliver',no:'1092',last:'Tolliver',first:'Grace',dob:'1988-04-22',sex:'F',phone:'(409) 555-0111',email:'grace.tolliver@example.com',addr:'918 Magnolia Way',city:'Beaumont, TX 77701',emp:'Pine Island Dental',resp:'Self',
  acc:{type:'Auto',d:'2026-11-19',st:'TX',x:'Stopped at a light on Calder Avenue and hit from behind.'},ins:{c:'meridian',pol:'LM-7730184',claim:'',grp:'',copay:0,adj:'Paul Destin'},att:{firm:'Dorsey & Hale Injury Law',n:'Imani Dorsey',ph:'(409) 555-0190',lop:'On file, 11/24/2026'},
  all:[['Penicillin','Hives','2026-11-23']],prob:[['S13.4XXA','2026-11-23'],['M54.2','2026-11-23'],['G44.319','2026-12-03']],meds:[['Cyclobenzaprine','5 mg tablet, at bedtime','2026-11-23','10 days'],['Ibuprofen','600 mg tablet, with food','2026-11-23','14 days']],memo:['Attorney case. Do not send statements to the patient.'],
  docs:[['Auto insurer letter, 12-01.pdf','Insurance','2026-12-01'],['Patient intake form.pdf','Registration','2026-11-23'],['Letter of protection.pdf','Legal','2026-11-24']]},
 {id:'ibarra',no:'1547',last:'Ibarra',first:'Ramon',dob:'1979-09-03',sex:'M',phone:'(409) 555-0124',email:'ramon.ibarra@example.com',addr:'44 Refinery Road',city:'Port Arthur, TX 77640',emp:'Tidelands Pipe & Supply',resp:'Employer',
  acc:{type:'Work',d:'2026-11-27',st:'TX',x:'Lifted a pipe fitting at work and felt a pull in the low back.'},ins:{c:'gulfline',pol:'TPS-2026',claim:'GWI-448120',grp:'',copay:0,adj:'Lorna Beck'},att:null,
  all:[],prob:[['S39.012A','2026-11-30'],['M62.830','2026-11-30']],meds:[['Naproxen','500 mg tablet, twice a day','2026-11-30','14 days']],memo:[],
  docs:[['Charge slip, 12-07.pdf','Billing','2026-12-07'],['Work status report.pdf','Forms','2026-11-30'],['Gulfline payment notice.pdf','Billing','2026-12-08']]},
 {id:'fontaine',no:'1539',last:'Fontaine',first:'Delia',dob:'1965-01-30',sex:'F',phone:'(409) 555-0137',email:'delia.fontaine@example.com',addr:'77 Cypress Court',city:'Lumberton, TX 77657',emp:'Retired',resp:'Self',
  acc:{type:'Other',d:'2026-11-14',st:'TX',x:'Slipped on a wet floor in a store and landed on the right shoulder.'},ins:{c:'brazos',pol:'BVH-20933418',claim:'',grp:'RET-10',copay:25,adj:''},att:{firm:'Dorsey & Hale Injury Law',n:'Imani Dorsey',ph:'(409) 555-0190',lop:'None. Health plan is billed first'},
  all:[['Codeine','Nausea','2026-11-24']],prob:[['S43.401A','2026-11-24'],['M25.511','2026-11-24']],meds:[['Acetaminophen','500 mg tablet, as needed','2026-11-24','30 days']],memo:['Health plan may claim repayment from a settlement.'],
  docs:[['Brazos payment notice.pdf','Billing','2026-12-07'],['Shoulder X-ray report.pdf','Imaging','2026-11-24']]},
 {id:'strand',no:'1550',last:'Strand',first:'Kevin',dob:'1992-07-16',sex:'M',phone:'(409) 555-0142',email:'kevin.strand@example.com',addr:'1206 Avenue D',city:'Nederland, TX 77627',emp:'Self-employed electrician',resp:'Self',
  acc:{type:'Auto',d:'2026-11-21',st:'TX',x:'Side impact at a four-way stop. The other driver ran the sign.'},ins:{c:'lop',pol:'',claim:'',grp:'',copay:0,adj:''},att:{firm:'Bellweather Trial Group',n:'Jonas Bell',ph:'(713) 555-0188',lop:'On file, 11/25/2026'},
  all:[],prob:[['S13.4XXA','2026-11-25'],['M54.2','2026-11-25']],meds:[['Methocarbamol','500 mg tablet, three times a day','2026-11-25','10 days']],memo:['No insurance. Treating on a letter of protection.'],
  docs:[['Dictation, 12-08.pdf','Clinical','2026-12-08'],['Letter of protection.pdf','Legal','2026-11-25']]},
 {id:'pratt',no:'9014',last:'Pratt',first:'Owen',dob:'1954-10-08',sex:'M',phone:'(409) 555-0155',email:'owen.pratt@example.com',addr:'310 Village Green',city:'Beaumont, TX 77706',emp:'Retired',resp:'Self',
  acc:{type:'Other',d:'2026-10-19',st:'TX',x:'Missed a step on a porch and fell backward.'},ins:{c:'brazos',pol:'BVH-11827706',claim:'',grp:'RET-10',copay:25,adj:''},att:null,
  all:[['Sulfa drugs','Rash','2026-10-22']],prob:[['M54.50','2026-10-22'],['M62.830','2026-10-22']],meds:[['Lisinopril','10 mg tablet, once a day','2025-02-11','90 days']],memo:[],
  docs:[['Vitals sheet, 12-08.pdf','Clinical','2026-12-08'],['Patient intake form.pdf','Registration','2026-10-22']]},
 {id:'prescott',no:'2513',last:'Prescott',first:'Tanya',dob:'1979-03-14',sex:'F',phone:'(409) 555-0182',email:'tanya.prescott@example.com',addr:'',city:'Beaumont, TX',emp:'Neches Valley ISD',resp:'Self',
  acc:{type:'None',d:'',st:'',x:'No accident. Seen here for low back pain only.'},ins:{c:'school',pol:'TSE-5520917',claim:'',grp:'NVISD',copay:30,adj:''},att:{firm:'Calder Whitmore Mass Tort Group',n:'Renata Calder',ph:'(409) 555-0100',lop:'None. The firm only asks for records'},
  all:[],prob:[['M54.50','2024-03-18']],meds:[],memo:['A law firm is asking for records. Check the authorization before anything leaves the clinic.'],
  docs:[['HIPAA authorization, signed.pdf','Legal','2026-12-07'],['Records request letter.pdf','Legal','2026-12-07']]},
 {id:'whitlow',no:'2601',last:'Whitlow',first:'Andre',dob:'2001-02-27',sex:'M',phone:'(409) 555-0169',email:'andre.whitlow@example.com',addr:'5 Dowlen Place',city:'Beaumont, TX 77706',emp:'Student',resp:'Parent',
  acc:{type:'Other',d:'2026-12-05',st:'TX',x:'Twisted the low back playing basketball.'},ins:{c:'brazos',pol:'BVH-30471125',claim:'',grp:'STU-02',copay:25,adj:''},att:null,
  all:[],prob:[['S39.012A','2026-12-07']],meds:[],memo:[],docs:[['Patient intake form.pdf','Registration','2026-12-07']]}],
ap:[
 {id:'a1',pt:'tolliver',d:'2026-12-08',t:'08:15',dur:30,prov:'reyes',ty:'THERAPY SESSION',st:'Checked Out',room:'1'},
 {id:'a2',pt:'ibarra',d:'2026-12-08',t:'09:00',dur:30,prov:'lindqvist',ty:'ORTHO FOLLOW UP',st:'In Office',room:'3'},
 {id:'a3',pt:'strand',d:'2026-12-08',t:'09:30',dur:30,prov:'okonkwo',ty:'INJURY FOLLOW UP',st:'Pending',room:''},
 {id:'a4',pt:'pratt',d:'2026-12-08',t:'10:30',dur:30,prov:'okonkwo',ty:'INJURY FOLLOW UP',st:'In Office',room:'2'},
 {id:'a5',pt:'whitlow',d:'2026-12-08',t:'13:00',dur:45,prov:'reyes',ty:'THERAPY SESSION',st:'Pending',room:''},
 {id:'a6',pt:'prescott',d:'2026-12-08',t:'14:15',dur:30,prov:'okonkwo',ty:'RECORDS / LEGAL',st:'Pending',room:''},
 {id:'a7',pt:'tolliver',d:'2026-12-10',t:'09:00',dur:30,prov:'okonkwo',ty:'INJURY FOLLOW UP',st:'Pending',room:''},
 {id:'a8',pt:'ibarra',d:'2026-12-10',t:'14:00',dur:30,prov:'reyes',ty:'THERAPY SESSION',st:'Pending',room:''},
 {id:'a9',pt:'strand',d:'2026-12-11',t:'11:00',dur:45,prov:'reyes',ty:'NEW PATIENT',st:'Pending',room:''}],
vi:[
 {id:'v1',pt:'tolliver',d:'2026-11-23',prov:'okonkwo',lock:1,cc:'Neck pain and headache after a car crash',hpi:'Rear-ended on 11/19/2026. Neck pain since that evening, 6/10, worse when turning left.',exam:'Tender along both sides of the neck. Turning is limited. Arm strength is normal.',plan:'Therapy twice a week for six weeks. Muscle relaxer at bedtime. Return in two weeks.',vit:{bp:'122/78',p:'72',wt:'148'},code:'99203'},
 {id:'v2',pt:'tolliver',d:'2026-12-03',prov:'okonkwo',lock:1,cc:'Neck pain follow-up',hpi:'Some better, 4/10. Headaches three times a week.',exam:'Less tender. Turning left is still short of normal.',plan:'Go on with therapy. Return on 12/10/2026.',vit:{bp:'118/76',p:'70',wt:'147'},code:'99213'},
 {id:'v3',pt:'ibarra',d:'2026-11-30',prov:'lindqvist',lock:1,cc:'Low back pain after lifting at work',hpi:'Lifted a pipe fitting on 11/27/2026. Pain 7/10 across the low back, no leg pain.',exam:'Muscle spasm on both sides. Straight leg raise is negative.',plan:'Light duty, no lifting over 10 pounds. X-ray today. Return in one week.',vit:{bp:'134/82',p:'80',wt:'201'},code:'99203'},
 {id:'v4',pt:'ibarra',d:'2026-12-07',prov:'lindqvist',lock:1,cc:'Low back follow-up',hpi:'Pain is 5/10. Working light duty.',exam:'Spasm is less. Bends to the knees.',plan:'Therapeutic exercise today, two units. Same work limits.',vit:{bp:'130/80',p:'76',wt:'200'},code:'99213'},
 {id:'v5',pt:'fontaine',d:'2026-11-24',prov:'lindqvist',lock:1,cc:'Right shoulder pain after a fall',hpi:'Fell on 11/14/2026. Pain 6/10 when reaching up.',exam:'Tender at the front of the shoulder. Lifts the arm to 110 degrees.',plan:'X-ray today shows no break. Home exercises. Return in two weeks.',vit:{bp:'128/80',p:'74',wt:'163'},code:'99214'},
 {id:'v6',pt:'strand',d:'2026-11-25',prov:'okonkwo',lock:1,cc:'Neck pain after a car crash',hpi:'Side impact on 11/21/2026. Neck pain 8/10, stiff in the morning.',exam:'Neck muscles are tight. Reflexes are normal.',plan:'X-ray today. Muscle relaxer for ten days. Return in two weeks.',vit:{bp:'124/80',p:'78',wt:'182'},code:'99203'},
 {id:'v7',pt:'strand',d:'2026-12-08',prov:'okonkwo',lock:0,cc:'Neck pain follow-up',hpi:'',exam:'',plan:'',vit:{},code:''},
 {id:'v8',pt:'pratt',d:'2026-12-04',prov:'okonkwo',lock:1,cc:'Low back pain',hpi:'Pain 5/10 since the fall in October.',exam:'Tender on the right side of the low back.',plan:'Manual therapy today. Return in four days.',vit:{bp:'140/86',p:'78',wt:'190'},code:'99213'},
 {id:'v9',pt:'pratt',d:'2026-12-08',prov:'okonkwo',lock:0,cc:'Low back pain follow-up',hpi:'',exam:'',plan:'',vit:{},code:''},
 {id:'v10',pt:'prescott',d:'2024-03-18',prov:'okonkwo',lock:1,cc:'Low back pain',hpi:'Two weeks of low back pain from long hours sitting at work.',exam:'Tender on both sides. Strength is normal.',plan:'Home exercises. Return if it does not settle.',vit:{bp:'126/80',p:'75',wt:'171'},code:'99203'},
 {id:'v11',pt:'prescott',d:'2026-12-02',prov:'okonkwo',lock:1,cc:'Low back pain is back',hpi:'Pain 4/10 for a week after moving boxes.',exam:'Tender on the left side.',plan:'Home exercises again.',vit:{bp:'124/78',p:'73',wt:'169'},code:'99213'},
 {id:'v12',pt:'whitlow',d:'2026-12-07',prov:'okonkwo',lock:1,cc:'Low back pain after basketball',hpi:'Twisted on 12/05/2026. Pain 5/10.',exam:'Muscle spasm on the right.',plan:'Therapy. No sport for two weeks.',vit:{bp:'116/72',p:'64',wt:'174'},code:'99203'}],
// l: [code, modifier, units, fee]; dx: the diagnoses on the claim; acd: the accident date it carries
cl:[
 {no:'118203',v:'v5',pt:'fontaine',d:'2026-11-24',c:'brazos',dx:['S43.401A','M25.511'],l:[['99214','',1,185],['73030','',1,100]],acd:'2026-11-14',st:'billed',pay:[]},
 {no:'118204',v:'v1',pt:'tolliver',d:'2026-11-23',c:'meridian',dx:['S13.4XXA','M54.2'],l:[['99203','',1,210]],acd:'2026-11-19',st:'billed',pay:[]},
 {no:'118205',v:'v3',pt:'ibarra',d:'2026-11-30',c:'gulfline',dx:['S39.012A','M62.830'],l:[['99203','25',1,210],['72100','',1,130]],acd:'2026-11-27',st:'billed',pay:[]},
 {no:'118206',v:'v2',pt:'tolliver',d:'2026-12-03',c:'meridian',dx:['S13.4XXD','M54.2'],l:[['99213','25',1,125],['97110','',2,130],['97140','59',1,55]],acd:'',st:'pending',pay:[]},
 {no:'118207',v:'v8',pt:'pratt',d:'2026-12-04',c:'brazos',dx:['M54.5'],l:[['99213','25',1,125],['97140','',2,110]],acd:'2026-10-19',st:'pending',pay:[]},
 {no:'118208',v:'v6',pt:'strand',d:'2026-11-25',c:'lop',dx:['S13.4XXA','M54.2'],l:[['99203','25',1,210],['72040','',1,140]],acd:'2026-11-21',st:'hold',pay:[]},
 {no:'118209',v:'v11',pt:'prescott',d:'2026-12-02',c:'school',dx:['M54.50'],l:[['99213','',1,125]],acd:'',st:'billed',pay:[['2026-12-02','Patient copay','Card',30,0]]},
 {no:'118210',v:'v12',pt:'whitlow',d:'2026-12-07',c:'brazos',dx:['S39.012A'],l:[['99203','',1,210]],acd:'2026-12-05',st:'pending',pay:[]}],
dis:[]});
// What each mock document says. The practice tasks take their facts from here.
const TXT={
'tolliver|Auto insurer letter, 12-01.pdf':`From: Lone Meridian Auto, Injury Claims\nDate: 12/01/2026\nOur insured: Grace Tolliver\nPolicy: LM-7730184\nClaim number: LMA-26-558204\nDate of accident: 11/19/2026\nAdjuster: Paul Destin\nPlease put the claim number on every bill.\nPIP limit: $5,000.00`,
'tolliver|Patient intake form.pdf':`Patient: Grace Tolliver\nDate of birth: 04/22/1988\nReason for visit: Neck pain and headache after a car crash\nWas this an accident: Yes, auto\nDate of accident: 11/19/2026\nState: Texas\nAttorney: Imani Dorsey, Dorsey & Hale Injury Law`,
'tolliver|Letter of protection.pdf':`From: Dorsey & Hale Injury Law\nTo: Sabine Injury & Spine Clinic\nClient: Grace Tolliver\nDate: 11/24/2026\nThe firm will pay the clinic’s unpaid bill for this injury out of any settlement, before money goes to the client. Please hold the account and send bills and records to our office.`,
'ibarra|Charge slip, 12-07.pdf':`Patient: Ramon Ibarra\nDate of service: 12/07/2026\nProvider: Dr. Tor Lindqvist\nDiagnosis: S39.012D\nCode | Service | Units\n99213 | Established patient visit, level 3 | 1\n97110 | Therapeutic exercise | 2\nSigned: T. Lindqvist`,
'ibarra|Work status report.pdf':`Patient: Ramon Ibarra\nEmployer: Tidelands Pipe & Supply\nDate of injury: 11/27/2026\nStatus: May work with limits\nLimits: No lifting over 10 pounds. No bending for long periods.\nNext visit: 12/07/2026`,
'ibarra|Gulfline payment notice.pdf':`From: Gulfline Work Injury Fund\nDate: 12/07/2026\nCheck number: 880145\nCheck amount: $262.10\nPatient: Ramon Ibarra\nClaim: 118205, date of service 11/30/2026\nCode | Billed | Allowed | Paid | Adjustment\n99203 | $210.00 | $158.10 | $158.10 | $51.90\n72100 | $130.00 | $104.00 | $104.00 | $26.00\nTotal | $340.00 | $262.10 | $262.10 | $77.90\nThe injured worker may not be billed for any balance.`,
'fontaine|Brazos payment notice.pdf':`From: Brazos Valley Health Plan\nDate: 12/04/2026\nCheck number: 4471902\nCheck amount: $158.72\nPatient: Delia Fontaine\nClaim: 118203, date of service 11/24/2026\nCode | Billed | Allowed | Paid | Adjustment | Patient share\n99214 | $185.00 | $128.40 | $102.72 | $56.60 | $25.68\n73030 | $100.00 | $70.00 | $56.00 | $30.00 | $14.00\nTotal | $285.00 | $198.40 | $158.72 | $86.60 | $39.68`,
'fontaine|Shoulder X-ray report.pdf':`Patient: Delia Fontaine\nExam: Right shoulder, two views\nDate: 11/24/2026\nResult: No break. The joint is in place.\nRead by: Dr. Tor Lindqvist`,
'strand|Dictation, 12-08.pdf':`Patient: Kevin Strand\nProvider: Dr. Adaeze Okonkwo\nDate of service: 12/08/2026\nHPI: Neck pain is 5/10, down from 8/10. Still stiff in the morning. Sleeps through the night now.\nExam: Turns the head to 60 degrees on both sides. Reflexes are normal.\nTreatment: Start therapy on 12/11/2026. Stop the muscle relaxer.\nVisit code: 99214`,
'strand|Letter of protection.pdf':`From: Bellweather Trial Group\nTo: Sabine Injury & Spine Clinic\nClient: Kevin Strand\nDate: 11/25/2026\nWe ask the clinic to treat our client now and wait for payment. The unpaid bill will be paid from any settlement.`,
'pratt|Vitals sheet, 12-08.pdf':`Patient: Owen Pratt\nDate: 12/08/2026, 10:25 a.m.\nWeight: 189 lbs\nHeight: 70 in\nBlood pressure: 138/84\nPulse: 76\nTemperature: 98.4 F\nOxygen: 97%\nTaken by: J. Marsh, medical assistant`,
'pratt|Patient intake form.pdf':`Patient: Owen Pratt\nDate of birth: 10/08/1954\nReason for visit: Low back pain after a fall on a porch\nDate of accident: 10/19/2026\nAllergies: Sulfa drugs`,
'prescott|HIPAA authorization, signed.pdf':`Patient: Tanya Renee Prescott, DOB 03/14/1979\nMay release: Sabine Injury & Spine Clinic\nMay receive: Calder Whitmore Mass Tort Group\nWhat may be released: Office visit notes only\nDates of service covered: 01/01/2024 to 12/07/2026\nPurpose: Legal claim\nSigned: 12/05/2026\nExpires: 06/05/2027`,
'prescott|Records request letter.pdf':`From: Calder Whitmore Mass Tort Group\nDate: 12/07/2026\nRe: Tanya Prescott, claimant HR-2026-0417\nPlease send her complete chart, all dates, with bills.\nA signed authorization is enclosed.\n[ Compare this request with what the authorization allows. ]`,
'whitlow|Patient intake form.pdf':`Patient: Andre Whitlow\nDate of birth: 02/27/2001\nReason for visit: Low back pain after basketball\nDate of injury: 12/05/2026\nInsurance: Brazos Valley Health Plan, BVH-30471125, through a parent`};
// (each prototype keeps its own copy of the clinic, so work done in one never uses up a task in another)
const C=()=>{const h=location.hash.slice(1).split('-')[0],k=['med','chart','care'].includes(h)?h:'med',m=H.S.md=H.S.md||{};return window.CMS_HISTORY.more('md',m[k]=m[k]||seed())};
const P=id=>C().pt.find(p=>p.id===id),V=id=>C().vi.find(v=>v.id===id),CL=no=>C().cl.find(c=>c.no===no),AP=id=>C().ap.find(a=>a.id===id);
const r2=n=>Math.round((+n||0)*100)/100;
const name=p=>p.last.toUpperCase()+', '+p.first.toUpperCase(),full=p=>p.first+' '+p.last;
const age=p=>{const [y,m,d]=p.dob.split('-').map(Number),[Y,M,Z]=TODAY.split('-').map(Number);return Y-y-(M<m||M===m&&Z<d?1:0)};
const total=c=>r2(c.l.reduce((a,l)=>a+ +l[3],0)),paid=c=>r2(c.pay.reduce((a,p)=>a+p[3]+p[4],0)),open=c=>r2(total(c)-paid(c));
const bal=id=>r2(C().cl.filter(c=>c.pt===id).reduce((a,c)=>a+open(c),0));
const errs=c=>[...c.dx.filter(d=>d==='M54.5').map(()=>'Diagnosis M54.5 is not complete. The payer wants a fifth character.'),...(c.dx.some(d=>!DX[d])?['Diagnosis code is not in the code list.']:[]),...(!c.acd&&P(c.pt).acc.d?['Accident date is missing (box 14).']:[])];
const visits=id=>C().vi.filter(v=>v.pt===id).sort((a,b)=>b.d.localeCompare(a.d));
const billed=v=>C().cl.find(c=>c.v===v.id);
const nextAp=id=>C().ap.filter(a=>a.pt===id&&a.d>TODAY).sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t))[0];
const hm=t=>{const [h,m]=t.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const mins=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const nid=k=>k+C().n++;
const ok=(k,msg,p,x)=>{if(k)did(k,p,x);save();H.render();if(msg)toast(msg)};
const opts=(l,v)=>l.map(o=>{const [k,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(t)}</option>`}).join('');
const ptOpts=v=>opts([['','Choose a patient'],...C().pt.map(p=>[p.id,`${p.last}, ${p.first} (${us(p.dob)})`])],v);
const provOpts=v=>opts(Object.entries(PROV).map(([k,p])=>[k,p[1]]),v);
const fld=(l,n,v='',t='text',x='')=>`<label>${l}<input id="md-${n}" name="${n}" type="${t}" value="${esc(v)}" ${x}></label>`;
const sel=(l,n,o,x='')=>`<label>${l}<select id="md-${n}" name="${n}" ${x}>${o}</select></label>`;
const dlg=(t,f,b,go_='Save',c='',d='')=>ask(`<form class="form mdf ${c}" data-f="${f}" ${d}><h2>${t}</h2>${b}<footer>${btn('Cancel','shut')}<button class="go">${go_}</button></footer></form>`);
const docBtn=(p,d)=>`<button type="button" class="doc" data-a="mddoc" data-p="${p.id}" data-n="${esc(d[0])}">${esc(d[0])}</button>`;
const docs=p=>tbl(['File','Type','Date'],p.docs.map(d=>row([docBtn(p,d),esc(d[1]),us(d[2])])));
const paper=(p,n)=>`<article class="paper"><p class="mock">MOCK DOCUMENT. Fictional, for training only.</p><h2>${esc(n.replace(/\.pdf$/,''))}</h2>${docBody(TXT[p.id+'|'+n]||p.txt?.[n]||'You added this file by name only.')}</article>`;
A.mddoc=d=>{const p=P(d.p);ask(`<div class="form wide"><p class="due">${esc(d.n)}</p>${paper(p,d.n)}<footer>${btn('Close','shut','','go')}</footer></div>`)};
A.mdpt=d=>{const l=C().last=[d.p,...(C().last||[]).filter(x=>x!==d.p)].slice(0,4);save();go(...d.to.split('-'));return l};
// one booking rule for all three: a real patient, and no two visits in one provider's slot
const book=(v,id)=>{const e=mins(v.t)+ +v.dur,hit=C().ap.find(a=>a.id!==id&&a.d===v.d&&a.prov===v.prov&&!['No Show','Cancelled'].includes(a.st)&&mins(a.t)<e&&mins(v.t)<mins(a.t)+a.dur);
 if(!P(v.pt))return toast('Choose a patient first'),false;if(hit)return toast(`${PROV[v.prov][1]} already has ${full(P(hit.pt))} at ${hm(hit.t)}`),false;
 if(v.d<TODAY)return toast('That date has passed. Training date is '+us(TODAY)),false;
 if(id)Object.assign(AP(id),v,{dur:+v.dur});else C().ap.push({id:nid('a'),st:'Pending',room:'',...v,dur:+v.dur});return true};
// the insurance payment rule: paid plus adjustment can't pass what is owed, and the claim must be the one on the notice
const post=(c,o)=>{const pd=r2(o.paid),ad=r2(o.adj);if(pd<=0)return toast('Enter the amount paid'),false;if(pd+ad>open(c)+.004)return toast(`Paid plus adjustment is more than the ${money(open(c))} still owed`),false;
 c.pay.push([TODAY,o.from,o.chk,pd,ad]);if(!open(c))c.st='paid';return true};
const patientFile=p=>`<div class="sim-wrap"><div class="sim-card filepage"><nav class="fbar"><a href="#start">All systems and files</a>${btn('Print or save as PDF','print','','go')}</nav><header><p>Chart ${p.no}, ${esc(CLINIC.n)}</p><h1>${esc(full(p))}</h1><p>${esc(p.acc.x)}</p></header>${p.docs.map(d=>`<h3>${esc(d[0])}</h3>${paper(p,d[0])}`).join('')}</div></div>`;
return {CLINIC,PROV,INS,CPT,DX,TYPES,C,P,V,CL,AP,r2,name,full,age,total,paid,open,bal,errs,visits,billed,nextAp,hm,mins,nid,ok,opts,ptOpts,provOpts,fld,sel,dlg,docBtn,docs,paper,book,post,patientFile,seed};
};
