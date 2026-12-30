// The drawings on the start page cards ("add segregators and graphics", Sandy, December 2026): one per group (`USE` in lab.js), all in the same navy, gold and pale
// blue. A new group needs its own drawing here. N navy, B mid blue, L pale blue, G gold, D dark gold, W white.
(()=>{
const N='#132a5c',B='#2f55a4',L='#cfdcf5',G='#f5c451',D='#c9a85a',W='#fff';
const r=(x,y,w,h,f,q=2,s='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${s}/>`;
const c=(x,y,q,f,s='')=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${s}/>`;
const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const l=(d,k,w=3)=>`<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ground=`<ellipse cx="50" cy="74" rx="44" ry="4" fill="${N}" opacity=".14"/>`;
const person=(x,y,k,h)=>c(x,y,7,h)+p(`M${x-12} ${y+22}a12 12 0 0 1 24 0z`,k);
const art={
// a clipboard with a pulse line, and an arm sling cross
injury:r(18,8,46,64,N,5)+r(23,16,36,51,W)+r(31,4,20,9,G,3)+l('M27 38h8l4-9 6 17 4-8h6',B)+r(28,52,26,3,L,1)+r(28,58,18,3,L,1)+c(74,54,16,G)+r(71,44,6,20,W,1)+r(64,51,20,6,W,1),
// the scales on a base, with a gavel block
general:r(47,10,6,54,N)+r(32,64,36,8,N,3)+c(50,10,5,G)+l('M18 20h64',N,4)+l('M22 21L11 45M22 21l11 24M78 21L67 45M78 21l11 24',D,2)+p('M8 45h28a14 12 0 0 1-28 0z',G)+p('M64 45h28a14 12 0 0 1-28 0z',G),
// a bottle, two pills and many claimants
mass:r(14,22,34,50,B,6)+r(12,10,38,12,N,3)+r(14,36,34,22,W,0)+r(19,41,24,3,L,1)+r(19,48,16,3,L,1)+`<g transform="rotate(-28 72 34)">${r(56,26,34,16,G,8)}${p('M73 26h9a8 8 0 0 1 0 16h-9z',W)}<rect x="56" y="26" width="34" height="16" rx="8" fill="none" stroke="${N}" stroke-width="2"/></g>`+c(68,62,10,L)+l('M61 62h14',N,2)+c(88,62,8,G),
// a passport and a stamp
immigration:r(16,6,44,66,N,5)+c(38,32,13,'none',`stroke="${G}" stroke-width="2.4"`)+l('M25 32h26M38 19c-8 8-8 18 0 26M38 19c8 8 8 18 0 26',G,1.8)+r(27,54,22,3,G,1)+r(31,60,14,3,G,1)+r(58,40,32,26,W,3,`stroke="${B}" stroke-width="2.4"`)+l('M65 53l6 6 12-12',G,4),
// a ledger, coins and a rising chart
accounting:r(12,12,50,60,W,4,`stroke="${N}" stroke-width="3"`)+r(12,12,50,12,N,4)+r(20,50,7,14,L,1)+r(31,42,7,22,B,1)+r(42,33,7,31,G,1)+[68,61,54].map(y=>`<ellipse cx="78" cy="${y}" rx="14" ry="5.5" fill="${G}" stroke="${N}" stroke-width="1.6"/>`).join('')+c(78,32,11,G,`stroke="${N}" stroke-width="2"`)+l('M78 26v12M81.500 28.500c-6-2.500-8.500 2-3.500 3.500s2.500 6.500-3.500 3.500',N,1.8),
// two people and a new inquiry
business:person(30,34,B,L)+c(30,34,7,'none',`stroke="${N}" stroke-width="2"`)+person(52,40,N,G)+r(58,8,34,24,G,5)+p('M64 30v10l9-9z',G)+r(64,15,22,3,W,1)+r(64,22,14,3,W,1)+r(14,66,56,6,N,3),
// a headset over a ticket
support:l('M22 46V36a28 28 0 0 1 56 0v10',N,6)+r(14,40,14,24,G,6)+r(72,40,14,24,G,6)+l('M79 64c0 7-8 9-18 9',N,3)+c(58,72,4,N)+r(36,32,28,26,B,5)+p('M42 57v9l9-9z',B)+c(43,45,2.600,W)+c(50,45,2.600,W)+c(57,45,2.600,W),
// a desk phone with a screen, and calls coming in
phone:r(14,30,58,42,N,6)+r(12,16,62,13,B,6)+r(34,37,32,12,L,2)+[0,1,2].map(i=>[0,1].map(j=>r(35+i*11,54+j*8,8,5,i===2&&j?G:W,1)).join('')).join('')+r(19,37,9,28,B,3)+l('M80 20a14 14 0 0 1 0 18M86 13a24 24 0 0 1 0 32',G,3.500),
// a task board
work:r(8,8,84,58,N,5)+r(13,18,22,43,W)+r(39,18,22,43,W)+r(65,18,22,43,W)+r(16,22,16,9,G)+r(16,34,16,9,L)+r(42,22,16,9,B)+r(42,34,16,9,G)+r(42,46,16,9,L)+r(68,22,16,9,L)+l('M71 41l4 4 7-8',D,3)+c(14,13,1.600,G)+c(20,13,1.600,W)+r(42,66,16,6,B,0),
// a clinic
medical:r(14,26,72,46,W,3,`stroke="${N}" stroke-width="3"`)+r(32,10,36,62,B,3)+c(50,25,10,W)+r(48,18.500,4,13,D,1)+r(43.500,23,13,4,D,1)+r(43,52,14,20,G,1)+[20,72].map(x=>r(x,35,8,9,L,1)+r(x,51,8,9,L,1)).join('')+r(37,40,8,7,W,1)+r(55,40,8,7,W,1),
// a folder of records, sealed
medrec:p('M10 18a4 4 0 0 1 4-4h20l7 8h41a4 4 0 0 1 4 4v42a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z',N)+r(20,8,48,40,W,2,`stroke="${L}" stroke-width="2"`)+r(27,16,28,3,B,1)+r(27,23,34,3,L,1)+p('M10 34h76v34a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z',G)+c(48,53,12,W)+r(45.500,45,5,16,N,1)+r(40,50.500,16,5,N,1),
// a courthouse in a browser window
sites:r(6,6,88,66,W,5,`stroke="${N}" stroke-width="3"`)+p('M6 11a5 5 0 0 1 5-5h78a5 5 0 0 1 5 5v8H6z',N)+c(14,12.500,2,G)+c(21,12.500,2,W)+r(30,10,56,5,B,2.500)+p('M50 24l25 12H25z',G)+r(27,37,46,4,N,1)+[31,42,53,64].map(x=>r(x,42,5,18,B,1)).join('')+r(25,60,50,5,N,1)
};
window.CMS_ART=k=>art[k]?`<svg viewBox="0 0 100 80">${ground}${art[k]}</svg>`:'';
})();
