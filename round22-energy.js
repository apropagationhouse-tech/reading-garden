/* Reading Garden, Round 22: the Energy Garden, in the Lab.
   Abbie's energy accounting garden (Energy Accounting by Maja Toudal and Dr Tony Attwood),
   built from the App Concept doc's Energy Garden tab with all eight choices settled.
   Plant what fills you, harvest what it costs. Two raised beds by the Lab's south glass.
   Everything is kept in S.r16.eg, inside meta, so it travels between devices like Round 19.
   No new SQL. Open it from More > In the house > Energy Garden, or #energy.
   G.r22 exposes open() and resting(date) for the Library aquarium and the other rooms later. */
(() => {
const G = window.RG; if (!G || !G.V) return;
const V = G.V, $ = s => document.querySelector(s);
const route = () => location.hash.slice(1);
const LIB=[["Work shift", "w", 6, 4, 8, ["Social", "Physical"], "Work"], ["Meetings", "w", 5, 3, 7, ["Social", "Mental"], "Work"], ["Customers or clients", "w", 6, 3, 9, ["Social", "Emotional"], "Work"], ["Email & messages", "w", 3, 1, 5, ["Mental"], "Work"], ["Commuting or driving", "w", 3, 2, 6, ["Sensory", "Mental"], "Work"], ["Deadlines or pressure", "w", 6, 4, 9, ["Mental", "Emotional"], "Work"], ["Being interrupted", "w", 4, 2, 6, ["Mental"], "Work"], ["Learning something new", "w", 4, 2, 7, ["Mental"], "Work"], ["Phone calls", "w", 4, 2, 7, ["Social"], "Work"], ["Masking at work", "w", 6, 4, 9, ["Social", "Emotional"], "Work"], ["Lunch break alone", "d", 3, 2, 5, [], "Work"], ["Finishing a task", "d", 2, 0, 0, [], "Work"], ["Working in a quiet spot", "d", 3, 0, 0, [], "Work"], ["Headphones & focus music", "d", 2, 0, 0, [], "Work"], ["Chores", "w", 3, 1, 5, ["Physical"], "Home & body"], ["Cooking a meal", "w", 3, 2, 5, ["Physical", "Mental"], "Home & body"], ["Grocery shopping", "w", 4, 2, 7, ["Sensory", "Physical"], "Home & body"], ["Getting ready when low", "w", 2, 1, 4, ["Physical"], "Home & body"], ["Poor sleep", "w", 5, 3, 8, ["Physical"], "Home & body"], ["Skipped a meal or hungry", "w", 4, 2, 6, ["Physical"], "Home & body"], ["Pain or feeling unwell", "w", 6, 3, 10, ["Physical"], "Home & body"], ["Appointments & errands", "w", 5, 3, 8, ["Social", "Mental"], "Home & body"], ["Paperwork & bills", "w", 4, 2, 7, ["Mental", "Emotional"], "Home & body"], ["Lots of decisions", "w", 3, 2, 6, ["Mental"], "Home & body"], ["Good night's sleep", "d", 5, 3, 7, [], "Home & body"], ["Nap or lying down", "d", 4, 2, 5, [], "Home & body"], ["A nourishing meal", "d", 3, 0, 0, [], "Home & body"], ["Warm bath or shower", "d", 3, 0, 0, [], "Home & body"], ["Gentle stretching or yoga", "d", 3, 2, 5, [], "Home & body"], ["Cozy clothes & blanket", "d", 2, 0, 0, [], "Home & body"], ["Tidy, calm space", "d", 2, 0, 0, [], "Home & body"], ["Social gathering", "w", 5, 2, 8, ["Social", "Sensory"], "Social & family"], ["Texting & group chats", "w", 2, 1, 4, ["Social"], "Social & family"], ["Visiting family", "w", 5, 2, 8, ["Social", "Emotional"], "Social & family"], ["Conflict or hard conversation", "w", 7, 5, 10, ["Emotional", "Social"], "Social & family"], ["Small talk", "w", 3, 1, 5, ["Social"], "Social & family"], ["Hosting guests", "w", 6, 4, 9, ["Social", "Physical"], "Social & family"], ["People around all day", "w", 5, 3, 8, ["Social"], "Social & family"], ["Unexpected plans or changes", "w", 5, 2, 8, ["Emotional", "Mental"], "Social & family"], ["Time with a close friend", "d", 4, 2, 6, [], "Social & family"], ["Quality time with partner", "d", 4, 2, 6, [], "Social & family"], ["Quiet time together", "d", 3, 0, 0, [], "Social & family"], ["Unmasked time", "d", 5, 3, 7, [], "Social & family"], ["Saying no to something", "d", 2, 0, 0, [], "Social & family"], ["A good laugh", "d", 3, 0, 0, [], "Social & family"], ["Loud noise", "w", 5, 3, 8, ["Sensory"], "Sensory & nature"], ["Bright or fluorescent light", "w", 4, 2, 6, ["Sensory"], "Sensory & nature"], ["Crowds", "w", 6, 4, 9, ["Sensory", "Social"], "Sensory & nature"], ["Strong smells", "w", 3, 1, 5, ["Sensory"], "Sensory & nature"], ["Scratchy clothes or textures", "w", 3, 0, 0, ["Sensory"], "Sensory & nature"], ["Too hot or too cold", "w", 3, 2, 5, ["Sensory", "Physical"], "Sensory & nature"], ["Screens for hours", "w", 3, 2, 5, ["Sensory", "Mental"], "Sensory & nature"], ["Tending plants", "d", 5, 3, 7, [], "Sensory & nature"], ["Walk in nature", "d", 5, 3, 8, [], "Sensory & nature"], ["Sitting in the sun", "d", 3, 0, 0, [], "Sensory & nature"], ["Time with a pet", "d", 3, 0, 0, [], "Sensory & nature"], ["Stimming freely", "d", 4, 0, 0, [], "Sensory & nature"], ["Quiet, dim room", "d", 4, 2, 6, [], "Sensory & nature"], ["Favorite music", "d", 3, 0, 0, [], "Sensory & nature"], ["Special interest time", "d", 5, 3, 8, [], "Sensory & nature"], ["Reading", "d", 3, 2, 5, [], "Sensory & nature"], ["Creative time", "d", 4, 2, 7, [], "Sensory & nature"], ["Weighted blanket or deep pressure", "d", 3, 0, 0, [], "Sensory & nature"], ["Watching the sky or birds", "d", 2, 0, 0, [], "Sensory & nature"]];
const KINDS=['Social','Sensory','Physical','Mental','Emotional'];
const FAMDEF={Social:'Clover',Sensory:'Lavender',Physical:'Fern',Mental:'Rosemary',Emotional:'Rose'};
const FAMCOL={Social:['#7f9e6a','#e8cfd8'],Sensory:['#8ea08a','#9b8cc4'],Physical:['#6f9460','#8fb07a'],Mental:['#6e8a78','#8fa6c9'],Emotional:['#6d8a5c','#d18a8f']};
const AREAKIND={'Work':'Mental','Home & body':'Physical','Social & family':'Social','Sensory & nature':'Sensory','My own':'Emotional'};
const AREAS=['Work','Home & body','Social & family','Sensory & nature','My own'];
const SIGNS=['Meltdown','Shutdown','Extra sensory-sensitive','Headache or pain','Hard to find words','Irritable','Foggy or forgetful','Craving to be alone'];
const STILL=['Quiet, dim room','Nap or lying down','Weighted blanket or deep pressure','Favorite music','Warm bath or shower','Cozy clothes & blanket','Watching the sky or birds','Reading','Stimming freely'];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function pd(s){const a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2])}
function shift(s,n){const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)}
const today=()=>ymd(new Date());
function starter(){return LIB.map(x=>({id:nid(),name:x[0],type:x[1],value:x[2],lo:x[3]||null,hi:x[4]||null,kinds:x[5].length?x[5]:[AREAKIND[x[6]]],cat:x[6],tip:'',enrich:''}))}

