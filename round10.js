/* Reading Garden, Round 10: thirty wishes from the feedback button.
   Books: mood and pace tags, a mood picker, finish dates, content notes, a cast list, a word bank,
   rereads, petals, a library button, private books, pairings and a year recap.
   Days: rest days, a today goal, reading sounds, a one-line diary, a wind-down hour.
   Private, on this device only: the energy and mood check-in, cycle-aware goals, the comfort
   shelf and best reading times. None of it is synced or shown to friends.
   Garden: a little companion, real weather and seasons from your town, quiet milestones.
   Friends: send a seed, a shared bed, chapter talk at club night.
   First use and feedback: a first-day tour, bigger text, what's new, screenshots and history.
   Loads last. Needs window.RG and window.RG10 from app.js, and round10.sql for the shared parts. */
(() => {
const G = window.RG, X = window.RG10, H5 = window.RG5 || {}, C = window.Cloud || {};
if (!G || !X || !G.V) return;
const V = G.V, esc = G.esc, S = () => G.S, $ = s => document.querySelector(s);
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0 };
const T = () => G.todayISO(), route = () => document.body.dataset.r || '';
const ls = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };
const signed = () => !!(C && C.user);
const rpc = (f, a) => C.rpc(f, a || {});
const isRead = b => G.isRead(b), rating = b => num(H5.rating ? H5.rating(b) : 0);
const draw = () => { const y = scrollY; G.render(); scrollTo(0, y) };

/* device-only store: wellbeing and per-phone choices. Never synced, never shared. */
const L = (() => { try { return JSON.parse(ls.get('rg10-local') || '{}') || {} } catch (e) { return {} } })();
const keepL = () => ls.set('rg10-local', JSON.stringify(L));
/* synced with your own account: plain settings only */
const R = () => { const s = S(); if (!s.r10 || typeof s.r10 !== 'object') s.r10 = {}; return s.r10 };
const saveR = () => G.save('meta');

/* ---------- 1, 10, 14, 20. New book details ---------- */
const MOOD = ['Cozy', 'Hopeful', 'Funny', 'Romantic', 'Emotional', 'Reflective', 'Mysterious', 'Adventurous', 'Tense', 'Dark'];
const PACE = ['Slow', 'Medium', 'Fast'];
const CW = ['Death', 'Grief', 'Violence', 'War', 'Abuse', 'Self-harm', 'Illness', 'Sexual content', 'Animal harm', 'Strong language'];
const MP = ['Mood and pace', [['mood', 'Mood (pick up to three)', 'multi', MOOD, 3], ['mpace', 'Pace', 'sel', PACE]]];
const SB = X.SPEC.book.sections, ST = X.SPEC.tbr.sections;
if (!SB.some(s => s[0] === 'Mood and pace')) {
  SB.splice(Math.max(0, SB.findIndex(s => s[0] === 'Ratings')), 0, MP);
  SB.push(['Content notes', [['cw', 'So friends know before they borrow it', 'multi', CW]], 'more'],
    ['Cast list', [['cast', 'One per line, like: Feyre, the huntress', 'area']], 'more'],
    ['Private', [['priv', 'Keep this book private from friends', 'check']], 'more']);
  ST.splice(1, 0, MP);
}

/* ---------- 23. A tea or snack for each book ---------- */
const PAIR = { Cozy: 'Chai and a buttered scone', Hopeful: 'Lemon ginger tea and shortbread', Funny: 'Fizzy lemonade and popcorn', Romantic: 'Rose tea and dark chocolate', Emotional: 'Chamomile and a warm cookie', Reflective: 'Green tea and a handful of almonds', Mysterious: 'Earl Grey and a blackberry tart', Adventurous: 'Spiced cider and trail mix', Tense: 'Peppermint tea and salty pretzels', Dark: 'Black coffee and a dried fig' };
const PAIRG = [[/fantas/, 'Honey oolong and a cinnamon roll'], [/romanc/, 'Strawberries and sparkling water'], [/thrill|suspen/, 'Strong coffee and dark chocolate'], [/myster|crime/, 'Earl Grey and a lemon bar'], [/horror/, 'Hot cocoa and a pumpkin muffin'], [/histor/, 'Builder’s tea and a biscuit'], [/sci/, 'Matcha and a rice cracker'], [/memoir|biograph/, 'A latte and a croissant'], [/poe/, 'Jasmine tea and a pear'], [/classic/, 'Darjeeling and a madeleine']];
const pairing = b => { const m = (b.mood || [])[0]; if (m && PAIR[m]) return PAIR[m]; const g = [].concat(b.genre || []).join(' ').toLowerCase(); const h = PAIRG.find(([r]) => r.test(g)); return h ? h[1] : 'Mint tea and a ginger snap' };

/* ---------- 13. Library button ---------- */
const libUrl = b => { const q = encodeURIComponent([b.title, b.author].filter(Boolean).join(' ')), l = R().lib || {};
  return l.kind === 'libby' && /^[a-z0-9-]{2,60}$/i.test(l.key || '') ? `https://libbyapp.com/search/${encodeURIComponent(l.key)}/search/query-${q}/page-1` : `https://search.worldcat.org/search?q=${q}` };

/* ---------- 15. Petals that show halves and quarters ---------- */
let pid = 0;
const petals = v => { const id = 'r10p' + (++pid); return `<span class="r10-pt" role="img" aria-label="${v ? v.toFixed(2).replace(/\.?0+$/, '') + ' of 5 petals' : 'Not rated yet'}">${[1, 2, 3, 4, 5].map(i => { const f = Math.max(0, Math.min(1, v - i + 1)); return `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}${i}"><stop offset="${f}" stop-color="#d4567a"/><stop offset="${f}" stop-color="#e8d9cf"/></linearGradient></defs><path d="M12 2c3 3 4.5 6.5 4.5 9.5A4.5 4.5 0 0 1 12 16a4.5 4.5 0 0 1-4.5-4.5C7.5 8.5 9 5 12 2Z" fill="url(#${id}${i})"/><path d="M12 16v6" stroke="#5d8a4c" stroke-width="1.6"/></svg>` }).join('')}</span>` };

/* ---------- 25. Friends, for seeds and the shared bed ---------- */
let FL = null, flAt = 0;
const friends = () => { if (!signed()) return []; if (FL === null || Date.now() - flAt > 12e4) { flAt = Date.now(); FL = FL || []; rpc('friends_list').then(r => { FL = (r && r.friends) || []; draw() }).catch(() => { FL = [] }) } return FL || [] };

/* ---------- the extra block in the book and seed editor ---------- */
let sendOpen = false, sendMsg = '';
function edBlock() {
  const E = G.E; if (!E || !E.F || (E.type !== 'book' && E.type !== 'tbr')) return '';
  const F = E.F, book = E.type === 'book', past = Array.isArray(F.past) ? F.past : [];
  const reads = past.length + (isRead(F) ? 1 : 0);
  const fr = sendOpen ? friends() : [];
  return `<section class="r10-ed" id="r10ed">
  ${book ? `<div class="r10-edr"><span class="note">Overall</span>${petals(rating(F))}</div>` : ''}
  ${book && (past.length || isRead(F)) ? `<div class="r10-edr"><span class="note">${!isRead(F) ? `Rereading now. Earlier ${past.length === 1 ? 'rating' : 'ratings'}: ${past.map(p => num(p.r) ? num(p.r).toFixed(2).replace(/\.?0+$/, '') : 'unrated').join(', then ')}` : reads > 1 ? `Read ${reads} times. Ratings: ${[...past.map(p => num(p.r)), rating(F)].map(r => r ? r.toFixed(2).replace(/\.?0+$/, '') : 'unrated').join(', then ')}` : 'Read once so far'}</span>${isRead(F) ? '<button type="button" class="btn sm" data-r10="reread">Start a reread</button>' : ''}</div>` : ''}
  <div class="r10-edr"><span class="note">Goes well with: ${esc(pairing(F))}</span></div>
  ${F.title ? `<div class="r10-edr"><a class="btn sm" href="${esc(libUrl(F))}" target="_blank" rel="noopener">Find it at a library</a>${signed() ? `<button type="button" class="btn sm" data-r10="sendopen" aria-expanded="${sendOpen}">Send to a friend</button>` : ''}</div>` : ''}
  ${sendOpen ? `<div class="r10-send"><input class="in" id="r10sn" maxlength="300" placeholder="A note with it (optional)" aria-label="A note with the seed"><div class="r10-chips">${fr.length ? fr.map(f => `<button type="button" class="chip" data-r10="sendto" data-id="${esc(f.id)}">${esc(f.name)}</button>`).join('') : '<span class="note">Add friends under Book club, then Friends.</span>'}</div><p class="note" role="status">${esc(sendMsg)}</p></div>` : ''}
  </section>`;
}
let edBusy = false;
new MutationObserver(() => {
  const sh = $('#sheet'); if (!sh || edBusy) return; const E = G.E;
  if (!E || (E.type !== 'book' && E.type !== 'tbr')) return;
  const old = sh.querySelector('#r10ed'); if (old && old.dataset.k === String(E.F.id) + sendOpen + sendMsg) return;
  edBusy = true; try {
    const h = edBlock(); if (old) old.remove();
    const at = sh.querySelector('#err'); if (h) { if (at) at.insertAdjacentHTML('beforebegin', h); else sh.insertAdjacentHTML('beforeend', h); const n = sh.querySelector('#r10ed'); if (n) n.dataset.k = String(E.F.id) + sendOpen + sendMsg }
  } finally { edBusy = false }
}).observe(document.body, { childList: true, subtree: true });
const reEd = () => { const sh = $('#sheet'), o = sh && sh.querySelector('#r10ed'); if (o) o.dataset.k = '' ; if (o) o.remove() };

