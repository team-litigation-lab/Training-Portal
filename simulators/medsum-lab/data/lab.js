/* ============================================================
   🧪 Med Sum & Demand Practice Lab: five days × five Skill Activities on the Whitfield file,
   set up like the CM and EA/PA Practice Labs (Brief and exhibits · graded tasks · AI-graded work note).
   Each activity is a real moment of the Demand Specialist's week: an email, a fax, a call, a work product.

   Task types: one · multi · order · num (enter the amount) · call (a live call, one decision per turn) ·
   tool (a work product built on the file: fileroom, audit, chrono, medsum, items, demand, exhibits, reply).
   comm: true marks the call and correspondence decisions, scored together as "Calls & Correspondence".
   An activity with `product` sends that work product itself to the AI Grader instead of a separate work note.
   Sets window.MDLAB.
   ============================================================ */
(function (g) {
  "use strict";
  const C = g.MDCASE;
  const doc = (id, ...pp) => ({ doc: id, pages: pp.length ? pp : null });
  const mail = (label, content) => ({ label, content, kind: "mail" });

  const caseFile = {
    client: "Dana Whitfield", matter: "Whitfield v. Mercer · rear-end MVC 03/14/2026 · Keystone claim KM-26-0418823",
    summary: "Dana Whitfield, 34, an instructional aide, was rear-ended while stopped at a red light. Keystone accepted liability on 04/02. She treated for seven months (ED, chiropractic, MRI, orthopedics, an epidural injection) and reached MMI 08/21. Marcus Webb handed you the file on Monday, unsorted. Attorney Bennett wants the demand out Thursday: $85,000.00, 30 days.",
  };
  const role = "Demand Specialist on the PI team: you organize the records, build the chronology, medical summary and specials, draft the demand and the reply points, and handle the calls and mail that come with the file";

  const DAYS = [
    /* ==================== DAY 1 ==================== */
    { day: 1, date: "Monday 10/05/2026", title: "Organize the file", icon: "🗂", theme: "Intake, organize & audit",
      lab: "Day 1 · Monday: the file lands on your desk",
      activities: [
        { id: "d1a1", title: "The handoff: plan your Monday", minutes: 10,
          brief: "8:30 AM. Two emails are waiting. Read them, then decide how the day runs before you open a single PDF.",
          exhibits: [
            mail("📧 8:30 AM · Marcus Webb · \"Whitfield: she's yours\"", "Morning! Whitfield is off my desk and on yours. Handoff memo is in 01 Incoming with everything else, all unsorted. Ping me with anything about how treatment went."),
            mail("📧 8:35 AM · Attorney Bennett · \"Whitfield demand: plan for the week\"", "Welcome to Whitfield. I want the demand out Thursday: $85,000.00, 30 days to respond.\nToday: get the file organized (by noon, please, I need to find things) and send me an audit memo by 3:00 PM listing anything that's wrong, missing or inconsistent, and who needs to act on each item. Don't delete anything."),
            doc("DW01"),
          ],
          tasks: [
            { type: "order", prompt: "Put Monday's work in the order that meets both of Attorney Bennett's deadlines.", items: ["Read the handoff memo and Attorney Bennett's instructions", "Sort every file out of 01 Incoming into its folder", "Rename each file and Bates the medical records", "Audit the file: discrepancies, duplicates, missing items, gaps", "Send the audit memo with an owner on every item"], explanation: "Organize first (noon), because the audit depends on knowing what you have. Then audit, then route each item. Reading the instructions comes before all of it." },
            { type: "multi", prompt: "Per the handoff memo, which questions go to Marcus Webb rather than Attorney Bennett? Select all that apply.", options: ["Why the client stopped chiropractic in May", "Whether the Bayside itemized bill was ever requested", "Whether to correct the date of loss in the file", "Whether to send records to the adjuster now"], answer: [0, 1], explanation: "Marcus owns the treatment phase: how treatment went and the provider follow-ups. Corrections and anything legal, including what goes to the carrier, go to Attorney Bennett." },
            { type: "one", prompt: "Attorney Bennett said \"Don't delete anything.\" What do you do with a file that turns out to be a duplicate?", options: ["Delete it so nobody Bates it twice", "Move it to 09 Duplicates & not used, unnumbered", "Leave it in 01 Incoming", "Rename it \"DUPLICATE\" and Bates it anyway"], answer: 1, explanation: "Duplicates are kept, out of the way, in 09 Duplicates & not used, and never get Bates numbers. Nothing in a client file is deleted." },
          ],
          note: "Write your plan for the day as a short note to yourself or your team lead: what you'll do in what order, what's due when, and who you'll go to for what." },

        { id: "d1a2", title: "Sort, rename and Bates the file", minutes: 30,
          brief: "Everything Marcus had is in 01 Incoming, named however the fax machine or portal named it. Open each file, decide what it is, put it in its folder and give it the LSH name. Medical records get their Bates range first, in Bates order.",
          exhibits: [{ label: "📐 LSH naming convention", content: "YYYY-MM-DD Source – Document\n   e.g. 2026-04-02 Keystone Mutual – Liability Acceptance\nMedical records: Bates range first\n   e.g. WHITFIELD 0001-0009 2026-03-14 Riverside Medical Center – ED Record\nUse the document's OWN date (the date of service or the letter), never the day it arrived.\nBates order: ED → Harbor Spine 2025 → Harbor Spine 2026 → Clearview MRI → Summit → Bayside (WHITFIELD 0001–0066).\nDuplicates: 09 Duplicates & not used, no Bates numbers." }],
          tasks: [
            { type: "tool", tool: "fileroom", docs: C.DOCS.filter((d) => d.in === "incoming").map((d) => d.id), prompt: "File, rename and Bates every document in 01 Incoming.", explanation: "Each file is checked for its folder, the YYYY-MM-DD Source – Document name with its own date, and, for records, the right Bates range first." },
          ],
          note: "Write the file note you'd leave for Attorney Bennett when the file is organized: what's where, the Bates range of the records, and anything you set aside." },

        { id: "d1a3", title: "Audit the file", minutes: 25,
          brief: "With everything filed, read across the documents like the adjuster will. List every discrepancy, duplicate, missing item and gap, and give each one an owner.",
          exhibits: [doc("DW02"), doc("DW19"), doc("DW20"), doc("DW22")],
          tasks: [
            { type: "tool", tool: "audit", prompt: "Build the audit log: one row per issue, with what you'll do and who owns it.", explanation: "The audit is checked for the eight catches the file holds, for the DOI and prior-injury items going to Attorney Bennett, and for an owner on every row." },
            { type: "one", prompt: "The intake says the date of incident was 03/15/2026. The police report and ED record say 03/14/2026. What do you use in the file?", options: ["03/15/2026: the client said so", "03/14/2026, and flag the intake error to Attorney Bennett", "Both dates, to be safe", "Call the client and let her pick"], answer: 1, explanation: "The police report and the ED record agree on 03/14/2026. Use it, and flag the conflict to Attorney Bennett: a wrong DOI in a demand costs credibility." },
          ],
          product: "audit",
          note: "Your audit log above is what the AI Grader reads, as the memo to Attorney Bennett." },

        { id: "d1a4", title: "Client call: \"Am I going to collections?\"", minutes: 10,
          brief: "10:05 AM. Your line rings. It's the client, and she's upset. Take the call.",
          exhibits: [doc("DW22"), { label: "📋 Client calls: the LSH standard", content: "1. Verify identity (name + date of birth) before discussing the file.\n2. Listen, acknowledge, and answer only what's yours to answer.\n3. Never give legal advice (value, offers, fault) or medical advice.\n4. Say what happens next and by when.\n5. Log the call and notify whoever needs to act." }],
          tasks: [
            { type: "call", comm: true, who: "dana", steps: [
              { say: "Hi, this is Dana Whitfield. Marcus said someone new has my case? I just got another bill from Bayside for four thousand dollars and I'm panicking. Are they going to send me to collections?",
                opts: [{ t: "\"Before we talk about your file, can you confirm your date of birth for me?\"", s: 100, why: "You verify identity before discussing anything in the file. Always." }, { t: "\"Don't worry, they can't send you to collections, you have an LOP.\"", s: 30, why: "You haven't verified who's calling, and you've promised an outcome you can't guarantee." }, { t: "\"I'm brand new, you'll need to call Marcus.\"", s: 0, why: "It's your file now. Passing the client back to the last owner is the call a client remembers." }] },
              { say: "06/11/1991. So what do I do about Bayside?",
                opts: [{ t: "\"Bayside has a letter of protection on file, so they've agreed to wait for the case to resolve. Send me any new statements, and I'll call Bayside today to confirm they're holding the account.\"", s: 100, why: "True, calming and specific, and you took an action that's yours to take." }, { t: "\"Just pay what you can so it doesn't go to collections.\"", s: 0, why: "That's financial advice that hurts the client, and it ignores the LOP." }, { t: "\"The insurance will pay all of it.\"", s: 20, why: "Never promise what a settlement will cover." }] },
              { say: "Okay. And honestly, what do you think my case is worth? My neighbor got $200,000 for a rear-end.",
                opts: [{ t: "\"I can't give an opinion on value. That's Attorney Bennett's call, and every case is different. I'll let her know you'd like to talk about it.\"", s: 100, why: "Value is legal advice. Route it to the attorney and tell the client what happens next." }, { t: "\"Probably around $85,000. That's what we're asking for.\"", s: 0, why: "Never quote a number to the client. The demand amount isn't a value opinion." }, { t: "\"Your neighbor's case was probably worse.\"", s: 20, why: "It's speculation, and it sounds dismissive." }] },
            ], explanation: "Verify, reassure with facts, take a concrete action, and route value questions to the attorney." },
            { type: "one", comm: true, prompt: "After the call, who needs to hear about it?", options: ["Nobody: you handled it", "Attorney Bennett: the client asked about case value and wants to talk", "Bayside: tell them the client is upset", "Marcus Webb: it was his client"], answer: 1, explanation: "The client asked about value, which is the attorney's conversation. Log the call and notify Attorney Bennett. Bayside gets your own confirmation call about the LOP, not the client's feelings." },
          ],
          note: "Write the call log for the file: who called, identity verified, what she asked, what you told her, and the follow-ups with owners." },

        { id: "d1a5", title: "Adjuster email: records and a recorded statement", minutes: 10,
          brief: "1:50 PM. The Keystone adjuster emails the firm directly.",
          exhibits: [mail("📧 1:50 PM · Tom Reyes, Keystone Mutual · \"KM-26-0418823 Whitfield: records and recorded statement\"", "Counsel's office: to speed things up, please email me your client's complete medical records now, and let me know when Ms. Whitfield is available for a recorded statement this week.\nTom Reyes, Keystone Mutual"), doc("DW06")],
          tasks: [
            { type: "one", comm: true, prompt: "What do you do with Tom Reyes's email?", options: ["Forward it to Attorney Bennett with a note: the adjuster wants records now and a recorded statement; the demand is planned for Thursday. Don't reply to Reyes.", "Reply with the records you have so far, to keep things moving", "Reply: \"Ms. Whitfield is available Wednesday at 2 PM.\"", "Ignore it: the demand will answer it Thursday"], answer: 0, explanation: "A recorded statement of a represented client, and what goes to the carrier and when, are the attorney's decisions. Route it the same day. Never ignore adjuster contact." },
            { type: "multi", comm: true, prompt: "What belongs in your forward note to Attorney Bennett? Select all that apply.", options: ["What Reyes asked for, and by when", "That the demand package is planned for Thursday", "That the file includes 2025 prior records she'll want to address", "Your view on whether the case is worth more than the limits"], answer: [0, 1, 2], explanation: "Give the attorney the facts she needs to decide: the request, the timing, and anything sensitive in what he's asking for. Value opinions aren't yours to give." },
          ],
          note: "Write the forward note to Attorney Bennett, as you'd send it." },
      ] },

    /* ==================== DAY 2 ==================== */
    { day: 2, date: "Tuesday 10/06/2026", title: "Medical chronology and medical summary", icon: "🩺", theme: "Chronology & med summary",
      lab: "Day 2 · Tuesday: read the records like the adjuster will",
      activities: [
        { id: "d2a1", title: "The provider's words", minutes: 10,
          brief: "10:30 AM. Attorney Bennett emails a quick question. Answer it from the record.",
          exhibits: [mail("📧 10:30 AM · Attorney Bennett · \"MRI wording\"", "For the demand I'd like to say Dana has a herniated disc at C5-6. That's what the MRI shows, right? Confirm and I'll put it in."), doc("DW13", 1), doc("DW14", 2, 4)],
          tasks: [
            { type: "one", prompt: "How does the MRI describe C5-6?", options: ["Herniated disc at C5-6", "3 mm central disc protrusion at C5-6 with mild right foraminal narrowing", "Disc bulge at C5-6", "C5-6 radiculopathy"], answer: 1, explanation: "WHITFIELD 0041: \"3 mm central disc protrusion at C5-6 with mild right foraminal narrowing.\" Use the provider's words; never upgrade them." },
            { type: "multi", prompt: "Which are objective findings you'd flag in the chronology? Select all that apply.", options: ["MRI C5-6 protrusion (0041)", "Positive right Spurling's test (0053)", "Diminished right biceps and brachioradialis reflexes (0053)", "Decreased sensation, right thumb (0053)", "Client's pain rating of 5/10"], answer: [0, 1, 2, 3], explanation: "Imaging and exam signs the examiner observes are objective. A pain score is what the patient reports: important, but subjective." },
            { type: "one", comm: true, prompt: "How do you answer Attorney Bennett?", options: ["\"Yes, herniated is fine.\"", "\"The MRI says 3 mm central disc protrusion at C5-6 (WHITFIELD 0041). Dr. Patel's Dx is C5-6 disc protrusion with right C6 radiculopathy (0055). I'd use those words.\"", "\"Herniation and protrusion are the same thing.\"", "Don't answer: she's the attorney"], answer: 1, explanation: "Respectfully give the record's own words and the cites. The adjuster will check, and an upgraded diagnosis costs the whole letter credibility." },
          ],
          note: "Write your reply to Attorney Bennett, as you'd send it." },

        { id: "d2a2", title: "Build the medical chronology", minutes: 35,
          brief: "Build the injury chronology from the Bates-numbered records: one row per encounter in date order, in the provider's words, with a Bates cite and a flag where the adjuster will look. Daily chiropractic visits can be grouped by date range.",
          exhibits: [doc("DW11"), doc("DW10", 0, 2), doc("DW12"), doc("DW13", 1), doc("DW14"), doc("DW15")],
          tasks: [
            { type: "tool", tool: "chrono", prompt: "Build the chronology.", explanation: "Checked for every key encounter with its date and Bates cite, the flags (prior, objective, causation, gap, procedure, MMI), the provider's words, date order, and no unrelated visits." },
          ],
          note: "Write the cover note you'd put on top of the chronology for Attorney Bennett: what it covers, the flags she should see first, and anything left open." },

        { id: "d2a3", title: "The gap and the prior injury", minutes: 15,
          brief: "1:30 PM. Marcus pings you. The adjuster will use the gap and the 2025 visits. Know them cold.",
          exhibits: [mail("💬 1:30 PM · Marcus Webb · \"Why did she stop chiro?\"", "Bennett asked me why Dana stopped going to Harbor Spine in May. I don't remember. Is it in the records anywhere? Page number please."), doc("DW12", 4), doc("DW15", 0), doc("DW11")],
          tasks: [
            { type: "num", prompt: "How many days is the gap in treatment from 05/14/2026 to 06/26/2026?", answer: 43, unit: "days", explanation: "From the Harbor Spine discharge 05/14 to the Bayside evaluation 06/26 is 43 days." },
            { type: "multi", prompt: "What in the record explains the gap? Select all that apply.", options: ["Childcare: she had no one to watch her son during appointments (0038)", "Her symptoms continued and got worse after she stopped (0060)", "She was fully healed (0038)", "Dr. Patel's referral to pain management was already in place (0059)"], answer: [0, 1, 3], explanation: "0038 gives the childcare reason, 0060 shows continuing and worsening symptoms, and the 04/20 referral (0059) shows the next step was already planned. The record doesn't say she was healed." },
            { type: "one", prompt: "The 2025 Harbor Spine records (0010–0011) show…", options: ["A prior neck injury", "A lumbar (low back) strain, resolved 01/29/2025, with no neck complaints", "Ongoing back treatment through 2026", "Nothing relevant: leave them out"], answer: 1, explanation: "Low back, resolved, and the cervical spine had no complaints and full ROM (0010). Disclose it and flag it, and the record answers the prior-injury argument for you." },
          ],
          note: "Write your reply to Marcus, with the reason and the page cites." },

        { id: "d2a4", title: "Write the medical summary", minutes: 40,
          brief: "Write the six-section medical summary that goes into the packet as Exhibit C. Neutral and factual, with a Bates cite for every statement, and no opinions on value or causation beyond quoting Dr. Patel.",
          exhibits: [doc("DW13", 1), doc("DW14", 2, 4, 6), doc("DW15", 0, 2, 3), doc("DW12", 0, 2, 4)],
          tasks: [
            { type: "tool", tool: "medsum", prompt: "Write all six sections.", explanation: "Checked for six written sections each with a Bates cite, protrusion (never herniation), the 2025 prior, the 43-day gap with its reasons, Dr. Patel 0055 and future care $7,800.00 (0057)." },
          ],
          product: "medsum",
          note: "Your medical summary above is what the AI Grader reads." },

        { id: "d2a5", title: "Client call: \"The adjuster called me\"", minutes: 10,
          brief: "3:20 PM. The client calls back.",
          exhibits: [doc("DW14", 6)],
          tasks: [
            { type: "call", comm: true, who: "dana", steps: [
              { say: "Hi, it's Dana again, DOB 06/11/1991. A man named Tom from Keystone called my cell this morning. He was really nice and asked if I'd answer a few questions on a recording, just to get my side. Should I do it?",
                opts: [{ t: "\"Please don't talk to him or give a statement. You're represented, so he has to go through us. If he calls again, give him our number. I'm letting Attorney Bennett know right now.\"", s: 100, why: "Protect the client, give a clear next step, and escalate the adjuster's direct contact." }, { t: "\"It's fine, just tell the truth.\"", s: 0, why: "A recorded statement of a represented client without the attorney is a serious problem." }, { t: "\"That's up to you.\"", s: 20, why: "The client needs clear guidance from the firm. Escalate it." }] },
              { say: "Okay, good. Also, my neck's been flaring up again. Should I go back to the chiropractor or get another shot?",
                opts: [{ t: "\"That's a decision for you and your doctor. Dr. Patel said to come back if it flares, so please call his office. Let me know when you go, so we keep your file current.\"", s: 100, why: "No medical advice. Point her to her own provider's instructions and capture the treatment." }, { t: "\"Get the shot. It worked last time.\"", s: 0, why: "That's medical advice." }, { t: "\"More treatment will increase your case value, so yes.\"", s: 0, why: "Never tie treatment to case value." }] },
            ], explanation: "Shut down direct adjuster contact, escalate it, and send medical questions back to the treating doctor." },
            { type: "one", comm: true, prompt: "What's the most urgent follow-up?", options: ["Tell Attorney Bennett today that the adjuster contacted a represented client directly", "Call Tom Reyes yourself and tell him to stop", "Add a note to the chronology", "Wait to see if he calls again"], answer: 0, explanation: "Direct contact with a represented party is the attorney's to address with the carrier, today. You don't confront the adjuster yourself." },
          ],
          note: "Write the call log and your note to Attorney Bennett." },
      ] },

    /* ==================== DAY 3 ==================== */
    { day: 3, date: "Wednesday 10/07/2026", title: "Bills itemization", icon: "💵", theme: "Specials, payers & liens",
      lab: "Day 3 · Wednesday: every dollar ties out",
      activities: [
        { id: "d3a1", title: "Wednesday's fax: the Bayside itemized bill", minutes: 10,
          brief: "8:55 AM. The fax line drops a new file into 04 Received Wednesday: the itemized bill you flagged on Monday.",
          exhibits: [mail("📠 8:55 AM · Fax received · Bayside Pain Management, 1 page", "New fax: \"Bayside itemized 10-07.pdf\" in 04 Received Wednesday."), doc("DW23"), doc("DW22")],
          tasks: [
            { type: "tool", tool: "fileroom", docs: ["DW23"], prompt: "File and rename the new bill.", explanation: "05 Medical Bills, named 2026-10-07 Bayside Pain Management – Itemized Bill (or similar), using the bill's own date." },
            { type: "one", prompt: "Why couldn't you use Bayside's 08/28 statement on the itemization?", options: ["It was faxed, not mailed", "It's balance-due only: no dates of service, CPT codes or line charges", "It's from the wrong provider", "Bayside has an LOP"], answer: 1, explanation: "A specials itemization needs each charge with its date of service and code. A balance-due statement proves nothing an adjuster will accept." },
          ],
          note: "Write the file note: what arrived, where you filed it, and what it changes on the itemization." },

        { id: "d3a2", title: "Related or not?", minutes: 15,
          brief: "Before you build the itemization, decide which charges belong in the claim. Read the ledgers line by line.",
          exhibits: [doc("DW19"), doc("DW20"), doc("DW24")],
          tasks: [
            { type: "multi", prompt: "Which charges do you EXCLUDE from the past medical specials? Select all that apply.", options: ["Harbor Spine 2025 visits ($285.00)", "Clearview 04/02/2026 MRI line ($2,400.00)", "Northgate 05/02/2026 wellness exam ($275.00)", "Corner Pharmacy 03/14/2026 ($86.40)", "Summit 08/21/2026 follow-up ($325.00)"], answer: [0, 1, 2], explanation: "2025 charges are before the DOI, the 04/02 MRI line is a re-post of the same MRI, and an annual wellness exam is unrelated. The pharmacy and the MMI follow-up are accident-related." },
            { type: "num", prompt: "With every line included, the bills would total $22,476.40. What is the related billed total?", answer: 19516.4, unit: "$", explanation: "$22,476.40 − $285.00 − $2,400.00 − $275.00 = $19,516.40." },
            { type: "one", prompt: "Clearview's ledger shows a balance due of $3,420.00. What's the true balance after PIP?", options: ["$3,420.00", "$2,400.00", "$1,020.00", "$0.00"], answer: 2, explanation: "One MRI at $2,400.00, minus the $1,380.00 PIP payment, is $1,020.00. The ledger's balance counts the duplicate." },
          ],
          note: "Write the exclusions note for the itemization: each excluded line, the amount and the reason." },

        { id: "d3a3", title: "Build the itemization and the liens list", minutes: 40,
          brief: "Build the medical specials itemization from the bills and ledgers: every candidate line, included or excluded with a reason, billed, adjustments, payments by payer, and balance. Then the balances and liens list.",
          exhibits: [doc("DW16"), doc("DW17"), doc("DW18"), doc("DW19"), doc("DW20"), doc("DW21"), doc("DW23"), doc("DW08"), doc("DW09")],
          tasks: [
            { type: "tool", tool: "items", prompt: "Build the itemization and the liens list.", explanation: "Checked line by line: included or excluded with the right reason, billed, every payer column, balance, and the totals and liens tie out." },
          ],
          note: "Write your answer to Attorney Bennett's email: \"What's our past medical specials total for the demand, billed, related only? Just the number and what you excluded.\"" },

        { id: "d3a4", title: "Provider call: Bayside wants a deal", minutes: 10,
          brief: "10:20 AM. Bayside's billing office calls.",
          exhibits: [doc("DW23")],
          tasks: [
            { type: "call", comm: true, who: "bayside", steps: [
              { say: "Hi, this is Kim in billing at Bayside. I'm calling about Dana Whitfield, account 44-1907. When are we getting paid? And our office manager says we'd take 20% off if you can pay within 30 days of settlement. Can you lock that in?",
                opts: [{ t: "\"Thanks, Kim. The case is in the demand stage, so there's no settlement or timeline yet. I'll pass the reduction offer to Attorney Bennett, who handles lien resolution. Can you put it in writing and email it to me?\"", s: 100, why: "Accurate status, no commitment, offer routed and documented." }, { t: "\"Deal. 20% off, I'll make a note.\"", s: 0, why: "Lien reductions are negotiated and approved by the attorney." }, { t: "\"We're asking for $85,000, so you'll definitely get paid in full.\"", s: 0, why: "Never disclose the demand or promise payment to a provider." }] },
              { say: "Sure. Oh, and can you confirm her new address for our records?",
                opts: [{ t: "\"I can't confirm client information by phone. Please send any updates through us.\"", s: 100, why: "You don't give out client information, even to a provider." }, { t: "\"It's 418 Larkspur Lane.\"", s: 0, why: "Never give out a client's personal information on a call." }] },
            ], explanation: "Give status, commit to nothing, protect client information, and get offers in writing." },
          ],
          note: "Write the call log and your note to Attorney Bennett about Bayside's offer." },

        { id: "d3a5", title: "Lienholder email: BlueHarbor wants numbers", minutes: 10,
          brief: "12:20 PM. BlueHarbor's recovery unit emails.",
          exhibits: [mail("📧 12:20 PM · BlueHarbor Health Recovery Unit · \"BH-R-55102 Whitfield: settlement status\"", "Please advise the current settlement demand amount and the policy limits so we can evaluate our recovery position. Also confirm whether the claim has settled."), doc("DW09"), doc("DW08")],
          tasks: [
            { type: "one", comm: true, prompt: "How do you handle it?", options: ["Forward to Attorney Bennett; reply only that the claim hasn't settled and the firm will request a final lien amount before disbursement", "Reply with the $85,000 demand and the $100,000 limits", "Ignore it", "Tell them the lien will be reduced"], answer: 0, explanation: "Acknowledge, protect the client's information, and route the rest. Settlement positions and limits aren't shared with lienholders." },
            { type: "one", prompt: "Which payer has a reimbursement claim against the recovery?", options: ["Summit Ridge PIP and BlueHarbor", "BlueHarbor Health only, $2,575.00 to date (final figure after settlement)", "Summit Ridge PIP only", "Neither"], answer: 1, explanation: "BlueHarbor asserted reimbursement of $2,575.00 to date. The PIP log says PIP has no right of reimbursement under the policy." },
          ],
          note: "Write your reply to BlueHarbor and your forward note to Attorney Bennett." },
      ] },

    /* ==================== DAY 4 ==================== */
    { day: 4, date: "Thursday 10/08/2026", title: "The demand letter", icon: "✉️", theme: "Draft the demand",
      lab: "Day 4 · Thursday: the demand goes out",
      activities: [
        { id: "d4a1", title: "Liability and the heading facts", minutes: 10,
          brief: "8:30 AM. Attorney Bennett: \"Draft to me by 2:00 PM. $85,000.00, 30 days. Address the 2025 back strain and the May–June gap head-on, truthfully.\" Start with the facts that have to be perfect.",
          exhibits: [doc("DW04"), doc("DW06"), doc("DW05")],
          tasks: [
            { type: "one", prompt: "Which heading is correct?", options: ["Tom Reyes, Keystone Mutual · Insured Grant Mercer · Claim KM-26-0418823 · Your insured's DOL 03/15/2026", "Tom Reyes, Keystone Mutual · Insured Grant Mercer · Claim KM-26-0418823 · Date of loss 03/14/2026", "Keystone Mutual · Insured Dana Whitfield · Claim LPD-26-031477 · DOL 03/14/2026", "Tom Reyes · Claim PIP-7781-26 · DOL 03/14/2026"], answer: 1, explanation: "The claim number is Keystone's, the insured is Mercer, and the DOL is 03/14/2026 (the intake's 03/15 is wrong)." },
            { type: "multi", prompt: "Which liability facts go in, from the police report? Select all that apply.", options: ["Stopped at a red light at Oak St & 5th Ave", "Mercer: \"I looked down at my phone for a second\"", "Mercer cited for Following Too Closely", "Mercer was probably texting his girlfriend", "Keystone accepted liability 04/02/2026"], answer: [0, 1, 2, 4], explanation: "Use what the report and the carrier's own letter say. Speculation weakens a letter built on the record." },
            { type: "one", prompt: "Which exhibits support liability?", options: ["Exhibits A and B: police report and photos", "Exhibit C: medical summary", "Exhibit F: wages", "None needed: Keystone accepted liability"], answer: 0, explanation: "Cite the police report (A) and photos (B) even with liability accepted: the letter stands on its own." },
          ],
          note: "Draft the liability paragraph of the demand, with its exhibit cites." },

        { id: "d4a2", title: "Damages that tie out", minutes: 15,
          brief: "Build the damages section's numbers from your itemization, Dr. Patel's MMI note and the wage verification. Every number has to tie out.",
          exhibits: [doc("DW25"), doc("DW14", 6), doc("DW26")],
          tasks: [
            { type: "num", prompt: "Past medical specials (billed, related only):", answer: 19516.4, unit: "$", explanation: "From Day 3's itemization: $19,516.40." },
            { type: "num", prompt: "Future medical (WHITFIELD 0057):", answer: 7800, unit: "$", explanation: "Up to 2 ESIs × $3,900.00 = $7,800.00." },
            { type: "num", prompt: "Lost wages:", answer: 3136, unit: "$", explanation: "14 workdays × $224.00 = $3,136.00 (Lakeside USD verification)." },
            { type: "num", prompt: "Total economic damages:", answer: 30452.4, unit: "$", explanation: "$19,516.40 + $7,800.00 + $3,136.00 = $30,452.40." },
            { type: "multi", prompt: "Which non-economic examples come from the signed impact statement? Select all that apply.", options: ["Couldn't lift her 3-year-old son for about six weeks", "Couldn't turn her head to check her blind spot", "Stopped her Saturday 5K runs", "Still wakes at night with neck pain", "Lost her job at the school"], answer: [0, 1, 2, 3], explanation: "All four are in her own words. She returned to work 04/03; she didn't lose her job." },
          ],
          note: "Draft the damages section of the demand: economic damages in a table that ties out, then the non-economic harm in her words." },

        { id: "d4a3", title: "The prior injury and the gap, truthfully", minutes: 10,
          brief: "10:15 AM. A chat from Marcus while you're drafting.",
          exhibits: [mail("💬 10:15 AM · Marcus Webb", "Hey, tip from me: in the demand just say she \"never had neck or back problems before the crash.\" Adjusters hate prior-injury stuff. Cleaner that way."), doc("DW11"), doc("DW14", 4)],
          tasks: [
            { type: "one", comm: true, prompt: "How do you answer Marcus?", options: ["\"I can't write that. Harbor Spine treated her low back in Jan 2025 (0010–0011). I'll address it truthfully: resolved, different body part, Dr. Patel 0055.\"", "\"Good idea, I'll use that.\"", "Leave the prior injury out, and say nothing", "\"Let's say she had minor neck issues before.\""], answer: 0, explanation: "Never misstate the record. The carrier already has the records; addressing the prior head-on with the cites is what protects the claim." },
            { type: "order", prompt: "Order the gap paragraph the way an adjuster can't argue with it.", items: ["State the gap plainly: 05/14 to 06/26/2026, 43 days", "Why she stopped: her childcare arrangement ended (0038)", "Symptoms continued and worsened (0060)", "The plan was already in place: Dr. Patel's referral to pain management (0059)", "The ESI then took her pain from 6/10 to 2/10 (0064–0066)"], explanation: "Own the fact first, then the reason, then the record showing the injury never went away and the care plan continued." },
          ],
          note: "Draft the demand's paragraph on the 2025 low back strain and the 43-day gap, with the Bates cites." },

        { id: "d4a4", title: "Draft the demand letter", minutes: 50,
          brief: "Put it together on the LSH structure: heading, liability, injuries and treatment in date order with exhibit and Bates cites, damages, the prior and the gap, the demand and the deadline, the attorney's signature block, and the exhibit list A–G. Due to Attorney Bennett by 2:00 PM. She marks it up when you submit.",
          exhibits: [{ label: "📐 LSH demand structure", content: "1. Heading: adjuster, carrier, insured, claim no., client, date of loss\n2. Liability (Exhibits A, B)\n3. Injuries and treatment, in date order (Exhibits C, E, with Bates cites)\n4. Prior history and gaps, addressed truthfully\n5. Damages: past medical (Exhibit D), future medical, lost wages (Exhibit F), non-economic (Exhibit G)\n6. The demand: amount and time to respond\n7. Signature: Attorney Bennett\n8. Exhibit list A–G" }, doc("DW26")],
          tasks: [
            { type: "tool", tool: "demand", prompt: "Write the demand letter.", explanation: "Checked for the heading facts, liability, provider's words, the 0055 and 0057 cites, the damages tying out, the prior and gap addressed truthfully, $85,000.00 / 30 days and exhibits A–G." },
          ],
          product: "demand",
          note: "Your demand letter above is what the AI Grader reads." },

        { id: "d4a5", title: "Client call: \"Is my story in it?\"", minutes: 8,
          brief: "3:10 PM. The client calls about the demand.",
          exhibits: [doc("DW26")],
          tasks: [
            { type: "call", comm: true, who: "dana", steps: [
              { say: "Hi, Dana Whitfield, DOB 06/11/1991. Marcus said the demand goes out today? Did you put in that I can't run anymore and that I couldn't pick up my son?",
                opts: [{ t: "\"Yes, the demand uses your signed impact statement: not lifting your son for six weeks, not checking your blind spot, stopping your Saturday 5Ks, and waking up at night. Attorney Bennett reviews it before it goes out.\"", s: 100, why: "Accurate, specific, and it tells her the attorney reviews it." }, { t: "\"I'll read you the whole letter now.\"", s: 30, why: "Drafts aren't read to clients before the attorney approves them." }, { t: "\"We don't really include that kind of thing.\"", s: 0, why: "It's untrue. Non-economic harm is part of the demand." }] },
              { say: "How much are you asking for?",
                opts: [{ t: "\"Attorney Bennett will walk you through the demand amount and what it means. I'll ask her to call you today.\"", s: 100, why: "The amount and its meaning come from the attorney, who can explain it isn't a valuation." }, { t: "\"$85,000. You should get close to that.\"", s: 0, why: "That sets a false expectation, and only the attorney discusses numbers with the client." }] },
            ], explanation: "Confirm what's in the letter from her own statement, and leave the numbers to the attorney." },
          ],
          note: "Write the call log." },
      ] },

    /* ==================== DAY 5 ==================== */
    { day: 5, date: "Thursday 11/05/2026", title: "The packet and the response", icon: "📦", theme: "Packet, response & pressure",
      lab: "Day 5 · four weeks later: Keystone answers",
      activities: [
        { id: "d5a1", title: "Keystone's letters arrive", minutes: 10,
          brief: "8:30 AM. The mail scan drops two Keystone letters dated 11/04/2026 into 05 Received after the demand. Attorney Bennett: \"I decide the counter, and what we do about their prior-records request.\"",
          exhibits: [doc("DW29"), doc("DW30")],
          tasks: [
            { type: "tool", tool: "fileroom", docs: ["DW29", "DW30"], prompt: "File and rename both letters.", explanation: "Both go in 08 Correspondence, named 2026-11-04 Keystone Mutual – …" },
            { type: "multi", prompt: "Which decisions are Attorney Bennett's alone? Select all that apply.", options: ["Whether to accept $18,500.00 or counter", "The scope of the 5-year prior-records request", "Which record cites answer each argument", "Whether to sign an authorization for Keystone"], answer: [0, 1, 3], explanation: "Offers, counters and what records or authorizations go to the carrier are legal decisions. Finding the record cites is your work." },
          ],
          note: "Write the note to Attorney Bennett summarizing Keystone's response: the offer, its deadline, the five arguments and the records request." },

        { id: "d5a2", title: "The exhibit index", minutes: 15,
          brief: "Finish the exhibit index for the packet in the LSH standard order, with ranges and page counts. No duplicates, nothing unrelated.",
          exhibits: [{ label: "📁 What goes in the packet", content: "Medical summary and chronology · Police report LPD-26-031477 · Lakeside USD wage verification · Scene and vehicle photos · Itemized medical specials · Client impact statement · Medical records WHITFIELD 0001–0066 and the bills, by provider in date order" }],
          tasks: [
            { type: "tool", tool: "exhibits", prompt: "Order the exhibits A–G and give Exhibit E's range.", explanation: "A police report · B photos · C summary and chronology · D itemized specials · E records WHITFIELD 0001–0066 then the bills · F wages · G impact statement." },
          ],
          note: "Write the packet cover note: the exhibit list with ranges and page counts, and confirm nothing duplicate or unrelated is in it." },

        { id: "d5a3", title: "Reply points to Keystone's five arguments", minutes: 40,
          brief: "Draft the reply points for Attorney Bennett: answer each of Keystone's five arguments from the record, with cites, then list what's hers to decide.",
          exhibits: [doc("DW29"), doc("DW12", 0, 4), doc("DW15", 0, 2, 3), doc("DW14", 4, 6, 8), doc("DW11")],
          tasks: [
            { type: "tool", tool: "reply", prompt: "Answer each argument, then the items for Attorney Bennett.", explanation: "Checked for the cites on each argument (0038/0060, 0055, 0012–0015/0038, the attorney's legal question, 0057 and 6/10 → 2/10), and no counter of your own." },
          ],
          product: "reply",
          note: "Your reply draft above is what the AI Grader reads." },

        { id: "d5a4", title: "Adjuster call: \"Take it today\"", minutes: 10,
          brief: "10:50 AM. Tom Reyes calls your line directly.",
          exhibits: [doc("DW29")],
          tasks: [
            { type: "call", comm: true, who: "reyes", steps: [
              { say: "Tom Reyes, Keystone. Look, $18,500 is fair for a soft-tissue case with a gap. I can maybe find another two grand if you tell me today you'll take it. What's your client's bottom line?",
                opts: [{ t: "\"I'm not able to discuss settlement. Attorney Bennett has your 11/04 letter and will respond. I'll tell her you called today and mentioned possible movement.\"", s: 100, why: "No negotiation, no client information, and the call is routed and documented." }, { t: "\"She'd probably take $40,000.\"", s: 0, why: "Never disclose a client's position. That's the attorney's job." }, { t: "\"$20,500 sounds close, let me ask her.\"", s: 10, why: "Only the attorney negotiates, and engaging on numbers implies authority." }] },
              { say: "And send me those five years of prior records by Friday, or we'll close the file.",
                opts: [{ t: "\"I'll pass the request and the Friday date to Attorney Bennett. She'll respond on the scope.\"", s: 100, why: "The scope of a records request is a legal call." }, { t: "\"Sure, I'll send everything we have and a signed authorization.\"", s: 0, why: "That's a broad release of the client's history without the attorney's decision." }] },
              { say: "Between us, it's a soft-tissue case. You know that, right?",
                opts: [{ t: "\"The record speaks for itself: Dr. Patel diagnosed a C5-6 disc protrusion with right C6 radiculopathy. Attorney Bennett will be in touch.\"", s: 100, why: "Professional, factual, and it doesn't negotiate." }, { t: "\"Yeah, honestly it's not a big case.\"", s: 0, why: "Never undercut your client to the adjuster." }] },
            ], explanation: "No numbers, no client positions, no records without the attorney, and document every word." },
          ],
          note: "Write the call log and the urgent note to Attorney Bennett." },

        { id: "d5a5", title: "Client call: \"Should I take it?\"", minutes: 8,
          brief: "1:20 PM. The client calls. She's seen the offer.",
          exhibits: [doc("DW29", 1)],
          tasks: [
            { type: "call", comm: true, who: "dana", steps: [
              { say: "It's Dana, DOB 06/11/1991. I got a letter copy that says they offered $18,500? Should I take it? I really need the money.",
                opts: [{ t: "\"I hear you, and I'm sorry it's stressful. Whether to accept is your decision, with Attorney Bennett's advice. I can't advise you on it, but I'll have her call you today. Is this number best?\"", s: 100, why: "Empathy, no advice, a concrete callback from the attorney." }, { t: "\"No, that's way too low. Hold out.\"", s: 0, why: "That's legal advice. Only the attorney advises on offers." }, { t: "\"If you need the money, it's probably smart to take it.\"", s: 0, why: "That's legal advice, and it could harm the client." }] },
              { say: "They also want five years of my medical records. Do I have to give them that?",
                opts: [{ t: "\"Attorney Bennett is deciding how to respond to that request. Please don't send anything to Keystone yourself. She'll explain it when she calls.\"", s: 100, why: "Protect the client and keep the decision with the attorney." }, { t: "\"Yes, you have to.\"", s: 0, why: "That's legal advice, and wrong for a request the attorney hasn't answered." }] },
            ], explanation: "Acknowledge, give no advice, and get the attorney on the phone with her today." },
          ],
          note: "Write the call log and the callback request to Attorney Bennett." },
      ] },
  ];

  g.MDLAB = { caseFile, role, DAYS, attorney: "Attorney Bennett" };
})(globalThis);