/* ---------- storage: S.r16.eg, saved with meta ---------- */
const SETDEF={stake:'',fam:clone(FAMDEF),rooms:null,firstDone:false};
const S={};
function store(){const s=G.S;if(!s.r16||typeof s.r16!=='object')s.r16={};const e=s.r16.eg&&typeof s.r16.eg==='object'?s.r16.eg:(s.r16.eg={});
  if(!Array.isArray(e.activities)||!e.activities.length)e.activities=starter();if(!e.days||typeof e.days!=='object')e.days={};if(!('limit' in e))e.limit=null;
  e.settings=Object.assign(clone(SETDEF),e.settings||{});if(!e.settings.fam)e.settings.fam=clone(FAMDEF);return e}
['activities','days','limit','settings'].forEach(k=>Object.defineProperty(S,k,{get(){return store()[k]},set(v){store()[k]=v},enumerable:true}));
let ptm=0;function persist(){clearTimeout(ptm);ptm=setTimeout(()=>{try{G.save('meta')}catch(e){}},500)}
let cur=today();

/* ---------- model ---------- */
function getDay(d){return S.days[d]||{entries:[],am:null,pm:null,note:'',signs:[]}}
function day(d){if(!S.days[d])S.days[d]={entries:[],am:null,pm:null,note:'',signs:[]};const x=S.days[d];x.entries=x.entries||[];x.signs=x.signs||[];return x}
function act(id){return S.activities.find(a=>a.id===id)}
function bounds(e){const a=act(e.actId);return a&&a.lo&&a.hi?[a.lo,a.hi]:[1,10]}
function kindsOf(e){const a=act(e.actId);return (e.kinds&&e.kinds.length?e.kinds:(a&&a.kinds&&a.kinds.length?a.kinds:[AREAKIND[(a&&a.cat)||'My own']]))}
function totals(d,withPlan){let dep=0,wd=0;getDay(d).entries.forEach(e=>{if(e.planned&&!withPlan)return;if(e.type==='d')dep+=e.value;else wd+=e.value});return{dep,wd,bal:dep-wd}}
const isFuture=d=>d>today();
function resting(d){if(isFuture(d))return false;const g=getDay(d),t=totals(d);return (g.entries.some(e=>!e.planned)&&t.bal<0)||(g.signs||[]).length>=2||(S.limit!=null&&t.wd>S.limit)}
function words(d){
  const g=getDay(d),t=totals(d,isFuture(d));
  if(isFuture(d))return g.entries.length?(t.bal>=0?'Sketched in pencil, and the plan leaves some to spare.':'Sketched in pencil, and the plan runs thin. Room for rest?'):'An open day. Sketch what you expect, in pencil.';
  if(!g.entries.some(e=>!e.planned))return g.entries.length?'Pencil plans waiting. Tap the slate to confirm what happened.':'Nothing planted or harvested yet today.';
  if(S.limit!=null&&t.wd>S.limit)return'Past your limit for today. Rest counts as something you do.';
  if(t.bal>=8)return'In the black, with plenty to spare.';
  if(t.bal>=1)return'In the black, with some to spare.';
  if(t.bal===0)return'Just even, like still water.';
  if(t.bal>=-7)return'A little in the red. A resting day may help.';
  return'In the red. Today is a resting day.';
}
function fmt(d){return pd(d).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}
function rel(d){const t=today();if(d===t)return'Today';if(d===shift(t,1))return'Tomorrow';if(d===shift(t,-1))return'Yesterday';return pd(d).toLocaleDateString(undefined,{weekday:'long'})}

/* ---------- drawing ---------- */
function lightFor(rest){if(rest)return['var(--grey)','var(--grey)'];const h=new Date().getHours();
  if(cur!==today())return['var(--glass)','var(--glass2)'];
  if(h<7||h>=20)return['var(--ld0)','var(--ld1)'];
  if(h>=16)return['var(--ld2)','var(--ld3)'];
  return['var(--glass)','var(--glass2)']}
