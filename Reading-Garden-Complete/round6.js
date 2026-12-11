/* Reading Garden, Round 6: the product-testing build.
   Journal and Look back in the main menu, a seed search, progress by page, chapter or percent,
   save-as-you-go or tap-to-save, a feedback box, a sky header for the journal, and book club
   messages, who's online and Jitsi video. Needs the window.RG bridge from app.js. */
(() => {
const G = window.RG; if (!G || !G.NAV) return;
const C = window.Cloud || {}, esc = G.esc, V = G.V;
const $ = s => document.querySelector(s);
const S = () => G.S;
const route = () => document.body.dataset.r || '';
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0 };
const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };

/* ---------- 1. Journal and Look back join the main menu ---------- */
G.IC.journal = '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M8 7h6M8 11h6M8 15h3"/>';
G.IC.look = '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4h4"/><path d="M12 8v4l3 2"/>';
const JR = ['journal', 'quotes', 'marks', 'prompts'], LR = ['look', 'stats', 'month', 'harvest', 'bouquet', 'press', 'days', 'log', 'series'];
G.NAV.push(['journal', 'Journal', JR], ['look', 'Look back', LR]);
const tab = (k, n) => { const t = G.TABS.find(x => x[0] === k); if (t) t[1] = n; else G.TABS.push([k, n]) };
tab('look', 'Look back'); tab('feedback', 'Ideas and feedback'); tab('journal', 'Journal');

V.look = () => {
  const s = S(), y = new Date().getFullYear(), read = s.books.filter(b => G.isRead(b) && String(b.finished || '').startsWith(y));
  const days = (s.days || []).filter(d => String(d.d || '').startsWith(y));
  const pages = days.reduce((a, d) => a + num(d.p), 0), mins = days.reduce((a, d) => a + num(d.m), 0);
  const grp = (G.MOREG.find(g => g[0] === 'Look back') || [0, []])[1];
  const extra = [['days', 'Reading diary', 'Time, pages and streaks'], ['log', 'Every book', 'Your whole bench'], ['series', 'Series', 'Where you left off']];
  return `<div class="r6-stats">
   <div><b>${read.length}</b><span>books in ${y}</span></div><div><b>${pages.toLocaleString()}</b><span>pages</span></div><div><b>${Math.round(mins / 60).toLocaleString()}</b><span>hours</span></div></div>
   <div class="mg">${[...grp, ...extra].map(([k, n, d]) => `<a href="#${k}"><b>${esc(n)}</b><span>${esc(d)}</span></a>`).join('')}</div>`;
};

/* ---------- 2. Feedback ---------- */
let fbKind = 'idea', fbMsg = '';
V.feedback = () => `<section class="panel"><p class="note">Tell us what to grow next, what broke, or what you love. It goes straight to the gardener.</p>
 <div class="r6-seg" role="radiogroup" aria-label="Kind">${[['idea', 'An idea'], ['bug', 'Something broke'], ['love', 'I love this'], ['other', 'Other']].map(([k, n]) => `<button class="btn sm${k === fbKind ? ' on' : ''}" role="radio" aria-checked="${k === fbKind}" data-r6fk="${k}">${n}</button>`).join('')}</div>
 <div class="f"><label for="r6fb">Your note</label><textarea class="in" id="r6fb" rows="6" maxlength="4000"></textarea></div>
 <div class="f"><label for="r6fn">Your name (optional)</label><input class="in" id="r6fn" maxlength="60" value="${esc(S().name || '')}"></div>
 <div class="row" style="margin-top:10px"><button class="btn p" data-r6="fbsend">Send</button><span class="note" role="status" id="r6fm">${esc(fbMsg)}</span></div></section>`;
const help = G.MOREG.find(g => g[0] === 'Helpful things');
if (help) help[1].unshift(['feedback', 'Ideas and feedback', 'Suggest a feature or report a bug']);