/* ---------- 6. When you'll finish ---------- */
function finishOn(b) {
  const left = num(b.pages) - num(b.curPage); if (num(b.pages) <= 0 || left <= 0) return null;
  const since = X.isoOf(new Date(Date.now() - 14 * 864e5)), D = S().days.filter(x => x.d >= since);
  let pg = 0, first = null; D.forEach(x => { const v = num((x.pb || {})[b.id]); if (v > 0) { pg += v; if (!first || x.d < first) first = x.d } });
  let pace = 0;
  if (pg > 0) pace = pg / Math.max(1, Math.round((new Date(T()) - new Date(first)) / 864e5) + 1);
  else { const all = D.reduce((a, x) => a + num(x.p), 0); pace = all / 14 }
  if (pace < 0.5) return null;
  const d = new Date(); d.setDate(d.getDate() + Math.ceil(left / pace));
  return { d, pace: Math.round(pace) };
}

/* ---------- 3, 17, 18. Private wellbeing ---------- */
const EN = ['Low', 'Okay', 'Bright'], MO = ['Calm', 'Happy', 'Tired', 'Anxious', 'Sad', 'Restless'], SL = ['Slept little', 'Slept okay', 'Slept well'];
const wb = d => { L.wb = L.wb || {}; return L.wb[d || T()] || null };
const setWb = (k, v) => { L.wb = L.wb || {}; const d = T(), e = L.wb[d] = L.wb[d] || {}; if (k === 'm') { const m = e.m || []; e.m = m.includes(v) ? m.filter(x => x !== v) : [...m, v].slice(-3) } else e[k] = e[k] === v ? '' : v; const ks = Object.keys(L.wb).sort(); while (ks.length > 400) delete L.wb[ks.shift()]; keepL() };
const checkin = () => { const e = wb() || {}; return `<div class="r10-ck"><p class="r10-q">How are you arriving today? <span class="note">Only this phone sees this.</span></p>
  <div class="r10-chips" role="group" aria-label="Energy">${EN.map(v => `<button class="chip" data-r10="wb" data-k="e" data-v="${v}" aria-pressed="${e.e === v}">${v} energy</button>`).join('')}</div>
  <div class="r10-chips" role="group" aria-label="Mood">${MO.map(v => `<button class="chip" data-r10="wb" data-k="m" data-v="${v}" aria-pressed="${(e.m || []).includes(v)}">${v}</button>`).join('')}</div>
  <div class="r10-chips" role="group" aria-label="Sleep">${SL.map(v => `<button class="chip" data-r10="wb" data-k="s" data-v="${v}" aria-pressed="${e.s === v}">${v}</button>`).join('')}</div></div>` };
function phase() { if (!L.cyc) return -1; try { const w = X.cWhere(); if (!w.day || w.day > w.L + 5) return -1; return X.cPh(w.day, w) } catch (e) { return -1 } }
const gentle = () => { const e = wb() || {}; return phase() === 0 || e.e === 'Low' || (e.m || []).some(m => m === 'Sad' || m === 'Anxious' || m === 'Tired') || e.s === 'Slept little' };
const comfort = () => { const s = S(); const ok = b => (b.tags || []).some(t => t === 'Comfort read' || t === 'Would reread') || (b.mood || []).some(m => m === 'Cozy' || m === 'Hopeful');
  return { books: s.books.filter(b => isRead(b) && ok(b)).sort((a, b) => rating(b) - rating(a)), seeds: s.tbr.filter(t => (t.mood || []).some(m => m === 'Cozy' || m === 'Hopeful')) } };

/* ---------- 9, 17. Today's goal ---------- */
function goalToday() { const g = R().daily; if (!g || !num(g.n)) return null; const soft = L.cyc && phase() === 0; return { k: g.k === 'p' ? 'p' : 'm', n: soft ? Math.max(1, Math.round(num(g.n) / 2)) : num(g.n), soft } }

/* ---------- 7. Reading sounds, made in the browser ---------- */
let AC = null, SN = null, sndK = '';
function sound(k) {
  if (SN) { const s = SN; SN = null; try { s.g.gain.setTargetAtTime(0, AC.currentTime, .4); setTimeout(() => { try { s.src.stop(); s.lfo && s.lfo.stop() } catch (e) {} }, 1500) } catch (e) {} }
  sndK = k === sndK ? '' : k; window.dispatchEvent(new CustomEvent('rg-sound', { detail: sndK })); if (!sndK) { draw(); return }
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const n = AC.sampleRate * 4, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1;
      if (sndK === 'fire') { last = (last + .02 * w) / 1.02; d[i] = last * 3.5 + (Math.random() < .0006 ? (Math.random() * 2 - 1) * .9 : 0) }
      else if (sndK === 'creek') { last = (last + .05 * w) / 1.05; d[i] = last * 2.5 }
      else d[i] = w * .5 + (Math.random() < .0015 ? (Math.random() * 2 - 1) * .7 : 0) }
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = AC.createBiquadFilter(), g = AC.createGain(); let lfo = null;
    if (sndK === 'rain') { f.type = 'lowpass'; f.frequency.value = 3800 } else if (sndK === 'fire') { f.type = 'lowpass'; f.frequency.value = 900 }
    else { f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .7; lfo = AC.createOscillator(); const lg = AC.createGain(); lfo.frequency.value = .13; lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency); lfo.start() }
    g.gain.value = 0; src.connect(f); f.connect(g); g.connect(AC.destination); src.start(); g.gain.setTargetAtTime(sndK === 'rain' ? .22 : .5, AC.currentTime, 1);
    SN = { src, g, lfo };
  } catch (e) { sndK = ''; window.dispatchEvent(new CustomEvent('rg-sound', { detail: '' })); G.toast('Sounds aren’t available in this browser.') }
  draw();
}
/* Round 16: the record player in the cottage window plays these, and can ask for them by name */
window.RG10S = { sound: k => sound(k), get k() { return sndK } };
const sounds = () => `<div class="r10-chips" role="group" aria-label="Reading sounds"><span class="note">Reading sounds</span>${[['rain', 'Rain'], ['creek', 'Creek'], ['fire', 'Fire']].map(([k, n]) => `<button class="chip" data-r10="snd" data-k="${k}" aria-pressed="${sndK === k}">${n}</button>`).join('')}</div>`;