function plantSVG(x,y,v,kind,frac,mode,i){
  const fam=FAMCOL[kind]||FAMCOL.Emotional,lf=fam[0],fl=fam[1];
  const pencil=mode==='pencil',rest=mode==='rest';
  const s=pencil?'var(--pencil)':'var(--sepia)';
  const f=c=>pencil?'none':c;
  const hFull=16+v*6.5,h=Math.max(9,hFull*(frac<1?(.3+.7*frac):1));
  const cut=frac<=0;
  let g=`<g class="${(!RM&&mode==='new')?'grow':''}" ${pencil?'stroke-dasharray="2 2"':''}>`;
  g+=`<path d="M${x} ${y} q ${(i%2?2:-2)} ${-h/2} 0 ${-h}" stroke="${s}" stroke-width="1.2" fill="none"/>`;
  if(cut){g+=`<path d="M${x-3} ${y-h} l6 -2" stroke="${s}" stroke-width="1"/>`;for(let k=-1;k<=1;k+=2)g+=`<ellipse cx="${x+k*4}" cy="${y-3}" rx="4.5" ry="2" transform="rotate(${k*-18} ${x} ${y-3})" fill="${f(lf)}" fill-opacity=".65" stroke="${s}" stroke-width=".6"/>`;return g+'</g>'}
  const pairs=1+Math.floor(v/3);
  for(let k=0;k<pairs;k++){const yy=y-h*(.2+.65*k/Math.max(1,pairs)),L=6+v*.85;
    const a=rest?-72:-28;
    if(kind==='Physical'){g+=`<path d="M${x} ${yy} q ${L} -2 ${L+3} ${rest?-8:-1}" stroke="${s}" stroke-width=".9" fill="none"/><path d="M${x} ${yy} q ${-L} -2 ${-L-3} ${rest?-8:-1}" stroke="${s}" stroke-width=".9" fill="none"/>`;continue}
    const rx=kind==='Sensory'||kind==='Mental'?L*.55:L*.7,ry=kind==='Sensory'||kind==='Mental'?1.8:3.4;
    g+=`<ellipse cx="${x+rx}" cy="${yy}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${yy})" fill="${f(lf)}" fill-opacity=".8" stroke="${s}" stroke-width=".7"/>`;
    g+=`<ellipse cx="${x-rx}" cy="${yy}" rx="${rx}" ry="${ry}" transform="rotate(${-a} ${x} ${yy})" fill="${f(lf)}" fill-opacity=".8" stroke="${s}" stroke-width=".7"/>`;
  }
  const top=y-h;
  if(v>=7&&frac>.6&&!rest){
    if(kind==='Sensory')for(let k=0;k<5;k++)g+=`<circle cx="${x}" cy="${top+k*2.6}" r="1.8" fill="${f(fl)}" stroke="${s}" stroke-width=".4"/>`;
    else if(kind==='Mental')for(let k=0;k<3;k++)g+=`<circle cx="${x+(k-1)*3}" cy="${top+2+k%2*2}" r="1.5" fill="${f(fl)}" stroke="${s}" stroke-width=".4"/>`;
    else if(kind==='Physical')g+=`<path d="M${x} ${top} a3 3 0 1 1 2 -3" stroke="${s}" stroke-width="1" fill="none"/>`;
    else if(kind==='Social')for(let k=0;k<3;k++){const an=k*2.1;g+=`<circle cx="${x+Math.cos(an)*2.6}" cy="${top+Math.sin(an)*2.6}" r="2.6" fill="${f(fl)}" stroke="${s}" stroke-width=".4"/>`}
    else g+=`<circle cx="${x}" cy="${top}" r="4.6" fill="${f(fl)}" fill-opacity=".9" stroke="${s}" stroke-width=".7"/><path d="M${x-2} ${top} q2 -3 4 0 q-2 2 -4 0" stroke="${s}" stroke-width=".5" fill="none"/>`;
  }else if(v>=4&&!rest){g+=`<circle cx="${x}" cy="${top}" r="1.8" fill="${f(fl)}" fill-opacity=".7" stroke="${s}" stroke-width=".4"/>`}
  return g+'</g>';
}
let lastCount=0;
function scene(){
  const g=getDay(cur),fut=isFuture(cur),rest=resting(cur),[c1,c2]=lightFor(rest);
  const deps=g.entries.filter(e=>e.type==='d'),wds=g.entries.filter(e=>e.type==='w');
  const live=e=>!e.planned||fut;
  const dsum=deps.filter(live).reduce((a,e)=>a+e.value,0),wsum=wds.filter(live).reduce((a,e)=>a+e.value,0);
  const keep=dsum?clamp(1-wsum/dsum,0,1):1;
  const plants=deps.map(e=>({e,frac:live(e)?keep:1}));
  const over=wsum>dsum&&wsum>0;
  const n=plants.length,x0=98,x1=236,step=n>1?(x1-x0)/(n-1):0;
  let wash='';
  let P='';plants.forEach((p,i)=>{const x=n>1?x0+i*step:(x0+x1)/2;if(!(p.e.planned||fut)){const c=(FAMCOL[kindsOf(p.e)[0]]||FAMCOL.Emotional)[0];wash+=`<ellipse cx="${x}" cy="${160-p.e.value*2.2*Math.max(.3,p.frac)}" rx="${8+p.e.value*1.3}" ry="${10+p.e.value*2.6*Math.max(.3,p.frac)}" fill="${c}" fill-opacity="${rest?.10:.16}"/>`}const mode=(p.e.planned||fut)?'pencil':rest?'rest':(i>=lastCount&&cur===today()?'new':'');P+=plantSVG(x,171-(i%3)*1.5,p.e.value,kindsOf(p.e)[0],p.frac,mode,i)});
  lastCount=n;
  let straw='';if(over||(rest&&n===0)){for(let i=0;i<34;i++){const x=40+i*6.1+(i%3),y=168+(i%4);straw+=`<path d="M${x} ${y} l${4+(i%3)} ${i%2?-2:1}" stroke="var(--ld4)" stroke-width="1.2"/>`}}
  let basket='';wds.forEach((e,i)=>{const k=kindsOf(e);const c=(FAMCOL[k[0]]||FAMCOL.Emotional)[0],c2b=(FAMCOL[k[1]||k[0]]||FAMCOL.Emotional)[1];const xx=220+(i%7)*4.5,len=10+e.value*2;
    basket+=`<path d="M${xx} 226 l ${-3+(i%3)*2} ${-len}" stroke="${(e.planned||fut)?'var(--pencil)':c}" stroke-width="1.3" ${(e.planned||fut)?'stroke-dasharray="2 2"':''}/><circle cx="${xx-3+(i%3)*2}" cy="${226-len}" r="1.6" fill="${(e.planned||fut)?'none':c2b}" stroke="var(--sepia)" stroke-width=".4"/>`});
  let season='';for(let i=13;i>=0;i--){const d=shift(today(),-i),t=totals(d),has=getDay(d).entries.some(e=>!e.planned);const w=has?clamp(10+(t.bal+10)*2.4,4,60):0;const y=160+(13-i)*1.55;
    season+=has?`<line x1="276" y1="${y}" x2="${276+w}" y2="${y}" stroke="${resting(d)?'var(--pencil)':'var(--leaf)'}" stroke-width="1.1" stroke-linecap="round"/>`:''}
  const signs=(g.signs||[]).length,needle=clamp(-40+signs*22,-40,60);
  const can=g.pm!=null?g.pm:g.am;const canFill=can==null?0:can/10;
  const stake=S.settings.stake||'';
  const panes=[0,1,2,3,4,5].map(i=>`<rect x="${i*60}" y="0" width="60" height="148" fill="url(#lt)"/><line x1="${i*60}" y1="0" x2="${i*60}" y2="148" stroke="var(--sepia)" stroke-opacity=".35" stroke-width="1.5"/>`).join('');
  return cssify(`<svg viewBox="0 0 360 260" role="img" aria-label="Today's bed and the season bed by the south glass">
  <defs><linearGradient id="eg-lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
  <filter id="eg-wc"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
  <filter id="eg-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><radialGradient id="eg-glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
  <g filter="url(#wc)">${panes}${rest?"":`<path d="M150 0 L230 0 L120 148 L40 148Z" fill="#fff6d8" style="opacity:var(--shaft)"/>`}<line x1="0" y1="74" x2="360" y2="74" stroke="var(--sepia)" stroke-opacity=".3"/>
   <path d="M20 148 q10 -60 30 -70 q18 12 22 70z M110 148 q8 -44 26 -52 q14 10 18 52z M300 148 q12 -70 34 -80 q20 16 22 80z" fill="var(--leaf)" fill-opacity="${rest?.12:.22}"/>
   <rect x="0" y="148" width="360" height="112" fill="var(--floor)"/>
   <path d="M0 196 H360 M0 238 H360 M70 148 V260 M180 148 V260 M290 148 V260" stroke="var(--line)" stroke-width="1"/>
   <rect x="262" y="150" width="90" height="34" rx="2" fill="var(--wood2)" fill-opacity=".55"/><rect x="264" y="152" width="86" height="8" fill="var(--soil)" fill-opacity=".6"/>
   <rect x="30" y="166" width="220" height="10" rx="3" fill="var(--soil)"/>
   <rect x="28" y="172" width="224" height="44" rx="3" fill="var(--wood)"/><path d="M28 186 H252 M28 200 H252" stroke="var(--wood2)" stroke-width="1.2"/>
  </g>
  <g>${season}</g>
  <g class="hot" data-eghot="season" tabindex="0" role="button" aria-label="Season bed: the last six weeks"><rect x="262" y="150" width="90" height="34" fill="transparent"/></g>
  ${straw}<g filter="url(#soft)">${wash}</g><g>${P}</g>
  <g class="hot" data-eghot="slate" tabindex="0" role="button" aria-label="Slate: the day's account"><rect x="36" y="118" width="48" height="34" rx="3" fill="var(--ld5)" stroke="var(--wood2)" stroke-width="3"/><line x1="60" y1="152" x2="60" y2="170" stroke="var(--wood2)" stroke-width="3"/>
   <text x="60" y="139" text-anchor="middle" font-family="Caveat,cursive" font-size="12" fill="#eee" textLength="38" lengthAdjust="spacingAndGlyphs">${fut?'pencil':(totals(cur).bal>=0?'in the black':'resting')}</text></g>
  <g class="hot" data-eghot="stake" tabindex="0" role="button" aria-label="Name stake"><rect x="236" y="148" width="18" height="12" rx="1" fill="var(--paper)" stroke="var(--sepia)" stroke-width=".8"/><line x1="245" y1="160" x2="245" y2="170" stroke="var(--sepia)"/><text x="245" y="157" text-anchor="middle" font-family="Caveat" font-size="7" fill="var(--ink)">${esc(stake.slice(0,7))}</text></g>
  <g class="hot" data-eghot="baro" tabindex="0" role="button" aria-label="Barometer: early signs"><line x1="258" y1="84" x2="258" y2="215" stroke="var(--wood2)" stroke-width="4"/><circle cx="258" cy="108" r="10" fill="var(--ld6)" stroke="var(--sepia)"/><circle cx="258" cy="108" r="7.5" fill="var(--paper)"/><line x1="258" y1="108" x2="${258+6*Math.cos((needle-90)*Math.PI/180)}" y2="${108+6*Math.sin((needle-90)*Math.PI/180)}" stroke="var(--sepia)" stroke-width="1.2"/></g>
  <g aria-hidden="true">${rest?'<circle cx="270" cy="96" r="16" fill="url(#glow)"/>':''}<path d="M258 88 h12 v4" stroke="var(--sepia)" fill="none"/><rect x="266" y="92" width="8" height="10" rx="2" fill="${rest?'#ffd98a':'var(--paper)'}" stroke="var(--sepia)" stroke-width=".8"/></g>
  <g class="hot" data-eghot="plant" tabindex="0" role="button" aria-label="Seed tray: plant a deposit"><rect x="4" y="222" width="44" height="16" rx="2" fill="var(--wood)" stroke="var(--wood2)"/><rect x="9" y="214" width="9" height="12" fill="var(--ld7)" stroke="var(--sepia)" stroke-width=".6"/><rect x="21" y="212" width="9" height="13" fill="var(--ld8)" stroke="var(--sepia)" stroke-width=".6"/><rect x="33" y="215" width="9" height="11" fill="var(--ld9)" stroke="var(--sepia)" stroke-width=".6"/></g>
  <g class="hot" data-eghot="harvest" tabindex="0" role="button" aria-label="Basket: harvest a withdrawal">${basket}<path d="M212 226 h40 l-5 16 h-30z" fill="var(--ld10)" stroke="var(--sepia)" stroke-width=".8"/><path d="M216 226 q16 -18 32 0" stroke="var(--sepia)" fill="none" stroke-width="1.2"/></g>
  <g class="hot" data-eghot="can" tabindex="0" role="button" aria-label="Watering can: morning and evening check-in"><path d="M282 230 h22 v16 h-22z" fill="var(--ld11)" stroke="var(--sepia)" stroke-width=".8"/><rect x="282" y="${246-16*canFill}" width="22" height="${16*canFill}" fill="var(--ld12)" fill-opacity=".7"/><path d="M304 234 l14 -8 M282 234 q-7 4 0 10" stroke="var(--sepia)" fill="none" stroke-width="1.2"/></g>
  <g class="hot" data-eghot="box" tabindex="0" role="button" aria-label="Seed box: your ledger"><rect x="318" y="228" width="34" height="18" rx="2" fill="var(--wood2)" stroke="var(--sepia)" stroke-width=".8"/><rect x="321" y="231" width="28" height="5" fill="var(--wood)"/></g>
  ${fut?'<text x="140" y="40" text-anchor="middle" font-family="Caveat,cursive" font-size="18" fill="var(--pencil)">planning ahead, in pencil</text>':''}
  </svg>`);
}