/* ---------- 3. Progress by page, chapter or percent ---------- */
const p0 = G.prog;
G.prog = b => {
  if (b && b.pm === 'ch' && num(b.chs) > 0) return Math.min(1, num(b.ch) / num(b.chs));
  if (b && b.pm === 'pct' && b.pct != null) return Math.min(1, num(b.pct) / 100);
  return p0(b);
};
const pLabel = b => {
  const pc = Math.round(G.prog(b) * 100);
  if (b.pm === 'ch' && num(b.chs)) return `Chapter ${num(b.ch)} of ${num(b.chs)} · ${pc}%`;
  if (b.pm === 'pct' && b.pct != null) return `${pc}% read`;
  return '';
};
let sheet = null;
function openProg(id) {
  const b = S().books.find(x => x.id === id); if (!b) return;
  sheet = { id, m: b.pm || 'pg' }; drawProg();
}
function drawProg() {
  let el = $('#r6sheet'); if (!sheet) { if (el) el.remove(); return }
  const b = S().books.find(x => x.id === sheet.id); if (!b) { sheet = null; drawProg(); return }
  if (!el) { el = document.createElement('div'); el.id = 'r6sheet'; el.className = 'r6-sheet'; document.body.appendChild(el) }
  const m = sheet.m, er = (b.format || []).includes('ElevenReader');
  el.innerHTML = `<div class="r6-card" role="dialog" aria-modal="true" aria-labelledby="r6pt"><h2 id="r6pt">How far along?</h2><p class="note">${esc(b.title)}</p>
  <div class="r6-seg" role="radiogroup" aria-label="Track by">${[['pg', 'Page'], ['ch', 'Chapter'], ['pct', 'Percent']].map(([k, n]) => `<button class="btn sm${k === m ? ' on' : ''}" role="radio" aria-checked="${k === m}" data-r6pm="${k}">${n}</button>`).join('')}</div>
  ${m === 'pg' ? `<div class="r6-two"><label>Page you're on<input class="in" id="r6a" type="number" min="0" inputmode="numeric" value="${esc(b.curPage || '')}"></label><label>Total pages<input class="in" id="r6b" type="number" min="0" inputmode="numeric" value="${esc(b.pages || '')}"></label></div>`
  : m === 'ch' ? `<div class="r6-two"><label>Chapter you're on<input class="in" id="r6a" type="number" min="0" inputmode="numeric" value="${esc(b.ch || '')}"></label><label>Chapters in all<input class="in" id="r6b" type="number" min="1" inputmode="numeric" value="${esc(b.chs || '')}"></label></div>`
  : `<label class="r6-pct">Percent read <b id="r6pv">${Math.round(num(b.pct != null ? b.pct : G.prog(b) * 100))}%</b><input id="r6a" type="range" min="0" max="100" step="1" value="${Math.round(num(b.pct != null ? b.pct : G.prog(b) * 100))}"></label><p class="note">Handy for ebooks and ElevenReader, which show a percent.</p>`}
  <div class="row r6-act"><button class="btn p" data-r6="psave">Save</button><button class="btn" data-r6="pclose">Cancel</button>${er ? `<a class="btn" href="https://elevenreader.io/" target="_blank" rel="noopener">Open ElevenReader</a>` : ''}<button class="btn sm r6-more" data-r6="pmore">All details</button></div></div>`;
  const a = $('#r6a'); if (a) { a.focus(); if (a.type === 'range') a.oninput = () => { $('#r6pv').textContent = a.value + '%' } }
}
function saveProg() {
  const s = S(), b = s.books.find(x => x.id === sheet.id); if (!b) return;
  const a = num(($('#r6a') || {}).value), bv = num(($('#r6b') || {}).value), before = num(b.curPage), m = sheet.m;
  b.pm = m;
  if (m === 'pg') { if (bv) b.pages = String(Math.round(bv)); b.curPage = Math.max(0, Math.round(a)) }
  if (m === 'ch') { if (!bv) { $('#r6b').focus(); return } b.chs = Math.round(bv); b.ch = Math.min(b.chs, Math.max(0, Math.round(a))); if (num(b.pages)) b.curPage = Math.round(b.ch / b.chs * num(b.pages)) }
  if (m === 'pct') { b.pct = Math.min(100, Math.max(0, Math.round(a))); if (num(b.pages)) b.curPage = Math.round(b.pct / 100 * num(b.pages)) }
  const df = num(b.curPage) - before; if (df > 0 && G.upDay) G.upDay(G.todayISO(), 0, df, '', b.id);
  G.save('books', 'days'); sheet = null; drawProg(); G.render();
  G.toast(df > 0 ? `Watered! ${df} page${df === 1 ? '' : 's'} added to today.` : 'Progress saved.');
}

/* ---------- 4. Save as I go, or tap to save ---------- */
const manual = () => ls.get('rg-save') === 'tap';
function pill() {
  let p = $('#r6pill'); const show = manual() && C.user && G.dirtyN > 0;
  if (!show) { if (p) p.remove(); return }
  if (!p) { p = document.createElement('button'); p.id = 'r6pill'; p.className = 'r6-pill'; p.dataset.r6 = 'savenow'; document.body.appendChild(p) }
  p.textContent = 'Unsaved changes · Save to account';
}
addEventListener('rg-dirty', pill);
const savePanel = () => `<section class="panel r6-savep"><h2>Saving to your account</h2><p class="note">Everything is always kept on this device first.</p>
 <div class="r6-seg" role="radiogroup" aria-label="When to save">${[['go', 'As I go (automatic)'], ['tap', 'Only when I tap Save']].map(([k, n]) => `<button class="btn sm${(manual() ? 'tap' : 'go') === k ? ' on' : ''}" role="radio" aria-checked="${(manual() ? 'tap' : 'go') === k}" data-r6sv="${k}">${n}</button>`).join('')}</div></section>`;

/* ---------- 5. Seed search: find a book and plant it ---------- */
let q = '';
const seedHits = () => {
  const t = q.trim().toLowerCase(); if (!t) return [];
  return S().tbr.filter(x => x.status !== 'read' && `${x.title} ${x.author || ''} ${x.series || ''}`.toLowerCase().includes(t)).slice(0, 8);
};
const hitsHTML = () => { const L = seedHits(); if (!q.trim()) return ''; return L.length ? L.map(x => `<div class="r6-hit"><span><b>${esc(x.title)}</b><small>${esc(x.author || '')}</small></span><button class="btn sm p" data-mplant="${esc(x.id)}">Plant it</button></div>`).join('') : `<p class="note">No seed called that yet. <a href="#scan">Scan it</a> or add it from <a href="#log">Books</a>.</p>` };
const searchHTML = () => `<section class="panel r6-search"><label for="r6q" class="r6-lab">Find a seed</label><div class="nowf"><input class="in" id="r6q" type="search" placeholder="Title, author or series" autocomplete="off" value="${esc(q)}"><a class="btn" href="#scan">Scan a book</a></div><div id="r6hits" aria-live="polite">${hitsHTML()}</div></section>`;
document.addEventListener('input', e => { if (e.target.id === 'r6q') { q = e.target.value; const h = $('#r6hits'); if (h) h.innerHTML = hitsHTML() } });

/* ---------- 6. The sky as a journal header (birth date, time and place) ---------- */
const SIG = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const MOONL = ['Start the chapter you keep circling. Bold first lines come easily today.', 'Read slowly, with tea. Notice textures, food, the weight of the paper.', 'Talk about a book with someone. A quote shared today travels far.', 'Choose a book that feels like home. Write about who taught you to read.', 'Read something with a big heart. Mark the line that made you feel seen.', 'A tidy day: finish a book, sort your seeds, write one clear sentence.', 'Look for balance and beauty. Pair a book with a song.', 'Go deep. The hard book, the honest page, the thing you almost didn’t write.', 'Wander. Start something new and far away from your usual shelf.', 'Small steady pages add up. Set a goal you can keep.', 'Read against the grain. Note an idea you want to share with friends.', 'Dreamy, soft reading. Write down any coincidences you notice.'];
const ASP = [[0, 'meets your Sun', 'a fresh start that feels like you'], [60, 'sextiles your Sun', 'an easy, friendly day'], [90, 'squares your Sun', 'a little friction worth writing about'], [120, 'trines your Sun', 'a flowing, generous day'], [180, 'opposes your Sun', 'a day to notice what others mirror back']];
function zonedUTC(date, time, tz) {
  const [y, m, d] = date.split('-').map(Number), [h, n] = (time || '12:00').split(':').map(Number), want = Date.UTC(y, m - 1, d, h, n);
  if (!tz) return new Date(y, m - 1, d, h, n);
  let t = want;
  for (let i = 0; i < 3; i++) { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(t)).forEach(x => p[x.type] = +x.value); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) }
  return new Date(t);
}
function sky() {
  if (!window.Astronomy) return null;
  const A = window.Astronomy, now = A.MakeTime(new Date()), tm = A.EclipticGeoMoon(now).lon, ts = SIG[Math.floor(tm / 30) % 12];
  const a = S().astro || {}; let me = null;
  if (a.date) try {
    const t = A.MakeTime(zonedUTC(a.date, a.time, a.tz)), sun = A.SunPosition(t).elon, moon = A.EclipticGeoMoon(t).lon;
    let rise = null;
    if (a.time && a.lat != null) { const st = A.SiderealTime(t) * 15 + a.lon, e = 23.4393 * Math.PI / 180, r = st * Math.PI / 180, la = a.lat * Math.PI / 180; rise = (Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(la) * Math.sin(e))) * 180 / Math.PI + 360) % 360 }
    let d = Math.abs(((tm - sun) % 360 + 540) % 360 - 180); d = 180 - d; const asp = ASP.find(x => Math.abs(d - x[0]) <= 6);
    me = { sun: SIG[Math.floor(sun / 30) % 12], moon: SIG[Math.floor(moon / 30) % 12], rise: rise == null ? null : SIG[Math.floor(rise / 30) % 12], asp };
  } catch (e) { me = null }
  const day = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const head = `${day} · Moon in ${ts}${me && me.asp ? `, ${me.asp[1]}` : ''}`;
  return { head, line: MOONL[SIG.indexOf(ts)] + (me && me.asp ? ` It's ${me.asp[2]}.` : ''), me, a };
}
let skyOpen = false;
const skyHTML = () => {
  const k = sky(); if (!k) return '';
  const a = k.a, me = k.me, on = ls.get('rg-skyhead') !== 'off';
  return `<section class="panel r6-sky"><p class="r6-sh">${esc(k.head)}</p><p class="r6-sl">${esc(k.line)}</p>
  ${me ? `<p class="note">You: ${esc(me.sun)} Sun · ${esc(me.moon)} Moon${me.rise ? ` · ${esc(me.rise)} rising` : a.time ? '' : ' · add a birth time and place for your rising sign'}</p>` : `<p class="note">Add your birthday, and a time and place if you know them, to make this yours.</p>`}
  <div class="row"><label class="r6-chk"><input type="checkbox" id="r6skyon"${on ? ' checked' : ''}> Put today's sky at the top of new entries</label><button class="btn sm" data-r6="skyset">${me ? 'Birth details' : 'Add birth details'}</button></div>
  ${skyOpen ? `<div class="r6-two r6-three"><label>Birthday<input class="in" type="date" id="asd" value="${esc(a.date || '')}"></label><label>Birth time, if you know it<input class="in" type="time" id="ast" value="${esc(a.time || '')}"></label><label>Birth city<input class="in" id="asc" value="${esc(a.city || '')}" placeholder="City and state"></label></div><div class="row"><button class="btn p" data-nt2="born">Save</button><span class="note" id="asm" role="status">Private to your account.</span></div>` : ''}</section>`;
};
document.addEventListener('change', e => { if (e.target.id === 'r6skyon') ls.set('rg-skyhead', e.target.checked ? 'on' : 'off') });
/* add the sky line to an entry as it's saved (runs before the journal's own handler) */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-j="save"]'); if (!t || ls.get('rg-skyhead') === 'off') return;
  const ta = $('#jt'), k = sky(); if (!ta || !k || !ta.value.trim() || ta.value.startsWith('✶')) return;
  ta.value = `✶ ${k.head}\n\n` + ta.value; ta.dispatchEvent(new Event('input', { bubbles: true }));
}, true);

