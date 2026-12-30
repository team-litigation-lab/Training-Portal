// The Nexus Navigation Tour, beat by beat. Each beat is one or two spoken sentences over one screen:
//   ch     starts a new chapter (its name in the player's list)
//   shot   the screen to show (capture.js SHOTS); the next beats stay on it until another shot is named
//   on     what to point at: a selector, or several (their boxes joined). Left out, the whole screen shows
//   label  the few words in the corner of the picture
//   say    the narration, which is also the captions
//   secs   instead of say: a silent scene that long, told by its label (how something new gets in without recording the voice again)
// Edit the words here, then follow README.md to make the video again.
module.exports = [
{ ch: 'Welcome', shot: 'title', say: 'Welcome to LSH Nexus, your home for training at Legal Support Help. This tour shows you every part of the platform, and how to find it.' },
{ say: 'Watch it straight through on your first day. Later, use the chapter list to jump back to the part you need.' },

{ ch: 'Register and log in', shot: 'index', label: 'Main Portal', say: 'This is the Main Portal, the front door to everything.' },
{ on: 'a:has-text("Access LSH Academy Index")', label: 'Access LSH Academy Index', say: 'Press Access LSH Academy Index to sign in.' },
{ shot: 'reg', on: '.auth-card', label: 'Register', say: 'New to LSH? Register first. Enter your details, and pick your onboarding day. Your Batch ID comes from that date.' },
{ label: 'Wait for approval', say: 'An administrator approves your account, and then you can log in.' },
{ shot: 'login', on: '.auth-card', label: 'Log in once', say: 'Log in here with your username and password. If the page asks for a Google account first, choose your Legal Support Help one.' },
{ on: '.auth-forgot a', label: 'Forgot password?', say: 'If you forget your password, reset it here.' },
{ label: 'One log in', say: 'You sign in once. Your programs and tools then open without asking again.' },

{ ch: 'LSH Academy Index', shot: 'prog', label: 'LSH Academy Index', say: 'This is LSH Academy Index. Everything you need starts from this page.' },
{ on: '#announcement-ticker', label: 'Announcements', say: 'Announcements from your trainers run across the top.' },
{ on: '.top-clock', label: 'Clock', say: 'Beside them is a clock. You can change its time zone.' },
{ on: '#idx-user', label: 'Top bar', say: 'These buttons are your Blueprint, My Evaluations, the Training Survey, and Logout. We will open each one later.' },
{ on: '.sim-banner-row', label: 'Your five tools', say: 'This row holds your five tools: Atlas, Elev8, CommX, CaseWorX, and Devbox. Point at one to read what it is for.' },
{ on: '#idx-topics .tg-pi', label: 'Personal Injury Playbooks', say: 'Below are the training tracks, in three groups. First, Personal Injury Playbooks, with this tour and the Legal VA Foundational Track side by side.' },
{ on: '#idx-topics .tg-cross', label: 'Cross-Practice Playbooks', say: 'Next, Cross-Practice Playbooks, for other areas of law such as family, immigration, and real estate.' },
{ on: '#idx-topics .tg-beyond', label: 'Beyond-Legal Skills Playbooks', say: 'Last, Beyond-Legal Skills Playbooks: executive assistance, communication, bookkeeping, and more.' },
{ shot: 'aip', label: 'AI Proficiency Training: ten days, from first prompts to safe workflows', secs: 5.5 },
{ shot: 'web', label: 'Website Management Track: three hands-on days', secs: 4.5 },
{ shot: 'soc', label: 'Social Media Management Track: five hands-on days', secs: 4.5 },
{ shot: 'mock', label: 'Client Matching Essentials: practice a mock interview and get a score', secs: 5.5 },

{ ch: 'Track cards and access', shot: 'prog', on: '.topic-card:has-text("Legal VA Foundational")', label: 'Enter Program', say: 'Each card tells you where you stand. Approved means the program is open to you. Press Enter Program, and it opens in a new tab, already signed in.' },
{ on: '.topic-card:has-text("Health Subro")', label: 'Request Access', say: 'If a card says Request Access, press it once. Your request goes to an administrator.' },
{ on: '.topic-card:has-text("Case Management Track")', label: 'Awaiting Admin Approval', say: 'The card then says Awaiting Admin Approval. Keep the page open, and it changes to Enter Program once you are approved.' },
{ on: '.topic-card:has-text("Litigation Track")', label: 'Coming Soon', say: 'Coming Soon means the track is still being built.' },
{ on: '.idx-tour', label: 'Nexus Navigation Tour', say: 'And this card brings you back to this tour at any time.' },

{ ch: 'Inside a program', shot: 'ft', label: 'Program dashboard', say: 'Here is the Legal VA Foundational Track. Other programs may look a little different, but they work in a similar way.' },
{ on: '#ft-lessons', label: 'Lessons', say: 'Your lessons are the cards on the dashboard. A lock means your trainer has not opened that lesson for your batch yet.' },
{ on: '#ft-status', label: 'Your progress at a glance', say: 'This panel tracks your progress: lessons finished, tests, graded calls, and your certificate.' },
{ shot: 'ftsheet', label: 'My Progress & Performance', say: 'My Progress and Performance gathers your scores, and the feedback from your trainer, in one place.' },
{ shot: 'ftnotes', label: 'Notes', say: 'Notes is your own space for takeaways and your action plan. It saves on the device you are using, so download a copy to keep.' },
{ shot: 'fttools', label: 'Know Your Tools', say: 'Know Your Tools introduces each tool you will use in the training, with where to find it and what it does.' },
{ on: '#ft-back', label: 'Back to the Index', say: 'When you are done, LSH Academy Index in the top bar takes you back.' },

{ ch: 'LSH Atlas', shot: 'kb', label: 'LSH Atlas', say: 'LSH Atlas is your library of procedures, guides, and training notes. Look here first when you have a question.' },
{ on: '.hero', label: 'Search', say: 'Type what you need in the search box, or press a topic below it.' },
{ shot: 'kbsearch', label: 'Search results', say: 'Results show the guides that match, along with any glossary terms.' },
{ shot: 'kbgloss', label: 'Glossary', say: 'The Glossary explains legal and medical terms in plain English. Look one up, or browse by letter.' },
{ on: '#top-nav', label: 'Atlas top bar', say: 'The top bar also has the full Library, Featured guides, Videos, and Contributors.' },

{ ch: 'LSH Elev8 simulators', shot: 'hub', label: 'LSH Elev8', say: 'LSH Elev8 is where you practice real tasks with made-up cases. There are thirteen simulators. Your trainer will tell you which ones your program uses.' },
{ on: '[data-sim="call"]', label: '1 · Intake & Call Desk', say: 'Intake and Call Desk gives you live calls with an AI caller, for practice or for a grade.' },
{ on: '[data-sim="messaging"]', label: '2 · Client Chat & Triage', say: 'Client Chat and Triage is for text conversations with clients.' },
{ on: '[data-sim="automessaging"]', label: '3 · Auto-Reply Command', say: 'Auto-Reply Command has you take over threads that the firm’s automatic messages started.' },
{ shot: 'gcal', label: '4 · Calendar Command', say: 'In Calendar Command, you book, move, and cancel appointments on an attorney’s calendar. Check your work, then submit it to your trainer.' },
{ shot: 'email', label: '5 · Inbox Command Center', say: 'Inbox Command Center is a practice mailbox. File each email, reply where it is needed, and watch for phishing.' },
{ shot: 'docket', label: '6 · Docket & Deadline Engine', say: 'In the Docket and Deadline Engine, you read court notices and work out every deadline.' },
{ shot: 'records', label: '7 · Records Retrieval Desk', say: 'Records Retrieval Desk takes you through requesting medical records and bills, from authorization to follow-up.' },
{ shot: 'draft', label: '8 · LOR Drafting Studio', say: 'LOR Drafting Studio is for letters of representation. Draft the letter, then upload your finished PDF.' },
{ shot: 'packet', label: '9 · Demand Packet Builder', say: 'Demand Packet Builder puts a full demand packet into one PDF. It opens for Case Management and Medsum trainees.' },
{ shot: 'hub2', on: '[data-sim="drive"]', label: '10 · Case-File Drive Architect', say: 'Case-File Drive Architect has you build the firm’s folder structure in your own Google Drive.' },
{ shot: 'medsum', label: '11 · Med Sum & Demand Practice Lab', say: 'The Med Sum and Demand Practice Lab is a full week of work on one case file.' },
{ shot: 'immig', label: '12 · Immigration Tools Lab', say: 'The Immigration Tools Lab has practice copies of government sites, such as Case Status Online.' },
{ shot: 'efile', label: '13 · Court E-Filing Gateway', say: 'And in the Court E-Filing Gateway, you fix a filing folder, then file it in federal or state court.' },
{ shot: 'hub2', on: '#my-results', label: 'Your results', say: 'Scroll to the bottom of Elev8 to see your results. They are saved to your account, so you can see them on any computer.' },

{ ch: 'LSH CommX', shot: 'ring', label: 'LSH CommX', say: 'LSH CommX is your training phone. Use a headset, and allow the microphone when your browser asks.' },
{ on: ['[data-act="available"]', '[data-act="away"]'], label: 'Available or Away', say: 'Set yourself to Available when you are ready, or Away when you step out. Your trainer can see it.' },
{ on: '#device', label: 'Your phone', say: 'When a call comes in, answer it here. You can mute, hold, and transfer, just like a real front desk.' },
{ on: ['[data-act="hand"]', '#device .dk-practice'], label: 'Ask for a call, or Practice', say: 'Press Ask for a call to signal your trainer, or Practice to call with an AI caller.' },
{ shot: 'ringlogs', on: '#rc-tabs', label: 'Call Logs & Scenario Picker', say: 'Call Logs and Scenario Picker keeps your past calls, and has the practice scenarios, client messaging, and automated messaging.' },

{ ch: 'LSH CaseWorX', shot: 'cms', on: ['#cms-banner', '#tt-card'], label: 'LSH CaseWorX', say: 'LSH CaseWorX is the practice case management system. Every program uses it.' },
{ shot: 'fttools', on: '#ft-toolpic', label: 'Case files', say: 'Search for a client, open the case file, and move through its tabs, from the police report to notes and tasks.' },
{ label: 'Front Desk Drill', say: 'It also has a scored Front Desk Drill, and your own practice cases. Your work is saved for your trainer.' },

{ ch: 'LSH Devbox', shot: 'devbox', label: 'LSH Devbox', say: 'LSH Devbox lets you try practice versions of the systems that client firms use. Choose a group to see what is inside.' },
{ shot: 'devpath', on: '.pathpage', label: 'Follow one client', say: 'You can also follow one client across four systems, step by step. Choose an injury client, or a family law client.' },
{ on: '.pathpage a:has-text("Mass Tort Client")', label: 'There is a mass tort client to follow, too', secs: 4.5 },
{ shot: 'devclaim', label: 'A practice prototype', say: 'Each one opens with mock case files, so you can explore without breaking anything.' },
{ on: '#dv-practice', label: 'Practice tasks', say: 'Practice tasks are checked for you, and this counter shows how many you have done.' },

{ ch: 'Daily Digest', shot: 'prog', on: '#dd-float', label: 'Your Daily Digest', say: 'Back on the Index, press Your Daily Digest for one flash card a day.' },
{ shot: 'digest', on: '.dd-box', label: 'Today’s card', say: 'It takes about a minute. Everyone gets the same card, so talk about it with your batch.' },

{ ch: 'Blueprint, evaluations, and survey', shot: 'blue', label: 'Blueprint', say: 'Now, the top bar. Blueprint is a slide guide to the platform, for when you would rather read than watch.' },
{ shot: 'evals', label: 'My Evaluations', say: 'My Evaluations tracks your real-time scores and feedback for the activities you have submitted.' },
{ shot: 'report', label: 'Your trainer’s report', say: 'When your trainer sends a report, open it here to see what you did well and what to improve. You can download it as a PDF.' },
{ shot: 'survey', label: 'Training Survey', say: 'At the end of your training, tell us how it went in the Training Survey. Adding your name is optional.' },
{ shot: 'prog', on: '#idx-user button', label: 'Logout', say: 'And always log out when you use a shared computer.' },

{ ch: 'Your first steps', shot: 'steps', on: '#s1', label: 'First steps', say: 'So, here are your first steps. One: bookmark LSH Nexus.' },
{ on: '#s2', label: 'First steps', say: 'Two: open the Legal VA Foundational Track, or request the program your trainer gave you.' },
{ on: '#s3', label: 'First steps', say: 'Three: look around Atlas, and try one simulator.' },
{ on: '#s4', label: 'Need help?', say: 'If something is not working, message your trainer with your name, your Batch ID, and a screenshot.' },
{ shot: 'title', say: 'That is LSH Nexus. Welcome aboard, and enjoy your training.' },
];
