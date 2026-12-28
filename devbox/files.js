// LSH Devbox: the mock case files. Every document in the eleven matters, written out so a trainee can open it, read it and
// take a fact from it into the CMS. All people, firms, numbers and records are fictional; the facts follow the practice-area courses.
// Format: DOCS[matter id][file name] = [heading, text]. In the text, "Label: value" lines become rows, "- " a list, "a | b" a table.
window.CMS_FILES = {
castellanos: {
'Petition FL-100, filed.pdf': ['Petition for Dissolution of Marriage (summary)', `Court: Superior Court of California, County of Los Angeles, Pasadena
Petitioner: Ana Castellanos
Respondent: Marco Castellanos
Filed: 12/01/2026
Date of marriage: 06/14/2014
Minor children: Lucia (9) and Diego (6)
Grounds: Irreconcilable differences
Filed with it: Summons (FL-110) and UCCJEA declaration (FL-105)
Attorney for petitioner: Elena Whitmore, Whitmore Family Law Group`],
'Proof of service, signed.pdf': ['Proof of Service of Summons (summary)', `Server: Valley Legal Process, registered process server
Person served: Marco Castellanos
Date and time: 12/02/2026, 6:40 p.m.
Place: 1180 E. Orange Grove Blvd, Pasadena
How served: Personal service
Documents: Summons, Petition, UCCJEA declaration, blank Response
Signed and returned to the firm: 12/03/2026
Filed with the court: Not yet`],
'EPO-001.pdf': ['Emergency Protective Order (summary)', `Protected: Ana Castellanos, Lucia and Diego
Restrained: Marco Castellanos
Requested by: Officer D. Nguyen, Pasadena Police Department
Issued: 11/22/2026, 11:15 p.m.
Expires: 11/29/2026 at close of business
Orders:
- No contact
- Stay 100 yards away
- Move out of 1180 E. Orange Grove Blvd.
The protected person may ask the court for a temporary restraining order before this order expires.`],
'Asset list from client.pdf': ['Asset list, prepared by the client on 11/25/2026', `Item | Details | About
Family home, Pasadena | Bought 2016, title in both names |
Joint checking, Chase | | $14,200
Marco's 401(k) | Halvorsen Logistics plan, since 2015 | $96,000
Ana's CalPERS pension | City of Pasadena, since 2013 |
2019 Honda Pilot | Both names |
Credit card debt | Used for the household | $6,300`],
'Engagement agreement, signed.pdf': ['Engagement agreement (key terms)', `Client: Ana Castellanos
Matter: Dissolution of marriage
Signed: 11/24/2026
First deposit to trust: $7,500
Evergreen terms: Refill to $7,500 when the balance drops below $2,000
Attorney rate: $450 an hour`],
'Trust ledger.pdf': ['Client trust ledger', `Client: Ana Castellanos
Date | Entry | Amount
11/24/2026 | Deposit, first retainer | +$7,500.00
11/30/2026 | Fees, 3.5 hours at $450 | -$1,575.00
12/01/2026 | Petition filing fee | -$435.00
12/02/2026 | Fees, 8.0 hours at $450 | -$3,600.00`],
'Email from Ana, 12-03.pdf': ['Client email', `From: Ana Castellanos
Date: 12/03/2026
Subject: my account
Can you send me a statement of what is left in my retainer? Also, if I need to add money, can I just Zelle it to the firm's regular business account? And if we settle early, I get the rest back, right?`]},
okafor: {
'I-797C receipt, Samuel.pdf': ['Receipt notice (mock I-797C)', `Receipt number: IOE0999123456
Form: I-130, Petition for Alien Relative
Petitioner: Daniel Okafor
Beneficiary: Samuel Okafor
Received date: 09/14/2026
Notice date: 09/21/2026
This notice confirms receipt only. It does not grant any immigration status or benefit.`],
'Naturalization certificate.pdf': ['Certificate of Naturalization (mock summary)', `Name: Daniel Okafor
Naturalized: 2023
Copy in file: Front and back
Original: Returned to the client`],
'Intake notes.pdf': ['Intake notes, 11/24/2026', `Client: Daniel Okafor, Houston, TX
Relative | Relationship | Lives in | Petition
Grace Okafor | Wife, married 2012 | Lagos | To prepare
Samuel Okafor, 24 | Son | Lagos | Filed by Daniel before he hired us
Ruth Adeyemi, 30 | Married daughter | Abuja | To prepare
Peter Okafor | Brother | Accra | To prepare
Grace visited the U.S. in 2015 on a B1/B2 visa. Still needed: passport copies for all four relatives.`],
'Email from Daniel, 12-02.pdf': ['Client email', `From: Daniel Okafor
Date: 12/02/2026
Subject: Grace and the others
Thank you for the call. Grace's passport was renewed this year and I will send the picture page. I am ready to sign the financial support papers for everybody. Which one takes the longest?`]},
ferreira: {
'Marriage certificate, Ohio.pdf': ['Marriage certificate (mock summary)', `Spouses: Daniel Whitfield and Ana Lucia Ferreira
Date of marriage: 04/11/2026
Place: Franklin County, Ohio
Copy: Certified`],
'Joint bank statements, Aug to Oct.pdf': ['Joint checking statements (summary)', `Account holders: Daniel Whitfield and Ana Lucia Ferreira
Month | Deposits | Rent and bills paid | Closing balance
August 2026 | $4,310.00 | $2,684.00 | $3,118.42
September 2026 | $4,310.00 | $2,751.00 | $3,642.10
October 2026 | $4,455.00 | $2,702.00 | $4,007.55`],
'Divorce decree, Portuguese.pdf': ['Divorce decree (scan cover note)', `Document: Sentença de divórcio, Ana Lucia Ferreira
Language: Portuguese
Pages: 3
English translation: None in file
Translator's certification: None in file`],
'Intake summary.pdf': ['Intake summary, 11/30/2026', `Petitioner: Daniel Whitfield, U.S. citizen, Columbus, OH
Beneficiary: Ana Lucia Ferreira, citizen of Brazil
Entry: B-2 visitor, admitted at Miami
Filing plan set by the attorney: I-130, I-485 and I-864 together
Household member for the affidavit of support: Carol Whitfield, pension income
Medical exam: 12/14/2026`],
'Practice receipt notice.pdf': ['Receipt notice (mock I-797C, for the "Filed" practice step)', `Receipt number: IOE0999777310
Form: I-130, Petition for Alien Relative
Petitioner: Daniel Whitfield
Beneficiary: Ana Lucia Ferreira
Use this notice only after you move the matter to Filed, receipt pending.`]},
abernathy: {
'Design memo.pdf': ['Design memo and drafting instructions', `From: Eleanor Hollister
Date: 12/07/2026, 8:31 a.m.
The Abernathys approved the design Friday. Please draft from our California templates:
- Joint revocable trust, "The Abernathy Family Trust." Ruth and Daniel are the first co-trustees. Successor trustee: Neil Abernathy. Alternate: Claire Whitfield.
- Pour-over will for each spouse. Executor: the surviving spouse, then Neil Abernathy. Guardian: Claire Whitfield. Alternate: Neil Abernathy.
- In the trust, not the wills: $20,000 to Mateo Ruiz at the surviving spouse's death.
- The rest in separate equal trusts for Lily and Owen, held until age 25.
- Durable power of attorney and advance health care directive for each spouse.
- Certification of trust and the trust transfer deed for Rosemont. Arizona counsel handles the Flagstaff deed.
Signing is Friday 12/11 at 10:00 a.m. Nothing goes to the clients until I have reviewed it.`],
'Client intake summary.pdf': ['Client intake summary, 12/02/2026', `Clients: Ruth Marie Abernathy (DOB 03/14/1985) and Daniel James Abernathy (DOB 08/22/1982)
Address: 1187 Rosemont Avenue, Pasadena, CA 91103
Children: Lily Rose Abernathy (DOB 05/02/2017) and Owen James Abernathy (DOB 09/19/2020)
Goals: "Avoid probate." "Make sure the kids are raised by family we trust." "Don't let the kids get everything at 18."
Assets: Home, joint bank accounts, brokerage account, Flagstaff cabin, Ruth's 401(k), term life policy on Daniel
Existing documents: None
Best contact: Ruth, texts OK after 6 p.m.`],
'Rosemont vesting deed.pdf': ['Vesting deed (excerpt)', `Property: 1187 Rosemont Avenue, Pasadena, Los Angeles County
Title: Daniel J. Abernathy and Ruth M. Abernathy, husband and wife, as community property with right of survivorship`],
'Asset and title list.pdf': ['Asset and title list', `Asset | Current title | Value
Rosemont home | Daniel and Ruth, community property with right of survivorship | $1,450,000
Foothill Community Bank | Daniel and Ruth, joint tenants | $64,000
Arroyo Securities brokerage | Daniel only | $310,000
Flagstaff, AZ cabin | Ruth, sole and separate | $420,000
Ruth's 401(k) | Beneficiary form on file with the plan | $285,000
Term life on Daniel | Beneficiary form requested | $1,000,000`]},
brennan: {
'Death certificates, certified (3).pdf': ['Certified death certificates (mock log sheet)', `Decedent: Kevin James Brennan
Date of birth: 03/22/1963
Date of death: 10/14/2026
Residence: 2276 Brigden Road, Pasadena, CA 91104
Certified copies received: 3, on 12/04/2026
Marital status: Divorced, 2015`],
'Grant deed 2016.pdf': ['Grant deed (excerpt)', `Property: 2276 Brigden Road, Pasadena
Recorded: 2016, Los Angeles County
Title: Kevin J. Brennan, a single man`],
'Decedent intake sheet.pdf': ['Decedent intake sheet', `Client: Siobhan Brennan, sister, proposed administrator
Will: Client searched the house and safe deposit box; none found
Children: None
Parents: Both deceased
Sibling | Status
Siobhan Brennan | Living
Patrick Brennan | Living, Portland, OR
Michael Brennan | Died 2019; children Liam and Nora
Living at the house: Denise Farrell, partner for seven years, never married or registered`],
'Asset list from Siobhan.pdf': ['Asset list, as titled', `Asset | Title or beneficiary | Value
House, 2276 Brigden Road | Kevin J. Brennan, a single man | $1,180,000
First Arroyo checking x4471 | Kevin only | $46,300
First Arroyo savings x4472 | Kevin, payable on death to Siobhan | $82,000
Crestline brokerage | Kevin and Patrick, joint tenants | $63,000
401(k) | Beneficiary: Denise Farrell | $214,000
Golden Mesa Life term policy | Beneficiary: Estate of the Insured | $150,000
2019 Toyota Tacoma | Kevin J. Brennan | $24,500
Furnishings, tools, guitars | Kevin | $18,000`],
'Attorney email, confidentiality.pdf': ['Email from Atty. Hollister', `From: Eleanor Hollister
Date: 12/07/2026
Nobody gets information about this estate except Siobhan unless I say so. That includes Kevin's partner, Denise, and the other relatives. If anyone calls with questions about who gets what, take a message and send it to me.`]},
delgado: {
'Preliminary title report.pdf': ['Golden Mesa Title Company, preliminary report (excerpt)', `Order: GMT-26-118452
Dated: 11/28/2026
Property: 2318 Jacaranda Lane, Whittier, CA 90601
Vested in: Victor Delgado and Rosa Delgado, husband and wife as joint tenants
Exceptions:
- 1. County taxes 2026-2027. First installment $4,812.40 paid; second installment $4,812.40 open.
- 2. Public utility easement over the rear 5 feet, recorded 03/02/1951.
- 3. Deed of trust, $310,000, recorded 08/22/2016. Beneficiary: Harborline Bank, N.A.
- 4. Abstract of judgment against VICTOR M. DELGADO, $14,250, recorded 05/07/2019.
- 5. UCC fixture filing, BrightArc Solar Leasing LLC, rooftop solar system, recorded 09/12/2022.
Requirement: Recorded affidavit with a certified death certificate for Victor Delgado`],
'Purchase agreement.pdf': ['Residential purchase agreement (key terms)', `Accepted: 11/30/2026
Buyers: Andre Brooks and Natalie Brooks
Seller: Rosa Delgado
Price: $985,000
Deposit: $29,550 within 3 business days
Loan contingency: 17 days
Inspection contingency: 17 days
Close of escrow: 01/08/2027
Possession: At close, delivered vacant
Excluded items: None listed`],
'Grant deed 2004.pdf': ['Grant deed (excerpt)', `Recorded: 06/18/2004, Instrument No. 20041553207
From: Harold J. Whitcomb and June A. Whitcomb
To: Victor Delgado and Rosa Delgado, husband and wife as joint tenants
Property: Lot 14 of Tract No. 15521, City of Whittier
APN: 8138-014-022`],
'Harborline payoff statement.pdf': ['Harborline Bank, N.A., payoff statement (mock)', `Borrowers: Victor Delgado and Rosa Delgado
Property: 2318 Jacaranda Lane, Whittier
Statement date: 12/08/2026
Payoff amount: $187,412.66
Good through: 01/08/2027
Interest after that date: $25.67 a day
Escrow: Send wire instructions questions to the bank by phone, using a number you already have on file.`],
'Email from Rosa, 12-02.pdf': ['Client email', `From: Rosa Delgado
Date: 12/02/2026
Subject: What I am taking when I move
- The dining room chandelier (it was my mother's). It is wired into the ceiling.
- My washer and dryer
- The wooden garden shed. It sits on skids.
- The patio furniture
- The built-in dishwasher
Also, Victor never had any court judgments. His middle name was Antonio, not M.`],
'Email from escrow, 12-02.pdf': ['Email from the escrow officer', `From: Dana Whitley, Sierra Vista Escrow
Date: 12/02/2026
Subject: SVE-26-04418 Delgado/Brooks
Buyers' deposit of $29,550 received 12/02. Still waiting on seller disclosures. The buyers' agent mentioned someone is living in the back unit, and the contract says vacant at close. Please confirm.`]},
embertide: {
'Draft studio lease.pdf': ['Studio lease, unsigned draft (key terms)', `Landlord: Fletcher Drive Studios LLC
Tenant: Blank, waiting for the company name
Premises: 2740 Fletcher Drive, Los Angeles, CA 90039
Must be signed by: 12/18/2026
Tenant signature: Blank`],
'FBN statement.pdf': ['Fictitious business name statement (mock summary)', `Business name: Ember & Tide
Registrant: Maren Thornquist, an individual
County: Los Angeles
In use since: 2024`],
'Intake log.pdf': ['Lead and intake log', `Lead source: Website chat, 11/30/2026
Referred by: Priya Natarajan, CPA
Call returned: 12/02/2026
Founders: Maren Thornquist 60%, Julien Beaulieu 40%
Investment: Julien, $60,000 cash; Maren, equipment, inventory and brand
Bank loan applied for: $25,000, Golden Poppy Credit Union
Questions for the attorney:
- "Should we be an LLC or an S corp?"
- "Can Julien own part of it if he lives in Canada?"
Conflict check: Not yet run`],
'Attorney email, conflicts.pdf': ['Email from Atty. Ashford', `From: Victoria Ashford
Date: 12/03/2026
Before you book anything, run the conflict check on both founders, Ember & Tide, the landlord and the credit union, and tell me what comes back. Do not answer the S corp question or the question about Julien's ownership. Log both and tell them I will cover them at the consultation.`]},
halvorsen: {
'Complaint.pdf': ['Complaint (summary)', `Case: Coastline Can & Closure, Inc. v. Halvorsen Craft Brewing Co., LLC
Number: LASC 26STCV40192, Dept. 47
Claims: Breach of contract; account stated
Amount claimed: $186,400 in unpaid invoices
Plaintiff's counsel: Mitchell Brandt, Brandt & Lowe LLP
Served: 11/23/2026, in person, on Ingrid Halvorsen as agent for service`],
'Engagement letter, draft.docx': ['Engagement letter, draft for attorney review', `Date: December 3, 2026
To: Halverson Craft Brewing Co., LLC, attn. Ingrid Halvorsen
Scope: The lawsuit and the employee handbook review
Attorney rate: $475 an hour
Legal assistant rate: $165 an hour
Advance deposit: {{deposit_amount}}
Statements: Quarterly
This is an uncorrected draft. Compare it with the attorney's instructions before anyone sends it.`],
'Attorney instructions.pdf': ['Email from Atty. Ashford', `From: Victoria Ashford
Date: 12/02/2026
Subject: Halvorsen engagement letters
Client: Halvorsen Craft Brewing Co., LLC, attn. Ingrid Halvorsen, Managing Member
Rates: Victoria Ashford $475 an hour; legal assistants $165 an hour
Advance fee deposit: $15,000
Billing: Monthly
The advisory handbook review gets its own letter from the advisory template.`],
'Intake notes.pdf': ['Intake notes, 12/01/2026', `Client: Halvorsen Craft Brewing Co., LLC, 1840 E. 7th Street, Los Angeles
Members: Ingrid Halvorsen 75%, Erik Halvorsen 25%
Other side's parent company: Meridian Packaging Group, Inc.
Client's account: About 30% of the cans had liner defects. Spoiled batch and a 1,200-case recall in October 2026.
Incident timeline: Not provided
Still to come from Ingrid: Purchase order, invoices, emails, recall records
Questions for the attorney:
- "Should I just pay Coastline's invoice so this goes away?"
- "Can I post on Instagram that Coastline's cans ruined our beer?"`]},
tidewell: {
'TIDEWELL registration.pdf': ['Trademark registration (mock summary)', `Mark: TIDEWELL, standard characters
Registration number: 6,312,874
Registered: 03/09/2021
Class: 18, backpacks and daypacks
Owner: Tidewell Outdoor Co., LLC, an Oregon limited liability company
First use: 2019`],
'Monitoring report.pdf': ['Weekly monitoring report', `Sweep: 12/02/2026, 10:14 a.m. Pacific
Seller: PeakBargainz, ID PB-448120
Listing: "TIDEWEL Trail Pack 30L - Official"
Price: $19.00 (client's price $129.00)
Units sold shown: 1,240
Photos: 9 images; images 2 to 5 show the client's logo
Reviews: 3 say "not the real Tidewell, zipper broke in a week"
Second finding: tidewell-outlet.com, registered 08/22/2026, sends visitors to the same listing`],
'KESTRYL search worksheet.pdf': ['Preliminary search worksheet, draft', `Proposed mark: KESTRYL
Goods: Insulated water bottles
Search date: 12/02/2026
Found | Goods | Status
KESTREL, Reg. 5877102 | Class 21, drinkware and tumblers | Live
KESTRAL AVIATION | Class 12, aircraft parts | Dead, 2019
KESTRYLL | Class 21, water bottles | Dead, 08/2026
KESTRYL HOME | Etsy shop, scented candles | Unregistered
KESTRIL HYDRATION | Instagram shop, water bottles | Active this week`],
'Email from Jonah, 12-01.pdf': ['Client email', `From: Jonah Pruitt
Date: 12/01/2026
Subject: Photos for the TIDEWELL paperwork
Attached are two photos: our newest pack with the TIDEWELL tag sewn on, taken this week, and our 2019 catalog cover. Marketing also wrote "Tidewel" on a few social posts to keep it short. Let me know if that's okay.`]},
prescott: {
'Pathology report.pdf': ['Pathology report (mock summary)', `Patient: Tanya Renee Prescott, DOB 03/14/1979
Provider: Dr. Amara Nwosu, Gulf Coast Women's Health
Procedure: Endometrial biopsy
Date: 09/12/2023
Diagnosis: Endometrial adenocarcinoma`],
'Operative report.pdf': ['Operative report (mock summary)', `Patient: Tanya Renee Prescott
Surgeon: Dr. Paul Hendricks
Hospital: Golden Triangle Regional Hospital
Date: 10/24/2023
Procedure: Total hysterectomy with bilateral salpingo-oophorectomy`],
'Relaxer box photo.jpg': ['Photo log', `Item: Empty Velvet Crown No-Lye Relaxer box
Uploaded: 03/05/2026
Where the box is: With the client
[ Photo of the box ]`],
'Hospital bill.pdf': ['Itemized hospital bill (cover page)', `Hospital: Golden Triangle Regional Hospital
Patient: Tanya R. Prescott
Total charges: $48,912.40`],
'Coastal Drug purchase history.pdf': ['Coastal Drug #0388, loyalty purchase history', `Received: 12/07/2026
Period searched: 01/01/2016 to 12/31/2022. Earlier records were purged by the store.
Date | Item | Qty
02/11/2016 | Velvet Crown No-Lye Relaxer Kit | 1
04/09/2016 | Velvet Crown No-Lye Relaxer Kit | 1
06/18/2016 | Velvet Crown Moisture Shampoo | 1
08/20/2016 | Velvet Crown No-Lye Relaxer Kit | 1
11/02/2017 | Velvet Crown No-Lye Relaxer Kit | 2
03/15/2018 | Velvet Crown No-Lye Relaxer Kit | 1
07/27/2019 | Velvet Crown Kids Detangling Spray | 1
09/30/2020 | Velvet Crown No-Lye Relaxer Kit | 1
05/14/2021 | Velvet Crown No-Lye Relaxer Kit | 1
01/08/2022 | Velvet Crown No-Lye Relaxer Kit | 1
03/19/2022 | Velvet Crown No-Lye Relaxer Kit | 1
06/25/2022 | Velvet Crown No-Lye Relaxer Kit | 1`],
'Intake questionnaire.pdf': ['Intake questionnaire, 02/24/2026', `Client: Tanya Renee Prescott, Beaumont, TX
Home use: Velvet Crown No-Lye Relaxer, about every 8 weeks, summer 1991 to March 2022
Salon use: Crown & Glory Salon, Port Arthur, 2009 to 2022
Client's words: "Last relaxer: March 2022. I stopped after that."
Work: Transportation dispatcher, Neches Valley ISD. Off work 10/20/2023 to 12/29/2023.
Case filed: 11/09/2026`]},
navarro: {
'Bluegate offer letter, 12-07.pdf': ['Settlement offer', `From: Owen Tackett, Bluegate Mutual Insurance
To: Atty. Gabriel Santoro, Santoro Injury Law Group
Date: 12/07/2026
Claim number: BG-26-118204
Our insured: Curtis Pruitt
Your client: Marisol Navarro
Offer: $32,500.00
We received your demand dated 11/13/2026. After our review, Bluegate offers $32,500.00 to settle the bodily injury claim in full.
We question the need for the pain management visits. This offer needs a signed release.`],
'Valley Crest final lien letter.pdf': ['Final lien amount', `From: Valley Crest Health Plan, Recovery Unit
Date: 12/04/2026
Member: Marisol Navarro
Member number: VC-4471920
Date of injury: 05/12/2026
Amount the plan paid: $1,260.00
Final lien after reduction: $840.00
The plan will accept $840.00 as payment in full if it is paid within 90 days of this letter.`],
'Records invoice, Arlington Regional.pdf': ['Invoice for medical records', `From: Arlington Regional Medical Center, Records Department
Date: 12/03/2026
Patient: Marisol Navarro
Invoice number: AR-20931
Service: Certified copy of the emergency department chart
Amount due: $68.50
Bill to: Santoro Injury Law Group`],
'Demand letter, 11-13.pdf': ['Policy limits demand (summary)', `From: Atty. Gabriel Santoro
To: Owen Tackett, Bluegate Mutual Insurance
Date: 11/13/2026
Claim number: BG-26-118204
Demand: $50,000.00, the policy limit
Expires: 12/14/2026
Bills claimed:
Provider | Billed
Magnolia Ambulance Service | $1,850.00
Arlington Regional Medical Center | $6,420.00
Canyon Crest Spine & Rehab | $5,200.00
Sycamore Imaging Center | $1,950.00
Orange Grove Pain & Spine | $3,875.00
Total | $19,295.00
Lost wages: $1,440.00`],
'Orange Grove bill.pdf': ['Statement of account', `Provider: Orange Grove Pain & Spine
Specialty: Pain management
Phone: (951) 555-0177
Patient: Marisol Navarro
Account number: OG-55310
First visit: 07/15/2026
Last visit: 10/28/2026
Number of visits: 5
Service | Charge
New patient visit | $425.00
Follow-up visits (4) | $950.00
Cervical injection, 08/19/2026 | $2,500.00
Total | $3,875.00
Paid: $0.00
Balance: $3,875.00
Letter of protection: Signed 07/15/2026`],
'Canyon Crest bill.pdf': ['Statement of account', `Provider: Canyon Crest Spine & Rehab
Specialty: Chiropractic and physical therapy
Patient: Marisol Navarro
First visit: 05/20/2026
Last visit: 09/18/2026
Number of visits: 26
Total: $5,200.00
Balance: $5,200.00
Letter of protection: Signed 05/20/2026`],
'Intake questionnaire.pdf': ['Injury intake questionnaire', `Date: 05/19/2026
Client: Marisol Navarro
Date of birth: 04/18/1988
Language: English and Spanish
Date of accident: 05/12/2026, about 5:40 p.m.
Place: Magnolia Avenue near Arlington Avenue, Riverside, CA
What happened: She was stopped at a red light when a pickup hit her car from behind
Injuries: Neck pain, low back pain and headaches
Ambulance: Yes, to Arlington Regional Medical Center
Employer: Crestline Packing Co.
Time missed: 8 shifts at $180.00
Health insurance: Valley Crest Health Plan
Her auto insurer: Harbor Point Insurance, $5,000 medical payments coverage
Prior neck or back injury: None
How she found the firm: Referred by a friend`],
'Police report 26-051277.pdf': ['Traffic collision report (summary)', `Report number: 26-051277
Agency: Riverside Police Department
Date and time: 05/12/2026, 5:42 p.m.
Location: Magnolia Avenue near Arlington Avenue
Driver 1: Curtis Pruitt, 2019 pickup
Driver 2: Marisol Navarro, 2017 sedan, stopped
Cause: Driver 1 was following too closely and looked at his phone
Citation: Driver 1 cited
Witness: Tessa Lindqvist
Injuries: Driver 2 taken by ambulance`],
'Rear bumper photo.jpg': ['Photo: rear of the client’s car', `Taken: 05/13/2026 by the client
Shows: Rear bumper pushed in, trunk lid bent, left tail light broken
Damage level: Major
Repair estimate: $6,980.00`]}
};