/* ---------- 7. Book club: messages, who's online, video ---------- */
let CL = undefined, MS = [], clMsg = '', chan = null, online = [], poll = 0;
async function clLoad() {
  if (!C.user || !C.rpc) return;
  try { CL = await C.rpc('my_circle'); MS = CL ? await C.rpc('circle_messages') : []; } catch (e) { clMsg = e.message || 'Couldn’t reach the club.' }
  if (CL && C.sb && (!chan || chan.topic !== 'realtime:rg-club-' + CL.code)) joinChan();
  clDraw();
}
function joinChan() {
  if (chan) C.sb.removeChannel(chan);
  const me = (CL.members.find(m => m.me) || {}).card || {};
  chan = C.sb.channel('rg-club-' + CL.code, { config: { presence: { key: C.user } } });
  chan.on('presence', { event: 'sync' }, () => { const st = chan.presenceState(); online = Object.keys(st).filter(k => k !== C.user).map(k => (st[k][0] || {}).n || 'A reader'); clDraw() })
    .on('broadcast', { event: 'msg' }, () => { C.rpc('circle_messages').then(L => { MS = L; clDraw() }).catch(() => {}) })
    .subscribe(s => { if (s === 'SUBSCRIBED') chan.track({ n: me.n || S().name || 'A reader' }) });
}
const when = ms => { const d = new Date(ms); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' }) };
const clubHTML = () => {
  if (!C.user) return '';
  if (CL === undefined) return '<section class="panel r6-club" id="r6club"><p class="note">Opening the club…</p></section>';
  if (!CL) return '';
  const reading = CL.members.filter(m => !m.me && m.now).map(m => (m.card || {}).n || 'A reader');
  return `<section class="panel r6-club" id="r6club"><h2>Club talk</h2>
  <p class="note r6-on">${online.length ? `<i class="r6-dot"></i>Here now: ${online.map(esc).join(', ')}` : 'No one else is here right now.'}${reading.length ? ` · Reading now: ${reading.map(esc).join(', ')}` : ''}</p>
  <div class="r6-call">${CL.call ? `<a class="btn p" href="${esc(CL.call)}" target="_blank" rel="noopener">Join the video call</a><button class="btn sm" data-r6="callnew">New room</button><button class="btn sm" data-r6="calloff">Remove link</button>` : `<button class="btn p" data-r6="callnew">Start a video call</button>`}<details><summary>Use Zoom, Meet or FaceTime instead</summary><div class="nowf"><input class="in" id="r6cu" placeholder="Paste a link that starts with https://"><button class="btn" data-r6="callset">Use it</button></div></details></div>
  <div class="r6-msgs" id="r6msgs">${MS.length ? MS.map(m => `<div class="r6-m${m.me ? ' me' : ''}"><small>${esc(m.me ? 'You' : m.n)} · ${when(m.at)}</small><p>${esc(m.t)}</p>${m.me ? `<button class="r6-x" aria-label="Delete this message" data-r6del="${m.id}">×</button>` : ''}</div>`).join('') : '<p class="note">No messages yet. Say hello, or share a line you loved.</p>'}</div>
  <div class="nowf"><textarea class="in" id="r6mt" rows="2" maxlength="1000" placeholder="Write to the club" aria-label="Message to the club"></textarea><button class="btn p" data-r6="send">Send</button></div>
  <p class="note" role="status">${esc(clMsg)}</p><p class="note">Only people with your club's invite code can see this.</p></section>`;
};
function clDraw() { const x = $('#r6club'); if (x) { const y = $('#r6msgs'), atEnd = !y || y.scrollTop + y.clientHeight >= y.scrollHeight - 30, txt = ($('#r6mt') || {}).value || ''; x.outerHTML = clubHTML(); const m = $('#r6mt'); if (m) m.value = txt; const z = $('#r6msgs'); if (z && atEnd) z.scrollTop = z.scrollHeight } }
const club = (f, a) => C.rpc(f, a).then(r => { if (r !== undefined && f !== 'post_message' && f !== 'delete_message') CL = r; clMsg = ''; return C.rpc('circle_messages') }).then(L => { MS = L; clDraw() }).catch(e => { clMsg = e.message || 'That didn’t go through.'; clDraw() });
const room = () => `https://meet.jit.si/ReadingGarden-${CL.code}-${Math.random().toString(36).slice(2, 8)}`;

/* ---------- clicks ---------- */
document.addEventListener('click', e => {
  const pg = e.target.closest('button.pg[data-edit="book"]');
  if (pg && !pg.dataset.r6skip) { e.preventDefault(); e.stopImmediatePropagation(); openProg(pg.dataset.id); return }
  const t = e.target.closest('[data-r6],[data-r6pm],[data-r6sv],[data-r6fk],[data-r6del]'); if (!t) return;
  if (t.dataset.r6pm) { sheet.m = t.dataset.r6pm; drawProg(); return }
  if (t.dataset.r6sv) { ls.set('rg-save', t.dataset.r6sv); if (t.dataset.r6sv === 'go' && G.dirtyN) G.push(); G.toast(t.dataset.r6sv === 'go' ? 'Saving as you go.' : 'Changes wait until you tap Save.'); G.render(); return }
  if (t.dataset.r6fk) { fbKind = t.dataset.r6fk; const v = $('#r6fb').value, n = $('#r6fn').value; G.render(); $('#r6fb').value = v; $('#r6fn').value = n; return }
  if (t.dataset.r6del) { club('delete_message', { p_id: +t.dataset.r6del }); return }
  const a = t.dataset.r6;
  if (a === 'psave') saveProg();
  if (a === 'pclose') { sheet = null; drawProg() }
  if (a === 'pmore') { const id = sheet.id; sheet = null; drawProg(); const b = document.createElement('button'); b.className = 'pg'; b.dataset.edit = 'book'; b.dataset.id = id; b.dataset.r6skip = '1'; b.hidden = true; document.body.appendChild(b); b.click(); b.remove() }
  if (a === 'savenow') { t.textContent = 'Saving…'; Promise.resolve(G.push()).then(() => { pill(); G.toast('Saved to your account.') }) }
  if (a === 'skyset') { skyOpen = !skyOpen; const y = scrollY; G.render(); scrollTo(0, y) }
  if (a === 'fbsend') {
    const body = $('#r6fb').value.trim(), m = $('#r6fm'); if (body.length < 2) { m.textContent = 'Write a few words first.'; return }
    m.textContent = 'Sending…';
    C.rpc('send_feedback', { p_kind: fbKind, p_body: body, p_name: $('#r6fn').value.trim() || null, p_device: C.name || null })
      .then(() => { fbMsg = 'Thank you! It’s in the gardener’s inbox.'; G.render() })
      .catch(x => { m.textContent = /sign in/i.test(x.message) ? 'Sign in (in Settings) to send it, so we can reply.' : x.message });
  }
  if (a === 'send') { const v = $('#r6mt').value.trim(); if (!v) return; $('#r6mt').value = ''; club('post_message', { p_text: v }).then(() => chan && chan.send({ type: 'broadcast', event: 'msg', payload: {} })) }
  if (a === 'callnew') { const u = room(); const w = window.open(u, '_blank', 'noopener'); club('set_call', { p_url: u }).then(() => chan && chan.send({ type: 'broadcast', event: 'msg', payload: {} })); if (!w) G.toast('Your room is ready. Tap Join the video call.') }
  if (a === 'calloff') club('set_call', { p_url: '' });
  if (a === 'callset') { const u = $('#r6cu').value.trim(); if (u) club('set_call', { p_url: u }) }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) { sheet = null; drawProg() } if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'r6mt') { e.preventDefault(); const b = document.querySelector('[data-r6="send"]'); if (b) b.click() } });