function cssify(svg){return svg.replace(/<([a-zA-Z]+)((?:\s[^>]*?)?)(\/?)>/g,(m,tag,attrs,sl)=>{let st=[];const a=attrs.replace(/\s(fill|stroke|stop-color)="((?:var|light-dark)\([^"]*)"/g,(x,k,v)=>{st.push(k+':'+v);return''});
  if(!st.length)return m;let a2=a;const ex=/\sstyle="([^"]*)"/.exec(a2);if(ex){a2=a2.replace(ex[0],'');st.unshift(ex[1])}return `<${tag}${a2} style="${st.join(';')}"${sl}>`})}

/* ---------- render ---------- */
function body(){
  const g=getDay(cur);
  let rc='';
  if(resting(cur)){
    const still=S.activities.filter(a=>a.type==='d'&&STILL.includes(a.name)).slice(0,1+new Date().getDate()%3);
    const a=still[still.length-1];
    rc=`<div class="eg-rest"><p><b>A resting day.</b> The leaves fold, the light softens and the lantern is lit. Nothing here is a failure.</p>`;
    if(a)rc+=`<p>A small deposit that needs no leaving the room: ${esc(a.name)}.</p><div class="eg-row"><button class="eg-btn" data-egquick="${a.id}">Plant ${esc(a.name)}</button></div>`;
    if(S.settings.rooms==null)rc+=`<p style="margin-top:12px">On resting days, should the other rooms in the house go gentler too? This asks once, and you can change it in the almanac.</p><div class="eg-row"><button class="eg-btn" data-egrooms="1">Yes, gentler</button><button class="eg-btn" data-egrooms="0">Not now</button></div>`;
    rc+='</div>';
  }
  const fc=S.settings.firstDone?'':`<div class="eg-first"><h2>Plant what filled you. Harvest what it cost.</h2><p>The seed box is already full: 64 starter packets in four areas, each with a starting value from 1 to 10, and many with a range for days that vary. Every value is a guess to change any time.</p><p>A daily limit is optional. You can set one now, or guess later.</p><div class="eg-row"><button class="eg-btn main" id="eg-fcStart">Start without a limit</button><button class="eg-btn" id="eg-fcLimit">Set a daily limit</button></div></div>`;
  return `<div class="eg-top"><p class="eg-sub">The Lab’s south glass</p><div class="eg-daynav"><button class="eg-round" id="eg-prev" aria-label="Previous day">‹</button><button class="eg-dname" id="eg-today" aria-label="Back to today">${esc(rel(cur))}<small>${esc(fmt(cur))}</small></button><button class="eg-round" id="eg-next" aria-label="Next day">›</button></div></div>
  ${fc}<div class="eg-scene">${scene()}</div><p class="eg-slate${isFuture(cur)?' pencil':''}">${esc(words(cur))}</p><p class="eg-seedline">${g.seed?'A seed from the night before: '+esc(g.seed):''}</p>${rc}
  <div class="eg-tools">
   <button id="eg-tPlant"><b>Seed tray</b>Plant a deposit</button><button id="eg-tHarvest"><b>Basket</b>Harvest a withdrawal</button>
   <button id="eg-tSlate"><b>Slate</b>The day’s account</button><button id="eg-tClose"><b>Close the day</b>Two questions</button>
   <button id="eg-tSeason"><b>Season bed</b>Six weeks</button><button id="eg-tBaro"><b>Barometer</b>Early signs</button>
   <button id="eg-tCan"><b>Watering can</b>How full are you</button><button id="eg-tBox"><b>Seed box</b>Your ledger</button></div>
  <div class="eg-row"><button class="eg-btn" id="eg-tAlm">Almanac: how it works, backup, settings</button></div>
  <p class="eg-foot">A self-awareness tool, not medical care. Only you see your Energy Garden; it never shows in Friends or the community garden.</p>`;
}
function render(){const r=$('#eg-root');if(r)r.innerHTML=body()}
V.energy=()=>`<div class="eg" id="eg-root">${body()}</div>`;
function mount(){if($('#eg-sheet'))return;document.body.insertAdjacentHTML('beforeend','<div class="eg eg-scrim" id="eg-scrim"></div><div class="eg eg-sheet" id="eg-sheet" role="dialog" aria-modal="true" aria-labelledby="eg-shTitle"><div class="eg-grab"></div><div id="eg-shBody"></div></div>')}
/* ---------- sheets ---------- */
let sheetKind=null;
function open(kind,html){mount();sheetKind=kind;$('#eg-shBody').innerHTML=html;$('#eg-sheet').classList.add('on');$('#eg-scrim').classList.add('on');setTimeout(()=>{const f=$('#eg-shBody').querySelector('[autofocus],button');f&&f.focus({preventScroll:true})},60)}
function close(){sheetKind=null;$('#eg-sheet').classList.remove('on');$('#eg-scrim').classList.remove('on')}
const head=(t,s)=>`<div class="shead"><h2 id="eg-shTitle">${t}</h2><button class="x" data-egclose aria-label="Close">×</button></div>${s?`<p class="hint">${s}</p>`:''}`;
function toast(t){try{G.toast(t)}catch(e){}}

