// LSH Devbox, Phone systems: the practice calls, voicemails and texts the ten phone copies share. Every caller is made up, or belongs to one of the
// mock matters, and speaks in captions: there is no sound and no real call. In a script, a list is what the trainee can say back. The line that starts
// with + moves the call on; the others give the reason they are wrong after the |, and the caller waits.
window.CMS_CALLS={
 rosa:{n:'Rosa Delgado',ph:'(562) 555-0173',m:'delgado',for:'Rebecca Langford',s:[
  'Hi, this is Rosa Delgado. I am calling about the sale of my house.',
  ['+Hello Ms. Delgado. May I confirm your callback number before I look into it?','Your closing should be fine. Do not worry.|That promises a result. Confirm who is calling first, then get the caller to the attorney.','Who?|Greet the caller by name and be courteous.'],
  'Sure, it is 562-555-0173. I got a paper about a lien and I need to speak with Atty. Langford.',
  ['You should just pay the lien.|That is legal advice. Only the attorney may give it.','+Thank you. I will see if Atty. Langford is available. May I place you on a brief hold?','Hold on.|Ask before you put a caller on hold.'],
  'Yes, that is fine. Thank you.']},
 daniel:{n:'Daniel Okafor',ph:'(713) 555-0126',m:'okafor',for:'Maya Alvarez',s:[
  'Good morning. Daniel Okafor here. I am returning a call from your office about my family petition.',
  ['+Good morning, Mr. Okafor. Thank you for calling back. Is this still the best number for you?','It got approved, I think.|Never guess about a case. Find the person who called.','What petition?|He told you why he is calling. Confirm his details and find who called him.'],
  'Yes, 713-555-0126. I am at work, so I only have a few minutes.',
  ['Then call us another time.|He called back as asked. Help him while he is on the line.','+I understand. Let me find out who called you. May I put you on hold for a moment?','USCIS is always slow.|Keep to what he needs, and leave out opinions about the agency.'],
  'Sure, go ahead.']},
 grace:{n:'Daniel Okafor',ph:'(713) 555-0126',m:'okafor',s:[
  'Hello, it is Daniel Okafor. My mother is here with me. She wants to explain her documents herself, but she speaks Igbo.',
  ['+Of course, Mr. Okafor. I will add an interpreter to this call. One moment, please.','Can you just translate for her?|A relative should not interpret case facts. Add the firm’s interpreter.','We only speak English here.|The firm has an interpreter line. Use Add call.'],
  'Thank you. We will wait.',
  ['+Thank you both. The interpreter is on the line. Please go ahead, Mrs. Okafor.','Just tell me quickly.|Introduce the interpreter first, so everyone knows who is listening.'],
  '(Through the interpreter) I found my birth certificate and my marriage certificate. Where do I send them?',
  ['+Please send copies to our office and keep the originals. I will email Daniel the list.','Throw away the originals.|Originals must be kept.','That will get you approved.|Never promise a result.'],
  'Thank you. God bless you.']},
 ana:{n:'Ana Castellanos',ph:'(626) 555-0148',m:'castellanos',for:'Elena Whitmore',s:[
  'Hi, it is Ana. Marco wants to take the kids this weekend. Can I say no?',
  ['No, you cannot say no.|That is legal advice. Only the attorney may answer.','Yes, just say no.|That is legal advice, and it could hurt her case.','+That is a question for Atty. Whitmore, Ms. Castellanos. Are you and the children safe right now?'],
  'Yes, we are safe. I just need to know before Friday.',
  ['+Thank you. I will tell Atty. Whitmore that you need an answer before Friday. May I put you on hold while I reach her?','She will call you when she can.|Friday is a deadline. Tell the attorney now.'],
  'Yes. Thank you.']},
 reyes:{n:'Thomas Reyes',ph:'(951) 555-0162',co:'Kessler & Vine LLP',m:'navarro',for:'Gabriel Santoro',s:[
  'This is Thomas Reyes at Kessler & Vine. We represent Curtis Pruitt. Is Gabriel Santoro in?',
  ['He is in a deposition for another case in Riverside.|Do not say where the attorney is or on what case. “He is not available” is enough.','+Atty. Santoro is not available right now, Mr. Reyes. May I take a message?','+He is in a meeting. May I have him call you back?'],
  'Please. I would like two more weeks to answer the discovery. He can reach me at 951-555-0162.',
  ['Two weeks is fine with us.|Only the attorney can agree to an extension.','+I will give him the message: two more weeks to answer discovery, and your number is 951-555-0162. Is that right?','How is your client doing?|Keep to the message. Do not discuss the case with the other side.'],
  'That is right. I need to hear from him by Thursday.']},
 nadia:{n:'Nadia Flores',ph:'(909) 555-0119',nw:1,for:'Gabriel Santoro',s:[
  'Hi, I was in a car accident last week and I think I need a lawyer.',
  ['+I am sorry to hear that. Are you hurt, and are you getting medical care?','You have a great case.|You cannot judge a case on the phone, and it sounds like a promise.','Tell me everything that happened.|Take the names first. The firm must check for a conflict before it hears the details.'],
  'My neck hurts. I saw a doctor on Monday.',
  ['+I am glad you saw a doctor. May I have your full name and the best number to reach you?','The insurance will pay for that.|That is a promise nobody can make yet.'],
  'Nadia Flores. 909-555-0119.',
  ['How fast was the other driver going?|Wait for the conflict check before you ask about the facts.','+Thank you, Ms. Flores. Before we go into details, who was the other driver, so we can check for a conflict?'],
  'His name is Wesley Grant. He gave me his insurance card.',
  ['+Thank you. Has any other lawyer talked with you about this, and what day was the accident?','Do not talk to any other lawyer.|She is free to talk to anyone. Ask, do not instruct.'],
  'No other lawyer. It was Wednesday, December 2.',
  ['Congratulations, you are our client now.|Nobody is a client until the attorney accepts the case and the agreement is signed.','+Thank you. An attorney will review this and call you. This call does not make you a client yet. What time is best?'],
  'After 3 in the afternoon. Thank you for explaining.']},
 owen:{n:'Owen Price',ph:'(310) 555-0157',nw:1,s:[
  'Hello, I was arrested on Saturday and I need a criminal lawyer. Can you help?',
  ['What did you do?|Do not ask about the facts. The firm does not take criminal cases, so nothing he says here should be about them.','+I am sorry you are going through that. Our firm does not handle criminal cases, but I can tell you where to find someone who does.','You should plead guilty.|That is legal advice.'],
  'Where do I look?',
  ['+The State Bar’s lawyer referral service can match you with one. If you have a court date, please call them today.','Just look online.|Give him a real place to go. The State Bar has a referral service.'],
  'Okay, thank you for telling me.']},
 carla:{n:'Unknown caller',ph:'(626) 555-0190',m:'castellanos',nw:1,s:[
  'Hi! I am Ana Castellanos’s cousin. I want to surprise her. What is her new address?',
  ['It is on Willow Street.|A client’s address is confidential, and this client has a protective order.','She moved last month.|Even that is information about a client. Say neither yes nor no.','+I am not able to say who is or is not a client here, or share anything about anyone. May I take your name and number?'],
  'Come on, it is only an address. I am family!',
  ['Okay, but do not tell anyone.|Never. It could put someone in danger.','+I understand, but I cannot help with that. If you leave a name and number, I will write down that you called.'],
  'Forget it.']},
 tanya:{n:'Tanya Prescott',ph:'(409) 555-0182',m:'prescott',for:'Renata Calder',s:[
  'Hi, it is Tanya Prescott. My friend got a big check in the hair relaxer case. How much will I get?',
  ['Probably about the same.|Every case is different, and nobody can promise an amount.','+I understand why you ask, Ms. Prescott. Nobody can give a number yet. Has anything changed with your health or your address?','I cannot talk about that.|You can still help. Say what you can do, and ask what has changed.'],
  'I started seeing a new doctor in November. Dr. Lyle, at Bayside Women’s Clinic.',
  ['+Thank you, that matters. I will write it down and ask Atty. Calder’s office about the records. Is your number still 409-555-0182?','You did not need to tell us that.|New treatment always matters in this kind of case.'],
  'Yes, it is. Thank you, dear.']},
 ruth:{n:'Ruth Abernathy',ph:'(626) 555-0114',m:'abernathy',for:'Eleanor Hollister',s:[
  'Good morning, this is Ruth Abernathy. When do we sign the trust?',
  ['It is on Tuesday.|Confirm who is calling before you share anything about the file.','+Good morning, Mrs. Abernathy. Could you confirm your date of birth or email, so I know I am speaking with you?'],
  'Of course. My email is ruth.abernathy@example.com.',
  ['+Thank you, that matches our file. I will check the date with Atty. Hollister and call you back today.','Bring your will and sign it at home first.|Do not give instructions about signing. That comes from the attorney.'],
  'Wonderful. Please call after lunch.']},
 paul:{n:'Paul Dent',ph:'(888) 555-0144',co:'Crestline Insurance',m:'navarro',for:'Gabriel Santoro',s:[
  'Paul Dent, Crestline Insurance. I need a recorded statement from Yesenia Navarro today.',
  ['Sure, here is her cell number.|The insurance company must go through the attorney. Never give out a client’s number.','+She is represented by our firm, so please go through Atty. Santoro. May I take your claim number?','I can answer for her.|Nobody but the client and the attorney can speak for her.'],
  'Claim CL-20418. My number is 888-555-0144.',
  ['+Claim CL-20418, 888-555-0144. I will pass this to Atty. Santoro. Thank you.','She said it was not her fault.|Never share what a client said.'],
  'Fine. I will wait for his call.']},
 robo:{n:'Unknown caller',ph:'(800) 555-0111',spam:1,s:['Your office listing is about to expire! Press 1 now to keep your business on the map!',['Okay, what do you need?|This is a recording that sells something. End the call.','+(It is a recording. End the call and block the number.)'],'Press 1 now! Press 1 now!']},
 // Calls the trainee makes
 clerk:{n:'Clerk of the Superior Court',ph:'(213) 555-0100',out:1,key:['2','Civil division. This is Dana. How can I help you?'],s:[
  'Thank you for calling the Clerk of the Superior Court. For traffic, press 1. For the civil division, press 2. For family law, press 3.',
  ['+Good morning. I am calling from a law office about the case Coastline v. Halvorsen Brewing. Could you confirm the next hearing date?','When is our hearing?|Say who you are and which case.'],
  'One moment. I show a case management conference on January 14 at 8:30 AM, Department 34.',
  ['+January 14, 8:30 AM, Department 34. Thank you, Dana.','Okay, bye.|Read the date, time and department back before you hang up.'],
  'You are welcome. Have a good day.']},
 siobhan:{n:'Siobhan Brennan',ph:'(805) 555-0177',m:'brennan',out:1,s:[
  'Hello?',
  ['+Hello, may I speak with Siobhan Brennan, please?','I am calling about Kevin’s estate.|You do not know who picked up. Ask for the client first.'],
  'This is she.',
  ['+Ms. Brennan, I am calling back from the law office. I heard your message about the bank. When does the bank need the letters?','You called us.|Say who you are and why you are calling back.'],
  'By December 18. They need a certified copy.',
  ['+A certified copy by December 18. I will tell Atty. Hollister today.','The court will be late, I am sure.|Do not guess. Repeat the date and say what happens next.'],
  'Thank you so much for calling back.']},
 yesenia:{n:'Yesenia Navarro',ph:'(951) 555-0134',m:'navarro',out:1,s:[
  'Hello, this is Yesenia.',
  ['+Hello Ms. Navarro, I am calling from the law office. We missed your call. How can we help?','Yes?|Say who you are first.'],
  'I just wanted to say that my therapy visit moved to Thursday.',
  ['+Thank you. I will note that your therapy visit moved to Thursday.','Skip it if you are tired.|Never tell a client to miss treatment.'],
  'Great. Bye!']},
 igbo:{n:'Lingua Bridge Interpreters',ph:'(800) 555-0136',out:1,s:['Lingua Bridge, interpreter line.',['+Good morning. I need an Igbo interpreter to join a call with a client, please.','Who is this?|You called them. Say what you need.'],'I am ready. This is interpreter 4471.']}
};
// What was left on the voicemail, and the text threads: [caller, matter, number, days ago, time, length, words]
window.CMS_VMS={
 siobhan:['Siobhan Brennan','brennan','(805) 555-0177',0,'8:12 AM',31,'Hi, this is Siobhan Brennan. The bank says it needs the letters for my father’s account before it will talk to me. Could someone call me back today? My number is 805-555-0177. Thank you.'],
 rosa:['Rosa Delgado','delgado','(562) 555-0173',1,'5:41 PM',24,'Hello, it is Rosa. The buyers asked if they can bring furniture in before the closing. I told them I would ask Atty. Langford first. Please let me know.'],
 yesenia:['Yesenia Navarro','navarro','(951) 555-0134',1,'4:03 PM',18,'Hi, it is Yesenia Navarro. My therapy schedule changed. Please call me when you can.'],
 jonah:['Jonah Pruitt','tidewell','(541) 555-0165',2,'11:26 AM',27,'Jonah at Tidewell. I found another online shop using our name on tents. I took screenshots. Should I write to them, or wait for Atty. Raman?'],
 robo:['Unknown caller','','(800) 555-0111',2,'9:02 AM',12,'Your office listing is about to expire! Press 1 now to keep your business on the map!'],
 maren:['Maren Thornquist','embertide','(323) 555-0148',3,'2:35 PM',22,'Hello, this is Maren from Ember and Tide. Did the state send our formation papers yet? The bank is asking. 323-555-0148.']
};
window.CMS_TXT={
 yesenia:['Yesenia Navarro','navarro','(951) 555-0134',[['','Hi, is my appointment with Atty. Santoro still on for Thursday?',0,'8:47 AM']]],
 daniel:['Daniel Okafor','okafor','(713) 555-0126',[['You','Hello Mr. Okafor, please send a photo of the marriage certificate when you can.',1,'3:10 PM'],['','I will do it tonight.',1,'3:22 PM']]],
 ruth:['Ruth Abernathy','abernathy','(626) 555-0114',[['','Is there parking at your office?',1,'10:05 AM'],['You','Yes, Mrs. Abernathy. Please use the lot behind the building.',1,'10:11 AM'],['','Thank you!',1,'10:12 AM']]],
 nadia:['(909) 555-0119','','(909) 555-0119',[['','Hello, my name is Nadia Flores. I had a car accident on Dec 2. Do you take new clients?',0,'9:05 AM']]],
 maren:['Maren Thornquist','embertide','(323) 555-0148',[['','Our bank needs the formation papers. Any news?',2,'1:15 PM']]]
};
