# Code map — LSH Nexus

An inventory of every code file in this repository: what each one is for, at a glance.
Produced by the October 2026 full-repo audit (nine area reviews plus adversarial verification).
Line counts are refreshed by the weekly code inventory and are current as of 2026-12-29; the
descriptions are from the audit and are not re-verified by that refresh (rows added on 2026-12-17 and 2026-12-28 take theirs from each file's own header comment). The living feature docs are README.md and SIMULATORS.md —
this map answers "what is this file?", those answer "how does the feature work?".

## Public entry pages

The landing page, sign-in, registration, claim and referral pages, and their shared chrome.

| File | Lines | What it is |
|---|---|---|
| `_redirects` | 29 | Cloudflare Pages redirects: keeps repo files (wrangler.toml, *.md, topics_seed.sql, .github/, functions/) off the published site, forwards old KB URLs through /api/launch?tool=kb SSO (kb target exists in functions/api/launch.js), and bridges retired /bridge.html to /programs.html. |
| `auth.css` | 423 | Shared chrome of the two sign-in pages (split card, visual panel, form styles), extracted from the byte-identical blocks trainee-login.html and admin-login.html carried; registration.html keeps its own tuned variant. Also the 👁 LSH Staff sign-in's look (data-role="staff": navy into orange, .staff-note). |
| `admin-login.html` | 115 | Admin sign-in page; during a site-wide lock portal.js swaps the login form for the Master-Account unlock form (admin-unlock-content); loads show-password.js. Links to the Trainee and the 👁 LSH Staff sign-ins. |
| `index.html` | 1127 | Public landing page: hero, team org chart, about/mission/values, FAQ, footer, the nav's 🧭 Blueprint menu (the Platform Blueprint, plus every program's and tool's own deck for a signed-in admin), plus the 'Got a referral?' modal that posts multipart form data to /api/referrals. The nav's Staff pill opens the 👁 LSH Staff sign-in. |
| `referrals.html` | 167 | Admin-only referrals manager over /api/referrals: list/filter/search, status + admin note (PATCH), CV download (?cv=id), CSV export with formula-injection quoting, delete. |
| `registration.html` | 114 | New-account request form (Trainee/Admin) handled by portal.js submitRegistration() → POST /api/register; lock-aware via AUTH_PAGE_TYPE='registration'. |
| `show-password.js` | 37 | Injects a Show/Hide toggle into every password input, including ones added later, via a MutationObserver; loaded only by admin-login.html (per its own 'admin pages' comment). |
| `styles.css` | 642 | Shared app-shell stylesheet for core.html (sidebar, classification bar, modals, Master Control, lock/pause/alert overlays, toasts, auth gate); also loaded by the auth pages, which deliberately override its body height:100vh/overflow:hidden. |
| `theme.css` | 725 | The standard page style, loaded last on every page: the navy/orange gradients, the shared photo backdrop (now the default `body` background — `--portal-photo`/`--portal-wash`/`--portal-base` per page, `.portal-bg-dark` for white-copy pages, `--portal-photo: none` to opt out) and the translucent card surfaces that let it read through. See "The standard page style" in README.md. |
| `trainee-login.html` | 90 | Trainee sign-in page; wires portal.js attemptLogin() with currentPortalMode='Trainee' and is lock-aware via AUTH_PAGE_TYPE='trainee-login'. Links to the Admin and the 👁 LSH Staff sign-ins. |
| `staff-login.html` | 110 | 👁 The LSH Staff sign-in: the shared sign-in card (auth.css, data-role="staff"), portal.js attemptLogin() with currentPortalMode='Staff' (only an account ticked Staff; it lands on /core.html), the Google step, lock-aware (AUTH_PAGE_TYPE='staff-login'). |

## Portal pages and shared scripts

The signed-in portal: LSH Academy Index, dashboard, progress, attendance, orientation, simulators hub, and the shared runtime scripts.

| File | Lines | What it is |
|---|---|---|
| `app.js` | 3370 | Core dashboard script: session/heartbeat, view switching, Master Control (users, registrations, logs, monitoring, program access; the 🧑‍💼 Staff checkbox in Edit and its Staff tag in Users and Program Access), activities/lectures/submissions CRUD, grading, PDF reports, leaderboard/progress, toasts, celebration. A 👁 staff-view session gets the admin layout (applySessionUI) and Master Control's panels without the account list (openAdminDashboard); staff-view.js trims it. |
| `attendance.html` | 390 | The one place attendance is taken — admin attendance per program/batch/day: debounced autosave with retry, batch summaries, CSV export, Google Sheet sync setup helper. The courses' own Admin → 🕘 Attendance tabs were removed in favour of this page. Also the 👁 staff view, read-only (staff-view.js). |
| `core.html` | 1190 | Admin dashboard (CM Training workspace + Master Control): sidebars, views, modals, overlays (pause/alert/lock), deck/lecture viewer panes, hash deep links into Master Control tabs. Also the 👁 staff view (a staffView session; staff-view.js). |
| `blueprint.html` | 353 | Platform Blueprint: the two tracks, with the deck itself drawn by `lsh-blueprint.js` (the shared Blueprint engine) — the former Platform Orientation. |
| `orientation.html` | 15 | Stub pointing the old Orientation URL at /blueprint.html. |
| `system.html` | 195 | System Management page (admin): the control room, one engineered card per function under section pills. |
| `control-room.css` | 207 | The control-room design shared by System Management and the admin pages its cards open (core.html's Master Control, referrals.html, progress.html, /api/ai-usage, /api/admin-password-check): section pills, engineered cards, blue-gold framed panels, the admin bar wrapping on a phone. |
| `mc-directory.js` | 190 | Master Control 🧭 Dashboard & Directory (core.html): every admin feature in one grouped table with live status, Open and ⓘ How to use pop-outs; adds the same How to use bar to every panel. |
| `flashcards.html` | 128 | 🃏 Flash Cards Daily Digest (the full page; LSH Academy Index opens today's card from its floating 📬 button): one card a day from Rules, Trivia, Terminologies, Process and FAQs decks; signed-in only. |
| `client-matching/index.html` | 109 | 🎙 Client Matching Essentials Track (Beyond-Legal Skills card): the "Preparing for a Client" deck, one slide at a time with its text (`slides-data.js`, `slides/NN.webp`); signed-in only, slides included. |
| `client-matching/questions.html` | 96 | 🎙 The track's Interview Questions tab: common client interview questions by legal role, with talking points and a sample answer (`questions-data.js`). |
| `client-matching/mock.html` | 38 | 🎙 The track's Mock Interview tab (`mock.js`, `mock.css`): one AI client or a panel of three, voice or typing, then scored feedback; only the score and summary are saved (`/api/sim-results`). |
| `ai-proficiency/index.html` | 120 | 🤖 AI Proficiency Training (Beyond-Legal Skills card): the "AI Proficiency and Mastery" deck in ten training days (a day picker), one slide at a time (`slides-data.js`, `slides/NNN.webp`; a knowledge check's answer is `NNN-answer.webp`); signed-in only, slides included. |
| `tracks/website/index.html` | 56 | 🌐 Website Management Track (Beyond-Legal Skills card): the 3-day course, 83 slides (`slides.js`), in the standard track design; signed-in only. No trainer notes or practice answer keys: the repository is public. |
| `tracks/social/index.html` | 56 | 📣 Social Media Management Track (Beyond-Legal Skills card): the 5-day course, 101 slides, built the same way. |
| `tracks/track.js` | 140 | Draws both `tracks/` courses: the dashboard of day cards and the one-screen lesson player (each slide as wide as the window, its words sized to fit), the Slide Map, knowledge check answers on Show answer. The page's look is `track.css`; the slides' is `deck.css` + `slide.css`. |
| `portal-nav.js` | 311 | Shared nav: PortalNav.html/adminHtml top bars, System Management menu, trainee-view switch, logout, injected styles, floating Back-button safety net. PortalNav.staffSession/staffHtml: the 👁 staff view's own read-only top bar (adminHtml hands over to it); the trainee bar's 👁 Staff view pill for that session. |
| `lsh-no-copy.js` | 235 | 🛡 Shared with every LSH course (same file in each repo): off until `lshNoCopy.setUser({ role, name })`; for a trainee a watermark with their name and the date, no copy/cut/right-click/drag/select outside form fields (the course's own draggable="true" drag-and-drop still works), no print/Save/View Source, Print Screen and visible screenshot shortcuts blank the page. The watermark also sits in an open `<dialog>` and the full-screen element, the guard reaches same-origin iframes, and `lshNoCopy.printOwn()` lets a trainee print their own record (watermark and all) from that page's Print button. |
| `lsh-no-copy-wire.js` | 41 | Turns lsh-no-copy.js on for a signed-in Trainee on the trainee pages (programs, flashcards, blueprint, simulators, devbox, core.html; not on survey.html, which is answered without a name): follows the tab's `LSH_SESSION_V1` (sign-in, /api/me restore, Log Out); an Admin, also viewing as trainee, and a visitor stay unrestricted. A 👁 staff-view session on core.html reads like a trainer's there (no watermark). |
| `staff-view.js` | 103 | 👁 The staff view on core.html, progress.html and attendance.html (a session with staffView): the "Staff view (read-only)" badge; Master Control keeps Grades & Progress, Attendance and Online & Activity; Archive / Restore / Save to Drive, attendance boxes, Server Logs and every other write control hidden or turned off, their functions a polite refusal. The server is the boundary (requireSession allowStaffRead). |
| `portal.js` | 1101 | Public-portal runtime: registration/login, password validation, input filters, sound engine, full-screen alert, site lock/pause UI, pings, and the consolidated /api/live poller. attemptLogin keeps staffView from /api/login and lands a Staff sign-in on /core.html. |
| `programs.html` | 1171 | LSH Academy Index: grouped program cards with access request/approve flow, SSO launch wake-up, admin queue, client-side certificate PDF; 🤖 AI Proficiency Training opens `ai-proficiency/` (`PORTAL_TRACKS`); the 📬 Daily Digest popup (`openDailyDigest`). |
| `progress.html` | 151 | Admin Trainee Progress & Feedback shell: admin gate, styles and hero; all rendering lives in progress-records.js. Also the 👁 staff view, read-only (staff-view.js). |
| `staff-report.html` | 157 | 🎓 Admin-only Staff CLE completion report over /api/staff-report: status, progress, score and completion date per person per staff course; filters, CSV (formula-injection quoting), print. Linked from the Staff CLE Index for admins. |
| `staff-report-email.gs` | 119 | 🎓 Google Apps Script: emails the Staff CLE completion report every Monday to the Google account that runs it (start / stop); buildEmail() is plain JavaScript. Admins only (middleware). |
| `survey.html` | 72 | 📝 Training Survey (trainee bar, System Management): TrainerPulse's survey framed in a Portal page, with the trainee's batch in its address; sizes the frame and scrolls to what the survey asks for. Signed-in only; nothing is saved on the Portal. |
| `nexus-tour.html` | 129 | 🎬 Nexus Navigation Tour (a text link above the tools on LSH Academy Index): the orientation video with chapters and captions, from `tour/`; signed-in only. |
| `client-matching/slides-data.js` | 46 | 🎙 The Client Matching Essentials deck's words: each slide's title and paragraphs, in the order of `slides/NN.webp`, and where each section starts (`window.LSH_CLIENT_MATCHING`). To change a slide, replace its picture and its text here. |
| `ai-proficiency/slides-data.js` | 210 | 🤖 The AI Proficiency deck's words: each slide's title, paragraphs and (knowledge checks) answer, and the ten days (`window.LSH_AI_PROFICIENCY`). No speaker notes or practice answer keys: the repository is public. |
| `simulators.html` | 301 | LSH Elev8 hub: card grid from the SIMULATORS array plus recent results table (admin sees all trainees). |
| `batch-picker.js` | 55 | Master Control → Program Access & Accounts: each trainee list shows a Batch dropdown and one batch at a time, instead of every batch's table stacked. |
| `google-gate.js` | 73 | The @legalsupporthelp.com Google step on the two sign-in pages (trainee-login.html, admin-login.html); its config comes from /api/auth-config. |
| `grades-report.js` | 168 | Master Control → Grading & Progress → Grades Report: one consolidated report of every grader's scores, across every program. |
| `holiday.js` | 75 | A temporary Christmas look for every Portal page: falling snow, a garland along the top, stockings in the footer. |
| `lsh-refresh.js` | 57 | Loaded by every program site from the Portal's address: asks /api/refresh-signal every 30 s and reloads the program after an admin's "Refresh everyone's Portal and programs". Other repos use it: keep its URL. |
| `name-fit.js` | 51 | Keeps every track's whole name on one line on LSH Academy Index's cards. |
| `online-activity.js` | 32 | Master Control's one 🛰 Online & Activity entry (Who's Online and Activity Logs). |
| `online-now.js` | 88 | Who's online (admins, on the LSH Academy Index): a count pill and a panel of trainers and trainees by batch. |
| `people-access.js` | 79 | Master Control's one 👥 People & Access entry (Log-in Approvals, Program Access & Requests, Users & Accounts). |
| `pw-check.js` | 28 | Master Control → Site Lock & Admin Password: asks every platform whether it accepts the admin password (/api/admin-password-check). |
| `records-pdf.js` | 154 | A revoked trainee's record as a PDF ("<First Last> - <Batch>.pdf"), made in the browser for the Drive archive (app.js revokeUser). |
| `refresh-all.js` | 40 | Master Control's "Refresh everyone's Portal and programs" button: every open Portal page reloads within about 20 s. |
| `tool-tips.js` | 61 | Hover cards for LSH Academy Index's tool banners (LSH Atlas, LSH Elev8, LSH CommX, LSH CaseWorX). |

## Data and deck scripts

Standalone data/deck modules and repo-level config.

| File | Lines | What it is |
|---|---|---|
| `README.md` | 448 | Full operator/developer documentation: SSO sign-in, email replies, simulators, referrals, orientation, admin bar, KB, LSH CommX, attendance (+Google Sheet), progress & feedback, Drive archiving, request budget, CI checks and uptime. |
| `COURSE-PROGRAMS.md` | 130 | What every training program must do to work with the Portal (keys, the program list, access:blocked, tickets): the checklist and the Worker code to copy. |
| `SIMULATORS.md` | 133 | Sim ownership/status table for parallel Claude chats, plus shared conventions (sim.js session handling, AI gateway, styles, navigation rules, smoke-test registration). |
| `attendance-sync.gs` | 236 | Google Apps Script pasted into the attendance spreadsheet: two-way sync between the 'Platform Attendance' tab and /api/attendance-feed (15-minute pull, installable on-edit push of Training/Time In/Time Out/Status/Notes). |
| `lsh-blueprint.js` | 519 | Shared LSH Blueprint slide-deck engine (trainee/trainer/admin decks from window.LSH_BLUEPRINT), with keyboard nav, screenshot zoom, auto-fit scaling, and a jsPDF-based real-text PDF export. |
| `progress-records.js` | 526 | Browser script for /progress.html: admin Trainee Progress & Feedback — per-program tabs, batch-grouped trainee table with detail rows, archived batches (open/restore/Save to Drive), trainee feedback pane, CSV exports, all against /api/program-progress. |
| `topics_seed.sql` | 33 | Seed INSERT for the D1 `topics` table: 23 training/reference topic keys with display names and sort_order. |
| `wrangler.toml` | 36 | Cloudflare Pages config: output dir = repo root, two D1 bindings (DB, TRAINING_DB) and the read-only COURSE_KV namespace for course progress, and Workers AI (`AI`) for the Mock Interview's voices. |
| `flashcards-data.js` | 76 | The Flash Cards decks and the day's pick, shared by flashcards.html and the Daily Digest popup on programs.html. |
| `daily-digest-float.js` | 117 | 📬 Daily Digest on LSH Academy Index: a floating button for signed-in users that opens today's card (programs.html `openDailyDigest`); drag it anywhere (mouse or touch), kept inside the window, its spot remembered per browser (localStorage `lsh-dd-pos`). |
| `tour-footer.js` | 28 | 🎬 Moves the Nexus Navigation Tour link (programs.html `.idx-tour`) into the footer, just left of the 📬 Daily Digest pill; the link waits hidden until the footer is there. |
| `reports/nexus-tour-video/scenes.js` | 94 | The Nexus Navigation Tour's script: each sentence, its screen and what it points at. |
| `reports/nexus-tour-video/capture.js` | 127 | Photographs the tour's screens with a made-up trainee (Playwright); not part of the site. |
| `reports/nexus-tour-video/build.py` | 154 | Films and captions the tour into `tour/`, timed to a trainer's recording (or to a synthetic voice), with music; run by hand. |
| `reports/nexus-tour-video/cues.json` | 75 | Where each line of the tour starts and ends in the recording, in seconds. |
| `reports/nexus-tour-video/VOICEOVER_SCRIPT.md` | 117 | The tour's voice-over, as the trainer reads it: each line with its time in the video. |
| `reports/nexus-tour-video/align_voiceover.py` | 84 | Lays a trainer's recording of the voice-over on the tour, each line as its screen appears; run by hand. |
| `reports/blueprint-video/build.js` | 158 | Builds the LSH Nexus blueprint video by hand (Playwright frames + ffmpeg); not part of the site. |
| `reports/blueprint-video/scenes.js` | 234 | The blueprint video's scenes: title, points, mock screen and voice-over each. |

## Google Calendar Sim

The Google Calendar look-alike, its data, the trainer review and the trainee evaluations.

| File | Lines | What it is |
|---|---|---|
| `simulators/cal-scorecard.js` | 147 | The CALENDAR MANAGEMENT MOCK CALL scorecard: the 7 weighted metrics, sheet and form HTML, read/validate and live weighted average; window.CalScorecard + CommonJS export for the server-side metric check. |
| `simulators/eval-report.js` | 64 | Shared EvalReport module: renders a finalized calendar evaluation as HTML and as a jsPDF download, plus shared esc/when/css used by my-evaluations.html and the simulator's panel. |
| `simulators/gcal-data.js` | 471 | Per-track data: the attorney's/executive's weekly schedule rows, Google colors, calendars, holidays, caller requests, rules, request types and GCAL_CFG for standard/cm/ea tracks. |
| `simulators/gcal-review.html` | 472 | Trainee Evaluations (trainers): live list of submissions, the submitted calendar week view, automated check, AI review, trainer feedback with autosave, finalize/reopen, and per-track AI-review rules. |
| `simulators/gcal.html` | 395 | The simulator page shell: Google-Calendar-look CSS, hero/intro, script includes (jsPDF, sim.js, eval-report.js, gcal-data.js, cal-scorecard.js, gcal.js). |
| `simulators/gcal.js` | 1863 | The Google Calendar Sim: calendar views, event CRUD/drag, the attorney's rules engine (slotProblems/solve/checkPlan/checkOpen), cloud drafts, submit-for-evaluation, trainer review/live-view modes, and the window.GCAL test API. |
| `simulators/my-evaluations.html` | 133 | The trainee's My Evaluations page: drafts in progress per track, submitted calendars with status polling, and the final report view/PDF via EvalReport. |
| `simulators/trainees-calendars.js` | 96 | The 👥 Your trainees' calendars table on gcal-review.html: everyone with a saved draft or scorecard per track, with View & score links and search; TraineesCalendars.load/repaint API plus the legacy window.csFind shim. |
| `simulators/gcal-activity.js` | 280 | Standard Training's Calendaring Activity: the scoring of the blank calendar (gcal.html?track=activity). |

## Calendaring Sims hub and scheduler

The hub page, the older drag-and-drop scheduler, the call entry page and the shared sim chrome.

| File | Lines | What it is |
|---|---|---|
| `simulators/calendar.html` | 301 | 'Conflicts week' Calendaring simulator: two self-contained scenarios (CM litigation week, EA/PA executive week) rendered as a read/edit week grid; rule-based checkPlan() scoring, Gemini coach feedback via Sim.ai, results via Sim.saveResult. |
| `simulators/call.html` | 19 | Thin redirect stub: forwards to /api/launch?tool=ringchannel&to=calls carrying the query string, so the Call Sim opens on LSH CommX through the Portal's sign-in. |
| `simulators/calsim-core.js` | 195 | Pure data + logic for the drag-and-drop scheduler: TRACKS (standard/litigation/executive), four SCENARIOS (fixed events, weighted tasks with rules), event sanitizer clean(), word-match task pairing, and the automated review() scored out of 100 (PASS 80). Node-loadable (module.exports) for tests. |
| `simulators/calsim.html` | 178 | Calendaring Sims hub page: cards for the three Google Calendar tracks (standard/cm/ea), mock-call links via call.html, trainee review summaries, and the admin ?view=scores view (gsList of gcal submissions + the legacy drag-and-drop scheduler scores via calsim.js). |
| `simulators/calsim.js` | 506 | The earlier drag-and-drop weekly scheduler (Google Calendar style): trainee grid editor with pointer/keyboard drag, autosave to /api/calsim, automated review via FTCalCore, submissions, and the trainer's per-submission feedback UI (FTCalAdmin). Only used from calsim.html?view=scores now (per the page's own comment). |
| `simulators/legal-sim.css` | 160 | Shared styles for the legal-work simulators: common form/tab primitives (lx-/dk-), Docket System, Medical Records Requests and Court E-Filing sections. Linked only by docket.html, records.html and efiling.html. |
| `simulators/sim.css` | 54 | Shared simulator look: tokens, top bar, hero, cards, buttons, chips, tables, score pills, the 'who's practicing' dialog, and phone-width rules. |
| `simulators/sim.js` | 205 | Shared simulator helpers (global Sim object): esc, session restore/heartbeat re-seed (restore, fetchRetry), 'who's practicing' identity (who/setWho/fromQuery/claim with LSH_SIM_USER browser hand-off), topbar, Gemini proxy Sim.ai, and result saving (saveResult/results). |

## Office simulators

Docket, e-filing, records, email simulators and their data.

| File | Lines | What it is |
|---|---|---|
| `simulators/cm-case.js` | 6 | Sets window.CM_CASE_SUMMARY, the John Doe v. Apex case snapshot shown as a collapsible case file in email-replies.html for caseFile scenarios. |
| `simulators/docket-data.js` | 149 | Docket data: DK_ATTORNEYS, DK_ENTRY_TYPES, 7 cases (harlow, doe + 5 prototype cases) and 2 docketing assignments (federal Harlow, CM John Doe). |
| `simulators/docket.html` | 37 | Shell page for the Docket System simulator; loads sim shell plus legal-rules.js, docket-data.js, docket.js. |
| `simulators/docket.js` | 293 | Docket System simulator: docketing inbox with graded assignments, federal-style court records, firm calendar with .ics export, CSV export, and a rules-based deadline calculator (locked until the assignment is checked); state in localStorage (LSH_DOCKET_V1). |
| `simulators/efiling-data.js` | 50 | E-Filing scenario data: EF_LIMIT_MB (35), attachment types, and 3 scenarios (federal opposition, state amended complaint, state new case) with document folders carrying the planted defects. |
| `simulators/efiling.html` | 58 | Shell page for the Court E-Filing simulator; loads sim shell + efiling-data.js + efiling.js. |
| `simulators/efiling.js` | 331 | Court E-Filing simulator: federal CM/ECF-style and state EFSP-style wizards, a filing folder with inspect/fix tools (OCR, /s/, COS, redaction, split, unlock), fee/payment steps, grading, NEF/envelope receipts and clerk review; state in localStorage (LSH_EFILING_V1). |
| `simulators/email-packs.js` | 310 | Built-in Email Workspace packs: EMAIL_PACKS.cm (Case Management, 10 emails) and EMAIL_PACKS.ea (EA/PA, 10 emails), each with labels, decisions, one+ phishing emails with redFlags. |
| `simulators/email-replies.html` | 261 | Self-contained Email Replies simulator (all JS inline): one scenario email at a time from reply-packs/emails.json, answered on the page or delivered to the trainee's real inbox via /api/email-practice (Postmark, polled by token), with an AI-scored debrief per reply. |
| `simulators/email.html` | 190 | Shell page for the Email Workspace simulator with a large inline Gmail-look stylesheet; loads sim shell + email-packs.js + email.js. |
| `simulators/email.js` | 442 | Email Workspace: Gmail-style inbox with folders, nested labels, keyboard shortcuts, one-decision-per-email triage, phishing traps (link click / sensitive reply = instant fail), AI-generated inboxes for any program, and 4-part grading (filing, security, triage, AI-graded replies); per-person localStorage key. |
| `devbox/index.html` | 127 | LSH Devbox page shell: the Portal scripts, sim.js, then the lab's own files. |
| `devbox/data.js` | 146 | The lab's practice areas (stages, forms, deadline chains) and eleven fictional matters; window.CMS_DATA. |
| `devbox/files.js` | 426 | The lab's mock case files, every document written out; window.CMS_FILES. |
| `devbox/history.js` | 384 | Thirteen more matters with their documents, the history of the first eleven, older finished work for the clinic, Reach, Ticket, Intake and eFile, and how saved work gets it once; window.CMS_HISTORY. |
| `devbox/injury-cases.js` | 97 | Eight more made-up injury cases, for the replicas of injury-only systems; window.CMS_PI. |
| `devbox/lab.js` | 424 | The lab: state per username, shared blocks, seven of the eighteen replicas, practice checks and the score. |
| `devbox/path.js` | 81 | The client paths: the engine (the bar, the start row, the pages, starting over) and the injury path, twelve steps with one invented client through Nexus Intake, Injury, Request and Recovery. |
| `devbox/path-family.js` | 38 | The family law client path: twelve steps with a second invented client through Nexus Intake, Connect, Books and eFile. |
| `devbox/path-mass.js` | 56 | The mass tort client path: twelve steps with an invented claimant through Nexus Qualify, Track, Retrieve and Fact, and her papers. |
| `devbox/nexus-claim.js` | 208 | Nexus Claim, the replica after SmartAdvocate: the frame, the case menu, the grids and the firm-wide pages; adds itself through window.CMS_ADD. |
| `devbox/nexus-demo.js` | 295 | Nexus Claim set up like LSH's own demos: tasks, notes, documents, Meds, contact cards, letters, email and fax, the Notepad, client folder and Demo steps, and the checks for its practice tasks. |
| `devbox/nexus-claim-data.js` | 67 | Nexus Claim's opening records: the eight made-up injury cases turned into its grids, what the shared matters leave empty, and the Add Insurance window. |
| `devbox/nexus-wizard.js` | 89 | Nexus Claim's Intake Wizard: every section of the real one, a saved draft, and Reject, Review or Retain. |
| `devbox/nexus-books.js` | 167 | Nexus Books, the replica after QuickBooks Online: a real double-entry ledger with trust safeguards. |
| `devbox/nexus-claim-more.js` | 29 | Nexus Claim's Accounting Beta, Project Details and Admin pages. |
| `devbox/nexus-books-more.js` | 54 | Nexus Books' Rules, Contractors, Mileage, Payment links, Employees, Payroll, Sales tax and Upload transactions, on the same ledger. |
| `devbox/nexus-manage.js` | 82 | Nexus Manage, the replica after Clio Manage: phone logs, trust requests, bills from draft to paid. |
| `devbox/nexus-docket.js` | 100 | Nexus Docket, the replica after CloudLex: Matter Manager, Intake Manager and Client Messenger; also draws the month calendar (H.mgrid) nexus-plan.js uses. |
| `devbox/nexus-injury.js` | 258 | Nexus Injury, the replica after CASEpeer: treatment, bills, liens, costs, offers, the settlement worksheet and client trust. |
| `devbox/nexus-firm.js` | 75 | Nexus Injury's firm pages: costs board, client trust, requests, mail, messages, reports and settings. |
| `devbox/nexus-petition.js` | 104 | Nexus Petition, the replica after Docketwise: receipts, priority dates, contacts and Smart Forms in four steps. |
| `devbox/nexus-plan.js` | 101 | Nexus Plan, the replica after Litify: matter plan stages, the activity column, record requests, parties, dashboards and billing rules. |
| `devbox/nexus-intake.js` | 157 | Nexus Intake, the replica after Lawmatics: lead pipeline, conflict check, consultations, intake forms, automations, campaigns, hiring a lead into a matter; H.fit fits it to the window. |
| `devbox/nexus-casedata.js` | 159 | What Nexus Advance and Nexus Classic share (H.CD): the starting records of every matter, value and checklist codes, record forms, sortable grids, calendar, intakes, reports, search. Each keeps its own copy in `m.cd_a` / `m.cd_c`. |
| `devbox/nexus-advance.js` | 109 | Nexus Advance, the replica after Neos: activity feed, checklist, value, negotiation, police, dashboards. |
| `devbox/nexus-classic.js` | 105 | Nexus Classic, the replica after Needles: the ribbon, Today, the case tabs and their record forms. |
| `devbox/nexus-board.js` | 179 | Nexus Board, the replica after Lawcus: boards by practice area, leads, time, invoices, trust requests, automation. What it saves sits in `S.lb` and `m.lb`. |
| `devbox/nexus-pages.js` | 184 | The working pages and dialogs the case management prototypes share: leads, forms, automations, assistant, filings, payments, expenses, settings. |
| `devbox/nexus-looks.js` | 77 | Nexus Stream's screens and Nexus Core's matter dashboard. |
| `devbox/nexus-looks2.js` | 182 | The frame, home, lists, matter pages and pop-up forms of Nexus Connect, Dash, Capture, Flow and Desk. |
| `devbox/nexus-desk.js` | 61 | Nexus Desk's matter list, Matter Type window and timesheet, after LEAP's public pictures. |
| `devbox/nexus-deep.js` | 103 | Screens redrawn from the December 2026 deeper search: Nexus Connect's billing and accounting, Nexus Dash's payments, reports and snapshot, Nexus Capture's insights, Nexus Flow's Steps. |
| `devbox/skins-more.css` | 150 | The look of Nexus Claim, Nexus Books, Nexus Stream, the Nexus Core dashboard, the shared pages and nexus-looks2.js. |
| `devbox/skins-new.css` | 40 | The look of Nexus Manage and Nexus Docket. |
| `devbox/skins-late.css` | 47 | The look of Nexus Petition and Nexus Plan. |
| `devbox/skins-intake.css` | 58 | The look of Nexus Intake, and its one-screen fit on a laptop. |
| `devbox/skins-deep.css` | 23 | The look of the screens in nexus-deep.js. |
| `devbox/skins-cases.css` | 84 | The look of Nexus Advance and Nexus Classic, and what all three share. |
| `devbox/skins-board.css` | 31 | The look of Nexus Board. |
| `devbox/medical.js` | 137 | The medical side: the Medical start group, the one mock clinic (patients, visits, claims, documents) and the blocks its three replicas share. |
| `devbox/medical-med.js` | 193 | Nexus Med, the replica after AdvancedMD. |
| `devbox/medical-chart.js` | 114 | Nexus Chart, the replica after eClinicalWorks. |
| `devbox/medical-care.js` | 117 | Nexus Care, the replica after OpenEMR, with menus that change with the role. |
| `devbox/medical.css` | 104 | The look of the start page groups outside the law firm and of the three medical replicas. |
| `devbox/sites.js` | 25 | The Legal websites and Medical records requests start groups and what their sites share (saved state, option lists, downloads); each site adds itself through window.CMS_SITES. |
| `devbox/sites-records.js` | 199 | Nexus Records, the federal court records site after PACER: case and party search, saved items, receipts, and the court pages with dockets and documents. |
| `devbox/sites-marks.js` | 111 | Nexus Marks, the trademark search after the USPTO's: basic and expert search, filters, tags, exports, summary, status and documents. |
| `devbox/sites-filing.js` | 280 | Nexus Filing, the federal court filing site after CM/ECF: opening a civil case, filing step by step, notices, mailing lists, account e-mail, and the checks for its practice tasks. |
| `devbox/sites-filing.css` | 34 | The look of Nexus Filing. |
| `devbox/sites-efile.js` | 304 | Nexus eFile, the state e-filing site after Tyler's eFile & Serve, set up for California: the six-step envelope, filing history, rejected envelopes, service contacts, and the practice clerk who checks each envelope. |
| `devbox/sites-efile.css` | 45 | The look of Nexus eFile. |
| `devbox/sites-recovery.js` | 295 | Nexus Recovery, the Medicare recovery site after CMS's portal: case listing, case page with its fourteen actions, claims disputes, authorizations, settlement, appeals. |
| `devbox/sites-recovery-data.js` | 141 | Nexus Recovery's nine invented clients, their claims and letters, and the notes in the Medicare client file. |
| `devbox/sites-recovery.css` | 45 | The look of Nexus Recovery. |
| `devbox/sites-request.js` | 153 | Nexus Request, the medical records request site after ChartSwap: provider search, request form, uploads, status folders, cart and downloads. |
| `devbox/sites-retrieve.js` | 158 | Nexus Retrieve, the hospital records site after ChartSwap Insights (Datavant): requests table, four-step request, delivery, letters, invoices and cases. |
| `devbox/sites-medrec.css` | 66 | The look of Nexus Request and Nexus Retrieve. |
| `devbox/sites-folder.js` | 33 | What the five sites below share: the practice client folder, the check of an authorization, and small pieces of a page. |
| `devbox/sites-patient.js` | 95 | Nexus Patient, the patient portal after MyChart: visits, results, messages, Sharing Hub, formal copy of the record, Document Center, share codes. |
| `devbox/sites-order.js` | 95 | Nexus Order, the records service after YoCierge: five-step order, e-Authorization, fee questions, Deep Search, invoices. |
| `devbox/sites-gather.js` | 95 | Nexus Gather, the records and chronology service after Tavrn: cases, requests with their stages, action required, chronologies. |
| `devbox/sites-obtain.js` | 69 | Nexus Obtain, the records service after Ontellus: orders, add-ons, cancellations, medical canvass, Authorization Library. |
| `devbox/sites-sync.js` | 70 | Nexus Sync, the records service after Record Retrieval Solutions' RecordSync.io: dashboard, orders with several locations, saved and flagged orders, invoices. |
| `devbox/sites-portals.css` | 130 | The looks of Nexus Patient, Order, Gather, Obtain and Sync. |
| `devbox/sites-superior.js` | 62 | Nexus Superior, the county court case lookup after the LA court's Civil Case Access: search by case number and the one long case page. |
| `devbox/sites-carrier.js` | 64 | Nexus Carrier, the trucking company lookup after the SAFER Company Snapshot: search by number or name, and the snapshot page. |
| `devbox/sites-courts.css` | 35 | The looks of Nexus Superior and Nexus Carrier, and the practice sheet shown under the lookup sites. |
| `devbox/sites-provider.js` | 62 | Nexus Provider, the provider directory after the NPPES NPI Registry: search, results table and provider page. |
| `devbox/sites-bar.js` | 48 | Nexus Bar, the attorney license lookup after the State Bar of California's: search, sortable results and Attorney Profile. |
| `devbox/sites-zip.js` | 55 | Nexus ZIP, the address check after the USPS's Look Up a ZIP Code: by address, by city and state, and cities by ZIP Code. |
| `devbox/sites-lookup.css` | 38 | The looks of Nexus Provider, Nexus Bar and Nexus ZIP. |
| `devbox/sites.css` | 59 | The look of Nexus Records and Nexus Marks. |
| `devbox/nexus-reach.js` | 187 | Nexus Reach, the client intake replica after HubSpot, in the Business tools start group. What it saves sits in `S.hs`. |
| `devbox/nexus-reach-pages.js` | 109 | Nexus Reach's lists, forms, workflows (they run), dashboards, reports and help desk. |
| `devbox/skins-reach.css` | 68 | The look of Nexus Reach. |
| `devbox/style.css` | 98 | The lab's styles, nested in `#lab`. |
| `devbox/skins.css` | 99 | Seven replicas' own look: colors, menus, toolbars, after the vendors' published screens. |
| `devbox/nexus-ticket.js` | 202 | Nexus Ticket, the help desk replica after Zendesk, in the Client support start group: home, views, tickets, customers, organizations. What it saves sits in `S.zd`. |
| `devbox/nexus-ticket-pages.js` | 48 | Nexus Ticket's knowledge base, reports and Admin Center (macros, triggers, reply targets). |
| `devbox/skins-ticket.css` | 58 | The look of Nexus Ticket. |
| `devbox/work-tools.js` | 59 | The Work management start group and what its tools share: menus, people, mentions, drag and drop, month view, drafts kept through a redraw. Each tool adds itself through window.CMS_WORK; what it saves sits in `S.wk`. |
| `devbox/work-cards.js` | 152 | Nexus Cards, the board replica after Trello: boards, Inbox, Planner, the card back, rules that run, five views. |
| `devbox/work-grid.js` | 137 | Nexus Grid, the work table replica after monday.com: groups, typed columns, saved views, updates, automations that run. |
| `devbox/work-pages.js` | 156 | Nexus Pages, the notes and database replica after Notion: the block editor, page tree, databases in five layouts. |
| `devbox/work-projects.js` | 106 | Nexus Projects, the project replica after Asana: sections, seven views, dependencies, approvals, status updates, rules that run. |
| `devbox/work-spaces.js` | 103 | Nexus Spaces, the task list replica after ClickUp: statuses, time entries and a timer, repeating tasks, docs, list chat. |
| `devbox/work-channels.js` | 75 | Nexus Channels, the team chat replica after Slack: channels, threads, reactions, Later with reminders, files from a matter. |
| `devbox/skins-work.css` | 82 | The look of Nexus Cards, Grid and Pages. |
| `devbox/skins-teams.css` | 61 | The look of Nexus Projects, Spaces and Channels. |
| `devbox/mass-tort.js` | 72 | The Mass tort tools start group and what its three systems share: the claimants, their papers, the court orders and page pieces. Each system adds itself through window.CMS_MASS; what it saves sits in `S.mt`. |
| `devbox/mass-qualify.js` | 124 | Nexus Qualify, the mass tort intake replica after SimplyConvert: cases, criteria, claimant profile, automations, workflows, Ask, website chat. |
| `devbox/mass-track.js` | 114 | Nexus Track, the mass tort case management replica after CasePacer: parent and child cases, phases, activity log, tasks, liens, the settlement wizard, reports. |
| `devbox/mass-fact.js` | 91 | Nexus Fact, the fact sheet website after MDL Centrality: ten sections, uploads, service, deficiency notices, amended fact sheets, Docket Central. |
| `devbox/mass-tort.css` | 71 | The looks of Nexus Qualify, Track and Fact. |
| `simulators/legal-rules.js` | 86 | LR: court deadline math shared by the Docket and Medical Records simulators — UTC date helpers, 2026–early-2028 federal holiday table, FRCP-6 and training-state counting methods, RULES library and compute() with step-by-step explanations. |
| `simulators/records-data.js` | 234 | Records scenario data: MR_CLOCK (the collection opens on the current system date, rolled to an open day; the attorney's date 29 business days out; a whole-week shift that moves the case file with it, or 0 under ?anchor=authored), MR_CASE (every clinical date as authored) and MR_D (the shift and the ways the prose says a date) — the brief, intake list, chart and bill prose, bill line dates and planted findings are all built from them; plus the John Doe scenario, MR_TYPES, 14 providers (incl. hidden anes/river, prior whc/mig, decoy derm/pharm) and MR_FINDINGS (6 real problems + 3 decoys). Each bill a provider produces carries its itemized `lines` (date of service, CPT code, description, charge), totalling to the figure the delivery states. |
| `simulators/records-docs.js` | 286 | What a produced records request is, and where it goes: builds the provider's certified records production and its itemized billing statement from the delivery (identifiers, dates of service, chart entries, CPT-coded lines and total, custodian certification), renders it on paper, saves it as a real PDF (jsPDF) named in the CMS's convention `<Case ID>_<Last-First>_<Type>_<YYYY-MM-DD>.pdf`, reads the platform the trainee came from (`?from=`/`?program=`/`?case=`), and files the PDF into that case through the CMS's own `cms-doc-file` protocol. |
| `simulators/drafting-docs.js` | 288 | Filing a drafted letter into the case file, and the grade for it: the Doc Hub tab the firm keeps each drafted letter in (1P/3P LOR and Lien Balance Verification under Others, Medical LOR and HITECH request under Medical Records), the firm's file name `<Case ID>_<Last-First>_<Type>_<YYYY-MM-DD>.pdf` (the same name `records-docs.js` produces, guarded against drift by its test), the letter as paper and as a real PDF (jsPDF) for ⬇ Download PDF, the destination read from `?from=`/`?program=`/`?case=`, the upload itself through the CMS's own `cms-doc-file` protocol — the tab checked here before anything is sent, the name checked by the CMS — and the score for what the filing took to get right, saved through `Sim.saveResult`. The shared drafting tool that will use it is not built yet. |
| `simulators/drafting-docx.js` | 597 | The Drafting tool's .docx layer: `fill` (the sketch's blanks into the highlighted runs), and for the editor `editMap` / `markEditXml` (bookmark markers naming every editable paragraph, text run and check box) and `applyEditsXml` (the trainee's edits written into the same document.xml run by run: untouched runs byte-for-byte, changed ones keep their rPr plus only what changed, in Word's property order; new and deleted paragraphs; section breaks and table cells kept; check boxes; bullets, numbering (each list from 1), indents and spacing), `pack` adding the editor's list definitions to numbering.xml only when used, `auditXml`, `pack`. |
| `simulators/drafting-editor.js` | 1129 | Draws the Drafting tool's documents: the original read-only (`open({ readOnly: true })`) and, for **✎ Edit here**, the Word-style editor in the document pane (drafting.js `openEditor`): the firm's .docx drawn by docx-preview with the whole letter editable, Word's ribbon (File · Home · Insert · Review · View: Paste with Word's Paste Options (Keep Source / Merge / Text Only, lists come in as lists), bullets, numbering, indents, line and paragraph spacing (written to the paragraph's pPr and drawn again from it), font, size, B/I/U/S, font colour, highlighter with No Color, alignment, Clear Formatting, Find & Replace, Symbol, Date, ¶ Show/Hide, zoom), Word's keys, its own undo (node copies, across redraws), Word's pages (the sheet cut at the bottom margin with the letterhead and footer on every page, lines carried over with widow/orphan control, Word's line heights), legacy check boxes, and `xml()`: the screen read back (text, formatting as displayed, alignment, paragraphs added or deleted) into an edit for `applyEditsXml`. |
| `simulators/demand-packet.html` | 58 | Shell page for 📚 Demand Packets & Binders: sim shell, jszip + pdf-lib (cdnjs), drafting-docs.js (the firm's file name and the destination), demand-packet.css and demand-packet.js. |
| `simulators/drive.html` | 33 | 📂 Backup Drive page shell (hero, sim chrome, sim.js, drive.js). |
| `simulators/drive.js` | 348 | 📂 Backup Drive page (the CM course's js/cm-drive.js): Google popup sign-in, the folder tree the trainee types, the graded setup, check/rebuild/disconnect, PortalDrive.saveFiled; for admins, every trainee's drive and score with ↻ Check now. |
| `simulators/demand-packet.css` | 85 | Styles for the packet builder: section cards with their document rows and drop zones, the PIP log table, the side panel (layout, build, options, checks), phone-width rules. |
| `simulators/demand-packet.js` | 1084 | 📚 Demand Packets & Binders: a Demand Packet, Mediation Binder or Arbitration Binder in editable sections, each taking many PDFs (JPG/PNG as a page each); the cover letter and PIP log made here or uploaded, the index always made here; builds one PDF with pdf-lib (page and Bates numbers that follow a page's /Rotate, tab sheets, an outline of every section and document, the index's real page and Bates ranges), a per-section .zip and a .csv index; Check my packet and Sim.saveResult as `Drafting — Demand Packet`; 📤 files the packet into the case open in the CMS (the course's `cms-doc-file` relay; the tab checked here, the name by the CMS, scored as `Document Filing`), the file name and destination from drafting-docs.js; typed state in localStorage (LSH_PACKET_V1), the PDFs in IndexedDB (LSH_PACKET_FILES). |
| `simulators/records.html` | 57 | Shell page for the Medical Records Requests simulator; loads sim shell + jsPDF + legal-rules.js + records-data.js + records-docs.js + records.js. |
| `simulators/records.js` | 487 | Medical Records Requests simulator: a clock that tracks the system date (catching up when a collection is reopened later) and same-day receipt on by default (everything the provider's side and the client send arrives the same day, by the same rules; the firm's own deadlines stay real business days and scoring reads the order of the authorization rather than its date); HIPAA authorization review/e-signature, provider request engine with a business-day clock (LR.add/closed), acknowledgments/rejections/invoices vs the state fee cap, follow-ups, delivered records to review/flag/log, 100-point scoring; state in localStorage (LSH_RECORDS_V1). Each delivery is a real document (records-docs.js): open it on paper, download the PDF, or file it into the case file on the platform the trainee came from; the Case File tab names that destination, takes the Case ID and lists every document produced. |
| `simulators/reply-packs/emails.json` | 272 | Email Replies scenarios: 10 emails (8 CM on the John Doe file + 2 all-program, incl. a wire-instructions phish), each with role, facts, grading goals and optional caseFile flag. |
| `simulators/drafting.html` | 35 | Drafting (LOR): the firm's Letters of Representation for every program, edited on the page and downloaded as the firm's own Word file (SIMULATORS.md). |
| `simulators/drafting.js` | 1211 | The Drafting page: the letters, the checks, uploads, the trainer's Submitted letters and Reopen. |
| `simulators/drafting.css` | 256 | The Drafting page's styles: the letter on the page looks like the letter in Word. |
| `simulators/drafting-data.js` | 16 | GENERATED by simulators/drafting/make-drafting-data.py from the firm's .docx templates; never hand-edit. |
| `simulators/drafting-letterhead.js` | 377 | Draws what docx-preview skips: the letterhead, office footer and signature, at the file's own positions. |
| `simulators/drafting/make-drafting-data.py` | 206 | Builds drafting-data.js from the Word templates in simulators/drafting/templates/. |
| `simulators/email-scorecard.js` | 72 | The firm's Email Reply scorecard: the five metrics every practice reply is graded on. |
| `simulators/immigration-tools/index.html` | 323 | Immigration Tools Lab: practice copies of the government tools the Immigration Law course uses (sign-in, grader, trainer results). |
| `simulators/immigration-tools/data.js` | 167 | The six immigration tools' practice data. |
| `simulators/medsum-lab/index.html` | 882 | Med Sum & Demand Practice Lab (the Demand Desk): sign-in, the grader (Sim.ai) and trainer results (Sim.saveResult). |
| `simulators/medsum-lab/lsh.css` | 814 | The LSH standard course sheet, as the CM, EA/PA and IP courses use it (do not fork). |
| `simulators/medsum-lab/data/case.js` | 365 | Whitfield v. Mercer: the practice case, answer key and rubric (the same as medsumanddemandtraining's Case Workspace). |
| `simulators/medsum-lab/data/lab.js` | 316 | Five days × five Skill Activities on the Whitfield file. |
| `simulators/medsum-lab/grading.js` | 288 | The Demand Desk's AI Grader: rubric, prompts, scoring and the auto-checks (globalThis.MD_GRADING). |

## API: sessions, users and site state

Login/session plumbing, user management, site lock/pause/alert, logs and monitoring.

| File | Lines | What it is |
|---|---|---|
| `functions/_middleware.js` | 189 | Pages middleware: front-door redirect for signed-in people, server-side gating of admin pages and /simulators/*, call-sim redirect to CMS launch. STAFF_PAGES (core, progress, attendance) open to the 👁 staff view (allowStaffRead); /staff-login.html is a front door that sends only a staff-view session on (to /core.html). |
| `functions/_sim-guard.js` | 56 | Guard for simulator endpoints: requires a Portal session, site-lock check, same-origin check, per-IP rate limit; plus publicIdentity() for self-reported names. |
| `functions/_utils.js` | 750 | Shared helpers: json(), HMAC session tokens/cookies, heartbeat liveness, requireSession, site state, Master Account credentials, password hashing/normalizing, login throttle, batch IDs, tombstones, the Staff marker (ensureStaffColumn adds users.is_staff; isStaffUser; STAFF_OPEN_TOPICS), activity log, Gemini AI review. requireSession's allowStaffRead: on an adminOnly GET/HEAD, also a staffView session of an account still ticked Staff (session.staffRead). |
| `functions/access-control.js` | 168 | Server-rendered admin-only Pause/Lock page (HTML inlined in the Function so non-admins never receive the markup). |
| `functions/api/admin-password-check.js` | 93 | Admin-only GET/POST page that tests the typed admin password against every platform's admin sign-in. |
| `functions/api/alert.js` | 73 | GET active alert (public); POST set / DELETE stop an alert (admin), logged to env.DB activity_log. |
| `functions/api/announcement.js` | 60 | GET public announcement ticker text; POST/DELETE set or clear it (admin), stored in TRAINING_DB site_settings. |
| `functions/api/create-user.js` | 111 | POST /api/create-user (admin): a trainer makes an account for someone — same checks as registration, creates a Pending users row for an administrator to approve. |
| `functions/api/heartbeat.js` | 86 | GET who's-online list (admin); POST session heartbeat upsert with lighter-than-requireSession checks. (The GET is open to the 👁 staff view: allowStaffRead.) |
| `functions/api/launch.js` | 270 | GET /api/launch: opens a program or tool for the signed-in person with a short-lived signed SSO ticket (trainee/admin/system variants; a Staff-ticked account opens STAFF_OPEN_TOPICS without a grant), plus landing/?to= routing, callsQuery and messagesQuery (the CMS's 💬 Client Messaging). |
| `functions/api/live.js` | 28 | GET /api/live: one-request aggregation of site-state, alert and pings for every open page's 20s poll. |
| `functions/api/login.js` | 171 | POST /api/login for Trainee and Admin portals: password verify, legacy-hash upgrade, throttle, master-account path, status checks, session cookie + heartbeat seed. portalMode 'Staff' (staff-login.html): the Trainee path, then only an account ticked Staff (NOT_STAFF otherwise); its token carries staffView: true. |
| `functions/api/logout.js` | 25 | POST /api/logout: logs the logout, deletes the heartbeat row, clears the cookie; deliberately skips requireSession. |
| `functions/api/me.js` | 28 | GET /api/me: who is signed in on this browser, restarts the heartbeat; special-cases the Master Account. Says staffView for a Staff sign-in's session while the account is still ticked Staff. |
| `functions/api/pings.js` | 83 | GET new pings for the signed-in user (poll with ?since); POST send a ping to all or named users (admin). |
| `functions/api/register.js` | 87 | POST /api/register: public self-registration, creates a Pending users row after field/password/tombstone checks. |
| `functions/api/revoke-user.js` | 186 | POST /api/revoke-user (admin): permanent revocation — backup, tombstone, delete row, and wipe their records on the Portal and in all six training programs (`_purge.js` findCourseRecords), so they leave every scorecard. |
| `functions/_programs.js` | 52 | The one list of training programs in the course KV (topic, id, label, prefix): Revoke and Program Access reach every program on it. A new program: see `COURSE-PROGRAMS.md`. |
| `functions/api/revoked-sweep.js` | 75 | POST /api/revoked-sweep (admin): Users → 🧹 Wipe revoked trainees from every program — the same wipe for accounts revoked before, backup first. |
| `functions/api/server-logs.js` | 45 | GET /api/server-logs (admin): the accounts DB's activity_log newest-first, with per-logout session duration computed from login pairs. |
| `functions/api/set-password.js` | 76 | POST /api/set-password: Forgot password, the account staying Approved: `forgot-send` then `forgot` (a one-time code emailed to the address on file, `functions/_reset-code.js`; off without `POSTMARK_SERVER_TOKEN` + `EMAIL_FROM`); throttled like sign-in, ends open sessions. UI: portal.js showPasswordPanel() on both login pages. |
| `functions/api/site-state.js` | 151 | GET public lock/pause state (+pause message); POST LOCK/UNLOCK/PAUSE/RESUME with master-credential re-verification. |
| `functions/api/sso-check.js` | 52 | Admin-only GET page that signs a test ticket and tries it on every program's /api/auth/portal. |
| `functions/api/ticket-login.js` | 87 | POST /api/ticket-login: signs a trainee in to the Portal from a course's signed ticket, so a simulator a course opens doesn't ask them to log in again — the same step _middleware.js does for a page's own ?ticket=. Each ticket signs in once (sso_used_tickets). |
| `functions/api/update-access.js` | 42 | POST /api/update-access (admin): Suspend / Reactivate an approved account. |
| `functions/api/update-status.js` | 44 | POST /api/update-status (admin): Approve / Reject a pending registration, assigning a Batch ID on approval; an Admin / Trainer registration is the Master Account's to decide. |
| `functions/api/update-user.js` | 103 | POST /api/update-user (admin): edit batch/name/email/username/password and the 🧑‍💼 Staff marker (isStaff → users.is_staff, the only place it is written); moves username-keyed data across TRAINING_DB tables and kills open sessions. |
| `functions/api/users.js` | 43 | GET /api/users (admin): all accounts without passwords, with formatted names and isStaff (adds the users.is_staff column the first time). |
| `functions/api/verify-ticket.js` | 72 | POST /api/verify-ticket: verifies a Portal SSO ticket for sites that don't hold the shared secret (CMS, LSH CommX fallback). |
| `functions/_ft-block.js` | 266 | Program Access → Revoke / Suspend puts the trainee on that program's block list (<prefix>access:blocked) in the course KV; every program of _programs.js (PROGRAM_PREFIX). |
| `functions/_purge.js` | 303 | Revoke: the person's whole record collected and filed first, then taken out of the Portal and every program's KV (keyOfTrainee). |
| `functions/api/auth-config.js` | 8 | GET /api/auth-config: the Google step's client ID and allowed domain (public). |
| `functions/api/pending-registrations.js` | 30 | GET /api/pending-registrations: registrations waiting for a decision, for the trainers' ⏳ popup. |
| `functions/api/refresh-signal.js` | 11 | GET /api/refresh-signal: when an admin last pressed "Refresh everyone's Portal and programs"; public, read by lsh-refresh.js on every program site. |

## API: simulators, progress and AI

Sim results and reviews, program progress, attendance, the AI gateway and its budgets.

| File | Lines | What it is |
|---|---|---|
| `functions/_control-room.js` | 15 | The page shell (admin bar, hero band, control-room.css) of the System Management pages the server draws: /api/ai-usage and /api/admin-password-check. |
| `functions/_ai-gateway.js` | 371 | Shared AI gateway core: Claude first (ANTHROPIC_API_KEY, callClaude), then the Gemini key pool with per-model resting, US relay (first, or the fallback with AI_PREFER=gemini), model fallback, live-token minting, and the D1 usage ledger/budget (admit/record/usageSummary/runAi/runLiveToken). |
| `functions/_attendance.js` | 192 | Attendance shared logic: PROGRAMS/lesson lists, batch-key slug rules matching the course Workers, budgeted KV reader (makeKv), check-in reads, field validation and saveRows merge-write. |
| `functions/_drive.js` | 160 | Google Drive service-account client for batch archives: JWT sign-in, folder/upload helpers, batchCsv and saveBatchToDrive. |
| `functions/_reset-code.js` | 71 | Forgot password's one-time code: makes, emails (Postmark), checks and uses it up; `password_reset_codes` in `DB` (made on first use) holds a keyed hash. 15 minutes, 5 tries, one use, one email a minute and 5 an hour per account. |
| `functions/_email.js` | 20 | Email Replies shared bits: deliveryConfigured(env) and the email_practice D1 table DDL. |
| `functions/api/activities-archive.js` | 15 | Admin-only list of archived activities. |
| `functions/api/activities.js` | 277 | Activities CRUD/lifecycle for admins (create/update/questions/publish/unpublish/close, lazy deadline close) and the trainee view with answer keys stripped; DELETE archives to activities_archive. |
| `functions/api/activity-logs.js` | 38 | Admin-only filtered view of activity_log (4 action kinds, optional LIKE search, latest 100). (Open to the 👁 staff view too: allowStaffRead.) |
| `functions/api/ai-gateway.js` | 41 | Routed AI gateway for the CMS and course Workers: X-Gateway-Key (constant-time) → runAi/runLiveToken; GET is the admin usage summary. |
| `functions/api/ai-review.js` | 38 | Admin re-run of a submission's AI review via _utils.generateAiReview (same call submissions.js fires on submit). |
| `functions/api/ai-usage.js` | 33 | Admin-only server-rendered HTML page of today's shared AI budget per call flow, from usageSummary. |
| `functions/api/attendance-feed.js` | 86 | Google Sheet sync endpoint (Bearer ATTENDANCE_FEED_KEY, constant-time): GET rows for the last N days incl. untagged check-ins; POST a sheet edit back onto the platform record. |
| `functions/api/attendance.js` | 90 | Admin attendance page API: per-program day view (batches, check-ins, default training), batch history, and merge-writes via _attendance.saveRows; preview deployments can't write. (The GETs are open to the 👁 staff view: allowStaffRead; the POST stays admin-only.) |
| `functions/api/call-results.js` | 135 | Server-to-server intake of graded Call Sim calls from LSH CommX (via=ringchannel) and the CMS's older panel, and graded Client Messaging conversations from the CMS (kind=message; MD conversations only) (X-Gateway-Key): writes simulator_results and the course's KV callsim record (courseTraineeId/addCall/courseSlot); admin GET lists the calls. |
| `functions/api/calsim.js` | 165 | Calendaring Sims record store (D1 calsim_records): trainee saves, admin reviews, CALENDAR MANAGEMENT MOCK CALL scorecards and per-track exclusions; trainer-owned fields survive trainee saves. |
| `functions/api/email-inbound.js` | 36 | Postmark inbound webhook (keyed URL, constant-time compare): stores the first reply onto the matching email_practice row. |
| `functions/api/email-practice.js` | 134 | Email Replies delivery: sends a fixed scenario via Postmark with a tokenized Reply-To, per-address daily cap; GET polls a token's reply status, ?status=1 reports configuration. |
| `functions/api/drive.js` | 460 | 📂 Backup Drive (the CM course's /api/drive): the firm's folder standard, gradeLayout, Google OAuth (drive.file) with tokens sealed under SESSION_SECRET in D1 `drive_backups`, build/verify/rebuild/put in the trainee's Drive, the automated score as a `Backup Drive Setup` simulator result, and the trainers' read-only reports. |
| `functions/api/drafting-drafts.js` | 195 | Drafting letters saved to the trainee's account (D1 `drafting_drafts`): GET mine / one letter (admins: a trainee's), POST a draft with `base` (409 DRAFT_NEWER: an older copy never replaces a newer one) or delete (Start over). |
| `functions/api/gcal-reviews.js` | 384 | Google Calendar Sim submissions and drafts: submit → background AI review (waitUntil, retries, stale-run detection), trainer feedback, finalize/reopen/retry, per-track AI rules, 409-guarded draft saves. |
| `functions/api/gcal-schedule.js` | 158 | The attorney's editable weekly schedule per track (gcal_schedule / gcal_schedule_tracks) plus the trainers' color coding (gcal_schedule_colors); GET signed-in, PUT/DELETE admin-only. |
| `functions/api/leaderboard.js` | 75 | Ranks approved trainees by average graded score, ties broken by completed count. |
| `functions/api/lectures.js` | 62 | Lectures CRUD: GET for any session, POST/DELETE admin-only. |
| `functions/api/program-progress.js` | 474 | Admin cross-program progress: reads course KV trainee/feedback/tfeedback under a 950-op budget, merges D1 simulator/calsim/gcal-review/submission summaries; archive/restore/Save-to-Drive of batches with D1 snapshots. (The GET is open to the 👁 staff view: allowStaffRead; archive / restore / Drive stay admin-only.) |
| `functions/api/progress.js` | 124 | Portal activity progress: per-trainee completion %, pending checks and average score; admin gets everyone, a trainee gets self + batch average. |
| `functions/api/referrals.js` | 197 | Public referral intake (honeypot, origin check, hourly per-IP limit, magic-byte CV validation, 1 MB D1 parts) plus admin list/download/status/delete. |
| `functions/api/staff-report.js` | 126 | Admin-only GET for the Staff CLE completion report: reads each staff course's KV records and who was given it; standing() decides Completed / Check not passed / In progress / Not started. Read-only. |
| `functions/api/interview-voice.js` | 44 | 🎙 The Mock Interview's natural voices: one interviewer's line in, MP3 out (Workers AI binding `AI`), signed-in only, under a daily cap. |
| `functions/api/sim-ai.js` | 31 | AI endpoint for the Portal's own simulators: session (or guardPublicSim) then runAi with the shared budget. |
| `functions/api/sim-results.js` | 134 | Sim results store (D1 simulator_results): POST saves a run, GET returns admin's latest 200 or the user's own 50. |
| `functions/api/submissions.js` | 296 | Activity submissions: trainee SUBMIT with server-side objective grading (auto-finalize unless essay), waitUntil AI review, admin GRADE. |
| `functions/api/topics.js` | 226 | Topic/program access control: public topic list when signed out (unless locked), staff editions only to admins, grantees and (STAFF_OPEN_TOPICS) Staff-ticked accounts, trainee REQUEST_ACCESS, admin GRANT/APPROVE/DENY/MARK_PASSED with upserts and logging. |
| `functions/_ft-facilitator-dna.js` | 34 | The facilitator's feedback DNA: the default voice of every AI reviewer, written from the facilitator's own evaluations. |
| `functions/api/calsim-scorecard.js` | 98 | The Calendar Management Mock Call scorecard shared with the Foundational Training (its Worker and CommX call it with the gateway secret). |

## CI tests and workflows

The Checks suite (node + Playwright) and the Uptime monitor.

| File | Lines | What it is |
|---|---|---|
| `.github/scripts/admin-approval.mjs` | 101 | functions/api/update-status.js + api/create-user.js: a trainer may set an Admin / Trainer account up but only the Master Account approves or rejects one; a trainer still approves a trainee, and the approval issues the Batch ID. |
| `.github/scripts/ai-gateway.mjs` | 289 | functions/_ai-gateway.js + api/ai-gateway.js: one shared ledger across flows, minute/daily/per-user/module-share limits, key-pool failover and rest, relay fallback, AI_PREFER=gemini order, live-token cost, abort deadlines, review reserve, endpoint auth. |
| `.github/scripts/batch.mjs` | 43 | Batch IDs: nextBatchId (functions/_utils.js) mints B+MMDDYY; app.js batchLabel/batchCohort show and group older IDs. |
| `.github/scripts/blueprint.cjs` | 150 | Orientation decks and PDFs: trainee vs admin tracks, PDF page-per-slide with deploy stamp, consistent numbering across page counter, PDF footers/headers and the engine's own deck. |
| `.github/scripts/call-results.mjs` | 111 | functions/api/call-results.js: the gateway secret, LSH CommX's and the CMS's graded calls land in simulator_results and each course's KV store by lesson/line, EA/PA alias, admin listing; Client Messaging conversations on their own line, MD's under md:. |
| `.github/scripts/calls-route.mjs` | 84 | /simulators/call.html routes through /api/launch?tool=ringchannel&to=calls to LSH CommX's practice phone, with the link's line/program/graded call sanitized (callsQuery); signed-out and admin paths.; to=messages opens LSH CommX's Client Messaging with only its program, conversation and graded (messagesQuery). |
| `.github/scripts/calsim.mjs` | 58 | functions/api/calsim.js: trainee save/read, admin-only reviews/scorecards/exclusions kept through trainee saves, scorecard metrics match simulators/cal-scorecard.js. |
| `.github/scripts/check-site.mjs` | 86 | Static checks: syntax of every JS file and inline <script>, local file references in HTML exist, JSON parses. |
| `.github/scripts/front-door.mjs` | 297 | functions/_middleware.js + /api/me on node:sqlite: signed-in users redirected to /programs.html, signed-out/revoked/tampered/locked cases, heartbeat restart. |
| `.github/scripts/gcal-review-page.cjs` | 381 | Trainer's Trainee Evaluations page resilience: new-tab restore via /api/me, failed/lagging/expired API never wipes open feedback, 401/403/423/offline messaging, rules per track, retry stuck AI, hostile calendar shapes, phone width. |
| `.github/scripts/gcal-review.cjs` | 246 | Submit-to-trainer flow in the calendar look + calsim.html lists; trainer View & score with the CALENDAR MANAGEMENT MOCK CALL scorecard, exclusions, trainee sees feedback/scorecard. |
| `.github/scripts/drive-backup.mjs` | 125 | functions/api/drive.js on SQLite with Google stood in for: the CM structure and its grading, connect (tokens sealed), a wrong layout scored and not built, a right one built, the Backup Drive Setup result, check/rebuild, filed documents, trainers read-only, disconnect keeps the grade. |
| `.github/scripts/drafting-drafts.mjs` | 124 | functions/api/drafting-drafts.js on SQLite: signed out nothing; saved and back; the list; DRAFT_NEWER; only their own (admins can open a trainee's); bad ids and oversized letters refused; Start over. |
| `.github/scripts/gcal-reviews.mjs` | 312 | functions/api/gcal-reviews.js: submit/AI review lifecycle (hangs, retries, zombies, D1 faults, malformed AI JSON), trainer finalize/reopen, drafts with DRAFT_NEWER conflict, hostile-calendar sanitizing, program-progress reads latest evaluation at scale. |
| `.github/scripts/gcal-schedule.mjs` | 68 | functions/api/gcal-schedule.js: per-track weekly schedule (standard vs cm/ea tables), color coding, admin-only, unknown tracks refused before the DB, bound statements only. |
| `.github/scripts/gcal-trainee-side.cjs` | 122 | Trainee side odds and ends: DRAFT_NEWER 409 handling, today follows the clock, trimPayload size cap, track names on evaluations/PDF, PDF accents, calsim cards show evaluation state, trainer new-tab view, single Trainee Evaluations link. |
| `.github/scripts/gcal.cjs` | 593 | Google Calendar Sim end-to-end: the attorney's week, solvable requests, the grading rules (incl. the length-color rule), full page UI (create/edit/Meet/drag/undo/views/search), scores card placement, admin weekly-schedule and color edits, the cm/ea clones. |
| `.github/scripts/master-control.mjs` | 84 | One sign-in for admins: a trainer's own approved admin account opens Master Control's APIs and a trainee cannot; only the master account may LOCK, and UNLOCK takes the master password (and says so when the secret is missing). |
| `.github/scripts/training-survey.cjs` | 102 | The Training Survey page (survey.html) with a stand-in for TrainerPulse: the batch in the address and never the name, the frame's height and scrolling, messages from elsewhere ignored, the link when it doesn't load, the trainee bar and System Management, phone width. |
| `.github/scripts/nexus-tour.cjs` | 74 | 🎬 The Nexus Navigation Tour in a browser: its text link above the tools (not a card among the programs) opens nexus-tour.html; the video plays though the server never answers part of a file; a chapter jumps and is marked; the captions; Try again when it does not load; each file under the 25 MiB Pages limit. |
| `.github/scripts/my-evaluations.cjs` | 66 | Trainee's My Evaluations page: drafts with a way back in, submitted statuses, final report + PDF button, New flag clears, trainer and signed-out views, phone width. |
| `.github/scripts/requests.cjs` | 88 | Request budget from an open page: one /api/live per 20 s (none in a background tab), heartbeat per 30 s, lock/alert/ping from /api/live shown, since= cursor, signed-out asks no pings. |
| `.github/scripts/registration.mjs` | 83 | Registering on the Portal: any password of 8+ characters, the registration lands as Pending for Master Control → Registrations, the same password signs in once approved, and the claim-account feature stays gone. |
| `.github/scripts/set-password.mjs` | 151 | An account with no password yet can't be claimed with its username (an admin gives it one); Forgot password needs the emailed one-time code (never the username and email alone), off without email settings; the account stays Approved; the no-password marker never signs in; the old unclaimed accounts aren't offered it. |
| `.github/scripts/password-sessions.mjs` | 122 | A new password (Forgot password, an admin's reset) ends every session signed in with the old one, in the APIs, /api/me, the heartbeat and LSH Academy Index; the admin who changes their own keeps this browser; a session from before the fingerprint is stamped by its first beat. |
| `.github/scripts/trainer-names.mjs` | 50 | A trainee never sees a trainer's username: pings show the sender's name ("Trainer" if none), lectures/activities leave out created_by for trainees; admins still see usernames. |
| `.github/scripts/ringchannel.mjs` | 103 | /api/launch?tool=ringchannel: trainee and admin tickets verified by verify-ticket, admins get tickets nowhere else, ?to=aicall/calls/console, portal pages link to it. |
| `.github/scripts/ticket-once.mjs` | 76 | Every sign-in ticket the Portal redeems (/api/ticket-login, a simulator page's ?ticket=) signs in once: a trainee's and a trainer's; a used one on a page is the sign-in page, a browser already signed in keeps its session. |
| `.github/scripts/records-chain.cjs` | 198 | Manual (needs the CMS and CM course checked out; CMS_REPO / COURSE_REPO): filing a produced record end to end through the real files of all three repos — simulator -> the course's relay -> the CMS's bridge and its own caseFileName — asserting on the CMS's upload call and its answer rather than the Doc Hub rows. |
| `.github/scripts/records-clock.cjs` | 329 | The collection's clock and same-day receipt: every date tracks the system date, a reopened collection catches up without punishing the days away, a full collection is worked through in one sitting for 100%, and the rejections, fee cap, partial ledger, hidden providers, chase and scoring are all unchanged; with it off the business-day clock is back. |
| `.github/scripts/drafting-docs.cjs` | 188 | Drafting Activities filing (`simulators/drafting-docs.js`, on a fixture page, since the drafting tool itself is not built yet): destination and Case ID from the link, each letter's Doc Hub tab, the firm's file name and that it matches `records-docs.js` for the same inputs, a missing or wrong tab refused with the tab the firm uses and nothing sent, a wrong name refused by the CMS, the right tab and name filing the drafted letter's own PDF through `cms-doc-file`, the score by attempts, and no platform listening left ungraded. |
| `.github/scripts/drafting-tool.cjs` | 416 | The Drafting tool as a trainee uses it: the letters, steps and case notes on the left and the document on the right, wider; the original read-only; no "Edit it on your computer" card, no Edit in Word / Edit in PDF, no Save as PDF; ⬆ Upload over the document taking the PDF (or the Word file); ⬇ Download as Word handing over the firm's file named the trainers' way; an uploaded Word file checked (a highlight found, Word's or saved as shading by LibreOffice/Google Docs; Converted to PDF failing), kept on the account and scored; an uploaded PDF read back (yellow found, a clean one passing, Converted to PDF passing), kept and scored; a wrong file refused unscored; uploads listed after a reload; the MedLOR's signed HIPAA drawn under it with its blanks, and no way to combine files into a PDF; all 66 letters open; phone width; the cases listed by the client's name and date of loss (an assigned case too); ✎ Edit here (the editor in the document's place, the trainee's own file name, ⬇ Download as Word with the edits, ✔ Check my letter scored, the draft kept and reopened, ↺ the trainers' name back, an uploaded Word file opening as the draft); no page errors. |
| `.github/scripts/core-new-tab.cjs` | 87 | Master Control (core.html) in a new tab: a signed-in admin's bookmark or second tab asks /api/me and opens it; a trainee's cookie goes to LSH Academy Index, signed out to the admin sign-in; a tab with its own copy doesn't ask. |
| `.github/scripts/no-copy.cjs` | 158 | No copying for trainees: the watermark names a trainee (from /api/me and from the tab's session), copy / cut / right-click / drag on lesson text refused, a print blank except through lshNoCopy.printOwn(), a course's draggable="true" drag-and-drop allowed, the reply box still takes typing and paste, Log Out clears it, none on the Training Survey, an Admin (also viewing as trainee) and a visitor unrestricted. |
| `.github/scripts/demand-packet.cjs` | 308 | Demand Packets & Binders as a trainee: many PDFs into a section at once, a photo as a page, a Word file refused, a protected PDF flagged and blocking the build; the PIP log from the bills; the built PDF's page order, page count, Page i of N and Bates on every page (a turned page too), bookmarks, the index's real ranges and specials total; the .zip and .csv; Check my packet; files kept across a reload; filed from a course frame (a wrong tab refused with nothing sent, a wrong name refused by the CMS, the right one filing the whole packet, graded by attempts); the trainer's result; a binder's tab sheets; phone width. |
| `.github/scripts/records-docs.cjs` | 154 | Medical Records Requests: a produced request is a real records document and itemized bill (identifiers, CPT-coded lines, total), a real PDF named the firm's way, filed into the case on the platform the trainee came from through the CMS's cms-doc-file protocol; with no platform, the download and NO-CASE-ID naming still work. |
| `.github/scripts/sim-identity.cjs` | 168 | Whose score is it: every simulator page records the signed-in trainee's score under their own account, never a name from the link or the browser — including the course-opened tab that holds the signed cookie before /api/me answers. |
| `.github/scripts/sim-results.mjs` | 156 | A simulator's result counts in the trainee's own record and, when a course opened the simulator, in that course's store with the best per simulator; a name typed in the browser never replaces the account's. |
| `.github/scripts/sim-session.cjs` | 187 | simulators/sim.js session keeping: heartbeat cadence, Sim.restore single /api/me, Sim.fetchRetry on SESSION_EXPIRED, second trainee on the same browser starts clean, no cross-trainee draft upload. |
| `.github/scripts/smoke.cjs` | 53 | Opens 24 portal/simulator pages at desktop and phone width; fails on page errors, sideways scroll, missing Back button, portal links opening new tabs. PORT: a fixed port. |
| `.github/scripts/trainees-on-evaluations.cjs` | 76 | 'Your trainees' calendars' table on Trainee Evaluations: per-track View & score links, search survives refresh, submission state per row, button opens the review, phone width. |
| `.github/scripts/uptime.mjs` | 113 | Fetches 11 live sites (portal, 4 course Workers, CMS, LSH Atlas, LSH CommX, 2 JSON APIs, docket page), one 20 s retry each, prints a Markdown table, exit 1 on failure. |
| `.github/workflows/checks.yml` | 329 | CI on every PR/push to main: 10 node API tests + wrangler build in one job, the Devbox browser tests in a second, its crawler in a third, its work tools in a fourth, the other Playwright browser tests in a fifth. |
| `.github/workflows/uptime.yml` | 50 | Every 30 min (:07/:37) runs uptime.mjs against the live sites and opens/comments/closes a 'site-down' issue. |
| `.github/scripts/attendance-days.mjs` | 32 | Attendance names each course's days as the course does (FT's 8 lessons, EA/PA's titles, CM's Case Flow days 11-15). |
| `.github/scripts/calsim-scorecard.mjs` | 75 | The Mock Call scorecard API on SQLite: gateway secret only, the trainee found by batch and name. |
| `.github/scripts/devbox-crawl.cjs` | 102 | LSH Devbox crawler: finds every prototype by itself, opens every page and presses every button, menu and form; fails on an error, a dead button, hidden or unreadable text, or a page that only describes itself. |
| `.github/scripts/devbox.cjs` | 285 | LSH Devbox: every page of the eighteen replicas draws without an error or sideways scrolling (Nexus Intake fits 1366×768 without the page scrolling), a practice task counts only on the matter it names, each finished replica saves one score, and two trainees on one computer keep separate work. |
| `.github/scripts/devbox-path.cjs` | 171 | LSH Devbox, the client paths: every step of all three through the screens, wrong entries refused, a score each, start over removes only its own things. |
| `.github/scripts/devbox-claim.cjs` | 74 | Nexus Claim, run by devbox.cjs: grids, both demo walk-throughs with the usual mistakes, every case page and pop-up at three widths. |
| `.github/scripts/devbox-pages.cjs` | 119 | Run by devbox.cjs: every shared menu item and small button of the case management prototypes (devbox/nexus-pages.js, nexus-looks.js) pressed, its dialog filled in and saved, then the flows that matter end to end. |
| `.github/scripts/devbox-medical.cjs` | 112 | LSH Devbox, medical side: every page at three widths and in every role, all fifteen tasks through the screens, wrong entries refused, three scores saved, real names on the start page only. |
| `.github/scripts/devbox-sites.cjs` | 160 | LSH Devbox, legal websites: every page at three widths, all twenty tasks through the screens, wrong searches and codes refused, four scores saved, real names on the start page only. |
| `.github/scripts/devbox-lookups.cjs` | 95 | LSH Devbox, lookup sites (Nexus Superior, Carrier, Provider, Bar and ZIP): all twenty-five tasks through the screens, wrong searches and answers refused, pages fit a phone, five scores saved, real names on the start page only. |
| `.github/scripts/devbox-recovery.cjs` | 104 | LSH Devbox, Nexus Recovery: the five tasks and every other request through the screens, wrong entries refused, real-looking numbers cleared, one score saved. |
| `.github/scripts/devbox-medrec.cjs` | 79 | LSH Devbox, medical records request sites: all ten tasks through the screens, wrong providers, authorizations, dates and invoices refused, two scores saved. |
| `.github/scripts/devbox-portals.cjs` | 132 | LSH Devbox, Medical records requests: every page of the seven sites at three widths, the twenty-five tasks of Nexus Patient, Order, Gather, Obtain and Sync with wrong entries refused, five scores saved. |
| `.github/scripts/devbox-reach.cjs` | 99 | LSH Devbox, Business tools: every page at three widths, every button and panel, the five intake tasks with wrong entries refused, one score saved. |
| `.github/scripts/devbox-ticket.cjs` | 110 | LSH Devbox, Client support: every page at three widths, every button and panel, the five help desk tasks with wrong entries refused, one score saved. |
| `.github/scripts/devbox-work.cjs` | 174 | LSH Devbox, work tools: every page at three widths, every button and panel, five tasks in each tool with wrong entries refused, one score each saved. Name a tool (`cards`, `grid`, `pages`, `projects`, `spaces`, `channels`) to run it alone. |
| `.github/scripts/devbox-mass.cjs` | 106 | LSH Devbox, Mass tort tools: every page at three widths, the fifteen tasks through the screens with wrong entries refused, the website chat, three scores saved. |
| `.github/scripts/devbox-cases.cjs` | 102 | LSH Devbox, Nexus Advance, Classic and Board: every page and view at three widths, every button and panel, the fifteen tasks with wrong entries refused, three scores saved. |
| `.github/scripts/email-practice-sender.mjs` | 57 | Email Replies' "send it to my inbox" (POST /api/email-practice) names who asked for the practice email from their account, not from the request body. |
| `.github/scripts/email-scorecard.mjs` | 50 | The Email Replies scorecard: the same five metrics on every scenario, the score worked out here. |
| `.github/scripts/email-targeting.cjs` | 103 | (browser) A course step opens the email practice it needs (?email=, ?inbox=). |
| `.github/scripts/ft-block.mjs` | 137 | FT's block list follows Program Access Revoke / Suspend. |
| `.github/scripts/google-only.mjs` | 169 | Only @legalsupporthelp.com Google accounts sign in once GOOGLE_CLIENT_ID is set. |
| `.github/scripts/grade-counts.mjs` | 46 | Completion and the leaderboard count only activities a trainee can see. |
| `.github/scripts/heartbeat-name.mjs` | 52 | POST /api/heartbeat takes the name from the account, so Online now and Trainee Monitoring show each person by their account's name. |
| `.github/scripts/pending-registrations.mjs` | 79 | The new-registration popup's list: trainers only. |
| `.github/scripts/ping-cursor.mjs` | 48 | A page that opens doesn't replay old pings: the first /api/pings (or /api/live?pings=1) answer is the latest pings. |
| `.github/scripts/program-access.mjs` | 87 | Program Access: Suspend / Restore one program, and Clear a request from a deleted account. |
| `.github/scripts/program-lists.mjs` | 72 | Every per-program list follows functions/_programs.js: the uptime check, Program Progress and Attendance (server lists and page tabs), topics_seed.sql names. |
| `.github/scripts/progress-identity.mjs` | 66 | Trainee Monitoring files each result under the trainee's account (name--batch), not a display name. |
| `.github/scripts/revoke-pdf.mjs` | 149 | Revoke with Drive set up: the record is filed, then its PDF made in the browser and filed. |
| `.github/scripts/revoke-purge.mjs` | 213 | Revoking takes the whole record, and only after a backup. |
| `.github/scripts/signed-in-name.cjs` | 49 | Master Control's "Signed in as" (app.js applySessionUI) escapes the account's name like every other name app.js shows. |
| `.github/scripts/staff-view.cjs` | 182 | 👁 In a browser: the LSH Staff sign-in linked from every sign-in page and the main page, a plain trainee shown the "isn't marked Staff" message, the staff view's badge on Master Control / Trainee Monitoring / Attendance with no write control and no write request, an admin's view unchanged; Trainee Monitoring and Attendance in a new tab stay (via /api/me); an idle or unticked staff view goes back to the Staff sign-in, which says why. SHOTS=<dir> saves 1366×768 screenshots. |
| `.github/scripts/sso-audience.mjs` | 132 | A sign-in ticket is for one program or tool (p) and carries the full registered name; launch.js lists every program of _programs.js. |
| `.github/scripts/sso-frame.mjs` | 75 | A simulator in a frame beside a lesson stays signed in; its cookie cannot be used cross-site. |
| `.github/scripts/staff-edition.mjs` | 99 | Staff editions (COURSE-PROGRAMS.md "Staff editions"): hidden from trainees, granted by an admin or (Staff Foundational) open to an account only an admin ticked Staff, results to the staff course. |
| `.github/scripts/staff-report.mjs` | 82 | 🎓 The completion report's figures and who may read them. |
| `.github/scripts/staff-report-email.mjs` | 42 | 🎓 The Monday email script, run against stand-ins for Google's services. |
| `.github/scripts/staff-report.cjs` | 40 | 🎓 The completion report page in a browser. |
| `.github/scripts/staff-login.mjs` | 227 | 👁 The LSH Staff sign-in: only accounts ticked Staff (the plain message for a trainee; an admin to the Admin sign-in; the Trainee sign-in still gives a Staff account the plain trainee session); the staff session reads program-progress, attendance, heartbeat, activity-logs and core/progress/attendance pages, and gets 403 on every admin write and other admin read; GET-only; unticking ends it; admins and trainees unchanged.; signed out after 8 hours without activity like an admin, and a refused staff page goes to the Staff sign-in saying why. |
| `.github/scripts/submission-marks.mjs` | 92 | ✓ / ✗ per question on a trainee's graded submission, without handing them the answer key. |
| `.github/scripts/username-case.mjs` | 68 | Usernames match without regard to capitals. |

**242 files, ~52,052 lines** (excluding images, node_modules and this map; 2026-12-28).

## Duplications kept on purpose

- Tiny helpers (`esc`, `$`, `render`, …) are re-declared per page by convention: the pages are standalone scripts with no module system.
- `PROGRAM_ORDER` + `TRACK_NAMES` (attendance.html ↔ progress-records.js, both checked against the server's program lists by `program-lists.mjs`) and `ARCHIVED_TOPICS` (app.js ↔ programs.html) are deliberate browser/server copies, each marked with a `keep in step` comment. (programs.html's `SSO_PROGRAMS` is no longer a copy: the page fills it from `/api/topics`.)
- `nameKey` and `csvq` exist once in the browser and once in Functions — the two runtimes can't share a module.

## Flagged for a decision (not changed by the audit)

- **`functions/_sim-guard.js` is effectively unused**: `sim-results.js` and `sim-ai.js` call `guardPublicSim` only when `requireSession` already failed, and the guard re-runs the same check and rejects — so its origin check and per-IP rate limit never apply to anyone, and the guest-identity branches behind it are unreachable. Either wire the guard in for signed-in non-admin sessions (activating the rate limit) or remove it; both change behavior, so neither was done here.
- **`functions/api/leaderboard.js`** re-implements `progress.js`'s submission aggregation; consolidating risks changing scores, so it stays, noted.
- **`functions/_attendance.js makeKv`** and **`program-progress.js`'s KV reader** are drifted siblings (throw-on-budget vs skip-and-note); merging them changes failure behavior.
- **Program-id → KV-prefix maps** exist in `_attendance.js`, `program-progress.js` and `call-results.js` with different shapes.
- **`functions/_utils.js generateAiReview`** tries Claude first through `_ai-gateway.js callClaude` (loaded with a dynamic import), then keeps its own Gemini key/model fallback outside `_ai-gateway.js`'s budgeted pool.
- **`wrangler.toml name`** is the CM course's project name, not this Pages project's; renaming could detach the deployment, so it is only noted.
- **Test-harness duplication**: the D1-over-`node:sqlite` stub (6 node tests) and the static-server/Chromium boilerplate (10 browser tests) are copy-pasted with drift.
- **Coverage gaps**: no test signs in through `/trainee-login.html`/`/registration.html` end to end, and the Docket/Records/eFiling/Email simulators plus attendance are load-only tested.
