/* Reading Garden, Round 16: Abbie's notes, 7 to 20.
   1. A QR card for your friend group, so a friend can scan and join.
   2. Clearer names: little captions under the tabs, a one-line description under every page title,
      a real back button, and Seeds called "your TBR" out loud.
   3. Ways to grow: the plans, shown honestly. Nothing is charged; everything is free today.
   4. Links to Goodreads, StoryGraph and Fable on every book and seed, and a fill-in from Open Library.
   5. A stepping stone: a seed with content notes asks before you step in, and a little fence
      sits at the top of its page.
   6. Putting the garden on your home screen, a journaling timer with a log, and a podcast log.
   7. The garden's story: every update as a vine.
   8. Quotes from anywhere (a therapist, a podcast, a synchronicity), and sending a line to a friend.
   9. The community garden: a bittersweet bloom for your mood. Shared lines wait for the gardener's yes.
  10. Paste a screenshot straight into feedback.
  11. Journal templates you can make your own, with Abbie's chapter-by-chapter journal as the example.
   Needs window.RG (app.js), and uses window.RG5, window.Cloud and G.r15 (round15.js) when they're there. */
(() => {
const G = window.RG; if (!G || !G.V) return;
const H5 = window.RG5 || {}, X10 = window.RG10 || {}, C = window.Cloud || {};
const V = G.V, esc = G.esc, S = () => G.S;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const route = () => document.body.dataset.r || '';
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0 };
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const R = () => { const s = S(); if (!s.r16 || typeof s.r16 !== 'object') s.r16 = {}; return s.r16 };
const keep = () => G.save('meta');
const signed = () => !!C.user;
const uid = () => (G.uid ? G.uid() : Math.random().toString(36).slice(2, 10));
const today = () => (G.todayISO ? G.todayISO() : new Date().toISOString().slice(0, 10));
const toast = m => { try { G.toast(m) } catch (e) {} };
const R15 = () => G.r15 || {};
const draw = () => { const y = window.scrollY; G.render(); window.scrollTo(0, y) };
const fmtMin = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min` };
const prettyD = d => { try { return new Date(d + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) } catch (e) { return d } };
const safeURL = (u, hosts) => { try { const x = new URL(String(u || '').trim()); return x.protocol === 'https:' && hosts.some(h => x.hostname === h || x.hostname.endsWith('.' + h)) ? x.href : '' } catch (e) { return '' } };
const anyURL = u => { try { const x = new URL(String(u || '').trim()); return /^https?:$/.test(x.protocol) ? x.href : '' } catch (e) { return '' } };

/* A link to a donation page. Leave it empty until there's one to share. */
const DONATE_URL = '';

/* ---------- names: TABS, More menu, nav captions and page descriptions ---------- */
const tab = (k, n) => { const t = G.TABS.find(x => x[0] === k); if (t) t[1] = n; else G.TABS.push([k, n]) };
tab('feedback', 'The feedback flower'); tab('tbr', 'Seeds'); tab('plans', 'Ways to grow'); tab('install', 'Put it on your home screen');
tab('timeline', 'The garden’s story'); tab('pods', 'Podcast log'); tab('community', 'Community garden'); tab('tmpl', 'Journal templates');
const grp = n => G.MOREG.find(g => g[0] === n);
const addTo = (n, row, at) => { const g = grp(n); if (g && !g[1].some(x => x[0] === row[0])) at == null ? g[1].push(row) : g[1].splice(at, 0, row) };
addTo('Your reading', ['tmpl', 'Journal templates', 'Book reports and reading journals, your way'], 1);
addTo('Your reading', ['pods', 'Podcast log', 'Episodes, clips and lines worth keeping']);
if (!grp('Together')) G.MOREG.splice(Math.max(1, G.MOREG.findIndex(g => g[0] === 'Helpful things')), 0, ['Together', [
  ['community', 'Community garden', 'A bittersweet bloom for your mood'],
  ['friends', 'Friends', 'Your group, its QR code and hidden notes'],
  ['feedback', 'The feedback flower', 'Send an idea, a bug or some love']]]);
addTo('Helpful things', ['install', 'Put it on your home screen', 'iPhone, iPad, Android and computers'], 0);
addTo('Helpful things', ['plans', 'Ways to grow', 'Free with A Propagation House']);
addTo('Helpful things', ['timeline', 'The garden’s story', 'Every update, as a vine']);

const CAP = { home: 'reading now', tbr: 'your TBR', journal: 'notes', club: 'friends', sky: 'the sky', more: 'all pages', look: 'past reads' };
const DESC0 = {
  home: 'The book you’re reading now, growing.', tbr: 'Your TBR: books waiting to be planted. Pick one and it starts to grow.',
  club: 'Your book club’s picks and meeting dates.', clubnight: 'Everything for the next meeting, on one page.', friends: 'Your friend group, its QR code, and hidden notes.',
  sky: 'Tonight’s moon and sky, for reading by.', cycle: 'Your cycle, as the moon room.', chart: 'Your birth chart, drawn in stars.', cards: 'Draw a card for your reading.', school: 'Little lessons about the sky.',
  journal: 'Write as you read: one book, one page at a time.', quotes: 'Lines worth keeping, in folders by book or by where you heard them.',
  marks: 'What each highlight colour means to you.', prompts: 'Twelve little reading challenges.', more: 'Every page in the garden.',
  feedback: 'Tell the gardener what to grow next. You can paste a screenshot.', news: 'What changed lately, and ideas that got planted.',
  plans: 'How the garden is offered. Everything is free today.', install: 'Keep the garden one tap away, like an app.', timeline: 'Every update since the first seed.',
  pods: 'Episodes, clips and lines from podcasts.', community: 'Lines shared by readers, picked for your mood.', tmpl: 'Book reports and reading journals you can make your own.',
  flora: 'Which flower grows from each genre, and every book growing it.', settings: 'Your goal, sync, look and gentle settings.', look: 'Your reading so far.'
};
const descOf = r => { if (DESC0[r]) return DESC0[r]; for (const g of G.MOREG) for (const x of g[1]) if (x[0] === r && x[2]) return x[2] + '.'; return '' };

/* ---------- 2. back button ---------- */
const HK = 'rg16-back', ROOT = new Set(['home', 'tbr', 'journal', 'club', 'sky', 'more', 'look']);
let stack = []; try { stack = JSON.parse(sessionStorage.getItem(HK) || '[]') } catch (e) {}
let lastR = '';
const trackBack = () => {
  const now = route() || 'home'; if (now === lastR) return;
  if (stack.length && stack[stack.length - 1] === now) stack.pop(); else if (lastR) stack.push(lastR);
  if (ROOT.has(now)) stack = stack.filter(x => x !== now);
  stack = stack.slice(-30); lastR = now; try { sessionStorage.setItem(HK, JSON.stringify(stack)) } catch (e) {}
};
const nameOfR = r => r === 'home' ? 'Garden' : r === 'tbr' ? 'Seeds' : ((G.TABS.find(t => t[0] === r) || [])[1] || (G.NAV.find(n => n[0] === r) || [])[1] || '');

/* ---------- after every render ---------- */
const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { after() } catch (e) { console.error('[round16]', e) } return out };
function after() {
  const r = route(), view = $('#view'); if (!view) return; trackBack();
  $$('#tabs a').forEach(a => { const k = (a.getAttribute('href') || '').slice(1); if (CAP[k] && !a.querySelector('.r16-cap')) { const sp = a.querySelector('span'); (sp || a).insertAdjacentHTML('afterend', `<small class="r16-cap">${CAP[k]}</small>`) } });
  /* the back button */
  const prev = stack[stack.length - 1], pn = prev && prev !== r ? nameOfR(prev) : '';
  const back = view.querySelector('a.back');
  if (back && pn) { back.outerHTML = `<button class="back r16-back" data-r16="back">‹ Back to ${esc(pn)}</button>` }
  else if (!back && pn && !ROOT.has(r) && r !== 'home') view.insertAdjacentHTML('afterbegin', `<button class="back r16-back" data-r16="back">‹ Back to ${esc(pn)}</button>`);
  /* titles and descriptions */
  if (r === 'tbr' && !view.querySelector('.r16-ph')) view.insertAdjacentHTML('afterbegin', `<div class="r16-ph"><h1 class="vt">Seeds <small>· your TBR</small></h1><p class="r16-desc">${esc(DESC0.tbr)}</p></div>`);
  const d = descOf(r);
  if (d && r !== 'home' && r !== 'tbr' && !view.querySelector('.r16-desc')) {
    const h = view.querySelector('h1.vt') || view.querySelector('nav.subs');
    if (h) h.insertAdjacentHTML('afterend', `<p class="r16-desc">${esc(d)}</p>`);
  }
  if (r === 'home') { const h = view.querySelector('#dock > h2'); if (h && !view.querySelector('.r16-eye')) h.insertAdjacentHTML('beforebegin', '<p class="r16-eye">Currently reading</p>') }
  if (r === 'friends') friendsExtra(view);
  if (r === 'journal' && !view.querySelector('.r16-jt')) view.insertAdjacentHTML('beforeend', timerHTML());
  if (r === 'quotes') quoteSendButtons(view);
  if (r === 'feedback') fbPaste(view);
  if (r === 'settings' && !view.querySelector('.r16-set')) view.insertAdjacentHTML('beforeend', settingsHTML());
  tick();
}

/* ---------- 1. QR card for the friend group ---------- */
const qrSVG = (text, px) => { if (typeof qrcode !== 'function') return ''; const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), m = 2, s = n + m * 2; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg class="r16-qr" viewBox="0 0 ${s} ${s}" width="${px}" height="${px}" role="img" aria-label="QR code"><rect width="${s}" height="${s}" fill="#fffaf1"/><path d="${d}" fill="#2f3a2a"/></svg>` };
const appBase = () => location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
const joinURL = code => `${appBase()}?join=${encodeURIComponent(code)}#friends`;
const okCode = c => /^[A-Za-z0-9-]{3,16}$/.test(String(c || ''));
/* a friend scanned the code */
(() => { try { const u = new URL(location.href), c = u.searchParams.get('join'); if (!c) return; if (okCode(c)) sessionStorage.setItem('rg16-join', c.toUpperCase()); u.searchParams.delete('join'); history.replaceState(null, '', u.pathname + (u.search || '') + '#friends') } catch (e) {} })();
const pendingJoin = () => { try { return sessionStorage.getItem('rg16-join') || '' } catch (e) { return '' } };
function friendsExtra(view) {
  const FR = H5.FR, j = pendingJoin();
  if (j && !view.querySelector('.r16-joinb')) {
    if (FR && FR.code === j) { try { sessionStorage.removeItem('rg16-join') } catch (e) {} }
    else { view.insertAdjacentHTML('afterbegin', `<section class="panel r16-joinb"><h2>A friend invited you</h2><p class="note">${signed() ? `Their code, <b>${esc(j)}</b>, is filled in below. Tap Join to grow together.` : `Sign in first (Settings), then come back here. Their code, <b>${esc(j)}</b>, will be waiting.`}</p></section>`);
      const i = $('#frc'); if (i && !i.value) i.value = j }
  }
  if (FR && FR.code && !view.querySelector('.r16-qrp')) {
    const first = view.querySelector('section.panel:not(.r16-joinb)');
    const html = `<section class="panel r16-qrp"><h2>Invite with a QR code</h2><p class="note">A friend scans this with their phone camera. It opens the garden with your group’s code filled in.</p><div class="r16-qrw">${qrSVG(joinURL(FR.code), 180)}<div><p class="r16-qrc">${esc(FR.name || 'Our garden')}<br><b>${esc(FR.code)}</b></p><div class="row"><button class="btn sm p" data-r16="qrsave">Save the card</button><button class="btn sm" data-r16="qrcopy">Copy the link</button></div><p class="note">Apple Wallet and Google Wallet passes need a paid developer account to sign them, so for now the card saves to your photos.</p></div></div></section>`;
    first ? first.insertAdjacentHTML('afterend', html) : view.insertAdjacentHTML('beforeend', html);
  }
}
async function qrCard() {
  const FR = H5.FR; if (!FR || !FR.code || typeof qrcode !== 'function') return;
  const W = 1080, Hh = 1350, c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#fbf1dd'); g.addColorStop(1, '#efe0c4'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
  x.strokeStyle = '#c9a86a'; x.lineWidth = 6; x.strokeRect(46, 46, W - 92, Hh - 92);
  x.fillStyle = '#4c6b3c'; x.textAlign = 'center'; x.font = '64px Marcellus, Georgia, serif'; x.fillText('Grow a reading garden', W / 2, 190);
  x.font = '40px Barlow, Arial, sans-serif'; x.fillStyle = '#6b5a45'; x.fillText('with ' + (FR.name || 'us'), W / 2, 250);
  const q = qrcode(0, 'M'); q.addData(joinURL(FR.code)); q.make(); const n = q.getModuleCount(), box = 640, cell = Math.floor(box / (n + 4)), ox = (W - cell * (n + 4)) / 2, oy = 320;
  x.fillStyle = '#fffaf1'; x.fillRect(ox, oy, cell * (n + 4), cell * (n + 4)); x.fillStyle = '#2f3a2a';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(ox + (k + 2) * cell, oy + (r + 2) * cell, cell, cell);
  x.fillStyle = '#6b5a45'; x.font = '38px Barlow, Arial, sans-serif'; x.fillText('Scan with your camera, or enter this code', W / 2, oy + cell * (n + 4) + 90);
  x.fillStyle = '#8a3b5c'; x.font = '600 84px Barlow, Arial, sans-serif'; x.fillText(FR.code, W / 2, oy + cell * (n + 4) + 200);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!blob) return;
  const file = new File([blob], 'reading-garden-invite.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Reading Garden invite' }); return } } catch (e) { if (e.name === 'AbortError') return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Saved the invite card.');
}

