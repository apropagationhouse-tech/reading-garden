
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* months roll on forever: 2027 months keep their plain names ('March'), later years add the year ('March 2028') */
const NOWY=Math.max(2027,new Date().getFullYear());let YR=NOWY;
const TEST='December 2026',mlab=(i,y)=>MONTHS[i]+(y>2027?' '+y:''),yMonths=y=>MONTHS.map((_,i)=>mlab(i,y)),ML=[TEST];for(let y=2027;y<=NOWY;y++)ML.push(...yMonths(y));
const yearOf=m=>+(/\d{4}$/.exec(m||'')||[2027])[0],chartMonths=()=>YR===2027&&S.countTest!==false?[TEST,...MONTHS]:yMonths(YR),sh=m=>m===TEST?'Dec 26':m.slice(0,3)+(yearOf(m)>2027?' '+m.slice(-2):'');
const O={
 status:['read','reread','currently reading','paused','did not finish'],
 gender:['Female','Male','Non-Binary','Trans'],
 genre:['Anthology / Collection','Climate Fiction','Contemporary Fiction','Dystopian Fiction','Fantasy','General Nonfiction','Genre Mash-Up','Graphic Novels','Historical Fiction','Horror','Literary Fiction','Memoirs / Essays','Mystery','Other','Poetry','Religious/Spiritual','Romance','Romantasy','Sci-Fi','Self-Help','Short Stories','Thriller','True Crime'],
 format:['Hardback','Paperback','Audiobook','eBook','ElevenReader'],
 audience:['Adult','New Adult','YA','Middle Grade',"Children's"],
 debut:['Debut','New-To-Me','Repeat Author'],
 source:['Amazon','Audible','Book Box','Bookstore','Borrowed','Everand','Gifted','Hoopla','Kindle','Kindle Unlimited','Libby','Library','Little Free Library','Libro.fm','NetGalley','Other','Owned','Publisher'],
 social:['Solo','Buddy read','Book club','Read-along','Read aloud','Book & screen'],
 tags:['Couldn\'t put down','Comfort read','Slow burn','Mind-changing','Would reread','Gift-worthy','Forgettable','Spicy','Pick of the month','Weed of the month','Series favourite','Series least favourite'],
 div:['Book: BIPOC rep','Book: LGBTQ+ rep','Book: disability rep','Book: neurodivergent rep','Book: own voices','Author: BIPOC','Author: LGBTQ+','Author: disabled','Author: neurodivergent','Translated work'],
 sstatus:['In Progress','Caught Up','Complete','Abandoned'],
 tloc:['On my shelf','Kindle','Kindle Unlimited','eBook','Audiobook','Library hold','Wishlist'],
 tstatus:['want to read','book club','want to reread','maybe','paused','read'],
 ttype:['Standalone','Series','Non Fiction','Classic'],
 own:['Bought','Gifted','Owned','Borrowed','Passed on'],
 pubs:['Algonquin','Anchor Books','Atria Books','Avon','Ballantine','Bantam','Berkley','Bloomsbury','Celadon','Del Rey','Doubleday','Dutton','Ecco','Farrar, Straus & Giroux','Flatiron','Forge','G.P. Putnam','Grand Central','Graywolf','Grove','Hachette','Harlequin','Harper','HarperTeen','Henry Holt','Hogarth','Houghton Mifflin Harcourt','Indie Publisher','Knopf','Little, Brown','Mariner','Minotaur','Orbit','Penguin Press','Picador','Random House','Riverhead','Scholastic','Scribner','Self-Published','Simon & Schuster','Sourcebooks','St. Martin\'s Press','Tor','Viking','Vintage','W.W. Norton','William Morrow']
};
const NFG=new Set(['General Nonfiction','Memoirs / Essays','Religious/Spiritual','Self-Help','True Crime']);
const HC={yellow:'#f2d03b',pink:'#f07ba6',orange:'#f09246',green:'#72b24c',aqua:'#3cb8c6'};
const HL={
 fic:{name:'Fiction highlights',sub:'For stories: mark what you feel, who people are, and what the book is quietly building.',items:[
  ['yellow','Beautiful lines','Prose you’d read aloud: a perfect sentence, image or line of dialogue.','Leaves · Writing'],
  ['pink','Felt it','Moments that made you laugh, ache, gasp or tear up.','Bloom · Feeling'],
  ['green','Character growth','What reveals who someone is, or shows them changing.','Stem · Characters'],
  ['aqua','World & clues','Setting, lore, rules of the world, foreshadowing, details to remember later.','Light · World & mood'],
  ['orange','Big questions','Themes, things to bring to book club, and anything you disagree with.','Roots · Story']]},
 nf:{name:'Nonfiction highlights',sub:'For learning: separate what the author claims, what backs it up, and what you’ll do with it.',items:[
  ['yellow','Key idea','Main claims, definitions and the core of each chapter’s argument.','Stem · Clarity'],
  ['aqua','Evidence','Studies, data, stats and examples worth citing or checking.','Roots · Foundation'],
  ['green','Try this','Steps, practices and advice you want to act on — your growth list.','Bloom · Usefulness'],
  ['pink','Hits home','Lines that connect to your own life, or that you’ll want to quote.','Fruit · Enjoyment'],
  ['orange','Question it','Doubts, pushback, and things to look up or talk through.','Light · Insight']]}
};
const RK=['rc','rs','rp','rt','re','rj'];
const RUB={
 fic:{name:'Fiction rubric',items:[['Roots','Story','Does the plot hold together and pull you forward?','aimless','steady','couldn’t stop'],['Stem','Characters','Do they feel alive, and do they change?','flat','believable','unforgettable'],['Leaves','Writing','Prose, voice and dialogue.','clunky','clean','beautiful'],['Light','World & mood','Setting, atmosphere, how fully you sank in.','thin','vivid','lived there'],['Bloom','Feeling','How much it moved you or stayed with you.','nothing','touched','wrecked me'],['Fruit','Enjoyment','Your gut-level pleasure in reading it.','a chore','liked it','loved it']]},
 nf:{name:'Nonfiction rubric',items:[['Roots','Foundation','Research, evidence and accuracy.','shaky','sound','rock solid'],['Stem','Clarity','Structure and how easy it is to follow.','muddled','clear','effortless'],['Leaves','Writing','Voice and readability.','dry','readable','gripping'],['Light','Insight','New ideas or a new way of seeing.','nothing new','some sparks','eye-opening'],['Bloom','Usefulness','Will it change what you do or think?','no','a little','already acting on it'],['Fruit','Enjoyment','Your gut-level pleasure in reading it.','a chore','liked it','loved it']]}
};
const LIB=new Set(['Library','Libby','Hoopla','Borrowed']);

/* ---------- state + saving ---------- */
const KEY='reading-tracker-2027';
let S={goal:52,countTest:true,clubName:'',clubRule:{nth:1,dow:4},books:[],series:[],tbr:[],quotes:[],club:[],days:[],sess:[],journal:[],sparks:[]},BASE=null;
const YFN={};
const YB=()=>S.books.filter(b=>b.month===TEST?YR===2027&&S.countTest!==false:yearOf(b.month)===YR);
try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&Array.isArray(c.books)){BASE=c._base;delete c._base;S={...S,...c}}if(!Array.isArray(S.club))S.club=[];if(!Array.isArray(S.days))S.days=[];if(!Array.isArray(S.sess))S.sess=[];if(!Array.isArray(S.journal))S.journal=[];if(!Array.isArray(S.sparks))S.sparks=[]}catch(e){}
const stat=$('#savestat');
let RDB=null,refs=null,dirty=new Set(),busy=false,tmr=null;
stat.textContent='Saved on this device';
/* ---------- saving + live sync: every list is merged item by item against the last synced copy, so two devices never overwrite each other ---------- */
const PARTS=['meta','books','series','tbr','quotes','club','journal','sess','days','sparks'];
const copyOf=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const canon=x=>Array.isArray(x)?'['+x.map(canon).join()+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join()+'}':JSON.stringify(x)??'null';
const same=(a,b)=>canon(a)===canon(b);
const metaOf=()=>({goal:S.goal,countTest:S.countTest,resAt:S.resAt||0,clubName:S.clubName||'',clubRule:S.clubRule||null,prompts:S.prompts||{},...(S.name?{name:S.name}:{}),...(S.look?{look:S.look}:{}),...(S.astro?{astro:S.astro}:{}),...(S.night?{night:S.night}:{}),...(S.kept?{kept:S.kept}:{}),...(S.cycle?{cycle:S.cycle}:{}),...(S.cycset?{cycset:S.cycset}:{}),...(S.decDone?{decDone:1}:{}),...(S.r5?{r5:S.r5}:{}),...(S.r5w?{r5w:S.r5w}:{}),...(S.r10?{r10:S.r10}:{}),...(S.r16?{r16:S.r16}:{})});
const getP=p=>p==='meta'?metaOf():S[p];
function setP(p,v){if(p!=='meta'){if(Array.isArray(v))S[p]=v;return}if(!v||typeof v!=='object')return;S.goal=num(v.goal)||52;if(typeof v.clubName==='string')S.clubName=v.clubName;if('clubRule' in v)S.clubRule=v.clubRule;if(v.prompts&&typeof v.prompts==='object')S.prompts=v.prompts;if(v.decDone)S.decDone=1;if(typeof v.name==='string')S.name=v.name;['look','astro','night','kept','cycle','cycset','r5','r5w','r10','r16'].forEach(k=>{if(v[k]&&typeof v[k]==='object')S[k]=v[k]});S.resAt=Math.max(num(v.resAt),num(S.resAt));if(typeof v.countTest==='boolean')S.countTest=v.countTest}
const idOf=x=>x&&typeof x==='object'?String(x.id||x.d||JSON.stringify(x)):String(x);
function merge3(b,l,r){
 if(Array.isArray(r)){const ix=a=>new Map((Array.isArray(a)?a:[]).map(x=>[idOf(x),x])),B=ix(b),L=ix(l),R=ix(r),out=[];if(!L.size&&B.size>1)return r;
  R.forEach((rv,k)=>{const bv=B.get(k);if(!L.has(k)){if(!B.has(k)||!same(rv,bv))out.push(rv)}else out.push(B.has(k)&&!same(L.get(k),bv)?L.get(k):rv)});
  L.forEach((lv,k)=>{if(!R.has(k)&&(!B.has(k)||!same(lv,B.get(k))))out.push(lv)});return out}
 const out={};new Set([...Object.keys(r),...Object.keys(l)]).forEach(k=>{const lc=!same(l[k],(b||{})[k]);out[k]=k in r&&!(b&&lc&&k in l)?r[k]:l[k]});return out}
/* when two devices change the same day, their minutes and pages add up; when they change the same book, each changed field is kept */
function mergeP(p,b,l,r){if(!Array.isArray(r)){const o=merge3(b,l,r);if(l&&r&&Array.isArray(l.cycle)&&Array.isArray(r.cycle)){const B=b&&Array.isArray(b.cycle)?b.cycle:[],at=(a,k)=>a.find(x=>x.id===k),ids=new Set([...l.cycle,...r.cycle].map(x=>x.id));o.cycle=[...ids].map(k=>{const q=at(B,k),x=at(l.cycle,k),y=at(r.cycle,k);return!x?(q&&same(q,y)?null:y):!y?(q&&same(q,x)?null:x):merge3(q||{},x,y)}).filter(Boolean)}return o}const ix=a=>new Map((Array.isArray(a)?a:[]).map(x=>[idOf(x),x])),B=ix(b),L=ix(l),R=ix(r);
 return merge3(b,l,r).map(x=>{const k=idOf(x),bv=B.get(k),lv=L.get(k),rv=R.get(k);if(!lv||!rv||same(lv,rv)||same(lv,bv)||same(rv,bv))return x;if(p!=='days')return merge3(bv||{},lv,rv);
  if(!bv){/* the same day arriving twice with no shared history, such as a backup imported on two devices: never add it up twice */
   const o={...rv,...lv},mx=(f,g)=>{const a=lv[f]||{},c=rv[f]||{},as=lv[g]||{},cs=rv[g]||{},m={};new Set([...Object.keys(a),...Object.keys(c)]).forEach(k2=>{const v=Math.max(num(a[k2])-num(as[k2]),num(c[k2])-num(cs[k2]))+Math.max(num(as[k2]),num(cs[k2]));if(v>0)m[k2]=v});return m};
   o.sm=Math.max(num(lv.sm),num(rv.sm));o.m=Math.max(num(lv.m)-num(lv.sm),num(rv.m)-num(rv.sm))+o.sm;o.p=Math.max(num(lv.p),num(rv.p));o.b=mx('b','sb');o.pb=mx('pb','-');const sb={};new Set([...Object.keys(lv.sb||{}),...Object.keys(rv.sb||{})]).forEach(k2=>sb[k2]=Math.max(num((lv.sb||{})[k2]),num((rv.sb||{})[k2])));o.sb=sb;o.n=lv.n||rv.n||'';return o}
  const o=merge3(bv||{},lv,rv),q=bv||{},sum=(a,c,e)=>Math.max(0,num(e)+num(c)-num(a));['m','p','sm'].forEach(f=>{o[f]=sum(q[f],lv[f],rv[f])});
  ['b','pb','sb'].forEach(f=>{const m={};new Set([...Object.keys(lv[f]||{}),...Object.keys(rv[f]||{})]).forEach(k2=>{const v=sum((q[f]||{})[k2],(lv[f]||{})[k2],(rv[f]||{})[k2]);if(v)m[k2]=v});if(Object.keys(m).length)o[f]=m;else delete o[f]});return o})}
if(!BASE||typeof BASE!=='object'){BASE={};PARTS.forEach(p=>BASE[p]=copyOf(p==='meta'?getP(p):[]))}PARTS.forEach(p=>{if(p!=='meta'&&!Array.isArray(BASE[p]))BASE[p]=[]});
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({...S,_base:BASE}))}catch(e){}};
let pendR=false;
function softRender(){const a=document.activeElement;if(a&&a.closest&&a.closest('#view')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){pendR=true;header();return}render()}
document.addEventListener('focusout',()=>{if(pendR)setTimeout(()=>{if(pendR){pendR=false;softRender()}},700)});
function take(p,json){let r;try{r=JSON.parse(json)}catch(e){return false}if(p==='meta'?!r||typeof r!=='object':!Array.isArray(r))return false;const l=copyOf(getP(p));setP(p,mergeP(p,BASE[p],l,r));BASE[p]=JSON.parse(json);if(p==='meta'?Object.keys(r).some(k=>!same(metaOf()[k],r[k])):!same(getP(p),BASE[p]))dirty.add(p);return!same(l,getP(p))}
const RGman=()=>{try{return localStorage.getItem('rg-save')==='tap'}catch(e){return false}};
function save(...p){p.forEach(x=>dirty.add(x));keep();clearTimeout(tmr);if(RGman()&&refs){stat.textContent='Not saved to your account yet';window.dispatchEvent(new Event('rg-dirty'));return}tmr=setTimeout(push,800)}
async function push(){clearTimeout(tmr);
 if(!refs){stat.textContent='Saved on this device';return}if(busy){tmr=setTimeout(push,500);return}if(!dirty.size)return;
 busy=true;stat.textContent='Saving…';const ps=[...dirty];dirty.clear();let ok=true,full=false;
 ps.sort((a,b)=>PARTS.indexOf(a)-PARTS.indexOf(b));let merged=false;
 for(const p of ps){let done=false;for(let i=0;i<6&&!done;i++){const js=JSON.stringify(getP(p));try{await refs.doc(p).set({json:js,at:Date.now()});BASE[p]=JSON.parse(js);done=true;if(same(getP(p),BASE[p]))dirty.delete(p)}catch(e){if(e&&e.code==='conflict'){try{const s=await refs.doc(p).get();if(s.exists&&take(p,s.data().json))merged=true;continue}catch(x){}}break}}if(!done){ok=false;dirty.add(p)}}
 if(merged){normDays();softRender()}
 busy=false;keep();stat.textContent=ok?'Synced to your account':full?'Cloud storage full; saved on this device':'Saved on this device; will retry';
 if(!ok&&!full)tmr=setTimeout(push,15000);else if(dirty.size)tmr=setTimeout(push,800)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&dirty.size&&!RGman())push()});
window.addEventListener('online',()=>push());
(async()=>{let late;try{
 const db=await claude.use('db'),u=await claude.use('user');if(!db||!u)return;const id=await u.id();if(!id)return;
 const col=db.collection('data/users/'+id);late=setTimeout(()=>{stat.textContent='Account not reachable; saved on this device'},10000);
 const snaps=await Promise.all(PARTS.map(n=>col.doc(n).get()));clearTimeout(late);
 snaps.forEach((s,i)=>{const p=PARTS[i];if(s.exists)take(p,s.data().json);else if(!(s.metadata&&s.metadata.fromCache)&&p!=='meta'&&(S[p]||[]).length)dirty.add(p)});
 migrate();normDays();refs=col;keep();stat.textContent='Synced to your account';softRender();if(dirty.size)save();
 PARTS.forEach(p=>{let last=null,wait=null;const run=()=>{wait=null;if(busy){wait=setTimeout(run,300);return}const j=last.json;if(!Cloud.seen(p,last.rev))return;try{if(same(JSON.parse(j),BASE[p]))return}catch(e){return}let ch=take(p,j);if((p==='sess'||p==='days')&&normDays())ch=true;keep();if(ch)softRender();if(dirty.size)save()};col.doc(p).onSnapshot(s=>{if(!s.exists||(s.metadata&&s.metadata.fromCache))return;last=s.data();if(!wait)run()},()=>{})});
}catch(e){clearTimeout(late);stat.textContent='Saved on this device'}})();

/* ---------- derived ---------- */
function rating(b){const v=RK.map(k=>num(b[k])).filter(x=>x>0);if(!v.length)return 0;return Math.round(v.reduce((a,c)=>a+c,0)/v.length*4)/4}
const monthOf=d=>{const m=/^(\d{4})-(\d{2})/.exec(d||'');if(!m)return'';const y=+m[1],mo=+m[2];return y===2026&&mo===12?TEST:y>=2027&&y<=NOWY&&mo>=1&&mo<=12?mlab(mo-1,y):''};
const days=b=>{if(!b.started||!b.finished)return 0;const a=b.started.split('-').map(Number),c=b.finished.split('-').map(Number);const d=Math.round((Date.UTC(c[0],c[1]-1,c[2])-Date.UTC(a[0],a[1]-1,a[2]))/864e5)+1;return d>0?d:0};
let prog=b=>num(b.pages)&&num(b.curPage)?Math.min(1,num(b.curPage)/num(b.pages)):0;
const isRead=b=>b.status==='read'||b.status==='reread';
const gl=g=>Array.isArray(g)?g.filter(Boolean):g?[g]:[];
const isNF=b=>gl(b.genre).some(g=>NFG.has(g));
const isImm=b=>(b.format||[]).length>1||(b.format||[]).includes('ElevenReader');
const fmtKey=b=>isImm(b)?'Immersive':((b.format||[])[0]||'');
const hue=r=>!r?'#9aa894':r>=4.5?'#1f6b2c':r>=4?'#2f8a3c':r>=3?'#5aa34a':r>=2?'#97b84f':'#b8a45a';
const cap=v=>{v=String(v??'');return v.charAt(0).toUpperCase()+v.slice(1)};
const fmtHM=d=>{d=num(d);let h=Math.floor(d),m=Math.round((d-h)*60);if(m===60){h++;m=0}return h&&m?`${h}h ${m}m`:h?`${h}h`:m?`${m}m`:'0h'};
const fmtN=n=>Math.round(n).toLocaleString();
const names=s=>String(s||'').split(',').map(x=>x.trim()).filter(Boolean);
function tally(list,fn,order){const m=new Map();m.fn=fn;(order||[]).forEach(k=>m.set(k,0));list.forEach(b=>{let v=fn(b);(Array.isArray(v)?v:[v]).forEach(k=>{if(k===''||k==null)return;m.set(k,(m.get(k)||0)+1)})});return m}
function stats(list){
 const read=list.filter(isRead),rated=read.filter(b=>rating(b)>0);
 const sum=k=>read.reduce((a,b)=>a+num(b[k]),0);
 return{read,rated,n:read.length,pages:sum('pages'),hours:sum('hours'),words:sum('words'),
  rereads:list.filter(b=>b.status==='reread').length,dnf:list.filter(b=>b.status==='did not finish').length,
  current:list.filter(b=>b.status==='currently reading').length,
  lib:read.filter(b=>LIB.has(b.source)).length,classics:read.filter(b=>b.classic).length,cried:read.filter(b=>b.cried).length,laughed:read.filter(b=>b.laughed).length,
  nf:read.filter(isNF).length,immersive:read.filter(isImm).length,
  avg:rated.length?rated.reduce((a,b)=>a+rating(b),0)/rated.length:0,
  divBooks:read.filter(b=>(b.div||[]).some(d=>d.startsWith('Book:'))).length,
  avgDays:(()=>{const d=read.map(days).filter(Boolean);return d.length?d.reduce((a,b)=>a+b,0)/d.length:0})(),
  authRep:read.filter(b=>(b.div||[]).some(d=>d.startsWith('Author:'))).length}
}

/* ---------- header ---------- */
function header(){
 $('.hd h1').textContent=`My ${YR} reading garden`;
 const yr=stats(YB());$('#gnum').textContent=yr.n;$('#ggoal').textContent=S.goal;
 $('#gbar').style.width=Math.min(100,S.goal?yr.n/S.goal*100:0)+'%';
 const left=Math.max(0,S.goal-yr.n),now=new Date();let pace='';
 if(now.getFullYear()===YR){const doy=(now-new Date(YR,0,1))/864e5+1,exp=S.goal*doy/365,d=Math.round(yr.n-exp);pace=d>0?` You’re ${d} ahead of pace.`:d<0?` You’re ${-d} behind pace.`:' Right on pace.'}else if(now.getFullYear()<2027)pace=' December 2026 is your practice month.';
 $('#sub').textContent=yr.n?(left?`${left} more to reach your goal of ${S.goal}.`+pace:`Goal reached — ${yr.n} cuttings rooted and counting.`):'Every book you finish takes root here. Taller stems mean more pages; more leaves mean a higher rating.';
 let h='';
 ML.forEach((m,i)=>{const bs=yr.read.filter(b=>b.month===m);if(!bs.length)return;h+=`<div class="tier"><span class="mo">${sh(m)}</span><div class="jars">`;
  bs.forEach(b=>{const r=rating(b);h+=`<button class="sp" data-id="${esc(b.id)}" title="${esc(b.title)}${r?' · '+r.toFixed(2):''}" aria-label="${esc(b.title)}">${plant(b)}</button>`});h+='<i class="wd"></i></div></div>'});
 const grow=S.books.filter(b=>b.status==='currently reading');if(grow.length){h+='<div class="tier"><span class="mo">Rooting</span><div class="jars">';grow.forEach(b=>{h+=`<button class="sp" data-id="${esc(b.id)}" title="${esc(b.title)} · reading" aria-label="${esc(b.title)}, currently reading">${plant(b,true)}</button>`});h+='<i class="wd"></i></div></div>'}
 const dnf=YB().filter(b=>b.status==='did not finish');if(dnf.length){h+=`<button class="heap" id="compost" title="Compost pile: ${dnf.length} DNF" aria-label="Compost pile, ${dnf.length} books you did not finish"><svg viewBox="0 0 64 60" width="64" height="60" aria-hidden="true"><path d="M4 58 C10 30 22 22 32 22 C44 22 56 32 60 58Z" fill="#6b4a32"/><path d="M12 58 C16 40 24 34 32 34 C42 34 50 42 54 58Z" fill="#7f5a3d"/><circle cx="22" cy="44" r="2" fill="#a07850"/><circle cx="38" cy="40" r="2.4" fill="#a07850"/><circle cx="46" cy="50" r="1.8" fill="#a07850"/><path d="M30 22 q-2 -9 -8 -12 M30 22 q3 -8 9 -9" stroke="#7a9a4a" stroke-width="2" fill="none"/><text x="32" y="54" text-anchor="middle" font-size="13" font-weight="700" fill="#f3e6d6">${dnf.length}</text></svg></button>`}
 drawSky();$('#shelf').innerHTML=h||'<div class="empty-shelf">Nothing rooting yet. Log a finished book and its cutting appears on the bench.</div>';
 const pd=new Set(S.books.map(b=>b.publisher).concat(O.pubs).filter(Boolean));$('#dl-pub').innerHTML=[...pd].map(p=>`<option value="${esc(p)}">`).join('');
 $('#dl-series').innerHTML=[...new Set(S.books.map(b=>b.series).concat(S.tbr.map(t=>t.series),Object.keys(DISC).map(k=>'Discworld: '+k)).filter(Boolean))].map(p=>`<option value="${esc(p)}">`).join('');
 $('#dl-author').innerHTML=[...new Set(S.books.map(b=>b.author).concat(S.tbr.map(t=>t.author)).filter(Boolean))].map(p=>`<option value="${esc(p)}">`).join('');
}

/* what grows: the genre picks the plant, the rating picks the leaves, 4.5 and up blooms */
const SPECIES={fern:'Fern',rose:'Rose',succ:'Succulent',ivy:'Ivy',herb:'Herb',lav:'Lavender',leaf:'Pothos'};
const SPFOR=[['rose',['Romance','Romantasy']],['fern',['Fantasy']],['succ',['Sci-Fi','Dystopian Fiction','Climate Fiction']],['ivy',['Mystery','Thriller','Horror','True Crime']],['lav',['Memoirs / Essays','Poetry']],['herb',['General Nonfiction','Self-Help','Religious/Spiritual']]];
function species(b){const g=gl(b.genre);for(const x of g){const m=SPFOR.find(s=>s[1].includes(x));if(m)return m[0]}return'leaf'}
const CVC={rose:['#a8485f','#f6d7dc'],fern:['#2d6244','#dcebc9'],succ:['#3f7680','#dff0ea'],ivy:['#33403a','#d5dfc9'],lav:['#6b5b95','#ece4f5'],herb:['#8a7333','#f5ecc8'],leaf:['#a9583a','#f8e3d2']};
function cover(b,cls){const[a,c]=CVC[species(b)],t=String(b.title||''),n=t.length>34?' xs':t.length>18?' sm':'';return`<span class="cv${n} ${cls||''}" style="--a:${a};--c:${c};--lw:${Math.max(6,...t.split(/[\s-]+/).map(w=>w.length))}" aria-hidden="true"><b>${esc(t)}</b>${cls==='big'?`<svg class="mt" viewBox="0 0 60 90"><path d="M30 88 C26 60 34 40 30 10 M30 70 q16 -18 26 -14 q-4 16 -26 14 M30 56 q-16 -18 -26 -14 q4 16 26 14 M30 40 q14 -16 22 -13 q-3 14 -22 13 M30 28 q-12 -14 -19 -11 q3 12 19 11" fill="none" stroke="${c}" stroke-width="2"/></svg>`:''}<i>${esc(String(b.author||'').split(/[&,]/)[0].trim().split(' ').pop()||'')}</i></span>`}
function plant(b,g,bare){
 const kind=species(b),r=g?0:rating(b),bl=r>=4.5,full=Math.max(96,Math.min(176,num(b.pages)?64+num(b.pages)/6:104+(b.title.length%5)*10)),H=Math.round(g?Math.max(64,full*(0.35+0.65*prog(b))):full),n=g?1:r?Math.max(1,Math.round(r)):2,top=bl?14:10,jy=H-44,sw=b.title.length%2?1:-1;
 const col={fern:['#3f8f4f','#8fbf6a'],rose:['#4a8a4c','#93bd74'],succ:['#5d9a8e','#9cc8b8'],ivy:['#2f6b45','#7fae7a'],herb:['#6b9a3c','#a5c878'],lav:['#7c9a72','#a9c19a'],leaf:['#2f8a3c','#8fbf6a']}[kind],c=g?col[1]:col[0];
 const base=bare?H:H-18;let L='';
 for(let i=0;i<n;i++){const y=top+8+i*((jy-top-12)/n),d=(i%2?1:-1)*sw,yy=y+6;
  if(kind==='fern')[-1,1].forEach(s=>{L+=`<path d="M19 ${yy} q${s*9} -9 ${s*17} 0" stroke="${c}" stroke-width="1.6" fill="none"/>`;[4,8,12].forEach((x,j)=>{L+=`<ellipse cx="${19+s*x}" cy="${yy-3.4}" rx="1.5" ry="${4-j*.6}" fill="${c}" transform="rotate(${s*25} ${19+s*x} ${yy-3.4})"/>`})});
  else if(kind==='succ')[-1,1].forEach(s=>{L+=`<path d="M19 ${yy+3} q${s*4} -14 ${s*14} -13 q${s*3} 10 ${-s*14} 13z" fill="${c}"/>`});
  else if(kind==='herb')[-1,1].forEach(s=>{L+=`<ellipse cx="${19+s*7}" cy="${yy}" rx="6.5" ry="4" fill="${c}" transform="rotate(${s*-22} ${19+s*7} ${yy})"/>`});
  else if(kind==='ivy')L+=`<path d="M19 ${yy} l${d*6} -8 l${d*4} 3 l${d*7} -2 l${-d*3} 6 l${d*1} 6 l${-d*7} -1z" fill="${c}"/>`;
  else if(kind==='rose')[-1,1].forEach(s=>{L+=`<path d="M19 ${yy+2} q${s*5} -11 ${s*13} -7 q${-s*2} 9 ${-s*13} 7z" fill="${c}"/>`});
  else if(kind==='lav')[-1,1].forEach(s=>{L+=`<path d="M19 ${yy+4} q${s*4} -9 ${s*11} -11 q${-s*2} 8 ${-s*11} 11z" fill="${c}"/>`});
  else L+=`<path d="M19 ${yy} q${d*15} -11 ${d*17} -1 q${-d*8} 8 ${-d*17} 1z" fill="${c}"/>`}
 let tip=`<path d="M19 ${top} q${sw*6} -6 ${sw*9} 0 q${-sw*4} 5 ${-sw*9} 0z" fill="${c}"/>`;
 if(kind==='lav'&&!g)tip=[0,5,10,15].map((x,j)=>`<ellipse cx="${19+(j%2?2.4:-2.4)}" cy="${top-4+x}" rx="3" ry="3.4" fill="#9a7fc7"/>`).join('');
 if(kind==='rose'&&!g&&!bl)tip=`<circle cx="19" cy="${top}" r="5" fill="#d4697f"/><path d="M16.5 ${top} q2.5 -4 5 0 q-2 3 -4 .5" stroke="#a8405a" fill="none"/>`;
 if(bl){const f={rose:'#d4567a',fern:'#f3e3a1',succ:'#f08a6a',ivy:'#e9edf7',herb:'#f3d24f',lav:'#a685d8',leaf:'#f3a7bd'}[kind];tip+=`<g class="blm">${[0,60,120,180,240,300].map(a=>`<ellipse cx="19" cy="${top-6}" rx="3.8" ry="6" fill="${f}" transform="rotate(${a} 19 ${top})"/>`).join('')}<circle cx="19" cy="${top}" r="3.4" fill="#c98a1e"/></g>`}
 const stem=`<path d="M19 ${bare?H:H-18} C ${19+sw*3} ${jy} ${19-sw*3} ${top+20} 19 ${top}" stroke="${c}" stroke-width="2" fill="none"/>`;
 if(bare)return[stem+L+tip,H];
 const ca=CVC[kind];
 return`<svg viewBox="0 0 38 ${H}" height="${H}" aria-hidden="true">${stem}${L}${tip}<rect x="5" y="${jy}" width="28" height="35" rx="7" fill="rgba(210,235,240,.35)" stroke="rgba(120,160,165,.7)"/><rect x="7" y="${jy+11}" width="24" height="22" rx="5" fill="rgba(110,175,190,.32)"/><path d="M19 ${H-18} l-4 7 M19 ${H-18} l3 8 M19 ${H-18} l6 5" stroke="#d9c9a3" stroke-width="1.2" fill="none"/><rect x="4" y="${jy-3}" width="30" height="5" rx="2" fill="rgba(120,160,165,.55)"/><rect x="2" y="${H-9}" width="34" height="9" rx="1.5" fill="${ca[0]}"/><rect x="6" y="${H-9}" width="2" height="9" fill="${ca[1]}" opacity=".8"/><rect x="30" y="${H-9}" width="2" height="9" fill="${ca[1]}" opacity=".8"/></svg>`;
}
/* ---------- small renderers ---------- */
const tile=(v,l)=>`<div class="tile"><b>${esc(v)}</b><span>${esc(l)}</span></div>`;
function bars(title,m,yearM,opt={}){
 let e=[...m.entries()];if(!e.some(x=>x[1])&&!(yearM&&[...yearM.values()].some(Boolean)))return'';if(yearM)yearM.forEach((v,k)=>{if(v&&!m.has(k))e.push([k,0])});if(opt.hideZero)e=e.filter(x=>x[1]||(yearM&&yearM.get(x[0])));if(opt.sort)e.sort((a,b)=>b[1]-a[1]);if(opt.top)e=e.slice(0,opt.top);
 const mx=Math.max(1,...e.map(x=>x[1]));
 if(m.fn)YFN[title]=m.fn;const rows=e.length?e.map(([k,v])=>`<button class="br lk" data-yb="${esc(title)}" data-yv="${esc(k)}"${v?'':' disabled'}><span class="l" title="${esc(k)}">${esc(k)}</span><span class="t"><i style="width:${v/mx*100}%"></i></span><span class="v">${v}${yearM?` <small>/ ${yearM.get(k)||0}</small>`:''}</span></button>`).join(''):'<p class="note">Nothing logged yet.</p>';
 return`<section class="panel"><h2>${esc(title)}</h2>${yearM?'<p class="note" style="margin:-6px 0 6px">month / year</p>':''}${rows}</section>`;
}
const kvs=(title,rows)=>`<section class="panel"><h2>${esc(title)}</h2>${rows.map(([k,v])=>title==='Highlights'&&YT[k]?`<button class="kv lk" data-yt="${esc(k)}"><span>${esc(k)}</span><span>${esc(v)}</span></button>`:`<div class="kv"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</section>`;
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'0%';
function extremes(read){
 const pg=read.filter(b=>num(b.pages)>0).sort((a,b)=>num(a.pages)-num(b.pages)),hr=read.filter(b=>num(b.hours)>0).sort((a,b)=>num(a.hours)-num(b.hours));
 const t=(b,k,u)=>b?`${b.title} (${b[k]} ${u})`:'—';
 return[['Shortest (pages)',t(pg[0],'pages','pg')],['Longest (pages)',t(pg[pg.length-1],'pages','pg')],['Shortest (audio)',hr[0]?`${hr[0].title} (${fmtHM(num(hr[0].hours))})`:'—'],['Longest (audio)',hr.length?`${hr[hr.length-1].title} (${fmtHM(num(hr[hr.length-1].hours))})`:'—']];
}
function dimList(list,year){
 const s=stats(list),r=s.read,Y=year?stats(year).read:null,T=(fn,o)=>[tally(r,fn,o),Y?tally(Y,fn,o):null],H={hideZero:true,sort:true};
 const buddy=b=>b.social==='Buddy read'?names(b.specifics):[],nz=L=>L.filter(x=>x[1]),cnt=n=>n?`${n} (${pct(n,s.n)})`:'';
 const hi=nz([['Classics',cnt(s.classics)],['Tearjerkers',cnt(s.cried)],['Laugh-out-louds',cnt(s.laughed)],['Nonfiction',cnt(s.nf)],['Rereads',s.rereads],['Diverse reads',s.divBooks?pct(s.divBooks,s.n):''],['DNFs',s.dnf]]),ex=extremes(r).filter(x=>x[1]!=='—');
 return[['Pace',[hi.length?kvs('Highlights',hi):'',ex.length?kvs('Shortest and longest',ex):'',bars('Format',...T(fmtKey,[...O.format,'Immersive']),H),bars('Social reading',...T(b=>b.social,O.social),H)]],
 ['Taste',[bars('Genre',...T(b=>gl(b.genre),O.genre),H),bars('Ratings (leaves)',...T(b=>{const x=rating(b);return x?Math.round(x)+(Math.round(x)===1?' leaf':' leaves'):''},['5 leaves','4 leaves','3 leaves','2 leaves','1 leaf']),{hideZero:true}),bars('Fiction vs nonfiction',...T(b=>isNF(b)?'Nonfiction':'Fiction'),H),bars('Series vs standalone',...T(b=>b.series?'Part of a series':'Standalone'),H),bars('Audience',...T(b=>b.audience),H),bars('Book diversity',...T(b=>(b.div||[]).filter(d=>d.startsWith('Book:'))),H)]],
 ['Authors',[bars('Authors read',...T(b=>b.author),{...H,top:12}),bars('New or familiar',...T(b=>b.debut),H),bars('Author gender',...T(b=>b.gender),H),bars('Author representation',...T(b=>(b.div||[]).filter(d=>d.startsWith('Author:'))),H)]],
 ['Where books come from',[bars('Source',...T(b=>b.source),H),bars('Recommended by',...T(b=>names(b.recBy)),{...H,top:12}),bars('Buddy reads with',...T(buddy),{...H,top:12}),bars('Publishers',...T(b=>b.publisher),{...H,top:10}),bars('Published year',...T(b=>b.pubYear?String(b.pubYear):''),{...H,top:10})]]];
}

/* ---------- views ---------- */
const TABS=[['log','Books'],['stats','Your year'],['month','Months'],['cal','Calendar'],['series','Series'],['days','Watering log'],['tbr','Seed tray'],['club','Book club'],['quotes','Quotes'],['marks','Highlights'],['prompts','Prompts'],['harvest','Harvest'],['help','Help'],['settings','Settings']];
const GROUPS=[['Reading',['log','days','marks','quotes']],['Seed tray',['tbr','club','series','prompts']],['Stats',['stats','month','cal','harvest']],['Extras',['help','settings']]];
const tabName=k=>k==='tbr'?'To read':TABS.find(t=>t[0]===k)[1];
const subTabs=r=>{const g=GROUPS.find(x=>x[1].includes(r));return`<nav class="subs" aria-label="${g[0]}">${g[1].map(k=>`<a href="#${k}"${k===r?' aria-current="page"':''}>${tabName(k)}</a>`).join('')}</nav>`};
let filt={q:'',m:'',s:''},curMonth=new Date().getFullYear()>=2027?mlab(new Date().getMonth(),new Date().getFullYear()):TEST;
const V={
 log(){
  const q=filt.q.toLowerCase();
  const list=S.books.filter(b=>(!q||(b.title+' '+b.author+' '+(b.series||'')).toLowerCase().includes(q))&&(!filt.m||b.month===filt.m)&&(!filt.s||b.status===filt.s)).sort((a,b)=>ML.indexOf(b.month)-ML.indexOf(a.month));
  return`${decPanel()}${nowPanel()}<div class="row"><button class="btn p" data-new="book">+ Log a book</button><input class="in grow" id="q" type="search" placeholder="Search title, author, series" value="${esc(filt.q)}">
  <select class="in" id="fm" style="width:auto"><option value="">All months</option>${ML.map(m=>`<option${m===filt.m?' selected':''}>${m}</option>`).join('')}</select>
  <select class="in" id="fs" style="width:auto"><option value="">Any status</option>${O.status.map(m=>`<option value="${m}"${m===filt.s?' selected':''}>${cap(m)}</option>`).join('')}</select></div>
  ${list.length?`<div class="list">${list.map(card).join('')}</div>`:`<div class="emptyv">${S.books.length?'No books match these filters.':'No cuttings yet. Tap “Log a book” to start — try December 2026 as a test month.'}</div>`}`;
 },
 series(){
  const g=new Map();S.books.filter(b=>b.series).forEach(b=>{const k=b.series.trim();if(!g.has(k))g.set(k,[]);g.get(k).push(b)});
  const rows=[...g].map(([name,bs])=>{const rd=bs.filter(isRead),tot=Math.max(0,...bs.map(b=>num(b.seriesTotal))),hi=Math.max(0,...rd.map(b=>num(b.seriesNo))),last=rd.slice().sort((a,b)=>num(b.seriesNo)-num(a.seriesNo))[0],rt=rd.filter(b=>rating(b)),av=rt.length?rt.reduce((a,b)=>a+rating(b),0)/rt.length:0,p=tot?Math.min(100,Math.round((hi||rd.length)/tot*100)):0;
   const fav=bs.find(b=>(b.tags||[]).includes('Series favourite')),lf=bs.find(b=>(b.tags||[]).includes('Series least favourite'));
   return`<tr data-sr="${esc(name)}" style="cursor:pointer"><td><button class="plainb srn" data-sr="${esc(name)}">${esc(name)}</button></td><td>${esc(bs[0].author||'')}</td><td>${esc(last?last.title:'—')}</td><td class="n"><span class="prog"><i style="width:${p}%"></i></span>${tot?p+'%':'—'}</td><td class="n">${av?av.toFixed(2):'—'}</td><td>${esc(fav?fav.title:'')}</td><td>${esc(lf?lf.title:'')}</td></tr>`}).join('');
  const log=S.series.map(s=>{const rs=(s.ratings||'').split('\n').map(l=>num((l.split('|')[1]||''))).filter(x=>x>0),av=rs.length?(rs.reduce((a,b)=>a+b,0)/rs.length).toFixed(2):'—';
   return`<tr data-edit="series" data-id="${esc(s.id)}" style="cursor:pointer"><td><button class="plainb srn" data-sr="${esc(s.name)}">${esc(s.name)}</button></td><td>${esc(s.author)}</td><td>${esc(s.last)}</td><td>${esc(s.next)}</td><td>${esc(s.nextPub)}</td><td>${esc(s.status)}</td><td class="n">${av}</td></tr>`}).join('');
  return`${srPills()}<h2 style="font-size:28px;margin-bottom:4px">Series from your books</h2><p class="note">Fills in automatically from the series fields on each book. Tag a book “Series favourite” or “Series least favourite” to mark it here.</p>
  ${rows?`<div class="panel"><table class="stack"><thead><tr><th>Series</th><th>Author</th><th>Last read</th><th>% read</th><th>Avg</th><th>Favourite</th><th>Least favourite</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<div class="emptyv">No series books logged yet.</div>'}
  <div class="row" style="margin-top:28px"><h2 style="font-size:28px;flex:1">Series log</h2><button class="btn p" data-new="series">+ Add series</button></div>
  <p class="note" style="margin-top:-8px">For series you started before 2027 or want to follow closely. Tap a name to see its books, or the rest of the row to edit.</p>
  ${log?`<div class="panel"><table class="stack"><thead><tr><th>Series</th><th>Author</th><th>Last read</th><th>Next book</th><th>Next pub date</th><th>Status</th><th>Avg</th></tr></thead><tbody>${log}</tbody></table></div>`:'<div class="emptyv">No series in the log yet.</div>'}`;
 },
 tbr(){
  const open=S.tbr.filter(t=>t.status!=='read'),c=(fn)=>open.filter(fn).length;
  const counts=TRAY.map(([k,fn])=>[k,c(fn)]);
  const ss=[...new Set(open.filter(t=>!isClubT(t)).map(serOf).filter(Boolean))].sort();if(pickF.s[0]==='='&&!ss.includes(pickF.s.slice(1)))pickF.s='';
  const gs=[...new Set(open.flatMap(t=>gl(t.genre)).filter(Boolean))].sort(),pool=seedPool(),av=avail();
  return`<section class="seed"><div class="sd-h"><h2>Pick a seed</h2><span class="note" style="color:inherit;opacity:.85">${pool.length} seed${pool.length===1?'':'s'} in the packet</span></div>
  <div class="sd-f"><label class="pf"><span>Series</span><select class="in" id="ps" aria-label="Series">${[['','Any book'],['*','Surprise me with a series'],['-','Standalones only'],...ss.map(x=>['='+x,x])].map(([v,l])=>`<option value="${esc(v)}"${pickF.s===v?' selected':''}>${esc(l)}</option>`).join('')}</select></label><label class="pf"><span>Genre</span><select class="in" id="pg"><option value="">Any genre</option>${gs.map(g=>optN(g,g,av.g(g),pickF.g===g)).join('')}</select></label>
  <label class="pf"><span>Format</span><select class="in" id="pfm" aria-label="Format"><option value="">Any format</option>${FMN.map(([v,l])=>optN(v,l,av.fm(v),pickF.fm===v)).join('')}${combos(av,pickF.fm)}</select></label>
  <label class="pf"><span>Length</span><select class="in" id="pl">${[['','Any length'],['s','Short · under 250 pages'],['m','Medium · 250–450'],['l','Long · over 450']].map(([v,l])=>v?optN(v,l,av.l(v),pickF.l===v):`<option value="">${l}</option>`).join('')}</select></label>
  <label class="ck"><input type="checkbox" id="po"${pickF.own?' checked':''}>Only books I have</label><label class="ck"><input type="checkbox" id="pw"${pickF.wheel?' checked':''}>Only “on the wheel”</label></div>${howCard()}
  <div class="sd-card" aria-live="polite">${pick?`<p class="note" style="margin:0">${spinning?'Shuffling the packet…':'Plant this one next'}</p><h2 id="pickt">${esc(pick.title)}</h2><p style="margin:2px 0 0">${spinning?'&nbsp;':esc(pick.author||'')+(serOf(pick)?' · '+esc(serOf(pick))+(num(pick.seriesNo)?' #'+esc(pick.seriesNo):''):'')}${spinning?'':pick.pages?` · ${esc(pick.pages)} pages`:''}${!spinning&&pick.grRating?` · Goodreads ${esc(pick.grRating)}`:''}</p>${spinning?'':fmHave(pick)}${!spinning&&pick.summary?`<p class="note" style="margin:8px 0 0">${esc(pick.summary)}</p>`:''}`:`<p style="margin:0">${pool.length?'Tap the button and let the packet decide.':'No seeds match these filters yet.'}</p>`}</div>
  <div class="row" style="margin:12px 0 0"><button class="btn p" id="spin"${spinning||!pool.length?' disabled':''}>${pick?'Pick again':'Pick a seed'}</button>${pick&&pick.id&&!spinning?`<button class="btn" id="plant">Plant it — start reading</button>`:''}</div>
  </section>
  ${seedShell(counts)}`;
 },
 quotes(){
  const qs=S.quotes.filter(q=>!qcol||q.color===qcol);
  return`${kOpen?`<section class="panel" style="margin-bottom:14px"><h2>Import Kindle highlights</h2><p class="note">Choose a file or paste text. Works with the notebook you email yourself from the Kindle app (Export notes), the Kindle notebook page copied as text, or the “My Clippings.txt” file from a Kindle device. Highlight colours carry over where Kindle includes them (Kindle’s blue becomes aqua). Lines already in Quotes are skipped.</p>
  <input class="in" type="file" id="kfile" accept=".txt,.html,.htm,.csv,text/plain,text/html,text/csv" style="margin-bottom:8px"><textarea class="in" id="ktext" rows="6" placeholder="…or paste here"></textarea>
  <div class="fg" style="margin-top:8px"><div class="f"><label for="kt">Book title (if the paste doesn’t include it)</label><input class="in" id="kt"></div><div class="f"><label for="ka">Author</label><input class="in" id="ka"></div></div>
  <div class="row" style="margin-top:8px"><button class="btn p" id="kgo">Import highlights</button><span class="note" id="kmsg" aria-live="polite"></span></div></section>`:''}
  <div class="row"><button class="btn p" data-new="quote">+ Save a quote</button><button class="btn" id="kopen">${kOpen?'Close import':'Import Kindle highlights'}</button><div class="chips">${['',...Object.keys(HC)].map(c=>`<button class="chip" data-qc="${c}" aria-pressed="${qcol===c}">${c?`<span class="sw" style="background:${HC[c]}"></span>${c}`:'All'}</button>`).join('')}</div></div>${qs.length?`<div class="list">${qs.map(q=>`<button class="quote" data-edit="quote" data-id="${esc(q.id)}"${HC[q.color]?` style="border-left-color:${HC[q.color]}"`:''}><p>“${esc(q.quote)}”</p><span class="note">${esc(q.title)}${q.author?' — '+esc(q.author):''}</span></button>`).join('')}</div>`:'<div class="emptyv">'+(qcol?'No quotes in this colour yet.':'Lines you want to keep go here.')+'</div>'}`;
 },
 marks(){
  const guide=k=>{const g=HL[k];return`<section class="panel"><h2>${g.name}</h2><p class="note" style="margin:-4px 0 10px">${g.sub}</p>${g.items.map(([c,t,d,st])=>`<div class="hl"><span class="hs" style="background:${HC[c]}">${c}</span><div><b>${t}</b><br><span>${d}</span><br><span class="note">Feeds your rubric: ${st}</span></div></div>`).join('')}</section>`};
  return`${habits()}<h2 style="font-size:28px;margin:26px 0 4px">Your color guide</h2><p class="note" style="margin:0 0 14px;max-width:62ch">One meaning per color, so you can filter your Kindle notebook later. When you finish a book, skim each color and let it guide that part of your rating.</p><div class="hl2">${guide('fic')}${guide('nf')}</div>`;
 },
 settings(){
  return`<div class="grid">${appPanel()}<section class="panel"><h2>Reading goal</h2><div class="row"><input class="in" id="goal" type="number" min="1" inputmode="numeric" value="${S.goal}" style="width:120px"><span class="note">books in ${YR}</span></div></section>
  <section class="panel"><h2>Test month</h2><p class="note">December 2026 is a practice month so you can try the tracker before January. Delete its books whenever you like.</p><label class="ck"><input type="checkbox" id="ct"${S.countTest!==false?' checked':''}>Count December 2026 in the 2027 totals and goal</label></section>
  <section class="panel"><h2>Back up</h2><p class="note">${refs?'Everything saves to your account and syncs live between your devices.':'Right now this saves only on this device.'} A backup is an extra copy, and it’s how you bring your entries into another copy of this app.</p><div class="row">${filePanel()}<button class="btn" id="copy">Copy backup</button><span class="note" id="copymsg"></span></div></section>
  <section class="panel"><h2>Sync another copy</h2><p class="note">In the other copy, open Settings and tap Copy backup. Paste it here, or choose the backup file. <b>Merge</b> adds everything new and updates matching books from the backup; nothing here is removed. <b>Replace</b> swaps in the backup exactly.</p><input class="in" type="file" id="rfile" accept=".txt,.json,.md,text/plain,application/json" style="margin-bottom:8px" aria-label="Backup file"><textarea class="in" id="restore" rows="4" placeholder="…or paste a backup here" aria-label="Paste a backup"></textarea><div class="row" style="margin-top:8px"><button class="btn p" id="domerge">Merge</button><button class="btn" id="dorestore">Replace everything</button>${undoBtn()}</div><p class="note" id="resmsg" role="status"></p></section>
  ${RDB?`<section class="panel"><h2>Research with Claude</h2><p class="note">Claude looks each book up on the web (Goodreads, Open Library, Reading Length and similar) and adds its average rating, ratings count, genres, a short summary and a link, plus any missing word count, pages, year, publisher and series details. Add an ISBN to pin down your exact edition. Only titles and authors are sent, and anyone who can open this app could see that list.</p><div class="row"><button class="btn p" id="askres">Send my books to Claude</button></div><p class="note" id="askmsg" aria-live="polite"> ${[...S.books,...S.tbr,...S.club].filter(b=>b.title&&(!b.researched||(b.isbn&&!b.isbnDone)||(S.books.includes(b)&&blank(b.words)&&!b.wordsTried))).length} book(s) waiting for research.</p></section>`:''}
  <section class="panel"><h2>Import from Goodreads</h2><p class="note">In Goodreads, go to My Books → Import and export → Export library, then choose the CSV here. Books read from Dec 2026 on go on the bench, “to-read” goes to the seed tray, and anything already here is skipped.</p><input class="in" type="file" id="gr" accept=".csv,text/csv"><p class="note" id="grmsg" aria-live="polite"></p></section>
  ${SAMPLE?`<section class="panel"><h2>Fill missing details</h2><p class="note">Claude looks up every book or seed that’s missing its author, genre or page count, and fills only the empty fields.</p><div class="row"><button class="btn${bulkOn?'':' p'}" id="bulk">${bulkOn?'Stop':'Fill missing details'}</button></div><p class="note" id="bulkmsg" aria-live="polite"></p></section>`:''}
  ${['fic','nf'].map(k=>`<section class="panel"><h2>${RUB[k].name}</h2>${RUB[k].items.map(it=>`<div class="kv"><span><b>${it[0]}</b> · ${it[1]}<br><span class="note">${it[2]}</span></span><span class="note" style="font-weight:400">1 ${it[3]}<br>3 ${it[4]}<br>5 ${it[5]}</span></div>`).join('')}<p class="note">Your rating is the average of the stages you score, rounded to the nearest quarter. Fruit alone is enough.</p></section>`).join('')}</div>`;
 }
};
let pickF={g:'',l:'',own:false,wheel:false,s:'',st:'bal'},spinning=false,moodText='',moodBusy=false,moodPicks=[];
function moodCards(pool){const L=moodPicks.map(p=>({...p,t:pool.find(t=>t.id===p.id)})).filter(p=>p.t);if(!L.length||spinning)return'';
 return`<div class="sd-three" aria-live="polite">${L.map(({t,why})=>`<div class="sd-card"><button class="plainb sd-m" data-edit="tbr" data-id="${esc(t.id)}" aria-label="Details of ${esc(t.title)}">${cover(t)}<span><b>${esc(t.title)}</b><span class="note">${[t.author,t.pages?t.pages+' pages':''].filter(Boolean).map(esc).join(' · ')}</span>${fmHave(t)}</span></button>${why?`<p>${esc(why)}</p>`:''}<button class="btn p" data-mplant="${esc(t.id)}">Plant this one</button></div>`).join('')}</div>`}
async function pickByMood(){const pool=seedPool();moodText=($('#mood')||{}).value||moodText;if(!moodText.trim()){toast('Type a mood first.');return}if(!pool.length||!SAMPLE)return;
 moodBusy=true;moodPicks=[];pick=null;render();
 const list=pool.slice(0,400).map(t=>({id:t.id,title:t.title,author:t.author||'',genre:gl(t.genre).join(', '),pages:t.pages||'',about:String(t.summary||t.genres||'').slice(0,Math.max(60,Math.min(200,Math.floor(14000/pool.length))))}));
 try{const v=await SAMPLE.json(`A reader wants their next book to match this mood: "${moodText.trim()}". Choose the ${Math.min(3,pool.length)} best matches from their to-be-read list below, best first, using what you know about each book. Make them different from each other where you can. Return ONLY JSON: {"picks":[{"id":"<id from the list>","why":"one warm sentence, under 25 words, on why it fits"}]}.\nList: ${JSON.stringify(list)}`,{modelTier:'default'});
  (Array.isArray(v&&v.picks)?v.picks:[]).forEach(p=>{const hit=p&&pool.find(t=>t.id===p.id);if(hit&&moodPicks.length<3&&!moodPicks.some(x=>x.id===hit.id))moodPicks.push({id:hit.id,why:typeof p.why==='string'?p.why.slice(0,220):''})});if(!moodPicks.length)toast('Claude couldn’t choose — try another mood.');
 }catch(e){toast(e&&e.code==='rate_limited'?'Too many requests just now — try again in a minute.':'Couldn’t pick by mood right now.')}
 moodBusy=false;render()}
const HAVE=new Set(['On my shelf','Kindle','Kindle Unlimited','eBook','Audiobook']),OWN=new Set(['Bought','Gifted','Owned','Borrowed']);
const serOf=t=>{const s=String(t.series||'').trim();return/^standalone$/i.test(s)?'':s};
const isClubT=t=>t.status==='book club'||S.club.some(c=>lowT(c.title)===lowT(t.title));
function seedPool(){const open=S.tbr.filter(t=>t.status!=='read'&&!isClubT(t)&&(!pickF.wheel||t.wheel)),low=new Map(),f=pickF.s;open.forEach(t=>{const k=serOf(t),n=num(t.seriesNo);if(k&&n&&(!low.has(k)||n<low.get(k)))low.set(k,n)});
 return open.filter(t=>pickF.st==='none'?!isStudy(t):pickF.st==='only'?isStudy(t):true).filter(t=>{const k=serOf(t),n=num(t.seriesNo);return!(k&&n&&n>low.get(k))&&(!f||(f==='*'?!!k:f==='-'?!k:k===f.slice(1)))}).filter(t=>(!pickF.g||gl(t.genre).includes(pickF.g))&&fmHit(t,pickF.fm)&&(!pickF.own||HAVE.has(t.loc)||OWN.has(t.own))&&(!pickF.l||(()=>{const p=num(t.pages);return p&&(pickF.l==='s'?p<250:pickF.l==='m'?p<=450:p>450)})()))}
function spin(){const pool=seedPool();if(!pool.length)return;const fin=drawSeed(pool);
 if(pool.length<2||matchMedia('(prefers-reduced-motion: reduce)').matches){pick=fin;render();return}
 spinning=true;pick=pool[0];render();let i=0;const steps=12;
 const tick=()=>{i++;if(i>=steps){spinning=false;pick=fin;render();return}const el=$('#pickt');if(el)el.textContent=pool[Math.floor(Math.random()*pool.length)].title;setTimeout(tick,45+i*i)};setTimeout(tick,50)}
let kOpen=false;
function parseKindle(txt,dt,da){const out=[];const col=c=>{c=String(c||'').toLowerCase();return c==='blue'?'aqua':['yellow','pink','orange','green','aqua'].includes(c)?c:''};
 if(/<html|class=["']?noteHeading/i.test(txt)){const doc=new DOMParser().parseFromString(txt,'text/html');const T=(doc.querySelector('.bookTitle')||{}).textContent||dt,A=(doc.querySelector('.authors')||{}).textContent||da;
  doc.querySelectorAll('.noteHeading').forEach(h=>{const ht=h.textContent;if(!/highlight/i.test(ht))return;const sp=h.querySelector('[class*="highlight_"]');const c=sp?sp.className.replace(/.*highlight_(\w+).*/,'$1'):(/\((\w+)\)/.exec(ht)||[])[1];let n=h.nextElementSibling;while(n&&!n.classList.contains('noteText'))n=n.nextElementSibling;const q=n?n.textContent.trim():'';if(q)out.push({quote:q,title:String(T).trim(),author:String(A).trim(),color:col(c)})});return out}
 if(txt.includes('==========')){txt.split('==========').forEach(b=>{const L=b.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(L.length<3||!/highlight/i.test(L[1]))return;const m=/^(.*?)\s*\(([^()]*)\)\s*$/.exec(L[0].replace(/^\uFEFF/,''));out.push({quote:L.slice(2).join(' '),title:m?m[1]:L[0],author:m?m[2]:da,color:''})});return out}
 const L=txt.split(/\r?\n/).map(x=>x.trim());for(let i=0;i<L.length;i++){const m=/^(?:highlight|your highlight)\s*\(?\s*(yellow|blue|pink|orange|green|aqua)?\s*\)?/i.exec(L[i]);if(m&&/highlight/i.test(L[i])){let j=i+1;while(j<L.length&&!L[j])j++;if(j<L.length&&!/^(?:highlight|note)\b/i.test(L[j])){out.push({quote:L[j],title:dt,author:da,color:col(m[1])});i=j}}}
 if(!out.length&&txt.trim()&&dt)txt.split(/\n\s*\n/).map(x=>x.trim()).filter(x=>x.length>8).forEach(q=>out.push({quote:q,title:dt,author:da,color:''}));
 return out}
function importKindle(txt){const dt=($('#kt')||{}).value||'',da=($('#ka')||{}).value||'';const items=parseKindle(txt,dt.trim(),da.trim());const have=new Set(S.quotes.map(q=>String(q.quote).trim().toLowerCase()));let n=0;
 items.forEach(it=>{const k=it.quote.trim().toLowerCase();if(!k||have.has(k))return;have.add(k);S.quotes.push({id:uid(),quote:it.quote.slice(0,2000),title:(it.title||'').slice(0,200),author:(it.author||'').slice(0,120),color:it.color});n++});
 if(n){save('quotes');kOpen=false;render();toast(`Imported ${n} highlight${n===1?'':'s'}.`)}else{const m=$('#kmsg');if(m)m.textContent=items.length?'Those highlights are already in Quotes.':'No highlights found. If you pasted plain text, add the book title above and separate highlights with a blank line.'}}
let qcol='',pick=null,undo=null,tt=null,cumRO=null,bulkOn=false;
function toast(m){$('#tmsg').textContent=m;$('#undo').style.display=undo?'':'none';$('#toast').classList.add('show');clearTimeout(tt);tt=setTimeout(()=>{$('#toast').classList.remove('show');undo=null},8000)}
function card(b){const pr=prog(b),dd=days(b),r=rating(b),bad=[b.cried&&'Cried',b.laughed&&'Laughed out loud',b.classic&&'Classic',r>=4.5&&'5-star read',...(b.tags||[])].filter(Boolean);
 return`<button class="bk" data-edit="book" data-id="${esc(b.id)}">${cover(b)}<span><h3>${esc(b.title)}</h3><span class="m">${esc(b.author||'Unknown author')} · ${esc(b.month||'')} · ${esc(cap(b.status))}${b.series?` · ${esc(b.series)}${b.seriesNo?' #'+esc(b.seriesNo):''}`:''}</span><br>${b.grRating?`<span class="pill">Goodreads ${esc(b.grRating)}</span>`:''}${dd?`<span class="pill">${dd} day${dd>1?'s':''}</span>`:''}${tmPill(b.id)}${bad.map(t=>`<span class="pill">${esc(t)}</span>`).join('')}${b.status==='currently reading'&&pr?`<span class="pbar"><i style="width:${pr*100}%"></i></span><span class="note">${Math.round(pr*100)}% · page ${esc(b.curPage)} of ${esc(b.pages)}</span>`:''}</span><span class="r">${r?r.toFixed(2):'—'}<br><span class="note" style="font-family:Barlow">${esc(fmtKey(b))}</span></span></button>`}

function parseCSV(t){const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){r.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=c}if(f||r.length){r.push(f);rows.push(r)}return rows}
function importGR(text){
 const rows=parseCSV(text),hd=rows.shift()||[],col=n=>hd.indexOf(n);
 if(col('Title')<0||col('Exclusive Shelf')<0)return'That file doesn’t look like a Goodreads export.';
 const key=(t,a)=>(String(t).toLowerCase().replace(/\s*\(.*\)\s*$/,'')+'|'+String(a||'').toLowerCase()).trim();
 const have=new Set([...S.books,...S.tbr].map(b=>key(b.title,b.author)));let nb=0,nt=0,sk=0;
 for(const r of rows){const g=n=>{const i=col(n);return i<0?'':String(r[i]||'').trim()};let title=g('Title');if(!title)continue;
  const author=g('Author'),shelf=g('Exclusive Shelf');if(have.has(key(title,author))){sk++;continue}
  let series='',no='';const sm=/\s*\(([^()]+?),?\s*#(\d+(?:\.\d+)?)\)\s*$/.exec(title);if(sm){series=sm[1].trim();no=sm[2];title=title.slice(0,sm.index).trim()}
  const pub=g('Publisher'),yr=g('Original Publication Year')||g('Year Published'),pg=g('Number of Pages');
  if(shelf==='to-read'){S.tbr.push({id:uid(),title,author,series,status:'want to read',type:series?'Series':'',added:new Date().toLocaleDateString()});nt++}
  else if(shelf==='read'||shelf==='currently-reading'){
   const dr=g('Date Read').split(/[\/-]/),fin=dr.length===3?`${dr[0]}-${dr[1].padStart(2,'0')}-${dr[2].padStart(2,'0')}`:'',mo=monthOf(fin);
   if(shelf==='read'&&!mo){sk++;continue}
   const my=num(g('My Rating'));S.books.push({id:uid(),title,author,status:shelf==='read'?(num(g('Read Count'))>1?'reread':'read'):'currently reading',month:mo||curMonth,finished:shelf==='read'?fin:'',pages:pg,publisher:pub,pubYear:yr,series,seriesNo:no,rj:my||'',format:[],tags:[],div:[]});nb++}
  have.add(key(title,author))}
 save('books','tbr');render();
 return`Added ${nb} book${nb===1?'':'s'} and ${nt} to the seed tray. Skipped ${sk} (already here, or read before Dec 2026).${SAMPLE&&nb+nt?' Use “Fill missing details” below to complete them.':''}`;
}
const NTH=['Not a set day','First','Second','Third','Fourth','Last'],DOWS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function ruleDate(y,mo){const r=S.clubRule;if(!r||!r.nth)return'';let d;if(r.nth===5){const last=new Date(y,mo,0);d=last.getDate()-((last.getDay()-r.dow+7)%7)}else{const f=new Date(y,mo-1,1);d=1+((r.dow-f.getDay()+7)%7)+(r.nth-1)*7}return`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`}
function applyRule(){let ch=0;(S.club||[]).forEach(c=>{if(!c.meet||!(c.dayTBD||c.ruled))return;const y=+c.meet.slice(0,4),m=+c.meet.slice(5,7);if(S.clubRule&&S.clubRule.nth){const nd=ruleDate(y,m);if(nd!==c.meet||c.dayTBD){c.meet=nd;c.dayTBD=0;c.ruled=1;ch=1}}else if(c.ruled){c.meet=c.meet.slice(0,8)+'01';c.dayTBD=1;c.ruled=0;ch=1}});if(ch)save('club');return ch}
function syncIn(v,merge){const A=['books','series','tbr','quotes','club','sparks'];let added=0,updated=0;
 if(!merge){S={...S,...v,goal:num(v.goal)||52,countTest:v.countTest!==false};A.forEach(k=>{if(!Array.isArray(S[k]))S[k]=[]});if(!Array.isArray(S.days))S.days=[];if(!S.prompts||typeof S.prompts!=='object')S.prompts={};return`Replaced: ${S.books.length} books, ${S.tbr.length} seeds, ${S.club.length} club picks.`}
 A.forEach(k=>{(v[k]||[]).forEach(it=>{if(!it||typeof it!=='object')return;const low=x=>String(x||'').trim().toLowerCase();const i=S[k].findIndex(x=>x.id===it.id||(k!=='quotes'&&it.title&&low(x.title)===low(it.title)&&low(x.author)===low(it.author)));if(i>=0){S[k][i]={...S[k][i],...it};updated++}else{S[k].push(it);added++}})});
 (Array.isArray(v.days)?v.days:[]).forEach(d=>{if(!d||!d.d)return;const i=S.days.findIndex(x=>x.d===d.d);if(i>=0)S.days[i]={...S.days[i],...d};else S.days.push(d)});
 if(v.goal)S.goal=num(v.goal)||S.goal;if(typeof v.countTest==='boolean')S.countTest=v.countTest;if(v.clubName)S.clubName=v.clubName;if(v.clubRule&&v.clubRule.nth)S.clubRule=v.clubRule;if(v.prompts&&typeof v.prompts==='object')S.prompts={...(S.prompts||{}),...v.prompts};S.resAt=Math.max(num(S.resAt),num(v.resAt));
 return`Synced: ${added} added, ${updated} updated.`}
/* Discworld, sorted into its smaller series: only touches books whose series is still plain “Discworld” */
var DISC={Witches:['Equal Rites','Wyrd Sisters','Witches Abroad','Lords and Ladies','Maskerade','Carpe Jugulum'],Rincewind:['The Color of Magic','The Light Fantastic','Sourcery','Eric','Interesting Times','The Last Continent','The Last Hero','Unseen Academicals'],Death:['Mort','Reaper Man','Soul Music','Hogfather','Thief of Time'],'City Watch':['Guards! Guards!','Men at Arms','Feet of Clay','Jingo','The Fifth Elephant','Night Watch','Thud!','Snuff'],'Tiffany Aching':['The Wee Free Men','A Hat Full of Sky','Wintersmith','I Shall Wear Midnight',"The Shepherd's Crown"],'Industrial Revolution':['Moving Pictures','The Truth','Monstrous Regiment','Going Postal','Making Money','Raising Steam'],'Ancient Civilizations':['Pyramids','Small Gods']};
var discMap=null;
function discSort(){const nz=s=>String(s||'').toLowerCase().replace(/colour/g,'color').replace(/[^a-z0-9 ]/g,'').replace(/^(the|an?) /,'').trim();
 if(!discMap){discMap=new Map();Object.entries(DISC).forEach(([g,L])=>L.forEach((t,i)=>discMap.set(nz(t),[g,i+1,L.length])))}
 const one=(b,full)=>{if(!b||!/^(the )?discworld$/i.test(String(b.series||'').trim())||(b.author&&!/pratchett/i.test(b.author)))return 0;const m=discMap.get(nz(b.title));if(!m)return 0;b.series='Discworld: '+m[0];b.seriesNo=m[1];if(full)b.seriesTotal=m[2];return 1};
 const hit=(p,full)=>{let n=0;S[p].forEach(b=>{n+=one(b,full)});if(n)dirty.add(p);return n};
 return hit('books',1)+hit('tbr')+hit('club')}
function migrate(){applyRule();discSort();const mp={social:{'Alone':'Solo','Buddy Read':'Buddy read','IRL Book Club':'Book club','IRL Bookclub':'Book club','Book & Screen':'Book & screen','Fable':'Read-along','Patreon':'Read-along'},tags:{"Month's Best":'Pick of the month',"Month's Worst":'Weed of the month','Months Best':'Pick of the month','Months Worst':'Weed of the month','Series Best':'Series favourite','Series Worst':'Series least favourite','Life Changing':'Mind-changing','Already Forgotten':'Forgettable','Palate Cleanser':'Comfort read','Iconic':'Would reread','Epic':'Couldn\'t put down','Nostalgic':'Comfort read'},status:{'to be finished':'paused'}};
 const dv=d=>d.replace(/^Rep - (.*)$/,(m,x)=>({'BIPOC':'Book: BIPOC rep','LGBTQ+':'Book: LGBTQ+ rep','Own Voices':'Book: own voices','Disability':'Book: disability rep','Neurodivergent':'Book: neurodivergent rep'})[x]||m).replace(/^Author - (BIPOC|LGBTQ\+|Disabled|Neurodivergent)$/,(m,x)=>'Author: '+(x==='Disabled'||x==='Neurodivergent'?x.toLowerCase():x));
 S.books.forEach(b=>{if(mp.social[b.social])b.social=mp.social[b.social];if(mp.status[b.status])b.status=mp.status[b.status];b.tags=[...new Set((b.tags||[]).map(t=>mp.tags[t]||t))];b.div=(b.div||[]).map(dv).filter(d=>!/^Author - /.test(d))});
 const tl={'Physical TBR':'On my shelf','eBook TBR':'eBook','Audio TBR':'Audiobook','Library / Libby':'Library hold'},ow={'Purchased':'Bought','Already Owned':'Owned','Donated':'Passed on','Unhauled':'Passed on'};
 S.tbr.forEach(t=>{if(tl[t.loc])t.loc=tl[t.loc];if(ow[t.own])t.own=ow[t.own];if(t.status==='to be finished')t.status='paused';if(t.status==='reread')t.status='want to reread';if(t.status==='up next')t.status=(S.club||[]).some(c=>String(c.title||'').trim().toLowerCase()===String(t.title||'').trim().toLowerCase())?'book club':'want to read'});
}
migrate();
function applyResearch(d){
 if(!d||!d.json||num(d.at)<=num(S.resAt))return;let items;try{items=JSON.parse(d.json)}catch(e){return}if(!Array.isArray(items))return;
 let n=0;const low=x=>String(x||'').trim().toLowerCase();
 for(const it of items){if(!it||typeof it!=='object')continue;
  const F=S.books.find(b=>b.id===it.id)||S.tbr.find(b=>b.id===it.id)||S.club.find(b=>b.id===it.id)||[...S.books,...S.tbr].find(b=>low(b.title)===low(it.title)&&(!it.author||!b.author||low(b.author)===low(it.author)));if(!F)continue;
  const put=(k,v)=>{if(v!=null&&v!==''&&blank(F[k]))F[k]=v},isB=S.books.includes(F),nn=v=>{const x=parseFloat(v);return isFinite(x)&&x>0?x:null};
  put('author',typeof it.author==='string'?it.author:null);put('words',nn(it.words));if(F.isbn)F.isbnDone=1;if(S.books.includes(F))F.wordsTried=1;if(typeof it.wordsNote==='string')F.wordsNote=it.wordsNote.slice(0,80);if(O.genre.includes(it.genre)&&blank(gl(F.genre)))F.genre=[it.genre];put('pages',nn(it.pages));
  if(typeof it.series==='string')put('series',it.series);
  if(O.gender.includes(it.gender))put('gender',it.gender);if(Array.isArray(it.div)&&blank(F.div)){const dv=it.div.filter(x=>O.div.includes(x));if(dv.length)F.div=dv}
  if(isB){put('pubYear',nn(it.pubYear));if(typeof it.publisher==='string')put('publisher',it.publisher);put('seriesNo',nn(it.seriesNo));put('seriesTotal',nn(it.seriesTotal));put('hours',nn(it.hours));if(O.audience.includes(it.audience))put('audience',it.audience)}
  else if(blank(F.type)&&it.series)F.type='Series';
  if(it.fix&&typeof it.fix==='object'){for(const k of ['isbn','pages','author','publisher','pubYear','pubDate','words','hours','series','seriesNo','seriesTotal']){const v=it.fix[k];if(v==null||v==='')continue;F[k]=typeof v==='number'?v:String(v).slice(0,120)}if(it.fix.isbn)F.isbnDone=1}
  const gr=nn(it.grRating);if(gr&&gr<=5)F.grRating=+gr.toFixed(2);const gc=nn(it.grCount);if(gc)F.grCount=Math.round(gc);
  if(typeof it.genres==='string')F.genres=it.genres.slice(0,120);if(typeof it.summary==='string')F.summary=it.summary.slice(0,600);
  if(typeof it.link==='string'&&/^https:\/\//.test(it.link))F.link=it.link;F.researched=1;n++}
 S.resAt=num(d.at);discSort();save('books','tbr','meta');render();if(n)toast(`Claude’s research added to ${n} book${n===1?'':'s'}.`);
}
function resBox(F){if(!F.grRating&&!F.summary&&!F.genres)return'';
 return`<details class="res"${E&&E.type==='book'?'':' open'}><summary><b>About this book</b></summary>${F.grRating?`<div>Goodreads ${esc(F.grRating)}${F.grCount?` from ${Number(F.grCount).toLocaleString()} ratings`:''}</div>`:''}${F.genres?`<div class="note">${esc(F.genres)}</div>`:''}${F.wordsNote?`<div class="note">Word count: ${esc(F.wordsNote)}</div>`:''}${F.summary?`<p>${esc(F.summary)}</p>`:''}${F.link&&/^https:\/\//.test(F.link)?`<a href="${esc(F.link)}" target="_blank" rel="noopener">Open the book’s page</a>`:''}</details>`}
async function askResearch(){
 const m=x=>{const el=$('#askmsg');if(el)el.textContent=x};if(!RDB){m('Research needs your Claude account connection, which isn’t available right now.');return}
 const items=[...S.books,...S.tbr,...S.club].filter(b=>b.title&&(!b.researched||(b.isbn&&!b.isbnDone)||(S.books.includes(b)&&blank(b.words)&&!b.wordsTried))).map(b=>({id:b.id,title:b.title,author:b.author||'',isbn:b.isbn||'',need:S.books.includes(b)&&blank(b.words)?'words':''}));
 if(!items.length){m('Every book has already been researched. Add new ones and try again.');return}
 m('Sending…');try{await RDB.doc('research/requests').set({json:JSON.stringify(items),at:Date.now()});m(`Sent ${items.length} book${items.length===1?'':'s'}. Now say “research my books” in your chat with Claude. Results appear here on their own.`)}catch(e){m('Couldn’t send the list. Try again in a moment.')}
}
const todayISO=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dLeft=iso=>{if(!iso)return null;const a=iso.split('-').map(Number),t=todayISO().split('-').map(Number);return Math.round((Date.UTC(a[0],a[1]-1,a[2])-Date.UTC(t[0],t[1]-1,t[2]))/864e5)};
const prettyD=iso=>{if(!iso)return'Date to be set';const a=iso.split('-').map(Number);return new Date(a[0],a[1]-1,a[2]).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'})};
const mkey=c=>!c.meet?'9999':c.dayTBD?c.meet.slice(0,8)+'31':c.meet;
const lowT=x=>String(x||'').trim().toLowerCase();
const clubBook=c=>S.books.find(b=>b.clubId===c.id)||S.books.find(b=>lowT(b.title)===lowT(c.title));
const clubSeed=c=>S.tbr.find(t=>lowT(t.title)===lowT(c.title));
function parseClub(text){
 const MO=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],out=[],now=new Date();
 const yr=(m,y)=>y?(+y<100?2000+ +y:+y):(now.getFullYear()<2027&&m===12&&!out.length?2026:NOWY);
 for(let line of text.split(/\n/)){line=line.replace(/^\s*(?:[•*\-–—]|\d+[.)])\s+/,'').trim();if(!line)continue;
  let meet='',m;var tbd=0;
  if(m=/^(\d{4})-(\d{1,2})-(\d{1,2})\s*[-–—:|,]?\s*/.exec(line)){meet=`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;line=line.slice(m[0].length)}
  else if(m=/^(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?\s*[-–—:|,]?\s*/.exec(line)){const mo=+m[1];meet=`${yr(mo,m[3])}-${String(mo).padStart(2,'0')}-${m[2].padStart(2,'0')}`;line=line.slice(m[0].length)}
  else if(m=/^(?:[A-Za-z]+day,?\s+)?([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?\s*[-–—:|,]?\s*/.exec(line)){const mo=MO.indexOf(m[1].toLowerCase())+1;if(mo){meet=`${yr(mo,m[3])}-${String(mo).padStart(2,'0')}-${m[2].padStart(2,'0')}`;line=line.slice(m[0].length)}}
  else if(m=/^([A-Za-z]{3})[a-z]*\s*[-–—:|]\s*/.exec(line)){const mo=MO.indexOf(m[1].toLowerCase())+1;if(mo){meet=`${yr(mo)}-${String(mo).padStart(2,'0')}-01`;var tbd=1;line=line.slice(m[0].length)}}
  let title=line.replace(/^["“']|["”']$/g,'').trim(),author='';const bi=title.search(/\s+(?:by|-|–|—)\s+(?!.*\s(?:by|–|—)\s)/i);
  if(bi>0){author=title.slice(bi).replace(/^\s+(?:by|-|–|—)\s+/i,'').trim();title=title.slice(0,bi).replace(/["“”]/g,'').trim()}
  if(title)out.push({id:uid(),title,author,meet,dayTBD:tbd?1:0,status:/^tbd\b/i.test(title)?'upcoming':'upcoming'})}
 return out}
let clubPaste=false;const qBusy={};
async function makeQuestions(id){const c=S.club.find(x=>x.id===id);if(!c||!SAMPLE)return;qBusy[id]=1;render();
 try{const v=await SAMPLE.json(`Write 7 thoughtful book club discussion questions for "${c.title}"${c.author?` by ${c.author}`:''}. The group has finished the book, so spoilers are fine. Mix questions about characters or ideas, the writing, personal connection, and one fun or light question. Keep each under 30 words. Return ONLY a JSON object: {"questions": ["...", "..."]}. If you don't know this book, return {"questions": []}.`,{modelTier:'default'});
  const q=Array.isArray(v&&v.questions)?v.questions.filter(x=>typeof x==='string').slice(0,10):[];
  if(q.length){c.questions=(c.questions?c.questions.trim()+'\n\n':'')+q.map((x,i)=>`${i+1}. ${x.trim()}`).join('\n');save('club');toast(`Questions ready for “${c.title}”.`)}else toast('Claude wasn’t sure about this book — add your own questions.');
 }catch(e){toast(e&&e.code==='rate_limited'?'Too many requests just now — try again in a minute.':'Couldn’t write questions right now.')}
 delete qBusy[id];render()}
V.club=function(){
 const t=todayISO(),list=S.club.slice().sort((a,b)=>mkey(a).localeCompare(mkey(b)));
 const next=list.find(c=>c.meet&&mkey(c)>=t&&c.status!=='skipped');
 const up=list.filter(c=>!c.meet||mkey(c)>=t),past=list.filter(c=>c.meet&&mkey(c)<t).reverse();
 const row=c=>{const b=clubBook(c),sd=clubSeed(c),d=dLeft(c.meet),r=b?rating(b):0,st=b&&isRead(b)?'read':b&&b.status==='currently reading'?'reading':c.status;
  return`<div class="cb"><button class="cbm" data-edit="club" data-id="${esc(c.id)}"><span class="cbd"><b>${c.meet?esc(new Date(...c.meet.split('-').map((x,i)=>i===1?x-1:+x)).toLocaleDateString(undefined,{month:'short'})):'TBD'}</b>${c.meet&&!c.dayTBD?esc(+c.meet.slice(8)):c.meet?'<small style="font-size:13px">day tbd</small>':''}</span><span><h3>${esc(c.title)}</h3><span class="m">${esc(c.author||'')}${c.host?' · '+esc(c.host):''}${c.time?' · '+esc(c.time):''}</span><br><span class="pill">${esc(cap(st))}</span>${r?`<span class="pill">You: ${r.toFixed(2)}</span>`:''}${(c.format||[]).map(f=>`<span class="pill">${esc(f)}</span>`).join('')}${c.grRating?`<span class="pill">Goodreads ${esc(c.grRating)}</span>`:''}${d!=null&&d>=0&&!c.dayTBD&&st!=='read'?`<span class="pill">${d===0?'Today':d===1?'Tomorrow':d+' days'}</span>`:''}</span></button>
  ${SAMPLE&&c.title&&!/^tbd\b/i.test(c.title)?`<div class="cba"><button class="btn sm" data-cq="${esc(c.id)}"${qBusy[c.id]?' disabled':''}>${qBusy[c.id]?'Writing questions…':c.questions?'More questions':'Make questions'}</button>${c.questions?'<span class="note">Saved in “Questions to bring”</span>':''}</div>`:''}${b?'':`<div class="cba">${sd?'<span class="note">In your Seed tray</span>':`<button class="btn sm" data-cseed="${esc(c.id)}">Add to Seed tray</button>`}<button class="btn sm" data-cstart="${esc(c.id)}">Start reading</button></div>`}</div>`};
 const nb=next&&clubBook(next),np=nb?prog(nb):0,nd=next?dLeft(next.meet):0,pl=nb&&num(nb.pages)&&nb.status==='currently reading'&&nd>0&&!next.dayTBD?Math.ceil((num(nb.pages)-num(nb.curPage))/nd):0;
 return`<div class="row"><input class="in grow" id="clubname" placeholder="Your book club’s name" value="${esc(S.clubName||'')}" aria-label="Book club name"><button class="btn p" data-new="club">+ Add a pick</button><button class="btn" id="clubpaste">${clubPaste?'Close':'Paste your list'}</button></div>
 <div class="row" style="margin-top:-6px"><span class="note">Meets on the</span><select class="in" id="cnth" style="width:auto">${NTH.map((n,i)=>`<option value="${i}"${(S.clubRule?S.clubRule.nth:0)===i?' selected':''}>${n}</option>`).join('')}</select>${S.clubRule&&S.clubRule.nth?`<select class="in" id="cdow" style="width:auto">${DOWS.map((n,i)=>`<option value="${i}"${S.clubRule.dow===i?' selected':''}>${n}</option>`).join('')}</select><span class="note">of each month</span>`:''}</div>
 ${clubPaste?`<section class="panel" style="margin-bottom:14px"><h2>Paste your club’s picks</h2><p class="note">One per line, with the date first if you have it. For example:<br>Jan 14 – Whistler by Ann Patchett<br>2/11 Piranesi by Susanna Clarke<br>March – The Overstory by Richard Powers</p><textarea class="in" id="clubtext" rows="7"></textarea><div class="row" style="margin-top:8px"><button class="btn p" id="clubadd">Add these picks</button><span class="note" id="clubmsg"></span></div></section>`:''}
 ${next?`<section class="seed"><p style="margin:0;opacity:.9">Next meeting${S.clubName?' · '+esc(S.clubName):''}</p><button class="plainb bigt" data-edit="club" data-id="${esc(next.id)}"><h2>${esc(next.title)}</h2></button><p style="margin:2px 0 10px">${esc(next.author||'')}</p><div class="sd-card"><b style="font-size:22px;font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:600">${next.dayTBD?'In '+new Date(+next.meet.slice(0,4),+next.meet.slice(5,7)-1,1).toLocaleDateString(undefined,{month:'long',year:'numeric'}):nd===0?'Today':nd===1?'Tomorrow':nd+' days to go'}</b><div class="note">${next.dayTBD?'Meeting day not set yet — tap the pick to add it':esc(prettyD(next.meet))}${next.time?' · '+esc(next.time):''}${next.host?' · '+esc(next.host):''}</div>${nb&&isRead(nb)?'<p style="margin:8px 0 0">Finished — you’re ready.</p>':nb&&np?`<span class="pbar" style="max-width:none"><i style="width:${np*100}%"></i></span><p style="margin:6px 0 0">${Math.round(np*100)}% read${pl?` · about ${pl} pages a day to finish on time`:''}</p>`:nb?'<p style="margin:8px 0 0">Reading — add your current page to see your pace.</p>':'<p style="margin:8px 0 0">Not started yet.</p>'}${next.questions?`<p class="note" style="margin:8px 0 0"><b>Bring:</b> ${esc(next.questions)}</p>`:''}</div></section>`:''}
 ${S.club.length?`<h2 style="font-size:24px;margin:6px 0 10px">Coming up</h2>${up.length?`<div class="list">${up.map(row).join('')}</div>`:'<p class="note">No upcoming picks.</p>'}${past.length?`<h2 style="font-size:24px;margin:22px 0 10px">Past meetings</h2><div class="list">${past.map(row).join('')}</div>`:''}`:'<div class="emptyv">Add your club’s picks one at a time, or paste the whole list at once.</div>'}`;
};
const PROMPTS=[
 ['club','A seed from the book club',b=>b.social==='Book club'||!!b.clubId],
 ['tall','A tall stem: over 500 pages',b=>num(b.pages)>500],
 ['sprout','A quick sprout: under 200 pages',b=>num(b.pages)>0&&num(b.pages)<200],
 ['nature','Nonfiction about nature, plants or the earth',null],
 ['heirloom','An heirloom: published before 1950',b=>(num(b.pubYear)>0&&num(b.pubYear)<1950)||!!b.classic],
 ['bloom','A first bloom: a debut author',b=>b.debut==='Debut'],
 ['transplant','A transplant: a book in translation',b=>(b.div||[]).includes('Translated work')],
 ['laugh','A book that made you laugh out loud',b=>!!b.laughed],
 ['gift','Recommended by someone you love',b=>names(b.recBy).length>0],
 ['repot','A repotting: reread an old favourite',b=>b.status==='reread'],
 ['cover','A flower, tree or plant on the cover',null],
 ['away','Set somewhere you’ve never been',null]];
function promptBook(p){const read=YB().filter(isRead),k=(S.prompts||{})[p[0]];if(k&&k!=='auto'){const b=read.find(x=>x.id===k);if(b)return[b,false]}if(p[2]){const b=read.find(p[2]);if(b)return[b,true]}return[null,false]}
V.prompts=function(){const read=YB().filter(isRead),done=PROMPTS.filter(p=>promptBook(p)[0]).length;
 return`<section class="seed" style="margin-bottom:16px"><p style="margin:0;opacity:.9">${YR} reading prompts</p><h2>${done} of 12 grown</h2><span class="pbar" style="max-width:none;background:rgba(255,255,255,.3)"><i style="width:${done/12*100}%;background:#fff"></i></span></section>
 <div class="list">${PROMPTS.map((p,i)=>{const[b,auto]=promptBook(p);return`<div class="panel pr${b?' ok':''}"><div class="prh"><span class="prn">${b?'✓':i+1}</span><div><b>${esc(p[1])}</b><div class="note">${b?`<button class="plainb srn" data-edit="book" data-id="${esc(b.id)}">${esc(b.title)}</button>${auto?' · filled in automatically':''}`:p[2]?'Fills in automatically when a book fits, or choose one:':'Choose the book that fits:'}</div></div></div>
 <select class="in" data-prompt="${p[0]}" aria-label="Book for ${esc(p[1])}"><option value="auto">${p[2]?'Automatic':'Not yet'}</option>${read.map(r=>`<option value="${esc(r.id)}"${(S.prompts||{})[p[0]]===r.id?' selected':''}>${esc(r.title)}</option>`).join('')}</select></div>`}).join('')}</div>`};
V.harvest=function(){const s=stats(YB()),r=s.read,ra=r.filter(b=>rating(b)>0).sort((a,b)=>rating(b)-rating(a)),pg=r.filter(b=>num(b.pages)>0).sort((a,b)=>num(b.pages)-num(b.pages)||num(b.pages)-num(a.pages));
 const longest=r.filter(b=>num(b.pages)>0).sort((a,b)=>num(b.pages)-num(a.pages))[0],shortest=r.filter(b=>num(b.pages)>0).sort((a,b)=>num(a.pages)-num(b.pages))[0];
 const top=m=>[...m.entries()].filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
 const gens=top(tally(r,b=>gl(b.genre))),auth=top(tally(r,b=>b.author)),clubBest=r.filter(b=>(b.social==='Book club'||b.clubId)&&rating(b)).sort((a,b)=>rating(b)-rating(a))[0];
 const byM=ML.map(m=>[m,stats(YB().filter(b=>b.month===m))]).filter(x=>x[1].rated.length).sort((a,b)=>b[1].avg-a[1].avg)[0];
 const done=PROMPTS.filter(p=>promptBook(p)[0]).length,yr=new Date().getFullYear(),title=yr>YR||(yr===YR&&new Date().getMonth()===11)?`Your ${YR} harvest`:'Your harvest so far';
 const lines=[['Books harvested',s.n],['Pages',fmtN(s.pages)],['Listening time',fmtHM(s.hours)],['Average rating',s.avg?s.avg.toFixed(2):'—'],['Laugh-out-louds',s.laughed],['Tearjerkers',s.cried],['Prompts grown',done+' of 12'],['Composted (DNF)',s.dnf]];
 HARV=[title+' — my reading year',`${s.n} books · ${fmtN(s.pages)} pages · ${fmtHM(s.hours)} listening`,ra[0]?`Best bloom: ${ra[0].title}${ra[0].author?' by '+ra[0].author:''} (${rating(ra[0]).toFixed(2)})`:'',longest?`Tallest stem: ${longest.title} (${longest.pages} pages)`:'',gens.length?`Top genres: ${gens.join(', ')}`:'',clubBest?`Book club favourite: ${clubBest.title}`:'',`Laughed out loud ${s.laughed}× · cried ${s.cried}×`,`Reading prompts: ${done} of 12`,...r.filter(b=>b.memory).map(b=>`${b.title}: ${b.memory}`)].filter(Boolean).join('\n');
 return gardenPanel()+`<section class="hv"><p class="note" style="margin:0">${esc(title)}</p><h2>${s.n} book${s.n===1?'':'s'} harvested</h2>
 <div class="hvg">${lines.map(([k,v])=>k==='Prompts grown'?`<a class="hvt" href="#prompts"><b>${esc(v)}</b><span>${esc(k)}</span></a>`:`<button class="hvt" data-yt="${esc(k)}" aria-pressed="false"${!v||['0','0h','—'].includes(v)?' disabled':''}><b>${esc(v)}</b><span>${esc(k)}</span></button>`).join('')}</div><div class="ybox"></div>
 <div class="hvl">${[['Best bloom',ra[0]?`${ra[0].title} · ${rating(ra[0]).toFixed(2)}`:'—'],['Runner-up',ra[1]?`${ra[1].title} · ${rating(ra[1]).toFixed(2)}`:'—'],['Tallest stem',longest?`${longest.title} · ${longest.pages} pages`:'—'],['Quickest sprout',shortest?`${shortest.title} · ${shortest.pages} pages`:'—'],['Top genres',gens.join(', ')||'—'],['Most-read authors',auth.join(', ')||'—'],['Book club favourite',clubBest?clubBest.title:'—'],['Best month',byM?`${byM[0]} · ${byM[1].avg.toFixed(2)}`:'—'],['Quotes saved',S.quotes.length]].map(([k,v])=>{const hb={'Best bloom':ra[0],'Runner-up':ra[1],'Tallest stem':longest,'Quickest sprout':shortest,'Book club favourite':clubBest}[k],in2=`<span>${esc(k)}</span><span>${esc(v)}</span>`;return hb?`<button class="kv lk" data-edit="book" data-id="${esc(hb.id)}">${in2}</button>`:k==='Quotes saved'?`<a class="kv lk" href="#quotes">${in2}</a>`:`<div class="kv">${in2}</div>`}).join('')}</div>
 <div class="row" style="margin:14px 0 0"><button class="btn p" id="hvcopy">Copy my harvest</button><span class="note" id="hvmsg"></span></div></section>${keepsake(r)}`};
let HARV='';
function keepsake(r){const L=r.filter(b=>b.memory).sort((a,b)=>(a.finished||'').localeCompare(b.finished||'')),no=r.filter(b=>!b.memory);if(!r.length)return'';
 return`<section class="panel" style="margin-top:16px"><h2>What you’ll remember</h2>${L.length?`<div class="kps">${L.map(b=>`<button class="kp" data-edit="book" data-id="${esc(b.id)}"><span class="kpp">${plant(b)}</span><span><span class="kpt">${esc(b.memory)}</span><span class="note">${esc(b.title)}${b.author?' by '+esc(b.author):''}</span></span></button>`).join('')}</div>`:'<p class="note">When you finish a book, write one sentence about it. They’ll gather here all year.</p>'}${no.length?`<p class="note" style="margin:14px 0 6px">Add a sentence for:</p><div class="chips">${no.slice(0,8).map(b=>`<button class="chip" data-kp="${esc(b.id)}">${esc(b.title)}</button>`).join('')}</div>`:''}</section>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-kp]');if(!t)return;joyB=t.dataset.kp;$('#joy').classList.add('on');joyNote()});
const dayOf=d=>S.days.find(x=>x.d===d);
function waterStreaks(){const real=new Set(S.days.filter(x=>num(x.m)>0||num(x.p)>0).map(x=>x.d)),set=new Set(real),iso=dt=>`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
 /* Round 10: a rest day (one in any seven) keeps the streak without counting as a watered day */let lr='';S.days.filter(x=>x.rest&&!real.has(x.d)).map(x=>x.d).sort().forEach(d=>{if(!lr||(new Date(d)-new Date(lr))/864e5>=7){set.add(d);lr=d}});
 let cur=0;const t=new Date();let dt=new Date(t.getFullYear(),t.getMonth(),t.getDate());if(!set.has(iso(dt)))dt.setDate(dt.getDate()-1);while(set.has(iso(dt))){cur++;dt.setDate(dt.getDate()-1)}
 let best=0,run=0,prev=null;[...set].sort().forEach(d=>{const x=new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8));run=prev&&Math.round((x-prev)/864e5)===1?run+1:1;best=Math.max(best,run);prev=x});return[cur,best,real.size]}
const pbSum=x=>Object.values((x&&x.pb)||{}).reduce((a,v)=>a+num(v),0);
function pbAdd(x,id,n){x.pb={...(x.pb||{})};x.pb[id]=num(x.pb[id])+n}
function upDay(d,dm,dp,note,id){let e=dayOf(d);if(!e){e={d,m:0,p:0,n:''};S.days.push(e)}e.m=Math.max(0,num(e.m)+num(dm));e.p=Math.max(0,num(e.p)+num(dp));if(note!=null&&note!=='')e.n=note;if(id&&dp>0)pbAdd(e,id,dp);save('days')}
let wDay='';const yestISO=()=>{const d=new Date();d.setDate(d.getDate()-1);return isoOf(d)};
V.days=function(){const t=wDay||todayISO(),isT=t===todayISO(),isY=t===yestISO(),dw=isT?'today':isY?'yesterday':'that day',e=dayOf(t)||{m:0,p:0,n:''},[cur,best,cnt]=waterStreaks(),mins=S.days.reduce((a,x)=>a+num(x.m),0),pgs=S.days.reduce((a,x)=>a+num(x.p),0),reading=S.books.filter(b=>b.status==='currently reading');
 const nw=new Date(),wk=new Date(nw.getFullYear(),nw.getMonth(),nw.getDate()-nw.getDay()-52*7),first=new Date(2026,11,1),start=wk>first?wk:first,end=new Date(start.getFullYear(),start.getMonth(),start.getDate()-start.getDay()+53*7-1),cells=[],mY=d=>d.toLocaleDateString(undefined,{month:'short',year:'numeric'});for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){const iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,x=dayOf(iso),v=x?num(x.m)+num(x.p):0;cells.push([iso,v,d.getDay(),x])}
 const lvl=v=>!v?0:v<20?1:v<45?2:v<90?3:4,lead=cells[0][2];
 return`<div id="tmbox">${tmHTML()}</div><section class="seed" id="wform"><p style="margin:0;opacity:.9">Reading diary · ${esc(dOf(t).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'}))}</p><h2>${cur?`${cur}-day streak 💧`:'Let’s grow a few pages'}</h2>
 <div class="sd-card" style="margin-top:10px"><div class="row" style="margin:0 0 12px" role="group" aria-label="Which day"><button class="chip" data-wday="${todayISO()}" aria-pressed="${isT}">Today</button><button class="chip" data-wday="${yestISO()}" aria-pressed="${isY}">Yesterday</button><input class="in" type="date" id="wdate" style="width:auto" max="${todayISO()}" value="${t}" aria-label="Or choose a date"></div><div class="fg"><div class="f"><label for="wm">Minutes read ${dw}</label><input class="in" id="wm" type="number" min="0" inputmode="numeric" value="${e.m||''}"></div><div class="f"><label for="wp">Pages read ${dw}</label><input class="in" id="wp" type="number" min="0" inputmode="numeric" value="${e.p||''}"></div><div class="f" style="grid-column:1/-1"><label for="wn">Note</label><input class="in" id="wn" value="${esc(e.n||'')}" placeholder="Where, what, how it felt…"></div></div>
 ${reading.length?`<p class="note" style="margin:12px 0 4px">Or update your page — the difference is added to ${dw}:</p>${reading.map(b=>`<div class="row" style="margin:4px 0"><span style="flex:1 1 140px"><b>${esc(b.title)}</b><br><span class="note">on page ${esc(b.curPage||0)}${b.pages?' of '+esc(b.pages):''}</span></span><input class="in" type="number" min="0" inputmode="numeric" data-wpg="${esc(b.id)}" placeholder="Now on page…" style="width:150px"></div>`).join('')}`:''}
 <div class="row" style="margin:10px 0 0"><button class="btn p" id="wsave">Save ${dw}</button><span class="note" id="wmsg"></span></div></div></section>
 <div class="tiles">${wTile('cur',cur,'Current streak',cur)+wTile('best',best,'Longest streak',best)+wTile('cnt',cnt,'Days watered',cnt)+wTile('min',fmtHM(mins/60),'Time logged',mins)+wTile('pg',fmtN(pgs),'Pages logged',pgs)}</div><p class="note" style="margin:-8px 0 14px">Tap a number to see the days behind it.</p><div id="wsbox">${wsHTML()}</div>
 <section class="panel" style="margin-bottom:14px"><h2>${mY(start)} – ${mY(end)}</h2><div class="wgrid">${'<i></i>'.repeat(lead)}${cells.map(([iso,v,,x])=>`<i class="w${lvl(v)}"${iso<=todayISO()?` data-wgo="${iso}"`:''} title="${esc(iso)}${x?` · ${num(x.m)} min · ${num(x.p)} pages`:''}"></i>`).join('')}</div><p class="note" style="margin:8px 0 0">Each square is a day; deeper green means more reading. Columns are weeks. Tap a day to open it.</p></section>
 ${tmBooks()}<h2 style="font-size:24px;margin:6px 0 10px">Recent days</h2>${S.days.length?`<div class="list">${S.days.slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,30).map(x=>`<div class="panel"><div class="kv"><span><button class="plainb srn" data-wgo="${esc(x.d)}">${esc(dOf(x.d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}))}</button> · ${num(x.m)} min · ${num(x.p)} pages</span><span><button class="btn sm" data-wdel="${esc(x.d)}">Remove</button></span></div>${tmDay(x)}${x.n?`<p class="note" style="margin:6px 0 0">${esc(x.n)}</p>`:''}</div>`).join('')}</div>`:'<div class="emptyv">Log a few minutes or pages each day to grow a streak.</div>'}`};
let lastR='';
function route(){const h=location.hash.slice(1).replace('glance','month');return TABS.some(t=>t[0]===h)?h:'log'}
function render(){
 header();const r=route();
 $('#tabs').innerHTML=GROUPS.map(([l,ks])=>`<a href="#${ks[0]}"${ks.includes(r)?' aria-current="page"':''}>${l}</a>`).join('');
 const sl=($('.subs')||{}).scrollLeft||0;$('#view').innerHTML=subTabs(r)+(NOWY>2027&&['stats','month','harvest','prompts'].includes(r)?`<div class="row"><label class="note" for="yrsel">Year</label><select class="in" id="yrsel" style="width:auto">${Array.from({length:NOWY-2026},(_,i)=>`<option${NOWY-i===YR?' selected':''}>${NOWY-i}</option>`).join('')}</select></div>`:'')+V[r]();{const q=$('.subs');q.scrollLeft=sl;const c=q.querySelector('[aria-current]');if(r!==lastR&&c)q.scrollLeft=Math.max(0,c.offsetLeft-q.offsetLeft-60)}if(r==='tbr')drawSeeds();if(r!==lastR){lastR=r;const a=$('#tabs [aria-current]');if(a)$('#tabs').scrollLeft=a.offsetLeft-60}
 if(cumRO){cumRO.disconnect();cumRO=null}const sv=$('#cum');if(sv){cumRO=new ResizeObserver(drawCum);cumRO.observe(sv)}
}
function drawCum(){const sv=$('#cum');if(!sv)return;const W=sv.clientWidth,H=sv.clientHeight;if(!W||!H)return;
 const ms=chartMonths(),yb=YB(),pl=28,pr=10,pt=12,pb=24;let c=0;const pts=ms.map(m=>c+=yb.filter(b=>isRead(b)&&b.month===m).length);
 const top=Math.max(S.goal,c,1),x=i=>pl+(W-pl-pr)*(i/(ms.length-1)),y=v=>pt+(H-pt-pb)*(1-v/top),off=ms.length-12;
 const gl=ms.map((m,i)=>[x(i),y(i<off?0:S.goal*(i-off+1)/12)]),now=new Date(),last=now.getFullYear()<2027?off-1>=0?off-1:0:now.getFullYear()>YR?ms.length-1:off+now.getMonth();
 const al=pts.slice(0,last+1).map((v,i)=>[x(i),y(v)]),narrow=W<520;
 sv.innerHTML=`<line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/><text x="${pl-6}" y="${y(top)+4}" text-anchor="end" font-size="11" fill="var(--mute)">${top}</text><text x="${pl-6}" y="${y(0)+4}" text-anchor="end" font-size="11" fill="var(--mute)">0</text>
 <polyline points="${gl.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--terra)" stroke-width="2" stroke-dasharray="5 5"/>
 <polyline points="${al.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--rose)" stroke-width="3" stroke-linejoin="round"/>${al.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--rose)"/>`).join('')}
 ${ms.map((m,i)=>narrow&&i%2?'':`<text x="${x(i)}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--mute)">${m===TEST?(narrow?'D':'Dec'):narrow?m[0]:m.slice(0,3)}</text>`).join('')}`;
}

/* ---------- editor ---------- */
const SPEC={
 book:{title:'Book',arr:'books',sections:[
['Book',[['title','Title','text',1],['author','Author','text',0,'dl-author']]],
  ['Reading',[['status','Status','sel',O.status],['started','Started','date'],['finished','Finished','date'],['pages','Pages','num'],['curPage','Current page (while reading)','num']]],
  ['Genre & format',[['genre','Genre (pick as many as fit)','multi',O.genre],['format','Format (pick up to two)','multi',O.format,2],['cried','Cried','check'],['laughed','Laughed out loud','check']]],
  ['Ratings',[['ratings']]],
  ['Notes',[['memory','One sentence to remember it by','area'],['notes','Notes','area']]],
  ['About the book',[['month','Month','sel',ML],['audience','Audience','sel',O.audience],['source','Source','sel',O.source],['words','Word count','num'],['hours','Audio length','hm'],['publisher','Publisher','text',0,'dl-pub'],['pubYear','Year published','num'],['isbn','ISBN (optional, for your edition)','text'],['gender','Author gender','sel',O.gender],['debut','Author status','sel',O.debut],['classic','Classic','check']],'more'],
  ['Series',[['series','Series name','text',0,'dl-series'],['seriesNo','Book # in series','num'],['seriesTotal','Total in series','num']],'more'],
  ['Social',[['social','Social reading','sel',O.social],['specifics','Specifics (buddy names, club…)','text'],['recBy','Recommended by (comma separated)','text']],'more'],
  ['Diversity',[['div','','multi',O.div]],'more'],
  ['Tags',[['tags','','multi',O.tags]],'more']]},
 series:{title:'Series',arr:'series',sections:[['Series',[['name','Series title','text',1,'dl-series'],['author','Author','text',0,'dl-author'],['last','Last book read','text'],['next','Next book','text'],['nextPub','Next pub date','text'],['status','Series status','sel',O.sstatus],['ratings','Books and ratings, one per line as Title | 4.5','area'],['notes','Notes','area']]]]},
 tbr:{title:'Seed',arr:'tbr',sections:[
  ['Book',[['title','Title','text',1],['author','Author','text',0,'dl-author'],['status','Status','sel',O.tstatus],['loc','Location','sel',O.tloc],['pages','Pages','num'],['wheel','On the wheel','check'],['genre','Genre (pick as many as fit)','multi',O.genre]]],
  ['Series',[['series','Series','text',0,'dl-series'],['seriesNo','Book # in series','num']]],
  ['More about it',[['pace','How it comes up on the wheel','sel',['study book','regular read']],['type','Type','sel',O.ttype],['pubDate','Pub date','date'],['own','Ownership','sel',O.own],['source','Source','sel',O.source],['isbn','ISBN (optional)','text'],['upNext','Up next','check'],['gender','Author gender','sel',O.gender],['format','Format (pick as many as you like)','multi',O.format],['div','Diversity','multi',O.div]],'more']]},
 club:{title:'Book club pick',arr:'club',sections:[['Pick',[['title','Title','text',1],['author','Author','text',0,'dl-author'],['meet','Meeting date','date'],['time','Time','text'],['host','Host or location','text'],['format','Format I’ll read it in (pick as many as you like)','multi',O.format],['status','Status','sel',['upcoming','reading','read','skipped','missed meeting']],['questions','Questions to bring','area'],['notes','Discussion notes','area']]]]},
 quote:{title:'Quote',arr:'quotes',sections:[['Quote',[['quote','Quote','area',1],['color','Highlight colour','sel',['yellow','pink','green','aqua','orange']],['title','Book title','text'],['author','Author','text',0,'dl-author']]]]}
};
let E=null,SAMPLE=null;
(async()=>{try{SAMPLE=await claude.use('sample')}catch(e){}if(E)drawEd()})();
const blank=v=>v==null||v===''||(Array.isArray(v)&&!v.length);
async function lookup(F,book){

 const prompt=`You help fill in a personal reading tracker. Book title: "${F.title}"${F.author?` by ${F.author}`:''}.
Return ONLY a JSON object with these keys. Use null for anything you are not confident about; never guess wildly.
author: string
genre: one of ${JSON.stringify(O.genre)}
series: series name, or null if standalone
seriesNo: number of this book in the series, or null
seriesTotal: number of books in the series published so far, or null
classic: true if widely considered a classic, else false
pages: number of pages in a typical print edition
${book?`gender: author's gender, one of ${JSON.stringify(O.gender)}, or null
audience: one of ${JSON.stringify(O.audience)}
words: estimated word count (number)
hours: length of the unabridged audiobook in hours (number, decimals ok)
publisher: original US publisher (string)
pubYear: year first published (number)
debut: true if this is the author's first published book`:''}`;
  const v=await SAMPLE.json(prompt,{modelTier:'default'});if(!v||typeof v!=='object')throw{message:'no answer'};
  const filled=[],put=(k,val)=>{if(val==null||val===''||!blank(F[k]))return;F[k]=val;filled.push(k)};
  const pick=(k,list)=>list.includes(v[k])?v[k]:null,n=k=>{const x=parseFloat(v[k]);return isFinite(x)&&x>0?+x.toFixed(k==='hours'?1:0):null};
  if(typeof v.author==='string')put('author',v.author.trim());
  {const g=pick('genre',O.genre);if(g&&blank(gl(F.genre))){F.genre=[g];filled.push('genre')}}
  if(typeof v.series==='string'&&v.series.trim())put('series',v.series.trim());
  if(book){
   put('seriesNo',n('seriesNo'));put('seriesTotal',n('seriesTotal'));
   put('gender',pick('gender',O.gender));put('audience',pick('audience',O.audience));
   put('pages',n('pages'));put('words',n('words'));put('hours',n('hours'));
   if(typeof v.publisher==='string')put('publisher',v.publisher.trim());put('pubYear',n('pubYear'));
   if(v.classic===true&&!F.classic){F.classic=true;filled.push('classic')}
   const a=String(F.author||'').trim().toLowerCase(),seen=a&&S.books.some(b=>b.id!==F.id&&String(b.author||'').trim().toLowerCase()===a);
   put('debut',seen?'Repeat Author':v.debut===true?'Debut':v.debut===false?'New-To-Me':null);
  }else{
   put('pages',n('pages'));put('type',v.series?'Series':v.classic===true?'Classic':NFG.has(v.genre)?'Non Fiction':'Standalone');
  }
  return filled;
}
async function fillIn(){
 const F=E.F,msg=m=>{E.msg=m;const x=$('#fillmsg');if(x)x.textContent=m};
 if(!String(F.title||'').trim()){msg('Type a title first.');return}
 const btn=$('#fill');if(btn)btn.disabled=true;msg('Looking it up…');
 const book=E.type==='book',ed=E;
 try{const filled=await lookup(F,book);if(E!==ed)return;if(book)E.nf=isNF(F);
  E.msg=filled.length?`Filled ${filled.length} fields from Claude's knowledge. Check them and change anything before saving.`:'Nothing new to fill — either it was all filled in, or Claude wasn’t sure about this book.';
 }catch(e){if(E!==ed)return;E.msg=e&&e.code==='rate_limited'?'Too many lookups just now. Try again in a minute.':e&&e.code==='not_granted'?'Lookups aren’t allowed here.':'Couldn’t look that up. You can fill it in by hand.'}
 drawEd();
}
async function bulkFill(){
 const m=x=>{const el=$('#bulkmsg');if(el)el.textContent=x};
 const todo=[...S.books.filter(b=>b.title&&(blank(b.author)||blank(b.genre)||blank(b.pages))).map(b=>[b,true,'books']),...S.tbr.filter(t=>t.title&&(blank(t.author)||blank(t.genre))).map(t=>[t,false,'tbr'])];
 if(!todo.length){m('Everything already has its details.');return}
 bulkOn=true;let done=0,fields=0;render();
 for(const [F,book,arr] of todo){if(!bulkOn)break;m(`Looking up ${done+1} of ${todo.length}: ${F.title}…`);
  try{fields+=(await lookup(F,book)).length;save(arr)}catch(e){if(e&&(e.code==='rate_limited'||e.code==='not_granted')){m('Paused — too many lookups at once. Try again in a minute.');bulkOn=false;break}}
  done++}
 const stopped=!bulkOn;bulkOn=false;render();m(`${stopped&&done<todo.length?'Stopped. ':''}Checked ${done} book${done===1?'':'s'} and filled ${fields} fields. Open any book to review or change them.`);
}
function field(f,F,nf){
 const [k,l,t,o,x]=f;
 if(k==='ratings'){const rb=RUB[nf?'nf':'fic'];return`<div style="grid-column:1/-1"><label class="ck" style="min-height:0"><input type="checkbox" id="nfmode"${nf?' checked':''}>Use the nonfiction rubric</label><p class="note" style="margin:4px 0 8px">Tap a number to score each stage. Tap the same number again for a half point, a third time to clear. Fruit alone is enough.</p>${rb.items.map((it,ix)=>{const kk=RK[ix],v=num(F[kk]);return`<div class="rub"><div class="rh"><b>${it[0]}</b> · ${it[1]} <span class="rv" id="rv-${kk}">${v?v:''}</span></div><div class="note">${it[2]} <i>1 ${it[3]} · 3 ${it[4]} · 5 ${it[5]}</i></div><div class="sc">${[1,2,3,4,5].map(n=>`<button type="button" class="dot${v>=n?' on':v>=n-.5?' half':''}" data-rk="${kk}" data-n="${n}" aria-label="${it[1]} ${n}">${n}</button>`).join('')}</div></div>`}).join('')}</div><p class="calc" id="calc"></p>`}
 if(t==='hm'){const d=num(F[k]),h=d?Math.floor(d):'',mm=d?Math.round((d-Math.floor(d))*60):'';return`<div class="f"><label for="f-${k}-h">${l}</label><div style="display:flex;gap:6px;align-items:center"><input class="in" id="f-${k}-h" data-hm="${k}" data-p="h" type="number" min="0" inputmode="numeric" placeholder="0" value="${h}" aria-label="Hours"><span class="note">h</span><input class="in" id="f-${k}-m" data-hm="${k}" data-p="m" type="number" min="0" max="59" inputmode="numeric" placeholder="0" value="${mm}" aria-label="Minutes"><span class="note">m</span></div></div>`}
 if(t==='multi')return`<div class="f" style="grid-column:1/-1">${l?`<label>${l}</label>`:''}<div class="chips">${o.map(v=>`<button type="button" class="chip" data-m="${k}" data-v="${esc(v)}" aria-pressed="${(F[k]||[]).includes(v)}">${esc(v)}</button>`).join('')}</div></div>`;
 if(t==='check')return`<label class="ck"><input type="checkbox" data-k="${k}"${F[k]?' checked':''}>${l}</label>`;
 const id='f-'+k,lab=`<label for="${id}">${l}${o===1?' *':''}</label>`;
 if(t==='sel')return`<div class="f">${lab}<select class="in" id="${id}" data-k="${k}"><option value="">—</option>${o.map(v=>`<option value="${esc(v)}"${F[k]===v?' selected':''}>${esc(cap(v))}</option>`).join('')}</select></div>`;
 if(t==='area')return`<div class="f" style="grid-column:1/-1">${lab}<textarea class="in" id="${id}" data-k="${k}" rows="3">${esc(F[k]||'')}</textarea></div>`;
 return`<div class="f">${lab}<input class="in" id="${id}" data-k="${k}" type="${t==='num'?'number':t==='date'?'date':'text'}"${t==='num'?' min="0" step="any" inputmode="decimal"':''}${x?` list="${x}"`:''} value="${esc(F[k]??'')}"></div>`;
}
function openEd(type,id){
 const sp=SPEC[type],ex=id&&S[sp.arr].find(r=>r.id===id);
 const F=ex?JSON.parse(JSON.stringify(ex)):{id:uid(),...(type==='book'?{status:'read',month:curMonth,format:[],tags:[],div:[]}:type==='tbr'?{status:'want to read',added:new Date().toLocaleDateString()}:{})};
 F.genre=gl(F.genre);E={type,F,isNew:!ex,del:0,nf:type==='book'&&isNF(F)};drawEd();$('#ov').classList.add('open');
 setTimeout(()=>{const i=$('#sheet input,#sheet textarea');if(i&&!ex)i.focus()},50);
}
const secs=(L,o)=>L.map(([h,fs],i)=>`<div class="sec">${h}</div><div class="fg">${fs.map(f=>field(f,E.F,E.nf)).join('')}</div>${i+o===0&&(E.type==='book'||E.type==='tbr')?`<div class="fill"><button type="button" class="btn p" id="fill">Fill in details</button><span class="note" id="fillmsg" aria-live="polite">${esc(E.msg||'Type the title, then fill in the author and pages.')}</span></div>`:''}`).join('');
document.addEventListener('toggle',e=>{if(E&&e.target.id==='edmore')E.more=e.target.open},true);
function drawEd(){
 const sp=SPEC[E.type];
 $('#sheet').innerHTML=`<h2 id="ft">${E.isNew?'New':'Edit'} ${sp.title.toLowerCase()}</h2>${resBox(E.F)}${secs(sp.sections.filter(s=>s[2]!=='more'),0)}${sp.sections.some(s=>s[2])?`<details class="more" id="edmore"${E.more?' open':''}><summary>More details</summary>${secs(sp.sections.filter(s=>s[2]==='more'),9)}</details>`:''}
 <p class="note" id="err" role="alert"></p><div class="acts"><button class="btn p" id="ok">Save</button><button class="btn" id="cancel">Cancel</button><span class="sp2"></span>${E.isNew?'':`<button class="btn" id="del">${E.del?'Tap again to delete':'Delete'}</button>`}</div>`;
 calc();
}
function calc(){const c=$('#calc');if(!c)return;const r=rating(E.F);c.innerHTML=r?`Final rating: <b>${r.toFixed(2)}</b> — ${Math.max(1,Math.round(r))} leaves on the bench`:'Score at least one stage (Fruit is enough).'}
function closeEd(){$('#ov').classList.remove('open');E=null}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const t=e.target.closest('button,[data-edit]');if(!t)return;
 if(t.dataset.new){openEd(t.dataset.new);return}
 if(t.dataset.edit){openEd(t.dataset.edit,t.dataset.id);return}
 if(t.classList.contains('sp')){openEd('book',t.dataset.id);return}
 if(t.dataset.m&&E){const k=t.dataset.m,v=t.dataset.v,a=E.F[k]=E.F[k]||[],i=a.indexOf(v);if(i>=0)a.splice(i,1);else{a.push(v);if(k==='format'&&E.type==='book'&&a.length>2)a.shift();if(k==='tags'&&/of the month|Series/.test(v)){const opp={'Pick of the month':'Weed of the month','Weed of the month':'Pick of the month','Series favourite':'Series least favourite','Series least favourite':'Series favourite'}[v];const j=a.indexOf(opp);if(j>=0)a.splice(j,1)}}
  document.querySelectorAll(`.chip[data-m="${k}"]`).forEach(c=>c.setAttribute('aria-pressed',a.includes(c.dataset.v)));if(k==='genre'&&E.type==='book'){const nf=isNF(E.F);if(nf!==E.nf){E.nf=nf;const y=$('#sheet').scrollTop;drawEd();$('#sheet').scrollTop=y;}}return}
 if(t.dataset.rk&&E){const k=t.dataset.rk,n=+t.dataset.n,v=num(E.F[k]);E.F[k]=v===n?n-.5:v===n-.5?'':n;const row=t.parentNode,nv=num(E.F[k]);row.querySelectorAll('.dot').forEach(d=>{const m=+d.dataset.n;d.className='dot'+(nv>=m?' on':nv>=m-.5?' half':'')});$('#rv-'+k).textContent=nv||'';calc();return}
 if(t.id==='fill'&&E){fillIn();return}
 if(t.id==='cancel'){closeEd();return}
 if(t.id==='del'&&E){if(!E.del){E.del=1;t.textContent='Tap again to delete';return}const sp=SPEC[E.type],ix=S[sp.arr].findIndex(r=>r.id===E.F.id);if(ix>=0){undo={arr:sp.arr,item:S[sp.arr][ix],ix};S[sp.arr].splice(ix,1);toast(`Removed “${undo.item.title||undo.item.name||'quote'}”.`)}save(sp.arr);closeEd();render();return}
 if(t.id==='undo'&&undo&&undo.run){const u=undo;undo=null;$('#toast').classList.remove('show');u.run();render();return}
 if(t.id==='undo'&&undo){S[undo.arr].splice(undo.ix,0,undo.item);save(undo.arr);undo=null;$('#toast').classList.remove('show');render();return}
 if(t.id==='ok'&&E){const sp=SPEC[E.type],req=sp.sections.flatMap(s=>s[1]).find(f=>f[3]===1&&!String(E.F[f[0]]||'').trim());if(req){$('#err').textContent=req[1]+' is needed.';return}
  const a=S[sp.arr],i=a.findIndex(r=>r.id===E.F.id),joy=E.type==='book'&&isRead(E.F)&&!(i>=0&&isRead(a[i]))?E.F:null;if(i>=0)a[i]=E.F;else a.push(E.F);
  if(E.type==='book'&&E.isNew){const sd=S.tbr.find(x=>lowT(x.title)===lowT(E.F.title)&&(!x.author||!E.F.author||lowT(x.author)===lowT(E.F.author)));if(sd){if(blank(E.F.gender)&&sd.gender)E.F.gender=sd.gender;if(blank(E.F.div)&&sd.div)E.F.div=sd.div.slice()}}
  if(E.type==='book'&&isRead(E.F)){S.tbr.forEach(x=>{if(x.title&&x.title.trim().toLowerCase()===E.F.title.trim().toLowerCase()&&x.status!=='read'){x.status='read';save('tbr')}})}
  discSort();save(sp.arr);closeEd();render();if(joy)celebrate(joy);return}
 if(t.id==='spin'){moodPicks=[];spin();return}
 if(t.dataset.mplant)pick=S.tbr.find(x=>x.id===t.dataset.mplant)||null;
 if(t.id==='moodgo'){pickByMood();return}
 if((t.id==='plant'||t.dataset.mplant)&&pick&&pick.id){moodPicks=[];const x=S.tbr.find(y=>y.id===pick.id);if(x){S.books.push({id:uid(),title:x.title,author:x.author||'',status:'currently reading',month:curMonth,started:todayISO(),pages:x.pages||'',genre:x.genre||'',series:x.series||'',seriesNo:x.seriesNo||'',isbn:x.isbn||'',format:(x.format||[]).slice(0,2),grRating:x.grRating,grCount:x.grCount,genres:x.genres,summary:x.summary,link:x.link,researched:x.researched,social:x.status==='book club'?'Book club':'',gender:x.gender||'',tags:[],div:(x.div||[]).slice()});x.status='read';save('books','tbr');toast(`Planted “${x.title}”. It’s rooting on the bench.`)}pick=null;render();return}
 if(t.dataset.qc!==undefined){qcol=t.dataset.qc;render();return}
 if(t.id==='kopen'){kOpen=!kOpen;render();return}
 if(t.id==='kgo'){const f=$('#kfile'),tx=$('#ktext').value;if(f&&f.files&&f.files[0])f.files[0].text().then(importKindle).catch(()=>{$('#kmsg').textContent='Couldn’t read that file.'});else importKindle(tx);return}
 if(t.dataset.wday){wDay=t.dataset.wday===todayISO()?'':t.dataset.wday;render();return}
 if(t.id==='wsave'){const d=wDay||todayISO();let e=dayOf(d);if(!e){e={d,m:0,p:0,n:''};S.days.push(e)}e.m=Math.max(0,num($('#wm').value));e.p=Math.max(0,num($('#wp').value));e.n=$('#wn').value.slice(0,300);
  let extra=0;document.querySelectorAll('[data-wpg]').forEach(inp=>{if(inp.value==='')return;const b=S.books.find(x=>x.id===inp.dataset.wpg);if(!b)return;const np=Math.max(0,Math.round(num(inp.value))),diff=np-num(b.curPage);b.curPage=np;if(diff>0){extra+=diff;pbAdd(e,b.id,diff)}});
  e.p+=extra;if(!e.m&&!e.p&&!e.n)S.days=S.days.filter(x=>x!==e);save('days','books');render();toast(extra?`Watered! ${extra} pages added from your page update.`:'Watered! 💧');return}
 if(t.dataset.wdel){const i=S.days.findIndex(x=>x.d===t.dataset.wdel);if(i>=0){S.days.splice(i,1);S.sess=S.sess.filter(x=>!x.done||x.d!==t.dataset.wdel);save('days','sess');render()}return}
 if(t.id==='hvcopy'){navigator.clipboard.writeText(HARV).then(()=>{$('#hvmsg').textContent='Copied — paste it anywhere.'},()=>{$('#hvmsg').textContent='Copy was blocked here.'});return}
 if(t.id==='compost'){filt={q:'',m:'',s:'did not finish'};location.hash='log';render();return}
 if(t.dataset.cq){makeQuestions(t.dataset.cq);return}
 if(t.id==='clubpaste'){clubPaste=!clubPaste;render();return}
 if(t.id==='clubadd'){const items=parseClub($('#clubtext').value);if(!items.length){$('#clubmsg').textContent='Nothing to add — put one book per line.';return}S.club.push(...items);applyRule();save('club');clubPaste=false;render();toast(`Added ${items.length} pick${items.length===1?'':'s'}.`);return}
 if(t.dataset.cseed){const c=S.club.find(x=>x.id===t.dataset.cseed);if(c){S.tbr.push({id:uid(),title:c.title,author:c.author||'',status:'book club',format:(c.format||[]).slice(),loc:(c.format||[]).includes('Audiobook')?'Audiobook':(c.format||[]).includes('eBook')?'eBook':'',added:new Date().toLocaleDateString(),pages:c.pages||'',genre:c.genre||''});save('tbr');toast(`“${c.title}” added to your Seed tray.`);render()}return}
 if(t.dataset.cstart){const c=S.club.find(x=>x.id===t.dataset.cstart);if(c){S.books.push({id:uid(),clubId:c.id,title:c.title,author:c.author||'',status:'currently reading',month:curMonth,started:todayISO(),social:'Book club',specifics:S.clubName||'',pages:c.pages||'',genre:c.genre||'',format:(c.format||[]).slice(0,2),gender:(clubSeed(c)||{}).gender||'',tags:[],div:((clubSeed(c)||{}).div||[]).slice()});c.status='reading';const sd=clubSeed(c);if(sd&&sd.status!=='read')sd.status='read';save('books','club','tbr');toast(`Started “${c.title}”. It’s rooting on the bench.`);render()}return}
 if(t.id==='askres'){askResearch();return}
 if(t.id==='bulk'){if(bulkOn){bulkOn=false;t.textContent='Stopping…'}else bulkFill();return}
 if(t.id==='copy'){const s=JSON.stringify(S);navigator.clipboard.writeText(s).then(()=>{$('#copymsg').textContent='Copied.'},()=>{$('#restore').value=s;$('#copymsg').textContent='Copy blocked here — the backup is in the Restore box; select and copy it.'});return}
 if(t.id==='dorestore'||t.id==='domerge'){const[v,err]=readBackup($('#restore').value);if(!v){$('#resmsg').textContent=err;return}PRE=JSON.stringify(S);const n=syncIn(v,t.id==='domerge');migrate();applyRule();save(...PARTS);render();const m=$('#resmsg');if(m)m.textContent=n;toast(n);return}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(E&&t.dataset.hm){const k=t.dataset.hm,h=$('#f-'+k+'-h').value,m=$('#f-'+k+'-m').value;E.F[k]=h===''&&m===''?'':+(num(h)+num(m)/60).toFixed(4);return}
 if(E&&t.dataset.k){E.F[t.dataset.k]=t.type==='checkbox'?t.checked:t.value;if(t.dataset.k==='meet'){E.F.dayTBD=0;E.F.ruled=0}if(t.dataset.k==='finished'){const m=monthOf(t.value);if(m){E.F.month=m;const sl=$('#f-month');if(sl)sl.value=m}}if(/^r[cspterj]$/.test(t.dataset.k))calc();return}
 if(E&&t.id==='nfmode'){E.nf=t.checked;const y=$('#sheet').scrollTop;drawEd();$('#sheet').scrollTop=y;return}
 if(t.id==='mood'){moodText=t.value;return}
 if(t.id==='q'){filt.q=t.value;const p=t.selectionStart;render();const n=$('#q');n.focus();n.setSelectionRange(p,p);return}
 if(t.id==='clubname'){S.clubName=t.value.slice(0,60);save('meta');return}
 if(t.id==='ct'){S.countTest=t.checked;save('meta');header();return}
 if(t.id==='goal'){S.goal=Math.max(1,Math.round(num(t.value))||1);save('meta');header();return}
});
document.addEventListener('change',e=>{
 const t=e.target;if(E&&t.dataset.k&&t.tagName==='SELECT'){E.F[t.dataset.k]=t.value;if(t.dataset.k==='genre'){E.nf=NFG.has(t.value);drawEd()}return}
 if(t.id==='rfile'&&t.files&&t.files[0]){t.files[0].text().then(x=>{$('#restore').value=x.trim();const[v,err]=readBackup(x);$('#resmsg').textContent=v?`Found ${v.books.length} book${v.books.length===1?'':'s'}. Tap Merge to bring everything in.`:err}).catch(()=>{$('#resmsg').textContent='Couldn’t read that file.'});return}
 if(t.id==='gr'&&t.files&&t.files[0]){const f=t.files[0];f.text().then(x=>{const msg=importGR(x);const el=$('#grmsg');if(el)el.textContent=msg}).catch(()=>{const el=$('#grmsg');if(el)el.textContent='Couldn’t read that file.'});return}
 if(t.id==='cnth'||t.id==='cdow'){const nth=+$('#cnth').value,dw=$('#cdow')?+$('#cdow').value:4;S.clubRule=nth?{nth,dow:dw}:null;save('meta');applyRule();render();return}
 if(t.dataset.prompt){S.prompts=S.prompts||{};if(t.value==='auto')delete S.prompts[t.dataset.prompt];else S.prompts[t.dataset.prompt]=t.value;save('meta');render();return}
 if(t.id==='wdate'){wDay=t.value&&t.value<todayISO()?t.value:'';render();return}
 if(t.id==='yrsel'){YR=+t.value;render();return}
 if(t.id==='pfm'){pickF.fm=t.value;pick=null;render();return}if(t.id==='ps'){pickF.s=t.value;pick=null;render();return}if(t.id==='pg'){pickF.g=t.value;pick=null;render();return}if(t.id==='pl'){pickF.l=t.value;pick=null;render();return}if(t.id==='po'){pickF.own=t.checked;pick=null;render();return}if(t.id==='pw'){pickF.wheel=t.checked;pick=null;render();return}
 if(t.id==='fm'){filt.m=t.value;render()}else if(t.id==='fs'){filt.s=t.value;render()}else if(t.id==='mm'){curMonth=t.value;render()}
});
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeEd()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&E)closeEd();else if(e.key==='Escape')joyOff()});
const LISTKEY='books',BFILE='Reading-Tracker-backup',CALADD='+ Log on this day',CALKEY=[['#8fbf6a','Started'],['#2f7a3a','Finished'],['#c4673f','Book club'],['#4a90b8','Reading logged']];
function calEvents(m){const L=[];
 S.books.forEach(b=>{const a=`data-edit="book" data-id="${esc(b.id)}"`;if(b.started&&b.started!==b.finished)L.push({d:b.started,c:'#8fbf6a',s:b.title,t:`Started ${b.title}`,x:b.author||'',a});if(b.finished&&(isRead(b)||b.status==='did not finish'))L.push({d:b.finished,c:'#2f7a3a',s:b.title,t:`${isRead(b)?'Finished':'Stopped'} ${b.title}`,x:[b.author,rating(b)?rating(b).toFixed(2):''].filter(Boolean).join(' · '),a})});
 S.club.forEach(c=>{if(c.meet)L.push({d:c.dayTBD?c.meet.slice(0,7):c.meet,c:'#c4673f',s:c.title,t:`Book club: ${c.title}`,x:[c.author,c.time].filter(Boolean).join(' · '),a:`data-edit="club" data-id="${esc(c.id)}"`})});
 S.days.forEach(x=>{const pb=x.pb||{},mb=x.b||{},amt=(m,p)=>[p>0?pl(p,'page'):'',m>0?`${m} min`:''].filter(Boolean),add=(nm,m,p,k)=>{const a=amt(m,p);if(a.length)L.push({d:x.d,c:'#4a90b8',s:nm||a[0],n:nm?a[0]:'',t:nm?`${nm}: ${a.join(', ')}`:a.join(', ')+' read',x:nm?'':x.n||'',a:calD!==x.d?`data-cald="${x.d}"`:S.books.some(b=>b.id===k)?`data-edit="book" data-id="${esc(k)}"`:''})};
  new Set([...Object.keys(pb),...Object.keys(mb)]).forEach(k=>{if(k!=='_')add(tmName(k),num(mb[k]),num(pb[k]),k)});
  add('',num(x.m)-Object.entries(mb).reduce((t,[k,v])=>t+(k==='_'?0:num(v)),0),num(x.p)-pbSum(x))});
 return L.filter(e=>String(e.d).slice(0,7)===m).sort((a,b)=>a.d.localeCompare(b.d))}
function calNew(d){if(d>todayISO()){openEd('club');E.F.meet=d;drawEd();return}openEd('book');E.F.finished=d;const m=monthOf(d);if(m)E.F.month=m;drawEd()}
function appIcon(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#2f7a3a';x.beginPath();x.roundRect(8,8,240,240,54);x.fill();x.lineCap='round';x.strokeStyle='#cfe6b8';x.lineWidth=10;x.beginPath();x.moveTo(128,170);x.lineTo(128,60);x.stroke();x.fillStyle='#e6f3d6';[[128,150,1],[128,120,-1],[128,92,1]].forEach(([a,b,d])=>{x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+d*20,b-44,a+d*68,b-40);x.quadraticCurveTo(a+d*58,b+6,a,b);x.fill()});x.beginPath();x.ellipse(128,50,14,26,0,0,7);x.fill();x.fillStyle='#c4673f';x.beginPath();x.moveTo(84,178);x.lineTo(172,178);x.lineTo(160,228);x.lineTo(96,228);x.fill();x.fillStyle='#d98a63';x.fillRect(76,164,104,18);return c.toDataURL('image/png')}

/* ---------- backups, install as an app ---------- */
let PRE=null,DK=null,DKS='',DL=null;
function readBackup(txt){txt=String(txt||'').trim();let v=null;try{v=JSON.parse(txt)}catch(e){const a=txt.indexOf('{'),z=txt.lastIndexOf('}');if(a>=0&&z>a)try{v=JSON.parse(txt.slice(a,z+1))}catch(e2){}}
 if(v&&Array.isArray(v[LISTKEY])){delete v._base;return[v,'']}
 if(!txt)return[null,'Choose a backup file or paste a backup first.'];
 if(/My 20\d\d|\(#settings\)/.test(txt))return[null,'That is a copy of the page, not a backup, so it has no entries in it. In the other copy, open Settings, tap “Copy backup”, then paste here.'];
 return[null,'That doesn’t look like a backup from this app.']}
const bname=()=>BFILE+'-'+todayISO()+'.json';
async function saveFile(){const m=$('#copymsg');try{await DL.save({filename:bname(),data:JSON.stringify(S)});if(m)m.textContent='Backup saved.'}catch(e){if(m)m.textContent='The file wasn’t saved. You can use Copy backup instead.'}}
const undoBtn=()=>PRE?'<button class="btn" id="undosync">Undo last sync</button>':'';
function undoSync(){if(!PRE)return;const v=JSON.parse(PRE);PRE=null;Object.keys(S).forEach(k=>{if(!(k in v))delete S[k]});Object.assign(S,v);save(...PARTS);render();toast('Put back the way it was.')}
let appPanel=()=>`<section class="panel"><h2>Use it as an app</h2><p class="note">${DKS==='installed'?'Installed on this computer. It has its own window and the same synced data.':DKS==='available'?'Put it on this computer with its own icon and window. Your data stays in sync with your phone and browser.':'To get its own icon and window on a computer, open this in the Claude desktop app and choose “Install as app” from the page’s menu. Your data follows your account.'}</p>${DKS==='available'?'<button class="btn p" data-app="request">Install app</button>':DKS==='installed'&&DK&&DK.install.open?'<button class="btn" data-app="open">Open app</button>':''}</section>`;
const filePanel=()=>DL?'<button class="btn p" id="savefile">Save backup file</button>':'';
(async()=>{await 0;try{DL=await claude.use('downloads')}catch(e){}try{DK=await claude.use('desktop');if(DK){if(DK.app)DK.app.dock.setIcon(appIcon()).catch(()=>{});DKS=await DK.install.state()}}catch(e){}if(DL||DK)softRender()})();
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.app&&DK){DK.install[t.dataset.app]().then(s=>{if(s==='installed'){DKS='installed';render()}else if(s==='failed')toast('The install didn’t finish. Try again.')}).catch(()=>toast('Couldn’t do that here. Try the page’s menu in the Claude desktop app.'))}
 if(t.id==='savefile'&&DL)saveFile();if(t.id==='undosync')undoSync();
 if(t.dataset.calm){calGo(+t.dataset.calm);render()}if(t.dataset.cald){calD=t.dataset.cald===calD?'':t.dataset.cald;render()}if(t.dataset.calf){calF=calF===t.dataset.calf?'':t.dataset.calf;render()}if(t.id==='caltoday'){calM=todayISO().slice(0,7);calD=todayISO();render()}
 if(t.dataset.calnew){calNew(t.dataset.calnew)}});

/* ---------- calendar ---------- */
let calF='',calM=todayISO().slice(0,7),calD='';if(calM<'2026-12')calM='2026-12';
const dOf=s=>new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8)||1),isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
/* which book were a day's pages from? kept on the day as pb: {book id: pages} */
function calPages(){if(!calD||calD>todayISO())return'';const x=dayOf(calD)||{},a=Object.entries(x.pb||{}).filter(e=>num(e[1])>0),free=Math.max(0,num(x.p)-pbSum(x)),rank=b=>b.status==='currently reading'?0:b.status==='paused'?1:2,L=S.books.slice().sort((p,q)=>rank(p)-rank(q)||p.title.localeCompare(q.title));
 return`<section class="panel" style="margin-top:14px" id="calpg"><h2>Pages read this day</h2><p class="note" style="margin:-4px 0 8px">${num(x.p)?`${pl(num(x.p),'page')} logged${free?`, ${free} not matched to a book yet`:a.length?', all matched':''}.`:'No pages logged yet. Choose a book and add some.'}</p>
 ${a.map(([k,v])=>`<div class="kv" style="align-items:center"><span><button class="plainb srn" data-edit="book" data-id="${esc(k)}"${S.books.some(b=>b.id===k)?'':' disabled'}>${esc(tmName(k))}</button></span><span>${pl(num(v),'page')} <button class="btn sm" data-pbx="${esc(k)}" aria-label="Unmatch ${esc(tmName(k))}">Remove</button></span></div>`).join('')}
 ${L.length?`<div class="fg" style="margin-top:10px"><div class="f"><label for="pbk">Book</label><select class="in" id="pbk">${L.map(b=>`<option value="${esc(b.id)}">${esc(b.title)}${b.status==='currently reading'?' (reading now)':''}</option>`).join('')}</select></div><div class="f"><label for="pbn">Pages</label><input class="in" id="pbn" type="number" min="1" inputmode="numeric" value="${free||''}"></div></div><div class="row" style="margin:10px 0 0"><button class="btn p" id="pbadd">Add pages to this book</button><span class="note" id="pbmsg" role="status"></span></div>`:'<p class="note">Start a book first, then match pages to it here.</p>'}</section>`}
document.addEventListener('click',e=>{const t=e.target.closest('#pbadd,[data-pbx]');if(!t||!calD)return;
 if(t.dataset.pbx){const x=dayOf(calD);if(x&&x.pb){x.pb={...x.pb};delete x.pb[t.dataset.pbx];save('days');render()}return}
 const n=Math.round(num($('#pbn').value)),k=$('#pbk').value;if(n<1){$('#pbmsg').textContent='Enter how many pages.';return}
 let x=dayOf(calD);if(!x){x={d:calD,m:0,p:0,n:''};S.days.push(x)}pbAdd(x,k,n);x.p=Math.max(num(x.p),pbSum(x));save('days');document.activeElement.blur();pendR=false;render();toast(`${pl(n,'page')} added to “${tmName(k)}”.`)});
function calGo(n){const d=new Date(+calM.slice(0,4),+calM.slice(5,7)-1+n,1);calM=isoOf(d).slice(0,7);calD=''}
/* every event becomes a little book: title, a caption, and its genre's cover colours */
const CALC={'#4a90b8':['Read',0],'#2f7a3a':['Finished',1],'#c4673f':['Book club',2],'#8fbf6a':['Started',3]};
function calBook(e){const k=lowT(e.s);return S.books.find(b=>lowT(b.title)===k)||S.club.find(b=>lowT(b.title)===k)||S.tbr.find(b=>lowT(b.title)===k)||null}
const calCap=e=>e.c==='#4a90b8'?e.n||e.s:/^Stopped/.test(e.t)?'Stopped':CALC[e.c][0];
const calBare=e=>e.c==='#4a90b8'&&!e.n;
function calTile(e){if(calBare(e))return`<span class="ctl bare"><small>${esc(e.s)}</small></span>`;const[a,c]=CVC[species(calBook(e)||{title:e.s})];return`<span class="ctl" style="--a:${a};--c:${c};--w:${Math.max(5,...e.s.split(/[\s-]+/).map(w=>w.length))}"><b>${esc(e.s)}</b><small><i class="lg1">${esc(calCap(e))}</i><i class="sm1">${esc({Finished:'Done',Started:'Began','Book club':'Club',Stopped:'DNF'}[calCap(e)]||calCap(e))}</i></small></span>`}
function calDay(L){const seen=new Set();return L.slice().sort((a,b)=>calBare(a)-calBare(b)||CALC[a.c][1]-CALC[b.c][1]).filter(e=>{const k=calBare(e)?' ':lowT(e.s);if(seen.has(k))return false;seen.add(k);return true})}
V.cal=function(){const first=dOf(calM+'-01'),y=first.getFullYear(),m=first.getMonth(),n=new Date(y,m+1,0).getDate(),evs=calEvents(calM).filter(e=>!calF||e.c===calF),by={};evs.forEach(e=>{(by[e.d]=by[e.d]||[]).push(e)});const td=todayISO();
 const cell=i=>{const iso=`${calM}-${String(i).padStart(2,'0')}`,all=by[iso]||[],L=calDay(all),x=L.length;return`<button class="cdx${iso===td?' is-today':iso>td?' ahead':''}${x?' has':''}" data-cald="${iso}" aria-pressed="${calD===iso}" aria-label="${esc(dOf(iso).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))}${x?': '+esc(all.map(e=>e.t).join('; ')):''}"><span class="cnum">${i}</span>${L.slice(0,2).map(calTile).join('')}${x>1?`<span class="cmr" data-more="${x}"><i class="p">+${x-1}</i>${x>2?`<i class="d">+${x-2} more</i>`:''}</span>`:''}</button>`};
 const agenda=(calD?by[calD]||[]:evs.filter(e=>!e.soft)).slice().sort((a,b)=>a.d.localeCompare(b.d));let last='';
 const row=e=>{const b=calBook(e),bare=calBare(e),dl=e.d!==last&&!calD?`<div class="cdl">${e.d.length>7?esc(dOf(e.d).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})):'Day to be set'}</div>`:'';last=e.d;
  const inner=`${bare?'<span class="cdrop" aria-hidden="true"></span>':cover(b||{title:e.s,author:''})}<span><b>${esc(bare?cap(e.t):e.s)}</b><span class="note">${esc([bare?'':e.c==='#4a90b8'?e.t.slice(e.s.length+2):calCap(e),e.x].filter(Boolean).join(' · '))}</span></span><i class="cpt" style="background:${e.c}"></i>`;
  return dl+(e.a?`<button class="crw" ${e.a}>${inner}</button>`:`<div class="crw">${inner}</div>`)};
 const rd=S.days.filter(x=>x.d.slice(0,7)===calM&&(num(x.m)||num(x.p))),pg=rd.reduce((a,x)=>a+num(x.p),0),fin=S.books.filter(b=>isRead(b)&&(b.finished||'').slice(0,7)===calM).length,sum=[rd.length?pl(rd.length,'day')+' of reading':'',pg?fmtN(pg)+(pg===1?' page':' pages'):'',fin?pl(fin,'book')+' finished':''].filter(Boolean).join(' · ');
 const tail=(7-(first.getDay()+n)%7)%7;
 return`<section class="calp"><div class="calt"><button class="cnav" data-calm="-1" aria-label="Previous month">‹</button><div><h2>${esc(first.toLocaleDateString(undefined,{month:'long',year:'numeric'}))}</h2><p>${sum||'A fresh month'}</p></div><button class="cnav" data-calm="1" aria-label="Next month">›</button></div>
 <div class="cg7 wk" aria-hidden="true">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<span>${d}</span>`).join('')}</div><div class="cg7">${'<span class="cdx off"></span>'.repeat(first.getDay())}${Array.from({length:n},(_,i)=>cell(i+1)).join('')}${'<span class="cdx off"></span>'.repeat(tail)}</div>
 <div class="legend clg">${CALKEY.map(([c,l])=>`<button class="chip" data-calf="${c}" aria-pressed="${calF===c}"><i style="background:${c}"></i>${esc(l)}</button>`).join('')}<button class="chip" id="caltoday">Go to today</button></div></section>
 <section class="panel" style="margin-top:14px"><div class="row" style="margin-bottom:6px;justify-content:space-between"><h2 style="margin:0">${calD?esc(dOf(calD).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})):'This month'}</h2>${calD?`<button class="btn p" data-calnew="${calD}">${CALADD}</button>`:''}</div>${agenda.length?agenda.map(row).join(''):`<p class="note">${calD?'Nothing on this day yet.':'Nothing yet this month. Tap a day to log something on it.'}</p>`}</section>${calPages()}`};

/* ---------- study books: slower reads take turns on the wheel ---------- */
const isStudy=t=>t.pace==='study book'?true:t.pace==='regular read'?false:gl(t.genre).some(g=>['General Nonfiction','Self-Help','Religious/Spiritual'].includes(g))&&!gl(t.genre).includes('Memoirs / Essays');
/* weighted wheel: stories and each series' next book get a full seat, nonfiction a third of one, study and gardening books less */
const isGarden=t=>isNF(t)&&/garden|flower|floral|plant/i.test(t.genres||'');
const wheelW=t=>isStudy(t)||isGarden(t)?.15:isNF(t)&&t.pace!=='regular read'?.35:1;
try{const m=localStorage.getItem('reading-wheel-2027');if(['bal','some','same','none','only'].includes(m))pickF.st=m}catch(e){}
const studying=()=>S.books.find(b=>b.status==='currently reading'&&isStudy(b));
function drawSeed(pool){const any=a=>a[Math.floor(Math.random()*a.length)];if(pickF.st==='bal'){let x=Math.random()*pool.reduce((s,t)=>s+wheelW(t),0);for(const t of pool){x-=wheelW(t);if(x<0)return t}return pool[pool.length-1]}if(pickF.st!=='some')return any(pool);
 const st=pool.filter(isStudy),rg=pool.filter(t=>!isStudy(t));if(!st.length||!rg.length)return any(pool);return!studying()&&Math.random()<1/7?any(st):any(rg)}
const HOWS=[['bal','Everything, weighted','Stories most, study books least'],['some','Study now and then','About 1 spin in 7'],['same','Everything, equal','Same chance for all'],['none','No study books','Leave them out'],['only','Only study books','In the mood to learn']];
const howCard=()=>`<div class="how"><h3 id="howt">How it chooses</h3><div class="howg" role="group" aria-labelledby="howt">${HOWS.map(([v,l,d])=>`<button class="howb" data-how="${v}" aria-pressed="${pickF.st===v}"><b>${l}</b><span>${d}</span></button>`).join('')}</div>${pickNote()}</div>`;
function pickNote(){const a=[];if(pickF.st==='bal'){const P=seedPool(),T=P.reduce((s,t)=>s+wheelW(t),0),sh=f=>Math.round(P.filter(f).reduce((s,t)=>s+wheelW(t),0)/T*100);if(T){const s=sh(t=>!!serOf(t)&&!isNF(t)),n=sh(isNF);a.push(`Your odds: ${100-s-n}% standalone stories, ${s}% next in a series, ${n}% nonfiction.`)}}if(pickF.st==='some'){const b=studying();a.push(b?`Study books are resting while you read ${b.title}.`:'Study books come up about 1 spin in 7.')}
 if(pickF.l){const l=pickF.l;pickF.l='';const n=seedPool().filter(t=>!num(t.pages)).length;pickF.l=l;if(n)a.push(`${n} without a page count ${n===1?'is':'are'} left out.`)}
 return a.length?`<p style="margin:0 0 10px;font-size:14px">${esc(a.join(' '))}</p>`:''}
document.addEventListener('click',e=>{const t=e.target.closest('[data-how]');if(t&&!spinning){pickF.st=t.dataset.how;try{localStorage.setItem('reading-wheel-2027',pickF.st)}catch(x){}pick=null;render();const b=$(`[data-how=${pickF.st}]`);if(b)b.focus({preventScroll:true})}});

/* ---------- January: what happens to the December 2026 practice books (asked once, synced) ---------- */
let decArm=false;
const decBooks=()=>S.books.filter(b=>b.month===TEST&&(isRead(b)||b.status==='did not finish'));
function decPanel(){if(S.decDone||todayISO()<'2027-01-01'||YR!==2027)return'';const L=decBooks(),n=L.length;if(!n)return'';const one=n===1,it=one?'it':'them';
 return`<section class="now" id="decask"><h2>Happy New Year! What about December?</h2><p>You logged ${pl(n,'practice book')} in December 2026${n<=3?`: ${L.map(b=>`<b>${esc(b.title)}</b>`).join(', ')}`:''}. Should ${one?'it':'they'} count toward your 2027 goal of ${S.goal}?</p><div class="row" style="margin:12px 0 0"><button class="btn p" data-dec="keep">Yes, count ${it}</button><button class="btn" data-dec="hide">Keep, but don’t count</button><button class="btn" data-dec="clear">${decArm?`Tap again to clear ${pl(n,'book')}`:`Clear ${it}`}</button></div><p class="note" style="margin:10px 0 0">Books you’re still reading stay either way.</p></section>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-dec]');if(!t)return;const a=t.dataset.dec;
 if(a==='clear'&&!decArm){decArm=true;render();const b=$('[data-dec=clear]');if(b)b.focus();return}
 decArm=false;const was=S.countTest,gone=a==='clear'?decBooks():[];
 if(a==='clear')S.books=S.books.filter(b=>!gone.includes(b));else S.countTest=a==='keep';
 S.decDone=1;save('meta',...(gone.length?['books']:[]));
 undo=a==='clear'?{run(){const have=new Set(S.books.map(b=>b.id));S.books.push(...gone.filter(b=>!have.has(b.id)));S.countTest=was;save('meta','books')}}:null;
 render();toast(a==='clear'?`Cleared ${pl(gone.length,'December book')}.`:a==='keep'?'December counts toward your goal.':'December stays on record but won’t count.')});

/* ---------- series: tap a name to see its books ---------- */
let srSel='';
const srSeeds=k=>S.tbr.filter(t=>lowT(serOf(t))===lowT(k)&&t.status!=='read');
function srList(k){const bs=S.books.filter(b=>lowT(b.series)===lowT(k)),got=new Set(bs.map(b=>lowT(b.title)));
 return[...bs.map(b=>[b,'book']),...S.tbr.filter(t=>lowT(serOf(t))===lowT(k)&&!got.has(lowT(t.title))).map(t=>[t,'tbr'])].sort(([a],[b])=>(num(a.seriesNo)||999)-(num(b.seriesNo)||999))}
function srPills(){const m=new Map();[...S.books,...S.tbr].forEach(b=>{const k=serOf(b);if(k&&!m.has(lowT(k)))m.set(lowT(k),k)});if(!m.size)return'';
 const L=[...m.values()].map(k=>[k,srList(k).length]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
 return`<details class="trayn" id="srall" open><summary>All your series</summary><p class="note" style="margin:0 0 8px">Tap a series to see its books.</p><div class="tiles">${L.map(([k,n])=>`<button class="tile" data-sr="${esc(k)}" aria-pressed="${lowT(k)===lowT(srSel)}"><b>${n}</b><span>${esc(k)}</span></button>`).join('')}</div></details><div id="srbox">${srHTML()}</div>`}
function srHTML(){if(!srSel)return'';const L=srList(srSel),rd=L.filter(([b,t])=>t==='book'?isRead(b):b.status==='read').length,w=srSeeds(srSel).length;
 return`<section class="panel sgap"><div class="row" style="justify-content:space-between;margin-bottom:4px"><h2 style="margin:0">${esc(srSel)}</h2><button class="btn sm" data-srx="1">Close</button></div><p class="note" style="margin:0 0 10px">${L.length?`${pl(L.length,'book')} here · ${rd} read`:'No books from this series are in your tracker yet.'}</p>
 <div class="sl">${L.map(([b,t])=>{const x=t==='book'?cap(b.status)+(rating(b)?' · '+rating(b).toFixed(2):''):b.status==='read'?'Read':isClubT(b)?'Book club pick':'In your seed tray';return`<button class="sd" data-edit="${t}" data-id="${esc(b.id)}">${cover(b)}<span><span class="t">${num(b.seriesNo)?'#'+esc(b.seriesNo)+' · ':''}${esc(b.title)}</span><span class="m">${esc(x)}</span></span></button>`}).join('')}</div>${w?`<div class="row" style="margin:12px 0 0"><button class="btn p" data-srs="1">Show in Seed tray</button></div>`:''}</section>`}
function srDraw(go){const x=$('#srbox');if(!x)return;x.innerHTML=srHTML();document.querySelectorAll('.tile[data-sr]').forEach(b=>b.setAttribute('aria-pressed',String(lowT(b.dataset.sr)===lowT(srSel))));if(go&&srSel)showBox(x)}
const showBox=x=>x.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
document.addEventListener('click',e=>{const t=e.target.closest('[data-sr],[data-srx],[data-srs]');if(!t)return;
 if(t.dataset.srx){srSel='';srDraw();return}
 if(t.dataset.srs){Object.assign(tf,{q:srSel,g:'',fm:'',st:'',tray:''});location.hash='tbr';setTimeout(()=>{const x=$('#seeds');if(x)showBox(x)},120);return}
 const k=t.dataset.sr;srSel=t.matches('.tile')&&lowT(srSel)===lowT(k)?'':k;srDraw(true)});

/* ---------- watering numbers: tap one to see the days behind it ---------- */
let wStat='';
function wRuns(){const ok=x=>num(x.m)>0||num(x.p)>0,ds=[...new Set(S.days.filter(ok).map(x=>x.d))].sort(),runs=[];ds.forEach(d=>{const l=runs[runs.length-1];if(l&&Math.round((dOf(d)-dOf(l[l.length-1]))/864e5)===1)l.push(d);else runs.push([d])});
 const last=runs[runs.length-1]||[],end=last[last.length-1];return{all:ds,cur:end&&(end===todayISO()||end===yestISO())?last:[],best:runs.reduce((a,x)=>x.length>a.length?x:a,[])}}
const WST={cur:['Your current streak','cur'],best:['Your longest streak','best'],cnt:['Every day you read','all'],min:['Time logged','all'],pg:['Pages logged','all']};
const wTile=(k,v,l,n)=>`<button class="tile" data-ws="${k}" aria-pressed="${wStat===k}"${n?'':' disabled'}><b>${esc(v)}</b><span>${l}</span></button>`;
function wsHTML(){if(!wStat)return'';const[h,src]=WST[wStat];let L=wRuns()[src].map(dayOf).filter(Boolean);
 if(wStat==='min')L=L.filter(x=>num(x.m)).sort((a,b)=>num(b.m)-num(a.m));else if(wStat==='pg')L=L.filter(x=>num(x.p)).sort((a,b)=>num(b.p)-num(a.p));else L=L.slice().sort((a,b)=>b.d.localeCompare(a.d));
 const how=wStat==='min'||wStat==='pg'?'most first':'newest first',date=x=>dOf(x.d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
 return`<section class="panel sgap"><div class="row" style="justify-content:space-between;margin-bottom:4px"><h2 style="margin:0">${h}</h2><button class="btn sm" data-wsx="1">Close</button></div><p class="note" style="margin:0 0 6px">${L.length?`${pl(L.length,'day')}, ${how}. Tap a day to open or change it.`:'Nothing here yet.'}</p><div class="wsl">${L.map(x=>`<button class="wsd" data-wgo="${esc(x.d)}"><span>${esc(date(x))}${x.n?`<br><span class="note">${esc(x.n)}</span>`:''}</span><b>${[wStat!=='pg'&&num(x.m)?num(x.m)+' min':'',wStat!=='min'&&num(x.p)?num(x.p)+(num(x.p)===1?' page':' pages'):''].filter(Boolean).join(' · ')}</b></button>`).join('')}</div></section>`}
function wsDraw(go){const x=$('#wsbox');if(!x)return;x.innerHTML=wsHTML();document.querySelectorAll('[data-ws]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ws===wStat)));if(go&&wStat)showBox(x)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-ws],[data-wsx],[data-wgo]');if(!t)return;
 if(t.dataset.wsx){wStat='';wsDraw();return}
 if(t.dataset.wgo){wDay=t.dataset.wgo===todayISO()?'':t.dataset.wgo;render();const f=$('#wform');if(f){showBox(f);const i=$('#wp');if(i)i.focus({preventScroll:true})}return}
 wStat=wStat===t.dataset.ws?'':t.dataset.ws;wsDraw(true)});

/* ---------- seed tray list ---------- */
let tf={q:'',g:'',fm:'',st:'',sort:'new',fold:true,view:'c'},sOpen=new Set();
const FMN=[['Print','Print'],['eBook','Kindle / eBook'],['Audiobook','Audiobook'],['ElevenReader','ElevenReader']];
function fmtsOf(t){const f=new Set();(t.format||[]).forEach(x=>f.add(x==='Hardback'||x==='Paperback'?'Print':x));if(t.loc==='On my shelf')f.add('Print');if(['Kindle','Kindle Unlimited','eBook'].includes(t.loc))f.add('eBook');if(t.loc==='Audiobook')f.add('Audiobook');return[...f]}
/* '' = any, '2+' = more than one format, 'Print+Audiobook' = both */
const fmHit=(t,v)=>{if(!v)return true;const f=fmtsOf(t);return v==='2+'?f.length>1:v.split('+').every(x=>f.includes(x))};
const fmName=x=>(FMN.find(f=>f[0]===x)||['',x])[1];
const fmHave=t=>{const f=fmtsOf(t);return`<span class="fmh">${f.length?f.map(x=>`<span class="pill">✓ ${esc(fmName(x))}</span>`).join(''):'<span class="note">No format added yet</span>'}</span>`};
const optN=(v,l,n,sel)=>`<option value="${esc(v)}"${sel?' selected':n?'':' disabled'}>${esc(l)} (${n})</option>`;
/* how many books each choice would leave, with the other filters kept as they are */
function avail(){const but=k=>{const was=pickF[k];pickF[k]='';const P=seedPool();pickF[k]=was;return P},G=but('g'),F=but('fm'),L=but('l');
 return{g:v=>G.filter(t=>gl(t.genre).includes(v)).length,fm:v=>F.filter(t=>fmHit(t,v)).length,l:v=>L.filter(t=>{const p=num(t.pages);return p&&(v==='s'?p<250:v==='m'?p>=250&&p<=450:p>450)}).length}}
function combos(av,cur){const out=[];FMN.forEach(([a,x],i)=>FMN.slice(i+1).forEach(([b,y])=>{const v=a+'+'+b,n=av.fm(v);if(n||cur===v)out.push(optN(v,x+' + '+y,n,cur===v))}));return`<optgroup label="In more than one format">${optN('2+','Two or more formats',av.fm('2+'),cur==='2+')}${out.join('')}</optgroup>`}
/* tray numbers: each is also a filter for the list */
const TRAY=[['Book club',t=>t.status==='book club'],['Want to read',t=>t.status==='want to read'],['Want to reread',t=>t.status==='want to reread'],['Wishlist',t=>t.loc==='Wishlist'],['Physical',t=>t.loc==='On my shelf'],['Digital',t=>['eBook','Kindle','Kindle Unlimited'].includes(t.loc)],['Audiobook',t=>t.loc==='Audiobook'],['Series',t=>t.type==='Series'],['Nonfiction',t=>t.type==='Non Fiction'],['Classic',t=>t.type==='Classic'],['Two or more formats',t=>fmtsOf(t).length>1],['On the wheel',t=>t.wheel&&!isClubT(t)]];
function trayMark(){document.querySelectorAll('[data-tray]').forEach(b=>b.setAttribute('aria-pressed',String(!!tf.tray&&b.dataset.tray===tf.tray)))}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tray]');if(!t)return;const v=t.dataset.tray;tf.tray=tf.tray===v?'':v;
 if(tf.tray){Object.assign(tf,{q:'',g:'',fm:'',st:''});['sq','sgn','sst'].forEach(i=>{const x=$('#'+i);if(x)x.value=''});document.querySelectorAll('[data-fm]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fm==='')))}
 trayMark();drawSeeds();const el=$('#seeds');if(tf.tray&&el)el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
function fmText(t){return[...(t.format||[]),...fmtsOf(t),t.loc||''].join(' ')}
function fmChips(){const open=S.tbr.filter(t=>t.status!=='read');return[['','All formats'],...FMN,['2+','Two or more']].map(([v,l])=>`<button class="chip" data-fm="${v}" aria-pressed="${tf.fm===v}">${l} · ${open.filter(t=>fmHit(t,v)).length}</button>`).join('')}
document.addEventListener('click',e=>{const t=e.target.closest('[data-fm]');if(!t)return;tf.fm=t.dataset.fm;document.querySelectorAll('[data-fm]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fm===tf.fm)));drawSeeds()});
function seedShell(counts){const gs=[...new Set(S.tbr.flatMap(t=>gl(t.genre)))].sort();
 return`<div class="row" style="justify-content:space-between"><h2 style="font-size:28px">All your seeds</h2><button class="btn p" data-new="tbr">+ Add a seed</button></div>
 <details class="trayn"${tf.tray?" open":""}><summary>Your tray in numbers</summary><p class="note" style="margin:0 0 8px">Tap a number to see just those books.</p><div class="tiles">${counts.map(([k,v])=>`<button class="tile" data-tray="${k}" aria-pressed="${tf.tray===k}"${v?'':' disabled'}><b>${v}</b><span>${k}</span></button>`).join('')}</div></details>
 <div class="sf"><input class="in" id="sq" type="search" placeholder="Search title, author, series or format" aria-label="Search your seeds" value="${esc(tf.q)}"><select class="in" id="sgn" aria-label="Genre"><option value="">Any genre</option>${gs.map(g=>`<option${tf.g===g?' selected':''}>${esc(g)}</option>`).join('')}</select><select class="in" id="sst" aria-label="Show">${[['','Not read yet'],['shelf','On my shelf'],['club','Book club'],['re','Rereads'],['wish','Wishlist'],['study','Study books'],['read','Already read']].map(([v,l])=>`<option value="${v}"${tf.st===v?' selected':''}>${l}</option>`).join('')}</select><select class="in" id="sso" aria-label="Sort">${[['new','Newest first'],['t','Title A–Z'],['a','Author A–Z'],['r','Highest rated'],['p','Shortest first']].map(([v,l])=>`<option value="${v}"${tf.sort===v?' selected':''}>${l}</option>`).join('')}</select></div>
 <div class="chips fmts" role="group" aria-label="Format">${fmChips()}</div>
 <div id="seeds" style="margin-bottom:24px"></div>`}
function drawSeeds(){const el=$('#seeds');if(!el)return;const q=lowT(tf.q),an=t=>lowT(String(t.author||'').split(/[&,]/)[0]).split(' ').pop(),dt=t=>Date.parse(t.added||'')||0,tt=t=>lowT(t.title).replace(/^(the|an?) /,'');
 let L=S.tbr.filter(t=>(!q||lowT(t.title+' '+t.author+' '+(t.series||'')+' '+fmText(t)).includes(q))&&fmHit(t,tf.fm)&&(!tf.tray||TRAY.find(x=>x[0]===tf.tray)[1](t))&&(!tf.g||gl(t.genre).includes(tf.g))&&(tf.st==='read'?t.status==='read':t.status!=='read'&&(tf.st===''||(tf.st==='shelf'&&t.loc==='On my shelf')||(tf.st==='club'&&isClubT(t))||(tf.st==='re'&&t.status==='want to reread')||(tf.st==='wish'&&t.loc==='Wishlist')||(tf.st==='study'&&isStudy(t)))));
 L=L.map((t,i)=>[t,i]).sort(([a,i],[b,j])=>(tf.sort==='t'?tt(a).localeCompare(tt(b)):tf.sort==='a'?an(a).localeCompare(an(b)):tf.sort==='r'?num(b.grRating)-num(a.grRating):tf.sort==='p'?(num(a.pages)||9e9)-(num(b.pages)||9e9):dt(b)-dt(a))||i-j).map(x=>x[0]);
 const sers=new Map();L.forEach(t=>{const k=serOf(t);if(k){if(!sers.has(k))sers.set(k,[]);sers.get(k).push(t)}});
 const meta=t=>[t.author,t.grRating?'★ '+t.grRating:'',t.status==='want to reread'?'Reread':isClubT(t)?'Book club':t.loc==='Wishlist'?'Wishlist':''].filter(Boolean).join(' · ');
 const one=(t,kid)=>`<button class="sd${kid?' kid':''}${t.status==='read'?' read':''}" data-edit="tbr" data-id="${esc(t.id)}">${cover(t,tf.view==='c'?'big':'')}<span><span class="t">${esc(t.title)}</span><span class="m">${serOf(t)?esc(serOf(t))+(num(t.seriesNo)?' #'+esc(t.seriesNo):'')+' · ':''}${esc(meta(t))}</span></span></button>`;
 const seen=new Set();let h='';L.forEach(t=>{const k=serOf(t),g=k&&sers.get(k);if(!tf.fold||!g||g.length<2){h+=one(t);return}if(seen.has(k))return;seen.add(k);
  const op=sOpen.has(k),gg=g.slice().sort((a,b)=>num(a.seriesNo)-num(b.seriesNo));h+=`<button class="sd stk" data-ser="${esc(k)}" aria-expanded="${op}">${cover({title:k,author:gg[0].author,genre:gg[0].genre},tf.view==='c'?'big':'')}<span><span class="t">${esc(k)}</span><span class="m">${gg.length} books · ${op?'tap to close':'tap to open'}</span></span></button>`;if(op)h+=gg.map(x=>one(x,1)).join('')});
 el.innerHTML=`<div class="row" style="margin:0;justify-content:space-between"><span class="note" aria-live="polite">${L.length} book${L.length===1?'':'s'}${tf.tray?` · <b>${tf.tray}</b>`:''}</span>${tf.tray?`<button class="btn sm" data-tray="${tf.tray}">Show all</button>`:''}<span style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><label class="ck"><input type="checkbox" id="sfold"${tf.fold?' checked':''}>Stack series</label><button class="btn sm" id="sview" data-v="${tf.view}">${tf.view==='c'?'Show as list':'Show covers'}</button></span></div>${h?`<div class="${tf.view==='c'?'sg':'sl'}">${h}</div>`:`<div class="emptyv">${S.tbr.length?'No seeds match. Try clearing the search or filters.':'The seed tray is empty. Add the books you want to get to this year.'}</div>`}`}
document.addEventListener('input',e=>{if(e.target.id==='sq'){tf.q=e.target.value;drawSeeds()}});
document.addEventListener('change',e=>{const t=e.target,m={sgn:'g',sst:'st',sso:'sort'}[t.id];if(m){if(m==='st'){tf.tray='';trayMark()}tf[m]=t.value;drawSeeds()}if(t.id==='sfold'){tf.fold=t.checked;drawSeeds()}});

/* ---------- seasons and evening ---------- */
const EK='reading-evening-2027';let eveM='auto';try{eveM=localStorage.getItem(EK)||'auto'}catch(e){}
const isEve=()=>{const h=new Date().getHours();return eveM==='on'||(eveM==='auto'&&(h>=20||h<6))};
let skyKey='';
function eveApply(){const on=isEve();document.documentElement.toggleAttribute('data-eve',on);const b=$('#eve');if(b)b.textContent=on?'Daytime':'Evening'}
function eveSet(m){eveM=m;try{localStorage.setItem(EK,m)}catch(e){}eveApply();drawSky();const s=$('#evs');if(s)s.value=m}
function drawSky(){const ev=isEve(),mo=new Date().getMonth(),sn=mo===11||mo<2?'winter':mo<5?'spring':mo<8?'summer':'autumn',k=sn+ev,el=$('#sky');if(!el||k===skyKey)return;skyKey=k;
 const day={winter:'linear-gradient(180deg,#dfeaf0,#eef3ea)',spring:'linear-gradient(180deg,#fbeef1,#e2efd6)',summer:'linear-gradient(180deg,#fff6d8,#dcecc9)',autumn:'linear-gradient(180deg,#fbead5,#ecdfc4)'},night={winter:'linear-gradient(180deg,#14223a,#1d3040)',spring:'linear-gradient(180deg,#2a2440,#24392f)',summer:'linear-gradient(180deg,#1b2a44,#24402f)',autumn:'linear-gradient(180deg,#2e2233,#3a3026)'};
 $('#bench').style.setProperty('--sky',(ev?night:day)[sn]);
 const bit={winter:'<circle cx="6" cy="6" r="3.5" fill="#fff"/>',spring:'<path d="M6 1 q6 5 0 10 q-6 -5 0 -10z" fill="#eda9bb"/>',summer:'<path d="M6 2 q2 3 0 8 q-2 -5 0 -8z M6 3 l3 -2 M6 3 l-3 -2" fill="#e9c24a" stroke="#e9c24a" stroke-width=".8"/>',autumn:'<path d="M2 10 q-1 -8 8 -9 q1 8 -8 9z" fill="#c9702f"/>'}[sn];
 let h=ev?'<svg preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M0 2 Q25 16 50 4 T100 3" fill="none" stroke="#5b4b3a" stroke-width=".8" vector-effect="non-scaling-stroke"/></svg>'+[4,15,27,40,60,73,86,96].map((x,i)=>`<span class="fly" style="left:${x}%;top:${[20,28,30,22,18,22,20,16][i]}px;width:8px;height:8px;animation-duration:${4+i%3}s"></span>`).join('')+'<svg viewBox="0 0 60 60" style="left:auto;right:26px;top:34px;width:46px;height:46px"><path d="M38 6 a26 26 0 1 0 16 38 a22 22 0 0 1 -16 -38z" fill="#f4e8c1"/></svg>':sn==='summer'?'<svg viewBox="0 0 60 60" style="left:auto;right:22px;top:16px;width:56px;height:56px"><circle cx="30" cy="30" r="20" fill="#f6cf5b"/></svg>':'';
 const N=ev?5:12;for(let i=0;i<N;i++)h+=`<svg class="p" viewBox="0 0 12 12" style="inset:auto;top:-16px;left:${(i*37+11)%100}%;width:${9+i%4*2}px;height:${9+i%4*2}px;opacity:.75;--t:${13+i%5*3}s;--w:-${(i*5)%20}s;--y:${(i*23)%80}%">${bit}</svg>`;
 if(ev)for(let i=0;i<6;i++)h+=`<span class="fly" style="left:${(i*29+20)%96}%;top:${45+i*7}%;--t:${5+i%3}s;--w:-${i}s"></span>`;
 el.innerHTML=h}
eveApply();setInterval(()=>{const a=document.documentElement.hasAttribute('data-eve');if(a!==isEve()){eveApply();drawSky()}},60000);
document.addEventListener('change',e=>{if(e.target.id==='evs')eveSet(e.target.value)});
const eveOld=V.settings;V.settings=function(){return eveOld().replace('<div class="grid">',`<div class="grid"><section class="panel"><h2>Evening greenhouse</h2><p class="note">A cozy dark look with string lights. Automatic turns it on from 8 p.m. to 6 a.m.</p><select class="in" id="evs" aria-label="Evening mode">${[['auto','Automatic'],['on','Always on'],['off','Always off']].map(([v,l])=>`<option value="${v}"${eveM===v?' selected':''}>${l}</option>`).join('')}</select></section>`)};

/* ---------- celebrations ---------- */
let joyT=null;
function celebrate(b){const n=stats(YB()).n,k=species(b),f={rose:'#d4567a',fern:'#8fc46a',succ:'#f08a6a',ivy:'#7fae9a',herb:'#f0c93f',lav:'#a685d8',leaf:'#f19ab3'}[k],r=rating(b),full=n===S.goal,ten=n&&n%10===0;
 $('#joy').innerHTML=`<div class="joyc"><svg viewBox="0 0 150 170" aria-hidden="true"><path class="stm" d="M75 168 C70 140 80 110 75 66" stroke="#4a8a4c" stroke-width="5" fill="none"/><path d="M75 130 q26 -20 40 -8 q-18 20 -40 8z M75 146 q-26 -20 -40 -8 q18 20 40 8z" fill="#5da152"/>${[0,45,90,135,180,225,270,315].map((a,i)=>`<g transform="rotate(${a} 75 62)"><ellipse class="ptl" style="animation-delay:${.4+i*.06}s" cx="75" cy="36" rx="13" ry="25" fill="${f}"/></g>`).join('')}<circle cx="75" cy="62" r="15" fill="#e2a52b"/></svg><h2 id="joyt">${full?'You reached your goal!':ten?`${n} books rooted!`:'It bloomed!'}</h2><p style="margin:0 0 4px"><b>${esc(b.title)}</b> is now a ${SPECIES[k].toLowerCase()} on your bench.</p><p class="note" style="margin:0 0 16px">${b.month===TEST&&S.countTest===false?'Practice book':`Book ${n} of ${S.goal}`}${r?` · ${r.toFixed(2)} stars`:''}</p><div class="joyb"><button class="btn p" data-joy="note">Remember this one</button><button class="btn" data-joy="next">What’s next?</button></div><button class="joyk" data-joy="off">Close</button></div>`;joyB=b.id;
 $('#joy').classList.add('on');$('#joy [data-joy]').focus()}
function joyOff(){const j=$('#joy');if(!j.classList.contains('on'))return;const ch=joySave();j.classList.remove('on');j.innerHTML='';if(ch)softRender()}
/* the finishing moment: a sentence, a line, then what's next. Anything typed is kept however the card closes */
let joyB=null,joyW=null;
function joySave(){const m=$('#jm'),q=$('#jq'),b=S.books.find(x=>x.id===joyB);if(!m||!q||!b)return false;let ch=false;const t=m.value.trim().slice(0,400),l=q.value.trim().slice(0,2000);
 if(t!==(b.memory||'')){b.memory=t;save('books');ch=true}
 if(l&&!S.quotes.some(x=>lowT(x.quote)===lowT(l))){S.quotes.push({id:uid(),quote:l,title:b.title,author:b.author||'',color:''});save('quotes');ch=true}
 q.value='';return ch}
function joyNote(){const b=S.books.find(x=>x.id===joyB);if(!b){joyOff();return}
 $('#joy').innerHTML=`<div class="joyc joyf"><h2 id="joyt">Remember ${esc(b.title)}</h2><div class="f"><label for="jm">One sentence to remember it by</label><textarea class="in" id="jm" rows="3" maxlength="400" placeholder="What stayed with you?">${esc(b.memory||'')}</textarea></div><div class="f"><label for="jq">A favorite line, if you have one</label><textarea class="in" id="jq" rows="3" placeholder="It goes straight to your Quotes"></textarea></div><div class="joyb"><button class="btn p" data-joy="next">Save and continue</button></div><button class="joyk" data-joy="off">Close</button></div>`;$('#jm').focus()}
function joyPicks(){const b=S.books.find(x=>x.id===joyB)||{},out=[],seen=new Set(S.books.filter(x=>x.status==='currently reading').map(x=>lowT(x.title))),add=(o,why,btn)=>{const k=lowT(o.title);if(seen.has(k))return;seen.add(k);out.push([o,why,btn])};
 if(b.series){const n=num(b.seriesNo),L=srSeeds(b.series).filter(t=>!isClubT(t)&&(!n||!num(t.seriesNo)||num(t.seriesNo)>n)).sort((x,y)=>(num(x.seriesNo)||999)-(num(y.seriesNo)||999));if(L[0])add(L[0],'Next in '+b.series,`data-mplant="${esc(L[0].id)}"`)}
 const c=S.club.filter(x=>x.meet&&mkey(x)>=todayISO()&&!['skipped','read','missed meeting'].includes(x.status)&&!/^tbd\b/i.test(x.title)&&!clubBook(x)).sort((x,y)=>mkey(x).localeCompare(mkey(y)))[0];
 if(c)add(c,c.dayTBD?'Book club, '+dOf(c.meet).toLocaleDateString(undefined,{month:'long'}):'Book club, '+dOf(c.meet).toLocaleDateString(undefined,{month:'short',day:'numeric'}),`data-cstart="${esc(c.id)}"`);
 const pool=seedPool().filter(t=>!seen.has(lowT(t.title)));if(!joyW||!pool.includes(joyW))joyW=pool.length?drawSeed(pool):null;if(joyW)add(joyW,'The wheel picked',`data-mplant="${esc(joyW.id)}"`);return out}
function joyNext(){const L=joyPicks();$('#joy').innerHTML=`<div class="joyc joyf"><h2 id="joyt">What’s next?</h2>${L.length?L.map(([o,why,btn])=>`<div class="joyn">${cover(o)}<div><span class="note">${esc(why)}</span><b>${esc(o.title)}</b><span class="note">${esc(o.author||'')}</span><button class="btn sm p" ${btn}>Start reading</button></div></div>`).join(''):'<p class="note">Your seed tray is empty for now. Add a book whenever you like.</p>'}<div class="joyb">${joyW?'<button class="btn" data-joy="spin">Spin again</button>':''}<button class="btn" data-joy="off">Not yet</button></div></div>`;$('#joy .btn').focus()}
document.addEventListener('click',e=>{const t=e.target.closest('#joy [data-joy],#joy [data-mplant],#joy [data-cstart]');if(!t)return;const a=t.dataset.joy;
 if(!a||a==='off'){joyOff();return}
 if(a==='note')joyNote();else{if(a==='next'){if(joySave())softRender();joyW=null}else joyW=null;joyNext()}});
$('#joy').addEventListener('click',e=>{if(e.target.id==='joy')joyOff()});

/* ---------- year garden ---------- */
function gardenSVG(){const L=YB().filter(isRead).slice().sort((a,b)=>ML.indexOf(a.month)-ML.indexOf(b.month)),W=1200,per=14,rows=Math.max(1,Math.ceil(L.length/per)),H=430+rows*150;let g='';
 for(let r=0;r<rows;r++){const y=H-70-(rows-1-r)*150;g+=`<path d="M0 ${y-20} Q300 ${y-50} 620 ${y-18} T1200 ${y-28} V${H} H0Z" fill="${['#8fb86f','#7aa95e','#67974f'][r%3]}"/>`;const rowL=L.slice(r*per,r*per+per);rowL.forEach((b,i)=>{const[p,h]=plant(b,false,true),sc=rows>1?1.15:L.length<7?2.3:1.7,x=(W/(rowL.length+1))*(i+1)-19*sc;g+=`<g data-bk="${esc(b.id)}" transform="translate(${x.toFixed(1)} ${(y+14+(i%3)*10-h*sc).toFixed(1)}) scale(${sc})">${p}</g>`})}
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ee"/><stop offset="1" stop-color="#fbf3dc"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#gs)"/><circle cx="1040" cy="120" r="56" fill="#f6cf5b"/><text x="60" y="110" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="600" font-size="60" fill="#1b2b1f">My ${YR} reading garden</text><text x="60" y="156" font-family="Barlow,Arial,sans-serif" font-size="26" fill="#3d5641">${L.length} book${L.length===1?'':'s'} grown · ${fmtN(stats(L).pages)} pages</text>${g}</svg>`}
const gardenPanel=()=>`<section class="panel gdn"><h2>Your reading garden</h2><p class="note" style="margin:-4px 0 10px">Every book you finish grows here all year.</p><div role="img" aria-label="An illustrated garden with one plant for each finished book">${gardenSVG()}</div>${DL?'<div class="row" style="margin:12px 0 0"><button class="btn p" id="gsave">Save garden picture</button><span class="note" id="gmsg" aria-live="polite"></span></div>':'<p class="note" style="margin:10px 0 0">Take a screenshot to share it.</p>'}</section>`;
async function saveGarden(){const m=x=>{const e=$('#gmsg');if(e)e.textContent=x};m('Painting…');try{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(gardenSVG());await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);const bl=await new Promise(r=>c.toBlob(r,'image/png'));await DL.save({filename:`My-${YR}-reading-garden.png`,data:bl});m('Saved.')}catch(e){m('It wasn’t saved. You can take a screenshot instead.')}}

/* ---------- help ---------- */
/* ---------- stats: a story first, then garden charts, then grouped details ---------- */
let statM='';
const WORDS=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'],wn=n=>WORDS[n]||fmtN(n),pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const topOf=m=>[...m.entries()].filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
function story(L,when){const s=stats(L),r=s.read;if(!r.length){const c=S.books.filter(b=>b.status==='currently reading').length;return c?`Nothing finished ${when} yet, but ${c===1?'one book is':wn(c).toLowerCase()+' books are'} taking root.`:`Nothing finished ${when} yet. Your first plant is waiting.`}
 const out=[],g=topOf(tally(r,b=>gl(b.genre))),n=r.length,all=k=>k===n?(n===1?'it':n===2?'both':'all of them'):n>1?wn(k).toLowerCase():'';
 out.push(`${wn(n)} book${n===1?'':'s'} ${when}${s.pages?` and ${fmtN(s.pages)} pages`:''}.`);
 if(g.length)out.push(g[0][1]===n&&n>1?`${n===2?'Both were':'All were'} ${g[0][0].toLowerCase()}.`:g.length===1?`It was ${g[0][0].toLowerCase()}.`:g[0][1]>g[1][1]?`You read ${g[0][0].toLowerCase()} most.`:`You wandered between ${g.slice(0,2).map(x=>x[0].toLowerCase()).join(' and ')}.`);
 if(s.laughed&&s.cried)out.push(`You laughed at ${all(s.laughed)} and cried over ${all(s.cried)}.`);else if(s.laughed)out.push(`You laughed at ${all(s.laughed)}.`);else if(s.cried)out.push(`You cried over ${all(s.cried)}.`);
 const f=s.rated.slice().sort((a,b)=>rating(b)-rating(a))[0];if(f&&n>1)out.push(`${f.title} is your favorite so far, at ${rating(f).toFixed(2)}.`);return out.join(' ')}
const tilesOf=a=>{const x=a.filter(([v])=>v&&v!=='0'&&v!=='0h'&&v!=='—');return x.length?`<div class="tiles">${x.map(([v,l])=>YT[l]?`<button class="tile" data-yt="${esc(l)}" aria-pressed="false"><b>${esc(v)}</b><span>${esc(l)}</span></button>`:tile(v,l)).join('')}</div><p class="note" style="margin:-8px 0 14px">Tap a number to see the books behind it.</p><div class="ybox"></div>`:''};
function forecast(){const r=S.books.filter(isRead),now=new Date(),y=now.getFullYear();let n,days,base=0,end=365;
 if(y>=2027){if(y!==YR)return null;n=r.filter(b=>b.month!==TEST&&yearOf(b.month)===YR).length;days=(now-new Date(YR,0,1))/864e5+1;base=YB().filter(b=>isRead(b)&&b.month===TEST).length}
 else if(y===2026){const d=r.map(b=>b.started||b.finished).filter(Boolean).sort()[0];if(!d)return null;n=r.length;days=Math.round((now-dOf(d))/864e5)+1}else return null;
 if(n<2||days<7)return null;const proj=Math.round(n/days*end)+base;return{proj,n,days:Math.round(days),early:days<45||n<5,pre:y===2026}}
function forecastHTML(){const f=forecast();if(!f)return'<p class="note" style="margin:8px 0 0">Finish a couple of books and your year-end forecast will appear here.</p>';
 const d=f.proj-S.goal;return`<p style="margin:8px 0 0"><b>At this pace you’d finish about ${fmtN(f.proj)} books in ${YR}</b>${d>0?`, ${fmtN(d)} past your goal.`:d<0?`, ${fmtN(-d)} short of your goal.`:', right on your goal.'}${f.early?` <span class="note">An early guess, from ${pl(f.n,'book')} in ${pl(f.days,'day')}.</span>`:''}</p>`}
function stems(){const ms=chartMonths(),c=ms.map(m=>stats(S.books.filter(b=>b.month===m)).n),mx=Math.max(3,...c);
 return`<section class="panel sgap"><h2>Your months, growing</h2><div class="stems">${ms.map((m,i)=>{const h=c[i]?Math.round(34+96*c[i]/mx):10;return`<button class="stemb" data-mon="${m}" aria-label="${m}: ${pl(c[i],'book')}"><b>${c[i]||''}</b><svg viewBox="0 0 30 ${h}" height="${h}" width="30" aria-hidden="true">${c[i]?`<path d="M15 ${h} C11 ${h*.6} 19 ${h*.4} 15 10" stroke="#4d9a4c" stroke-width="2.6" fill="none"/><path d="M15 ${h*.62} q10 -10 13 -4 q-5 8 -13 4z M15 ${h*.76} q-10 -10 -13 -4 q5 8 13 4z" fill="#5faa56"/>${[0,72,144,216,288].map(a=>`<ellipse cx="15" cy="5" rx="3.6" ry="5" fill="${i%3?i%3===1?'#e58aa5':'#f0c650':'#b394dd'}" transform="rotate(${a} 15 10)"/>`).join('')}<circle cx="15" cy="10" r="3" fill="#a9662a"/>`:`<path d="M15 10 v-5 q4 -4 6 -1 q-3 3 -6 1" stroke="#9aa894" fill="none"/>`}</svg><span>${m.slice(0,3)}</span></button>`}).join('')}</div></section>`}
function bed(){const t=topOf(tally(YB().filter(isRead),b=>gl(b.genre)));if(!t.length)return'';const mx=t[0][1],kc={rose:'#d9688a',fern:'#7ab567',succ:'#ee8d6c',ivy:'#8fa7d6',lav:'#a685d8',herb:'#efc643',leaf:'#f0a0b5'};
 return`<section class="panel sgap"><h2>Your genre flower bed</h2><div class="bed">${t.map(([g,n])=>{const z=Math.round(44+52*Math.sqrt(n/mx)),c=kc[species({genre:[g]})];return`<button class="plainb" data-yb="Genre" data-yv="${esc(g)}"><svg viewBox="-50 -50 100 130" width="${z}" height="${z*1.3}" aria-hidden="true"><path d="M0 0 Q6 40 0 80" stroke="#4d9a4c" stroke-width="5" fill="none"/><path d="M2 50 q24 -22 34 -8 q-12 18 -34 8z" fill="#5faa56"/>${[0,45,90,135,180,225,270,315].map(a=>`<ellipse cx="0" cy="-27" rx="13" ry="22" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="15" fill="#b5752c"/></svg><b>${esc(g)}</b><span class="note">${pl(n,'book')}</span></button>`}).join('')}</div></section>`}
function versus(){const L=YB().filter(b=>isRead(b)&&rating(b)&&num(b.grRating)).map(b=>[b,+(rating(b)-num(b.grRating)).toFixed(2)]).sort((a,b)=>b[1]-a[1]);if(!L.length)return'';
 const av=L.reduce((a,x)=>a+x[1],0)/L.length,show=L.length>8?[...L.slice(0,4),...L.slice(-4)]:L;
 return`<section class="panel"><h2>You vs. Goodreads</h2><p class="note" style="margin:-4px 0 8px">${Math.abs(av)<.1?'You and Goodreads mostly agree.':`You rate books ${Math.abs(av).toFixed(2)} ${av>0?'higher':'lower'} than Goodreads on average.`}</p>${show.map(([b,d])=>`<button class="vs lk" data-edit="book" data-id="${esc(b.id)}"><span class="vt">${esc(b.title)}</span><span class="vb"><i class="${d<0?'lo':''}" style="width:${Math.min(50,Math.abs(d)/2*50)}%"></i></span><span class="vn">${rating(b).toFixed(2)} <small>vs ${num(b.grRating).toFixed(2)}</small></span></button>`).join('')}<p class="note" style="margin:8px 0 0">Right of center, you loved it more. Left, you loved it less.</p></section>`}
function tastePanel(L,k){const rb=RUB[k].items,R=L.filter(b=>RK.slice(0,5).some(x=>num(b[x])));if(!R.length)return'';
 const rows=RK.map((x,i)=>{const v=R.map(b=>num(b[x])).filter(Boolean);return{n:rb[i][0],d:rb[i][1],x,c:v.length,a:v.length?v.reduce((p,q)=>p+q,0)/v.length:0}}).filter(o=>o.c);
 let say='';if(R.length>=5){const ov=R.map(b=>{const j=num(b.rj)||rating(b);return j}),m=ov.reduce((a,b)=>a+b,0)/ov.length;const cor=rows.filter(o=>o.x!=='rj'&&o.c>=5).map(o=>{const P=R.map((b,i)=>[num(b[o.x]),ov[i]]).filter(p=>p[0]),mx=P.reduce((a,p)=>a+p[0],0)/P.length,my=P.reduce((a,p)=>a+p[1],0)/P.length;let sx=0,sy=0,sxy=0;P.forEach(([x,y])=>{sx+=(x-mx)**2;sy+=(y-my)**2;sxy+=(x-mx)*(y-my)});return[o,sx&&sy?sxy/Math.sqrt(sx*sy):0]}).sort((a,b)=>b[1]-a[1])[0];if(cor&&cor[1]>.3)say=`${cor[0].d} tracks your enjoyment most closely.`}
 if(!say){const t=rows.filter(o=>o.x!=='rj').sort((a,b)=>b.a-a.a),w=R.length<5?` Rate ${5-R.length} more to see what drives your favorites.`:'';say=t.length>1&&t[0].a>t[1].a?`${t[0].d} scores highest so far.${w}`:`Your stages are close together so far.${w}`}
 return`<section class="panel"><h2>${k==='fic'?'What you love in a story':'What you love in nonfiction'}</h2><p class="note" style="margin:-4px 0 8px">${esc(say)}</p>${rows.map(o=>`<button class="br lk" data-ys="${k}" data-yv="${o.x}"><span class="l">${esc(o.d)}</span><span class="t"><i style="width:${o.a/5*100}%"></i></span><span class="v">${o.a.toFixed(1)}</span></button>`).join('')}</section>`}
function rhythm(){const D=S.days.filter(x=>num(x.m)||num(x.p)),h='<section class="panel"><h2>Reading rhythm</h2>';if(D.length<3)return h+`<p class="note">Log ${3-D.length} more day${D.length===2?'':'s'} of reading, with the timer or a page update, and your best days will show here.</p></section>`;
 const mins=D.some(x=>num(x.m)),W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map(d=>[d,0,0]);D.forEach(x=>{const w=W[dOf(x.d).getDay()];w[1]+=num(mins?x.m:x.p);w[2]++});
 const A=W.map(([d,t,n])=>[d,n?t/n:0]),mx=Math.max(1,...A.map(x=>x[1])),best=A.slice().sort((a,b)=>b[1]-a[1])[0],both=D.filter(x=>num(x.m)>=5&&num(x.p)),ph=both.length>=2?Math.round(both.reduce((a,x)=>a+num(x.p),0)/both.reduce((a,x)=>a+num(x.m),0)*60):0;
 return h+`<p class="note" style="margin:-4px 0 8px">${best[0]} is your best reading day.${ph?` You read about ${ph} pages an hour.`:''}</p>${A.map(([d,v])=>`<div class="br"><span class="l">${d}</span><span class="t"><i style="width:${v/mx*100}%"></i></span><span class="v">${Math.round(v)} ${mins?'min':'pg'}</span></div>`).join('')}</section>`}
function trayPanel(){const open=S.tbr.filter(t=>t.status!=='read').length,done=S.tbr.length-open;if(!S.tbr.length)return'';const f=forecast(),yrs=f&&f.proj>0?open/f.proj:0;
 return`<section class="panel"><h2>Seed tray progress</h2><p style="margin:-4px 0 8px"><b>${fmtN(open)} waiting</b>, ${fmtN(done)} planted or read.</p><span class="pbar" style="max-width:none;height:12px"><i style="width:${Math.max(done?2:0,done/S.tbr.length*100)}%"></i></span><p class="note" style="margin:8px 0 0">${yrs?`At this pace, that’s ${yrs<.95?'about '+pl(Math.max(1,Math.round(yrs*12)),'month'):'about '+pl(+yrs.toFixed(1),'year')} of reading. ${yrs>2?'A very well-stocked greenhouse.':'You’ve got this.'}`:'Finish a couple of books to see how long the tray will last.'}</p><div class="row" style="margin:10px 0 0"><a class="btn sm" href="#tbr">Open Seed tray</a></div></section>`}
function groups(list,year,open){const D=dimList(list,year);return D.map(([t,L],i)=>{const x=L.filter(Boolean).join('');return x?`<details class="sgrp"${open?' open':''}><summary>${t}</summary><div class="grid">${x}</div></details>`:''}).join('')}
V.stats=function(){const s=stats(YB()),rd=s.read,fav=s.rated.slice().sort((a,b)=>rating(b)-rating(a)).slice(0,5);
 return`<section class="story"><p>${esc(story(YB(),'so far'))}</p></section>
 ${tilesOf([[s.n,'Books read'],[fmtN(s.pages),'Pages read'],[fmtHM(s.hours),'Hours listened'],[s.avg?s.avg.toFixed(2):'—','Average rating'],[s.avgDays?s.avgDays.toFixed(1):'—','Days per book'],[waterStreaks()[1],'Longest streak']])}
 ${stems()}
 <section class="panel sgap"><h2>Pace to your goal</h2><p class="note" style="margin:-6px 0 4px">Books finished (solid) against your goal of ${S.goal} (dashed).</p><div class="fig" style="min-height:200px"><svg id="cum"></svg></div>${forecastHTML()}</section>
 ${bed()}
 <div class="grid sgap">${versus()}${tastePanel(rd.filter(b=>!isNF(b)),'fic')}${tastePanel(rd.filter(isNF),'nf')}${rhythm()}${trayPanel()}${fav.length?`<section class="panel"><h2>Your favorites</h2>${fav.map(b=>`<button class="kv lk" data-edit="book" data-id="${esc(b.id)}"><span>${esc(b.title)}</span><span>${rating(b).toFixed(2)}</span></button>`).join('')}</section>`:''}</div>
 ${rd.length?`<h2 style="font-size:28px;margin:26px 0 4px">All the details</h2>${groups(YB(),null,false)}`:''}`};
V.month=function(){const ms=YR===2027?[TEST,...MONTHS]:yMonths(YR);if(statM&&!ms.includes(statM))statM=YR===NOWY&&ms.includes(curMonth)?curMonth:ms[0];if(!statM)statM=S.books.some(b=>isRead(b)&&b.month===curMonth)||new Date().getFullYear()>=2027?curMonth:TEST;
 const m=statM,L=S.books.filter(b=>b.month===m),s=stats(L),tag=x=>L.find(b=>(b.tags||[]).includes(x)),pk=tag('Pick of the month')||s.rated.slice().sort((a,b)=>rating(b)-rating(a))[0],wd=tag('Weed of the month');
 return`<div class="mgrid">${ms.map(x=>{const q=stats(S.books.filter(b=>b.month===x));return`<button class="mbtn${q.n?'':' mt0'}" data-mon="${x}" aria-pressed="${x===m}"><b>${sh(x)}</b><span>${q.n?pl(q.n,'book'):'—'}</span><small>${q.avg?q.avg.toFixed(2)+' avg':''}</small></button>`}).join('')}</div>
 <section class="story"><h2>${m}</h2><p>${esc(story(L,'in '+m))}</p>${s.read.length?`<div class="mcv">${s.read.map(b=>`<button class="plainb" data-edit="book" data-id="${esc(b.id)}" aria-label="${esc(b.title)}">${cover(b)}</button>`).join('')}</div>`:''}</section>
 ${tilesOf([[s.n,'Books read'],[fmtN(s.pages),'Pages'],[fmtHM(s.hours),'Hours listened'],[s.words?fmtN(s.words):0,'Words'],[s.avg?s.avg.toFixed(2):'—','Average rating'],[s.immersive,'Immersive reads'],[s.lib,'Library books'],[s.rereads,'Rereads'],[s.classics,'Classics'],[s.nf,'Nonfiction'],[s.dnf,'Did not finish']])}
 ${pk||wd?`<div class="sgap">${kvs('Best and least',[...(pk?[['Pick of the month',pk.title]]:[]),...(wd?[['Weed of the month',wd.title]]:[])])}</div>`:''}${s.read.length?`<p class="note">Each chart shows this month against the whole year.</p>${groups(L,YB(),false)}`:''}`};
document.addEventListener('click',e=>{const t=e.target.closest('[data-mon]');if(!t)return;statM=t.dataset.mon;if(route()!=='month')location.hash='month';else render()});
/* ---------- your year and months: tap a number, flower or bar to see its books ---------- */
const yR=f=>b=>isRead(b)&&f(b),YT={'Books read':[isRead],'Pages read':[yR(b=>num(b.pages)),b=>num(b.pages),b=>fmtN(num(b.pages))+' pages'],'Hours listened':[yR(b=>num(b.hours)),b=>num(b.hours),b=>fmtHM(b.hours)],'Words':[yR(b=>num(b.words)),b=>num(b.words),b=>fmtN(num(b.words))+' words'],'Average rating':[yR(rating),rating],'Days per book':[yR(days),b=>-days(b),b=>pl(days(b),'day')],'Longest streak':[()=>false],'Immersive reads':[yR(isImm)],'Library books':[yR(b=>LIB.has(b.source))],'Rereads':[b=>b.status==='reread'],'Classics':[yR(b=>b.classic)],'Nonfiction':[yR(isNF)],'Tearjerkers':[yR(b=>b.cried)],'Laugh-out-louds':[yR(b=>b.laughed)],'Diverse reads':[yR(b=>(b.div||[]).some(d=>d.startsWith('Book:')))],'Did not finish':[b=>b.status==='did not finish']};
YT['Books harvested']=YT['Books read'];YT['Listening time']=YT['Hours listened'];YT['Composted (DNF)']=YT['Did not finish'];YT.Pages=YT['Pages read'];YT.DNFs=YT['Did not finish'];
const yScope=()=>route()==='month'?S.books.filter(b=>b.month===statM):YB();
function yBox(title,L,meta){return`<div class="yx"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b>${esc(title)} · ${pl(L.length,'book')}</b><button class="btn sm" data-yx="1">Close</button></div><div class="sl">${L.map(b=>`<button class="sd" data-edit="book" data-id="${esc(b.id)}">${cover(b)}<span><span class="t">${esc(b.title)}</span><span class="m">${esc([b.author,meta&&meta(b),rating(b)?rating(b).toFixed(2):''].filter(Boolean).join(' · '))}</span></span></button>`).join('')}</div></div>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-yt],[data-yb],[data-ys],[data-yx]');if(!t)return;
 const was=t.classList.contains('yon');document.querySelectorAll('.yx').forEach(x=>x.remove());document.querySelectorAll('.yon').forEach(x=>{x.classList.remove('yon');if(x.hasAttribute('aria-pressed'))x.setAttribute('aria-pressed','false')});
 if(t.dataset.yx||was)return;
 if(t.dataset.yt==='Longest streak'){wStat='best';location.hash='days';setTimeout(()=>{const x=$('#wsbox');if(x)showBox(x)},120);return}
 let L=yScope(),title='',meta=null;
 if(t.dataset.yt){const[f,sort,m]=YT[t.dataset.yt];title=t.dataset.yt;meta=m;L=L.filter(f);if(sort)L.sort((a,b)=>sort(b)-sort(a))}
 else if(t.dataset.yb){const v=t.dataset.yv,f=t.dataset.yb==='Genre'?b=>gl(b.genre):YFN[t.dataset.yb];title=v;L=L.filter(b=>{if(!isRead(b)||!f)return false;const x=f(b);return(Array.isArray(x)?x:[x]).some(y=>String(y)===v)})}
 else{const k=t.dataset.yv,nf=t.dataset.ys==='nf';title=RUB[t.dataset.ys].items[RK.indexOf(k)][1];L=L.filter(b=>isRead(b)&&isNF(b)===nf&&num(b[k])).sort((a,b)=>num(b[k])-num(a[k]));meta=b=>`${title} ${num(b[k])}`}
 t.classList.add('yon');if(t.hasAttribute('aria-pressed'))t.setAttribute('aria-pressed','true');
 const p=t.closest('.panel'),box=p||(t.closest('.tiles,.hvg')||t).parentNode.querySelector('.ybox');if(!box)return;box.insertAdjacentHTML('beforeend',yBox(title,L,meta));box.querySelector('.yx').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});

/* ---------- highlight habits ---------- */
const HABW=[['Two colors only','Pick the two colors that suit this book and leave the rest alone. Fewer choices keep you in the story.'],['Three per chapter','Save only your three favorite lines from each chapter. Choosing makes you notice what mattered.'],['Ask one question','Start the book with a question you hope it answers. Look back at it when you finish.'],['Say it back','After a chapter, put it in one sentence of your own. If you can’t, reread the last page.'],['Send a line','Share one highlight with someone who’d love it.'],['Catch the feeling','When a line gets you, add one word for what you felt. You’ll know why you marked it later.'],['Five-minute skim','Before you pick the book back up, reread your last few highlights.'],['Try one thing','From a study book, choose one idea to use this week.']];
function habits(){const d=new Date(),w=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+4)/7),[t,x]=HABW[w%HABW.length];
 const col=(h,L,foot)=>`<div class="hbc"><h3>${h}</h3><ul>${L.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>${foot||''}</div>`;
 return`<section class="panel hb"><h2>Habits that help</h2><div class="hbw"><span class="note">Try this week</span><b>${t}</b><p>${x}</p></div>
 <div class="hbg">${col('Before you start',[['Choose your colors','Yellow and pink suit a story. Yellow and green suit a study book.'],['Set one question','Type it as a note on page one.'],['Next in a series?','Skim your highlights from the last book first.']])}
 ${col('While you read',[['Mark the phrase','Skip whole paragraphs. If it’s longer than three lines, write a note instead.'],['One color each','If a line fits two, pick the one you’d search for later.'],['Listening?','Pause and jot the chapter and one word, then find the line later.']])}
 ${col('When you finish',[['Skim within a day','Go color by color and let each one guide that part of your rating.'],['Keep your best three','Save them to Quotes in the same color.'],['Write one sentence','Add what you’ll remember to the book’s Notes.']])}</div><div class="row" style="justify-content:center;margin-bottom:24px"><button class="btn p" data-new="quote">Save a quote</button><button class="btn" id="khab">Import from Kindle</button></div>
 <h3 style="text-align:center">Quick note symbols</h3><p class="note" style="margin:2px 0 14px;text-align:center">Start a Kindle note with one of these. They’re easy to spot when you look back.</p><div class="hbs">${[['!','Wow','A twist or a shock'],['♥','Love it','A line to keep'],['x','Disagree','I’m not so sure'],['?','I wonder','A question or a theory'],['~','Clue','This might matter later'],['=','Connects','Reminds me of something'],['*','Reread','Come back to this part'],['#','New word','Look it up'],['>','Do this','An idea to try'],['@','Tell someone','Add their name after it'],['&','Book club','Bring it to the group'],['+','Growth','Someone has changed']].map(([s,l,d])=>`<div><i>${esc(s)}</i><b>${l}</b><span>${d}</span></div>`).join('')}</div><p class="note" style="margin:12px 0 0;text-align:center">For example: “~ She never said where she got the key.” If ♥ is hard to type, use &lt;3.</p>
 <p class="note" style="margin:6px 0 0;text-align:center">Orange highlights make good <a href="#club">book club</a> questions.</p></section>`}
document.addEventListener('click',e=>{if(e.target.closest('#khab')){kOpen=true;location.hash='quotes'}});
/* author and diversity details looked up by Claude: each book takes them once, and never over what you entered */
function applyWho(d){if(!d||typeof d.text!=='string')return;const G={F:'Female',M:'Male',N:'Non-Binary'},C={b:'Book: BIPOC rep',l:'Book: LGBTQ+ rep',d:'Book: disability rep',n:'Book: neurodivergent rep',o:'Book: own voices',B:'Author: BIPOC',L:'Author: LGBTQ+',D:'Author: disabled',N:'Author: neurodivergent',T:'Translated work'};let n=0;
 d.text.split(/\s+/).forEach(l=>{const[id,g,c]=l.split('|'),F=id&&S.tbr.find(t=>t.id===id);if(!F||F.who)return;F.who=1;n++;if(G[g]&&blank(F.gender))F.gender=G[g];const v=[...(c||'')].map(x=>C[x]).filter(Boolean);if(v.length&&blank(F.div))F.div=v});
 if(n){save('tbr');toast(`Author details added to ${n} seeds.`)}}

/* ========== READING GARDEN: sessions, living flowers, screens ========== */
const PHI=(1+Math.sqrt(5))/2,GA=137.50776,DEV=Cloud.dev;
/* ---------- sessions: every device runs its own, and they meet in the cloud ---------- */
let gFin=null,gDel=false,gIx='',gKey='';
const sLive=()=>S.sess.filter(x=>!x.done),sMine=()=>sLive().find(x=>x.dev===DEV);
const sMs=x=>(x.segs||[]).reduce((a,s)=>a+s[1]-s[0],0)+(x.on?Math.max(0,Date.now()-x.on):0);
const sWord=x=>x.kind==='listen'?'Listening':'Reading';
function unionMs(segs){let t=0,end=0;segs.slice().sort((a,b)=>a[0]-b[0]).forEach(([a,b])=>{if(b<=end)return;t+=b-Math.max(a,end);end=b});return t}
/* minutes from sessions are worked out from the clock, so reading and listening at the same moment counts once */
function normDays(){
 let ch=false;const lim=isoOf(new Date(Date.now()-45*864e5)),old=isoOf(new Date(Date.now()-60*864e5)),n0=S.sess.length;
 S.sess=S.sess.filter(x=>!x.done||x.d>=old);if(S.sess.length!==n0)dirty.add('sess');
 const ds=new Set(S.sess.filter(x=>x.done&&x.d>=lim).map(x=>x.d));S.days.forEach(x=>{if(num(x.sm)&&x.d>=lim)ds.add(x.d)});
 ds.forEach(d=>{const L=S.sess.filter(x=>x.done&&x.d===d),mn=a=>Math.round(unionMs(a)/6e4),all=f=>L.filter(f).flatMap(x=>x.segs),u=mn(all(()=>1)),sb={};
  new Set(L.map(x=>x.book)).forEach(k=>{const v=mn(all(x=>x.book===k));if(v)sb[k]=v});
  const im=Math.max(0,mn(all(x=>x.kind==='read'))+mn(all(x=>x.kind==='listen'))-u);
  let e=dayOf(d);if(!e){if(!u)return;e={d,m:0,p:0,n:''};S.days.push(e)}
  if(num(e.sm)===u&&same(e.sb||{},sb)&&num(e.im)===im)return;ch=true;
  e.m=Math.max(0,num(e.m)-num(e.sm)+u);const b={...(e.b||{})};new Set([...Object.keys(sb),...Object.keys(e.sb||{})]).forEach(k=>{const v=num(b[k])-num((e.sb||{})[k])+num(sb[k]);if(v>0)b[k]=v;else delete b[k]});
  e.b=b;e.sm=u;e.sb=sb;e.im=im});
 if(ch)dirty.add('days');return ch}
function sBank(x){if(x.on){if(Date.now()>x.on)x.segs.push([x.on,Date.now()]);x.on=0}}
function sStart(kind,book){const m=sMine();if(m){if(m.kind===kind&&m.book===book){if(!m.on)m.on=Date.now();save('sess');return}sBank(m);if(sMs(m)>=3e4)m.done=1;else S.sess=S.sess.filter(x=>x!==m)}
 S.sess.push({id:uid(),d:todayISO(),dev:DEV,dn:Cloud.name,kind,book,segs:[],on:Date.now()});normDays();save('sess','days');
 const b=S.books.find(x=>x.id===book);if(b&&b.status==='paused'){b.status='currently reading';save('books')}
 const f=b&&(b.format||[]);if(b&&kind==='listen'&&!f.includes('Audiobook')&&f.length<2){b.format=[...f,'Audiobook'];save('books')}}
function sFinish(id,go){const x=S.sess.find(s=>s.id===id);if(!x)return;if(go==='open'){sBank(x);save('sess');gFin=id;gDel=false;finDraw();return}
 const mins=Math.min(1440,Math.max(0,Math.round(num(($('#gmin')||{}).value))));if(!mins){sDrop(id);return}
 const st=x.segs.length?x.segs[0][0]:Date.now()-mins*6e4;if(mins!==Math.max(1,Math.round(sMs(x)/6e4)))x.segs=[[st,st+mins*6e4]];else if(sMs(x)<6e4)x.segs=[[st,st+6e4]];
 x.on=0;x.done=1;const b=S.books.find(y=>y.id===x.book),pv=($('#gpage')||{}).value;let pg=0;
 if(b&&pv!=null&&pv!==''){const np=Math.max(0,Math.round(num(pv)));pg=np-num(b.curPage);b.curPage=np;if(pg>0)upDay(x.d,0,pg,'',b.id)}
 normDays();save('sess','days','books');finClose();render();toast(`Watered! ${pl(mins,'minute')}${pg>0?` and ${pl(pg,'page')}`:''}.`);
 if(b&&num(b.pages)&&num(b.curPage)>=num(b.pages)&&!isRead(b))finishBook(b.id)}
function sDrop(id){const x=S.sess.find(y=>y.id===id);if(x&&x.dev==='tap'){x.segs=[];x.on=0;x.done=1}else S.sess=S.sess.filter(y=>y.id!==id);save('sess');finClose();render()}
function finishBook(id){openEd('book',id);E.F.status='read';E.F.finished=todayISO();const m=monthOf(E.F.finished);if(m)E.F.month=m;if(num(E.F.pages))E.F.curPage=E.F.pages;drawEd()}
function finDraw(){const x=S.sess.find(s=>s.id===gFin);if(!x){finClose();return}const b=S.books.find(y=>y.id===x.book);
 $('#gfin').innerHTML=`<div class="gc"><h2 id="gft">${x.kind==='listen'?'Lovely listening':'Lovely reading'}</h2><p>${esc(b?b.title:'')}</p><div class="gf2"><label>Minutes<input class="in" id="gmin" type="number" min="0" max="1440" inputmode="numeric" value="${Math.max(1,Math.round(sMs(x)/6e4))}"></label>${b?`<label>Page you’re on<input class="in" id="gpage" type="number" min="0" inputmode="numeric" placeholder="${num(b.curPage)?'was '+esc(b.curPage):'Optional'}"></label>`:''}</div>
 <button class="btn p" data-gx="save">Save</button><div class="gl"><button data-gx="back">Keep going</button><button data-gx="drop">${gDel?'Tap again to discard':'Discard'}</button></div></div>`;
 $('#gfin').classList.add('on')}
function finClose(){gFin=null;$('#gfin').classList.remove('on')}
/* names the older screens use */
const tmClock=ms=>{const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),p=n=>String(n).padStart(2,'0');return(h?h+':'+p(m):m)+':'+p(s%60)};
const tmName=k=>k==='_'?'No book chosen':(S.books.find(b=>b.id===k)||{}).title||'A removed book';
function tmTotals(){const t=new Map();S.days.forEach(x=>Object.entries(x.b||{}).forEach(([k,v])=>t.set(k,(t.get(k)||0)+num(v))));return t}
const tmPill=id=>{const v=tmTotals().get(id);return v?`<span class="pill">${fmtHM(v/60)} timed</span>`:''};
const tmDay=x=>{const a=Object.entries(x.b||{}).filter(e=>num(e[1])>0),p=Object.entries(x.pb||{}).filter(e=>num(e[1])>0);return(p.length?`<p class="note" style="margin:6px 0 0">${p.map(([k,v])=>`${esc(tmName(k))}: ${pl(num(v),'page')}`).join(' · ')}</p>`:'')+(a.length?`<p class="note" style="margin:6px 0 0">${a.map(([k,v])=>`${esc(tmName(k))}: ${num(v)} min`).join(' · ')}</p>`:'')+(num(x.im)?`<p class="note" style="margin:6px 0 0">${num(x.im)} min reading and listening together</p>`:'')};
function tmBooks(){const a=[...tmTotals()].filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]);if(!a.length)return'';const mx=a[0][1];
 return`<section class="panel" style="margin-bottom:14px"><h2>Time by book</h2>${a.map(([k,v])=>`<button class="br lk" data-edit="book" data-id="${esc(k)}"${S.books.some(b=>b.id===k)?'':' disabled'}><span class="l">${esc(tmName(k))}</span><span class="t"><i style="width:${v/mx*100}%"></i></span><span class="v">${fmtHM(v/60)}</span></button>`).join('')}</section>`}
const tmHTML=()=>'';
function nowPanel(){const L=S.books.filter(b=>b.status==='currently reading');if(!L.length)return'';
 return`<section class="now"><h2>Reading now</h2><div class="nowg">${L.map(b=>{const id=esc(b.id);return`<div class="nowc">${cover(b)}<div><h3>${esc(b.title)}</h3><span class="note">${esc(b.author||'')}</span><span class="pbar"><i style="width:${prog(b)*100}%"></i></span><span class="note">${num(b.curPage)?`Page ${esc(b.curPage)}${b.pages?' of '+esc(b.pages):''}`:'Add your page to see it grow'}</span>
 <div class="nowf"><input class="in" id="np-${id}" type="number" min="0" inputmode="numeric" placeholder="Page" aria-label="Page you are on in ${esc(b.title)}"><button class="btn" data-npg="${id}">Update</button><button class="btn" data-nfin="${id}">Finished!</button></div></div></div>`}).join('')}</div></section>`}
function pageNow(id){const b=S.books.find(x=>x.id===id),i=document.getElementById('np-'+id);if(!b||!i||i.value===''){if(i)i.focus();return}
 const np=Math.max(0,Math.round(num(i.value))),df=np-num(b.curPage);b.curPage=np;if(df>0)upDay(todayISO(),0,df,'',id);save('books');i.blur();pendR=false;render();toast(df>0?`Watered! ${pl(df,'page')} added to today.`:'Page updated.')}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.npg)pageNow(t.dataset.npg);if(t.dataset.nfin)finishBook(t.dataset.nfin);
 if(t.dataset.ser!==undefined){const k=t.dataset.ser;sOpen.has(k)?sOpen.delete(k):sOpen.add(k);drawSeeds()}
 if(t.id==='sview'){tf.view=t.dataset.v==='c'?'l':'c';drawSeeds()}
 if(t.id==='joyx')joyOff();if(t.id==='gsave')saveGarden()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id&&e.target.id.startsWith('np-'))pageNow(e.target.id.slice(3));if(e.key==='Escape'&&gFin)finClose()});

/* ---------- golden vines: every curl is a true golden spiral ---------- */
function gSpiral(x,y,size,rot,dir,turns=2.4){/* starts at x,y on the outside and winds inward; radius shrinks by phi each quarter turn */
 const P=[],cx=x-Math.cos(rot)*size,cy=y-Math.sin(rot)*size;for(let i=0;i<=turns*28;i++){const th=i/28*2*Math.PI,r=size*Math.pow(PHI,-th/(Math.PI/2));P.push([cx+r*Math.cos(rot+dir*th),cy+r*Math.sin(rot+dir*th)])}
 return'M'+P.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}
const VLEAF='M0 0C4-9 13-13 24-11C21 0 12 6 0 0Z';
function vines(){const el=$('#vines');if(!el)return;const[st]=waterStreaks(),k='v'+Math.min(21,st);if(el.dataset.k===k)return;el.dataset.k=k;
 /* one stem climbing each side; curls sit at golden fractions of its height */
 const side=(flip)=>{let h='',lf='',fl='';const X=t=>66+34*Math.sin(t*5.1+flip*1.3)+20*Math.sin(t*11),Y=t=>1640-t*1640,pts=[];for(let i=0;i<=90;i++)pts.push([X(i/90),Y(i/90)]);
  h+=`<path class="vs" pathLength="1" d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}"/>`;
  let t=.06,step=.062,n=0;while(t<.97){const x=X(t),y=Y(t),big=n%3===0,d=n%2?1:-1,sz=big?84:52;
   if(d>0||big)h+=`<path class="vs c" pathLength="1" style="animation-delay:${(t*2.4).toFixed(2)}s" d="${gSpiral(x,y,sz,Math.PI*.82,1,2.2)}"/>`;
   t+=step*(n%2?PHI:1);n++}
  const N=16+Math.min(21,st);for(let i=0;i<N;i++){const u=((i+1)*(PHI-1))%1,x=X(u),y=Y(u),s=(.55+((i*7)%5)*.12).toFixed(2);lf+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i%2?-35:150}) scale(${s})"><path class="vl" style="animation-delay:-${i%7}s" d="${VLEAF}"/></g>`}
  for(let i=0;i<Math.floor(Math.min(21,st)/2);i++){const u=((i+3)*(PHI-1)*.618)%1;fl+=`<g transform="translate(${X(u).toFixed(1)} ${Y(u).toFixed(1)})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-6" rx="3.6" ry="6" class="vb" transform="rotate(${a})"/>`).join('')}<circle r="2.6" class="vg"/></g>`}
  return h+lf+fl};
 el.innerHTML=`<svg class="vl0" viewBox="-20 0 260 1640" preserveAspectRatio="xMinYMax slice">${side(0)}</svg><svg class="vl1" viewBox="-20 0 260 1640" preserveAspectRatio="xMinYMax slice">${side(1)}</svg>`}

/* ---------- the living flower ---------- */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const BLOOM={rose:{n:26,r:34,p:'M0 0C-15-8-16-28 0-32C16-28 15-8 0 0Z',a:'#eab3b6',z:'#a54d62',seed:0},
 fern:{n:13,r:40,p:'M0 0C-9-12-8-30 0-41C8-30 9-12 0 0Z',a:'#fffaf0',z:'#f3dfae',seed:34},
 succ:{n:34,r:38,p:'M0 0C-12-10-11-25 0-36C11-25 12-10 0 0Z',a:'#8fbcae',z:'#e9a493',seed:0},
 ivy:{n:8,r:38,p:'M0 0C-19-10-18-32 0-38C18-32 19-10 0 0Z',a:'#b9b4dd',z:'#8d85c4',seed:34},
 herb:{n:34,r:42,p:'M0 0C-6-14-6-32 0-43C6-32 6-14 0 0Z',a:'#f2cf63',z:'#e0a53a',seed:89},
 leaf:{n:34,r:40,p:'M0 0C-10-10-11-29 0-38C11-29 10-10 0 0Z',a:'#f6c9b6',z:'#d9775f',seed:13},
 lav:{n:0,a:'#cbbde6',z:'#8f7cc0'},
 lis:{n:21,r:38,p:'M0 0C-20-8-23-27-9-36C-5-39 5-33 10-37C23-27 18-9 0 0Z',a:'#f4e3f0',z:'#b48ac6',seed:8},
 zin:{n:55,r:38,p:'M0 0C-7-9-9-27-4-35C-1-38 3-38 5-35C9-27 7-9 0 0Z',a:'#f08a6a',z:'#c94f5c',seed:21},
 dah:{n:55,r:40,p:'M0 0C-9-9-9-27 0-38C9-27 9-9 0 0Z',a:'#f3c4cf',z:'#a83f68',seed:0},
 cos:{n:8,r:42,p:'M0 0C-12-11-20-33-11-41L-5-38L0-42L5-38L11-41C20-33 12-11 0 0Z',a:'#f6cfe0',z:'#d77aa6',seed:34},
 swp:{n:0,a:'#f7cfe0',z:'#b678b8'}};
const hexMix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const STEM={fern:['#4d8156','#86b07a'],rose:['#4f7c53','#8db380'],succ:['#5a8d80','#93bcab'],ivy:['#3f6b55','#7ba38a'],herb:['#5f8a45','#9bbb74'],lav:['#6d8a68','#a3bb97'],leaf:['#4a8156','#8db57c']};
const GLEAF={fern:'M0 0C10-3 20-15 44-14C34-2 18 6 0 0Z M8-2C12-12 20-19 28-22C27-12 20-5 8-2Z',lav:'M0 0C8-8 22-20 40-26C34-12 20 0 0 0Z',def:'M0 0C6-15 26-24 46-18C40 0 20 10 0 0Z'};
const FK={rose:'Garden rose',leaf:'Peony',lis:'Lisianthus',dah:'Dahlia',zin:'Zinnia',cos:'Cosmos',swp:'Sweet pea',fern:'Moonflower',ivy:'Anemone',succ:'Succulent',herb:'Sunflower',lav:'Lavender'};
const PALS=[['Blush','#f4d3d3','#c27b88'],['Crimson','#d9606c','#7a1f3a'],['Apricot','#fbd9b4','#dd8256'],['Butter','#fbefbe','#dcae47'],['Ivory','#fffdf4','#e9dcb9'],['Lilac','#e6dbf3','#9477bd'],['Plum','#b784b7','#54264f'],['Bluebell','#cfdcf2','#6079b6'],['Night sky','#8b87c4','#262353']];
const GEMS=[['January','Garnet','#8e2238'],['February','Amethyst','#8258ad'],['March','Aquamarine','#82c6d2'],['April','Diamond','#dde9ee'],['May','Emerald','#23835a'],['June','Pearl','#efe6d8'],['July','Ruby','#c22448'],['August','Peridot','#9cbf4b'],['September','Sapphire','#2f55a4'],['October','Opal','#cfdfe0'],['November','Citrine','#e0a53a'],['December','Turquoise','#37a6a0']];
let fkOf=b=>b.fl&&BLOOM[b.fl.k]?b.fl.k:species(b),palOf=b=>b.fl&&PALS[b.fl.c]?{a:PALS[b.fl.c][1],z:PALS[b.fl.c][2]}:null;
function vaseSVG(c,x=1){return`<g transform="scale(${x})"><path d="M-13-58C-13-44-27-36-27-14C-27 3-17 10 0 10S27 3 27-14C27-36 13-44 13-58Z" fill="${c}" opacity=".72" stroke="${hexMix(c,'#ffffff',.45)}" stroke-width="1.4"/><path d="M-16-18C-16-6-9-4-9 4" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-58" rx="13" ry="3.2" fill="${hexMix(c,'#ffffff',.35)}" opacity=".85"/></g>`}
function headSVG(kind,o,g,pal){const B={...BLOOM[kind],...(pal||{})};
 if(kind==='swp'){let h='';const n=Math.round(2+o*5);for(let i=0;i<n;i++){const d=i%2?1:-1,y=-i*11,k=(.55+.45*o)*(1-i*.07);h+=`<g transform="translate(${d*9} ${y}) rotate(${d*16}) scale(${k.toFixed(2)})"><path class="pt" d="M0 4C-20 2-22-18-8-20C-3-21 0-17 0-14C0-17 3-21 8-20C22-18 20 2 0 4Z" fill="${hexMix(B.a,B.z,.15+i*.05)}"/><path d="M0 5C-11 4-11-8 0-9C11-8 11 4 0 5Z" fill="${B.z}"/></g>`}return`<g transform="scale(${(.5+.6*o).toFixed(2)})">${h}</g>`}
 if(kind==='lav'){let h='';const n=Math.round(5+o*16);for(let i=0;i<n;i++){const a=i*GA*Math.PI/180,y=-i*3.5;h+=`<ellipse cx="${(Math.cos(a)*(8.5-i*.27)).toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="6" fill="${hexMix(B.z,B.a,(Math.sin(a)+1)/2)}" style="opacity:${clamp(g*3).toFixed(2)}"/>`}return`<g transform="scale(${(.5+.7*o).toFixed(2)})">${h}</g>`}
 if(o<=.02)return`<g class="bud" transform="scale(${(.35+clamp(g*1.4)*.75).toFixed(2)})"><path d="M0 2C-13-4-11-26 0-36C11-26 13-4 0 2Z" fill="${B.z}"/><path d="M0 4C-15 0-15-16-9-24C-8-14-4-8 0-4C4-8 8-14 9-24C15-16 15 0 0 4Z" fill="${(STEM[kind]||STEM.rose)[0]}"/></g>`;
 let h='';/* petals placed by the golden angle, outermost first */
 for(let i=0;i<B.n;i++){const u=B.n>13?i/B.n:(i%2)*.2,k=(B.n>13?1-u*.72:1-u)*(.45+.55*o),op=clamp(o*1.7-(1-u)*.5),s=k*(.4+.6*op);h+=`<g transform="rotate(${(B.n>13?i*GA:i*360/B.n).toFixed(1)}) scale(${(s*(.55+.45*o)).toFixed(3)} ${s.toFixed(3)})"><path class="pt" style="animation-delay:-${(i%9)*.6}s" d="${B.p}" fill="${hexMix(B.a,B.z,B.n>13?u:u*2)}"/></g>`}
 for(let i=0;i<B.seed;i++){const r=(B.seed>50?1.85:B.seed>20?1.55:1.6)*Math.sqrt(i+.5)*(.5+.5*o),a=i*GA*Math.PI/180;h+=`<circle cx="${(r*Math.cos(a)).toFixed(1)}" cy="${(r*Math.sin(a)).toFixed(1)}" r="1.5" fill="${kind==='ivy'?(i<14?'#3b2f55':'#e9d9a0'):kind==='herb'?(i<40?'#5d3d22':'#8a5b2b'):'#c99636'}"/>`}
 return`<g transform="scale(${(.45+.75*o).toFixed(2)})">${h}</g>`}
function bigFlower(b,g){const kind=fkOf(b),N=8,H=46+196*smooth(.12+g*.88),L=H/N,o=smooth((g-.38)/.57),[c1,c2]=STEM[kind]||STEM.rose,amp=(.55+.55*g).toFixed(2),now=performance.now()/1000;
 const dl=i=>`animation-delay:${(-((now+i*.35)%6.4)).toFixed(2)}s`;
 let s=`<g class="hd0" style="${dl(N)}">${headSVG(kind,o,g,palOf(b))}</g>`;
 for(let i=N-1;i>=0;i--){const k=smooth((g*1.25-i*.11+.12)/.22),dir=i%2?1:-1,w=5.2-i*.3,lf=i>0&&i<N-1&&k>.02?`<g transform="translate(0 ${(-L*.5).toFixed(1)}) scale(${(dir*k*(1.08-i*.07)).toFixed(3)} ${(k*(1.08-i*.07)).toFixed(3)})"><path class="lf" style="${dl(i)}" d="${GLEAF[kind]||GLEAF.def}" fill="${i%3?c1:c2}"/></g>`:'';
  s=`<g class="sg"><g class="sw" style="--a:${(amp*(.6+i*.16)).toFixed(2)}deg;${dl(i)}">${lf}<path d="M0 1.5V${(-L-1.5).toFixed(1)}" stroke="${c1}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/><g transform="translate(0 ${(-L).toFixed(1)})">${s}</g></g></g>`}
 const mins=todayMins(),blades=Math.min(13,2+Math.floor(mins/10)),dz=Math.min(8,Math.floor(mins/5));let gr='';
 for(let i=0;i<blades;i++){const x=((i*GA)%150)-75,h=14+(i*13)%20;gr+=`<path class="gb" style="${dl(i%5)}" d="M${x.toFixed(0)} 4q${i%2?5:-5} ${-h/2} ${i%2?2:-2} ${-h}" stroke="${i%2?c1:c2}" stroke-width="2" fill="none" stroke-linecap="round"/>`}
 for(let i=0;i<dz;i++){const x=((i+2)*GA%180)-90,h=16+(i*11)%16;gr+=`<g transform="translate(${x.toFixed(0)} 4)"><g class="gb" style="${dl(i%6)}"><path d="M0 0V${-h}" stroke="${c2}" stroke-width="1.6"/><g transform="translate(0 ${-h})">${[0,60,120,180,240,300].map(a=>`<ellipse cy="-4" rx="2.2" ry="4" fill="var(--daisy)" transform="rotate(${a})"/>`).join('')}<circle r="2.2" fill="#e0ad45"/></g></g></g>`}
 return`<svg class="flw" viewBox="-130 -322 260 340" role="img" aria-label="${esc(b.title)}, ${Math.round(g*100)}% grown">${gr}${b.fl&&GEMS[b.fl.v]?`${s}${vaseSVG(GEMS[b.fl.v][2])}`:`${s}<ellipse cx="0" cy="6" rx="30" ry="7" fill="var(--soil)"/>`}</svg>`}
const todayMins=()=>{const d=todayISO(),e=dayOf(d)||{},a=S.sess.filter(x=>x.d===d),live=Math.round((unionMs(a.flatMap(x=>[...x.segs,...(x.on?[[x.on,Date.now()]]:[])]))-unionMs(a.filter(x=>x.done).flatMap(x=>x.segs)))/6e4);return num(e.m)+Math.max(0,live)};
function growth(b){if(isRead(b))return 1;const live=sLive().filter(x=>x.book===b.id),lm=unionMs(live.flatMap(x=>[...x.segs,...(x.on?[[x.on,Date.now()]]:[])]))/6e4,est=num(b.hours)*60||num(b.pages)*1.7||480,p=prog(b),t=((tmTotals().get(b.id)||0)+lm)/est;return clamp(p?Math.min(Math.max(.97,p),p+lm/est):Math.min(.92,t),.05,1)}

/* ---------- home ---------- */
const gBooks=()=>{const L=S.books.filter(b=>b.status==='currently reading'),lv=sLive().map(x=>x.book);return[...L,...S.books.filter(b=>lv.includes(b.id)&&!L.includes(b))]};
function gCur(){const L=gBooks();return L.find(b=>b.id===gIx)||L.find(b=>(sMine()||{}).book===b.id)||L[0]}
const IC={brush:'<path d="M14 5l5 5-8 8c-2 2-5 2-7 1 2-1 1-3 3-5l7-9Z"/><path d="M12 8l4 4"/>',sky:'<path d="M19 15A8 8 0 1 1 10 4a6.500 6.500 0 0 0 9 11Z"/><path d="M17 3v4M15 5h4"/>',home:'<path d="M12 21v-9M12 16c-4 0-6-2-6-5 4 0 6 2 6 5ZM12 14c0-3 2-5 6-5 0 4-2 5-6 5Z"/><circle cx="12" cy="6" r="3"/>',tbr:'<path d="M12 3c5 4 6 9 0 18C6 12 7 7 12 3Z"/><path d="M12 8v8"/>',club:'<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1ZM12 6v13"/>',more:'<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>',read:'<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1ZM12 6v13"/>',listen:'<path d="M4 15v-2a8 8 0 0 1 16 0v2"/><path d="M4 15h3v5H5.500a1.500 1.500 0 0 1-1.500-1.500ZM20 15h-3v5h1.500a1.500 1.500 0 0 0 1.500-1.500Z"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
function mini(b,H=120){const k=fkOf(b),[c1,c2]=STEM[k]||STEM.rose,l=GLEAF[k]||GLEAF.def;return`<path d="M0 0Q3 ${-H/2} 0 ${-H}" stroke="${c1}" stroke-width="4" fill="none" stroke-linecap="round"/>${[.28,.46,.64].map((t,i)=>`<path transform="translate(0 ${(-H*t).toFixed(0)}) scale(${i%2?-.6:.6} .6)" d="${l}" fill="${i%2?c2:c1}"/>`).join('')}<g transform="translate(0 ${-H})">${headSVG(k,1,1,palOf(b))}</g>`}
function meadow(){const L=YB().filter(isRead).slice(-13);let h='';L.forEach((b,i)=>{const f=(i+1)*(PHI-1)%1,left=i%2?59+f*37:4+f*37,H=95+(i*29)%48,y=(i%3)*11;h+=`<button class="sp mp" data-id="${esc(b.id)}" aria-label="${esc(b.title)}" style="left:${left.toFixed(1)}%;bottom:${8+y}px;z-index:${3-i%3};--d:-${(i*1.7%6).toFixed(1)}s"><svg viewBox="-60 ${-H-60} 120 ${H+62}" style="height:${((H+62)*.6).toFixed(0)}px;width:72px">${mini(b,H)}</svg></button>`});return h}
function weekDots(){const d=new Date(),st=new Date(d.getFullYear(),d.getMonth(),d.getDate()-d.getDay());return`<div class="wk7" aria-hidden="true">${[0,1,2,3,4,5,6].map(i=>{const x=isoOf(new Date(st.getFullYear(),st.getMonth(),st.getDate()+i)),e=dayOf(x),y=e&&(num(e.m)||num(e.p));return`<span class="${y?'y':''}${x===todayISO()?' t':''}"><i></i>${'SMTWTFS'[i]}</span>`}).join('')}</div>`}
function ctrlHTML(b){const mine=sMine(),m=mine&&mine.book===b.id?mine:null,others=sLive().filter(x=>x!==m),both=m&&m.on&&others.some(x=>x.on&&x.book===b.id&&x.kind!==m.kind);
 return`${m?`<div class="clk${m.on?'':' off'}"><span data-sc="${m.id}" role="timer">${tmClock(sMs(m))}</span><small>${both?'Reading and listening':m.on?sWord(m):'Paused'}</small></div><div class="two"><button class="btn big" data-gs="${m.on?'pause':'resume'}">${m.on?'Pause':'Resume'}</button><button class="btn p big" data-gs="done" data-id="${m.id}">Done</button></div>`
  :`<div class="two"><button class="btn p big" data-gs="read">${ic('read')}Read</button><button class="btn p big lis" data-gs="listen">${ic('listen')}Listen</button></div>`}
 ${others.map(x=>`<button class="oth" data-gs="done" data-id="${x.id}" aria-label="${sWord(x)} on ${esc(x.dn)}. Tap to finish it."><i class="${x.on?'lv':''}"></i>${x.on?sWord(x):'Paused'} on ${x.dev===DEV?'this device':esc(x.dn)}${x.book!==b.id?' · '+esc(tmName(x.book)):''} <span data-sc="${x.id}">${tmClock(sMs(x))}</span></button>`).join('')}`}
V.home=function(){const L=gBooks(),b=gCur(),[st]=waterStreaks(),eve=isEve();
 const air=stageAir(st,eve);
 const stage=`<div class="stage" id="stage">${stageBack(eve)}${air}<svg class="hill" viewBox="0 0 1000 130" preserveAspectRatio="none" aria-hidden="true"><path class="h2" d="M0 60Q240 6 520 50T1000 34V130H0Z"/><path class="h1" d="M0 92Q300 52 600 80T1000 72V130H0Z"/></svg><div class="mead">${meadow()}</div>
 ${b?`<button class="fbtn" id="fbtn" aria-label="Sway the flower">${bigFlower(b,growth(b))}</button><div class="motes${(sMine()||{}).on?' on':''}" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i style="left:${38+i*3}%;--t:${4+i%4}s;--w:-${i*.7}s"></i>`).join('')}</div>`:`<div class="fbtn">${bigFlower({title:'Your first seed',genre:['Romance']},.3)}</div>`}
 ${L.length>1?`<button class="arr l" data-gn="-1" aria-label="Previous book">‹</button><button class="arr r" data-gn="1" aria-label="Next book">›</button>`:''}<div class="tools">${b?`<button data-st="open" aria-label="Change this flower and the background">${ic('brush')}</button>`:''}</div>${stageFront()}</div>`;
 const hi=S.name?`${esc(S.name)}’s garden`:'Reading garden';
 return`<div class="home"><div class="hm-top"><h1>${hi}</h1><button class="str" data-go="days" aria-label="${st} day streak">${st?`${pl(st,'day')} in bloom`:'Start a streak'}</button></div>${stage}<div class="dock" id="dock">${b?`<h2>${esc(b.title)}</h2><p class="by">${esc(b.author||'')}</p><div class="gp"><span><i style="width:${(prog(b)*100).toFixed(1)}%"></i></span><button class="pg" data-edit="book" data-id="${esc(b.id)}">${num(b.curPage)?`Page ${esc(b.curPage)}${num(b.pages)?' of '+esc(b.pages):''}`:num(b.pages)?`${esc(b.pages)} pages ahead`:'Add your page'}</button></div><div id="ctrl">${ctrlHTML(b)}</div>`
 :`<h2>${S.tbr.length?'Ready to plant something?':'A garden starts with one book'}</h2><p class="by">${S.tbr.length?'Pick a seed and your first flower begins.':'Add a book, or bring everything over from your old tracker.'}</p><div class="two">${S.tbr.length?'<button class="btn p big" data-go="tbr">Pick a seed</button>':'<button class="btn p big" data-new="book">Add a book</button><button class="btn big" data-go="import">Bring my books</button>'}</div>`}${!S.name&&!S.books.length&&!S.tbr.length?'<label class="hello">What should we call you?<input class="in" id="gname" maxlength="30" placeholder="First name" autocomplete="given-name"></label>':''}
 <div class="hm-ft">${weekDots()}<span>${todayMins()?`<b>${todayMins()}</b> min today`:'Nothing yet today'}</span></div></div></div>`};

/* ---------- more ---------- */
const MOREG=[['Your reading',[['journal','Journal','The Creative Act, or any book'],['log','Books','Your bench and every book'],['days','Reading diary','Time, pages and streaks'],['quotes','Quotes','Lines worth keeping'],['series','Series','Where you left off']]],['Look back',[['bouquet','Bouquets','Each month, tied with ribbon'],['press','Pressed flowers','Share a book you loved'],['stats','Your year','The story so far'],['month','Months','Each month at a glance'],['harvest','Harvest','Your garden, all grown'],['prompts','Prompts','Twelve little challenges']]],['Helpful things',[['marks','Highlights','What each color means'],['settings','Settings','Goal, sync and look'],['hands','Hands-free','Let Kindle start the timer'],['help','Help','How it all works']]]];
V.more=()=>`<h1 class="vt">More</h1>${MOREG.map(([h,L])=>`<h2 class="mh">${h}</h2><div class="mg">${L.map(([k,n,d])=>`<a href="#${k}"><b>${n}</b><span>${d}</span></a>`).join('')}</div>`).join('')}<p class="note" style="text-align:center;margin-top:22px">${esc(stat.textContent)}</p>`;
TABS.unshift(['home','Garden'],['more','More'],['import','Bring my books'],['bouquet','Bouquets'],['press','Pressed flowers'],['hands','Hands-free'],['friends','Friends'],['journal','Journal'],['cycle','Cycle']);
TABS.find(t=>t[0]==='days')[1]='Reading diary';
const NAV=[['home','Garden',['home']],['tbr','Seeds',['tbr']],['club','Book club',['club','cal','clubnight','friends']],['sky','Night',['sky','cycle','chart','cards','school']],['more','More',[]]];
V.import=()=>`<section class="panel"><h2>From Goodreads</h2><p>In Goodreads on a computer, choose My Books, then Import and export, then Export library. Pick that file here.</p><input class="in" type="file" id="gr" accept=".csv,text/csv" aria-label="Goodreads file"><p class="note" id="grmsg" aria-live="polite"></p></section><section class="panel" style="margin-top:14px"><h2>From the old tracker</h2><ol><li>Open the old reading tracker in Claude.</li><li>Go to <b>Settings</b> and tap <b>Copy backup</b>.</li><li>Come back here, paste it below, and tap <b>Bring them in</b>.</li></ol><input class="in" type="file" id="rfile" accept=".txt,.json,text/plain,application/json" aria-label="Or choose a backup file" style="margin-bottom:8px"><textarea class="in" id="restore" rows="5" placeholder="Paste here" aria-label="Paste your backup"></textarea><div class="row" style="margin:10px 0 0"><button class="btn p" id="domerge">Bring them in</button></div><p class="note" id="resmsg" role="status"></p></section>`;
appPanel=()=>`<section class="panel"><h2>Garden</h2><div class="f"><label for="gname">Whose garden is this?</label><input class="in" id="gname" maxlength="30" value="${esc(S.name||'')}" placeholder="First name"></div>${Cloud.on?`<p class="note">${Cloud.user?'Signed in. Phone, iPad and computer share this garden.':'Sign in to sync your devices.'}</p><button class="btn" id="${Cloud.user?'gout':'gsin'}">${Cloud.user?'Sign out':'Sign in'}</button>`:'<p class="note">Saved on this device only. Syncing isn’t set up yet.</p>'}${Cloud.ios&&!Cloud.alone?'<p class="note">To install: in Safari, tap Share, then Add to Home Screen.</p>':''}</section>`;
V.help=()=>`<div class="hp"><section class="panel"><h2>How your garden grows</h2><ol><li><b>Pick a seed</b> in Seeds and tap “Plant it.”</li><li>Tap <b>Read</b> or <b>Listen</b>. The flower grows while you do.</li><li>Tap <b>Done</b> and add your page if you like.</li><li>Finish the book and it <b>blooms</b> in your meadow for good.</li></ol></section><section class="panel"><h2>Questions</h2>${[['Can I read on my iPad and listen on my phone?','Yes. Tap Read on the iPad and Listen on the phone. Both show on every device. Time spent doing both at once counts once toward your day, and your diary notes it as reading and listening together.'],['Do I have to keep the app open?','No. The timer works from the clock, so you can switch to Kindle or Audible. Just come back and tap Done.'],['I forgot to stop the timer.','Tap Done and change the minutes before saving. You can also finish another device’s timer by tapping it.'],['What do the plants mean?','Genre picks the flower, and the brush on the garden lets you change it. Pages and time open it. Each 5 minutes today adds a daisy, and your streak fills the vines with leaves and blossoms and calls in purple martins, from late February through summer, when they’re really here.'],['What if I’m offline?','Keep going. Everything saves on the device and syncs when you’re back.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section></div>`;
/* free book details from Open Library, so no Claude is used */
fillIn=async function(){const F=E.F,ed=E,say=m=>{E.msg=m;const x=$('#fillmsg');if(x)x.textContent=m};if(!String(F.title||'').trim()){say('Type a title first.');return}say('Looking it up…');
 try{const q=new URLSearchParams({title:F.title,limit:'5',fields:'title,author_name,number_of_pages_median,first_publish_year,publisher'});if(F.author)q.set('author',F.author);
  const r=await fetch('https://openlibrary.org/search.json?'+q,{referrerPolicy:'no-referrer'});if(!r.ok)throw 0;const d=((await r.json()).docs||[])[0];if(E!==ed)return;if(!d){say('No match found. You can fill it in by hand.');return}
  let n=0;const put=(k,v)=>{if(v&&blank(F[k])){F[k]=v;n++}};put('author',(d.author_name||[])[0]);put('pages',d.number_of_pages_median);if(E.type==='book')put('pubYear',d.first_publish_year);
  E.msg=n?`Filled in ${pl(n,'detail')} from Open Library (“${d.title}”). Check before saving.`:'Nothing new to add.'}catch(e){if(E!==ed)return;E.msg='Couldn’t look that up right now.'}
 const y=$('#sheet').scrollTop;drawEd();$('#sheet').scrollTop=y};

/* ---------- drawing ---------- */
const subNav=(l,L,r)=>`<nav class="subs" aria-label="${l}">${L.map(([k,n])=>`<a href="#${k}"${k===r?' aria-current="page"':''}>${n}</a>`).join('')}</nav>`;
route=function(){const h=location.hash.slice(1).replace('glance','month');return V[h]?h:'home'};
render=function(){
 header();const r=route(),nv=NAV.find(n=>n[2].includes(r))||NAV[4];document.body.dataset.r=r;
 $('#tabs').innerHTML=NAV.map(n=>`<a href="#${n[0]}"${n===nv?' aria-current="page"':''}>${ic(n[0])}<span>${n[1]}</span></a>`).join('');
 const sl=($('#view .tiles')||{}).scrollTop||0,name=(TABS.find(t=>t[0]===r)||[])[1]||'';
 const sub=r==='home'||r==='more'?'':NAV[2][2].includes(r)?subNav('Book club',[['club','Picks'],['clubnight','Club night'],['friends','Friends']],r):NAV[3][2].includes(r)?subNav('Night',[['sky','Tonight'],['cycle','Cycle'],['chart','Chart'],['cards','Cards'],['school','School']],r):r==='tbr'?'':`<a class="back" href="#more">‹ More</a><h1 class="vt">${name}</h1>`;
 $('#view').innerHTML=sub+(NOWY>2027&&['stats','month','harvest','prompts'].includes(r)?`<div class="row"><label class="note" for="yrsel">Year</label><select class="in" id="yrsel" style="width:auto">${Array.from({length:NOWY-2026},(_,i)=>`<option${NOWY-i===YR?' selected':''}>${NOWY-i}</option>`).join('')}</select></div>`:'')+V[r]();
 if(r==='tbr'){const sd=$('.seed'),f=sd&&sd.querySelector('.sd-f');if(f){const d=document.createElement('details'),n=[pickF.g,pickF.l,pickF.s,pickF.fm,pickF.own,pickF.wheel].filter(Boolean).length;d.className='pickf';d.id='pickf';d.open=!!gPick;d.innerHTML=`<summary>Narrow it down${n?` (${n})`:''}</summary>`;const h=sd.querySelector('.how'),c=sd.querySelector('.sd-card');d.append(f);if(h)d.append(h);c.before(d);c.after(sd.querySelector('#spin').parentNode);sd.append(d)}drawSeeds()}if(r!==lastR){lastR=r;$('#view').classList.remove('in2');void $('#view').offsetWidth;$('#view').classList.add('in2')}
 if(cumRO){cumRO.disconnect();cumRO=null}const sv=$('#cum');if(sv){cumRO=new ResizeObserver(drawCum);cumRO.observe(sv)}
 vines();afterDraw(r);gKey=r==='home'?gState():'';gChip()};
let gPick=false;document.addEventListener('toggle',e=>{if(e.target.id==='pickf')gPick=e.target.open},true);
/* what would change the picture on the home screen */
const gState=()=>{const b=gCur();return b?b.id+Math.round(growth(b)*150)+'|'+Math.floor(todayMins()/5):'-'};
const cState=()=>S.sess.map(x=>x.done?'':x.id+!!x.on+x.book).join();let cLast='';
function gChip(){const h=$('#tmchip'),x=sMine();if(!h)return;h.classList.toggle('show',!!x&&route()!=='home');if(x){h.href='#home';h.textContent=`${x.on?sWord(x):'Paused'} ${tmClock(sMs(x))}`}}
function gTick(){document.querySelectorAll('[data-sc]').forEach(n=>{const x=S.sess.find(s=>s.id===n.dataset.sc);if(x)n.textContent=tmClock(sMs(x))});gChip();
 if(route()!=='home')return;const b=gCur(),f=$('#fbtn');if(!b||!f)return;
 const k=gState();if(k!==gKey){gKey=k;f.innerHTML=bigFlower(b,growth(b))}
 const c=cState();if(c!==cLast){cLast=c;const x=$('#ctrl');if(x)x.innerHTML=ctrlHTML(b);const m=$('.motes');if(m)m.classList.toggle('on',!!(sMine()||{}).on)}}
setInterval(gTick,1000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){eveApply();gTick()}});
function petals(){const s=$('#stage'),b=gCur();if(!s||!b)return;const fx=(S.look||{}).tx||'petals',c=(palOf(b)||BLOOM[fkOf(b)]).a;if(fx==='butterflies'){flutter();return}for(let i=0;i<(fx==='petals'?9:21);i++){const p=document.createElement('i');p.className='petal '+fx;p.style.cssText=`left:${46+i}%;top:${30+(i*13)%22}%;background:${fx==='petals'?c:'#e8bd4f'};--x:${((i*GA)%220-110).toFixed(0)}px;--r:${i*80}deg;animation-duration:${2.2+i%4*.4}s`;p.onanimationend=()=>p.remove();s.append(p)}}
let gust=0;function wind(v){const s=$('#stage');if(!s)return;s.style.setProperty('--g',clamp(v,-5,5).toFixed(2)+'deg');clearTimeout(gust);gust=setTimeout(()=>s.style.setProperty('--g','0deg'),160)}
let gx0=null;document.addEventListener('pointerdown',e=>{gx0=e.target.closest('#stage')?[e.clientX,e.clientY]:null});
document.addEventListener('pointermove',e=>{if(e.target.closest&&e.target.closest('#stage')&&Math.abs(e.movementX)>2)wind(e.movementX*.35)});
document.addEventListener('pointerup',e=>{if(!gx0)return;const dx=e.clientX-gx0[0],dy=e.clientY-gx0[1];gx0=null;if(Math.abs(dx)>60&&Math.abs(dy)<70)gMove(dx<0?1:-1)});
function gMove(n){const L=gBooks();if(L.length<2)return;gIx=L[(L.indexOf(gCur())+n+L.length)%L.length].id;render()}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='fbtn'){wind(4.5);petals()}if(t.dataset.gn)gMove(+t.dataset.gn);
 if(t.dataset.go)location.hash=t.dataset.go;
 if(t.dataset.gs){const a=t.dataset.gs,b=gCur(),m=sMine();if(a==='read'||a==='listen')b&&sStart(a,b.id);else if(a==='done'){sFinish(t.dataset.id,'open');gTick();return}else if(m&&a==='pause'){sBank(m);save('sess')}else if(m&&a==='resume'){m.on=Date.now();save('sess')}cLast='';gTick();wind(3)}
 if(t.dataset.gx){const id=gFin;if(t.dataset.gx==='save')sFinish(id);else if(t.dataset.gx==='back'){const x=S.sess.find(s=>s.id===id);if(x){x.on=Date.now();save('sess')}finClose();cLast='';gTick()}else if(gDel)sDrop(id);else{gDel=true;t.textContent='Tap again to discard'}}
 if(t.id==='gsin')Cloud.signIn();
 if(t.id==='gout'){if(t.dataset.sure!==undefined){Cloud.signOut();return}push().then(()=>{t.dataset.sure='';t.textContent=dirty.size?'Not everything has synced. Sign out anyway?':'Tap again to sign out'})}});
document.addEventListener('input',e=>{if(e.target.id==='gname'){S.name=e.target.value.trim().slice(0,30);save('meta')}});
document.addEventListener('change',e=>{if(e.target.id==='evs')render()});
$('#gfin').addEventListener('click',e=>{if(e.target.id==='gfin'){const x=S.sess.find(s=>s.id===gFin);if(x&&!x.done){save('sess')}finClose();cLast='';gTick()}});
normDays();

/* ========== backgrounds, wildlife, and the flower studio ========== */
const BGS=[['garden','Garden'],['celestial','Observatory'],['ozark','Ozark sunrise'],['rain','Rainy greenhouse'],['meadow','Wildflower meadow']];
const lookOf=()=>S.look||{},bgOf=()=>BGS.some(b=>b[0]===lookOf().bg)?lookOf().bg:'garden';
function setLook(k,v){S.look={...lookOf(),[k]:v};save('meta')}
const FIB=[3,5,8,13,21,34],martins=st=>FIB.filter(n=>st>=n).length;
/* Round 16: purple martins keep their real Arkansas calendar. Winter: gone, snow on the house. Mid-February: a scout.
   March to July: the colony, gliding low at dusk. Late July and August: they gather, then leave. */
const martinSeason=d=>{try{const o=sessionStorage.getItem('rg16-ms');if(o)return o}catch(e){}d=d||new Date();const md=(d.getMonth()+1)*100+d.getDate();return md<215||md>=1201?'winter':md<305?'scout':md<721?'colony':md<816?'gather':md<901?'leave':'gone'};
const martinsFlying=(st,eve)=>{const se=martinSeason(),n=martins(st);return se==='colony'?Math.max(n,eve?2:0):se==='gather'?Math.max(n,eve?3:1):se==='leave'?Math.min(n,2):0};
function moonDeg(d=new Date()){try{return Astronomy.MoonPhase(d)}catch(e){return 135}}
/* the real moon: deg 0 new, 90 first quarter, 180 full */
function moonSVG(deg,cls=''){const w=Math.cos(deg*Math.PI/180),wax=deg<180,rx=Math.abs(w)*46,lit=`M50 4A46 46 0 0 ${wax?1:0} 50 96A${rx.toFixed(1)} 46 0 0 ${(w>0)===wax?0:1} 50 4Z`;
 return`<svg class="moon ${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#3a4560" opacity=".55"/><path d="${lit}" fill="#f6ebc8"/><g fill="#d8c796" opacity=".35"><circle cx="36" cy="38" r="8"/><circle cx="60" cy="58" r="11"/><circle cx="58" cy="28" r="5"/></g><circle cx="50" cy="50" r="46" fill="none" stroke="#f6ebc8" stroke-opacity=".35"/></svg>`}
/* stars laid out by the golden angle */
function starField(n=89,W=100,H=100){let h='';for(let i=0;i<n;i++){const r=Math.sqrt((i+.5)/n)*.72,a=i*GA*Math.PI/180;h+=`<circle class="tw" style="animation-delay:-${(i*.7%5).toFixed(1)}s" cx="${(W/2+Math.cos(a)*r*W).toFixed(1)}" cy="${(H/2+Math.sin(a)*r*H).toFixed(1)}" r="${i%13===0?.5:i%5===0?.32:.2}"/>`}return h}
function stageBack(eve){const bg=bgOf(),moon=`<div class="sky-moon">${moonSVG(moonDeg())}</div>`,sun='<div class="orb"></div>';
 if(bg==='celestial'){const cx=618,cy=382;return`<svg class="bgs" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="var(--star)">${starField(89)}</g></svg><svg class="bgs" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="rings" fill="none" stroke="var(--gold)" style="transform-origin:${cx}px ${cy}px">${[377,233,144].map((r,i)=>`<circle cx="${cx}" cy="${cy}" r="${r}" stroke-width="1.400" opacity="${.3+i*.12}"${i===1?' stroke-dasharray="3 13"':''}/><circle cx="${cx+r*Math.cos(i*2.4)}" cy="${cy+r*Math.sin(i*2.4)}" r="${6+i*2}" fill="var(--gold)" stroke="none" opacity=".8"/>`).join('')}<path d="${gSpiral(cx+377,cy,377,0,1,2.5)}" stroke-width="1.600" opacity=".55"/></g></svg>${moon}`}
 if(bg==='ozark'){const rg=(y,a,f)=>{let d=`M0 ${y}`;for(let x=0;x<=1000;x+=50)d+=`L${x} ${(y+Math.sin(x/170+f)*a+Math.sin(x/61+f*2)*a*.35).toFixed(0)}`;return d+'V1000H0Z'};return`${eve?moon:sun}<svg class="bgs" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${[[430,42,0],[520,36,1.9],[610,30,3.6],[700,24,5.2]].map(([y,a,f],i)=>`<path d="${rg(y,a,f)}" fill="var(--rg${i+1})"/>`).join('')}</svg><div class="mist"></div><div class="mist m2"></div>`}
 if(bg==='rain')return`<div class="glass" aria-hidden="true">${Array.from({length:34},(_,i)=>`<i style="left:${(i*61.8+3)%100}%;--t:${(1.1+(i%5)*.23).toFixed(2)}s;--w:-${(i*.37%2).toFixed(2)}s;height:${18+i%4*9}px"></i>`).join('')}${Array.from({length:21},(_,i)=>`<b style="left:${(i*38.2+5)%98}%;top:${(i*23.600+4)%70}%;--t:${9+i%6*2}s;--w:-${i}s"></b>`).join('')}</div><div class="lamps" aria-hidden="true"><i></i><i></i><i></i></div>`;
 if(bg==='meadow')return`${eve?moon:sun}<svg class="bgs far" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120Q250 60 520 110T1000 80V300H0Z" fill="var(--rg3)"/></svg>`;
 return eve?moon:sun}
function stageFront(){if(bgOf()!=='meadow')return'';let h='';for(let i=0;i<55;i++){const x=(i*61.8)%100*10,H=50+(i*37)%80;h+=`<path class="gr" style="animation-delay:-${(i*.43%6).toFixed(1)}s" d="M${x.toFixed(0)} 150Q${(x+(i%2?9:-9)).toFixed(0)} ${150-H/2} ${(x+(i%3-1)*15).toFixed(0)} ${150-H}" stroke="var(--gr${i%3+1})"/>${i%5===0?`<circle cx="${(x+(i%3-1)*15).toFixed(0)}" cy="${150-H}" r="5" fill="${['#e0a53a','#d9778c','#f3efe0','#8f7cc0'][i/5%4|0]}"/>`:''}`}return`<svg class="grass" viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`}
const BFLY='<svg class="bf" viewBox="-14 -12 28 24" aria-hidden="true"><path class="wl" d="M0 0C-4-11-13-11-12-3C-12 2-6 3 0 0C-7 2-9 9-4 9C-1 9 0 4 0 0Z"/><path class="wr" d="M0 0C4-11 13-11 12-3C12 2 6 3 0 0C7 2 9 9 4 9C1 9 0 4 0 0Z"/><path d="M0-5V6" stroke="#6b4a1c" stroke-width="1.400" stroke-linecap="round"/></svg>';
const MARTIN='<svg class="mrt" viewBox="-30 -30 54 60" aria-hidden="true"><g class="wg"><path d="M9-1C6-13-4-24-20-28C-11-18-9-9-7-1Z" fill="#2b2352"/><path d="M9-1C5-9-2-16-10-19C-7-12-6-6-5-1Z" fill="#5a4a96"/></g><g class="wg b"><path d="M9 1C6 13-4 24-20 28C-11 18-9 9-7 1Z" fill="#2b2352"/><path d="M9 1C5 9-2 16-10 19C-7 12-6 6-5 1Z" fill="#5a4a96"/></g><path d="M20 0C13-5 2-5-9-2L-28-8L-20 0L-28 8L-9 2C2 5 13 5 20 0Z" fill="#38306b"/><path d="M15-1.500C9-3.500 2-3.500-5-1.500C2 0 9 0 15-1.500Z" fill="#7d6cc0"/></svg>';
function stageAir(st,eve){const n=martinsFlying(st,eve);let h='';
 if(eve||bgOf()==='celestial')h+=Array.from({length:8+Math.min(10,st)},(_,i)=>`<span class="fly" style="left:${(i*61.8+7)%100}%;top:${(i*38.2+12)%78}%;--t:${4+i%4}s;--w:-${i}s"></span>`).join('');
 for(let i=0;i<3;i++)h+=`<span class="bfw" data-i="${i}" style="--t:${[34,55,42][i]}s;--w:-${[6,19,31][i]}s">${BFLY}</span>`;
 for(let i=0;i<n;i++)h+=`<span class="mtn" data-i="${i}" style="--t:${21+i*5}s;--w:-${i*6+2}s">${MARTIN}</span>`;return h}
/* butterflies ride a golden spiral, slipping out from behind things and away again */
function airPaths(){const s=$('#stage');if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;
 s.querySelectorAll('.bfw').forEach(e=>{const i=+e.dataset.i,z=Math.min(W,H)*[.46,.36,.3][i],cx=W*[.618,.382,.56][i],cy=H*[.4,.55,.24][i],rot=i*2.4,d=i%2?-1:1;e.style.offsetPath=`path("${gSpiral(cx+Math.cos(rot)*z,cy+Math.sin(rot)*z,z,rot,d,2.6)}")`});
 const lo=isEve();s.querySelectorAll('.mtn').forEach(e=>{const i=+e.dataset.i,f=i%2,y=H*(lo?.5+.05*(i%4):.16+.07*(i%4)),X=v=>(f?W-v:v).toFixed(0);e.style.offsetPath=`path("M${X(-60)} ${y.toFixed(0)}C${X(W*.2)} ${(y-H*.14).toFixed(0)} ${X(W*.3)} ${(y+H*.3).toFixed(0)} ${X(W*.5)} ${(y+H*.2).toFixed(0)}S${X(W*.62)} ${(y-H*.16).toFixed(0)} ${X(W*.76)} ${(y+H*.02).toFixed(0)}S${X(W*.95)} ${(y+H*.06).toFixed(0)} ${X(W+70)} ${(y-H*.1).toFixed(0)}")`})}
window.addEventListener('resize',()=>requestAnimationFrame(airPaths));
function flutter(){const s=$('#stage');if(!s)return;for(let i=0;i<8;i++){const p=document.createElement('span');p.className='bfb';p.innerHTML=BFLY;const a=i*GA*Math.PI/180;p.style.cssText=`--x:${(Math.cos(a)*170).toFixed(0)}px;--y:${(-60-Math.abs(Math.sin(a))*190).toFixed(0)}px;animation-delay:${i*.09}s`;p.onanimationend=e=>{if(e.target===p)p.remove()};s.append(p)}}
function afterDraw(r){const h=document.documentElement;h.toggleAttribute('data-cel',['sky','chart','cards','school'].includes(r));document.body.dataset.bg=r==='home'?bgOf():'';document.body.dataset.mv=lookOf().mv||'gentle';
 let c=$('#celes');if(!c){c=document.createElement('div');c.id='celes';c.setAttribute('aria-hidden','true');c.innerHTML=`<svg viewBox="0 0 100 162" preserveAspectRatio="xMidYMid slice"><g fill="#f3dfa6">${starField(144,100,162)}</g><path d="${gSpiral(96,60,58,0,1,2.6)}" fill="none" stroke="#d9b66a" stroke-width=".25" opacity=".5"/><path d="M14 22L24 15L36 19L44 30L58 33M44 30L40 42M70 112L80 120L78 133L90 138M80 120L92 116" fill="none" stroke="#d9b66a" stroke-width=".18" opacity=".55"/>${[[14,22],[24,15],[36,19],[44,30],[58,33],[40,42],[70,112],[80,120],[78,133],[90,138],[92,116]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".7" fill="#f6e6b4"/>`).join('')}</svg>`;document.body.prepend(c)}
 if(r==='home')airPaths();const x=$('#tbrmartin');void x}
/* ---------- flower studio ---------- */
const layer=id=>{let x=document.getElementById(id);if(!x){x=document.createElement('div');x.id=id;x.className='layer';x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.addEventListener('click',e=>{if(e.target===x)x.classList.remove('on')});document.body.append(x)}return x};
let stTab='flower';
function studio(){const b=gCur(),x=layer('studio');if(!b)return;const F=b.fl||{},L=lookOf(),k=fkOf(b),y=x.querySelector('.gc'),top=y?y.scrollTop:0,[st]=waterStreaks(),nx=FIB.find(n=>n>st);
 const chip=(a,v,l,on)=>`<button class="chip" data-st="${a}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
 x.innerHTML=`<div class="gc st" aria-labelledby="sth"><h2 id="sth">${stTab==='flower'?esc(b.title):'Your garden'}</h2><div class="chips stt">${chip('tab','flower','This flower',stTab==='flower')}${chip('tab','garden','The garden',stTab==='garden')}</div>
 ${stTab==='flower'?`<div class="stp">${bigFlower({...b,fl:F},.97)}</div><h3>Flower</h3><div class="chips">${chip('k','','By genre',!F.k)}${Object.entries(FK).map(([i,n])=>chip('k',i,n,F.k===i)).join('')}</div>
 <h3>Petals</h3><div class="sws">${[['Natural',BLOOM[k].a,BLOOM[k].z],...PALS].map(([n,a,z],i)=>`<button data-st="c" data-v="${i-1}" aria-pressed="${i?F.c===i-1:F.c==null}" aria-label="${n}" title="${n}" style="background:linear-gradient(135deg,${a},${z})"></button>`).join('')}</div>
 <h3>Birthstone vase</h3><div class="sws gem"><button data-st="v" data-v="" aria-pressed="${F.v==null}" aria-label="No vase">✕</button>${GEMS.map(([m,n,c],i)=>`<button data-st="v" data-v="${i}" aria-pressed="${F.v===i}" aria-label="${n}, ${m}" title="${n}, ${m}" style="background:radial-gradient(circle at 34% 28%,${hexMix(c,'#ffffff',.65)},${c} 62%)"></button>`).join('')}</div><p class="note">${GEMS[F.v]?`${GEMS[F.v][1]}, for ${GEMS[F.v][0]}`:'Growing in the ground'}</p>`
 :`<h3>Background</h3><div class="bgp">${BGS.map(([i,n])=>`<button data-st="bg" data-v="${i}" class="p-${i}" aria-pressed="${bgOf()===i}"><span>${n}</span></button>`).join('')}</div><h3>How flowers move</h3><div class="chips">${[['still','Still'],['gentle','Gentle breeze'],['dance','Dancing']].map(([i,n])=>chip('mv',i,n,(L.mv||'gentle')===i)).join('')}</div><h3>When you touch one</h3><div class="chips">${[['petals','Petals'],['sparkles','Sparkles'],['pollen','Golden pollen'],['butterflies','Butterflies']].map(([i,n])=>chip('tx',i,n,(L.tx||'petals')===i)).join('')}</div><h3>Purple martins</h3><p class="note">${martins(st)?`${pl(martins(st),'martin')} ${martins(st)===1?'has':'have'} found your garden.`:'None yet.'} ${nx?`The next arrives on day ${nx} of a streak.`:'The whole colony is here.'} ${['winter','gone'].includes(martinSeason())?'Right now they’re wintering in South America, and they come back to the martin house in late February.':martinSeason()==='scout'?'A scout is on the martin house porch, and the colony follows in March.':''}</p>`}
 <button class="btn p" data-st="close">Done</button></div>`;x.classList.add('on');if(top)x.querySelector('.gc').scrollTop=top}
document.addEventListener('click',e=>{const t=e.target.closest('[data-st]');if(!t)return;const a=t.dataset.st,v=t.dataset.v,b=gCur();
 if(a==='close'){layer('studio').classList.remove('on');render();return}
 if(a==='tab')stTab=v;else if(a==='bg'||a==='mv'||a==='tx'){setLook(a,v);afterDraw(route())}
 else if(b&&(a==='k'||a==='c'||a==='v')){const f={...(b.fl||{})};if(a==='k'){if(v)f.k=v;else delete f.k}else if(v===''||+v<0)delete f[a];else f[a]=+v;b.fl=f;save('books')}
 studio()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.layer.on').forEach(x=>x.classList.remove('on'))});

/* ========== NIGHT: real sky, chart, cards and the night school ========== */
const SG=[
['Aries','♈','fire','starts before the kettle boils'],['Taurus','♉','earth','takes its time and keeps what is lovely'],['Gemini','♊','air','asks one more question'],['Cancer','♋','water','remembers everything and guards the door'],['Leo','♌','fire','warms the whole room'],['Virgo','♍','earth','notices the small repair'],['Libra','♎','air','looks for the balance in things'],['Scorpio','♏','water','goes all the way down'],['Sagittarius','♐','fire','follows the horizon'],['Capricorn','♑','earth','climbs patiently'],['Aquarius','♒','air','sees the pattern nobody asked about'],['Pisces','♓','water','dreams with the door open']].map(([n,g,e,s])=>({n,g:g+'︎',e,s}));
const PL=[['Sun','☉','the steady light at your center'],['Moon','☽','your inner weather, and what soothes you'],['Mercury','☿','how you think, talk and read'],['Venus','♀','what you find beautiful, and how you love'],['Mars','♂','how you go after things'],['Jupiter','♃','where life tends to open up'],['Saturn','♄','where patience pays you back'],['Uranus','♅','where you refuse to be ordinary'],['Neptune','♆','where you dream'],['Pluto','♇','where you change completely']].map(([n,g,r])=>({n,g:g+'︎',r}));
const norm=x=>((x%360)+360)%360,sgOf=l=>Math.floor(norm(l)/30);
function lonOf(p,d){const t=Astronomy.MakeTime(d);if(p==='Sun')return Astronomy.SunPosition(t).elon;if(p==='Moon')return Astronomy.EclipticGeoMoon(t).lon;return Astronomy.Ecliptic(Astronomy.GeoVector(p,t,true)).elon}
function ascOf(d,lat,lon){const T=(d-Date.UTC(2000,0,1,12))/864e5/36525,e=(23.439291-.0130042*T)*Math.PI/180,th=norm(Astronomy.SiderealTime(d)*15+lon)*Math.PI/180,f=lat*Math.PI/180;return norm(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(f)*Math.sin(e)))*180/Math.PI)}
/* a local clock time in any time zone, as a real moment */
function zoned(date,time,tz){const[y,m,d]=date.split('-').map(Number),[h,n]=(time||'12:00').split(':').map(Number),want=Date.UTC(y,m-1,d,h,n);let t=want;for(let i=0;i<3;i++){const p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(new Date(t)).forEach(x=>p[x.type]=+x.value);t+=want-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)}return new Date(t)}
let natC=null,natK='';
function natal(){const a=S.astro;if(!a||!a.date)return null;const k=JSON.stringify(a);if(k===natK)return natC;natK=k;try{const full=!!(a.time&&a.tz),d=zoned(a.date,a.time,a.tz||Intl.DateTimeFormat().resolvedOptions().timeZone),L=PL.map(p=>lonOf(p.n,d));natC={L,asc:full&&a.lat!=null?ascOf(d,a.lat,a.lon):null,full}}catch(e){natC=null}return natC}
const PHN=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'],phOf=d=>Math.floor(norm(d+22.5)/45);
const PHT=[['The sky is blank, like a first page.','Write one wish for this month on a slip of paper and tuck it in your book as the bookmark.'],['A sliver of light, just enough to begin by.','Read the first page of three books and stop. Notice which one follows you around tomorrow.'],['Half lit, half hidden. A good night to decide.','Choose one book to finish and one to let go of. Both are kindnesses.'],['Almost full. Everything is gathering.','Reread the last line you loved and copy it somewhere you’ll see it in the morning.'],['The whole lamp is lit.','Read by the window with the lights low for ten minutes. Leave your book on the sill overnight to soak up moonlight.'],['The light begins to give itself away.','Lend a book, or text someone a line that made you think of them.'],['Half and half again. A night for tidying.','Straighten your stack. Put back anything you were only reading out of guilt.'],['The thinnest light before the dark.','No goals tonight. Read something you already love until you’re sleepy.']];
/* daily horoscope, put together from where the planets really are */
const MOONIN=['The Moon is in Aries, so moods arrive fast and leave fast. Start the thing you’ve been circling.','The Moon is in Taurus. Slow down, put on the soft socks, and let comfort count as progress.','The Moon is in Gemini. Your mind has several tabs open. Let curiosity lead and don’t ask it to finish.','The Moon is in Cancer. Home feels louder than usual. Keep close to what’s tender.','The Moon is in Leo. You’re allowed to be seen today. Say the lovely thing out loud.','The Moon is in Virgo. One small thing put in order will quiet three others.','The Moon is in Libra. Beauty helps tonight. Light the candle, even for leftovers.','The Moon is in Scorpio. Feelings run deep. You don’t have to explain them to honor them.','The Moon is in Sagittarius. Something wants more sky. Change the route, the room, or the subject.','The Moon is in Capricorn. Steady hands today. Do the next right thing and let that be enough.','The Moon is in Aquarius. An odd idea deserves a fair hearing, especially if it’s yours.','The Moon is in Pisces. The edges are soft. Rest, drift, and write down what you dream.'];
const MHOUSE=['It’s lighting up your own corner of the chart, so check in with yourself first.','It’s passing through your place of comfort and worth. Spend gently and savor.','It’s in your house of words. A message, a page, or a good talk will help.','It’s in your house of home and roots. Let your space hold you.','It’s in your house of play and romance. Choose what delights you.','It’s in your house of daily care. Small routines are medicine.','It’s in your house of partnership. Let someone meet you halfway.','It’s in your house of depths and secrets. Honesty brings relief.','It’s in your house of journeys. Learn something for the joy of it.','It’s in your house of calling. Someone notices your good work.','It’s in your house of friends. Your people are glad of you.','It’s in your house of dreams. Solitude isn’t lonely tonight.'];
const TRN={Sun:['is shining kindly on','Let yourself be proud of something small.','is asking hard questions of','You don’t owe anyone an instant answer.'],Mercury:['is chatting easily with','The right words come if you start talking.','is tangling wires with','Reread before you send it.'],Venus:['is bringing flowers to','Accept the compliment whole.','is feeling picky about','Wanting more is information, not a failing.'],Mars:['is giving a push to','You have more energy than you think. Spend it on purpose.','is rubbing up against','Move your body before you answer.'],Jupiter:['is opening a window for','Say yes to the bigger version.','is overfilling the cup of','Enough is also a feast.'],Saturn:['is building a good shelf for','Slow work lasts. Keep going.','is leaning on','This is heavy because it matters. Take it in smaller pieces.'],Uranus:['is sending a spark to','Expect a pleasant surprise.','is shaking the branches of','Let the plan bend.'],Neptune:['is casting a soft spell over','Trust what your imagination is doing.','is blowing fog across','Wait for the picture to clear.'],Pluto:['is deepening','A quiet power is growing. Let it.','is digging under','Something old is ready to be composted.']};
const NTW=['your Sun, the heart of you','your Moon, your inner weather','your Mercury, the reader and talker in you','your Venus, the part that loves beautiful things','your Mars, the part that goes after things'];
const READ={fire:['Read something with a chase in it.','Pick the book that scares you slightly.','Read one chapter standing at the window, like a captain.'],earth:['Read something that smells of soil or bread.','Choose the long, patient book tonight.','Read with your hands around something warm.'],air:['Read something that argues back.','Try the first page of anything you’ve never heard of.','Read a passage out loud, even just to the dog.'],water:['Read what might make you cry, safely.','Choose a love story or a ghost story. They’re often the same.','Read in the bath, or near rain, or pretend.']};
function horoscope(){const now=new Date(),n=natal();if(!n)return null;const day=Math.floor((now-now.getTimezoneOffset()*6e4)/864e5),noon=new Date(now);noon.setHours(12,0,0,0);const m=sgOf(lonOf('Moon',noon)),base=sgOf(n.asc!=null?n.asc:n.L[0]),house=norm((m-base)*30)/30;
 let best=null;['Mercury','Venus','Mars','Sun','Jupiter','Saturn','Uranus','Neptune','Pluto'].forEach((p,pi)=>{const t=lonOf(p,noon);for(let i=0;i<5;i++){if(i===1&&!n.full)continue;let a=Math.abs(norm(t-n.L[i]+180)-180);[[0,1],[60,1],[120,1],[90,0],[180,0]].forEach(([x,soft])=>{const o=Math.abs(a-x);if(o>4)return;const sc=4-o+(pi<4?2.5:0)+((day*7+pi*5+i*3)%10)/10;if(!best||sc>best.sc)best={sc,p,i,soft:soft&&!(x===0&&['Mars','Saturn','Pluto','Uranus'].includes(p)),x}})}});
 const R=READ[SG[m].e];return{m,moon:`${MOONIN[m]} ${MHOUSE[house]}`,tr:best?`${best.p==='Sun'?'The Sun':best.p} ${TRN[best.p][best.soft?0:2]} ${NTW[best.i]}. ${TRN[best.p][best.soft?1:3]}`:'The planets are minding their own business today. Enjoy the quiet.',read:R[day%3]}}
/* a book the stars would hand her */
const ELG={fire:['Fantasy','Romantasy','Thriller','Sci-Fi','Dystopian Fiction'],earth:['Historical Fiction','Literary Fiction','Memoirs / Essays','General Nonfiction','Climate Fiction'],air:['Mystery','Contemporary Fiction','Short Stories','Self-Help','Genre Mash-Up'],water:['Romance','Poetry','Horror','Literary Fiction','Religious/Spiritual']};
let starPick=0;
function starBook(){const n=natal(),p=seedPool?S.tbr.filter(t=>t.status!=='read'&&!isClubT(t)&&t.status!=='paused'):[];if(!p.length)return null;let mo=0;try{mo=sgOf(lonOf('Moon',new Date()))}catch(e){}const es=[SG[mo].e,...(n?[SG[sgOf(n.L[0])].e]:[])],d=todayISO(),hash=x=>[...x].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
 const L=p.map(t=>[t,gl(t.genre).reduce((a,g)=>a+(ELG[es[0]].includes(g)?2:0)+(es[1]&&ELG[es[1]].includes(g)?1:0),0)+(hash(t.id+d)%100)/60]).sort((a,b)=>b[1]-a[1]);const t=L[starPick%Math.min(8,L.length)][0],e=gl(t.genre).some(g=>ELG[es[0]].includes(g))?es[0]:es[1]&&gl(t.genre).some(g=>ELG[es[1]].includes(g))?es[1]:'';
 return{t,why:e?`A ${e} book, for ${e===es[0]?`a ${SG[mo].n} Moon`:`your ${SG[sgOf(n.L[0])].n} Sun`}.`:'A wild card. The stars were feeling mischievous.'}}
const nextPh=deg=>{try{return Astronomy.SearchMoonPhase(deg,new Date(),40).date.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})}catch(e){return''}};
const bornForm=()=>{const a=S.astro||{};return`<details class="cp" ${a.date?'':'open'}><summary>${a.date?'Your birth details':'Tell the stars your birthday'}</summary><div class="fg"><label>Birthday<input class="in" type="date" id="asd" value="${esc(a.date||'')}" max="${todayISO()}"></label><label>Birth time, if you know it<input class="in" type="time" id="ast" value="${esc(a.time||'')}"></label><label>Birth city<input class="in" id="asc" value="${esc(a.city||'')}" placeholder="City and state"></label></div><div class="row" style="margin:12px 0 0"><button class="btn p" data-nt2="born">Save</button><span class="note" id="asm" role="status">Private to your account. The city is only used to look up where it is.</span></div></details>`};
V.sky=function(){const deg=moonDeg(),ph=phOf(deg),h=horoscope(),b=starBook(),a=S.astro||{},n=natal(),hr=new Date().getHours();
 return`<div class="nhero">${moonSVG(deg,'bigm')}<h1>${hr>=5&&hr<12?'Good morning':hr<17?'Good afternoon':hr<22?'Good evening':'Hello, night owl'}${S.name?', '+esc(S.name):''}</h1><p>${PHN[ph]}${n?` · Sun in ${SG[sgOf(n.L[0])].n}`:''}</p></div>
 ${h?`<section class="cp horo"><h2>Your horoscope</h2><p>${h.moon}</p><p>${h.tr}</p><p class="gold">${h.read}</p></section>`:bornForm()}
 <section class="cp"><h2>Tonight’s moon</h2><p>${PHT[ph][0]}</p><p><b>A little ritual:</b> ${PHT[ph][1]}</p><p class="note">Full moon ${nextPh(180)} · New moon ${nextPh(0)}</p></section>
 ${b?`<section class="cp star"><h2>The stars suggest</h2><div class="starb">${cover(b.t)}<div><h3>${esc(b.t.title)}</h3><p class="note">${esc(b.t.author||'')}</p><p>${b.why}</p></div></div><div class="row" style="margin:12px 0 0"><button class="btn p" data-mplant="${esc(b.t.id)}" data-nt2="gohome">Plant it</button><button class="btn" data-nt2="again">Ask again</button></div></section>`:''}
 <section class="cp"><h2>Dream journal</h2><textarea class="in" id="dream" rows="3" placeholder="What did you dream?" aria-label="Today’s dream">${esc((((S.night||{}).dreams||{})[todayISO()])||'')}</textarea><div class="row" style="margin:10px 0 0"><button class="btn" data-nt2="dream">Save dream</button><span class="note" id="drm" role="status"></span></div>${Object.entries((S.night||{}).dreams||{}).filter(x=>x[0]!==todayISO()).sort().reverse().slice(0,5).map(([d,t])=>`<p class="note"><b>${prettyD(d)}</b><br>${esc(t)}</p>`).join('')}</section>${h?bornForm():''}<p class="note" style="text-align:center">For wonder and fun. You’re the one who decides.</p>`};
let chSel=0;
V.chart=function(){const n=natal();if(!n)return`<div class="nhero"><h1>Your birth chart</h1><p>The sky, the moment you arrived.</p></div>${bornForm()}`;
 const asc=n.asc!=null?n.asc:sgOf(n.L[0])*30,P=(l,r)=>{const a=(180+(l-asc))*Math.PI/180;return[200+Math.cos(a)*r,200-Math.sin(a)*r]},pt=(l,r)=>P(l,r).map(x=>x.toFixed(1)).join(' ');let h='';
 for(let i=0;i<12;i++){h+=`<path d="M${pt(i*30,188)}L${pt(i*30,150)}" class="cl"/><text x="${P(i*30+15,169)[0].toFixed(1)}" y="${P(i*30+15,169)[1].toFixed(1)}" class="cs e-${SG[i].e}">${SG[i].g}</text>`}
 const ord=n.L.map((l,i)=>[norm(l-asc),i]).sort((a,b)=>a[0]-b[0]),rad={};let last=-99,lv=0;ord.forEach(([x,i])=>{lv=x-last<9?(lv+1)%3:0;rad[i]=130-lv*24;last=x});
 for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=Math.abs(norm(n.L[i]-n.L[j]+180)-180);for(const[x,o,c]of[[60,4,'s'],[90,6,'h'],[120,6,'s'],[180,7,'h']])if(Math.abs(a-x)<=o)h+=`<path d="M${pt(n.L[i],62)}L${pt(n.L[j],62)}" class="as ${c}"/>`}
 n.L.forEach((l,i)=>{const[x,y]=P(l,rad[i]);h+=`<path d="M${pt(l,150)}L${pt(l,143)}" class="cl"/><g class="pg" data-nt2="pl" data-v="${i}" tabindex="0" role="button" aria-label="${PL[i].n} in ${SG[sgOf(l)].n}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" class="${chSel===i?'on':''}"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${PL[i].g}</text></g>`});
 const s=SG[sgOf(n.L[chSel])],hs=n.asc!=null?((sgOf(n.L[chSel])-sgOf(n.asc)+12)%12)+1:0;
 return`<div class="nhero"><h1>Your birth chart</h1><p>${SG[sgOf(n.L[0])].n} Sun · ${n.full?SG[sgOf(n.L[1])].n+' Moon':'Add a birth time for your Moon'}${n.asc!=null?` · ${SG[sgOf(n.asc)].n} rising`:''}</p></div><svg class="wheel" viewBox="0 0 400 400" role="group" aria-label="Birth chart"><circle cx="200" cy="200" r="188" class="cr"/><circle cx="200" cy="200" r="150" class="cr"/><circle cx="200" cy="200" r="62" class="cr t"/><path d="${gSpiral(262,200,62,0,-1,2.6)}" class="cr t"/>${h}${n.asc!=null?`<text x="22" y="186" class="lab">rising</text><path d="M4 200H60" class="cl"/>`:''}</svg>
 <section class="cp"><h2>${PL[chSel].n} in ${s.n}</h2><p>Your ${PL[chSel].n} is ${PL[chSel].r}. In ${s.n}, it ${s.s}.${hs?` It lives in your ${['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'][hs-1]} house, the place of ${['self and first impressions','comfort and worth','words and siblings','home and roots','play, art and romance','daily care and craft','partnership','depth and change','journeys and learning','calling','friends and hopes','dreams and solitude'][hs-1]}.`:''}</p>${chSel===1&&!n.full?'<p class="note">The Moon moves quickly, so without a birth time this is a best guess.</p>':''}</section><div class="chips" style="justify-content:center">${PL.map((p,i)=>`<button class="chip" data-nt2="pl" data-v="${i}" aria-pressed="${chSel===i}">${p.n}</button>`).join('')}</div>${bornForm()}`};
/* an oracle deck of its own: 21 cards, a Fibonacci number */
const DECK=[['The Seed','Something is already growing where you can’t see it. Don’t dig it up to check.','M50 78C38 62 38 44 50 30C62 44 62 62 50 78ZM50 78V92M50 56C44 52 43 46 44 42'],['The Moth','You keep returning to one light. Ask whether it warms you or only dazzles.','M50 40V74M50 46C36 24 14 28 18 46C20 58 38 58 50 52C62 58 80 58 82 46C86 28 64 24 50 46ZM50 56C38 58 28 68 36 78C42 82 48 72 50 64C52 72 58 82 64 78C72 68 62 58 50 56M47 40L42 30M53 40L58 30'],['The Lantern','You only need enough light for the next step.','M38 40H62L66 78H34ZM44 40C44 24 56 24 56 40M50 70C43 62 48 56 50 50C53 56 58 62 50 70ZM30 86H70'],['The Crescent','Begin before you feel ready. The moon does.','M62 24A30 30 0 1 0 62 80A36 36 0 0 1 62 24ZM76 44L78 50L84 52L78 54L76 60L74 54L68 52L74 50Z'],['The Key','The answer is in a book you’ve already read.','M50 22A13 13 0 1 1 49.900 22ZM50 48V86M50 72H62M50 82H60'],['The Raven','Say the true thing, and say it kindly.','M24 62C34 38 52 34 64 40L80 38L68 48C70 64 54 76 36 74L22 84ZM62 44A1.500 1.500 0 1 1 61.900 44M46 75V86M54 72V84'],['The Martin','Someone or something is finding its way home to you.','M18 36C32 36 42 44 50 52C58 44 68 36 82 36C70 46 62 54 56 60L64 82L50 68L36 82L44 60C38 54 30 46 18 36Z'],['The Well','Rest isn’t the opposite of work. It’s where the water comes from.','M30 54H70V84H30ZM30 64H70M30 74H70M26 54H74M36 54V30M64 54V30M30 34L50 18L70 34M50 30V46M46 46H54V52H46Z'],['The Thorn','A boundary is a form of tenderness.','M50 90C44 66 56 44 50 18M49 72L36 64M51 58L64 50M49 42L38 34M52 30L61 24'],['The Candle','Finish one small thing tonight. The glow is bigger than the flame.','M42 50H58V84H42ZM50 50V44M50 44C42 36 48 28 50 20C53 28 58 36 50 44ZM34 84H66'],['The Mirror','What you admire in others is often a portrait.','M50 20C68 20 70 60 50 62C30 60 32 20 50 20ZM50 62V88M42 88H58M42 34C44 30 46 28 50 28'],['The Comet','A wonderful interruption is on its way. Leave a little room.','M68 32A9 9 0 1 1 67.900 32M60 46L22 84M66 52L38 84M56 40L22 66'],['The Root','Go back to the first thing you loved. It still knows you.','M50 18V50M50 50C40 58 34 70 32 86M50 50C60 58 66 70 68 86M50 50V90M44 58C36 60 28 64 22 72M56 58C64 60 72 64 78 72'],['The Honeybee','Sweetness gathers in trips. One flower at a time counts.','M50 46C62 46 62 78 50 80C38 78 38 46 50 46ZM41 58H59M41 68H59M46 46C34 28 18 34 26 46C32 54 42 52 46 50M54 46C66 28 82 34 74 46C68 54 58 52 54 50M47 46L44 38M53 46L56 38'],['The Door','You’ve been standing in front of it a while. Knock.','M32 88V40C32 18 68 18 68 40V88ZM60 58A2 2 0 1 1 59.900 58M50 26V88M24 88H76'],['The Rain','Let yourself feel it. Nothing grows in permanent noon.','M30 52C18 52 20 36 32 38C34 24 58 22 60 36C74 32 80 50 68 52ZM36 62L32 76M50 62L46 82M64 62L60 76'],['The Mushroom','Quiet connections are feeding you from underneath.','M22 54C24 24 76 24 78 54ZM42 54C44 66 44 76 40 86H60C56 76 56 66 58 54M38 42A3 3 0 1 1 37.900 42M56 38A4 4 0 1 1 55.900 38'],['The Star','Hope is a practice. Do it badly, but do it daily.','M50 16L58 42L84 50L58 58L50 84L42 58L16 50L42 42ZM74 22L76 28L82 30L76 32L74 38L72 32L66 30L72 28Z'],['The Cup','Let someone bring you something. Receiving is also generous.','M30 36H70C70 62 62 70 50 70C38 70 30 62 30 36ZM50 70V84M38 86H62M36 46C44 50 56 42 64 46'],['The Fox','There’s a cleverer, softer way through. Wait and it will show itself.','M24 28L40 40H60L76 28L72 56L50 82L28 56ZM40 54A2 2 0 1 1 39.900 54M60 54A2 2 0 1 1 59.900 54M46 72H54L50 78Z'],['The Bloom','You’re allowed to be exactly this much.','M50 50C42 36 44 24 50 18C56 24 58 36 50 50C64 42 76 44 82 50C76 56 64 58 50 50C58 64 56 76 50 82C44 76 42 64 50 50C36 58 24 56 18 50C24 44 36 42 50 50ZM50 44A6 6 0 1 1 49.900 44']];
const cardArt=i=>`<svg viewBox="0 0 100 106" aria-hidden="true"><path d="${DECK[i][2]}"/></svg>`;
let tea=null,drawn=false;
V.cards=function(){const k=((S.night||{}).cards||{})[todayISO()],got=k!=null;
 return`<div class="nhero"><h1>Garden oracle</h1><p>${got?'Your card for today':'Hold a question, then turn the card.'}</p></div><button class="ocard${got?' up':''}" data-nt2="card" aria-label="${got?DECK[k][0]:'Turn today’s card'}"><span class="of back"><svg viewBox="0 0 100 162" aria-hidden="true"><path d="${gSpiral(88,88,50,0,-1,2.6)}"/><circle cx="50" cy="81" r="44"/><circle cx="50" cy="81" r="27"/><path d="M50 8L53 18L50 28L47 18ZM50 134L53 144L50 154L47 144Z"/></svg></span><span class="of front">${got?cardArt(k)+`<b>${DECK[k][0]}</b>`:''}</span></button>${got?`<section class="cp"><p class="big">${DECK[k][1]}</p><p class="note">A new card waits for you tomorrow.</p></section>`:''}
 <section class="cp"><h2>Tea leaves</h2><p>Swirl the cup three times, think of a book you love, and look.</p><button class="cup" data-nt2="tea" aria-label="Swirl the tea leaves"><svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="56" fill="#efe4cf"/><circle r="46" fill="#7a5a34"/><circle r="46" fill="url(#tg)"/><defs><radialGradient id="tg"><stop offset="0" stop-color="#a37a48"/><stop offset="1" stop-color="#5a3f22"/></radialGradient></defs><g class="${tea?'leaves go':'leaves'}">${Array.from({length:34},(_,i)=>{const s=tea?tea.s:1,a=(i*GA+s*40)*Math.PI/180,r=5+((i*17+s*13)%36);return`<ellipse cx="${(Math.cos(a)*r).toFixed(1)}" cy="${(Math.sin(a)*r).toFixed(1)}" rx="${1.5+i%3}" ry="1" transform="rotate(${i*40})" fill="#2b1c0c"/>`}).join('')}${tea?`<g transform="translate(-27 -29) scale(.54)" fill="none" stroke="#2b1c0c" stroke-width="5" stroke-linecap="round"><path d="${DECK[tea.k][2]}"/></g>`:''}</g></svg></button>${tea?`<p class="big">You see ${DECK[tea.k][0].toLowerCase()}.</p><p>${DECK[tea.k][1]}</p>`:'<p class="note">Tap the cup.</p>'}</section>`};
/* the night school: four classes of seven, one lesson for every night of a moon */
const SCH=[['Moon & Star Lore','sky','What’s overhead, and how to read it',[
['Learning the moon’s face','In the Northern Hemisphere, a moon lit on the right is growing, and one lit on the left is fading. That’s nearly all you need to tell time by it. People did, for longer than there have been clocks.','Step outside and decide which way tonight’s moon is going before you check the app.'],
['Wandering stars','Planets don’t twinkle much. Their light comes from a tiny disk instead of a point, so the air shakes it less. The Greeks called them wanderers because they wouldn’t stay put among the fixed stars.','Find one steady light in the sky and guess which wanderer it is.'],
['The dipper’s finger','The two stars at the end of the Big Dipper’s bowl point to Polaris, the North Star. It isn’t the brightest. It’s simply the one that stays, which may be a lesson in itself.','Name one thing in your life that’s a North Star because it stays.'],
['Old light','The starlight you see left long ago. Some of it set out before anyone you’ve ever loved was born. Looking up is a way of reading something written before you.','Find a star. Read it one line from your current book, out loud.'],
['Your three lights','Astrologers start with three things: your Sun for who you’re becoming, your Moon for what you need, and your rising sign for how you walk into a room.','Open your chart and read all three. Which one feels least like you, and why?'],
['Seven Sisters','The Pleiades look like a tiny smudged dipper. Cultures all over the world tell of seven sisters there, although most people count six. The missing one has a hundred stories.','Write two sentences about where the seventh sister went.'],
['The dark moon','For a night or so, the moon disappears into the Sun’s glare. Many traditions treat it as a pause. Nothing to show, nothing to prove.','Put down one thing you’ve been performing. Just for tonight.']]],
['Plant Magic','leaf','The folklore growing by the gate',[
['Rosemary for remembrance','Students in ancient Greece are said to have worn rosemary to help them recall. Shakespeare’s Ophelia hands it out for remembering. Its scent really is hard to forget.','Press a sprig in the book you most want to remember.'],
['The language of flowers','Victorians sent coded bouquets. Ivy meant faithfulness, and a yellow rose could sting. Dictionaries disagreed, so a good many messages must have gone wrong.','Choose three flowers that spell out how you feel today.'],
['Lisianthus','Its name comes from Greek words for “smooth” and “flower,” and it grows wild on American prairies as the bluebell. Its seeds are fine as dust and painfully slow, so growers learn patience or give up.','Tend one slow thing today without asking it to hurry.'],
['Planting by the moon','Old almanacs say to sow leafy things as the moon grows and roots as it shrinks. Science hasn’t found much to back it up, but it does get a gardener outside to look.','Match one task this week to the moon: begin as it grows, clear as it fades.'],
['Thresholds','Rowan, elder and hawthorn were planted by doors to keep mischief out. The magic may simply be that someone cared enough to plant a tree.','Put something living beside your front door or your bed.'],
['Foxglove’s secret','Foxglove was fairy gloves in folklore and a source of heart medicine in history. It’s also very poisonous. The old stories knew that beauty can hold both.','Admire one powerful thing without needing to touch it.'],
['The witch’s garden','“Eye of newt” may be an old folk name for mustard seed, or a later invention. Nobody is quite certain. Recipes have always been half kitchen, half theater.','Rename three things in your kitchen as if they were spell ingredients.']]],
['Divination','card','Asking better questions',[
['Why cards work','You don’t have to believe a card knows anything. A random picture knocks you off your usual track, and you hear what you already thought.','Turn today’s card. Write the first thing it reminds you of, however silly.'],
['Asking well','“Will it happen?” leaves you waiting. “What am I not seeing?” gives you something to do. Good diviners are mostly good editors.','Rewrite one worry as a question that starts with “what” or “how.”'],
['Book magic','Opening a book at random for guidance is called bibliomancy. Romans did it with Virgil. You have a whole shelf of oracles already.','Close your eyes, open a book, and point. Let that line be tonight’s advice.'],
['Reading tea','Leaf readers look near the rim for soon and near the bottom for later. What you see first matters more than what it resembles.','Swirl the cup in Cards and say what you see before reading the answer.'],
['Dream keeping','Dreams fade within minutes of waking. Lie still, keep your eyes shut, and catch one picture before you move. The rest often follows it out.','Put your phone or a notebook by the bed, and log one image in the morning.'],
['The pendulum','A hanging ring seems to answer on its own. Your own tiny muscles are moving it, which is the interesting part: some of you decided before you did.','Ask a ring on a thread a question you already know the answer to.'],
['Signs and noticing','Once you buy a red car, red cars are everywhere. Call it a sign or call it attention. Either way, you’ve chosen what to look for.','Pick a sign for tomorrow: a feather, a song, a certain blue.']]],
['Small Rituals','candle','Ordinary things, done on purpose',[
['Making a circle','A ritual is only a clear beginning, something that matters in the middle, and a clear end. Brushing your teeth nearly qualifies.','Before you read tonight, do one small thing that says “begin,” and one that says “done.”'],
['The reading candle','Light one candle that you use only for reading. After a while the flame itself will quiet you. (Keep it away from pages and curtains, and blow it out before sleep.)','Choose your reading light. A lamp counts.'],
['Salt and water','Salt has stood for purity and welcome for thousands of years, partly because it was precious. A bowl of warm salt water is a spell for tired feet.','Wash your hands slowly, and let the day go down the drain.'],
['A letter you won’t send','Say all of it. Fold it up. What you do next is the ritual: keep it, bury it, or tear it into very small pieces.','Write one to a character you can’t stop thinking about.'],
['Three good things','Each night, name three things that went right and why. It’s simple, it’s well studied, and it’s older than the studies. Grandmothers call it counting your blessings.','Three things. Whisper them.'],
['A spell for courage','Most spells have a rhythm, a repeat and a wish. Yours can be four lines long. It doesn’t have to rhyme, but it may.','Write a four-line spell for something you have to do this week.'],
['Closing the book','When you finish something, mark it. Lay a hand on the cover. Say thank you. Let it be over before the next one starts.','Thank the last book you finished, out loud, by name.']]]];
let schO='';
V.school=function(){const D=(S.night||{}).done||{},tot=Object.keys(D).length;let next='';SCH.some((c,i)=>c[3].some((l,j)=>{if(!D[i+'-'+j]){next=next||i+'-'+j}return false}));const[ci,cj]=(next||'0-0').split('-').map(Number);
 return`<div class="nhero">${moonSVG(Math.min(359,tot/28*180),'')}<h1>The night school</h1><p>${tot===28?'You’ve lit the whole moon. Class dismissed.':tot?`${tot} of 28 lessons lit`:'Twenty-eight lessons, one for each night of a moon'}</p></div>${tot<28?`<button class="cp nextl" data-nt2="les" data-v="${next}"><span class="note">Tonight’s lesson</span><b>${SCH[ci][3][cj][0]}</b></button>`:''}
 ${SCH.map(([n,,d,L],i)=>`<section class="cp"><h2>${n}</h2><p class="note">${d}</p><div class="lsl">${L.map((l,j)=>{const k=i+'-'+j,op=schO===k;return`<div class="les${D[k]?' dn':''}" id="les-${k}"><button data-nt2="les" data-v="${k}" aria-expanded="${op}"><i>${D[k]?'★':'☆'}</i>${l[0]}</button>${op?`<div class="lsb"><p>${l[1]}</p><p class="gold"><b>Homework:</b> ${l[2]}</p><button class="btn${D[k]?'':' p'}" data-nt2="done" data-v="${k}">${D[k]?'Mark as not done':'I did it'}</button></div>`:''}</div>`}).join('')}</div></section>`).join('')}`};
function setNight(k,id,v){const n=S.night||{},o={...(n[k]||{})};if(v==null)delete o[id];else o[id]=v;S.night={...n,[k]:o};save('meta')}
document.addEventListener('click',async e=>{const t=e.target.closest('[data-nt2]');if(!t)return;const a=t.dataset.nt2,v=t.dataset.v;
 if(a==='gohome'){location.hash='home';return}
 if(a==='again'){starPick++;render();return}
 if(a==='pl'){chSel=+v;render();return}
 if(a==='dream'){const x=$('#dream').value.trim().slice(0,2000);setNight('dreams',todayISO(),x||null);$('#drm').textContent='Saved.';return}
 if(a==='card'){if(((S.night||{}).cards||{})[todayISO()]==null){const prev=Object.values((S.night||{}).cards||{}).slice(-5);let k;do k=Math.random()*21|0;while(prev.includes(k));setNight('cards',todayISO(),k);render();const c=$('.ocard');c.classList.remove('up');void c.offsetWidth;requestAnimationFrame(()=>c.classList.add('up'))}return}
 if(a==='tea'){tea={k:Math.random()*21|0,s:(tea?tea.s:0)+1};const y=scrollY;render();scrollTo(0,y);return}
 if(a==='les'){schO=schO===v?'':v;render();const x=document.getElementById('les-'+v);if(x&&schO)x.scrollIntoView({block:'center',behavior:'smooth'});return}
 if(a==='done'){const y=scrollY;setNight('done',v,((S.night||{}).done||{})[v]?null:todayISO());render();scrollTo(0,y);return}
 if(a==='born'){const d=$('#asd').value,m=$('#asm');if(!d){m.textContent='Add your birthday first.';return}const tm=$('#ast').value,c=$('#asc').value.trim(),old=S.astro||{};let o={date:d,time:tm,city:c};
  if(c&&c===old.city&&old.lat!=null)o={...o,lat:old.lat,lon:old.lon,tz:old.tz};else if(c){m.textContent='Finding that city…';try{const[q,...rest]=c.split(',').map(x=>x.trim()),r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&name='+encodeURIComponent(q),{referrerPolicy:'no-referrer'}),L=(await r.json()).results||[],w=rest.join(' ').toLowerCase(),st={ar:'arkansas',tx:'texas',ok:'oklahoma',mo:'missouri',tn:'tennessee',ca:'california',ny:'new york',fl:'florida',il:'illinois',co:'colorado',la:'louisiana',ms:'mississippi',ks:'kansas'}[w]||w,x=L.find(y=>st&&[y.admin1,y.country].some(z=>String(z||'').toLowerCase().includes(st)))||L[0];if(!x){m.textContent='I couldn’t find that city. Try the nearest bigger one.';return}o={...o,city:[x.name,x.admin1||x.country].filter(Boolean).join(', '),lat:x.latitude,lon:x.longitude,tz:x.timezone}}catch(x){m.textContent='I couldn’t look up the city, so your rising sign will wait.'}}
  S.astro=o;save('meta');render();toast('The stars know you now.')}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.nt2==='pl'){chSel=+e.target.dataset.v;render()}});

/* ========== journal ========== */
const JB0='The Creative Act: A Way of Being',jbook=()=>lookOf().jb||JB0,tkey=t=>lowT(t).split(':')[0].replace(/[^a-z0-9 ]/g,'').replace(/^(the|a|an) /,'').trim();
const jmeta=()=>{const k=tkey(jbook());return S.books.find(b=>tkey(b.title)===k)||S.tbr.find(b=>tkey(b.title)===k)||(k===tkey(JB0)?{title:JB0,author:'Rick Rubin',genre:['General Nonfiction']}:{title:jbook(),genre:[]})};
const QCA=[['Aesthetics','Rubin treats creativity as a way of paying attention rather than a talent. If that’s so, what separates an artist from anyone who notices deeply? Is the distinction worth keeping?'],['Philosophy of mind','The book imagines ideas arriving from a source outside the self. How would the argument change if that source were the unconscious, or culture, or simply memory? What would be lost?'],['Authorship','If the maker is mostly a receiver, who deserves credit, and who bears responsibility, for what gets made?'],['Form','The book is built from dozens of short meditations rather than one sustained argument. How does that structure ask you to read? Does it model his ideas or protect them from scrutiny?'],['Rhetoric','Rubin rarely names the artists he’s worked with. Why might a writer with those stories choose to withhold them, and what does the silence do to his authority?'],['Class and access','Advice to wait, wander and listen assumes time and safety. Whose creative lives does this book describe best, and who would need a different one?'],['Psychology','He invites us to make work without attachment to its reception. Can you think of work that needed its audience in mind in order to exist at all?'],['Eastern thought','Where do you hear Taoism or Zen in the book’s language of emptiness and non-striving? Is he in conversation with those traditions or borrowing their atmosphere?'],['Ethics','If the only duty is to the work, what happens to the people around the artist? Argue for or against that duty.'],['Practice','Choose a rule you follow without noticing in your own making. Where did it come from? What would breaking it on purpose reveal?'],['Beginner’s mind','When has knowing too much ruined something for you? When has not knowing nearly cost you? Can a person choose innocence?'],['Self-doubt','The book makes room for insecurity instead of curing it. Compare that to how you were taught to treat doubt. Which approach has made better work?'],['Nature','Nature appears as teacher, pattern and permission. What would a creative philosophy look like that began in a city, a kitchen, or a hospital?'],['Time','Consider his idea that work has seasons: gathering, trying, shaping, finishing. Which season do you resist, and what story do you tell yourself about why?'],['Taste','Can taste be taught? Where does cultivating sensitivity end and snobbery begin?'],['Collaboration','How does a producer’s job, making someone else’s work more itself, shape this theory of creativity? What would a soloist have written instead?'],['Contradiction','Find two passages that disagree with each other. Is the tension a flaw, a koan, or an honest record?'],['Language','He writes in calm, declarative sentences. Try arguing with one. How does certainty of tone change your willingness to question it?'],['The everyday','Pick something you did today that no one would call art. Describe it as if it were. What became visible?'],['Failure','The book suggests setbacks can be openings. Where is that true in your life, and where is it a story people tell to make loss bearable?'],['Being','The subtitle calls creativity a way of being. After reading, what would you stop doing, if you believed him completely?']];
const QF=[['Narration','Who is telling this story, and what do they need you to believe? Find a moment where the telling and the truth pull apart.'],['Structure','Why does the book begin where it does? Imagine it opening fifty pages later. What would we misread?'],['Desire','Separate what the main character wants from what they need. At which scene do the two collide?'],['Power','Map who holds power in one scene: money, knowledge, charm, silence. Who leaves the scene with more than they came with?'],['Gender','Which of the book’s rules about men and women does it question, and which does it quietly repeat?'],['Place','How does the setting act on the characters, as pressure rather than backdrop?'],['Ethics','Which character did the book forgive that you could not? What is it asking you to weigh?'],['Style','Choose one sentence you’d defend. What is its rhythm doing that a plainer sentence couldn’t?'],['Absence','What’s conspicuously missing? Consider a person, an event, or a perspective, and why it was left out.'],['Genre','What promises does this kind of book make? Where does it keep them, bend them, or break them?'],['Memory','How does the past enter the story: as memory, document, ghost, or rumor? How trustworthy is it?'],['Class','Follow the money. How would the plot change if every character had twice as much, or half?'],['Symbol','Track one object through the book. What does it mean the first time, and the last?'],['Minor characters','Retell the ending from the least important person in the room.'],['Time','Where does the author slow down, and where do they skip years? What does that say about what matters?'],['Ending','Is the ending earned, imposed, or refused? Make the case for a different final page.'],['Empathy','When did your sympathy shift, and what technique moved it?'],['Context','What was happening in the world that this book answers, resists, or ignores?'],['Dialogue','Find a conversation where the real subject is never said aloud. How do you know?'],['Reader','What kind of reader does this book imagine? When did you stop being that person?'],['Comparison','Put this book in a room with another you’ve read this year. What would they argue about?']];
const QN=[['Thesis','State the central claim in one sentence the author would sign. Now state the strongest objection.'],['Evidence','What counts as proof here: data, story, authority, experience? What kind is missing?'],['Assumptions','What must you already believe for the argument to work?'],['Position','Where does the author stand, socially and historically, and where does that show?'],['Counterexample','Find a case from your own life that the theory doesn’t explain.'],['Rhetoric','When did the writing persuade you more than the reasoning did?'],['Definition','Choose the book’s most important word. How is it defined, and who benefits from that definition?'],['Ethics','If everyone followed this book’s advice, who would be better off, and who would pay?'],['History','Would this argument have made sense fifty years ago? Will it in fifty more?'],['Method','How does the author know what they claim to know?'],['Audience','Who is this book not speaking to? What would it have to change?'],['Application','Name one thing you’ll do differently, and how you’d know if it worked.'],['Conversation','Which other thinker should have been in the footnotes?']];
let jq=null,jQ=null,jText='',jLoc=null,jLocK='',jMsg='';const R6=(k,...a)=>window.RG6&&RG6[k]?RG6[k](...a):'';
const jqs=()=>tkey(jbook())===tkey(JB0)?QCA:isNF(jmeta())?QN:QF;
const jdb=()=>new Promise((y,n)=>{const r=indexedDB.open('garden-books',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
async function jput(k,v){try{const d=await jdb();await new Promise(y=>{const t=d.transaction('b','readwrite');v?t.objectStore('b').put(v,k):t.objectStore('b').delete(k);t.oncomplete=t.onerror=y})}catch(e){}}
async function jget(k){try{const d=await jdb();return await new Promise(y=>{const r=d.transaction('b').objectStore('b').get(k);r.onsuccess=()=>y(r.result);r.onerror=()=>y(null)})}catch(e){return null}}
function jLoad(){const k=tkey(jbook());if(jLocK===k)return;jLocK=k;jLoc=null;jq=null;jget(k).then(v=>{if(jLocK!==k)return;jLoc=v||null;if(route()==='journal'&&!jq&&jLoc){jPick();jDraw()}})}
const jSaved=()=>S.quotes.filter(q=>tkey(q.title)===tkey(jbook())).map(q=>q.quote);
function jPick(){const a=jSaved(),b=jLoc||[],L=b.length&&(!a.length||Math.random()<.75)?b:a;if(!L.length){jq=null;return}let x;for(let i=0;i<5;i++){x=L[Math.random()*L.length|0];if(x!==jq)break}jq=x}
/* opens an unlocked EPUB or text file on this device; the book is never uploaded */
async function jUnzip(buf){const v=new DataView(buf),u=new Uint8Array(buf),T=new TextDecoder();let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('file');let p=v.getUint32(e+16,true);const n=v.getUint16(e+10,true),m=new Map();for(let i=0;i<n;i++){const me=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true);m.set(T.decode(u.subarray(p+46,p+46+nl)),{me,cs,lo});p+=46+nl+xl+cl}
 return{has:k=>m.has(k),text:async k=>{const x=m.get(k);if(!x)return'';const s=x.lo+30+v.getUint16(x.lo+26,true)+v.getUint16(x.lo+28,true),d=u.subarray(s,s+x.cs);return T.decode(x.me?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():d)}}}
function jParas(html){const d=new DOMParser().parseFromString(html,'text/html');d.querySelectorAll('sup,script,style,nav,figcaption').forEach(x=>x.remove());d.querySelectorAll('br').forEach(x=>x.replaceWith(' '));return[...d.querySelectorAll('p,blockquote,li')].filter(x=>!x.querySelector('p,blockquote,li')).map(x=>x.textContent.replace(/\s+/g,' ').trim())}
async function jFile(f){let ps=[];if(/\.epub$/i.test(f.name)){const z=await jUnzip(await f.arrayBuffer()),X=s=>new DOMParser().parseFromString(s,'application/xml'),tg=(d,t)=>[...d.getElementsByTagNameNS('*',t)];if(z.has('META-INF/rights.xml')||z.has('META-INF/sinf.xml')||/EncryptedKey/i.test(await z.text('META-INF/encryption.xml')))throw Error('locked');
  const opf=tg(X(await z.text('META-INF/container.xml')),'rootfile')[0].getAttribute('full-path'),dir=opf.includes('/')?opf.slice(0,opf.lastIndexOf('/')+1):'',o=X(await z.text(opf)),man=new Map(tg(o,'item').map(i=>[i.getAttribute('id'),i]));
  for(const r of tg(o,'itemref')){const it=man.get(r.getAttribute('idref'));if(!it||r.getAttribute('linear')==='no')continue;const h=decodeURIComponent(it.getAttribute('href').split('#')[0]);if(/copyright|title-?page|\btoc|contents|nav\b|dedicat|acknowled|about|index|cover|also-?by/i.test(h+' '+it.getAttribute('id')))continue;ps=ps.concat(jParas(await z.text(decodeURIComponent(new URL(dir+h,'http://x/').pathname.slice(1)))))}}
 else{const t=await f.text();ps=/\.x?html?$/i.test(f.name)?jParas(t):t.split(/\n\s*\n/).map(x=>x.replace(/\s+/g,' ').trim())}
 const out=new Set(),sg='Segmenter' in Intl?new Intl.Segmenter('en',{granularity:'sentence'}):null;ps.forEach(p=>{if(/©|ISBN|all rights reserved|https?:|www\./i.test(p))return;if(p.length>=36&&p.length<=300&&/[.!?…”"’]$/.test(p))out.add(p);else if(p.length>300)(sg?[...sg.segment(p)].map(x=>x.segment.trim()):p.split(/(?<=[.!?])\s+/)).forEach(s=>{if(s.length>=45&&s.length<=260&&/^[“"A-Z]/.test(s)&&/[.!?…”"]$/.test(s))out.add(s)})});return[...out]}
function jHTML(){const b=jmeta(),en=(S.journal||[]).filter(x=>tkey(x.book)===tkey(jbook())).slice().sort((a,c)=>c.at-a.at),Qs=jqs();if(!jQ||!Qs.includes(jQ))jQ=Qs[Math.floor(Date.now()/864e5)%Qs.length];
 return`<section class="jhead">${cover(b)}<div><h2>${esc(jbook())}</h2><p class="note">${esc(b.author||'')}</p><details id="jch"><summary>Journal about another book</summary><div class="nowf"><input class="in" id="jbk" list="jdl" placeholder="Any title" aria-label="Book title"><button class="btn" data-j="book">Switch</button></div><datalist id="jdl">${[...new Set([JB0,...(S.journal||[]).map(x=>x.book),...S.books.map(x=>x.title),...S.tbr.map(x=>x.title)])].map(t=>`<option value="${esc(t)}">`).join('')}</datalist></details></div></section>
 <div class="grid jg"><section class="panel jc"><h2>A line from the book</h2>${jq?`<blockquote>${esc(jq)}</blockquote><div class="row"><button class="btn p" data-j="q">Another</button><button class="btn" data-j="wq">Write about it</button>${jSaved().includes(jq)?'':'<button class="btn" data-j="keep">Keep</button>'}</div>`:'<p class="note">Add your book or a few favorite lines, and one will wait for you here each time.</p>'}
 <details class="jadd"${jq?'':' open'}><summary>Add lines</summary><label class="btn jf">Open my ebook<input type="file" id="jfile" accept=".epub,.txt,.html,.htm,application/epub+zip,text/plain"></label><p class="note">Unlocked EPUB or text only. It stays on this device.${jLoc?` <button class="jl" data-j="rm">Remove the book (${jLoc.length} lines)</button>`:''}</p><textarea class="in" id="jpaste" rows="3" placeholder="Or type or paste lines, with a blank line between each" aria-label="Lines to add"></textarea><div class="row" style="margin:8px 0 0"><button class="btn" data-j="paste">Add these</button><a class="btn" href="#quotes" data-j="kindle">From Kindle</a></div></details><p class="note" id="jm" role="status">${esc(jMsg)}</p></section>
 <section class="panel jc"><h2>A question to sit with</h2><span class="pill">${jQ[0]}</span><p class="jqt">${jQ[1]}</p><div class="row"><button class="btn p" data-j="nq">Another</button><button class="btn" data-j="ww">Write about it</button></div></section></div>
 <section class="panel jw"><h2>Write</h2><textarea class="in" id="jt" rows="8" placeholder="Today, reading this…" aria-label="Journal entry">${esc(jText)}</textarea>${R6('jWrite')}<div class="row" style="margin:10px 0 0"><button class="btn p" data-j="save">Save entry</button></div></section>
 ${en.length?`<h2 class="mh">Your entries</h2><div class="list">${en.map(x=>`<article class="panel"><p class="note">${esc(prettyD(x.d))}</p>${x.t?`<p class="jtx">${esc(x.t)}</p>`:''}${R6('jFiles',x)}<div class="row" style="margin:0"><button class="btn sm" data-j="edit" data-id="${esc(x.id)}">Edit</button><button class="btn sm" data-j="del" data-id="${esc(x.id)}">Delete</button></div></article>`).join('')}</div>`:''}`}
let jEd='';V.journal=()=>{jLoad();if(!jq)jPick();return`<div id="jbox">${jHTML()}</div>`};
function jDraw(){const x=$('#jbox'),t=$('#jt');if(t)jText=t.value;if(x)x.innerHTML=jHTML()}
document.addEventListener('input',e=>{if(e.target.id==='jt')jText=e.target.value});
document.addEventListener('change',e=>{const t=e.target;if(t.id!=='jfile'||!t.files[0])return;const k=tkey(jbook());jMsg='Reading your book…';const f=t.files[0];jDraw();jFile(f).then(async L=>{if(!L.length)throw Error('none');await jput(k,L);jLoc=L;jMsg=`${fmtN(L.length)} lines ready.`;jPick();jDraw()}).catch(x=>{jMsg=x.message==='locked'?'This ebook is locked by its store, so other apps can’t open it. Kindle highlights will work.':'I couldn’t read that file. Try an unlocked EPUB or a text file.';jDraw()})});
document.addEventListener('click',e=>{const t=e.target.closest('[data-j]');if(!t)return;const a=t.dataset.j,ad=(x)=>{const v=($('#jt')||{}).value||'';jText=(v?v.trimEnd()+'\n\n':'')+x+'\n\n';$('#jt').value=jText;jDraw();const n=$('#jt');n.focus();n.setSelectionRange(jText.length,jText.length);n.scrollIntoView({block:'center',behavior:'smooth'})};
 if(a==='q'){jPick();jDraw()}if(a==='nq'){const Q=jqs(),o=jQ;do jQ=Q[Math.random()*Q.length|0];while(jQ===o);jDraw()}
 if(a==='wq')ad('“'+jq.replace(/^[“"]|[”"]$/g,'')+'”');if(a==='ww')ad(jQ[1]);
 if(a==='keep'&&jq){S.quotes.push({id:uid(),quote:jq,title:jbook(),author:jmeta().author||'',color:'yellow'});save('quotes');jMsg='Kept in Quotes.';jDraw()}
 if(a==='paste'){const L=$('#jpaste').value.split(/\n\s*\n/).map(x=>x.replace(/\s+/g,' ').trim().replace(/^[“"]|[”"]$/g,'')).filter(x=>x.length>2).slice(0,500),have=new Set(jSaved());let n=0;L.forEach(q=>{if(!have.has(q)){S.quotes.push({id:uid()+n,quote:q,title:jbook(),author:jmeta().author||'',color:'yellow'});n++}});if(n)save('quotes');jMsg=n?`${pl(n,'line')} added.`:'Nothing new to add.';if(!jq)jPick();jDraw()}
 if(a==='kindle')kOpen=true;if(a==='rm'){jput(tkey(jbook()),null);jLoc=null;jq=null;jPick();jMsg='Removed from this device.';jDraw()}
 if(a==='book'){const v=$('#jbk').value.trim();if(v){setLook('jb',v.slice(0,150));jq=jQ=null;jMsg='';render()}}
 if(a==='save'){const v=$('#jt').value.trim().slice(0,20000);if(!v&&!R6('jHas'))return;S.journal=S.journal||[];let x=jEd&&S.journal.find(y=>y.id===jEd);if(x)x.t=v;else{x={id:uid(),d:todayISO(),at:Date.now(),book:jbook(),t:v};S.journal.push(x)}R6('jAttach',x);jEd='';jText='';$('#jt').value='';save('journal');jDraw();toast('Saved in your journal.')}
 if(a==='edit'){const x=(S.journal||[]).find(y=>y.id===t.dataset.id);if(x){jEd=x.id;jText=x.t;$('#jt').value=x.t;$('#jt').scrollIntoView({block:'center',behavior:'smooth'})}}
 if(a==='del'){if(t.dataset.sure){R6('jGone',S.journal.find(y=>y.id===t.dataset.id));S.journal=S.journal.filter(y=>y.id!==t.dataset.id);save('journal');jDraw()}else{t.dataset.sure=1;t.textContent='Tap again to delete'}}});

/* ========== pictures to share ========== */
async function cardPNG({svg,vb,night,lines,name,box}){await document.fonts.load('40px Marcellus');const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,H);(night?['#1a1430','#2d1c33','#120f22']:['#fbf6ec','#f3eee0','#e6ecd9']).forEach((k,i)=>g.addColorStop(i/2,k));x.fillStyle=g;x.fillRect(0,0,W,H);
 if(night)[[400,110],[540,160],[680,95]].forEach(([cx,h])=>{const by=1250,ty=by-h,r=x.createRadialGradient(cx,ty-34,4,cx,ty-34,230);r.addColorStop(0,'rgba(255,205,120,.34)');r.addColorStop(1,'rgba(255,205,120,0)');x.fillStyle=r;x.fillRect(0,ty-300,W,600);x.fillStyle='#f3e6cc';x.beginPath();x.roundRect(cx-26,ty,52,h,8);x.fill();x.fillStyle='#ffd477';x.beginPath();x.moveTo(cx,ty-66);x.bezierCurveTo(cx+26,ty-34,cx+20,ty-8,cx,ty-6);x.bezierCurveTo(cx-20,ty-8,cx-26,ty-34,cx,ty-66);x.fill()});
 x.strokeStyle=night?'#d9b66a':'#b48d46';x.lineWidth=2.500;x.globalAlpha=.75;x.strokeRect(42,42,W-84,H-84);x.lineWidth=2;[[90,90,0,1],[W-90,90,Math.PI,-1],[90,H-90,0,-1],[W-90,H-90,Math.PI,1]].forEach(([a,b,r,d])=>x.stroke(new Path2D(gSpiral(a+(r?-1:1)*110,b,110,r,d,2.4))));x.globalAlpha=1;
 const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${box[2]}" height="${box[3]}">${svg}</svg>`);await im.decode();x.drawImage(im,...box);
 x.textAlign='center';x.fillStyle=night?'#f6ebcf':'#26392d';let y=lines.y;for(const[t,s,f]of lines.l){if(!t)continue;x.font=`${s}px ${f||'Marcellus'}, Georgia, serif`;const ws=String(t).split(/\s+/);let ln='',n=0;for(const w of ws){if(x.measureText(ln+' '+w).width>W-210&&ln){x.fillText(ln,W/2,y);y+=s*1.28;ln=w;if(++n>=4){ln+='…';break}}else ln=ln?ln+' '+w:w}x.fillText(ln,W/2,y);y+=s*1.28+14}
 const b=await new Promise(r=>c.toBlob(r,'image/png'));try{await claude.use('downloads').then(d=>d.save({filename:name,data:b}))}catch(e){if(e&&e.name!=='AbortError')toast('It couldn’t be shared. Try a screenshot.')}}
let prSel='';
V.press=function(){const L=S.books.filter(isRead).slice().sort((a,b)=>(b.finished||'').localeCompare(a.finished||''));if(!L.length)return'<div class="emptyv">Finish a book and its flower can be pressed into a card to share.</div>';const b=L.find(x=>x.id===prSel)||L[0],r=rating(b);
 return`<div class="f"><label for="prs">Book</label><select class="in" id="prs">${L.map(x=>`<option value="${esc(x.id)}"${x===b?' selected':''}>${esc(x.title)}</option>`).join('')}</select></div><div class="prc"><svg viewBox="-110 -250 220 270">${mini(b,170)}</svg><h2>${esc(b.title)}</h2><p>${esc(b.author||'')}</p>${r?`<p class="gold">${'★'.repeat(Math.round(r))} ${r.toFixed(2)}</p>`:''}<p class="jtx">${esc(b.memory||'')}</p></div><div class="row" style="justify-content:center"><button class="btn p" data-so="press" data-id="${esc(b.id)}">Share this card</button></div>`};
let bqM='';
function bouquet(L){const n=L.length;let st='',hd='';L.slice(0,21).forEach((b,i,A)=>{const m=A.length,t=m===1?0:(i/(m-1)-.5)*2,k=Math.sqrt((i+.5)/m),a=i*GA*Math.PI/180,x=m<4?t*70:Math.cos(a)*k*118,y=-195+(m<4?Math.abs(t)*24:Math.sin(a)*k*72),[c1]=STEM[fkOf(b)]||STEM.rose;st+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${(x*.35).toFixed(1)} -90 ${(x*.08).toFixed(1)} -44L${(-x*.3).toFixed(1)} 42" stroke="${c1}" stroke-width="4" fill="none" stroke-linecap="round"/><path transform="translate(${(x*.6).toFixed(1)} ${(y*.62).toFixed(1)}) scale(${x<0?-.7:.7} .7)" d="${GLEAF.def}" fill="${c1}"/>`;hd+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${m>13?.72:m>7?.86:1})">${headSVG(fkOf(b),1,1,palOf(b))}</g>`});
 return`${st}${hd}<path d="M-19-54H19L15-32H-15Z" fill="#b5626f"/><path d="M0-43C-28-70-52-58-44-42C-40-30-18-34 0-43C28-70 52-58 44-42C40-30 18-34 0-43ZM-3-40C-14-14-26 8-36 22L-22 18L-18 32C-8 8-2-18 0-40ZM3-40C14-14 26 8 36 22L22 18L18 32C8 8 2-18 0-40Z" fill="#c9788a"/><circle cy="-43" r="7" fill="#a5525f"/>`}
V.bouquet=function(){const ms=ML.filter(m=>S.books.some(b=>b.month===m&&isRead(b)));if(!ms.length)return'<div class="emptyv">Each month’s finished books will be gathered into a bouquet here.</div>';const m=ms.includes(bqM)?bqM:ms[ms.length-1],L=S.books.filter(b=>b.month===m&&isRead(b));
 return`<div class="chips" style="justify-content:center">${ms.map(x=>`<button class="chip" data-so="bqm" data-v="${esc(x)}" aria-pressed="${x===m}">${esc(x)}</button>`).join('')}</div><div class="prc"><svg viewBox="-190 -330 380 390">${bouquet(L)}</svg><h2>${esc(m)}</h2><p>${pl(L.length,'book')}, tied with ribbon</p></div><div class="row" style="justify-content:center"><button class="btn p" data-so="bq" data-v="${esc(m)}">Share this bouquet</button></div>`};
document.addEventListener('change',e=>{if(e.target.id==='prs'){prSel=e.target.value;render()}});

/* ========== club night and friends ========== */
let FR=undefined,KEYS=null,frMsg='';
const clubNext=()=>S.club.filter(c=>c.meet&&mkey(c)>=todayISO()&&c.status!=='skipped').sort((a,b)=>mkey(a).localeCompare(mkey(b)))[0];
const myCard=()=>{const c=clubNext(),b=(c&&clubBook(c))||gCur();return b?{n:S.name||'A reader',t:String(b.title).slice(0,120),k:fkOf(b),c:b.fl&&b.fl.c!=null?b.fl.c:null,g:Math.round(growth(b)*100)}:{n:S.name||'A reader'}};
async function frLoad(up){if(!Cloud.user){FR=null;return}try{if(up)await Cloud.rpc('my_card',{p_card:myCard()});FR=await Cloud.rpc('my_circle');if(!KEYS)KEYS=await Cloud.rpc('my_keys')}catch(e){FR=null;frMsg='Friends aren’t reachable right now.'}if(['friends','clubnight','hands'].includes(route()))softRender()}
const frFl=m=>{const c=m.card||{},k=BLOOM[c.k]?c.k:'rose',p=PALS[+c.c],o=clamp(num(c.g)/100,.05,1);return`<div class="frf"><svg viewBox="-60 -150 120 156"><path d="M0 0V-96" stroke="#5f8f62" stroke-width="4"/><path transform="translate(0 -34) scale(.5)" d="${GLEAF.def}" fill="#5f8f62"/><path transform="translate(0 -56) scale(-.5 .5)" d="${GLEAF.def}" fill="#7fae7f"/><g transform="translate(0 -96)">${headSVG(k,smooth(o),o,p?{a:p[1],z:p[2]}:null)}</g></svg><b>${esc(String(c.n||'A reader').slice(0,30))}${m.me?' (you)':''}</b><span>${c.t?esc(String(c.t).slice(0,60))+' · '+Math.round(o*100)+'%':'Between books'}</span></div>`};
const candle=`<svg class="cndl" viewBox="0 0 40 110" aria-hidden="true"><ellipse class="glw" cx="20" cy="30" rx="20" ry="26"/><path class="flm" d="M20 8C28 22 27 34 20 36C13 34 12 22 20 8Z"/><path d="M20 36V44" stroke="#3a2a1c" stroke-width="2"/><path d="M11 44H29V106H11Z" fill="#f3e6cc"/><path d="M11 44C11 54 15 52 15 62V44" fill="#e3d1ae"/></svg>`;
const clubQs=c=>{const q=String(c.questions||'').split(/\n|(?<=\?)\s+/).map(x=>x.trim()).filter(Boolean),b=clubBook(c)||clubSeed(c)||c,P=tkey(c.title)===tkey(JB0)?QCA:isNF(b)?QN:QF,h=[...c.title].reduce((a,x)=>a+x.charCodeAt(0),0);return[...q,...[0,1,2,3,4].map(i=>P[(h+i*8)%P.length][1])].slice(0,Math.max(5,q.length))};
V.clubnight=function(){const c=clubNext();if(!c)return`<div class="cn">${candle}<h1>Club night</h1><p>Add your next pick and its date under Picks, and the table will be set.</p></div>`;const b=clubBook(c),qs=S.quotes.filter(q=>tkey(q.title)===tkey(c.title)),d=dLeft(c.meet),r=b?rating(b):0;if(FR===undefined&&Cloud.user){FR=null;frLoad(true)}
 return`<div class="cn"><div class="cds">${candle}${candle}${candle}</div><p>${esc(S.clubName||'Book club')}</p><h1>${esc(c.title)}</h1><p>${esc(c.author||'')}</p><p class="gold">${c.dayTBD?'Date to be set':d===0?'Tonight':d===1?'Tomorrow':esc(prettyD(c.meet))}${c.time?' · '+esc(c.time):''}${c.host?' · at '+esc(c.host)+'’s':''}</p>${r?`<p>You gave it ${r.toFixed(2)} stars.</p>`:''}<div class="row" style="justify-content:center;margin:13px 0 0"><button class="btn p" data-so="inv">Share the invitation</button><button class="btn" data-so="cq">Share the questions</button></div></div>
 ${FR&&FR.members?`<section class="cnp"><h2>Around the table</h2><div class="frs">${FR.members.map(frFl).join('')}</div></section>`:''}
 <section class="cnp"><h2>To talk about</h2><ol>${clubQs(c).map(q=>`<li>${esc(q)}</li>`).join('')}</ol></section>${qs.length?`<section class="cnp"><h2>Lines you saved</h2>${qs.slice(0,8).map(q=>`<blockquote>${esc(q.quote)}</blockquote>`).join('')}</section>`:''}${b&&b.memory?`<section class="cnp"><h2>What you’ll remember</h2><p>${esc(b.memory)}</p></section>`:''}`};
V.friends=function(){if(FR===undefined&&Cloud.user){FR=null;frLoad(true)}if(!Cloud.user)return'<div class="emptyv">Sign in to grow a garden with friends.</div>';
 return`<section class="panel"><h2>${FR?esc(FR.name):'Grow with friends'}</h2>${FR?`<p class="note">Friends join with this code. They see your first name, your current book, and how far it’s grown. Nothing else.</p><div class="code"><b>${esc(FR.code)}</b><button class="btn sm" data-so="sharec">Share invite</button></div><div class="frs">${FR.members.map(frFl).join('')}</div><button class="btn sm" data-so="leave">Leave this garden</button>`:`<p class="note">Each friend gets her own private garden. Together you see one another’s flowers.</p><div class="nowf"><input class="in" id="frn" maxlength="60" placeholder="Name your group" aria-label="Group name"><button class="btn p" data-so="start">Start one</button></div><div class="nowf"><input class="in" id="frc" maxlength="12" autocapitalize="characters" placeholder="Or enter a code" aria-label="Group code"><button class="btn" data-so="join">Join</button></div>`}<p class="note" role="status">${esc(frMsg)}</p></section>
 <section class="panel" style="margin-top:14px"><h2>Leave a hidden note</h2><p class="note">It stays secret until they finish a book, then opens inside the flower.</p><div class="f"><label for="nc">Their garden code</label><input class="in" id="nc" maxlength="12" autocapitalize="characters"></div><div class="f"><label for="nf">From</label><input class="in" id="nf" maxlength="40" value="${esc(S.name||'')}"></div><div class="f"><label for="nb">Note</label><textarea class="in" id="nb" rows="4" maxlength="1000"></textarea></div><div class="row" style="margin:10px 0 0"><button class="btn p" data-so="note">Hide it</button><span class="note" id="nm" role="status"></span></div>${KEYS?`<p class="note" style="margin-top:13px">Your own garden code, for anyone who’d like to hide one for you: <b>${esc(KEYS.code)}</b></p>`:''}</section>${(S.kept||[]).length?`<h2 class="mh">Notes you’ve found</h2><div class="list">${S.kept.slice().reverse().map(n=>`<div class="panel"><p class="jtx">${esc(n.t)}</p><p class="note">${esc(n.f)} · ${esc(prettyD(n.d))}</p></div>`).join('')}</div>`:''}`};
const appURL=()=>location.href.split('#')[0].replace(/index\.html.*$/,'').split('?')[0];
async function shareText(text,title){try{if(navigator.share){await navigator.share({title,text});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(text);toast('Copied.')}catch(e){toast('Copying was blocked here.')}}
/* hidden notes open when a book is finished */
const cel0=celebrate;celebrate=function(b){cel0(b);const j=$('.joyb');if(j)j.insertAdjacentHTML('beforeend','<button class="btn" data-so="topress">Share this bloom</button>');prSel=b.id;if(!Cloud.user)return;Cloud.rpc('open_note').then(n=>{if(!n||!n.body)return;S.kept=[...(S.kept||[]),{f:n.sender,t:n.body,d:todayISO()}];save('meta');clearTimeout(joyT);const c=$('#joy .joyc');if(!c)return;c.insertAdjacentHTML('beforeend','<button class="env" data-so="env"><span>♥</span>Something was tucked in the petals</button>');c.lastElementChild.scrollIntoView({block:'center',behavior:'smooth'})}).catch(()=>{});Cloud.rpc('my_card',{p_card:myCard()}).catch(()=>{})};

/* ========== hands-free timing ========== */
V.hands=function(){if(Cloud.user&&!KEYS)frLoad();const on=lookOf().hf;return`<section class="panel"><h2>Let Kindle start the timer</h2><p>Apple’s free Shortcuts app can tell your garden when you open and leave Kindle. Set it up once on the iPad.</p>${!Cloud.user?'<p class="note">Sign in first.</p>':`<label class="ck"><input type="checkbox" id="hfon"${on?' checked':''}>Hands-free is on</label>${KEYS?`<ol class="hfl"><li>Open <b>Shortcuts</b>, tap <b>Automation</b>, then <b>+</b>, then <b>App</b>.</li><li>Choose <b>Kindle</b>, tick <b>Is Opened</b>, and choose <b>Run Immediately</b>. Tap Next, then <b>New Blank Automation</b>.</li><li>Add the action <b>Get Contents of URL</b> and paste this address:<button class="btn sm" data-so="cp" data-v="${esc(Cloud.url+'/rest/v1/rpc/tap')}">Copy address</button></li><li>Tap the arrow. Set Method to <b>POST</b>. Under Headers add <b>apikey</b>:<button class="btn sm" data-so="cp" data-v="${esc(Cloud.key)}">Copy apikey</button></li><li>Set Request Body to <b>JSON</b> and add two Text fields: <b>p_token</b> <button class="btn sm" data-so="cp" data-v="${esc(KEYS.token)}">Copy p_token</button> and <b>p_action</b>, which is the word <b>start</b>.</li><li>Make a second automation the same way, with <b>Is Closed</b> and the word <b>stop</b>.</li></ol><p class="note">Keep p_token private, like a password. It can only start and stop the timer. For Audible, use the Listen button instead, because books keep playing after the app closes.</p>`:'<p class="note">Getting your private token…</p>'}`}</section>`};
let tapBusy=false;
async function tapIn(){if(tapBusy||!Cloud.user||!refs||!lookOf().hf)return;tapBusy=true;try{const L=await Cloud.rpc('get_taps')||[];let op=null,ch=false;const put=(id,a,b)=>{let x=S.sess.find(s=>s.id==='tp'+id);if(x&&x.done)return;const bk=(gCur()||{}).id;if(!bk&&!x)return;if(b&&b-a<6e4&&!x)return;if(!x){x={id:'tp'+id,d:isoOf(new Date(a)),dev:'tap',dn:'Kindle',kind:'read',book:bk,segs:[],on:0};S.sess.push(x);ch=true}if(b){x.on=0;x.segs=b-a>=6e4?[[a,Math.min(b,a+4*36e5)]]:[];x.done=1;ch=true}else if(!x.on&&Date.now()-a<4*36e5){x.on=a;ch=true}};
 L.forEach(t=>{const at=num(t.at);if(t.action==='start'){if(!op||at-op.at>4*36e5)op={id:t.id,at}}else if(op){put(op.id,op.at,at);op=null}});if(op&&Date.now()-op.at<4*36e5)put(op.id,op.at,0);
 if(ch){normDays();save('sess','days');if(route()==='home')softRender()}}catch(e){}tapBusy=false}
setInterval(()=>{if(document.visibilityState==='visible')tapIn()},45000);setTimeout(tapIn,6000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(tapIn,800)});
document.addEventListener('change',e=>{if(e.target.id==='hfon'){setLook('hf',e.target.checked);tapIn()}});

document.addEventListener('click',async e=>{const t=e.target.closest('[data-so]');if(!t)return;const a=t.dataset.so,v=t.dataset.v;
 try{
 if(a==='press'){const b=S.books.find(x=>x.id===t.dataset.id),r=rating(b);await cardPNG({svg:mini(b,170),vb:'-110 -250 220 270',box:[270,110,540,663],name:'pressed-flower.png',lines:{y:880,l:[[b.title,66],[b.author,38],[r?'★'.repeat(Math.round(r))+'  '+r.toFixed(2):'',42],[b.memory?'“'+b.memory+'”':'',34]]}})}
 if(a==='topress'){joyOff();location.hash='press';render()}
 if(a==='bqm'){bqM=v;render()}
 if(a==='bq'){const L=S.books.filter(b=>b.month===v&&isRead(b));await cardPNG({svg:bouquet(L),vb:'-190 -330 380 390',box:[150,130,780,800],name:'bouquet.png',lines:{y:1050,l:[[v,74],[`${pl(L.length,'book')}${S.name?' from '+S.name+'’s garden':''}`,40]]}})}
 if(a==='inv'){const c=clubNext();await cardPNG({night:true,svg:mini(clubBook(c)||c,150),vb:'-110 -230 220 250',box:[340,95,400,455],name:'book-club-night.png',lines:{y:700,l:[[S.clubName||'Book club night',40],[' ',8],[c.title,76],[c.author,38],[c.dayTBD?'':prettyD(c.meet)+(c.time?' · '+c.time:''),46],[c.host?'at '+c.host+'’s':'',38]]}})}
 if(a==='cq'){const c=clubNext();await shareText(`${c.title}: questions for book club\n\n${clubQs(c).map((q,i)=>`${i+1}. ${q}`).join('\n\n')}`,'Book club questions')}
 if(a==='sharec')await shareText(`Grow a reading garden with me. Open ${appURL()}, make an account, then go to Book club, Friends, and enter the code ${FR.code}`,'Reading Garden');
 if(a==='start'||a==='join'){frMsg='';const r=a==='start'?await Cloud.rpc('start_circle',{p_name:$('#frn').value.trim()||'Our garden'}):await Cloud.rpc('join_circle',{p_code:$('#frc').value});if(!r)frMsg='That code didn’t match a group.';else FR=r;await frLoad(true);render()}
 if(a==='leave'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again to leave';return}await Cloud.rpc('leave_circle');FR=null;render()}
 if(a==='note'){const m=$('#nm'),x=$('#nb').value.trim();if(!x||!$('#nc').value.trim()){m.textContent='Add their code and a note.';return}const ok=await Cloud.rpc('leave_note',{p_code:$('#nc').value,p_from:$('#nf').value.trim()||'Someone who loves you',p_text:x});m.textContent=ok?'Hidden. They’ll find it when a book is finished.':'That code didn’t match a garden.';if(ok)$('#nb').value=''}
 if(a==='env'){const n=(S.kept||[])[S.kept.length-1];t.outerHTML=`<div class="letter"><p>${esc(n.t)}</p><b>${esc(n.f)}</b></div>`}
 if(a==='cp'){await navigator.clipboard.writeText(v);toast('Copied.')}
 }catch(x){toast(/sign in/i.test(x.message||'')?'Sign in first.':'That didn’t work. Check your connection and try again.')}});

/* ========== her cycle: private, saved with the account ========== */
const CN=['Inner winter','Inner spring','Inner summer','Inner autumn'],CW=['Rest is holy work. Let the soft things go.','Something green is stirring. Follow it.','You are in full bloom. Be seen.','Gather your harvest. Keep what is true.'],CC=['#a3486a','#8ba675','#dcae58','#9277a4'],CF=['Tender','Glowing','Tired','Creative','Crampy','Calm','Wild','Weepy'];
const cArr=()=>Array.isArray(S.cycle)?S.cycle:(S.cycle=[]),cGap=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5),cSet=()=>({len:28,bl:5,...(S.cycset||{})}),cNice=d=>d.toLocaleDateString(undefined,{month:'long',day:'numeric'});
function cEdit(d,f){const a=cArr(),i=a.findIndex(x=>x.id===d),x=i<0?{id:d}:{...a[i]};f(x);const keep=x.st||(x.f&&x.f.length)||x.n;S.cycle=a.filter(y=>y.id!==d);if(keep)S.cycle.push(x);save('meta')}
const cStarts=()=>cArr().filter(x=>x.st).map(x=>x.id).sort();
function cWhere(){const T=todayISO(),s=cStarts().filter(x=>x<=T),o=cSet(),g=s.slice(1).map((x,i)=>cGap(s[i],x)).filter(x=>x>17&&x<61).slice(-6),L=g.length?Math.round(g.reduce((a,b)=>a+b)/g.length):o.len,last=s[s.length-1];return{L,last,bl:o.bl,day:last?cGap(last,T)+1:0,ov:Math.max(o.bl+2,L-14)}}
const cPh=(d,w)=>d<=w.bl?0:d<w.ov-1?1:d<=w.ov+1?2:3;
function cHTML(){const w=cWhere(),T=todayISO(),t=cArr().find(x=>x.id===T)||{},o=cSet();let p='';for(let i=1;i<=w.L;i++){const on=i===w.day;p+=`<path transform="rotate(${(i-1)/w.L*360} 160 160)" d="M160 ${on?8:22}Q${160+367/w.L} 46 160 72Q${160-367/w.L} 46 160 ${on?8:22}Z" fill="${CC[cPh(i,w)]}" opacity="${w.day&&i<=w.day?1:.4}"${on?' stroke="#4a2f45" stroke-width="3"':''}/>`}
 let m;if(!w.day)m='When your next cycle begins, tap below. Or add an earlier first day further down.';else if(w.day>w.L)m='She is taking her own time. Every body keeps its own moon.';else{const n=new Date(w.last+'T12:00'),k=w.L-w.day+1,h=cPh(w.day,w);n.setDate(n.getDate()+w.L);m=`${CN[h]}. ${CW[h]} Her next winter may come around ${cNice(n)}, in ${k} ${k===1?'day':'days'}.`}
 return`<div class="cyc"><h1>The moon room</h1><div class="cwrap"><svg viewBox="0 0 320 320" class="cwheel" role="img" aria-label="${w.day?`Day ${w.day} of about ${w.L}`:'An empty cycle wheel'}">${p}<path d="M126 124a20 20 0 1 0 0 36a24 24 0 0 1 0-36ZM194 124a20 20 0 1 1 0 36a24 24 0 0 0 0-36Z" fill="#c9a24f"/><text x="160" y="207" text-anchor="middle">${w.day?'Day '+w.day:'Welcome'}</text></svg><div class="cmoon">${moonSVG(moonDeg())}</div></div><p class="cw">${m}</p><button class="cb" data-cy="begin">${t.st?'Began today. Tap to undo':'And so it begins...'}</button>
 <section><h2>How is she today?</h2><div class="cr">${CF.map(f=>`<button data-cy="feel" data-v="${f}" aria-pressed="${(t.f||[]).includes(f)}">${f}</button>`).join('')}</div><textarea id="cynote" rows="3" maxlength="2000" placeholder="A few words, only for you" aria-label="A note about today">${esc(t.n||'')}</textarea></section>
 <section><h2>The wheel of seasons</h2>${['Bleeding. Rest, dream, let go.','After. New seeds, new pages.','Around ovulation. Full bloom.','Before. Gather in, tell the truth.'].map((x,i)=>`<p><i style="background:${CC[i]}"></i><b>${CN[i]}.</b> ${x}</p>`).join('')}</section>
 <section><h2>Her cycles</h2><div class="cr"><input type="date" id="cyd" max="${T}" aria-label="First day of an earlier cycle"><button data-cy="add">Add a first day</button></div>${cStarts().reverse().map(d=>`<p class="cl"><span>${cNice(new Date(d+'T12:00'))}, ${d.slice(0,4)}</span><button data-cy="rm" data-v="${d}" aria-label="Remove ${d}">Remove</button></p>`).join('')}<div class="cr"><label>Usual length <input type="number" data-cys="len" min="18" max="60" value="${o.len}"></label><label>Bleeding days <input type="number" data-cys="bl" min="1" max="12" value="${o.bl}"></label></div></section><p class="cn">The dates are gentle guesses, so please don’t rely on them for birth control or trying to conceive. Only your account can see this room.</p></div>`}
V.cycle=cHTML;
document.addEventListener('click',e=>{const t=e.target.closest('[data-cy]');if(!t)return;const a=t.dataset.cy,v=t.dataset.v,T=todayISO();
 if(a==='begin')cEdit(T,x=>{if(x.st)delete x.st;else x.st=1});
 if(a==='feel')cEdit(T,x=>{x.f=(x.f||[]).includes(v)?x.f.filter(y=>y!==v):[...(x.f||[]),v]});
 if(a==='rm')cEdit(v,x=>{delete x.st});
 if(a==='add'){const d=$('#cyd').value;if(!d||d>T)return;cEdit(d,x=>{x.st=1})}
 const y=scrollY;render();scrollTo(0,y)});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.cys;if(k){const[a,b]=k==='len'?[18,60]:[1,12];S.cycset={...cSet(),[k]:Math.min(b,Math.max(a,Math.round(+e.target.value)||a))};save('meta');render()}});
let cyTmr=0;document.addEventListener('input',e=>{if(e.target.id!=='cynote')return;const v=e.target.value,d=todayISO();clearTimeout(cyTmr);const f=()=>cEdit(d,x=>{if(v.trim())x.n=v;else delete x.n});cyTmr=setTimeout(f,500)});
document.addEventListener('focusout',e=>{if(e.target.id==='cynote'){clearTimeout(cyTmr);const v=e.target.value;cEdit(todayISO(),x=>{if(v.trim())x.n=v;else delete x.n})}});

window.addEventListener('hashchange',()=>{wDay='';if(!spinning)pick=null;render();scrollTo(0,0)});
/* Round 4 bridge: lets round4.js reach the app. Keep this line just above the last render(). */
window.RG={V,TABS,MOREG,O,DECK,GEMS,esc,uid,isRead,tkey,todayISO,moonDeg,save,toast,openEd,get S(){return S},get E(){return E},get DL(){return DL},get render(){return render},get drawEd(){return drawEd},
 /* Round 5: the watercolor flowers paint through these */ BLOOM,FK,STEM,GLEAF,PALS,hexMix,gCur,species,get headSVG(){return headSVG},set headSVG(f){headSVG=f},get fkOf(){return fkOf},set fkOf(f){fkOf=f},get palOf(){return palOf},set palOf(f){palOf=f},get studio(){return studio},set studio(f){studio=f},get bigFlower(){return bigFlower},set bigFlower(f){bigFlower=f},
 /* Round 16 */ martinSeason,get isEve(){return isEve},martins,
 /* Round 6 */ NAV,IC,upDay,get push(){return push},get dirtyN(){return dirty.size},get prog(){return prog},set prog(f){prog=f},set render(f){render=f}};
window.RG5={mini,get headSVG(){return headSVG},get fkOf(){return fkOf},get palOf(){return palOf},growth,gCur,rating,num,isNF,monthOf,prettyD,waterStreaks,YB,frLoad,get curMonth(){return curMonth},get FR(){return FR}};
window.RG6H={FK,SPFOR,SPECIES,species,gl,cover,plant,fmtN,prettyD,jbook,setLook};
/* Round 10 */ const moodBox=()=>{if(!SAMPLE)return'';const pool=seedPool();return`<section class="panel r11-mood"><h2>Or describe it</h2><div class="sd-mood"><input class="in" id="mood" placeholder="Cozy and short, make me cry…" value="${esc(moodText)}" aria-label="Describe a reading mood"><button class="btn" id="moodgo"${moodBusy||!pool.length?' disabled':''}>${moodBusy?'Choosing…':'Find a seed'}</button></div>${moodCards(pool)}</section>`};
window.RG10={moodBox,SPEC,O,dayOf,cWhere,cPh,CN,stats,YB,tmTotals,isoOf,yestISO,waterStreaks,get curMonth(){return curMonth}};
render();
}
