// LSH Devbox: the invented Medicare cases behind Nexus Recovery (sites-recovery.js), and the firm's note on each client (the Medicare client file).
// Every person, number, provider and payment is made up. A Medicare number here starts with 0, which no real one does.
window.RCV_DATA=(()=>{
const POR='Beneficiary Proof of Representation';
const DX={'S13.4XXA':'Sprain of ligaments of cervical spine, initial encounter','S52.501A':'Unspecified fracture of the lower end of right radius, initial encounter','M54.2':'Cervicalgia','H25.13':'Age-related nuclear cataract, bilateral','E11.9':'Type 2 diabetes mellitus without complications','S72.001A':'Fracture of unspecified part of neck of right femur, initial encounter','M25.551':'Pain in right hip','S82.891A':'Other fracture of right lower leg, initial encounter','S93.401A':'Sprain of unspecified ligament of right ankle, initial encounter','S06.0X0A':'Concussion without loss of consciousness, initial encounter','S39.012A':'Strain of muscle, fascia and tendon of lower back, initial encounter','S43.401A':'Unspecified sprain of right shoulder joint, initial encounter','I10':'Essential (primary) hypertension','S80.01XA':'Contusion of right knee, initial encounter'};
// a claim: type of service, control number, line, provider, diagnoses, procedure, date, billed, paid
const cl=(tos,icn,ln,pr,dx,cpt,d,ch,pd,x)=>({tos,icn,ln,pr,dx:dx.split(' '),cpt,d,ch,pd,...x});
const auth=()=>[{t:POR,st:'Verified',s:'2026-04-06',e:'',rep:'Attorney'}],RR='Rights and Responsibilities Letter',CPL='Conditional Payment Letter';
const seed=()=>({list:['arc','ing','kow','qui','tre','hal','wex'],log:[],des:[{n:'Lena Okonjo',e:'lena.okonjo@example.com',st:'Active'},{n:'Marcus Bell',e:'marcus.bell@example.com',st:'Active'}],acc:{},n:1,c:{
 arc:{no:'202609000000114',type:'Liability Insurance',st:'Open',f:'Delphine',l:'Arceneaux',mid:'0TR1AA1AA01',dob:'1951-02-11',doi:'2026-03-14',auth:auth(),rr:'2026-04-02',cpl:['2026-06-01',1652.56],dx:['S13.4XXA','S52.501A'],
  cl:[cl(40,'02260730011402',0,'Bayou Bend Regional Hospital','S52.501A S13.4XXA','99284','2026-03-14',4210,612.48),
   cl(71,'02260730021177',1,'Fontaine, Aurelie','S52.501A S13.4XXA','99284','2026-03-14',685,118.92),
   cl(71,'02260730033301',1,'Bayou Bend Imaging Group','S52.501A','73110','2026-03-14',142,24.36),
   cl(71,'02260800045520',1,'Thibodeaux Orthopedic Clinic','S52.501A','25600','2026-03-20',1380,341.15),
   cl(71,'02260960050218',1,'Cypress Vision Center','H25.13','92014','2026-04-06',210,96.77),
   cl(71,'02261050061944',1,'Reyes-Landry, Ignacio','E11.9','99214','2026-04-15',240,101.83),
   cl(71,'02261050061944',2,'Reyes-Landry, Ignacio','E11.9','83036','2026-04-15',48,9.71),
   cl(71,'02261110072086',1,'Riverside Hand & Physical Therapy','M54.2 S13.4XXA','97110','2026-04-21',390,132.6),
   cl(71,'02261240083359',1,'Thibodeaux Orthopedic Clinic','S52.501A','99213','2026-05-04',165,82.14),
   cl(71,'02261400095473',1,'Riverside Hand & Physical Therapy','M54.2','97110','2026-05-20',390,132.6)],
  corr:[[RR,'','','2026-04-02'],['Proof of Representation','Arceneaux_POR_signed.pdf','2026-04-06',''],[CPL,'','','2026-06-01']],
  note:`Client: Delphine Arceneaux
Date of birth: 02/11/1951
Medicare number: 0TR1AA1AA01
Case ID: 20260 90000 00114
Date of incident: 03/14/2026
What happened: Rear-ended at a stop sign. Neck sprain and a broken right wrist
Before the accident: Type 2 diabetes since 2014 and cataracts in both eyes since 2023
Where it stands: Medicare’s payment list is out. Treatment for this accident ended 05/20/2026
Atty. Santoro says: Some payments on Medicare’s list have nothing to do with this accident. Dispute those lines, all in one request, and leave every neck and wrist line alone.`},
 ing:{no:'202609000000238',type:'Liability Insurance',st:'Open',f:'Lucille',l:'Ingersoll',mid:'0TR1AA1AA02',dob:'1946-08-27',doi:'2026-02-09',auth:auth(),rr:'2026-03-02',cpl:['2026-05-04',10805.19],dx:['S72.001A'],
  cl:[cl(60,'02260430110266',0,'Halloran Memorial Hospital','S72.001A','','2026-02-09',38450,8214.55,{to:'2026-02-14'}),
   cl(71,'02260440122018',1,'Peake, Desmond','S72.001A','27236','2026-02-10',3900,1027.3),
   cl(10,'02260640130741',0,'Harbor Lane Home Health','S72.001A','','2026-02-16',2650,1481.2,{to:'2026-03-20'}),
   cl(71,'02261020144630',1,'Peake, Desmond','M25.551','99213','2026-04-12',165,82.14)],
  corr:[[RR,'','','2026-03-02'],['Proof of Representation','Ingersoll_POR_signed.pdf','2026-04-06',''],[CPL,'','','2026-05-04']],
  note:`Client: Lucille Ingersoll
Date of birth: 08/27/1946
Medicare number: 0TR1AA1AA02
Case ID: 20260 90000 00238
Date of incident: 02/09/2026
What happened: Fell on a wet hotel lobby floor and broke her right hip
Payment list: Checked 12/04/2026. Every line belongs to the fall, so there is nothing to dispute
Mediation: 01/19/2027. The hotel’s insurer says it is ready to settle that day
Atty. Santoro says: Give Medicare the 120 days’ notice now, so we can ask for a final amount when we settle. Do not ask for the final amount yet, because then we have only three business days to settle.`},
 kow:{no:'202609000000352',type:'Liability Insurance',st:'Open',f:'Casimir',l:'Kowalczyk',mid:'0TR1AA1AA03',dob:'1949-12-03',doi:'2026-01-22',auth:auth(),rr:'2026-02-12',cpl:['2026-04-15',1023.38],dx:['S82.891A','S93.401A'],fcp:{st:'Active',sd:'2026-10-05',i:'2026-10-05',nas:'2026-10-14'},
  cl:[cl(40,'02260220210053',0,'Halloran Memorial Hospital','S82.891A','99283','2026-01-22',2870,488.6),
   cl(71,'02260300221487',1,'Peake, Desmond','S82.891A','27786','2026-01-30',1240,402.18),
   cl(71,'02260860233960',1,'Lakeview Physical Therapy','S93.401A','97110','2026-03-27',390,132.6,{ds:'2026-10-19',dd:'2026-10-30'})],
  corr:[[RR,'','','2026-02-12'],[CPL,'','','2026-04-15'],['Notice of Anticipated Settlement Letter','','','2026-10-14'],['Claims Dispute','Kowalczyk_dispute_letter.pdf','2026-10-19',''],['Response to a submitted dispute','','','2026-10-30']],
  note:`Client: Casimir Kowalczyk
Date of birth: 12/03/1949
Medicare number: 0TR1AA1AA03
Case ID: 20260 90000 00352
Date of incident: 01/22/2026
What happened: Tripped on a broken stair in a parking garage. Broken right lower leg and ankle sprain
Where it stands: In the Final Conditional Payment process since 10/05/2026. Medicare denied our one dispute on 10/30/2026
Atty. Santoro says: No settlement date yet. Look, but do not ask for the final amount.`},
 qui:{no:'202609000000466',type:'Liability Insurance',st:'Open',f:'Rosalind',l:'Quimby',mid:'0TR1AA1AA04',dob:'1953-05-19',doi:'2025-11-08',auth:auth(),rr:'2025-12-01',cpl:['2026-03-02',1797.63],dx:['S06.0X0A','S13.4XXA'],
  cl:[cl(40,'02253120310094',0,'Bayou Bend Regional Hospital','S06.0X0A S13.4XXA','99285','2025-11-08',7420,1342.77),
   cl(71,'02253120321650',1,'Fontaine, Aurelie','S06.0X0A','99285','2025-11-08',940,171.06),
   cl(71,'02253230332208',1,'Marchetti Neurology','S06.0X0A','99204','2025-11-19',410,165.38),
   cl(71,'02260360344719',1,'Riverside Hand & Physical Therapy','S13.4XXA','97140','2026-02-05',360,118.42)],
  fcp:{st:'Pending NOS',sd:'2026-12-03',i:'2026-09-14',nas:'2026-09-23',r:'2026-12-03',at:'10:12:44 AM',amt:1797.63},
  corr:[[RR,'','','2025-12-01'],[CPL,'','','2026-03-02'],['Notice of Anticipated Settlement Letter','','','2026-09-23']],
  note:`Client: Rosalind Quimby
Date of birth: 05/19/1953
Medicare number: 0TR1AA1AA04
Case ID: 20260 90000 00466
Date of incident: 11/08/2025
What happened: Hit by a delivery van in a crosswalk. Concussion and neck sprain
Final amount requested: 12/03/2026
Settlement agreement signed: 12/04/2026
Settlement check received: 12/07/2026
Total settlement: $45,000.00
Attorney’s fee: One third, $15,000.00
Case expenses: $1,284.50
Medical payments coverage or PIP: None
Atty. Santoro says: Tell Medicare about the settlement now. The site takes a fee percentage only as a whole number, and one third is not one, so use the dollar amounts.`},
 tre:{no:'202609000000580',type:'Liability Insurance',st:'Demand',f:'Horacio',l:'Trevino',mid:'0TR1AA1AA05',dob:'1947-10-14',doi:'2025-08-30',auth:auth(),rr:'2025-09-22',cpl:['2025-11-24',937.19],dx:['S39.012A','S43.401A'],dem:{d:'2026-10-19'},
  cl:[cl(40,'02252420410372',0,'Halloran Memorial Hospital','S39.012A','99284','2025-08-30',3980,574.2),
   cl(71,'02252560421805',1,'Lakeview Physical Therapy','S39.012A','97110','2025-09-13',390,132.6),
   cl(71,'02252770433046',1,'Peake, Desmond','S43.401A','20610','2025-10-04',520,148.25),
   cl(71,'02253010444119',1,'Reyes-Landry, Ignacio','I10','99213','2025-10-28',165,82.14)],
  nos:{inj:'Traumatic Injury',amt:30000,d:'2026-09-28',k:'fees',fee:10000,ex:500,pct:'',mp:0},
  corr:[[RR,'','','2025-09-22'],[CPL,'','','2025-11-24'],['Notice of Settlement Information','Trevino_settlement_agreement.pdf','2026-10-01',''],['Medicare’s Demand Letter','','','2026-10-19']],
  note:`Client: Horacio Trevino
Date of birth: 10/14/1947
Medicare number: 0TR1AA1AA05
Case ID: 20260 90000 00580
Date of incident: 08/30/2025
What happened: Rear-ended on the highway. Low back strain and right shoulder sprain
Demand letter: 10/19/2026
Last day to appeal: 120 days after we received the demand letter
Atty. Santoro says: The 10/28/2025 visit was for blood pressure. I will decide this week whether to appeal it or pay. On a real case, send nothing without my approval.`},
 hal:{no:'202609000000694',type:'Workers’ Compensation',st:'Open',f:'Winifred',l:'Haldane',mid:'0TR1AA1AA06',dob:'1955-03-08',doi:'2026-05-06',auth:auth(),rr:'2026-05-28',cpn:['2026-11-23',647.18],dx:['S80.01XA'],
  cl:[cl(40,'02261260510218',0,'Bayou Bend Regional Hospital','S80.01XA','99283','2026-05-06',2210,402.18),
   cl(71,'02261310522776',1,'Thibodeaux Orthopedic Clinic','S80.01XA','99203','2026-05-11',310,112.4),
   cl(71,'02261480533190',1,'Lakeview Physical Therapy','S80.01XA','97110','2026-05-28',390,132.6)],
  nos:{inj:'Traumatic Injury',amt:12000,d:'2026-11-02',k:'fees',fee:2400,ex:310,pct:'',mp:0},
  corr:[[RR,'','','2026-05-28'],['Notice of Settlement Information','Haldane_settlement_agreement.pdf','2026-11-06',''],['Conditional Payment Notice','','','2026-11-23']],
  note:`Client: Winifred Haldane
Date of birth: 03/08/1955
Medicare number: 0TR1AA1AA06
Case ID: 20260 90000 00694
Date of incident: 05/06/2026
What happened: Fell off a loading step at work. Bruised right knee
Conditional Payment Notice: 11/23/2026. We have 30 days to answer it
Atty. Santoro says: We agree with every line. If the client wants to close this sooner, we can ask for the demand letter early.`},
 wex:{no:'202509000000817',type:'Liability Insurance',st:'Closed',f:'Theodore',l:'Wexler',mid:'0TR1AA1AA07',dob:'1944-01-25',doi:'2025-02-17',auth:auth(),rr:'2025-03-10',cpl:['2025-05-12',0],dx:['S93.401A'],cl:[],
  corr:[[RR,'','','2025-03-10'],['No Claims Paid by Medicare Letter','','','2025-05-12']],
  note:`Client: Theodore Wexler
Date of birth: 01/25/1944
Medicare number: 0TR1AA1AA07
Case ID: 20250 90000 00817
Date of incident: 02/17/2025
Where it stands: Medicare paid nothing for this accident and closed the case. Keep the letter in the file.`},
 sta:{no:'202609000000921',type:'Liability Insurance',st:'Open',f:'Orville',l:'Stanhope',mid:'0TR1AA1AA08',dob:'1948-06-30',doi:'2026-09-22',auth:[],rr:'2026-11-20',dx:['S52.501A'],
  cl:[cl(40,'02262650610147',0,'Halloran Memorial Hospital','S52.501A','99284','2026-09-22',3640,522.9),
   cl(71,'02262720621390',1,'Peake, Desmond','S52.501A','25600','2026-09-29',1380,341.15)],
  corr:[[RR,'','','2026-11-20']],files:['Stanhope POR signed.pdf','Stanhope_CTR_signed.pdf','Stanhope_POR_signed.pdf','Stanhope_POR_draft.docx','Stanhope_retainer.pdf'],
  note:`Client: Orville Stanhope
Date of birth: 06/30/1948
Medicare number: 0TR1AA1AA08
Case ID: Not on our listing yet. Medicare’s letter of 11/20/2026 gives it as 20260 90000 00921
Date of incident: 09/22/2026
What happened: Slipped on spilled detergent in a supermarket aisle and broke his right wrist
A second case: The supermarket’s medical payments insurer has a no-fault case of its own for the same day. It is not ours
Proof of Representation: Signed by the client and by Atty. Santoro on 12/01/2026. It gives no start date and no end date
Atty. Santoro says: Add the liability case to our account and send Medicare the Proof of Representation for our firm. The Consent to Release only lets us read the file, so do not send that one.`},
 stn:{no:'302609000000935',crc:1,type:'No-Fault',st:'Open',f:'Orville',l:'Stanhope',mid:'0TR1AA1AA08',dob:'1948-06-30',doi:'2026-09-22',auth:[],dx:['S52.501A'],cl:[cl(71,'02262720621391',1,'Peake, Desmond','S52.501A','73110','2026-09-29',142,24.36)],corr:[]}}});
// a client with no case yet, for Report A Case
const NEWB={f:'Beatrix',l:'Lindgren',mid:'0TR1AA1AA09',dob:'1950-07-07',doi:'2026-10-30',note:`Client: Beatrix Lindgren
Date of birth: 07/07/1950
Medicare number: 0TR1AA1AA09
Case ID: None. Medicare has not been told about this accident
Date of incident: 10/30/2026
What happened: Her ride-share was hit from the side. Low back strain (S39.012A)
Good practice for: Report A Case. It is a liability case, reported for the beneficiary`};
return {DX,seed,NEWB,POR,CTR:'Beneficiary Consent to Release',RAA:'Recovery Agent Authorization'};
})();