/* ---------- 3. Ways to grow ---------- */
V.plans = () => `<section class="panel r16-plan r16-plan-free"><span class="r16-tag">Today</span><h2>Everything is free right now</h2><p>Every page in the garden is open to everyone while it grows. Nothing is charged, and no card is asked for.</p></section>
 <div class="r16-plans">
 <section class="panel r16-plan"><h2>Free with A Propagation House</h2><p class="note">For friends and family</p><ul><li>Every page in the garden, always</li><li>Your friend group, notes and club nights</li><li>A thank-you for being here first</li></ul></section>
 <section class="panel r16-plan"><h2>Seedling</h2><p class="note">Free, for anyone</p><ul><li>Your garden, seeds and journal</li><li>Quotes, the flower guide and the sky</li><li>Sync between your phone and iPad</li></ul></section>
 <section class="panel r16-plan"><h2>Gardener</h2><p class="note">Planned, not yet offered</p><ul><li>Journal templates and podcast log with more room</li><li>Keepsake prints in full size</li><li>Bigger friend groups</li></ul></section>
 <section class="panel r16-plan"><h2>Greenhouse</h2><p class="note">Planned, not yet offered</p><ul><li>For book clubs and classrooms</li><li>A shared garden for the whole group</li><li>The gardener’s help setting it up</li></ul></section>
 </div>
 <section class="panel"><h2>Help the garden grow</h2><p>If you’d like to give something to the people who make it, a small gift helps.</p><div class="row"><button class="btn p" data-r16="donate">Donate to the developers</button></div><p class="note" id="r16dm" role="status"></p></section>`;

/* ---------- 4. links to other sites and Open Library ---------- */
const LINKS = [['gr', 'Goodreads', ['goodreads.com'], q => `https://www.goodreads.com/search?q=${q}`], ['sg', 'StoryGraph', ['thestorygraph.com'], q => `https://app.thestorygraph.com/browse?search_term=${q}`], ['fa', 'Fable', ['fable.co'], q => `https://duckduckgo.com/?q=${q}+site%3Afable.co`]];
const LSEC = ['Your pages on other sites', [['gr', 'Goodreads link', 'text'], ['sg', 'StoryGraph link', 'text'], ['fa', 'Fable link', 'text']], 'more'];
const CW = ['Death', 'Grief', 'Violence', 'War', 'Abuse', 'Self-harm', 'Illness', 'Sexual content', 'Animal harm', 'Strong language'];
const SP = X10.SPEC || {};
if (SP.book && !SP.book.sections.some(s => s[0] === LSEC[0])) SP.book.sections.push(LSEC);
if (SP.tbr) { const T = SP.tbr.sections; if (!T.some(s => s[0] === 'Content notes')) T.push(['Content notes', [['cw', 'Content notes, so you can step in gently', 'multi', CW]], 'more']); if (!T.some(s => s[0] === LSEC[0])) T.push(LSEC) }
if (SP.quote) { const F = SP.quote.sections[0][1]; if (!F.some(f => f[0] === 'src')) F.splice(1, 0, ['src', 'Where it came from', 'sel', ['A book', 'My therapist', 'A podcast', 'A synchronicity', 'A friend', 'Something I overheard', 'Other']], ['who', 'Who said it (optional)', 'text']) }
let olMsg = '';
const linksHTML = F => { const q = encodeURIComponent([F.title, F.author].filter(Boolean).join(' '));
  return `<div class="r16-links"><span class="note">Find it elsewhere</span>${LINKS.map(([k, n, h, s]) => { const u = safeURL(F[k], h); return `<a class="btn sm" href="${esc(u || s(q))}" target="_blank" rel="noopener">${n}${u ? '' : ' ↗'}</a>` }).join('')}<button type="button" class="btn sm" data-r16="ol">Fill in from Open Library</button><span class="note" id="r16ol" aria-live="polite">${esc(olMsg)}</span></div>` };