/* ---------- the Today panel on the garden page ---------- */
function todayPanel() {
  const s = S(), e = X.dayOf(T()) || {}, g = goalToday(), cur = s.books.filter(b => b.status === 'currently reading').slice(0, 2);
  const got = g ? num(e[g.k]) : 0, pct = g ? Math.min(100, Math.round(got / g.n * 100)) : 0;
  const fin = cur.map(b => [b, finishOn(b)]).filter(x => x[1]);
  const showCk = L.ckOn !== false && !(wb() && (wb().e || (wb().m || []).length || wb().s)) && !L['ckx' + T()];
  const soft = gentle(), cf = soft ? comfort().books.slice(0, 3) : [];
  return `<section class="panel r10-today" aria-label="Today">
  <div class="r10-top"><h2>Today</h2>${g ? `<div class="r10-goal"><span class="r10-ring" style="--p:${pct}"><b>${pct}%</b></span><span>${got} of ${g.n} ${g.k === 'p' ? 'pages' : 'minutes'}${g.soft ? '<br><small>Inner winter, so today asks for half.</small>' : ''}</span></div>` : '<a class="note" href="#settings">Set a goal for today</a>'}</div>
  ${fin.map(([b, f]) => `<p class="r10-fin">At about ${f.pace} pages a day, you’ll finish <b>${esc(b.title)}</b> around ${esc(f.d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }))}.</p>`).join('')}
  ${showCk ? checkin() + '<button class="btn sm r10-skip" data-r10="ckx">Not today</button>' : ''}
  ${cf.length ? `<p class="r10-fin">A comfort read might be nice today: ${cf.map(b => `<b>${esc(b.title)}</b>`).join(', ')}. <a href="#comfort">Your comfort shelf</a></p>` : ''}
  <div class="f r10-line"><label for="r10ln">Today in a line</label><input class="in" id="r10ln" maxlength="160" value="${esc(e.ln || '')}" placeholder="Rain on the window, two chapters with tea"></div>
  ${sounds()}</section>`;
}

/* ---------- 4. A little companion ---------- */
const PETS = { hedgehog: 'Hedgehog', bee: 'Bee', wren: 'Wren', none: 'No companion' };
function petSVG(k, lvl) {
  const sc = [0.7, 0.85, 1, 1.12][lvl], crown = lvl >= 3 ? '<g transform="translate(0,-34)"><circle cx="-8" cy="0" r="3.5" fill="#f19ab3"/><circle cx="0" cy="-3" r="3.5" fill="#f0c93f"/><circle cx="8" cy="0" r="3.5" fill="#a685d8"/></g>' : '';
  if (k === 'bee') return `<g transform="scale(${sc})"><ellipse cx="-9" cy="-30" rx="9" ry="12" fill="#e8f1f6" opacity=".85"/><ellipse cx="7" cy="-31" rx="9" ry="12" fill="#e8f1f6" opacity=".85"/><ellipse cx="0" cy="-14" rx="17" ry="12" fill="#f0c93f"/><path d="M-6 -25v22M4 -25v22" stroke="#3b2d1d" stroke-width="4"/><circle cx="13" cy="-17" r="2" fill="#3b2d1d"/>${crown}</g>`;
  if (k === 'wren') return `<g transform="scale(${sc})"><path d="M-20 -10q4-22 24-20q14 2 14 14q0 14-18 16q-12 2-20-10Z" fill="#9b6b43"/><path d="M-18 -12l-12-14l14 6Z" fill="#7d5435"/><circle cx="10" cy="-20" r="2" fill="#2b2014"/><path d="M17 -18l7 2l-7 2Z" fill="#e0a040"/><path d="M-2 0v8M4 0v8" stroke="#7d5435" stroke-width="2"/>${crown}</g>`;
  return `<g transform="scale(${sc})"><path d="M-24 0q-4-26 18-30q8-12 16-2q10-6 14 6q8 8 2 26Z" fill="#8a6447"/><path d="M-22 -6l-8-6l8-2l-6-8l9 1l-3-9l9 4l1-9l7 7l4-8l4 9l6-6" fill="none" stroke="#5e412c" stroke-width="2"/><ellipse cx="18" cy="-8" rx="11" ry="9" fill="#e3c9a8"/><circle cx="20" cy="-11" r="1.8" fill="#2b2014"/><circle cx="28" cy="-8" r="2.2" fill="#2b2014"/><path d="M-12 0v5M8 0v5" stroke="#5e412c" stroke-width="3"/>${crown}</g>`;
}
const PETLINE = ['is happy you came back.', 'found a good spot in the sun.', 'thinks one more chapter sounds right.', 'is guarding your seeds.', 'likes the quiet of a reading day.'];
function petHTML() {
  const k = R().pet || 'hedgehog'; if (k === 'none') return '';
  const s = S(), n = s.books.filter(isRead).length, st = X.waterStreaks()[0], lvl = n >= 50 || st >= 60 ? 3 : n >= 15 || st >= 21 ? 2 : n >= 3 || st >= 5 ? 1 : 0;
  const nm = R().petName || PETS[k];
  return `<button class="r10-pet r10-pet-${k}" data-r10="pet" aria-label="${esc(nm)}, your garden companion"><svg viewBox="-40 -50 80 64" aria-hidden="true">${petSVG(k, lvl)}</svg></button>`;
}

/* ---------- 24. Weather and seasons from your town ---------- */
const WX = c => c == null ? '' : c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 51 ? 'rain' : c >= 45 ? 'fog' : c >= 2 ? 'cloud' : 'clear';
const WXN = { storm: 'Stormy', snow: 'Snowy', rain: 'Rainy', fog: 'Foggy', cloud: 'Cloudy', clear: 'Clear' };
const SEASON = () => { const m = new Date().getMonth(), south = L.town && num(L.town.lat) < 0, n = m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; return south ? { winter: 'summer', spring: 'autumn', summer: 'winter', autumn: 'spring' }[n] : n };
const F_US = () => /US|LR|MM/.test((navigator.language || '').split('-')[1] || '');
async function wxGet(force) {
  if (!L.town || !navigator.onLine) return; if (!force && L.wx && Date.now() - L.wx.at < 30 * 6e4) return;
  try { const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${num(L.town.lat)}&longitude=${num(L.town.lon)}&current=weather_code,temperature_2m,is_day${F_US() ? '&temperature_unit=fahrenheit' : ''}`); const j = await r.json();
    if (j && j.current) { L.wx = { c: j.current.weather_code, t: Math.round(j.current.temperature_2m), u: F_US() ? 'F' : 'C', at: Date.now() }; keepL(); if (route() === 'home') draw() } } catch (e) {}
}
async function townSet(name) {
  const m = $('#r10tm'); if (!name.trim()) { delete L.town; delete L.wx; keepL(); draw(); return }
  if (m) m.textContent = 'Looking…';
  try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(name.trim().split(',')[0])}`); const j = await r.json(), p = j && j.results && j.results[0];
    if (!p) { if (m) m.textContent = 'I couldn’t find that town. Try the name alone.'; return }
    L.town = { name: p.name + (p.admin1 ? ', ' + p.admin1 : ''), lat: p.latitude, lon: p.longitude }; delete L.wx; keepL(); await wxGet(true); draw();
  } catch (e) { if (m) m.textContent = 'The weather service didn’t answer. Try again in a bit.' }
}

/* ---------- 21. Wind-down hour ---------- */
function windOn() { const w = L.wind; if (!w || !w.on) return false; const [h, m] = String(w.at || '21:30').split(':').map(Number), now = new Date(), a = h * 60 + m, t = now.getHours() * 60 + now.getMinutes(); return t >= a ? t - a < 240 : t + 1440 - a < 240 }
function windTick() {
  const on = windOn(); document.documentElement.toggleAttribute('data-wind', on);
  const key = 'wd' + T(); if (on && !L[key] && !$('#r10wind')) {
    document.body.insertAdjacentHTML('beforeend', `<div class="r10-wind" id="r10wind" role="dialog" aria-label="Wind-down time"><p><b>It’s wind-down time.</b> Maybe one more chapter, then the phone can rest too.</p><div class="row"><a class="btn sm p" href="#days" data-r10="windok">Start a reading timer</a><button class="btn sm" data-r10="windok">Goodnight</button></div></div>`);
  }
}

