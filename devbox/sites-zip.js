// LSH Devbox: Nexus ZIP, the postal ZIP Code lookup after the USPS's Look Up a ZIP Code. The three forms, their tabs and their "not found" message
// follow the live site as seen in December 2026. The live site gave no result to an automated visit, so the three RESULT pages are ours, in the site's
// style (see SIMULATORS.md). Street addresses and the last four digits are invented; the cities and five-digit codes are real.
window.CMS_SITES.push((H,K)=>{
const {esc,save,render,toast,ask,go,A,F,did}=H,{opts,out}=K,b=(t,a,d='',c='lk')=>`<button type="button" class="${c}" data-a="${a}" ${d}>${t}</button>`,TM='<sup>™</sup>';
const ST=[['AZ','AZ - Arizona'],['CA','CA - California'],['NV','NV - Nevada'],['TX','TX - Texas']];
// [street, unit, city, state, ZIP, four more, details]; units: the building needs a unit number
const D=(street,unit,city,st,zip,four,o={})=>({street,unit,city,st,zip,four,rt:'C012',co:'LOS ANGELES',kind:'S',biz:'N',vac:'N',...o});
const L=[
D('2318 JACARANDA LN','','WHITTIER','CA','90601','2247'),D('2318 JACARANDA CT','','WHITTIER','CA','90605','1816',{rt:'C031'}),
D('1187 ROSEMONT AVE','','PASADENA','CA','91103','1530',{rt:'C007'}),D('2276 BRIGDEN RD','','PASADENA','CA','91104','3318',{vac:'Y',rt:'C019'}),
D('2740 FLETCHER DR','','LOS ANGELES','CA','90039','4400',{kind:'H',need:1}),D('2740 FLETCHER DR','STE 4','LOS ANGELES','CA','90039','4412',{kind:'H',biz:'Y'}),D('2740 FLETCHER DR','STE 9','LOS ANGELES','CA','90039','4417',{kind:'H',biz:'Y'}),
D('4300 SOTO COMMERCE WAY','','VERNON','CA','90058','2106',{biz:'Y'}),D('PO BOX 58114','','VERNON','CA','90058','8114',{kind:'P',rt:'B014'}),
D('5225 TRAINING DR','','RIVERSIDE','CA','92507','4418',{co:'RIVERSIDE',biz:'Y'}),D('3900 EXAMPLE AVE','','RIVERSIDE','CA','92506','3120',{co:'RIVERSIDE',biz:'Y'})];
const C={'WHITTIER|CA':['90601','90602','90603','90604','90605','90606','90607','90608','90609','90610','90612'],'BISHOP|CA':['93514','93515']};
const Z={90601:['WHITTIER CA'],90605:['WHITTIER CA'],91103:['PASADENA CA'],91104:['PASADENA CA'],90039:['LOS ANGELES CA'],90058:['LOS ANGELES CA','VERNON CA'],92506:['RIVERSIDE CA'],92507:['RIVERSIDE CA'],93514:['BISHOP CA']};
const SUF={STREET:'ST',AVENUE:'AVE',LANE:'LN',DRIVE:'DR',ROAD:'RD',COURT:'CT',BOULEVARD:'BLVD',SUITE:'STE',UNIT:'STE','#':'STE',APT:'STE'},norm=t=>String(t||'').toUpperCase().replace(/[.,]/g,' ').replace(/#/g,' # ').replace(/P\s+O\s+BOX/,'PO BOX').trim().split(/\s+/).map(w=>SUF[w]||w).join(' ');
const S=()=>K.st('zip',()=>({a:{},c:{},z:{},ra:null,rc:null,rz:null,bad:''}));
const T=[['home',`ZIP Code${TM} by Address`],['city',`ZIP Code${TM} by City and State`],['cities',`Cities by ZIP Code${TM}`]],MISS='Unfortunately, this information wasn’t found. Please double-check it and try again.';
const top=k=>`<div class="zpu">${['🌐 English','⌖ Locations','🎧 Support','Informed Delivery','Register / Sign In'].map(x=>out(x)).join('')}</div><header class="zph"><b class="word">NEXUS<i>ZIP</i></b><nav>${['Quick Tools','Send','Receive','Shop','Business','International','Help'].map((x,i)=>out(x,i?'':'on')).join('')}${out('Site search','','🔍')}</nav></header><div class="zpt"><h1>Look Up a ZIP Code${TM}</h1><nav>${T.map(([h,t])=>b(t,'zptab',`data-k="${h}" ${h===k?'aria-current="page"':''}`)).join('<i aria-hidden="true">/</i>')}<i aria-hidden="true">/</i>${out('FAQs','','FAQs <em>›</em>')}</nav></div>`;
const foot=()=>`<footer class="zpft"><b class="word">NEXUS<i>ZIP</i></b><div>${[['HELPFUL LINKS',['Contact Us','Site Index','FAQs']],['ABOUT',['Newsroom','Service Updates','Forms & Publications']],['OTHER SITES',['Business Gateway','Postal Explorer','Inspector General']],['LEGAL INFORMATION',['Privacy Policy','Terms of Use','Accessibility Statement']]].map(([h,l])=>`<section><h2>${h}</h2>${l.map(x=>out(x)).join('')}</section>`).join('')}</div><p>A practice copy for training. It is not an official website, and its street addresses are invented.</p></footer>`;
const bad=k=>!!k&&S().bad===k,inp=(n,l,v,k,p='')=>`<label>${l}<input name="${n}" value="${esc(v||'')}" placeholder="${p}" autocomplete="off" ${bad(k)?'aria-invalid="true"':''}></label>`,sel=(v,k,l='State')=>`<label>${l}<select name="s" ${bad(k)?'aria-invalid="true"':''}>${opts(ST,v,'Select')}</select></label>`,err=k=>bad(k)?`<p class="er" role="alert">${MISS}</p>`:'';
const shell=(t,lead,req,f,body)=>`<h2>${t}</h2><p class="ld">${lead}</p><p>${req}</p><form data-f="${f}">${body}<div class="wd"><button class="fnd">Find</button></div></form>`,line=r=>`${r.street}${r.unit?' '+r.unit:''}<br>${r.city} ${r.st} <b>${r.zip}-${r.four}</b>`;
const typed=l=>`<div class="you"><h3>You entered:</h3><p>${l.filter(Boolean).map(esc).join('<br>')}</p>${b('Edit and search again','zpedit','','lk')}</div>`;
const DET=r=>[['Carrier route',r.rt],['County',r.co],['Record type',{S:'S (street)',H:'H (building with units)',P:'P (PO Box)'}[r.kind]],['Business address',r.biz],['Vacant',r.vac],['Unit number missing',r.need?'Y':'N']];
const V={
home:()=>{const q=S().a;return shell('ZIP Code™ by Address',`Enter a street address along with city and state OR enter a street address and ZIP Code${TM}. ${b('i','zpinfo','aria-label="About this search"','inf')}`,'*indicate a required field','zpaddr',`${inp('co','Company',q.co)}<span></span><div>${inp('t','*Street Address',q.t,'a')}${err('a')}</div>${inp('u','Apt/Suite/Other',q.u)}${inp('c','City',q.c,'a')}${sel(q.s,'a')}${inp('z',`ZIP Code${TM}`,q.z,'','Enter ZIP Code™')}`)},
city:()=>{const q=S().c;return shell('ZIP Code™ by City and State','Complete the two fields below to see a complete list.','*indicate a required field','zpcity',`<div>${inp('c','*City',q.c,'c')}${err('c')}</div>${sel(q.s,'c','*State')}`)},
cities:()=>{const q=S().z;return shell('Cities by ZIP Code™',`Enter a ZIP Code${TM} to see the cities it covers.`,'*indicates a required field','zpzip',`<div>${inp('z',`*ZIP Code${TM}`,q.z,'z')}${err('z')}</div>`)},
ra:()=>{const q=S().a,l=(S().ra||[]).map(i=>L[i]);return `<h2>ZIP Code™ by Address</h2>${typed([q.co,`${q.t||''} ${q.u||''}`,`${q.c||''} ${q.s||''} ${q.z||''}`])}<p class="ld">If more than one address matches the information you gave, narrow your search with a street address and, if there is one, a unit number.</p><ul class="zprs">${l.map(r=>`<li><p>${q.co?esc(q.co.toUpperCase())+'<br>':''}${line(r)}</p>${r.need?'<p class="er">This building needs an apartment or suite number.</p>':''}<details><summary>Show mailing details</summary><dl>${DET(r).map(([a,c])=>`<dt>${a}</dt><dd>${c}</dd>`).join('')}</dl></details></li>`).join('')}</ul>`},
rc:()=>{const q=S().c,l=S().rc||[];return `<h2>ZIP Code™ by City and State</h2>${typed([`${q.c||''} ${q.s||''}`])}<h3>ZIP Codes${TM} in ${esc(`${q.c||''} ${q.s||''}`.toUpperCase())}</h3><ul class="zpl">${l.map(z=>`<li>${z}</li>`).join('')}</ul>`},
rz:()=>{const l=Z[S().z.z]||[''];return `<h2>Cities by ZIP Code™</h2>${typed([S().z.z])}<h3>Recommended city name</h3><p class="zpbig">${l[0]}</p><h3>Other city names recognized for addresses in this ZIP Code${TM}</h3><p class="zpbig">${l.slice(1).join('<br>')||'None'}</p>`}};
const end=(k,ok,h)=>{S().bad=ok?'':k;save();if(ok)go('zip',h);else render()};
F.zpaddr=(_,v)=>{const s=S(),t=norm(v.t),m=t.match(/^(.*?)\s(STE\s(?:STE\s)?\S+)$/),u=norm(v.u||(m?m[2]:'')).replace(/^(STE\s)+/,''),st=m?m[1]:t,c=norm(v.c),z=String(v.z||'').trim().slice(0,5);s.a={...v};
 if(!t)return toast('Enter a street address');if(!(c&&v.s)&&!z)return toast('Enter a city and state, or a ZIP Code');
 // a street typed without its last word (Lane or Court) brings up every street of that name
 const hit=L.map((r,i)=>i).filter(i=>{const r=L[i];return (r.street===st||(/^\d+ /.test(st)&&r.street.replace(/ \w+$/,'')===st))&&(!c||r.city===c||(Z[r.zip]||[]).includes(`${c} ${r.st}`))&&(!v.s||r.st===v.s)&&(!z||r.zip===z)}),l=u?hit.filter(i=>L[i].unit==='STE '+u):hit.filter(i=>!L[i].unit);
 s.ra=l.length?l:hit.filter(i=>L[i].need);if(s.ra.length===1&&!L[s.ra[0]].need){const r=L[s.ra[0]];did(r.street==='2318 JACARANDA LN'?'plus':'unit',null,{z:r.zip+r.four})}end('a',s.ra.length,'ra')};
F.zpcity=(_,v)=>{const s=S(),k=`${norm(v.c)}|${v.s}`;s.c={...v};if(!v.c||!v.s)return toast('Fill in both boxes');s.rc=C[k]||[...new Set(L.filter(r=>`${r.city}|${r.st}`===k).map(r=>r.zip))];end('c',C[k],'rc')};
F.zpzip=(_,v)=>{const s=S(),z=String(v.z||'').trim().slice(0,5);s.z={z};if(!/^\d{5}$/.test(z))return toast('A ZIP Code has five digits');end('z',Z[z],'rz')};
A.zptab=d=>{S().bad='';save();go('zip',d.k)};
A.zpedit=()=>{const k=location.hash.split('-')[1];go('zip',{ra:'home',rc:'city',rz:'cities'}[k]||'home')};
A.zpinfo=()=>ask(`<div class="form"><h2>ZIP Code by Address</h2><p>Leave out punctuation. Add the apartment or suite number when there is one: without it, mail to a large building can come back.</p><footer>${b('Close','shut','','go')}</footer></div>`);
const sheet=()=>K.sheet('zip',[['vac','Brennan estate: is the house at 2276 Brigden Road, Pasadena listed as vacant?','sel','Answer',['Yes, vacant','No, not vacant']],['count','Delgado: how many ZIP Codes does Whittier, California have?','number','How many'],['name','Halvorsen Logistics writes “Vernon, CA 90058”. The city name the site recommends for 90058','text','City']]);
const view=([k])=>{const has={ra:S().ra,rc:S().rc,rz:Z[S().z.z]};if(!V[k]||(k in has&&!has[k]))k='home';return `<div class="zpx">${top({ra:'home',rc:'city',rz:'cities'}[k]||k)}<main>${V[k]()}</main>${foot()}</div>${sheet()}`};
return {zip:{n:'Nexus ZIP',like:'USPS ZIP Lookup',icon:'📮',fn:'Mailing address check',spec:'Every practice area',best:'Anyone who mails letters, demands or served papers',
 about:'The free mailing address check. It gives the full nine-digit ZIP Code and the correct way to write an address.',
 how:'Pick a tab, type what you know and press Find. Open the mailing details under an address to see if it is a business or vacant.',
 do:[['plus','Delgado: get the full nine-digit ZIP Code for the house at 2318 Jacaranda Lane, Whittier. There is a Jacaranda Court too',null,x=>x.z==='906012247'],
  ['unit','Thornquist: the studio is Suite 9 at 2740 Fletcher Drive, Los Angeles. Look it up with its suite number',null,x=>x.z==='900394417'],
  ['vac','Brennan estate: look up 2276 Brigden Road, Pasadena, open its mailing details, and say if the house is vacant',null,x=>/^Yes/.test(x.v)],
  ['count','List the ZIP Codes for Whittier, California, and write how many there are',null,x=>x.v.trim()==='11'],
  ['name','Look up 90058 under Cities by ZIP Code and write the recommended city name',null,x=>/^los angeles(,?\s*ca)?$/i.test(x.v.trim())]],
 pages:()=>['home','city','cities','ra','rc','rz'],view}};
});
