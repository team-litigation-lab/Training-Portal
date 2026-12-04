/* ============================================================
   🗂 Whitfield v. Mercer: the Med Sum & Demand practice case
   The same fictional file, answer key and rubric as the Case Workspace on medsumanddemandtraining
   (build/workspace/answer_key.json), written out here so the Demand Desk can run it inside the page:
   every document the trainee opens, every email, fax and call that arrives, and every expected result.
   Sets window.MDCASE.
   ============================================================ */
(function (g) {
  "use strict";

  const FOLDERS = [
    ["01", "01 Intake & Retainer"],
    ["02", "02 Police & Liability"],
    ["03", "03 Insurance & Payers"],
    ["04", "04 Medical Records"],
    ["05", "05 Medical Bills"],
    ["06", "06 Wages & Damages"],
    ["07", "07 Demand Packet"],
    ["08", "08 Correspondence"],
    ["09", "09 Duplicates & not used"],
  ];

  const PEOPLE = {
    bennett: { name: "Attorney Bennett", role: "Supervising attorney", ic: "⚖️", ext: "x201" },
    webb: { name: "Marcus Webb", role: "Case Manager (treatment phase)", ic: "🗂", ext: "x214" },
    reyes: { name: "Tom Reyes", role: "Adjuster, Keystone Mutual Insurance Co.", ic: "🏢", ext: "(555) 410-7720" },
    dana: { name: "Dana Whitfield", role: "Client", ic: "🙋", ext: "(555) 284-0193" },
    bayside: { name: "Kim, Billing", role: "Bayside Pain Management", ic: "🏥", ext: "(555) 309-4412" },
    blueharbor: { name: "Recovery Unit", role: "BlueHarbor Health", ic: "🩺", ext: "recovery@blueharbor.example" },
    records: { name: "Records Desk", role: "Fax line", ic: "📠", ext: "Fax 1" },
    lead: { name: "Team Lead", role: "Demand Team", ic: "🧭", ext: "x200" },
  };

  // ---------- documents: what each file says, page by page (p = Bates page or page label, t = text) ----------
  const DOCS = [
    { id: "DW01", arrived: "Handoff memo - Whitfield (M. Webb).pdf", in: "incoming", dates: ["2026-10-05"], source: "Marcus Webb", doc: "Handoff Memo", belongs: "01", is: "Case handoff memo from Marcus Webb, 10/05/2026",
      pages: [{ p: "1 of 1", t: `INTERNAL MEMO, CASE HANDOFF
To: Demand Specialist      From: Marcus Webb, Case Manager      Date: 10/05/2026
Re: Dana Whitfield v. Grant Mercer · Keystone claim KM-26-0418823

Treatment phase is closed. Dr. Patel (Summit Orthopedic) placed Dana at MMI on 08/21/2026. She signed her impact statement 09/30. Everything I have is in 01 Incoming, unsorted, as it came off the fax and the portal.

Providers: Riverside Medical Center ED, Riverside Emergency Physicians, Harbor Spine & Chiropractic (LOP), Clearview Imaging (MRI), Summit Orthopedic Associates, Bayside Pain Management (LOP, ESI 07/10).
Payers: Summit Ridge PIP ($2,500, exhausted), BlueHarbor Health (sent a reimbursement notice).
Liability: Keystone accepted 04/02. Limits letter came 07/15.

Attorney Bennett wants the demand out this week. She'll tell you the number.
I'm on the treatment-phase desk all week. Ping me with anything about how treatment went. Legal questions and corrections go to Attorney Bennett.
— MW` }] },
    { id: "DW02", arrived: "Intake_Whitfield_Dana.pdf", in: "incoming", dates: ["2026-03-18"], source: "Client Intake", doc: "Intake Summary", belongs: "01", is: "Client intake summary, 03/18/2026",
      pages: [{ p: "1 of 2", t: `CLIENT INTAKE SUMMARY          Taken: 03/18/2026 by M. Webb (phone)

Client: Dana Whitfield     DOB: 06/11/1991     Phone: (555) 284-0193
Address: 418 Larkspur Lane, Lakeside
Employer: Lakeside Unified School District, instructional aide, $28.00/hr, 8 hrs/day

Date of incident: 03/15/2026
Type: Motor vehicle, rear-end. Client was stopped at a red light at Oak St & 5th Ave.
Other driver: Grant Mercer (Keystone Mutual)
Police: Lakeside PD responded. Report number to follow.

Injuries reported: neck pain, pain into right arm, headaches
Treatment so far: Riverside Medical Center ER same day; starting chiropractic at Harbor Spine 03/17
Health insurance: BlueHarbor Health    PIP: Summit Ridge Insurance ($2,500)` },
        { p: "2 of 2", t: `Prior injuries / prior claims: "None really, maybe a strain a while back."
Prior accidents: none
Household: married, one son (age 3)
Missed work: yes, out since the accident

Notes: Client very anxious about bills. Explained LOP for chiro. Retainer and HIPAA signed today.` }] },
    { id: "DW03", arrived: "Retainer+HIPAA signed.pdf", in: "incoming", dates: ["2026-03-18"], source: "Client", doc: "Retainer and HIPAA Authorization", belongs: "01", is: "Retainer and HIPAA authorization, signed 03/18/2026",
      pages: [{ p: "1 of 3", t: `CONTINGENCY FEE AGREEMENT
Client: Dana Whitfield     Matter: Motor vehicle collision
The client retains the firm to pursue all claims arising from the collision… [standard terms]
Signed: Dana Whitfield, 03/18/2026      Accepted: Attorney Bennett` }, { p: "2–3 of 3", t: `AUTHORIZATION FOR RELEASE OF PROTECTED HEALTH INFORMATION (HIPAA)
Patient: Dana Whitfield   DOB 06/11/1991
Release to: the firm, for purposes of the client's injury claim only.
Expires: two years from signing.
Signed: Dana Whitfield, 03/18/2026` }] },
    { id: "DW04", arrived: "LPD report 26-031477.pdf", in: "incoming", dates: ["2026-03-14"], source: "Lakeside Police Department", doc: "Police Report", belongs: "02", is: "Police report LPD-26-031477, 03/14/2026",
      pages: [{ p: "1 of 4", t: `LAKESIDE POLICE DEPARTMENT · TRAFFIC COLLISION REPORT          Report No. LPD-26-031477
Date: 03/14/2026 (Saturday)   Time: 17:42   Location: Oak St & 5th Ave

UNIT 1: Dana Whitfield, 2019 Honda CR-V. Stopped for a red signal, northbound Oak St.
UNIT 2: Grant Mercer, 2021 Ford F-150. Insurer: Keystone Mutual Insurance Co.

Narrative: Unit 2 failed to stop and struck the rear of Unit 1, which was stopped for the red signal. Moderate rear damage to Unit 1.
Statement, Driver 2: "I looked down at my phone for a second and she was just stopped there."
Statement, Driver 1: "I was stopped at the light and got hit hard from behind."
Injuries: Driver 1 complained of neck pain. Declined ambulance; transported by spouse to Riverside Medical Center.
Citation: Driver 2 cited, Following Too Closely.` }, { p: "2–4 of 4", t: `Diagram: Unit 1 stopped at the limit line; Unit 2 impact to rear center.
Witness: none listed. Officer: Ofc. R. Lindqvist #4471.` }] },
    { id: "DW05", arrived: "Photos log.pdf", in: "incoming", dates: ["2026-03-14"], source: "Client", doc: "Photo Log", belongs: "02", is: "Photo log, scene and vehicles",
      pages: [{ p: "1 of 1", t: `PHOTO LOG · Whitfield collision 03/14/2026 (taken by client and spouse)
P-1  Rear bumper of Honda CR-V, crushed and pushed in
P-2  Liftgate misaligned, tail-light cracked
P-3  Front of F-150 at the scene
P-4  Intersection of Oak St & 5th Ave, signal visible
P-5  Client's car seat in the back row (son not in car)
P-6  Repair estimate first page: $7,412.18` }] },
    { id: "DW06", arrived: "Keystone ltr 04-02-2026.pdf", in: "incoming", dates: ["2026-04-02"], source: "Keystone Mutual", doc: "Liability Acceptance", belongs: "03", is: "Keystone liability acceptance, 04/02/2026",
      pages: [{ p: "1 of 1", t: `KEYSTONE MUTUAL INSURANCE CO.                     04/02/2026
Re: Your client Dana Whitfield · Our insured Grant Mercer · Claim KM-26-0418823 · Date of loss 03/14/2026

We have completed our liability investigation and accept liability for this loss on behalf of our insured. Please send your demand with supporting records and bills when your client has completed treatment.
Tom Reyes, Senior Claims Adjuster · (555) 410-7720` }] },
    { id: "DW07", arrived: "Keystone limits ltr.pdf", in: "incoming", dates: ["2026-07-15"], source: "Keystone Mutual", doc: "Policy Limits Letter", belongs: "03", is: "Keystone policy limits letter, 07/15/2026",
      pages: [{ p: "1 of 1", t: `KEYSTONE MUTUAL INSURANCE CO.                     07/15/2026
Claim KM-26-0418823 · Insured Grant Mercer
In response to your request, the bodily injury liability limits of our insured's policy are $100,000 per person / $300,000 per occurrence. No umbrella policy is on file.
Tom Reyes, Senior Claims Adjuster` }] },
    { id: "DW08", arrived: "SummitRidge PIP log.pdf", in: "incoming", dates: ["2026-09-15"], source: "Summit Ridge Insurance", doc: "PIP Payment Log", belongs: "03", is: "Summit Ridge PIP payment log",
      pages: [{ p: "1 of 1", t: `SUMMIT RIDGE INSURANCE · PIP PAYMENT LOG          Printed 09/15/2026
Insured: Dana Whitfield   Claim PIP-7781-26   PIP limit: $2,500.00

04/20/2026  Riverside Emergency Physicians   DOS 03/14/2026   $1,120.00
05/05/2026  Clearview Imaging                DOS 03/30/2026   $1,380.00
                                             Total paid:      $2,500.00
PIP benefits exhausted 05/05/2026. Under the policy, PIP has no right of reimbursement from the bodily injury recovery.` }] },
    { id: "DW09", arrived: "BlueHarbor notice.pdf", in: "incoming", dates: ["2026-08-12"], source: "BlueHarbor Health", doc: "Reimbursement Claim Notice", belongs: "03", is: "BlueHarbor Health reimbursement claim notice",
      pages: [{ p: "1 of 1", t: `BLUEHARBOR HEALTH · RECOVERY UNIT                  08/12/2026
Member: Dana Whitfield · Incident date 03/14/2026 · Recovery file BH-R-55102

We have paid accident-related claims and assert our right of reimbursement from any recovery:
  Riverside Medical Center      DOS 03/14/2026   $2,000.00
  Summit Orthopedic Associates  DOS 04/20/2026     $375.00
  Summit Orthopedic Associates  DOS 08/21/2026     $200.00
  Total paid to date:                            $2,575.00
This amount may increase. Request a final lien amount before disbursing any settlement.` }] },
    // ---------- medical records (Bates WHITFIELD 0001–0066) ----------
    { id: "DW10", arrived: "FAX_2026-08-26_0931.pdf", in: "incoming", dates: ["2026-03-14"], source: "Riverside Medical Center", doc: "ED Record", belongs: "04", bates: [1, 9], is: "Riverside Medical Center ED record, 03/14/2026",
      pages: [
        { p: 1, t: `RIVERSIDE MEDICAL CENTER · EMERGENCY DEPARTMENT
Patient: Dana Whitfield   DOB 06/11/1991   Arrival: 03/14/2026 18:31 by private vehicle
Chief complaint: neck pain after MVC
HPI: 34 y/o F, restrained driver, stopped at a red light, rear-ended at moderate speed approx. 1 hour PTA. Neck pain 7/10, worse with turning, tingling into right forearm. No LOC.` },
        { p: "2–4", t: `Exam: paraspinal cervical tenderness bilaterally, ROM limited by pain. Strength 5/5. Sensation intact. Reflexes symmetric.
Imaging: CT cervical spine without contrast: no acute fracture or malalignment.` },
        { p: "5–7", t: `Diagnosis: acute cervical strain (S16.1XXA); motor vehicle collision.
Rx: cyclobenzaprine 5 mg; ibuprofen 600 mg. Soft collar not given.
Disposition: discharged home 21:05. Follow up with primary care or chiropractor in 2–3 days. Return for weakness or numbness.` },
        { p: "8–9", t: `Discharge instructions and signature pages. ED physician: Riverside Emergency Physicians group (billed separately).` }] },
    { id: "DW11", arrived: "HarborSpine_old records.pdf", in: "incoming", dates: ["2025-01-08", "2025-01-29"], source: "Harbor Spine & Chiropractic", doc: "2025 Prior Records", belongs: "04", bates: [10, 11], is: "Harbor Spine & Chiropractic 2025 prior records (low back strain, 01/08–01/29/2025)",
      pages: [
        { p: 10, t: `HARBOR SPINE & CHIROPRACTIC · INITIAL EXAM 01/08/2025
Patient: Dana Whitfield. Complaint: low back pain after lifting a box at home, 3 days.
Dx: lumbar strain (S39.012A). Cervical spine: no complaints, full ROM.
Plan: 3 visits, home exercises.` },
        { p: 11, t: `Visits 01/15/2025 and 01/29/2025: low back pain 1/10 → 0/10. "Feels back to normal."
01/29/2025: RESOLVED. Discharged from care.` }] },
    { id: "DW12", arrived: "scan0042.pdf", in: "incoming", dates: ["2026-03-17", "2026-05-14"], source: "Harbor Spine & Chiropractic", doc: "2026 Records", belongs: "04", bates: [12, 38], is: "Harbor Spine & Chiropractic 2026 records, 03/17–05/14/2026",
      pages: [
        { p: "12–15", t: `HARBOR SPINE & CHIROPRACTIC · INITIAL EXAM 03/17/2026 · Dr. Lena Ortiz, DC
History: rear-ended 03/14/2026 while stopped. Neck pain 7/10 with pain and tingling into the right arm; headaches. Seen at Riverside ED.
Prior: lumbar strain 01/2025, resolved. No prior neck complaints.
Exam: cervical ROM reduced 40%; right Spurling's provokes arm pain; muscle spasm C3–T1.
Dx: cervical sprain/strain; rule out disc injury.
Plan: chiropractic care 3x/week for 8 weeks; order MRI cervical spine; off work, re-evaluate 03/31.` },
        { p: "16–25", t: `DAILY TREATMENT NOTES 03/18, 03/20, 03/23, 03/25, 03/27/2026 (two pages each)
Adjustments, electric stim, traction. Neck pain 7/10 → 6/10. Right arm tingling persists.` },
        { p: 26, t: `RE-EVALUATION 03/31/2026 · Dr. Ortiz
MRI reviewed (Clearview 03/30). Neck pain 5/10, ROM improved to 70%.
Work: released to return to work 04/03/2026, no lifting over 20 lbs for 4 weeks.
Continue care 3x/week. Refer to orthopedics for radicular symptoms.` },
        { p: "27–37", t: `DAILY TREATMENT NOTES 04/03 through 05/11/2026 (16 visits)
Pain trending 5/10 → 3/10. Arm tingling intermittent. Home exercise program added 04/22.` },
        { p: 38, t: `DISCHARGE 05/14/2026 · Dr. Ortiz
Total visits 03/17–05/14/2026: 24. Neck pain 3/10, improved. ROM 85%.
Patient reports she cannot keep coming 3x/week: her childcare arrangement ended and she has no one to watch her son during appointments.
Discharged to home exercise program; return or see orthopedics if symptoms worsen.` }] },
    { id: "DW13", arrived: "Clearview MRI report.pdf", in: "incoming", dates: ["2026-03-30"], source: "Clearview Imaging", doc: "MRI Cervical Spine", belongs: "04", bates: [39, 41], is: "Clearview Imaging MRI cervical spine report, 03/30/2026",
      pages: [
        { p: "39–40", t: `CLEARVIEW IMAGING · MRI CERVICAL SPINE WITHOUT CONTRAST · 03/30/2026
Ordered by: Dr. Lena Ortiz, DC   Indication: neck pain with right arm paresthesia after MVC 03/14/2026
Technique: multiplanar multisequence images.
Findings: alignment normal. C2-3 through C4-5 unremarkable. C6-7, C7-T1 unremarkable.` },
        { p: 41, t: `C5-6: 3 mm central disc protrusion contacting the ventral thecal sac, with mild right foraminal narrowing. No cord signal abnormality.
IMPRESSION:
1. 3 mm central disc protrusion at C5-6 with mild right foraminal narrowing.
2. No fracture.
Radiologist: H. Amari, MD` }] },
    { id: "DW13-DUP", arrived: "FAX_2026-09-02_1415.pdf", in: "incoming", dates: ["2026-03-30"], source: "Clearview Imaging", doc: "MRI Report (duplicate fax)", belongs: "09", is: "Duplicate fax of the Clearview MRI report (same 3 pages): keep one copy, don't Bates it twice",
      pages: [{ p: "1–3", t: `[Fax header 09/02/2026 14:15 · Clearview Imaging · 3 pages]
CLEARVIEW IMAGING · MRI CERVICAL SPINE WITHOUT CONTRAST · 03/30/2026
… same report, same three pages as "Clearview MRI report.pdf" …
IMPRESSION: 1. 3 mm central disc protrusion at C5-6 with mild right foraminal narrowing. 2. No fracture.` }] },
    { id: "DW14", arrived: "SOA records Whitfield.pdf", in: "incoming", dates: ["2026-04-20", "2026-08-21"], source: "Summit Orthopedic Associates", doc: "Records", belongs: "04", bates: [42, 59], is: "Summit Orthopedic Associates records, 04/20 and 08/21/2026",
      pages: [
        { p: "42–51", t: `SUMMIT ORTHOPEDIC ASSOCIATES · New-patient packet 04/20/2026
Intake questionnaire, pain diagram (neck and right arm), medication list, insurance cards.
Past history (0045): "low back strain Jan 2025, resolved, no treatment since." No prior neck injury.` },
        { p: 52, t: `CONSULTATION 04/20/2026 · Anil Patel, MD (orthopedic spine)
Referred by Dr. Ortiz for right arm symptoms. Rear-end MVC 03/14/2026. Neck pain 5/10, numbness right thumb and index finger.` },
        { p: 53, t: `Exam: positive Spurling's test on the right. Right biceps and brachioradialis reflexes 1+ (left 2+). Decreased sensation to light touch, right thumb (C6 dermatome). Grip 4+/5 right.` },
        { p: 54, t: `MRI 03/30/2026 reviewed: 3 mm central disc protrusion at C5-6 with right foraminal narrowing, consistent with exam.` },
        { p: 55, t: `ASSESSMENT: C5-6 disc protrusion with right C6 radiculopathy.
CAUSATION: Within a reasonable degree of medical probability, Ms. Whitfield's C5-6 disc protrusion with right C6 radiculopathy was caused by the 03/14/2026 motor vehicle collision. Her January 2025 lumbar strain involved a different region of the spine and had resolved.
Plan: finish chiropractic course; refer to pain management for an epidural steroid injection if radicular symptoms persist. Recheck after treatment.` },
        { p: 56, t: `FOLLOW-UP 08/21/2026 · Dr. Patel
Interval: ESI at Bayside 07/10 helped. Neck pain 2/10, arm numbness occasional. Sleep still interrupted by neck pain some nights.` },
        { p: 57, t: `MMI: Patient has reached maximum medical improvement as of today.
FUTURE CARE: Within a reasonable degree of medical probability she will need up to 2 additional cervical epidural steroid injections over the next 2 years for flare-ups, at approximately $3,900.00 each (total $7,800.00).` },
        { p: 58, t: `Work: full duty, no restrictions. Return PRN. — A. Patel, MD` },
        { p: 59, t: `REFERRAL 04/20/2026 · To: Bayside Pain Management
Please evaluate for cervical ESI, C5-6, right radicular symptoms, if not resolved after chiropractic course. — A. Patel, MD` }] },
    { id: "DW15", arrived: "Bayside_PM_records.pdf", in: "incoming", dates: ["2026-06-26", "2026-07-10"], source: "Bayside Pain Management", doc: "Records", belongs: "04", bates: [60, 66], is: "Bayside Pain Management records, 06/26 and 07/10/2026",
      pages: [
        { p: 60, t: `BAYSIDE PAIN MANAGEMENT · NEW PATIENT 06/26/2026 · R. Osei, MD
Referred by Dr. Patel (04/20). Patient stopped chiropractic 05/14 (childcare). Since then neck pain has continued and is getting worse, now 6/10, with right arm numbness returning, especially at night.` },
        { p: "61–63", t: `Exam: positive right Spurling's; decreased sensation right C6.
Plan: interlaminar cervical epidural steroid injection C5-6 under fluoroscopy. Consent reviewed. LOP on file.` },
        { p: 64, t: `PROCEDURE NOTE 07/10/2026 · Cervical interlaminar epidural steroid injection, C5-6 (CPT 62321), fluoroscopic guidance.
Pre-procedure pain: 6/10.` },
        { p: "65–66", t: `Tolerated well, no complications. Post-procedure pain: 2/10.
Follow-up with Dr. Patel. May repeat for flare-ups.` }] },
    // ---------- bills ----------
    { id: "DW16", arrived: "RMC UB04.pdf", in: "incoming", dates: ["2026-03-14"], source: "Riverside Medical Center", doc: "Itemized Statement (UB-04)", belongs: "05", is: "Riverside Medical Center itemized statement (UB-04), 03/14/2026",
      pages: [{ p: "1 of 1", t: `RIVERSIDE MEDICAL CENTER · UB-04 ITEMIZED STATEMENT · Patient Dana Whitfield · DOS 03/14/2026
0450 Emergency room level 4            $2,310.00
0350 CT cervical spine w/o contrast    $2,140.00
0250 Pharmacy                            $160.00
0300 Laboratory                          $240.00
TOTAL CHARGES                          $4,850.00
BlueHarbor Health contractual adjustment  -$2,300.00
BlueHarbor Health payment                 -$2,000.00
Patient payment (deductible) 04/28/2026     -$550.00
BALANCE                                     $0.00` }] },
    { id: "DW17", arrived: "REP 1500.pdf", in: "incoming", dates: ["2026-03-14"], source: "Riverside Emergency Physicians", doc: "Statement (CMS-1500)", belongs: "05", is: "Riverside Emergency Physicians statement (CMS-1500)",
      pages: [{ p: "1 of 1", t: `RIVERSIDE EMERGENCY PHYSICIANS · CMS-1500 · Patient Dana Whitfield
DOS 03/14/2026  99284 ED visit, high complexity     $1,120.00
Paid by Summit Ridge Insurance (PIP) 04/20/2026   -$1,120.00
BALANCE                                             $0.00` }] },
    { id: "DW18", arrived: "receipt - corner pharmacy.pdf", in: "incoming", dates: ["2026-03-14"], source: "Corner Pharmacy", doc: "Receipt", belongs: "05", is: "Corner Pharmacy receipt, 03/14/2026",
      pages: [{ p: "1 of 1", t: `CORNER PHARMACY · 03/14/2026 22:14
cyclobenzaprine 5 mg #30     $41.90
ibuprofen 600 mg #60         $44.50
TOTAL PAID (card ****2231)   $86.40` }] },
    { id: "DW19", arrived: "HSC ledger LOP.pdf", in: "incoming", dates: ["2026-09-10"], source: "Harbor Spine & Chiropractic", doc: "Ledger", belongs: "05", is: "Harbor Spine ledger (LOP; includes the 2025 charges)",
      pages: [{ p: "1 of 2", t: `HARBOR SPINE & CHIROPRACTIC · PATIENT LEDGER · Dana Whitfield · Printed 09/10/2026
01/08/2025  Exam, new patient                 $125.00   (self-pay, unpaid)
01/15/2025  Treatment                          $80.00
01/29/2025  Treatment                          $80.00
            2025 subtotal                     $285.00
03/17/2026–05/14/2026  24 visits × $240.00   $5,760.00   LOP on file 03/17/2026
Payments: none
ACCOUNT BALANCE                             $6,045.00` }, { p: "2 of 2", t: `Visit detail 2026: 03/17, 03/18, 03/20, 03/23, 03/25, 03/27, 03/31, 04/03, 04/06, 04/08, 04/10, 04/13, 04/15, 04/17, 04/22, 04/24, 04/27, 04/29, 05/01, 05/04, 05/06, 05/08, 05/11, 05/14 · $240.00 each (CPT 98941, 97014, 97012)` }] },
    { id: "DW20", arrived: "Clearview acct ledger.pdf", in: "incoming", dates: ["2026-09-10"], source: "Clearview Imaging", doc: "Ledger", belongs: "05", is: "Clearview Imaging ledger (lists the MRI twice)",
      pages: [{ p: "1 of 1", t: `CLEARVIEW IMAGING · ACCOUNT LEDGER · Dana Whitfield · Printed 09/10/2026
03/30/2026  72141 MRI cervical spine w/o contrast   $2,400.00
04/02/2026  72141 MRI cervical spine w/o contrast   $2,400.00   (re-posted)
05/05/2026  Payment, Summit Ridge PIP              -$1,380.00
BALANCE DUE                                        $3,420.00` }] },
    { id: "DW21", arrived: "SOA ledger.pdf", in: "incoming", dates: ["2026-09-14"], source: "Summit Orthopedic Associates", doc: "Ledger", belongs: "05", is: "Summit Orthopedic ledger",
      pages: [{ p: "1 of 1", t: `SUMMIT ORTHOPEDIC ASSOCIATES · LEDGER · Dana Whitfield · Printed 09/14/2026
04/20/2026  99204 New patient consult     $650.00
            BlueHarbor adjustment        -$250.00
            BlueHarbor payment           -$375.00
            Patient copay                 -$25.00
08/21/2026  99214 Follow-up               $325.00
            BlueHarbor adjustment        -$125.00
            BlueHarbor payment           -$200.00
BALANCE                                    $0.00` }] },
    { id: "DW22", arrived: "Bayside stmt 08-28.pdf", in: "incoming", dates: ["2026-08-28"], source: "Bayside Pain Management", doc: "Balance Statement", belongs: "05", is: "Bayside balance-due statement, 08/28/2026 (not itemized)",
      pages: [{ p: "1 of 1", t: `BAYSIDE PAIN MANAGEMENT · STATEMENT 08/28/2026
Patient: Dana Whitfield     Account 44-1907     LOP on file
PREVIOUS BALANCE   $4,325.00
NEW CHARGES            $0.00
AMOUNT DUE         $4,325.00
Please remit. Questions: (555) 309-4412` }] },
    { id: "DW24", arrived: "Northgate FP stmt.pdf", in: "incoming", dates: ["2026-05-02"], source: "Northgate Family Practice", doc: "Statement", belongs: "05", is: "Northgate Family Practice statement, 05/02/2026 wellness exam (unrelated)",
      pages: [{ p: "1 of 1", t: `NORTHGATE FAMILY PRACTICE · STATEMENT · Dana Whitfield
DOS 05/02/2026  99396 Preventive visit (annual wellness exam), age 18–39   $275.00
Reason for visit: annual physical. Labs ordered. Discussed sleep and diet.
Paid by BlueHarbor Health (preventive, 100%)                           -$275.00
BALANCE                                                                    $0.00` }] },
    // ---------- wages and damages ----------
    { id: "DW25", arrived: "LUSD wage verif.pdf", in: "incoming", dates: ["2026-09-22"], source: "Lakeside USD", doc: "Wage and Time-Loss Verification", belongs: "06", is: "Lakeside USD wage and time-loss verification",
      pages: [{ p: "1 of 1", t: `LAKESIDE UNIFIED SCHOOL DISTRICT · HUMAN RESOURCES · 09/22/2026
Employee: Dana Whitfield · Position: Instructional Aide · Hire date 08/2019
Rate: $28.00/hour · Schedule: 8 hours/day, Monday–Friday ($224.00/day)
Absent, unpaid: 03/16/2026 through 04/02/2026 (14 workdays). Returned to work 04/03/2026 on light duty.
Wages lost: 14 days × $224.00 = $3,136.00
Certified by: J. Ramos, HR Specialist` }] },
    { id: "DW26", arrived: "Impact statement signed.pdf", in: "incoming", dates: ["2026-09-30"], source: "Dana Whitfield", doc: "Client Impact Statement", belongs: "06", is: "Client impact statement, signed 09/30/2026",
      pages: [{ p: "1 of 1", t: `IMPACT STATEMENT · Dana Whitfield · 09/30/2026
For about six weeks after the crash I couldn't lift my 3-year-old son. My husband had to get him in and out of his car seat and the bath. I couldn't turn my head to check my blind spot, so I didn't drive.
I used to run a 5K every Saturday morning with my running group. I haven't run since March.
I still wake up at night with neck pain when I roll over, a few nights a week.
I missed almost three weeks of work at the school and I was scared about the bills.
I swear this is true. — Dana Whitfield (signed)` }] },
    // ---------- arrives later in the week ----------
    { id: "DW23", arrived: "Bayside itemized 10-07.pdf", in: "wednesday", dates: ["2026-10-07"], source: "Bayside Pain Management", doc: "Itemized Bill", belongs: "05", is: "Bayside itemized bill with CPT codes, 10/07/2026",
      pages: [{ p: "1 of 1", t: `BAYSIDE PAIN MANAGEMENT · ITEMIZED STATEMENT · 10/07/2026 · Account 44-1907
06/26/2026  99204  New patient evaluation                                   $425.00
07/10/2026  62321  Interlaminar epidural steroid injection, cervical, w/ imaging   $3,900.00
TOTAL CHARGES   $4,325.00     PAYMENTS $0.00     BALANCE $4,325.00 (LOP on file)` }] },
    { id: "DW29", arrived: "Keystone response 11-04-2026.pdf", in: "later", dates: ["2026-11-04"], source: "Keystone Mutual", doc: "Response and Offer", belongs: "08", is: "Keystone response and $18,500.00 offer, 11/04/2026",
      pages: [{ p: "1 of 2", t: `KEYSTONE MUTUAL INSURANCE CO.                     11/04/2026
Re: Dana Whitfield · Insured Grant Mercer · Claim KM-26-0418823

We have reviewed your 10/08/2026 demand for $85,000.00. Our evaluation:
1. GAP IN TREATMENT. Your client stopped treating on 05/14 and did not return until 06/26, 43 days later. This suggests her injury had resolved.
2. PRIOR INJURY. Records show back treatment at Harbor Spine in January 2025. The claimed injuries are pre-existing.
3. EXCESSIVE CHIROPRACTIC. Twenty-four chiropractic visits is excessive for a soft-tissue strain.
4. PAID, NOT BILLED. We value medical specials at the amounts actually paid, not the amounts billed.
5. SPECULATIVE FUTURE CARE. Future injections are speculative and will not be considered.` }, { p: "2 of 2", t: `Based on the above, we offer $18,500.00 in full settlement of all claims. This offer is open for 30 days.
Tom Reyes, Senior Claims Adjuster` }] },
    { id: "DW30", arrived: "Keystone records request 11-04-2026.pdf", in: "later", dates: ["2026-11-04"], source: "Keystone Mutual", doc: "Prior Records Request", belongs: "08", is: "Keystone request for 5 years of prior records, 11/04/2026",
      pages: [{ p: "1 of 1", t: `KEYSTONE MUTUAL INSURANCE CO.                     11/04/2026
Claim KM-26-0418823
To complete our evaluation, please provide all medical records for your client from any provider for the five years before the date of loss, and a signed authorization allowing us to request them directly.
Tom Reyes` }] },
  ];

  const pad4 = (n) => String(n).padStart(4, "0");
  DOCS.forEach((d) => { if (d.bates) d.batesText = `WHITFIELD ${pad4(d.bates[0])}-${pad4(d.bates[1])}`; });

  // ---------- the itemization: candidate lines from the bills (the trainee includes or excludes each, and enters amounts) ----------
  const ITEM_LINES = [
    { k: "rmc", prov: "Riverside Medical Center", svc: "ED facility, CT cervical", dos: "03/14/2026", src: "RMC UB04", inc: true, billed: 4850, adj: 2300, bh: 2000, pip: 0, client: 550, bal: 0 },
    { k: "rep", prov: "Riverside Emergency Physicians", svc: "ED physician 99284", dos: "03/14/2026", src: "REP 1500", inc: true, billed: 1120, adj: 0, bh: 0, pip: 1120, client: 0, bal: 0 },
    { k: "rx", prov: "Corner Pharmacy", svc: "Prescriptions", dos: "03/14/2026", src: "Corner Pharmacy receipt", inc: true, billed: 86.4, adj: 0, bh: 0, pip: 0, client: 86.4, bal: 0 },
    { k: "hs25", prov: "Harbor Spine & Chiropractic", svc: "2025 low back visits (3)", dos: "01/08–01/29/2025", src: "HSC ledger p.1", inc: false, why: "before", billed: 285 },
    { k: "hs", prov: "Harbor Spine & Chiropractic", svc: "24 visits × $240 (LOP)", dos: "03/17–05/14/2026", src: "HSC ledger p.1–2", inc: true, billed: 5760, adj: 0, bh: 0, pip: 0, client: 0, bal: 5760 },
    { k: "mri", prov: "Clearview Imaging", svc: "MRI cervical 72141", dos: "03/30/2026", src: "Clearview ledger", inc: true, billed: 2400, adj: 0, bh: 0, pip: 1380, client: 0, bal: 1020 },
    { k: "mri2", prov: "Clearview Imaging", svc: "MRI cervical 72141 (re-posted 04/02)", dos: "04/02/2026", src: "Clearview ledger", inc: false, why: "duplicate", billed: 2400 },
    { k: "soa1", prov: "Summit Orthopedic Associates", svc: "Consult 99204", dos: "04/20/2026", src: "SOA ledger", inc: true, billed: 650, adj: 250, bh: 375, pip: 0, client: 25, bal: 0 },
    { k: "ng", prov: "Northgate Family Practice", svc: "Wellness exam 99396", dos: "05/02/2026", src: "Northgate statement", inc: false, why: "unrelated", billed: 275 },
    { k: "bay1", prov: "Bayside Pain Management", svc: "New patient eval 99204", dos: "06/26/2026", src: "Bayside itemized 10/07", inc: true, billed: 425, adj: 0, bh: 0, pip: 0, client: 0, bal: 425, wed: true },
    { k: "bay2", prov: "Bayside Pain Management", svc: "Cervical ESI 62321", dos: "07/10/2026", src: "Bayside itemized 10/07", inc: true, billed: 3900, adj: 0, bh: 0, pip: 0, client: 0, bal: 3900, wed: true },
    { k: "soa2", prov: "Summit Orthopedic Associates", svc: "Follow-up 99214 (MMI)", dos: "08/21/2026", src: "SOA ledger", inc: true, billed: 325, adj: 125, bh: 200, pip: 0, client: 0, bal: 0 },
  ];
  const ITEM_TOTALS = { billed: 19516.4, adj: 2675, bh: 2575, pip: 2500, client: 661.4, bal: 11105, all: 22476.4 };
  const LIENS = [
    ["hs", "Harbor Spine LOP", 5760], ["bay", "Bayside LOP", 4325], ["cv", "Clearview balance after PIP", 1020], ["bh", "BlueHarbor reimbursement claim (to date)", 2575], ["pip", "Summit Ridge PIP reimbursement", 0],
  ];

  // ---------- chronology: the encounters the injury chronology must hold ----------
  const CHRONO = [
    { k: "prior", date: "01/08/2025", alt: ["01/2025", "01/29/2025", "01/15/2025"], what: "Harbor Spine 2025 prior visits (low back strain, resolved)", bates: [10, 11], flag: "prior" },
    { k: "ed", date: "03/14/2026", what: "Riverside Medical Center ED", bates: [1, 9] },
    { k: "hsi", date: "03/17/2026", what: "Harbor Spine initial exam (plan 3x/week × 8 weeks)", bates: [12, 15] },
    { k: "mri", date: "03/30/2026", what: "Clearview MRI: 3 mm central disc protrusion at C5-6", bates: [39, 41], flag: "objective" },
    { k: "reeval", date: "03/31/2026", what: "Harbor Spine re-evaluation, RTW 04/03", bates: [26, 26] },
    { k: "soa", date: "04/20/2026", what: "Summit consult: Dx C5-6 protrusion, right C6 radiculopathy; causation", bates: [52, 55], flag: "causation" },
    { k: "dc", date: "05/14/2026", what: "Harbor Spine discharge (24 visits; childcare)", bates: [38, 38], flag: "gap" },
    { k: "bay", date: "06/26/2026", what: "Bayside evaluation (continuing, worsening symptoms)", bates: [60, 63], flag: "gap" },
    { k: "esi", date: "07/10/2026", what: "Cervical ESI C5-6, pain 6/10 → 2/10", bates: [64, 66], flag: "procedure" },
    { k: "mmi", date: "08/21/2026", what: "Summit follow-up: MMI, future care 2 ESIs × $3,900", bates: [56, 58], flag: "mmi" },
  ];
  const FLAGS = [["", "—"], ["prior", "Prior injury"], ["gap", "Gap in treatment"], ["objective", "Objective finding"], ["causation", "Causation opinion"], ["procedure", "Procedure"], ["mmi", "MMI / future care"], ["rtw", "Work status"]];

  const EXHIBITS = [
    ["A", "Police report (LPD-26-031477)"],
    ["B", "Scene and vehicle photos"],
    ["C", "Medical summary and chronology"],
    ["D", "Itemized medical specials"],
    ["E", "Medical records WHITFIELD 0001–0066, then bills, by provider in date order"],
    ["F", "Lakeside USD wage verification"],
    ["G", "Client impact statement"],
  ];

  g.MDCASE = { FOLDERS, PEOPLE, DOCS, ITEM_LINES, ITEM_TOTALS, LIENS, CHRONO, FLAGS, EXHIBITS,
    client: "Dana Whitfield", insured: "Grant Mercer", claim: "KM-26-0418823", doi: "03/14/2026", demand: "$85,000.00" };
})(globalThis);
