/* LSH Elev8 · Immigration Tools: practice copies of the six government tools the US Immigration Law course uses.
   Every record is fictional and lives only here. The clients are the course's Practice Lab files (Alvarez Immigration Law);
   fees and payment rules match what the course teaches (reviewed against current law, December 2026).
   Grading: each tool has an exercise (auto-checked tasks + a work note reviewed against NOTE_KEY). */
window.IMMTOOLS = {
  firm: 'Alvarez Immigration Law', attorney: 'Atty. Maya Alvarez', asOf: 'December 2026',

  /* 🔎 Case Status Online: receipt number = 3 letters + 10 digits */
  CASES: [
    {r: 'IOE0999123456', form: 'I-130, Petition for Alien Relative', who: 'Daniel Okafor for Samuel Okafor (son, 24)', day: 1,
      status: 'Case Was Received and A Receipt Notice Was Sent',
      text: 'On September 14, 2026, we received your Form I-130, Petition for Alien Relative, Receipt Number IOE0999123456, and sent you the receipt notice that describes how we will process your case. Please follow the instructions in the notice. If you move, go to the change-of-address page to give us your new mailing address.',
      hist: [['09/14/2026', 'Petition received'], ['09/21/2026', 'Receipt notice (Form I-797C) mailed']]},
    {r: 'LIN0999204511', form: 'I-140, Immigrant Petition for Alien Worker', who: 'Brightline Analytics LLC for Daniel Okafor (EB-3)', day: 3,
      status: 'Case Was Approved',
      text: 'On October 27, 2026, we approved your Form I-140, Immigrant Petition for Alien Worker, Receipt Number LIN0999204511. We sent you an approval notice. Please follow the instructions in the notice.',
      hist: [['06/02/2026', 'Petition received'], ['06/09/2026', 'Receipt notice mailed'], ['10/27/2026', 'Petition approved; approval notice (Form I-797) mailed']]},
    {r: 'ZHN0999308817', form: 'I-589, Application for Asylum and for Withholding of Removal', who: 'Chidi Okafor (filed pro se)', day: 3,
      status: 'Case Was Referred to Immigration Court',
      text: 'On November 20, 2026, we referred your Form I-589, Application for Asylum and for Withholding of Removal, Receipt Number ZHN0999308817, to an immigration judge for adjudication in removal proceedings. We mailed you a Notice to Appear (Form I-862). Please follow the instructions in the notice.',
      hist: [['08/03/2026', 'Application received'], ['09/18/2026', 'Change of address received (Houston to Dallas)'], ['10/06/2026', 'Biometrics appointment missed'], ['10/27/2026', 'Biometrics appointment rescheduled'], ['11/20/2026', 'Referred to immigration court; Notice to Appear (Form I-862) mailed']]},
    {r: 'IOE0999451207', form: 'I-130, Petition for Alien Relative', who: 'Daniel Reyes for Ana Lucia Ferreira (spouse)', day: 4,
      status: 'Case Was Received and A Receipt Notice Was Sent',
      text: 'On December 17, 2026, we received your Form I-130, Petition for Alien Relative, Receipt Number IOE0999451207, and sent you the receipt notice that describes how we will process your case. Please follow the instructions in the notice.',
      hist: [['12/17/2026', 'Petition received (paper filing)'], ['12/22/2026', 'Receipt notice (Form I-797C) mailed']]},
    {r: 'IOE0999451208', form: 'I-485, Application to Register Permanent Residence or Adjust Status', who: 'Ana Lucia Ferreira, with Form I-864 from Daniel Reyes', day: 4,
      status: 'Biometrics Appointment Was Scheduled',
      text: 'On December 29, 2026, we scheduled a biometrics appointment for your Form I-485, Application to Register Permanent Residence or Adjust Status, Receipt Number IOE0999451208. We mailed you a biometrics appointment notice with the date, time and location of your appointment. Please follow the instructions in the notice.',
      hist: [['12/17/2026', 'Application received (with Forms I-130 and I-864)'], ['12/22/2026', 'Receipt notice (Form I-797C) mailed'], ['12/29/2026', 'Biometrics appointment notice mailed: 01/12/2027']]},
    {r: 'EAC0999187334', form: 'I-765, Application for Employment Authorization', who: 'Tomas Ruiz', day: 5,
      status: 'Request for Additional Evidence Was Sent',
      text: 'On December 1, 2026, we sent a request for evidence for your Form I-765, Application for Employment Authorization, Receipt Number EAC0999187334. The request explains what we need and the deadline to respond, February 26, 2027. If we do not receive the evidence by the deadline, we may deny your case. Please follow the instructions in the request.',
      hist: [['08/11/2026', 'Application received'], ['08/18/2026', 'Receipt notice mailed'], ['12/01/2026', 'Request for evidence mailed; response due 02/26/2027']]},
  ],

  /* 📅 Visa Bulletin (practice edition). Columns: All Chargeability, China, India, Mexico, Philippines. "C" = current. */
  VB: {
    month: 'January 2027', cols: ['All Chargeability Areas Except Those Listed', 'CHINA-mainland born', 'INDIA', 'MEXICO', 'PHILIPPINES'],
    family: {
      final: {F1: ['01JAN17', '01JAN17', '01JAN17', '15FEB06', '01APR13'], F2A: ['01FEB24', '01FEB24', '01FEB24', '01FEB23', '01FEB24'], F2B: ['01JAN17', '01JAN17', '01JAN17', '15JUL07', '22OCT12'], F3: ['22JUL11', '22JUL11', '22JUL11', '15JAN01', '08APR04'], F4: ['08JAN08', '08JAN08', '15OCT05', '01MAR01', '22JUL06']},
      filing: {F1: ['01SEP17', '01SEP17', '01SEP17', '01APR07', '01MAR15'], F2A: ['01SEP25', '01SEP25', '01SEP25', '01MAY25', '01SEP25'], F2B: ['01SEP17', '01SEP17', '01SEP17', '01JAN09', '01OCT13'], F3: ['01JUN12', '01JUN12', '01JUN12', '01JUN01', '01JUN05'], F4: ['01MAR09', '01MAR09', '15DEC06', '01JAN02', '01APR07']}},
    employment: {
      final: {'1st': ['C', '01NOV22', '15FEB22', 'C', 'C'], '2nd': ['01APR24', '01SEP21', '01JAN13', '01APR24', '01APR24'], '3rd': ['01DEC23', '01MAY21', '15MAY13', '01DEC23', '01AUG23'], 'Other Workers': ['01JUN21', '01JAN18', '15MAY13', '01JUN21', '01JUN21'], '4th': ['01JAN21', '01JAN21', '01JAN21', '01JAN21', '01JAN21']},
      filing: {'1st': ['C', '01FEB23', '01APR22', 'C', 'C'], '2nd': ['15OCT24', '01JAN22', '15JUL13', '15OCT24', '15OCT24'], '3rd': ['01FEB25', '01SEP21', '15JUL13', '01FEB25', '01FEB25'], 'Other Workers': ['01JAN22', '01JAN19', '15JUL13', '01JAN22', '01JAN22'], '4th': ['01MAR21', '01MAR21', '01MAR21', '01MAR21', '01MAR21']}},
    uscis: 'For January 2027, USCIS says: family-sponsored adjustment of status applications use the Dates for Filing chart; employment-based applications use the Final Action Dates chart.',
  },

  /* 💵 Fee Schedule G-1055 (the course's figures). paper / online in dollars; null = cannot be filed online. */
  FEES: [
    {f: 'I-130', t: 'Petition for Alien Relative', paper: 675, online: 625},
    {f: 'I-485', t: 'Application to Register Permanent Residence or Adjust Status', paper: 1440, online: null, note: '$950 for an applicant under 14 filing with a parent.'},
    {f: 'I-765', t: 'Application for Employment Authorization', paper: 520, online: 470, note: '$260 when filed with, or while, a Form I-485 is pending.'},
    {f: 'I-131', t: 'Application for Travel Documents (advance parole)', paper: 630, online: null, note: '$630 even when filed with Form I-485: the old fee-free bundle no longer exists.'},
    {f: 'I-140', t: 'Immigrant Petition for Alien Worker', paper: 715, online: 715, note: 'Plus the $600 Asylum Program Fee ($300 for employers with 25 or fewer full-time employees; $0 for nonprofits).'},
    {f: 'I-864', t: 'Affidavit of Support', paper: 0, online: null, note: 'No USCIS fee. (Consular cases pay NVC’s $120 Affidavit of Support fee.)'},
    {f: 'I-589', t: 'Application for Asylum and for Withholding of Removal', paper: 100, online: 100, note: 'Plus an annual fee for each calendar year it stays pending ($102 for FY2026). Cannot be waived.'},
    {f: 'I-129F', t: 'Petition for Alien Fiancé(e)', paper: 675, online: null},
    {f: 'I-751', t: 'Petition to Remove Conditions on Residence', paper: 750, online: 750},
    {f: 'N-400', t: 'Application for Naturalization', paper: 760, online: 710, note: '$380 reduced fee with Form I-942.'},
    {f: 'I-90', t: 'Application to Replace Permanent Resident Card', paper: 465, online: 415},
    {f: 'G-1145', t: 'E-Notification of Application/Petition Acceptance', paper: 0, online: null},
    {f: 'I-693', t: 'Report of Immigration Medical Examination', paper: 0, online: null, note: 'No USCIS fee; the civil surgeon charges separately.'},
  ],
  PAY: 'Since October 28, 2025, USCIS accepts fees only by ACH debit (Form G-1650) or credit or debit card (Form G-1450). Paper checks and money orders are not accepted.',

  /* 📋 Forms (practice editions) */
  FORMS: [
    {f: 'I-130', t: 'Petition for Alien Relative', ed: '04/01/24', prior: 'Prior editions not accepted.', where: 'Filed alone: online, or the USCIS lockbox for the petitioner’s state. Filed with Form I-485: send both to the lockbox listed for the applicant’s state (Ohio: Chicago Lockbox).', pages: '12 pages; instructions 15 pages'},
    {f: 'I-485', t: 'Application to Register Permanent Residence or Adjust Status', ed: '11/03/26', prior: 'From 12/01/2026 only the 11/03/26 edition is accepted. Earlier editions are rejected.', where: 'Family-based, filed with Form I-130: the lockbox for the applicant’s state (Ohio: Chicago Lockbox). Employment-based: the lockbox listed for the I-140 category.', pages: '20 pages; instructions 36 pages'},
    {f: 'I-864', t: 'Affidavit of Support Under Section 213A of the INA', ed: '01/20/25', prior: 'Prior editions not accepted.', where: 'With the Form I-485 package; for consular cases, uploaded to the NVC in CEAC.', pages: '10 pages; instructions 14 pages'},
    {f: 'I-765', t: 'Application for Employment Authorization', ed: '01/20/25', prior: 'Prior editions not accepted.', where: 'Depends on the category: with a pending I-485, send it with the I-485 package.', pages: '7 pages; instructions 32 pages'},
    {f: 'I-131', t: 'Application for Travel Documents, Parole Documents and Arrival/Departure Records', ed: '01/20/25', prior: 'Prior editions not accepted.', where: 'Advance parole with a pending I-485: with the I-485 package, or the lockbox for the applicant’s state.', pages: '14 pages; instructions 21 pages'},
    {f: 'I-140', t: 'Immigrant Petition for Alien Worker', ed: '06/07/24', prior: 'Prior editions not accepted.', where: 'Online, or the service center listed for the category.', pages: '9 pages; instructions 36 pages'},
    {f: 'I-589', t: 'Application for Asylum and for Withholding of Removal', ed: '03/01/23', prior: 'Prior editions not accepted.', where: 'Affirmative: online, or by mail as the instructions list. Defensive: with the immigration court.', pages: '12 pages; instructions 14 pages'},
    {f: 'G-1145', t: 'E-Notification of Application/Petition Acceptance', ed: '09/26/14', prior: '', where: 'Clipped to the first page of a lockbox filing.', pages: '1 page'},
    {f: 'G-1450', t: 'Authorization for Credit Card Transactions', ed: '04/01/24', prior: '', where: 'On top of the package, one per form being paid for.', pages: '2 pages'},
    {f: 'G-1650', t: 'Authorization for ACH Transactions', ed: '04/01/24', prior: '', where: 'On top of the package, one per form being paid for.', pages: '2 pages'},
  ],

  /* ⏱ Processing Times (practice figures): 80% of cases completed within; inquiry = receipt date for a case inquiry */
  PT: [
    {f: 'I-130', cat: 'U.S. citizen filing for an unmarried son or daughter over 21 (F1)', office: 'Potomac Service Center', time: '41 months', inquiry: 'May 2023'},
    {f: 'I-130', cat: 'U.S. citizen filing for a spouse, parent, or unmarried child under 21', office: 'National Benefits Center', time: '14.5 months', inquiry: 'August 2025'},
    {f: 'I-130', cat: 'U.S. citizen filing for a married son or daughter or a sibling (F3, F4)', office: 'Potomac Service Center', time: '52 months', inquiry: 'June 2022'},
    {f: 'I-485', cat: 'Family-based adjustment of status', office: 'Columbus OH Field Office', time: '11 months', inquiry: 'December 2025'},
    {f: 'I-485', cat: 'Family-based adjustment of status', office: 'Houston TX Field Office', time: '13 months', inquiry: 'October 2025'},
    {f: 'I-485', cat: 'Employment-based adjustment of status', office: 'Nebraska Service Center', time: '9.5 months', inquiry: 'February 2026'},
    {f: 'I-140', cat: 'Skilled worker or professional (EB-3)', office: 'Nebraska Service Center', time: '8 months', inquiry: 'March 2026'},
    {f: 'I-765', cat: 'Based on a pending I-485 (c)(9)', office: 'National Benefits Center', time: '4 months', inquiry: 'July 2026'},
    {f: 'I-131', cat: 'Advance parole based on a pending I-485', office: 'National Benefits Center', time: '7.5 months', inquiry: 'April 2026'},
    {f: 'N-400', cat: 'Application for naturalization', office: 'Houston TX Field Office', time: '6 months', inquiry: 'May 2026'},
  ],

  /* 🌐 CEAC immigrant visa cases (NVC) for other practice clients of the firm */
  CEAC: [
    {c: 'LGS2026801234', inv: '284-115-0937', who: 'Ngozi Eze (IR1, spouse of a U.S. citizen) · Lagos', status: 'Ready',
      text: 'Your case is ready for an interview or is in the process of scheduling an interview. You will receive a notice when your interview is scheduled. Do not book travel until then.',
      created: '03-Jun-2026', updated: '19-Nov-2026',
      docs: [['DS-260 Immigrant Visa Application', 'Submitted 14-Aug-2026'], ['Civil documents', 'Accepted'], ['Form I-864 Affidavit of Support', 'Accepted'], ['Immigrant visa application fee ($325)', 'Paid'], ['Affidavit of Support fee ($120)', 'Paid']]},
    {c: 'ACC2026704411', inv: '284-207-5512', who: 'Kwame Mensah (F2A, spouse of an LPR) · Accra', status: 'At NVC',
      text: 'We are processing your case. Pay any fees that are due and submit the required documents in CEAC.',
      created: '22-Jul-2026', updated: '02-Dec-2026',
      docs: [['DS-260 Immigrant Visa Application', 'Not started'], ['Civil documents', 'Not uploaded'], ['Form I-864 Affidavit of Support', 'Not uploaded'], ['Immigrant visa application fee ($325)', 'Paid'], ['Affidavit of Support fee ($120)', 'Due']]},
    {c: 'MNL2026619902', inv: '284-330-1408', who: 'Liza Ramos (F1, unmarried daughter of a U.S. citizen) · Manila', status: 'Administrative Processing',
      text: 'Your case is undergoing necessary administrative processing, which may take longer than the standard processing time. You will be contacted if we need more information.',
      created: '11-Jan-2025', updated: '24-Nov-2026',
      docs: [['DS-260 Immigrant Visa Application', 'Submitted'], ['Civil documents', 'Accepted'], ['Form I-864 Affidavit of Support', 'Accepted'], ['Immigrant visa application fee ($325)', 'Paid'], ['Affidavit of Support fee ($120)', 'Paid'], ['Interview', 'Held 20-Nov-2026; Form 221(g) issued']]},
  ],

  /* The graded exercise for each tool: tasks are checked automatically; the work note is reviewed against NOTE_KEY. */
  EX: {
    'case-status': {
      brief: 'Atty. Alvarez wants a status check on three firm cases before Monday’s case meeting. Look each one up in Case Status Online.',
      tasks: [
        {type: 'text', q: 'Samuel Okafor’s I-130 is receipt IOE0999123456. What received date does Case Status Online show? (MM/DD/YYYY)', a: ['09/14/2026', '9/14/2026']},
        {type: 'mc', q: 'What is the status of Chidi Okafor’s I-589 (ZHN0999308817)?', o: ['Case Was Received', 'Case Was Approved', 'Case Was Referred to Immigration Court', 'Request for Additional Evidence Was Sent'], a: 2},
        {type: 'text', q: 'Tomas Ruiz’s I-765 (EAC0999187334) has a request for evidence. What is the response deadline? (MM/DD/YYYY)', a: ['02/26/2027', '2/26/2027']},
      ],
      note: 'Write the file note for Atty. Alvarez on the Ruiz request for evidence: what you checked, what it shows, and what you did.',
      key: 'Checked EAC0999187334 in Case Status Online on the date of the check; status Request for Additional Evidence Was Sent on 12/01/2026; response due 02/26/2027; calendared the deadline with reminders; the attorney decides the response; no advice to the client on the merits.'},
    'visa-bulletin': {
      brief: 'Three priority dates to check against the January 2027 bulletin. Nigeria and Ghana fall under All Chargeability Areas.',
      tasks: [
        {type: 'mc', q: 'Samuel Okafor (F1, born in Nigeria, priority date 09/14/2026). Is his date current on the Final Action Dates chart?', o: ['Yes', 'No'], a: 1},
        {type: 'mc', q: 'Kwame Mensah (F2A, born in Ghana, priority date 05/10/2023). Is his date current on the Final Action Dates chart?', o: ['Yes', 'No'], a: 0},
        {type: 'mc', q: 'Daniel Okafor (EB-3, born in Nigeria, priority date 03/18/2024). Which chart does USCIS say to use this month, and is his date current on it?', o: ['Dates for Filing: current', 'Dates for Filing: not current', 'Final Action Dates: current', 'Final Action Dates: not current'], a: 3},
      ],
      note: 'Email Atty. Alvarez what the January 2027 bulletin shows for Daniel Okafor’s EB-3 case.',
      key: 'EB-3 All Chargeability Final Action Date 01DEC23; Dates for Filing 01FEB25; USCIS uses Final Action Dates for employment-based cases this month, so the 03/18/2024 priority date is not current for filing the I-485 yet; the attorney decides; keep monitoring each month.'},
    'fees': {
      brief: 'The Reyes / Ferreira paper package is going out. Price it from the G-1055 and confirm how Daniel can pay.',
      tasks: [
        {type: 'num', q: 'Paper Forms I-130 + I-485 + I-864. What is the total USCIS fee? ($)', a: 2115},
        {type: 'num', q: 'Ana also files Form I-765 and Form I-131 (advance parole) with the I-485. What is the new total? ($)', a: 3005},
        {type: 'multi', q: 'Daniel says he will drop off a personal check. Which payment methods does USCIS accept? (select all)', o: ['Personal check', 'ACH debit with Form G-1650', 'Credit or debit card with Form G-1450', 'Money order'], a: [1, 2]},
      ],
      note: 'Reply to Daniel’s email about the fees and his personal check.',
      key: 'Total $3,005: I-130 $675, I-485 $1,440, I-765 $260 with the pending I-485, I-131 $630, I-864 no fee; USCIS no longer accepts checks or money orders since October 28, 2025; pay by ACH (G-1650) or card (G-1450); fees confirmed in the current G-1055; polite, no legal advice.'},
    'forms': {
      brief: 'Atty. Alvarez’s filing memo says to confirm the current form editions before mailing. The I-485 draft was prepared in August 2026 on the 01/20/25 edition.',
      tasks: [
        {type: 'text', q: 'What is the current edition date of Form I-485? (MM/DD/YY)', a: ['11/03/26']},
        {type: 'mc', q: 'Can the I-485 drafted on the 01/20/25 edition be mailed after 12/01/2026?', o: ['Yes, any edition is accepted', 'Yes, if the client signs it again', 'No: it must be prepared again on the 11/03/26 edition'], a: 2},
        {type: 'mc', q: 'Ana Ferreira lives in Columbus, Ohio. Where does the family-based I-130 + I-485 package go?', o: ['The National Visa Center', 'The Chicago Lockbox', 'The Columbus OH Field Office', 'The Nebraska Service Center'], a: 1},
      ],
      note: 'Tell Atty. Alvarez what you found about the I-485 edition and what you are doing about it.',
      key: 'Current I-485 edition 11/03/26; only it is accepted from 12/01/2026; the August draft on 01/20/25 would be rejected; re-preparing it on the current edition for the attorney to review and the client to sign; package goes to the Chicago Lockbox; checked on uscis.gov/forms on the date of the check.'},
    'processing': {
      brief: 'Clients are asking “how long?”. Answer from the published processing times, never with a promise.',
      tasks: [
        {type: 'mc', q: 'Samuel Okafor’s I-130 (F1) is at the Potomac Service Center. What is the estimated time?', o: ['14.5 months', '41 months', '52 months', '11 months'], a: 1},
        {type: 'mc', q: 'Samuel’s case was received 09/14/2026. The receipt date for a case inquiry is May 2023. Can Daniel submit an outside-normal-processing-times inquiry now?', o: ['Yes', 'No: his receipt date is after May 2023'], a: 1},
        {type: 'mc', q: 'Ana Ferreira’s family-based I-485 is at the Columbus OH Field Office. What is the estimated time?', o: ['4 months', '9.5 months', '11 months', '13 months'], a: 2},
      ],
      note: 'Ana texts: “My friend’s case was delayed for months. When will I get my green card?” Write your reply.',
      key: 'Empathy; the published USCIS estimate for her I-485 at the Columbus field office is 11 months (80% of cases), a range not a promise; the firm monitors the case and tells her of any notice; biometrics appointment next; questions on eligibility or travel go to Atty. Alvarez; no guarantee of approval.'},
    'ceac': {
      brief: 'Three consular clients. Check each case in CEAC and report what it shows.',
      tasks: [
        {type: 'mc', q: 'What is the status of Ngozi Eze’s case LGS2026801234?', o: ['At NVC', 'Ready', 'Administrative Processing', 'Issued'], a: 1},
        {type: 'mc', q: 'Kwame Mensah’s case ACC2026704411: which fee is still due?', o: ['Immigrant visa application fee ($325)', 'Affidavit of Support fee ($120)', 'None'], a: 1},
        {type: 'mc', q: 'Liza Ramos’s case MNL2026619902 shows Administrative Processing after a 221(g). What do you do?', o: ['Tell her the visa will be issued soon', 'Report the status and the 221(g) to Atty. Alvarez and send what the consulate asked for when she directs', 'Tell her to reapply', 'Nothing'], a: 1},
      ],
      note: 'Update Atty. Alvarez on Kwame Mensah’s NVC case and the next steps.',
      key: 'ACC2026704411 At NVC, updated 02-Dec-2026; IV fee paid; $120 Affidavit of Support fee due; DS-260 not started; civil documents and I-864 not uploaded; next steps: invoice and pay the AOS fee when authorized, client completes the DS-260 in his own CEAC account, collect civil documents and the I-864; log-ins never shared by email.'},
  },
};