async function olFill() {
  const E = G.E; if (!E) return; const F = E.F, m = t => { olMsg = t; const x = $('#r16ol'); if (x) x.textContent = t };
  if (!String(F.title || '').trim()) { m('Type a title first.'); return }
  m('Looking in Open Library…');
  try {
    const p = new URLSearchParams({ title: F.title, limit: '1', fields: 'key,title,author_name,number_of_pages_median,first_publish_year,isbn,publisher' }); if (F.author) p.set('author', F.author);
    const r = await fetch('https://openlibrary.org/search.json?' + p); if (!r.ok) throw 0; const d = (await r.json()).docs || [], b = d[0];
    if (!b) { m('Open Library didn’t find that title.'); return }
    if (G.E !== E) return; const got = [], put = (k, v) => { if (v == null || v === '' || (F[k] != null && F[k] !== '' && !(Array.isArray(F[k]) && !F[k].length))) return; F[k] = v; got.push(k) };
    put('author', (b.author_name || [])[0]); put('pages', b.number_of_pages_median || ''); put('isbn', (b.isbn || [])[0]);
    if (E.type === 'book') { put('pubYear', b.first_publish_year || ''); put('publisher', (b.publisher || [])[0]) }
    if (b.key && /^\/works\/OL\w+$/.test(b.key)) { try { const w = await (await fetch('https://openlibrary.org' + b.key + '.json')).json(), ds = typeof w.description === 'string' ? w.description : w.description && w.description.value; if (ds) put('summary', String(ds).split(/\n\s*\n|\(\[source\]/)[0].trim().slice(0, 900)) } catch (e) {} }
    olMsg = got.length ? `Filled ${pl(got.length, 'field')} from Open Library. Check them before saving.` : 'Everything Open Library knows was already filled in.';
    if (G.E === E) G.drawEd();
  } catch (e) { m('Couldn’t reach Open Library. You can fill it in by hand.') }
}

/* ---------- 5. the stepping stone and the fence ---------- */
const fenceOn = () => R().fence !== false;
const cwOf = x => (Array.isArray(x && x.cw) ? x.cw : []).filter(Boolean);
let stepOK = '', planting = null;
document.addEventListener('click', e => {
  const t = e.target.closest('#plant,[data-mplant]'); if (!t) return;
  let seed = null;
  if (t.dataset.mplant) seed = (S().tbr || []).find(x => x.id === t.dataset.mplant);
  else { const ti = ($('#pickt') || {}).textContent || ''; seed = (S().tbr || []).find(x => x.status !== 'read' && x.title === ti) }
  if (!seed) return; planting = { id: seed.id, title: seed.title };
  if (!fenceOn() || !cwOf(seed).length || stepOK === seed.id) { stepOK = ''; return }
  e.preventDefault(); e.stopImmediatePropagation();
  sheet(`<p class="r16-eyeb">A stepping stone</p><h2>Before you step into ${esc(seed.title)}</h2><p>You noted that this one holds:</p><div class="r16-cws">${cwOf(seed).map(c => `<span>${esc(c)}</span>`).join('')}</div><p class="note">You can step in now, or leave it as a seed for a gentler day. ${''}<a href="https://app.thestorygraph.com/browse?search_term=${encodeURIComponent(seed.title + ' ' + (seed.author || ''))}" target="_blank" rel="noopener">StoryGraph</a> lists content warnings readers have added.</p><div class="row"><button class="btn p" data-r16="stepin">Step in</button><button class="btn" data-r16="close">Not today</button></div>`, { stepEl: t, id: seed.id });
}, true);
/* once a seed is planted, its links, notes and content notes come along */
document.addEventListener('click', e => {
  if (!planting || !e.target.closest('#plant,[data-mplant]')) return; const p = planting; planting = null;
  setTimeout(() => { const s = S(), sd = (s.tbr || []).find(x => x.id === p.id), b = [...(s.books || [])].reverse().find(x => x.title === p.title); if (!sd || !b) return; let ch = false;
    ['cw', 'gr', 'sg', 'fa', 'v7'].forEach(k => { if (sd[k] != null && sd[k] !== '' && (b[k] == null || b[k] === '')) { b[k] = Array.isArray(sd[k]) ? sd[k].slice() : sd[k]; ch = true } });
    if (ch) G.save('books') }, 0);
});
/* the fence: content notes sit at the top of a book's page, folded until you peek */
let fenceOpen = false;
function sheetExtras() {
  const E = G.E, sh = $('#sheet'); if (!E || !sh) return;
  if ((E.type === 'book' || E.type === 'tbr') && !sh.querySelector('.r16-links')) { const f = sh.querySelector('.fill'); f ? f.insertAdjacentHTML('afterend', linksHTML(E.F)) : (sh.querySelector('#ft') || sh.firstChild).insertAdjacentHTML('afterend', linksHTML(E.F)) }
  const cw = cwOf(E.F);
  if (fenceOn() && cw.length && !E.isNew && !sh.querySelector('.r16-fence')) (sh.querySelector('#ft') || sh.firstChild).insertAdjacentHTML('afterend', `<div class="r16-fence${fenceOpen ? ' open' : ''}"><button type="button" class="plainb" data-r16="fence" aria-expanded="${fenceOpen}"><span class="r16-pick" aria-hidden="true"></span>A little fence: this one has content notes. ${fenceOpen ? 'Fold them away' : 'Tap to peek'}</button>${fenceOpen ? `<div class="r16-cws">${cw.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}</div>`);
}
const sheetEl = $('#sheet'); if (sheetEl) new MutationObserver(() => { try { sheetExtras() } catch (e) {} }).observe(sheetEl, { childList: true });
const ovEl = $('#ov'); if (ovEl) new MutationObserver(() => { if (!ovEl.classList.contains('open')) { fenceOpen = false; olMsg = '' } }).observe(ovEl, { attributes: true, attributeFilter: ['class'] });

/* ---------- a small sheet of our own ---------- */
let sheetCtx = null;
function sheet(html, ctx) {
  let o = $('#r16ov'); if (!o) { document.body.insertAdjacentHTML('beforeend', '<div class="r16-ov" id="r16ov" role="dialog" aria-modal="true"><div class="r16-sh" id="r16sh"></div></div>'); o = $('#r16ov'); o.addEventListener('click', e => { if (e.target === o) closeSheet() }) }
  sheetCtx = ctx || null; $('#r16sh').innerHTML = html; o.classList.add('open'); const f = o.querySelector('button,input,textarea'); if (f) setTimeout(() => f.focus(), 30);
}
const closeSheet = () => { const o = $('#r16ov'); if (o) o.classList.remove('open'); sheetCtx = null };
addEventListener('keydown', e => { if (e.key === 'Escape' && sheetCtx !== undefined && $('#r16ov.open')) closeSheet() });

/* ---------- 6a. home screen ---------- */
let bip = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; if (route() === 'install') draw() });
const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
V.install = () => { const ua = navigator.userAgent, ios = /iPhone|iPod/.test(ua), ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), and = /Android/.test(ua);
  const here = ios ? 'iphone' : ipad ? 'ipad' : and ? 'android' : 'computer';
  const card = (k, h, steps) => `<section class="panel r16-inst${k === here ? ' here' : ''}"><h2>${h}${k === here ? ' <span class="r16-tag">This device</span>' : ''}</h2><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></section>`;
  return `${standalone() ? '<section class="panel r16-plan-free"><h2>It’s already on your home screen</h2><p class="note">You’re in the garden as an app right now.</p></section>' : ''}${bip ? '<div class="row"><button class="btn p" data-r16="install">Install the garden</button></div>' : ''}
  ${card('iphone', 'iPhone', ['Open the garden in <b>Safari</b>.', 'Tap the <b>Share</b> button (the square with an arrow).', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>. The garden opens full screen from its icon.'])}
  ${card('ipad', 'iPad', ['Open the garden in <b>Safari</b>.', 'Tap the <b>Share</b> button at the top right.', 'Tap <b>Add to Home Screen</b>, then <b>Add</b>.'])}
  ${card('android', 'Android', ['Open the garden in <b>Chrome</b>.', 'Tap the <b>⋮</b> menu at the top right.', 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Tap <b>Install</b>.'])}
  ${card('computer', 'Computer', ['In <b>Chrome</b> or <b>Edge</b>, click the install icon at the right end of the address bar, then <b>Install</b>.', 'In <b>Safari on a Mac</b>, choose <b>File</b>, then <b>Add to Dock</b>.'])}
  <p class="note">Your books stay in sync between devices once you sign in under Settings.</p>` };

/* ---------- 6b. the journaling timer ---------- */
const JT = () => { const r = R(); if (!r.jt || typeof r.jt !== 'object') r.jt = { on: 0, acc: 0, log: [] }; if (!Array.isArray(r.jt.log)) r.jt.log = []; return r.jt };
const jtMs = () => { const t = JT(); return num(t.acc) + (t.on ? Date.now() - t.on : 0) };
const clock = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0') };
const weekMins = () => { const d = new Date(); d.setDate(d.getDate() - 6); const from = d.toISOString().slice(0, 10); return JT().log.filter(x => x.d >= from).reduce((a, x) => a + num(x.m), 0) };
function timerHTML() { const t = JT(), ms = jtMs(), books = (S().books || []).filter(b => !G.isRead(b)).concat((S().books || []).filter(G.isRead).slice(-6));
  return `<section class="panel r16-jt"><h2>Journaling timer</h2><p class="note">Time spent writing, kept apart from your reading time. This week: <b>${fmtMin(weekMins())}</b>.</p>
  <div class="r16-jtc"><span class="r16-clock" id="r16clk" aria-live="off">${clock(ms)}</span><div class="row">${t.on ? '<button class="btn" data-r16="jtpause">Pause</button>' : `<button class="btn p" data-r16="jtgo">${ms ? 'Keep going' : 'Start'}</button>`}${ms ? '<button class="btn" data-r16="jtstop">Done, log it</button>' : ''}</div></div>
  <div class="fg"><div class="f"><label for="r16jb">About</label><select class="in" id="r16jb"><option value="">Any writing</option>${books.map(b => `<option value="${esc(b.id)}"${t.book === b.id ? ' selected' : ''}>${esc(b.title)}</option>`).join('')}</select></div><div class="f"><label for="r16jm">Or add minutes by hand</label><div class="row" style="margin:0"><input class="in" id="r16jm" type="number" min="1" max="600" inputmode="numeric" style="max-width:90px"><button class="btn sm" data-r16="jtadd">Add</button></div></div></div>
  ${t.log.length ? `<ul class="r16-log">${t.log.slice(-8).reverse().map(x => { const b = (S().books || []).find(y => y.id === x.b); return `<li><span>${esc(prettyD(x.d))}</span><b>${esc(fmtMin(x.m))}</b><span class="note">${esc(b ? b.title : 'Writing')}</span><button class="plainb" data-r16="jtdel" data-x="${esc(x.id)}" aria-label="Remove this entry">×</button></li>` }).join('')}</ul>` : ''}
  <p class="note"><a href="#tmpl">Journal templates</a> give your writing a shape, chapter by chapter.</p></section>` }
let tickT = 0; function tick() { clearInterval(tickT); if (route() === 'journal' && JT().on) tickT = setInterval(() => { const c = $('#r16clk'); if (c) c.textContent = clock(jtMs()); else clearInterval(tickT) }, 1000) }
const jtLog = m => { m = Math.round(m); if (m < 1) return false; const t = JT(); t.log.push({ id: uid(), d: today(), m, b: ($('#r16jb') || {}).value || t.book || '' }); t.log = t.log.slice(-400); return true };

/* ---------- 6c. podcast log ---------- */
const PODS = () => { const r = R(); if (!Array.isArray(r.pods)) r.pods = []; return r.pods };
let podEd = null;
const podForm = p => `<section class="panel r16-podf"><h2>${p.id && PODS().some(x => x.id === p.id) ? 'Edit episode' : 'Log an episode'}</h2><div class="fg">
  <div class="f"><label for="r16ps">Show *</label><input class="in" id="r16ps" maxlength="120" value="${esc(p.show || '')}"></div>
  <div class="f"><label for="r16pe">Episode</label><input class="in" id="r16pe" maxlength="160" value="${esc(p.ep || '')}"></div>
  <div class="f"><label for="r16pg">Guest or host (optional)</label><input class="in" id="r16pg" maxlength="80" value="${esc(p.guest || '')}"></div>
  <div class="f"><label for="r16pl">Link</label><input class="in" id="r16pl" type="url" maxlength="400" value="${esc(p.link || '')}" placeholder="https://"></div>
  <div class="f"><label for="r16pd">Listened on</label><input class="in" id="r16pd" type="date" value="${esc(p.d || today())}"></div>
  <div class="f"><label for="r16pm">Minutes</label><input class="in" id="r16pm" type="number" min="0" inputmode="numeric" value="${esc(p.m || '')}"></div>
  <div class="f" style="grid-column:1/-1"><label for="r16pn">Notes</label><textarea class="in" id="r16pn" rows="3">${esc(p.notes || '')}</textarea></div>
  <div class="f" style="grid-column:1/-1"><label for="r16pc">Clips and videos, one per line as 12:30 | what happens | a link</label><textarea class="in" id="r16pc" rows="3">${esc((p.clips || []).map(c => [c.t, c.n, c.u].filter(Boolean).join(' | ')).join('\n'))}</textarea></div>
  <div class="f" style="grid-column:1/-1"><label for="r16pq">Lines worth keeping, one per line</label><textarea class="in" id="r16pq" rows="3">${esc((p.lines || []).join('\n'))}</textarea></div></div>
  <label class="ck"><input type="checkbox" id="r16pqk" checked>Also save new lines to Quotes, in the “From podcasts” folder</label>
  <p class="note" id="r16pmsg" role="alert"></p><div class="row"><button class="btn p" data-r16="podsave">Save</button><button class="btn" data-r16="podx">Cancel</button>${p.id && PODS().some(x => x.id === p.id) ? '<span class="sp2"></span><button class="btn" data-r16="poddel">Delete</button>' : ''}</div></section>`;
V.pods = () => { const L = PODS().slice().sort((a, b) => String(b.d).localeCompare(String(a.d))), mins = L.reduce((a, p) => a + num(p.m), 0);
  return `${podEd ? podForm(podEd) : `<div class="row"><button class="btn p" data-r16="podnew">+ Log an episode</button>${L.length ? `<span class="note">${pl(L.length, 'episode')}${mins ? ' · ' + fmtMin(mins) : ''}</span>` : ''}</div>`}
  ${L.length ? `<div class="r16-pods">${L.map(p => { const u = anyURL(p.link); return `<article class="panel r16-pod"><div class="r16-podh"><div><b>${esc(p.show)}</b>${p.ep ? `<span>${esc(p.ep)}</span>` : ''}<span class="note">${esc([prettyD(p.d), p.guest, p.m ? fmtMin(num(p.m)) : ''].filter(Boolean).join(' · '))}</span></div><button class="btn sm" data-r16="podedit" data-x="${esc(p.id)}">Edit</button></div>
    ${p.notes ? `<p>${esc(p.notes)}</p>` : ''}${(p.clips || []).length ? `<ul class="r16-clips">${p.clips.map(c => { const cu = anyURL(c.u); return `<li><b>${esc(c.t || '')}</b> ${esc(c.n || '')}${cu ? ` <a href="${esc(cu)}" target="_blank" rel="noopener">open</a>` : ''}</li>` }).join('')}</ul>` : ''}
    ${(p.lines || []).map(l => `<blockquote>${esc(l)}</blockquote>`).join('')}${u ? `<a class="note" href="${esc(u)}" target="_blank" rel="noopener">Open the episode</a>` : ''}</article>` }).join('')}</div>` : podEd ? '' : '<div class="emptyv">Podcasts you listen to, the moments you want to find again, and the lines you want to keep.</div>'}` };
function podSave() {
  const v = id => ($('#' + id) || {}).value || '', show = v('r16ps').trim(); if (!show) { $('#r16pmsg').textContent = 'Add the show’s name.'; return }
  const L = PODS(), old = L.find(x => x.id === podEd.id), p = old || { id: uid() };
  const clips = v('r16pc').split('\n').map(l => l.trim()).filter(Boolean).slice(0, 40).map(l => { const [t, n, u] = l.split('|').map(x => x.trim()); return /^https?:/.test(t || '') ? { t: '', n: n || '', u: t } : { t: t || '', n: n || '', u: anyURL(u) } });
  const lines = v('r16pq').split('\n').map(l => l.trim()).filter(Boolean).slice(0, 40), was = new Set(p.lines || []);
  Object.assign(p, { show: show.slice(0, 120), ep: v('r16pe').trim().slice(0, 160), guest: v('r16pg').trim().slice(0, 80), link: anyURL(v('r16pl')), d: v('r16pd') || today(), m: num(v('r16pm')) || '', notes: v('r16pn').slice(0, 2000), clips, lines });
  if (!old) L.push(p);
  let q = 0; if (($('#r16pqk') || {}).checked) lines.filter(l => !was.has(l)).forEach(l => { S().quotes.push({ id: uid(), quote: l, src: 'A podcast', who: p.guest || '', title: p.ep ? `${p.show}: ${p.ep}` : p.show, author: p.guest || '', color: 'aqua' }); q++ });
  keep(); if (q) G.save('quotes'); podEd = null; draw(); toast(q ? `Saved, and ${pl(q, 'line')} added to Quotes.` : 'Saved.');
}

/* ---------- 7. the garden's story ---------- */
const STORY = [
  ['December 10, 2026', 'The first seed', ['A reading garden that grows a flower for every book you finish', 'Your bench, a seed tray for your TBR, and a year of reading']],
  ['December 11, 2026', 'Rounds 4 and 5: welcome', ['A short tour for new gardens', 'Bring your books from Goodreads or StoryGraph', 'Greenhouse shelf, pruning, wildflowers and rare blooms']],
  ['December 11, 2026', 'Round 6: the journal', ['Journal as a main tab, and Look back', 'Progress by page, chapter or percent', 'The first feedback box, and book club messages']],
  ['December 11, 2026', 'Round 7: the watercolor look', ['Every flower redrawn in watercolor', '57 pet-safe seed varieties']],
  ['December 11, 2026', 'Rounds 8 and 9: friends', ['Friend groups, messages and video calls', 'Visit a friend’s garden', 'A lighter, faster garden']],
  ['December 11, 2026', 'Rounds 10 and 11: thirty wishes', ['Mood and pace, and picking your next read by mood', 'A garden companion, rest days, and a word bank', 'Content notes, a cast list and what’s new']],
  ['December 11, 2026', 'Round 12: sparks', ['The spark seedling on every screen, for catching an idea']],
  ['December 11, 2026', 'Round 15: Abbie’s five ideas', ['A flower for every genre, and a guide to all of them', 'Tap a flower’s name to see every book that grew it', 'Quotes in folders, one for each book']],
  ['December 11, 2026', 'Round 16: Abbie’s notes', ['A QR code to invite friends', 'The feedback flower, clearer names and a back button', 'A stepping stone before books with content notes', 'Links to Goodreads, StoryGraph and Fable', 'Journal templates, a journaling timer and a podcast log', 'Quotes from anywhere, sent to a friend', 'The community garden', 'Seeds on every flower’s page, and a new variety for each book in a series', 'The garden’s story, as a vine', 'A retro record player in the cottage window that plays every garden sound', 'Purple martins in a white house by the creek, on their real Arkansas calendar']]];
let FBI = undefined;
V.timeline = () => {
  if (FBI === undefined && signed()) { FBI = null; C.rpc('my_feedback').then(r => { FBI = Array.isArray(r) ? r : []; if (route() === 'timeline') draw() }).catch(() => { FBI = false }) }
  const planted = Array.isArray(FBI) ? FBI.filter(f => /^(built|planted|done)$/i.test(f.status || '')) : [];
  return `<div class="r16-vine">${STORY.slice().reverse().map(([d, h, L], i) => `<div class="r16-leaf${i ? '' : ' now'}"><span class="r16-node" aria-hidden="true"></span><div class="panel"><p class="note">${esc(d)}</p><h2>${esc(h)}</h2><ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`).join('')}</div>
  ${planted.length ? `<section class="panel"><h2>Your ideas that grew</h2><ul>${planted.map(f => `<li>${esc(String(f.body).slice(0, 160))}</li>`).join('')}</ul></section>` : ''}<p class="note">Every idea sent with the feedback flower is read. <a href="#feedback">Send one</a>.</p>` };

/* ---------- 8. quotes from anywhere, sent to a friend ---------- */
function quoteSendButtons(view) { view.querySelectorAll('button.quote[data-id]').forEach(b => { if (b.nextElementSibling && b.nextElementSibling.classList.contains('r16-qs')) return; b.insertAdjacentHTML('afterend', `<button class="r16-qs" data-r16="qsend" data-x="${esc(b.dataset.id)}">Send this line</button>`) }) }
const CODES = () => { const r = R(); if (!Array.isArray(r.codes)) r.codes = []; return r.codes };
function sendSheet(q) {
  const FR = H5.FR, codes = CODES();
  sheet(`<p class="r16-eyeb">Send a line</p><blockquote class="r16-bq">“${esc(q.quote)}”${q.who || q.author ? `<span>${esc(q.who || q.author)}</span>` : ''}</blockquote>
   <h3>Tuck it into a friend’s garden</h3><p class="note">It stays hidden until they finish a book, then opens inside the flower.${signed() ? '' : ' Sign in first, under Settings.'}</p>
   ${codes.length ? `<div class="chips">${codes.map(c => `<button type="button" class="chip" data-r16="qcode" data-x="${esc(c.c)}">${esc(c.n)}</button>`).join('')}</div>` : ''}
   <div class="fg"><div class="f"><label for="r16qc">Their garden code</label><input class="in" id="r16qc" maxlength="12" autocapitalize="characters"></div><div class="f"><label for="r16qn">Their name, to remember the code</label><input class="in" id="r16qn" maxlength="30"></div></div>
   <div class="row"><button class="btn p" data-r16="qnote"${signed() ? '' : ' disabled'}>Tuck it in</button></div>
   ${FR && FR.code ? `<h3>Or post it to ${esc(FR.name || 'your group')}</h3><p class="note">Everyone in your friend group sees it in your group’s messages.</p><div class="row"><button class="btn" data-r16="qpost">Post to the group</button></div>` : ''}
   <h3>Or share it anywhere</h3><div class="row"><button class="btn" data-r16="qshare">Share or copy</button><button class="btn" data-r16="close">Close</button></div><p class="note" id="r16qm" role="status"></p>`, { q });
}
const qText = q => `“${q.quote}”${q.who || q.author ? ` — ${q.who || q.author}` : ''}${q.src && q.src !== 'A book' ? '' : q.title ? `, ${q.title}` : ''}`;

/* ---------- 9. the community garden ---------- */
const MOODS = ['Tender', 'Hopeful', 'Grieving', 'Restless', 'Tired', 'Brave', 'Lonely', 'Grateful'];
/* lines from books old enough to belong to everyone, until readers' lines are approved */
const STARTERS = {
  Tender: [['Whatever our souls are made of, his and mine are the same.', 'Emily Brontë, Wuthering Heights'], ['You pierce my soul. I am half agony, half hope.', 'Jane Austen, Persuasion']],
  Hopeful: [['“Hope” is the thing with feathers — that perches in the soul.', 'Emily Dickinson'], ['Isn’t it nice to think that tomorrow is a new day with no mistakes in it yet?', 'L. M. Montgomery, Anne of Green Gables']],
  Grieving: [['Give sorrow words; the grief that does not speak whispers the o’er-fraught heart and bids it break.', 'William Shakespeare, Macbeth'], ['The deeper that sorrow carves into your being, the more joy you can contain.', 'Kahlil Gibran, The Prophet']],
  Restless: [['I went to the woods because I wished to live deliberately.', 'Henry David Thoreau, Walden'], ['I am large, I contain multitudes.', 'Walt Whitman, Song of Myself']],
  Tired: [['Forever — is composed of Nows.', 'Emily Dickinson'], ['There lives the dearest freshness deep down things.', 'Gerard Manley Hopkins, God’s Grandeur']],
  Brave: [['I’m not afraid of storms, for I’m learning how to sail my ship.', 'Louisa May Alcott, Little Women'], ['Tell all the truth but tell it slant.', 'Emily Dickinson']],
  Lonely: [['What do we live for, if it is not to make life less difficult to each other?', 'George Eliot, Middlemarch'], ['Better by far you should forget and smile than that you should remember and be sad.', 'Christina Rossetti, Remember']],
  Grateful: [['If you look the right way, you can see that the whole world is a garden.', 'Frances Hodgson Burnett, The Secret Garden'], ['A thing of beauty is a joy for ever.', 'John Keats, Endymion']]
};
let cmMood = '', cmBloom = null, cmMsg = '', cmBusy = false, cmMine = undefined, cmLive = null;
async function drawBloom(m) {
  cmMood = m; cmBusy = true; cmBloom = null; draw(); let b = null;
  if (signed()) { try { b = await C.rpc('draw_bloom', { p_mood: m }); cmLive = true } catch (e) { cmLive = false } }
  if (!b || !b.body) { const L = STARTERS[m] || STARTERS.Hopeful, pick = L[(Math.random() * L.length) | 0]; b = { body: pick[0], source: pick[1], starter: true } }
  cmBloom = b; cmBusy = false; draw();
}
V.community = () => {
  if (cmMine === undefined && signed()) { cmMine = null; C.rpc('my_blooms').then(r => { cmMine = Array.isArray(r) ? r : []; cmLive = true; if (route() === 'community') draw() }).catch(() => { cmMine = false; cmLive = false; if (route() === 'community') draw() }) }
  return `<section class="panel r16-cg"><h2>How are you, really?</h2><p class="note">Pick a mood and the garden hands you a bittersweet bloom: a line another reader found when they felt the same.</p><div class="chips">${MOODS.map(m => `<button type="button" class="chip" data-r16="mood" data-x="${m}" aria-pressed="${cmMood === m}">${m}</button>`).join('')}</div>
   ${cmBusy ? '<p class="note">Picking one…</p>' : cmBloom ? `<figure class="r16-bloom"><span class="r16-bl" aria-hidden="true"></span><blockquote>${esc(cmBloom.body)}</blockquote><figcaption>${esc(cmBloom.source || '')}${cmBloom.name ? ` · shared by ${esc(cmBloom.name)}` : ''}</figcaption></figure><div class="row"><button class="btn sm" data-r16="mood" data-x="${esc(cmMood)}">Another one</button><button class="btn sm" data-r16="bkeep">Keep it in Quotes</button></div>` : ''}</section>
   <section class="panel"><h2>Plant a line for someone else</h2><p class="note">Share a line that helped you. The gardener reads each one before it grows here, so the garden stays kind. Only your first name shows, if you add it.</p>
   ${!signed() ? '<p class="note">Sign in under Settings to share a line.</p>' : cmLive === false ? '<p class="note">Sharing opens once the gardener finishes setting up the community garden. Until then, the blooms come from books old enough to belong to everyone.</p>' : `<div class="fg"><div class="f"><label for="r16cm">Mood</label><select class="in" id="r16cm">${MOODS.map(m => `<option${m === cmMood ? ' selected' : ''}>${m}</option>`).join('')}</select></div><div class="f"><label for="r16cn">Your first name (optional)</label><input class="in" id="r16cn" maxlength="40" value="${esc((S().name || '').split(' ')[0])}"></div><div class="f" style="grid-column:1/-1"><label for="r16cb">The line</label><textarea class="in" id="r16cb" rows="3" maxlength="400"></textarea></div><div class="f" style="grid-column:1/-1"><label for="r16cs">Where it’s from (book and author, or “my therapist”)</label><input class="in" id="r16cs" maxlength="120"></div></div><div class="row"><button class="btn p" data-r16="bsend">Send it to the gardener</button></div>`}
   <p class="note" role="status">${esc(cmMsg)}</p>
   ${Array.isArray(cmMine) && cmMine.length ? `<h3>Lines you’ve shared</h3><ul class="r16-mine">${cmMine.map(b => `<li><span class="r16-st ${b.status === 'approved' ? 'on' : ''}">${b.status === 'approved' ? 'Growing' : b.status === 'hidden' ? 'Not shown' : 'Waiting'}</span>${esc(b.body)}</li>`).join('')}</ul>` : ''}</section>`;
};

/* ---------- 10. paste a screenshot ---------- */
function fbPaste(view) { const s = view.querySelector('.r10-shot'); if (s && !s.querySelector('[data-r16="paste"]')) s.insertAdjacentHTML('beforeend', '<button type="button" class="btn sm" data-r16="paste">Paste a screenshot</button><span class="note r16-ph2">Or press Paste anywhere on this page.</span>') }
const imgInput = () => { const v = $('#view'); if (!v) return null; return v.querySelector('#r10sh') || [...v.querySelectorAll('input[type=file]')].find(i => /image/.test(i.accept || '')) || null };
const feedImage = (file, inp) => { try { const dt = new DataTransfer(); dt.items.add(new File([file], file.name || 'screenshot.png', { type: file.type || 'image/png' })); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); return true } catch (e) { return false } };
document.addEventListener('paste', e => {
  const inp = imgInput(); if (!inp) return; const a = e.target; if (a && a.matches && a.matches('input[type=text],input:not([type]),textarea') && !(e.clipboardData && [...e.clipboardData.items].some(i => i.type.startsWith('image/')))) return;
  const it = e.clipboardData && [...e.clipboardData.items].find(i => i.kind === 'file' && i.type.startsWith('image/')); if (!it) return;
  const f = it.getAsFile(); if (f && feedImage(f, inp)) { e.preventDefault(); toast('Screenshot added.') }
});
async function pasteBtn() {
  const inp = imgInput(); if (!inp) return;
  try { const L = await navigator.clipboard.read(); for (const c of L) { const ty = c.types.find(t => t.startsWith('image/')); if (ty) { const b = await c.getType(ty); feedImage(new File([b], 'screenshot.png', { type: ty }), inp); toast('Screenshot added.'); return } } toast('No picture on the clipboard. Copy a screenshot first.') }
  catch (e) { toast('Your browser kept the clipboard private. Long-press here and choose Paste, or use Add a screenshot.') }
}

/* ---------- 11. journal templates ---------- */
const sec = (kind, title, help, items) => ({ id: uid(), kind, title, help: help || '', items: items || [] });
const BUILT = [
  { id: 'b-chapter', name: 'A chapter-by-chapter reading journal', about: 'Abbie’s example, made for The Creative Act. One page for each chapter or area of thought.', each: 'chapter', secs: [
    { id: 's1', kind: 'check', title: 'Set your space', help: 'Before you open the book.', items: ['A quiet corner', 'Phone face down', 'Something warm to drink', 'Three slow breaths'] },
    { id: 's2', kind: 'fields', title: 'The area of thought', help: '', items: ['Number', 'Title', 'Page', 'How I picked it (in order, at random, by feel)'] },
    { id: 's3', kind: 'text', title: 'Read, then annotate', help: 'Read it once through. Then underline, write in the margins, react.' },
    { id: 's4', kind: 'qs', title: 'Process', help: 'Sit with it.', items: ['What did this stir up in me?', 'Where does it show up in my life or work?', 'What do I want to remember?'] },
    { id: 's5', kind: 'text', title: 'Act', help: 'If ___, then I will ___.' },
    { id: 's6', kind: 'text', title: 'Revisit in a week', help: 'Come back in seven days. What changed?' }],
    tracker: { title: 'Areas of thought', n: 78, names: [] } },
  { id: 'b-report', name: 'Book report', about: 'The classic, for any book.', secs: [
    { id: 's1', kind: 'text', title: 'In a few sentences, what happens', help: '' }, { id: 's2', kind: 'text', title: 'The people in it', help: 'Who mattered, and why.' },
    { id: 's3', kind: 'text', title: 'A moment I keep thinking about', help: '' }, { id: 's4', kind: 'text', title: 'What it’s really about', help: 'Themes, under the story.' },
    { id: 's5', kind: 'text', title: 'Who should read it', help: 'And who should skip it.' }] },
  { id: 'b-tour', name: 'A walk through the story', about: 'A tour of your own experience of a book, from the gate to the far end of the path.', secs: [
    { id: 's1', kind: 'text', title: 'At the gate', help: 'What I expected, and why I picked it up.' }, { id: 's2', kind: 'text', title: 'The first steps', help: 'First impressions. Where and when I was reading.' },
    { id: 's3', kind: 'text', title: 'Where the path turned', help: 'A turning point, a surprise, a moment I put it down.' }, { id: 's4', kind: 'text', title: 'A bench to rest on', help: 'A line that stopped me.' },
    { id: 's5', kind: 'text', title: 'Where it led', help: 'The ending, and how I felt.' }, { id: 's6', kind: 'text', title: 'What I carried home', help: 'What stays with me.' }] },
  { id: 'b-check', name: 'A quick check-in', about: 'Two minutes after a reading session.', each: 'session', secs: [
    { id: 's1', kind: 'fields', title: 'Today', help: '', items: ['Pages or chapters', 'Where I read'] }, { id: 's2', kind: 'text', title: 'One line about it', help: '' },
    { id: 's3', kind: 'check', title: 'How it felt', help: '', items: ['Cozy', 'Gripping', 'Slow', 'Heavy', 'Funny', 'Moving'] }] }];
const TP = () => { const r = R(); if (!Array.isArray(r.tp)) r.tp = []; return r.tp };
const TE = () => { const r = R(); if (!r.te || typeof r.te !== 'object' || Array.isArray(r.te)) r.te = {}; return r.te };
const allT = () => [...TP(), ...BUILT];
const tOf = id => allT().find(t => t.id === id);
let tm = { mode: 'list' }, teT = 0;
const keepSoon = () => { clearTimeout(teT); teT = setTimeout(keep, 900) };
const bookName = id => { const s = S(), b = [...(s.books || []), ...(s.tbr || [])].find(x => x.id === id); return b ? b.title : 'A book' };
const entryPages = e => Array.isArray(e.pages) ? e.pages : (e.pages = [{ id: uid(), a: e.a || {} }]);
function tmplList() {
  const s = S(), books = [...(s.books || []).filter(b => !G.isRead(b)), ...(s.books || []).filter(G.isRead).slice().reverse(), ...(s.tbr || []).filter(t => t.status !== 'read')].slice(0, 120);
  const ent = Object.entries(TE()).filter(([, e]) => e && tOf(e.t));
  const card = t => `<article class="panel r16-tc"><h2>${esc(t.name)}</h2><p class="note">${esc(t.about || '')}</p><p class="r16-tsec">${t.secs.map(x => esc(x.title)).join(' · ')}${t.tracker ? ` · ${esc(t.tracker.title)} tracker (${t.tracker.n})` : ''}</p>
   <div class="row"><select class="in" id="r16tb-${esc(t.id)}" aria-label="Book for ${esc(t.name)}" style="width:auto;max-width:100%">${books.map(b => `<option value="${esc(b.id)}">${esc(b.title)}</option>`).join('')}</select><button class="btn sm p" data-r16="tuse" data-x="${esc(t.id)}"${books.length ? '' : ' disabled'}>Start</button><button class="btn sm" data-r16="tcopy" data-x="${esc(t.id)}">${t.id.startsWith('b-') ? 'Make it yours' : 'Edit'}</button></div></article>`;
  return `${ent.length ? `<section class="panel"><h2>Journals in progress</h2><ul class="r16-tent">${ent.map(([k, e]) => { const t = tOf(e.t), ps = entryPages(e), tr = t.tracker ? Object.values(e.tr || {}).filter(x => x && x.done).length : 0; return `<li><button class="plainb" data-r16="topen" data-x="${esc(k)}"><b>${esc(bookName(e.b))}</b><span class="note">${esc(t.name)} · ${pl(ps.length, t.each === 'session' ? 'check-in' : t.each === 'chapter' ? 'page' : 'page')}${t.tracker ? ` · ${tr} of ${t.tracker.n}` : ''}</span></button></li>` }).join('')}</ul></section>` : ''}
   <h2 class="mh">Your templates</h2>${TP().length ? `<div class="r16-tcs">${TP().map(card).join('')}</div>` : '<p class="note">Tap “Make it yours” on any template to copy it and change it however you like.</p>'}
   <h2 class="mh">Templates to start from</h2><div class="r16-tcs">${BUILT.map(card).join('')}</div>`;
}
const KINDS = [['text', 'A space to write'], ['qs', 'Questions to answer'], ['fields', 'Short answers'], ['check', 'A checklist']];
function tmplEdit() {
  const t = TP().find(x => x.id === tm.id); if (!t) { tm = { mode: 'list' }; return tmplList() }
  return `<section class="panel r16-te"><div class="fg"><div class="f" style="grid-column:1/-1"><label for="r16tn">Name</label><input class="in" id="r16tn" data-r16t="name" maxlength="80" value="${esc(t.name)}"></div><div class="f" style="grid-column:1/-1"><label for="r16ta">What it’s for</label><input class="in" id="r16ta" data-r16t="about" maxlength="200" value="${esc(t.about || '')}"></div>
   <div class="f"><label for="r16tea">One page for each</label><select class="in" id="r16tea" data-r16t="each"><option value="">book</option><option value="chapter"${t.each === 'chapter' ? ' selected' : ''}>chapter</option><option value="session"${t.each === 'session' ? ' selected' : ''}>reading session</option></select></div></div>
   ${t.secs.map((x, i) => `<div class="r16-tsx"><div class="r16-tsh"><b>${i + 1}</b><input class="in" data-r16s="title" data-i="${i}" maxlength="80" value="${esc(x.title)}" aria-label="Section ${i + 1} title"><button class="plainb" data-r16="sup" data-i="${i}" aria-label="Move up"${i ? '' : ' disabled'}>↑</button><button class="plainb" data-r16="sdown" data-i="${i}" aria-label="Move down"${i < t.secs.length - 1 ? '' : ' disabled'}>↓</button><button class="plainb" data-r16="sdel" data-i="${i}" aria-label="Remove section">×</button></div>
     <div class="fg"><div class="f"><label>Kind</label><select class="in" data-r16s="kind" data-i="${i}">${KINDS.map(([k, n]) => `<option value="${k}"${x.kind === k ? ' selected' : ''}>${n}</option>`).join('')}</select></div><div class="f"><label>A little prompt (optional)</label><input class="in" data-r16s="help" data-i="${i}" maxlength="200" value="${esc(x.help || '')}"></div>
     ${x.kind !== 'text' ? `<div class="f" style="grid-column:1/-1"><label>${x.kind === 'qs' ? 'Questions' : x.kind === 'check' ? 'Checklist items' : 'Answer labels'}, one per line</label><textarea class="in" rows="3" data-r16s="items" data-i="${i}">${esc((x.items || []).join('\n'))}</textarea></div>` : ''}</div></div>`).join('')}
   <div class="row"><button class="btn sm" data-r16="sadd">+ Add a section</button></div>
   <h3>Progress tracker</h3><label class="ck"><input type="checkbox" data-r16t="tron"${t.tracker ? ' checked' : ''}>Track progress through a list (chapters, areas of thought, essays)</label>
   ${t.tracker ? `<div class="fg"><div class="f"><label for="r16ttt">Tracker name</label><input class="in" id="r16ttt" data-r16t="trtitle" maxlength="60" value="${esc(t.tracker.title)}"></div><div class="f"><label for="r16ttn">How many</label><input class="in" id="r16ttn" data-r16t="trn" type="number" min="1" max="400" value="${num(t.tracker.n)}"></div><div class="f" style="grid-column:1/-1"><label for="r16ttl">Their names, one per line (optional)</label><textarea class="in" id="r16ttl" data-r16t="trnames" rows="4" placeholder="Paste the chapter titles here">${esc((t.tracker.names || []).join('\n'))}</textarea></div></div>` : ''}
   <div class="row"><button class="btn p" data-r16="tdone">Done</button><span class="sp2"></span><button class="btn" data-r16="tdel">${tm.del ? 'Tap again to delete' : 'Delete template'}</button></div></section>`;
}
function tmplFill() {
  const e = TE()[tm.key], t = e && tOf(e.t); if (!t) { tm = { mode: 'list' }; return tmplList() }
  const ps = entryPages(e), pi = Math.min(ps.length - 1, Math.max(0, tm.p || 0)), pg = ps[pi], a = pg.a || (pg.a = {});
  const inp = (x, j, lab) => `<input class="in" data-r16a="${esc(x.id)}" data-j="${j}" value="${esc((a[x.id] || {})[j] || '')}" aria-label="${esc(lab)}">`;
  const body = x => x.kind === 'text' ? `<textarea class="in" rows="4" data-r16a="${esc(x.id)}" aria-label="${esc(x.title)}">${esc(typeof a[x.id] === 'string' ? a[x.id] : '')}</textarea>`
    : x.kind === 'check' ? `<div class="r16-chk">${(x.items || []).map((it, j) => `<label class="ck"><input type="checkbox" data-r16a="${esc(x.id)}" data-j="${j}"${(a[x.id] || {})[j] ? ' checked' : ''}>${esc(it)}</label>`).join('')}</div>`
    : x.kind === 'qs' ? (x.items || []).map((it, j) => `<div class="f"><label>${esc(it)}</label><textarea class="in" rows="2" data-r16a="${esc(x.id)}" data-j="${j}">${esc((a[x.id] || {})[j] || '')}</textarea></div>`).join('')
    : `<div class="fg">${(x.items || []).map((it, j) => `<div class="f"><label>${esc(it)}</label>${inp(x, j, it)}</div>`).join('')}</div>`;
  const tr = t.tracker, done = tr ? Object.values(e.tr || {}).filter(x => x && x.done).length : 0;
  return `<section class="panel r16-tf"><p class="note">${esc(t.name)}</p><h2>${esc(bookName(e.b))}</h2>
   ${ps.length > 1 || t.each ? `<div class="r16-pgs">${ps.map((p, i) => `<button class="chip" data-r16="tpage" data-i="${i}" aria-pressed="${i === pi}">${esc(p.label || (t.each === 'session' ? prettyD(p.d || today()) : String(i + 1)))}</button>`).join('')}<button class="chip" data-r16="tpadd">+ ${t.each === 'session' ? 'Check-in' : 'Page'}</button></div>` : ''}
   ${t.each === 'chapter' ? `<div class="f"><label for="r16tpl">This page is for</label><input class="in" id="r16tpl" data-r16pl="1" maxlength="80" value="${esc(pg.label || '')}" placeholder="Chapter or area of thought"></div>` : ''}
   ${t.secs.map((x, i) => `<div class="r16-fs"><h3><span>${i + 1}</span>${esc(x.title)}</h3>${x.help ? `<p class="note">${esc(x.help)}</p>` : ''}${body(x)}</div>`).join('')}
   <p class="note">Saved as you write.</p></section>
   ${tr ? `<section class="panel r16-tr"><h2>${esc(tr.title)} <small class="note">${done} of ${num(tr.n)}</small></h2><div class="r16-bar"><i style="width:${Math.round(done / Math.max(1, num(tr.n)) * 100)}%"></i></div><p class="note">Tick each one as you finish it. Add the page you were on, if you like.</p><div class="r16-trg">${Array.from({ length: num(tr.n) }, (_, i) => { const v = (e.tr || {})[i] || {}; return `<div class="r16-tri${v.done ? ' on' : ''}"><label class="ck"><input type="checkbox" data-r16tr="${i}"${v.done ? ' checked' : ''}><span>${esc((tr.names || [])[i] || String(i + 1))}</span></label><input class="in" data-r16tp="${i}" value="${esc(v.p || '')}" inputmode="numeric" placeholder="p." aria-label="Page for ${esc((tr.names || [])[i] || String(i + 1))}"></div>` }).join('')}</div></section>` : ''}
   <div class="row"><button class="btn" data-r16="tback">‹ All templates</button><span class="sp2"></span>${ps.length > 1 ? `<button class="btn" data-r16="tpdel">${tm.pdel ? 'Tap again to remove this page' : 'Remove this page'}</button>` : ''}<button class="btn" data-r16="tedel">${tm.del ? 'Tap again to delete the journal' : 'Delete this journal'}</button></div>`;
}
V.tmpl = () => tm.mode === 'edit' ? tmplEdit() : tm.mode === 'fill' ? tmplFill() : tmplList();
addEventListener('hashchange', () => { if (location.hash !== '#tmpl') tm = { mode: 'list' } });
document.addEventListener('input', e => {
  const t = e.target; if (route() !== 'tmpl') return;
  if (tm.mode === 'fill' && (t.dataset.r16a || t.dataset.r16tr || t.dataset.r16tp || t.dataset.r16pl)) {
    const en = TE()[tm.key]; if (!en) return; const ps = entryPages(en), pg = ps[Math.min(ps.length - 1, tm.p || 0)], a = pg.a || (pg.a = {});
    if (t.dataset.r16pl) pg.label = t.value.slice(0, 80);
    else if (t.dataset.r16a) { const k = t.dataset.r16a, v = t.type === 'checkbox' ? t.checked : t.value.slice(0, 6000); if (t.dataset.j == null) a[k] = v; else { if (!a[k] || typeof a[k] !== 'object') a[k] = {}; a[k][t.dataset.j] = v } }
    else { en.tr = en.tr || {}; const i = t.dataset.r16tr || t.dataset.r16tp, o = en.tr[i] = en.tr[i] || {}; if (t.dataset.r16tr) { o.done = t.checked; t.closest('.r16-tri').classList.toggle('on', t.checked) } else o.p = t.value.slice(0, 12) }
    pg.at = Date.now(); keepSoon(); return;
  }
  if (tm.mode === 'edit') { const T = TP().find(x => x.id === tm.id); if (!T) return;
    if (t.dataset.r16t) { const k = t.dataset.r16t;
      if (k === 'name') T.name = t.value.slice(0, 80) || 'My template'; else if (k === 'about') T.about = t.value.slice(0, 200); else if (k === 'each') T.each = t.value;
      else if (k === 'tron') { T.tracker = t.checked ? { title: 'Chapters', n: 12, names: [] } : null; keep(); draw(); return }
      else if (k === 'trtitle') T.tracker.title = t.value.slice(0, 60); else if (k === 'trn') T.tracker.n = Math.max(1, Math.min(400, Math.round(num(t.value)) || 1));
      else if (k === 'trnames') { T.tracker.names = t.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 400).map(x => x.slice(0, 120)); if (T.tracker.names.length > num(T.tracker.n)) { T.tracker.n = T.tracker.names.length; const n = $('#r16ttn'); if (n) n.value = T.tracker.n } } }
    else if (t.dataset.r16s) { const x = T.secs[+t.dataset.i]; if (!x) return; const k = t.dataset.r16s;
      if (k === 'items') x.items = t.value.split('\n').map(y => y.trim()).filter(Boolean).slice(0, 40); else if (k === 'kind') { x.kind = t.value; if (x.kind !== 'text' && !(x.items || []).length) x.items = x.kind === 'check' ? ['First thing'] : x.kind === 'qs' ? ['A question'] : ['An answer']; keep(); draw(); return } else x[k] = t.value.slice(0, 200) }
    keepSoon() }
});
document.addEventListener('change', e => { if (route() === 'tmpl' && (e.target.type === 'checkbox' || e.target.tagName === 'SELECT')) e.target.dispatchEvent(new Event('input', { bubbles: true })) });

/* ---------- 12. flower guide: every seed and the flower it will grow ---------- */
G.r16guide = () => { const f = R15(); if (!f.vFor) return ''; const T = (S().tbr || []).filter(t => t.status !== 'read'); if (!T.length) return '';
  return `<section class="panel r16-sg"><h2>Your seeds, and the flowers they’ll grow</h2><p class="note">Every book in your Seeds (your TBR). Tap a book to open it, or its flower to see that flower’s page.</p><div class="r16-sgl">${T.slice(0, 60).map(t => { const v = f.vFor(t); return `<div class="r16-sgr"><button class="plainb" data-edit="tbr" data-id="${esc(t.id)}"><b>${esc(t.title)}</b><span class="note">${esc([t.author, t.series && num(t.seriesNo) ? `${t.series} #${num(t.seriesNo)}` : ''].filter(Boolean).join(' · '))}</span></button><button class="plainb r16-sgf" data-r16="plate" data-x="${esc(v)}">${f.nameOf ? esc(f.nameOf(v)) : ''}</button></div>` }).join('')}</div>${T.length > 60 ? `<p class="note">And ${T.length - 60} more.</p>` : ''}</section>` };

/* ---------- settings ---------- */
const settingsHTML = () => `<section class="panel r16-set"><h2>Gentle settings</h2>
 <label class="ck"><input type="checkbox" id="r16fence"${fenceOn() ? ' checked' : ''}>Ask before I plant a seed with content notes, and fence them on its page</label>
 <label class="ck"><input type="checkbox" id="r16ser"${R().serOff ? '' : ' checked'}>Grow each book in a series as the next variety of its flower</label>
 <p class="note"><a href="#install">Put the garden on your home screen</a> · <a href="#plans">Ways to grow</a> · <a href="#timeline">The garden’s story</a></p></section>`;
document.addEventListener('change', e => { const t = e.target; if (t.id === 'r16fence') { R().fence = t.checked; keep() } if (t.id === 'r16ser') { R().serOff = !t.checked; keep(); toast(t.checked ? 'Series books will each grow their own variety.' : 'Series books will grow their genre’s flower.') } });

/* ---------- What's new ---------- */
const nw0 = V.news; if (nw0) V.news = (...a) => { const h = nw0(...a).replace('>This update <', '>Before that <');
  const p = `<section class="panel"><h2>This update <small class="note">December 2026</small></h2><ul>${STORY[STORY.length - 1][2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="note"><a href="#timeline">See every update as a vine</a></p></section>`, i = h.indexOf('</h1>');
  return i >= 0 ? h.slice(0, i + 5) + p + h.slice(i + 5) : p + h };

/* ---------- clicks ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-r16]'); if (!t) return; const a = t.dataset.r16, x = t.dataset.x;
  try {
    if (a === 'back') { if (stack.length) history.back(); else location.hash = 'more'; return }
    if (a === 'close') { closeSheet(); return }
    if (a === 'stepin' && sheetCtx) { const el = sheetCtx.stepEl, id = sheetCtx.id; closeSheet(); stepOK = id; if (el && el.isConnected) el.click(); else toast('Open Seeds and tap Plant it again.'); return }
    if (a === 'fence') { fenceOpen = !fenceOpen; const f = $('#sheet .r16-fence'); if (f) { f.remove(); sheetExtras() } return }
    if (a === 'ol') { olFill(); return }
    if (a === 'plate') { const f = R15(); if (f.openPlate && x) f.openPlate(x); return }
    if (a === 'qrsave') { await qrCard(); return }
    if (a === 'qrcopy') { const FR = H5.FR; if (!FR) return; try { await navigator.clipboard.writeText(joinURL(FR.code)); toast('Link copied.') } catch (er) { toast('Copying was blocked here.') } return }
    if (a === 'donate') { const u = anyURL(DONATE_URL); if (u) window.open(u, '_blank', 'noopener'); else { const m = $('#r16dm'); if (m) m.textContent = 'Thank you. A way to give is coming soon. For now, sharing the garden with a friend helps the most.' } return }
    if (a === 'install') { if (bip) { bip.prompt(); try { await bip.userChoice } catch (er) {} bip = null; draw() } return }
    if (a === 'jtgo') { const j = JT(); j.on = Date.now(); j.book = ($('#r16jb') || {}).value || j.book || ''; keep(); draw(); return }
    if (a === 'jtpause') { const j = JT(); j.acc = jtMs(); j.on = 0; keep(); draw(); return }
    if (a === 'jtstop') { const ms = jtMs(), j = JT(); j.on = 0; j.acc = 0; const ok = jtLog(ms / 6e4); keep(); draw(); toast(ok ? `Logged ${fmtMin(ms / 6e4)} of journaling.` : 'Under a minute, so nothing was logged.'); return }
    if (a === 'jtadd') { const m = num(($('#r16jm') || {}).value); if (m >= 1 && m <= 600) { jtLog(m); keep(); draw(); toast(`Logged ${fmtMin(m)}.`) } return }
    if (a === 'jtdel') { const j = JT(); j.log = j.log.filter(y => y.id !== x); keep(); draw(); return }
    if (a === 'podnew') { podEd = { id: uid() }; draw(); return }
    if (a === 'podedit') { const p = PODS().find(y => y.id === x); if (p) { podEd = JSON.parse(JSON.stringify(p)); draw(); window.scrollTo({ top: 0 }) } return }
    if (a === 'podx') { podEd = null; draw(); return }
    if (a === 'podsave') { podSave(); return }
    if (a === 'poddel') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Tap again to delete'; return } R().pods = PODS().filter(y => y.id !== podEd.id); podEd = null; keep(); draw(); return }
    if (a === 'qsend') { const q = (S().quotes || []).find(y => y.id === x); if (q) sendSheet(q); return }
    if (a === 'qcode') { const c = CODES().find(y => y.c === x); if (c) { $('#r16qc').value = c.c; $('#r16qn').value = c.n } return }
    if (a === 'qnote' && sheetCtx) { const q = sheetCtx.q, code = $('#r16qc').value.trim().toUpperCase(), nm = $('#r16qn').value.trim(), m = $('#r16qm');
      if (!code) { m.textContent = 'Add their garden code. They’ll find it under Book club, Friends.'; return }
      t.disabled = true; m.textContent = 'Tucking it in…';
      const ok = await C.rpc('leave_note', { p_code: code, p_from: (S().name || '').split(' ')[0] || 'A friend', p_text: qText(q).slice(0, 1000) });
      t.disabled = false; if (!ok) { m.textContent = 'That code didn’t match a garden.'; return }
      if (nm) { const L = CODES().filter(y => y.c !== code); L.unshift({ c: code, n: nm.slice(0, 30) }); R().codes = L.slice(0, 12); keep() }
      m.textContent = 'Tucked in. They’ll find it when they finish a book.'; return }
    if (a === 'qpost' && sheetCtx) { const m = $('#r16qm'); t.disabled = true; await C.rpc('post_message', { p_text: qText(sheetCtx.q).slice(0, 1000) }); m.textContent = 'Posted to your group.'; return }
    if (a === 'qshare' && sheetCtx) { const s = qText(sheetCtx.q); try { if (navigator.share) { await navigator.share({ text: s }); return } } catch (er) { if (er.name === 'AbortError') return } try { await navigator.clipboard.writeText(s); $('#r16qm').textContent = 'Copied.' } catch (er) { $('#r16qm').textContent = 'Copying was blocked here.' } return }
    if (a === 'mood') { drawBloom(x); return }
    if (a === 'bkeep' && cmBloom) { S().quotes.push({ id: uid(), quote: cmBloom.body, src: 'Other', who: cmBloom.source || '', title: 'The community garden', author: cmBloom.source || '', color: 'pink' }); G.save('quotes'); toast('Kept in Quotes, under Other lines.'); return }
    if (a === 'bsend') { const body = $('#r16cb').value.trim(); if (body.length < 2) { cmMsg = 'Write the line first.'; draw(); return }
      t.disabled = true; await C.rpc('submit_bloom', { p_mood: $('#r16cm').value, p_body: body.slice(0, 400), p_source: $('#r16cs').value.trim().slice(0, 120), p_name: $('#r16cn').value.trim().slice(0, 40) });
      cmMsg = 'Thank you. It’s waiting for the gardener, and it will grow here once it’s read.'; cmMine = undefined; draw(); return }
    if (a === 'paste') { pasteBtn(); return }
    /* templates */
    if (a === 'tuse') { const b = ($('#r16tb-' + x) || {}).value, T = tOf(x); if (!b || !T) return; const k = b + '|' + x; if (!TE()[k]) { TE()[k] = { b, t: x, pages: [{ id: uid(), a: {}, d: today() }], tr: {}, at: Date.now() }; keep() } tm = { mode: 'fill', key: k, p: 0 }; draw(); window.scrollTo({ top: 0 }); return }
    if (a === 'topen') { tm = { mode: 'fill', key: x, p: 0 }; draw(); window.scrollTo({ top: 0 }); return }
    if (a === 'tcopy') { const T = tOf(x); if (!T) return; if (x.startsWith('b-')) { const c = JSON.parse(JSON.stringify(T)); c.id = 'u-' + uid(); c.name = T.name.replace(/^A /, 'My ').replace(/^(?!My )/, 'My '); c.secs.forEach(s => s.id = uid()); TP().unshift(c); keep(); tm = { mode: 'edit', id: c.id } } else tm = { mode: 'edit', id: x }; draw(); window.scrollTo({ top: 0 }); return }
    if (a === 'tdone') { tm = { mode: 'list' }; keep(); draw(); return }
    if (a === 'tdel') { if (!tm.del) { tm.del = 1; draw(); return } R().tp = TP().filter(y => y.id !== tm.id); tm = { mode: 'list' }; keep(); draw(); return }
    if (a === 'sadd' || a === 'sup' || a === 'sdown' || a === 'sdel') { const T = TP().find(y => y.id === tm.id); if (!T) return; const i = +t.dataset.i;
      if (a === 'sadd') T.secs.push(sec('text', 'A new section', '')); else if (a === 'sdel') T.secs.splice(i, 1); else { const j = a === 'sup' ? i - 1 : i + 1; if (j < 0 || j >= T.secs.length) return; [T.secs[i], T.secs[j]] = [T.secs[j], T.secs[i]] }
      keep(); draw(); return }
    if (a === 'tback') { tm = { mode: 'list' }; draw(); return }
    if (a === 'tpage') { tm.p = +t.dataset.i; tm.pdel = 0; draw(); return }
    if (a === 'tpadd') { const en = TE()[tm.key]; if (!en) return; const ps = entryPages(en); ps.push({ id: uid(), a: {}, d: today() }); tm.p = ps.length - 1; keep(); draw(); return }
    if (a === 'tpdel') { if (!tm.pdel) { tm.pdel = 1; draw(); return } const en = TE()[tm.key], ps = entryPages(en); ps.splice(tm.p || 0, 1); tm.p = 0; tm.pdel = 0; keep(); draw(); return }
    if (a === 'tedel') { if (!tm.del) { tm.del = 1; draw(); return } delete TE()[tm.key]; tm = { mode: 'list' }; keep(); draw(); return }
  } catch (er) { const m = $('#r16qm'); const msg = /sign in/i.test(er && er.message || '') ? 'Sign in first, under Settings.' : 'That didn’t go through. Check your connection and try again.'; if (m && sheetCtx) m.textContent = msg; else { const plenty = /plenty/.test(er && er.message || ''); cmMsg = a === 'bsend' ? (plenty ? er.message : 'Sharing opens once the gardener finishes setting up the community garden.') : ''; if (!plenty) toast(msg); if (a === 'bsend') { if (!plenty && !/sign in/i.test(er && er.message || '')) cmLive = false; draw() } } const b = t; if (b) b.disabled = false }
});

/* tapping the stepping-stone sheet's backdrop or Escape closes it; journaling time keeps counting across pages */
/* Round 17 reads the journal templates through this. */
G.r16t = { state: () => tm, entries: TE, template: tOf, pages: entryPages, story: STORY };
G.render();
})();