/* ---------- 27. Quiet milestones ---------- */
const MILES = [10, 25, 50, 75, 100, 150, 200, 300, 500];
function miles() {
  const n = S().books.filter(isRead).length, r = R();
  if (!Array.isArray(r.cel)) { r.cel = MILES.filter(m => m <= n); saveR(); return }
  const m = MILES.find(x => x <= n && !r.cel.includes(x)); if (!m || $('#r10cel')) return;
  r.cel.push(m); saveR();
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.insertAdjacentHTML('beforeend', `<div class="r10-cel${rm ? ' still' : ''}" id="r10cel" role="dialog" aria-label="A milestone"><div class="r10-celc">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<i style="--i:${i}"></i>`).join('')}<p class="r10-big">${m} books</p><p>${m} books have bloomed in your garden. That’s a lot of quiet hours, well spent.</p><button class="btn p" data-r10="celok">Lovely</button></div></div>`);
}

/* ---------- 28. A first-day tour ---------- */
const TOUR = [['Welcome to your reading garden', 'Every book you read becomes a flower here. Nothing is due, and nothing is late.'],
  ['Every book starts as a seed', 'Add the book you’re reading now, and its flower starts to grow.'],
  ['Water it with reading', 'Log your time or pages in the Reading diary, and your streak grows. One rest day a week keeps it.'],
  ['Friends live under Book club', 'Add friends, see who’s here, send messages and seeds, and visit each other’s gardens.']];
function tour() {
  const s = S(); if (L.tour) return;
  if (s.books.length || s.tbr.length) { L.tour = 1; keepL(); return }
  if ($('#r10tour')) return; const i = num(L.tourAt), [h, p] = TOUR[i];
  document.body.insertAdjacentHTML('beforeend', `<div class="r10-tour" id="r10tour" role="dialog" aria-modal="true" aria-labelledby="r10th"><div class="r10-tc"><p class="note">${i + 1} of ${TOUR.length}</p><h2 id="r10th">${h}</h2><p>${p}</p><div class="row">${i === 1 ? '<button class="btn p" data-r10="tourplant">Plant my first seed</button>' : ''}<button class="btn${i === 1 ? '' : ' p'}" data-r10="tournext">${i === TOUR.length - 1 ? 'Start' : 'Next'}</button><button class="btn sm" data-r10="tourend">Skip</button></div></div></div>`);
}

/* ---------- 5. What's new ---------- */
const NEWS = [['r10', 'December 2026', ['Mood and pace tags, and a picker that finds your next read by mood', 'A Today panel: a daily goal, finish dates, reading sounds and a line about your day', 'Rest days: one a week keeps your streak', 'A little companion who grows as you read', 'Send a seed to a friend, share a bed, and chapter talk at club night', 'A word bank, a cast list, content notes, rereads and private books', 'Real weather from your town, a wind-down hour and quiet milestones', 'A year recap to send friends', 'Private check-ins, a comfort shelf and your best reading times, kept on this phone', 'Bigger text, a first-day tour, and screenshots and history in Ideas and feedback']],
  ['r9', 'December 2026', ['Tidier Book club tabs and More menu', 'A faster first open']],
  ['r8', 'December 2026', ['Friends, messages, video calls and who’s here now', 'Visit a friend’s garden', 'Your own picture for keepsake prints']]];
let FB = undefined;
const fbLoad = () => { if (!signed()) return; if (FB === undefined) { FB = null; rpc('my_feedback').then(r => { FB = Array.isArray(r) ? r : []; draw() }).catch(() => { FB = false; draw() }) } };
const built = () => Array.isArray(FB) ? FB.filter(f => /^(built|planted|done)$/i.test(f.status || '')) : [];

/* ---------- 29. Bigger text ---------- */
const textSize = () => { const z = num(L.txt) || 1; document.documentElement.style.zoom = z === 1 ? '' : String(z) };

/* ---------- 30. A screenshot with feedback ---------- */
let shot = null, shotMsg = '';
const c0 = C.rpc && C.rpc.bind(C);
if (c0) C.rpc = function (fn, args) {
  const p = c0(fn, args);
  if (fn === 'send_feedback' && shot) { const s = shot; shot = null; return Promise.resolve(p).then(id => (id != null ? c0('feedback_shot', { p_id: id, p_shot: s }).catch(() => {}) : 0).then(() => { FB = undefined; return id })) }
  if (fn === 'send_feedback') return Promise.resolve(p).then(id => { FB = undefined; return id });
  return p;
};
function shrink(file) { return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); let q = .7, d = c.toDataURL('image/jpeg', q); while (d.length > 380000 && q > .3) { q -= .15; d = c.toDataURL('image/jpeg', q) } ok(d) }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('That picture couldn’t be read.')) }; im.src = u }) }
const fb0 = V.feedback;
if (fb0) V.feedback = (...a) => { fbLoad(); const out = fb0(...a);
  const add = `<div class="f r10-shot"><label class="btn sm" for="r10sh">${shot ? 'Change the screenshot' : 'Add a screenshot'}<input type="file" id="r10sh" accept="image/*" hidden></label>${shot ? `<img src="${shot}" alt="Your screenshot" class="r10-shimg"><button class="btn sm" data-r10="shotx">Remove</button>` : ''}<span class="note" role="status">${esc(shotMsg)}</span></div>`;
  const hist = !signed() ? '' : `<section class="panel"><h2>What you’ve sent</h2>${FB === null ? '<p class="note">Looking…</p>' : FB === false ? '<p class="note">Your history shows here once the Round 10 update is set up.</p>' : !FB.length ? '<p class="note">Nothing yet. Your ideas will wait here, with any reply from the gardener.</p>' : `<ul class="r10-fbh">${FB.map(f => `<li><span class="r10-fbs${/^(built|planted|done)$/i.test(f.status || '') ? ' on' : ''}">${/^(built|planted|done)$/i.test(f.status || '') ? 'Planted' : f.status ? esc(f.status) : 'Sent'}</span><small>${esc(new Date(num(f.at)).toLocaleDateString())}${f.shot ? ' · with a screenshot' : ''}</small><p>${esc(f.body)}</p>${f.reply ? `<p class="r10-rep"><b>The gardener:</b> ${esc(f.reply)}</p>` : ''}</li>`).join('')}</ul>`}</section>`;
  return out.replace('<div class="row" style="margin-top:10px"><button class="btn p" data-r6="fbsend">', add + '<div class="row" style="margin-top:10px"><button class="btn p" data-r6="fbsend">') + hist };

/* ---------- 8. Chapter talk at club night ---------- */
let CT = {}, ctMsg = '';
const unesc = h => { const t = document.createElement('textarea'); t.innerHTML = h; return t.value };
const cn0 = V.clubnight;
if (cn0) V.clubnight = (...a) => { const out = cn0(...a), m = /<\/p><h1>([^<]+)<\/h1>/.exec(out); if (!m) return out;
  const title = unesc(m[1]), k = title.toLowerCase(); L.chap = L.chap || {}; const at = num(L.chap[k]);
  if (!signed()) return out + `<section class="cnp"><h2>Chapter talk</h2><p>Sign in to leave notes for your club, chapter by chapter, with no spoilers.</p></section>`;
  const c = CT[k + '|' + at]; if (c === undefined) { CT[k + '|' + at] = null; rpc('chapter_talk', { p_book: title, p_upto: at }).then(r => { CT[k + '|' + at] = r || { club: false }; draw() }).catch(() => { CT[k + '|' + at] = { err: 1 }; draw() }) }
  const body = !c ? '<p>Opening the notes…</p>' : c.err ? '<p>Chapter talk works once the Round 10 update is set up.</p>' : !c.club ? '<p>Join a book club garden under Friends to talk chapter by chapter.</p>' :
    `${(c.notes || []).length ? `<ul class="r10-ct">${c.notes.map(n => `<li><small>Chapter ${num(n.ch)} · ${esc(n.name)}</small><p>${esc(n.body)}</p>${n.mine ? `<button class="btn sm" data-r10="ctdel" data-id="${num(n.id)}">Delete</button>` : ''}</li>`).join('')}</ul>` : '<p>No notes up to your chapter yet.</p>'}${num(c.hidden) ? `<p class="note">${num(c.hidden)} more ${num(c.hidden) === 1 ? 'note waits' : 'notes wait'} in later chapters. They open as you get there.</p>` : ''}
    <textarea class="in" id="r10ctb" rows="3" maxlength="1000" placeholder="A thought about chapter ${at || 1}…" aria-label="Your note"></textarea><div class="row"><button class="btn p" data-r10="ctpost">Leave it at chapter ${at || 1}</button><span class="note" role="status">${esc(ctMsg)}</span></div>`;
  return out + `<section class="cnp r10-ctp" data-book="${esc(title)}"><h2>Chapter talk</h2><div class="f"><label for="r10ch">I’m on chapter</label><input class="in" id="r10ch" type="number" min="0" max="999" inputmode="numeric" value="${at || ''}" style="max-width:110px"></div>${body}</section>` };

/* ---------- 2, 7. Rest days and sounds in the Reading diary ---------- */
const dy0 = V.days;
if (dy0) V.days = (...a) => { const out = dy0(...a), e = X.dayOf(T()), did = e && (num(e.m) > 0 || num(e.p) > 0), rest = e && e.rest;
  const recent = S().days.some(x => x.rest && x.d !== T() && (new Date(T()) - new Date(x.d)) / 864e5 < 7);
  const box = `<section class="panel r10-rest"><h2>Rest day</h2><p class="note">One rest day a week keeps your streak growing.</p>${did ? '<p class="note">You’ve read today, so there’s nothing to rest.</p>' : rest ? '<p>Today is a rest day. Your streak is safe.</p><button class="btn sm" data-r10="rest">Undo the rest day</button>' : recent ? '<p class="note">You’ve had a rest day this week. Even a page or two keeps it going.</p>' : '<button class="btn" data-r10="rest">Make today a rest day</button>'}</section>`;
  return out.replace('</div><section class="seed" id="wform">', '</div>' + box + '<section class="seed" id="wform">') };

/* ---------- 1. Pick by mood tag, and the Seed tray ---------- */
let pickM = '', pickP = '';
let SEEDS = undefined;
const seedsLoad = () => { if (!signed()) return; if (SEEDS === undefined) { SEEDS = null; rpc('my_seeds').then(r => { SEEDS = Array.isArray(r) ? r : []; draw() }).catch(() => { SEEDS = [] }) } };
const tb0 = V.tbr;
if (tb0) V.tbr = (...a) => { seedsLoad(); const out = tb0(...a);
  const inbox = Array.isArray(SEEDS) && SEEDS.length ? `<section class="panel r10-inbox"><h2>Seeds from friends</h2>${SEEDS.map(x => `<div class="r10-sd"><div><b>${esc(x.t)}</b>${x.a ? ` <span class="note">by ${esc(x.a)}</span>` : ''}<small>From ${esc(x.from)}${x.n ? ': “' + esc(x.n) + '”' : ''}</small></div><div class="row"><button class="btn sm p" data-r10="seedkeep" data-id="${num(x.id)}">Plant it</button><button class="btn sm" data-r10="seedgo" data-id="${num(x.id)}">Let it go</button></div></div>`).join('')}</section>` : '';
  return inbox + `<p class="r10-bar"><a class="btn sm" href="#mood">Pick by mood</a><a class="btn sm" href="#comfort">Comfort shelf</a></p>` + out };
V.mood = () => { const s = S(), m = b => (!pickM || (b.mood || []).includes(pickM)) && (!pickP || b.mpace === pickP);
  const seeds = s.tbr.filter(t => t.status !== 'read' && (pickM || pickP) && m(t)), loved = s.books.filter(b => isRead(b) && (pickM || pickP) && m(b) && rating(b) >= 4).slice(0, 12);
  const untagged = s.tbr.filter(t => !(t.mood || []).length).length;
  return `<h1 class="vt">Pick by mood</h1><section class="panel"><p class="note">Tap a mood and a pace. Your seeds tagged that way come up first.</p><div class="r10-chips">${MOOD.map(v => `<button class="chip" data-r10="pm" data-v="${v}" aria-pressed="${pickM === v}">${v}</button>`).join('')}</div><div class="r10-chips">${PACE.map(v => `<button class="chip" data-r10="pp" data-v="${v}" aria-pressed="${pickP === v}">${v}</button>`).join('')}</div></section>${X.moodBox ? X.moodBox() : ''}
  ${pickM || pickP ? `<section class="panel"><h2>Seeds that fit</h2>${seeds.length ? seeds.map(t => `<button class="r10-li" data-edit="tbr" data-id="${esc(t.id)}"><b>${esc(t.title)}</b><span>${esc(t.author || '')}</span></button>`).join('') : '<p class="note">None tagged that way yet.</p>'}${untagged ? `<p class="note">${untagged} ${untagged === 1 ? 'seed has' : 'seeds have'} no mood yet. Open one to tag it, and it shows up here.</p>` : ''}</section>
  <section class="panel"><h2>Loved before, with the same feel</h2>${loved.length ? loved.map(b => `<button class="r10-li" data-edit="book" data-id="${esc(b.id)}"><b>${esc(b.title)}</b><span>${esc(b.author || '')}</span></button>`).join('') : '<p class="note">Nothing yet. Tag the books you finish, and this fills in.</p>'}</section>` : ''}` };

/* ---------- 18. Comfort shelf ---------- */
V.comfort = () => { const c = comfort(), e = wb() || {};
  return `<h1 class="vt">Comfort shelf</h1><section class="panel"><p class="note">Books you tagged as comfort reads or would reread, and cozy or hopeful ones.${phase() === 0 ? ' It’s an inner winter day, so be gentle with yourself.' : ''}</p>${c.books.length ? c.books.slice(0, 30).map(b => `<button class="r10-li" data-edit="book" data-id="${esc(b.id)}"><b>${esc(b.title)}</b><span>${esc(b.author || '')}</span>${petals(rating(b))}</button>`).join('') : '<p class="note">Nothing here yet. In a book’s details, tag it “Comfort read” or pick the Cozy mood.</p>'}</section>
  ${c.seeds.length ? `<section class="panel"><h2>Cozy seeds waiting</h2>${c.seeds.slice(0, 20).map(t => `<button class="r10-li" data-edit="tbr" data-id="${esc(t.id)}"><b>${esc(t.title)}</b><span>${esc(t.author || '')}</span></button>`).join('')}</section>` : ''}` };

/* ---------- 11. Word bank ---------- */
let wbMsg = '';
V.words = () => { const s = S(), W = s.books.flatMap(b => (Array.isArray(b.words) ? b.words : []).map((w, i) => ({ ...w, b, i }))).sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
  const opts = [...s.books.filter(b => b.status === 'currently reading'), ...s.books.filter(b => b.status !== 'currently reading')].slice(0, 300);
  return `<h1 class="vt">Word bank</h1><section class="panel"><h2>Save a word</h2><div class="grid r10-wg"><div class="f"><label for="r10w">Word</label><input class="in" id="r10w" maxlength="60" autocapitalize="off"></div><div class="f"><label for="r10wm">What it means (optional)</label><input class="in" id="r10wm" maxlength="200"></div><div class="f" style="grid-column:1/-1"><label for="r10ws">The sentence it came from</label><textarea class="in" id="r10ws" rows="2" maxlength="400"></textarea></div><div class="f" style="grid-column:1/-1"><label for="r10wb">From the book</label><select class="in" id="r10wb">${opts.map(b => `<option value="${esc(b.id)}">${esc(b.title)}</option>`).join('')}</select></div></div><div class="row"><button class="btn p" data-r10="wadd"${opts.length ? '' : ' disabled'}>Save the word</button><span class="note" role="status">${esc(wbMsg)}</span></div></section>
  <section class="panel"><h2>${W.length} ${W.length === 1 ? 'word' : 'words'}</h2>${W.length ? `<ul class="r10-wl">${W.map(w => `<li><b>${esc(w.w)}</b>${w.m ? ` · ${esc(w.m)}` : ''}${w.s ? `<blockquote>${esc(w.s)}</blockquote>` : ''}<small>${esc(w.b.title)} · <a href="https://www.merriam-webster.com/dictionary/${encodeURIComponent(w.w)}" target="_blank" rel="noopener">Look it up</a> · <button class="lnk" data-r10="wdel" data-id="${esc(w.b.id)}" data-i="${w.i}">Remove</button></small></li>`).join('')}</ul>` : '<p class="note">Words you look up while reading can wait here.</p>'}</section>` };

/* ---------- 19. Best reading times, private ---------- */
V.rhythm = () => { const s = S(), H = [0, 0, 0, 0], D = [0, 0, 0, 0, 0, 0, 0], since = Date.now() - 120 * 864e5;
  s.sess.forEach(x => (x.segs || []).forEach(([a, b]) => { if (!a || !b || b < since) return; const m = (b - a) / 6e4; if (m <= 0 || m > 600) return; const d = new Date(a), h = d.getHours(); H[h >= 5 && h < 12 ? 0 : h < 17 ? 1 : h < 21 ? 2 : 3] += m; D[d.getDay()] += m }));
  const bar = (v, mx) => `<span class="r10-bar1"><i style="width:${mx ? Math.round(v / mx * 100) : 0}%"></i></span>`, mh = Math.max(...H), md = Math.max(...D);
  const by = (k, vals) => vals.map(v => { const ds = Object.entries(L.wb || {}).filter(([d, e]) => k === 'm' ? (e.m || []).includes(v) : e[k] === v).map(([d]) => d), mins = ds.map(d => num((X.dayOf(d) || {}).m)); return [v, ds.length, ds.length ? Math.round(mins.reduce((a, b) => a + b, 0) / ds.length) : 0] }).filter(r => r[1]);
  const rows = [...by('e', EN).map(r => [r[0] + ' energy', r[1], r[2]]), ...by('s', SL), ...by('m', MO)], mr = Math.max(1, ...rows.map(r => r[2]));
  const DN = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  return `<h1 class="vt">Your best reading times</h1><section class="panel"><p class="note">From your reading timer over the last four months, and the check-ins on this phone. This page stays on this phone.</p>${mh ? `<h2>Time of day</h2><div class="r10-rows">${['Mornings', 'Afternoons', 'Evenings', 'Late nights'].map((n, i) => `<div><span>${n}</span>${bar(H[i], mh)}<small>${Math.round(H[i])} min</small></div>`).join('')}</div><h2>Days of the week</h2><div class="r10-rows">${DN.map((n, i) => `<div><span>${n}</span>${bar(D[i], md)}<small>${Math.round(D[i])} min</small></div>`).join('')}</div>` : '<p class="note">Use the reading timer for a while, and your rhythm shows up here.</p>'}</section>
  <section class="panel"><h2>How you felt, and how much you read</h2>${rows.length ? `<div class="r10-rows">${rows.map(r => `<div><span>${esc(r[0])}</span>${bar(r[2], mr)}<small>${r[2]} min on ${r[1]} ${r[1] === 1 ? 'day' : 'days'}</small></div>`).join('')}</div>` : '<p class="note">Check in on the garden page a few times, and this fills in.</p>'}</section>` };

/* ---------- 26. A shared bed ---------- */
let BED = {};
V.bed = () => { if (!signed()) return '<h1 class="vt">A shared bed</h1><section class="panel"><p class="note">Sign in under Settings, add a friend, and your flowers can grow side by side.</p></section>';
  const fr = friends().filter(f => f.garden), pick = fr.find(f => f.id === L.bed) || null, s = S(), yr = String(new Date().getFullYear());
  let v = pick && BED[pick.id]; if (pick && v === undefined) { BED[pick.id] = null; rpc('visit_garden', { p_id: pick.id }).then(r => { BED[pick.id] = r || false; draw() }).catch(() => { BED[pick.id] = false; draw() }) }
  const mine = s.books.filter(b => isRead(b) && !b.priv && (String(b.finished || '').startsWith(yr) || !b.finished)).slice(-60);
  const theirs = v && v.snap && Array.isArray(v.snap.books) ? v.snap.books.slice(0, 60) : [];
  const fl = (b, own) => H5.mini ? `<div class="r10-bf${own ? ' me' : ''}"><svg viewBox="-52 -120 104 126" aria-hidden="true">${own ? H5.mini(b, 70) : H5.mini({ title: b.t, genre: '', fl: { k: b.k, c: b.c } }, 70)}</svg><small>${esc(own ? b.title : b.t)}</small></div>` : '';
  const mix = []; for (let i = 0; i < Math.max(mine.length, theirs.length); i++) { if (mine[i]) mix.push(fl(mine[i], 1)); if (theirs[i]) mix.push(fl(theirs[i], 0)) }
  return `<h1 class="vt">A shared bed</h1><section class="panel"><p class="note">Pick a friend who shares their garden. Your flowers and theirs grow in one bed. Nothing new is shared: it uses what they already show friends.</p><div class="r10-chips">${fr.length ? fr.map(f => `<button class="chip" data-r10="bed" data-id="${esc(f.id)}" aria-pressed="${pick && pick.id === f.id}">${esc(f.name)}</button>`).join('') : '<span class="note">None of your friends share their garden yet.</span>'}</div></section>
  ${pick ? `<section class="panel r10-bed"><h2>You and ${esc(pick.name)}</h2>${v === null ? '<p class="note">Walking over…</p>' : !theirs.length && !mine.length ? '<p class="note">No blooms yet this year.</p>' : `<p class="note"><span class="r10-key me"></span>Yours <span class="r10-key"></span>${esc(pick.name)}’s</p><div class="r10-bedrow">${mix.join('')}</div>`}</section>` : ''}` };

/* ---------- 16. Year recap ---------- */
function recapData() { const s = S(), yr = new Date().getFullYear(), Y = s.books.filter(b => isRead(b) && String(b.finished || '').startsWith(String(yr)));
  const days = s.days.filter(x => String(x.d).startsWith(String(yr))), cnt = (arr) => { const m = {}; arr.forEach(v => { if (v) m[v] = (m[v] || 0) + 1 }); return Object.entries(m).sort((a, b) => b[1] - a[1])[0] };
  const top = Y.slice().sort((a, b) => rating(b) - rating(a))[0];
  return { yr, n: Y.length, pages: Y.reduce((a, b) => a + num(b.pages), 0), mins: Math.round(days.reduce((a, x) => a + num(x.m), 0)), genre: cnt(Y.flatMap(b => [].concat(b.genre || []))), mood: cnt(Y.flatMap(b => b.mood || [])), top, best: X.waterStreaks()[1], words: s.books.reduce((a, b) => a + (Array.isArray(b.words) ? b.words.length : 0), 0), name: s.name || '' } }
function recapCanvas() { const d = recapData(), c = document.createElement('canvas'), W = 1080, H = 1350; c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6efe2'); g.addColorStop(1, '#e4ecd6'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const P = ['#d4567a', '#f0c93f', '#a685d8', '#f19ab3', '#8fc46a', '#f08a6a'];
  for (let i = 0; i < Math.min(40, Math.max(6, d.n)); i++) { const fx = 60 + (i * 97) % (W - 120), fy = H - 60 - ((i * 53) % 160), r = 16 + (i % 3) * 6; x.strokeStyle = '#5d8a4c'; x.lineWidth = 4; x.beginPath(); x.moveTo(fx, H); x.lineTo(fx, fy); x.stroke(); x.fillStyle = P[i % P.length]; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(fx + Math.cos(k) * r * .8, fy + Math.sin(k) * r * .8, r * .55, r * .35, k, 0, 7); x.fill() } x.fillStyle = '#f6e3a1'; x.beginPath(); x.arc(fx, fy, r * .35, 0, 7); x.fill() }
  x.fillStyle = '#2b5632'; x.textAlign = 'center'; x.font = '600 54px Marcellus, Georgia, serif'; x.fillText(`${d.name ? d.name + '’s' : 'My'} ${d.yr} in the garden`, W / 2, 130);
  const L2 = [[d.n, d.n === 1 ? 'book bloomed' : 'books bloomed'], [d.pages.toLocaleString(), 'pages'], [d.mins.toLocaleString(), 'minutes of reading'], [d.best, 'day longest streak']];
  L2.forEach(([a, b], i) => { const cx = i % 2 ? W * .73 : W * .27, cy = 290 + Math.floor(i / 2) * 210; x.fillStyle = '#2b5632'; x.font = '700 104px Barlow, system-ui, sans-serif'; x.fillText(String(a), cx, cy); x.fillStyle = '#456b3a'; x.font = '500 38px Barlow, system-ui, sans-serif'; x.fillText(b, cx, cy + 56) });
  x.fillStyle = '#2b5632'; x.font = '500 40px Barlow, system-ui, sans-serif'; let y = 760;
  [d.top && rating(d.top) ? `Favorite: ${d.top.title}` : '', d.genre ? `Most read: ${d.genre[0]}` : '', d.mood ? `Most felt: ${d.mood[0]}` : '', d.words ? `${d.words} new words saved` : ''].filter(Boolean).forEach(t => { const s = t.length > 46 ? t.slice(0, 45) + '…' : t; x.fillText(s, W / 2, y); y += 70 });
  x.fillStyle = '#8a7a52'; x.font = '500 30px Barlow, system-ui, sans-serif'; x.fillText('Reading Garden', W / 2, H - 250);
  return c }
let rcURL = '';
V.recap = () => { const d = recapData(); try { if (rcURL) URL.revokeObjectURL(rcURL) } catch (e) {} rcURL = '';
  setTimeout(() => { const c = recapCanvas(), im = $('#r10rc'); if (im) c.toBlob(b => { if (!b) return; rcURL = URL.createObjectURL(b); im.src = rcURL }, 'image/png') }, 30);
  return `<h1 class="vt">Your ${d.yr} recap</h1><section class="panel r10-recap"><p class="note">A picture of your reading year, ready to send to friends. It uses only what’s here, and it goes nowhere until you send it.</p><img id="r10rc" alt="Your ${d.yr}: ${d.n} books, ${d.pages} pages, ${d.mins} minutes, longest streak ${d.best} days"><div class="row"><button class="btn p" data-r10="rcshare">Send or save it</button></div></section>` };

/* ---------- 5. What's new, and the extras page ---------- */
V.news = () => { fbLoad(); const B = built();
  return `<h1 class="vt">What’s new in the garden</h1>${B.length ? `<section class="panel"><h2>Your ideas, now planted</h2><ul class="r10-fbh">${B.map(f => `<li><span class="r10-fbs on">Planted</span><p>${esc(f.body)}</p>${f.reply ? `<p class="r10-rep"><b>The gardener:</b> ${esc(f.reply)}</p>` : ''}</li>`).join('')}</ul></section>` : ''}${NEWS.map(([k, d, items], i) => `<section class="panel"><h2>${i ? 'Before that' : 'This update'} <small class="note">${d}</small></h2><ul>${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>`).join('')}` };
V.extras = () => `<h1 class="vt">Little extras</h1><div class="r10-xs">${[['mood', 'Pick by mood', 'Your next read, by how it feels'], ['comfort', 'Comfort shelf', 'For gentle days'], ['words', 'Word bank', 'Words you looked up'], ['bed', 'A shared bed', 'Your flowers beside a friend’s'], ['recap', 'Year recap', 'A picture to send friends'], ['rhythm', 'Best reading times', 'Private, on this phone'], ['news', 'What’s new', 'And ideas that got planted']].map(([k, n, d]) => `<a class="panel r10-x" href="#${k}"><b>${n}</b><span class="note">${d}</span></a>`).join('')}</div>`;
const yo = G.MOREG.find(g => g[0] === 'Your reading'); if (yo && !yo[1].some(x => x[0] === 'extras')) yo[1].push(['extras', 'Little extras', 'Mood picker, word bank, recap and more']);

/* ---------- Settings for all of it ---------- */
const st0 = V.settings;
if (st0) V.settings = (...a) => { const out = st0(...a), r = R(), g = r.daily || {}, l = r.lib || {}, w = L.wind || {};
  const box = `<section class="panel r10-set"><h2>Little extras</h2>
  <div class="f"><label for="r10gn">Today’s goal</label><div class="row" style="margin:0"><input class="in" id="r10gn" type="number" min="0" max="2000" inputmode="numeric" value="${num(g.n) || ''}" style="max-width:110px" placeholder="0"><select class="in" id="r10gk" style="width:auto" aria-label="Goal in"><option value="m"${g.k !== 'p' ? ' selected' : ''}>minutes a day</option><option value="p"${g.k === 'p' ? ' selected' : ''}>pages a day</option></select></div></div>
  <div class="f"><label for="r10pet">Garden companion</label><select class="in" id="r10pet">${Object.entries(PETS).map(([k, n]) => `<option value="${k}"${(r.pet || 'hedgehog') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="f"><label for="r10pn">Its name (optional)</label><input class="in" id="r10pn" maxlength="24" value="${esc(r.petName || '')}"></div>
  <div class="f"><label for="r10lk">Library search</label><select class="in" id="r10lk"><option value="worldcat"${l.kind !== 'libby' ? ' selected' : ''}>WorldCat, which finds libraries near you</option><option value="libby"${l.kind === 'libby' ? ' selected' : ''}>Libby</option></select></div>
  ${l.kind === 'libby' ? `<div class="f"><label for="r10ll">Your library’s Libby name</label><input class="in" id="r10ll" maxlength="60" autocapitalize="off" value="${esc(l.key || '')}" placeholder="the word after libbyapp.com/library/"></div>` : ''}
  <div class="f"><label for="r10tw">Your town, for real weather in the garden</label><div class="row" style="margin:0"><input class="in" id="r10tw" maxlength="80" value="${esc(L.town ? L.town.name : '')}" placeholder="Fayetteville"><button class="btn sm" data-r10="town">Set</button></div><p class="note" id="r10tm" role="status">${L.town ? 'The town name goes to Open-Meteo, a free weather service, to find the weather.' : 'Leave it empty to keep the garden’s own sky.'}</p></div>
  <div class="f"><label for="r10wt">Wind-down hour</label><div class="row" style="margin:0"><label class="ck"><input type="checkbox" id="r10wo"${w.on ? ' checked' : ''}>Dim the garden at</label><input class="in" type="time" id="r10wt" value="${esc(w.at || '21:30')}" style="width:auto"></div></div>
  <div class="f"><label for="r10tx">Text size</label><select class="in" id="r10tx">${[['1', 'Regular'], ['1.12', 'Larger'], ['1.25', 'Largest']].map(([v, n]) => `<option value="${v}"${String(num(L.txt) || 1) === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
  <h3 class="r6h3">Kept on this phone only</h3><p class="note">These never sync to your account and friends never see them.</p>
  <label class="ck"><input type="checkbox" id="r10ck"${L.ckOn !== false ? ' checked' : ''}>Ask how I’m arriving, on the garden page</label>
  <label class="ck"><input type="checkbox" id="r10cy"${L.cyc ? ' checked' : ''}>On inner winter days in the Moon room, halve my daily goal and offer comfort reads</label>
  <div class="row"><a class="btn sm" href="#rhythm">See my best reading times</a><button class="btn sm" data-r10="wbclear">Erase my check-ins</button></div></section>`;
  return out + box };

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-r10]'); if (!t) return; const a = t.dataset.r10, s = S();
  if (a === 'wb') { setWb(t.dataset.k, t.dataset.v); draw(); return }
  if (a === 'ckx') { L['ckx' + T()] = 1; keepL(); draw(); return }
  if (a === 'snd') { sound(t.dataset.k); return }
  if (a === 'pet') { const nm = R().petName || PETS[R().pet || 'hedgehog']; G.toast(`${nm} ${PETLINE[Math.floor(Math.random() * PETLINE.length)]}`); t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); return }
  if (a === 'rest') { let x = X.dayOf(T()); if (!x) { G.upDay(T(), 0, 0); x = X.dayOf(T()) } if (x) { if (x.rest) delete x.rest; else x.rest = 1; G.save('days') } draw(); return }
  if (a === 'reread') { const E = G.E; if (!E || !E.F) return; const F = E.F; F.past = [...(Array.isArray(F.past) ? F.past : []), { fin: F.finished || '', r: rating(F) }].slice(-20); ['rc', 'rs', 'rp', 'rt', 're', 'rj'].forEach(k => delete F[k]); F.status = 'currently reading'; F.started = T(); F.finished = ''; F.curPage = ''; reEd(); G.drawEd(); G.toast('A new read begins. Your earlier rating is kept.'); return }
  if (a === 'sendopen') { sendOpen = !sendOpen; sendMsg = ''; reEd(); G.drawEd(); return }
  if (a === 'sendto') { const E = G.E, F = E && E.F; if (!F || !F.title) return; const f = (FL || []).find(x => x.id === t.dataset.id); sendMsg = 'Sending…'; reEd(); G.drawEd();
    rpc('send_seed', { p_to: t.dataset.id, p_title: String(F.title).slice(0, 160), p_author: String(F.author || '').slice(0, 100), p_note: (($('#r10sn') || {}).value || '').trim() })
      .then(() => { sendMsg = `Sent to ${f ? f.name : 'your friend'}.` }).catch(x => { sendMsg = /function|schema/i.test(x.message) ? 'Seeds work once the Round 10 update is set up.' : x.message }).then(() => { reEd(); G.drawEd() }); return }
  if (a === 'seedkeep' || a === 'seedgo') { const id = num(t.dataset.id), x = (SEEDS || []).find(y => num(y.id) === id); if (!x) return;
    rpc('answer_seed', { p_id: id, p_keep: a === 'seedkeep' }).then(() => { if (a === 'seedkeep') { s.tbr.push({ id: G.uid(), title: x.t, author: x.a || '', status: 'want to read', added: new Date().toLocaleDateString(), recBy: x.from, genre: [] }); G.save('tbr'); G.toast(`Planted in your seed tray. Thank you, ${x.from}.`) } SEEDS = SEEDS.filter(y => y !== x); draw() }).catch(z => G.toast(z.message)); return }
  if (a === 'pm') { pickM = pickM === t.dataset.v ? '' : t.dataset.v; draw(); return }
  if (a === 'pp') { pickP = pickP === t.dataset.v ? '' : t.dataset.v; draw(); return }
  if (a === 'wadd') { const w = ($('#r10w').value || '').trim(), b = s.books.find(x => x.id === $('#r10wb').value); if (!w) { wbMsg = 'Type the word first.'; draw(); return } if (!b) return;
    b.words = [...(Array.isArray(b.words) ? b.words : []), { w: w.slice(0, 60), m: $('#r10wm').value.trim().slice(0, 200), s: $('#r10ws').value.trim().slice(0, 400), d: T() }].slice(-300); G.save('books'); wbMsg = `Saved “${w}”.`; draw(); return }
  if (a === 'wdel') { const b = s.books.find(x => x.id === t.dataset.id); if (b && Array.isArray(b.words)) { b.words.splice(num(t.dataset.i), 1); G.save('books'); draw() } return }
  if (a === 'bed') { L.bed = L.bed === t.dataset.id ? '' : t.dataset.id; keepL(); draw(); return }
  if (a === 'rcshare') { const c = recapCanvas(); c.toBlob(async b => { if (!b) return; const f = new File([b], `reading-garden-${new Date().getFullYear()}.png`, { type: 'image/png' });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'My reading year' }); return } } catch (x) { if (x && x.name === 'AbortError') return }
      const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000) }, 'image/png'); return }
  if (a === 'ctpost') { const sec = t.closest('.r10-ctp'), body = ($('#r10ctb').value || '').trim(), title = sec && sec.dataset.book; if (!body || !title) return; const k = title.toLowerCase(), at = num((L.chap || {})[k]) || 1; ctMsg = 'Leaving it…'; draw();
    rpc('chapter_post', { p_book: title, p_ch: at, p_body: body }).then(() => { ctMsg = ''; CT = {}; draw() }).catch(x => { ctMsg = x.message; draw() }); return }
  if (a === 'ctdel') { rpc('chapter_delete', { p_id: num(t.dataset.id) }).then(() => { CT = {}; draw() }).catch(x => G.toast(x.message)); return }
  if (a === 'shotx') { shot = null; shotMsg = ''; draw(); return }
  if (a === 'town') { townSet(($('#r10tw') || {}).value || ''); return }
  if (a === 'wbclear') { if (confirm('Erase every check-in on this phone? This can’t be undone.')) { delete L.wb; keepL(); G.toast('Your check-ins are erased.'); draw() } return }
  if (a === 'windok') { L['wd' + T()] = 1; keepL(); const w = $('#r10wind'); if (w) w.remove(); return }
  if (a === 'celok') { const c = $('#r10cel'); if (c) c.remove(); return }
  if (a === 'tournext' || a === 'tourend' || a === 'tourplant') { const o = $('#r10tour'); if (o) o.remove();
    if (a === 'tournext' && num(L.tourAt) < TOUR.length - 1) { L.tourAt = num(L.tourAt) + 1; keepL(); tour(); return }
    L.tour = 1; keepL(); if (a === 'tourplant') G.openEd('book'); return }
});
document.addEventListener('change', e => { const t = e.target, r = R();
  if (t.id === 'r10gn' || t.id === 'r10gk') { r.daily = { n: Math.max(0, Math.round(num($('#r10gn').value))), k: $('#r10gk').value }; saveR() }
  else if (t.id === 'r10pet') { r.pet = t.value; saveR() }
  else if (t.id === 'r10pn') { r.petName = t.value.trim().slice(0, 24); saveR() }
  else if (t.id === 'r10lk') { r.lib = { ...(r.lib || {}), kind: t.value }; saveR(); draw() }
  else if (t.id === 'r10ll') { r.lib = { ...(r.lib || {}), key: t.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '') }; saveR() }
  else if (t.id === 'r10wo' || t.id === 'r10wt') { L.wind = { on: $('#r10wo').checked, at: $('#r10wt').value || '21:30' }; keepL(); windTick() }
  else if (t.id === 'r10tx') { L.txt = t.value; keepL(); textSize() }
  else if (t.id === 'r10ck') { L.ckOn = t.checked; keepL() }
  else if (t.id === 'r10cy') { L.cyc = t.checked; keepL() }
  else if (t.id === 'r10ch') { const sec = t.closest('.r10-ctp'); if (sec) { L.chap = L.chap || {}; L.chap[sec.dataset.book.toLowerCase()] = Math.max(0, Math.min(999, Math.round(num(t.value)))); keepL(); draw() } }
  else if (t.id === 'r10sh' && t.files && t.files[0]) { shotMsg = 'Shrinking it…'; draw(); shrink(t.files[0]).then(d => { shot = d; shotMsg = '' }).catch(x => { shotMsg = x.message }).then(draw) }
});
let lnT = 0;
document.addEventListener('input', e => { if (e.target.id !== 'r10ln') return; const v = e.target.value; clearTimeout(lnT);
  lnT = setTimeout(() => { let x = X.dayOf(T()); if (!x) { G.upDay(T(), 0, 0); x = X.dayOf(T()) } if (!x) return; if (v.trim()) x.ln = v.trim().slice(0, 160); else delete x.ln; G.save('days') }, 600) });

/* ---------- after each render ---------- */
const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { after() } catch (e) { console.error('[round10]', e) } return out };
function after() {
  const r = route(), view = $('#view'); if (!view) return;
  if (r === 'home') {
    const hm = view.querySelector('.home'); if (hm && !view.querySelector('.r10-today')) hm.insertAdjacentHTML('afterend', todayPanel());
    const st = view.querySelector('#stage');
    if (st) { st.dataset.season = SEASON(); const k = L.wx && L.town ? WX(L.wx.c) : ''; if (k) st.dataset.wx = k; else delete st.dataset.wx;
      if (!st.querySelector('.r10-pet')) st.insertAdjacentHTML('beforeend', petHTML());
      if (k && !st.querySelector('.r10-wxl')) st.insertAdjacentHTML('beforeend', `<span class="r10-wxl">${WXN[k]} in ${esc(L.town.name.split(',')[0])}, ${num(L.wx.t)}°${L.wx.u}</span>`) }
    if (L.seen !== NEWS[0][0] && L.tour && !view.querySelector('.r10-new')) { const h = view.querySelector('.r10-today'); if (h) h.insertAdjacentHTML('afterbegin', `<p class="r10-new"><a href="#news" data-r10n="1">New in the garden: mood tags, rest days, a companion and more</a><button class="lnk" data-r10n="x" aria-label="Dismiss">Dismiss</button></p>`) }
    tour(); miles(); wxGet();
  }
  if (r === 'news') { L.seen = NEWS[0][0]; keepL() }
}
document.addEventListener('click', e => { const t = e.target.closest('[data-r10n]'); if (!t) return; L.seen = NEWS[0][0]; keepL(); if (t.dataset.r10n === 'x') { e.preventDefault(); const p = t.closest('.r10-new'); if (p) p.remove() } });
textSize(); windTick(); setInterval(windTick, 6e4);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { windTick(); if (route() === 'home') wxGet() } });
G.render();
})();