/* ---------- after each render, add the new pieces ---------- */
const r0 = G.render;
G.render = function () {
  const out = r0.apply(this, arguments);
  try { after() } catch (e) { console.error('[round6]', e) }
  return out;
};
function after() {
  const r = route(), view = $('#view'); if (!view) return;
  document.querySelectorAll('#tabs a').forEach(a => a.dataset.k = a.getAttribute('href').slice(1));
  if (JR.includes(r) && r !== 'journal' || r === 'journal') {
    const back = view.querySelector('.back'), h1 = view.querySelector('h1.vt');
    if (back) back.remove();
    if (!view.querySelector('nav.subs')) view.insertAdjacentHTML('afterbegin', `<nav class="subs" aria-label="Journal">${[['journal', 'Journal'], ['quotes', 'Quote bank'], ['marks', 'Highlights'], ['prompts', 'Prompts']].map(([k, n]) => `<a href="#${k}"${k === r ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`);
    if (h1 && r === 'journal') h1.remove();
  }
  if (r === 'look') { const back = view.querySelector('.back'); if (back) back.remove() }
  if (LR.includes(r) && r !== 'look') { const back = view.querySelector('.back'); if (back) { back.href = '#look'; back.textContent = '‹ Look back' } }
  if (r === 'journal' && !view.querySelector('.r6-sky')) { const s = view.querySelector('nav.subs'); (s || view.firstChild) && (s ? s.insertAdjacentHTML('afterend', skyHTML()) : view.insertAdjacentHTML('afterbegin', skyHTML())) }
  if (r === 'tbr' && !view.querySelector('.r6-search')) view.insertAdjacentHTML('afterbegin', searchHTML());
  if (r === 'settings' && !view.querySelector('.r6-savep')) { const h = view.querySelector('h1.vt'); h ? h.insertAdjacentHTML('afterend', savePanel()) : view.insertAdjacentHTML('afterbegin', savePanel()) }
  if (r === 'friends' && C.user) { const first = view.querySelector('section.panel'); if (first && !$('#r6club')) first.insertAdjacentHTML('afterend', clubHTML()); if (CL === undefined) clLoad(); else clDraw() }
  document.querySelectorAll('button.pg[data-edit="book"]').forEach(btn => { const b = S().books.find(x => x.id === btn.dataset.id); const l = b && pLabel(b); if (l) btn.textContent = l });
  pill();
}
/* keep club talk fresh while it's open */
setInterval(() => { if (route() === 'friends' && document.visibilityState === 'visible' && CL) { if (++poll % 3 === 0) clLoad(); else C.rpc('circle_messages').then(L => { if (JSON.stringify(L) !== JSON.stringify(MS)) { MS = L; clDraw() } }).catch(() => {}) } }, 10000);
G.render();
})();