function drawer(type){
  const list=S.activities.filter(a=>a.type===type);
  const fut=isFuture(cur);
  let h=head(type==='d'?'Seed tray':'Harvest basket',(type==='d'?'Tap a packet to plant it. ':'Tap a stem to harvest it. ')+'Press and hold to set today\'s value'+(fut?'. This day is ahead, so it goes in pencil.':'.'));
  AREAS.forEach(c=>{const l=list.filter(a=>(a.cat||'My own')===c);if(!l.length)return;
    h+=`<div class="area">${esc(c)}</div><div class="packets">`+l.map(a=>{const k=(a.kinds&&a.kinds[0])||AREAKIND[c];return`<button class="pk" data-egpk="${a.id}"><span class="dot" style="background:${FAMCOL[k][type==='d'?1:0]}"></span>${esc(a.name)}<i>${a.lo&&a.hi?a.lo+' to '+a.hi:a.value}</i></button>`}).join('')+'</div>'});
  h+=`<h3>Something else</h3><label class="f" for="eg-ooName">What happened?</label><input type="text" id="eg-ooName" maxlength="60" placeholder="A surprise visitor">
  <div class="rv"><span>1 · a little</span><b id="eg-ooV">4</b><span>10 · a lot</span></div><input type="range" id="eg-ooVal" min="1" max="10" value="4" aria-label="Value">
  <label class="check"><input type="checkbox" id="eg-ooSave" checked> Keep this in my seed box</label><button class="btn main" id="eg-ooAdd" data-egtype="${type}" style="width:100%">${type==='d'?'Plant it':'Harvest it'}</button>`;
  open('drawer-'+type,h);
}
function logAct(a,val){
  const fut=isFuture(cur),d=day(cur);
  const lo=a.lo||1,hi=a.hi||10;
  d.entries.push({id:nid(),actId:a.id,name:a.name,type:a.type,value:clamp(val==null?a.value:val,lo,hi),at:Date.now(),planned:fut||undefined});
  persist('day-'+cur);render();toast((a.type==='d'?(fut?'Sketched in pencil: ':'Planted: '):(fut?'Sketched in pencil: ':'Harvested: '))+a.name);
}
function valueSheet(a){
  const lo=a.lo||1,hi=a.hi||10,v=clamp(a.value,lo,hi);
  open('value',head(esc(a.name),a.lo&&a.hi?`Today it can be anywhere from ${lo} to ${hi}.`:'Set today\'s value.')+
   `<div class="rv"><span>${lo}</span><b id="eg-vv">${v}</b><span>${hi}</span></div><input type="range" id="eg-vr" min="${lo}" max="${hi}" value="${v}" aria-label="Today's value" autofocus>
   <div class="row" style="margin-top:12px"><button class="btn main" data-eglogv="${a.id}">${a.type==='d'?'Plant it':'Harvest it'}</button></div>`);
}
function slateSheet(){
  const g=getDay(cur),fut=isFuture(cur),t=totals(cur,fut);
  let h=head("The day's account",esc(words(cur)));
  h+=`<div class="sum"><div><b>${t.dep}</b><small>planted</small></div><div><b>${t.wd}</b><small>harvested</small></div><div><b>${t.bal>0?'+':''}${t.bal}</b><small>closing balance</small></div></div>`;
  if(S.limit!=null)h+=`<p class="note">${t.wd} of your ${S.limit} for the day</p><div class="lim"><i style="width:${clamp(t.wd/S.limit*100,0,100)}%"></i></div>`;
  h+=g.entries.length?g.entries.map(e=>{const [lo,hi]=bounds(e);return`<div class="ent ${e.planned?'plan':''}"><div class="nm">${esc(e.name)}<small>${e.type==='d'?'planted':'harvested'}${e.planned?' · in pencil':''}${lo!==1||hi!==10?' · '+lo+' to '+hi:''}</small></div>
   ${e.planned&&!fut?`<button class="btn" data-egconfirm="${e.id}">It happened</button>`:''}
   <div class="step"><button data-egdec="${e.id}" aria-label="Less">−</button><span>${e.value}</span><button data-eginc="${e.id}" aria-label="More">+</button></div><button class="x" data-egrm="${e.id}" aria-label="Remove ${esc(e.name)}">×</button></div>`}).join(''):'<p class="hint">Nothing in the bed yet.</p>';
  open('slate',h);
}
function closeSheet(){
  const g=getDay(cur),c=g.close||{};
  const d=g.entries.filter(e=>e.type==='d'&&!e.planned).map(e=>e.name),w=g.entries.filter(e=>e.type==='w'&&!e.planned).map(e=>e.name);
  open('close',head('Closing the day',esc(words(cur)))+
   `<p><b>Planted:</b> ${d.length?esc(d.join(', ')):'nothing yet'}<br><b>Harvested:</b> ${w.length?esc(w.join(', ')):'nothing yet'}</p>
   <label class="f" for="eg-q1">What could make up for today, tomorrow?</label><textarea id="eg-q1">${esc(c.a1||'')}</textarea>
   <label class="f" for="eg-q2">Where could more of what fills you fit?</label><textarea id="eg-q2">${esc(c.a2||'')}</textarea>
   <label class="check"><input type="checkbox" id="eg-qSeed" ${c.seed?'checked':''}> Keep my answer as a seed for tomorrow</label>
   <button class="btn main" id="eg-qSave" style="width:100%">Close the day</button>`);
}
function seasonSheet(){
  let rows='';for(let i=0;i<42;i++){const d=shift(today(),-i),g=getDay(d),has=g.entries.some(e=>!e.planned),t=totals(d);
    const w=has?clamp(50+t.bal*3,6,100):0;
    rows+=`<button class="srow ${i===0?'today':''}" data-egday="${d}"><span>${esc(pd(d).toLocaleDateString(undefined,{month:'short',day:'numeric'}))}</span><span class="bar">${has?`<i style="width:${w}%;background:${resting(d)?'var(--pencil)':'var(--leaf)'}"></i>`:''}</span></button>`}
  const cnt={},rest={};for(let i=0;i<14;i++){const d=shift(today(),-i);const seen=new Set();getDay(d).entries.forEach(e=>{if(e.planned||seen.has(e.name))return;seen.add(e.name);if(e.type==='w')cnt[e.name]=(cnt[e.name]||0)+1;else rest[e.name]=(rest[e.name]||0)+e.value})}
  const tw=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,4),td=Object.entries(rest).sort((a,b)=>b[1]-a[1]).slice(0,3);
  open('season',head('The season bed','Six weeks, one row a day. A fuller row had more to spare. Tap a row to open that day.')+
   `<div class="rows">${rows}</div><h3>The last 14 days</h3>${tw.length?tw.map(([n,c])=>`<p class="count">${esc(n)}: ${c} of the last 14 days</p>`).join(''):'<p class="hint">Nothing harvested yet.</p>'}
   ${td.length?`<h3>What restored you most</h3>${td.map(([n])=>`<p class="count">${esc(n)}</p>`).join('')}`:''}`);
}
function baroSheet(){
  const g=getDay(cur),sg=g.signs||[];
  let days=0;for(let i=0;i<14;i++)if((getDay(shift(today(),-i)).signs||[]).length)days++;
  open('baro',head('The barometer','Tap any early signs you noticed. Two or more turn the day into a resting day.')+
   `<div class="seg" style="gap:8px">${SIGNS.map(s=>`<button class="sign ${sg.includes(s)?'on':''}" data-egsign="${esc(s)}" aria-pressed="${sg.includes(s)}">${esc(s)}</button>`).join('')}</div>
   ${days>=10?`<p class="rest" style="margin-top:14px">Signs have shown on ${days} of the last 14 days. That may be worth talking over with someone you trust, or a clinician you trust.</p>`:''}`);
}
function canSheet(){
  const g=getDay(cur);
  const sl=(k,t)=>`<label class="f" for="eg-${k}">${t}</label><div class="rv"><span>0 · empty</span><b id="eg-${k}N">${g[k]==null?'–':g[k]}</b><span>10 · full</span></div><input type="range" id="eg-${k}" min="0" max="10" value="${g[k]==null?5:g[k]}">`;
  open('can',head('The watering can','How full is your can? Over time this shows whether the account matches how you actually feel.')+sl('am','Morning')+sl('pm','Evening')+
   `<label class="f" for="eg-cnote">A few words about today (optional)</label><textarea id="eg-cnote">${esc(g.note||'')}</textarea>`);
}
function boxSheet(){
  let h=head('The seed box','Every packet, its value or range, its kind of energy, and notes to soften or enrich it.');
  h+=`<button class="btn main" id="eg-newPk" style="width:100%">Add a packet</button>
  <h3>Daily limit</h3><label class="check"><input type="checkbox" id="eg-limOn" ${S.limit!=null?'checked':''}> Use a daily limit</label>
  <div id="eg-limWrap" ${S.limit==null?'hidden':''}><div class="rv"><span>5</span><b id="eg-limN">${S.limit==null?20:S.limit}</b><span>50</span></div><input type="range" id="eg-lim" min="5" max="50" value="${S.limit==null?20:S.limit}" aria-label="Daily limit"></div>
  <h3>Plant families</h3><p class="hint">The plant drawn for each kind of energy.</p>`+KINDS.map(k=>`<label class="f" for="eg-fam-${k}">${k}</label><input type="text" id="eg-fam-${k}" data-egfam="${k}" value="${esc(S.settings.fam[k]||FAMDEF[k])}" maxlength="24">`).join('')+
  `<h3>Name stake</h3><label class="f" for="eg-stake">The name on the stake (optional)</label><input type="text" id="eg-stake" maxlength="20" value="${esc(S.settings.stake)}">`;
  ['d','w'].forEach(t=>{h+=`<h3>${t==='d'?'Deposits':'Withdrawals'}</h3>`;AREAS.forEach(c=>{const l=S.activities.filter(a=>a.type===t&&(a.cat||'My own')===c);if(!l.length)return;
    h+=`<div class="area">${esc(c)}</div>`+l.map(a=>`<button class="led" data-egedit="${a.id}"><span class="nm">${esc(a.name)}<small>${esc((a.kinds||[]).map(k=>S.settings.fam[k]||k).join(', '))}${a.tip?' · softened':''}${a.enrich?' · enriched':''}</small></span><span class="tag">${a.value}${a.lo&&a.hi?' · '+a.lo+' to '+a.hi:''}</span></button>`).join('')})});
  open('box',h);
}
function editSheet(id){
  const a=id?act(id):{id:null,name:'',type:'w',value:4,lo:null,hi:null,kinds:[],cat:'My own',tip:'',enrich:''};
  edit=clone(a);
  open('edit',head(id?'Edit packet':'New packet')+`<label class="f" for="eg-eName">Name</label><input type="text" id="eg-eName" maxlength="60" value="${esc(a.name)}">
   <label class="f">This is a</label><div class="seg" id="eg-eType"><button data-egt="d" class="${a.type==='d'?'on':''}">Deposit, it fills me</button><button data-egt="w" class="${a.type==='w'?'on':''}">Withdrawal, it costs me</button></div>
   <label class="f" for="eg-eCat">Area</label><select id="eg-eCat">${AREAS.map(c=>`<option ${c===(a.cat||'My own')?'selected':''}>${esc(c)}</option>`).join('')}</select>
   <label class="f" for="eg-eVal">Starting value</label><div class="rv"><span>1</span><b id="eg-eValN">${a.value}</b><span>10</span></div><input type="range" id="eg-eVal" min="1" max="10" value="${a.value}">
   <label class="check"><input type="checkbox" id="eg-eRange" ${a.lo&&a.hi?'checked':''}> It varies from day to day (a range)</label>
   <div id="eg-eRangeWrap" class="row" ${a.lo&&a.hi?'':'hidden'}><div style="flex:1"><label class="f" for="eg-eLo">Low</label><input type="number" id="eg-eLo" min="1" max="10" value="${a.lo||Math.max(1,a.value-2)}"></div><div style="flex:1"><label class="f" for="eg-eHi">High</label><input type="number" id="eg-eHi" min="1" max="10" value="${a.hi||Math.min(10,a.value+2)}"></div></div>
   <label class="f">Kinds of energy</label><div class="seg" id="eg-eKinds">${KINDS.map(k=>`<button data-egk="${k}" class="${(a.kinds||[]).includes(k)?'on':''}" aria-pressed="${(a.kinds||[]).includes(k)}">${k} · ${esc(S.settings.fam[k]||FAMDEF[k])}</button>`).join('')}</div>
   <label class="f" for="eg-eTip">Ways to soften it</label><textarea id="eg-eTip" placeholder="Headphones, a shorter visit, knowing how long it lasts">${esc(a.tip||'')}</textarea>
   <label class="f" for="eg-eEn">Ways to enrich it</label><textarea id="eg-eEn" placeholder="Go at golden hour, bring a friend">${esc(a.enrich||'')}</textarea>
   <div class="row" style="margin-top:14px"><button class="btn main" id="eg-eSave">Save</button>${id?'<button class="btn" id="eg-eDel">Remove from the seed box</button>':''}</div>`);
}
let edit=null;
function almSheet(){
  open('alm',head('The almanac')+`<div class="guide">
  <p>Energy Accounting, by Maja Toudal and Dr Tony Attwood, treats energy like a bank account. Everything you do either withdraws energy or deposits it, and the day closes in the black or in the red.</p>
  <ol><li><b>Your seed box is your ledger.</b> Packets that fill you are planted. Stems that cost you are harvested into the basket.</li>
  <li><b>Ranges.</b> The same thing can cost a different amount on different days. A packet with a range lets you slide within it on the day.</li>
  <li><b>Close the day.</b> The book's two questions: what could make up for today tomorrow, and where could more of what fills you fit.</li>
  <li><b>Plan in pencil.</b> Use › to sketch a day ahead. Pencil turns to color when you confirm it happened.</li>
  <li><b>Cheaper withdrawals, richer deposits.</b> Notes in each packet build your toolbox.</li></ol>
  <p class="note">Learning the method costs a little energy too. The book calls that an investment.</p>
  <h3>Other rooms on resting days</h3><label class="check"><input type="checkbox" id="eg-roomsOn" ${S.settings.rooms?'checked':''}> Let the other rooms go gentler on resting days</label><p class="note">In this prototype only the Energy Garden exists, so this setting is saved for the full house.</p>
  <h3>Steps and sleep</h3><p class="note">Apple Health or Google Fit would stay off by default. Not part of this prototype.</p>
  <h3>Backup and restore</h3><p>Copy everything as text to keep somewhere safe, or paste a backup to restore. A backup copied from Abbie's November Energy Garden page works here too.</p>
  <button class="btn" id="eg-copyBtn" style="width:100%">Copy my garden</button><textarea id="eg-copyOut" hidden readonly></textarea>
  <label class="f" for="eg-restoreTxt">Paste a backup</label><textarea id="eg-restoreTxt" placeholder='{"activities":[…],"days":{…}}'></textarea>
  <div class="row" style="margin-top:8px"><button class="btn" id="eg-restoreBtn">Restore from backup</button><button class="btn" id="eg-resetBtn">Start over with the starter packets</button></div>
  <p class="note" style="margin-top:14px">A self-awareness tool, not medical care. If you feel run down for a long time, it's worth talking with a clinician you trust.</p></div>`);
}

/* ---------- events ---------- */
let holdT=null,held=false;
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-egpk]');if(!b)return;held=false;clearTimeout(holdT);holdT=setTimeout(()=>{held=true;const a=act(b.dataset.egpk);a&&valueSheet(a)},480)});
['pointerup','pointercancel','pointerleave'].forEach(t=>document.addEventListener(t,()=>clearTimeout(holdT),true));
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-egpk]'))e.preventDefault()});
document.addEventListener('click',e=>{
  const t=e.target;if(!t.closest||!(t.closest('#eg-root')||t.closest('#eg-sheet')||t.id==='eg-scrim'))return;const c=s=>t.closest(s);let b;
  if(c('[data-egclose]')||t.id==='eg-scrim'){close();return}
  if((b=c('[data-eghot]'))){hot(b.dataset.eghot);return}
  if((b=c('[data-egpk]'))){if(held){held=false;return}const a=act(b.dataset.egpk);if(a){logAct(a);}return}
  if((b=c('[data-eglogv]'))){const a=act(b.dataset.eglogv);logAct(a,+$('#eg-vr').value);close();return}
  if((b=c('[data-egquick]'))){const a=act(b.dataset.egquick);a&&logAct(a);return}
  if((b=c('[data-egrooms]'))){S.settings.rooms=b.dataset.egrooms==='1';persist('settings');render();toast(S.settings.rooms?'Other rooms will go gentler on resting days':'Saved. You can change it in the almanac');return}
  if((b=c('[data-egdec],[data-eginc]'))){const id=b.dataset.egdec||b.dataset.eginc,d=day(cur),en=d.entries.find(x=>x.id===id);if(!en)return;const [lo,hi]=bounds(en);en.value=clamp(en.value+(b.dataset.eginc?1:-1),lo,hi);persist('day-'+cur);render();slateSheet();return}
  if((b=c('[data-egrm]'))){const d=day(cur);d.entries=d.entries.filter(x=>x.id!==b.dataset.egrm);persist('day-'+cur);render();slateSheet();return}
  if((b=c('[data-egconfirm]'))){const en=day(cur).entries.find(x=>x.id===b.dataset.egconfirm);if(en){delete en.planned;en.at=Date.now()}persist('day-'+cur);lastCount=0;render();slateSheet();return}
  if((b=c('[data-egday]'))){cur=b.dataset.egday;close();render();return}
  if((b=c('[data-egsign]'))){const d=day(cur),s=b.dataset.egsign;d.signs=d.signs.includes(s)?d.signs.filter(x=>x!==s):d.signs.concat(s);persist('day-'+cur);render();baroSheet();return}
  if((b=c('[data-egedit]'))){editSheet(b.dataset.egedit);return}
  if((b=c('#eg-eType button'))){edit.type=b.dataset.egt;document.querySelectorAll('#eg-eType button').forEach(x=>x.classList.toggle('on',x===b));return}
  if((b=c('#eg-eKinds button'))){const k=b.dataset.egk;edit.kinds=(edit.kinds||[]).includes(k)?edit.kinds.filter(x=>x!==k):(edit.kinds||[]).concat(k);b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'));return}
  switch(t.id){
    case 'eg-prev':cur=shift(cur,-1);lastCount=0;render();break;
    case 'eg-today':cur=today();lastCount=0;render();break;
    case 'eg-next':cur=shift(cur,1);lastCount=0;render();break;
    case 'eg-tPlant':drawer('d');break;case 'eg-tHarvest':drawer('w');break;case 'eg-tSlate':slateSheet();break;case 'eg-tClose':closeSheet();break;
    case 'eg-tSeason':seasonSheet();break;case 'eg-tBaro':baroSheet();break;case 'eg-tCan':canSheet();break;case 'eg-tBox':boxSheet();break;case 'eg-tAlm':almSheet();break;
    case 'eg-fcStart':S.settings.firstDone=true;S.limit=null;persist('settings');persist('activities');render();break;
    case 'eg-fcLimit':S.settings.firstDone=true;S.limit=20;persist('settings');persist('activities');render();boxSheet();break;
    case 'eg-ooAdd':{const n=$('#eg-ooName').value.trim();if(!n){$('#eg-ooName').focus();return}const type=t.dataset.egtype,v=+$('#eg-ooVal').value;
      const a={id:nid(),name:n,type,value:v,lo:null,hi:null,kinds:[AREAKIND['My own']],cat:'My own',tip:'',enrich:''};
      if($('#eg-ooSave').checked){S.activities.push(a);persist('activities')}else{const d=day(cur);d.entries.push({id:nid(),actId:null,name:n,type,value:v,at:Date.now(),planned:isFuture(cur)||undefined});persist('day-'+cur);render();close();toast((type==='d'?'Planted: ':'Harvested: ')+n);return}
      logAct(a,v);close();break}
    case 'eg-qSave':{const d=day(cur),a1=$('#eg-q1').value.trim(),a2=$('#eg-q2').value.trim(),sd=$('#eg-qSeed').checked;d.close={a1,a2,seed:sd,at:Date.now()};persist('day-'+cur);
      const nx=shift(cur,1);if(sd&&(a1||a2)){day(nx).seed=a1||a2;persist('day-'+nx)}else if(S.days[nx]&&S.days[nx].seed){delete S.days[nx].seed;persist('day-'+nx)}
      close();render();toast(sd&&(a1||a2)?'Day closed. A seed is waiting for tomorrow':'Day closed');break}
    case 'eg-newPk':editSheet(null);break;
    case 'eg-eSave':{const n=$('#eg-eName').value.trim();if(!n){$('#eg-eName').focus();return}
      Object.assign(edit,{name:n,cat:$('#eg-eCat').value,value:+$('#eg-eVal').value,tip:$('#eg-eTip').value.trim(),enrich:$('#eg-eEn').value.trim()});
      if($('#eg-eRange').checked){let lo=clamp(+$('#eg-eLo').value||1,1,10),hi=clamp(+$('#eg-eHi').value||10,1,10);if(lo>hi)[lo,hi]=[hi,lo];edit.lo=lo;edit.hi=hi;edit.value=clamp(edit.value,lo,hi)}else{edit.lo=null;edit.hi=null}
      if(!edit.kinds||!edit.kinds.length)edit.kinds=[AREAKIND[edit.cat]];
      if(edit.id){const i=S.activities.findIndex(a=>a.id===edit.id);S.activities[i]=edit}else{edit.id=nid();S.activities.push(edit)}
      persist('activities');render();boxSheet();toast('Saved');break}
    case 'eg-eDel':{S.activities=S.activities.filter(a=>a.id!==edit.id);persist('activities');boxSheet();toast('Removed from the seed box');break}
    case 'eg-copyBtn':{const txt=JSON.stringify({activities:S.activities,days:S.days,limit:S.limit,settings:S.settings});
      const out=$('#eg-copyOut');const show=()=>{out.hidden=false;out.value=txt;out.select();toast('Select all and copy')};
      try{navigator.clipboard.writeText(txt).then(()=>toast('Copied your garden'),show)}catch(err){show()}break}
    case 'eg-restoreBtn':{let p;try{p=JSON.parse($('#eg-restoreTxt').value)}catch(err){toast("That doesn't look like a backup");return}
      if(!p||!Array.isArray(p.activities)){toast("That doesn't look like a backup");return}
      const byName={};LIB.forEach(x=>byName[x[0].toLowerCase()]=x);
      S.activities=p.activities.map(a=>{const m=byName[String(a.name||'').toLowerCase()];return Object.assign({lo:m&&m[3]||null,hi:m&&m[4]||null,cat:m?m[6]:(a.cat||'My own'),kinds:[],tip:'',enrich:''},a,{kinds:a.kinds&&a.kinds.length?a.kinds:(m&&m[5].length?m[5]:[AREAKIND[(m&&m[6])||a.cat||'My own']])})});
      S.days=p.days||{};S.limit=p.limit==null?null:p.limit;if(p.settings)S.settings=Object.assign(S.settings,p.settings);S.settings.firstDone=true;
      persist('activities');persist('settings');Object.keys(S.days).forEach(d=>persist('day-'+d));close();render();toast('Restored');break}
    case 'eg-resetBtn':{if(t.dataset.egsure!=='1'){t.dataset.egsure='1';t.textContent='Tap again to start over';return}S.activities=starter();persist('activities');close();render();toast('The seed box has the starter packets again');break}
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheetKind)close();const h=e.target.closest&&e.target.closest('[data-eghot]');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();hot(h.dataset.eghot)}});
document.addEventListener('input',e=>{const t=e.target;if(!t.id||t.id.indexOf('eg-')!==0)return;
  if(t.id==='eg-vr')$('#eg-vv').textContent=t.value;
  if(t.id==='eg-ooVal')$('#eg-ooV').textContent=t.value;
  if(t.id==='eg-eVal')$('#eg-eValN').textContent=t.value;
  if(t.id==='eg-am'||t.id==='eg-pm'){day(cur)[t.id.slice(3)]=+t.value;$('#'+t.id+'N').textContent=t.value;persist('day-'+cur);render()}
  if(t.id==='eg-cnote'){day(cur).note=t.value;persist('day-'+cur)}
  if(t.id==='eg-lim'){S.limit=+t.value;$('#eg-limN').textContent=t.value;persist('activities');render()}
  if(t.dataset.egfam){S.settings.fam[t.dataset.egfam]=t.value.trim()||FAMDEF[t.dataset.egfam];persist('settings')}
  if(t.id==='eg-stake'){S.settings.stake=t.value;persist('settings');render()}
});
document.addEventListener('change',e=>{const t=e.target;if(!t.id||t.id.indexOf('eg-')!==0)return;
  if(t.id==='eg-limOn'){S.limit=t.checked?(+$('#eg-lim').value||20):null;$('#eg-limWrap').hidden=!t.checked;persist('activities');render()}
  if(t.id==='eg-eRange')$('#eg-eRangeWrap').hidden=!t.checked;
  if(t.id==='eg-roomsOn'){S.settings.rooms=t.checked;persist('settings')}
});
function hot(k){({plant:()=>drawer('d'),harvest:()=>drawer('w'),slate:slateSheet,season:seasonSheet,baro:baroSheet,can:canSheet,box:boxSheet,stake:boxSheet})[k]?.()}


/* ---------- into the house ---------- */
{const t=G.TABS.find(x=>x[0]==='energy');if(t)t[1]='Energy Garden';else G.TABS.push(['energy','Energy Garden'])}
if(!G.MOREG.some(g=>g[0]==='In the house'))G.MOREG.splice(0,0,['In the house',[['energy','Energy Garden','Plant what fills you, harvest what it costs']]]);
window.addEventListener('hashchange',()=>{if(route()!=='energy')close();else{cur=today();lastCount=0}});
G.r22={open:()=>{location.hash='energy'},resting:d=>resting(d||today()),gentle:()=>!!S.settings.rooms&&resting(today())};
})();
