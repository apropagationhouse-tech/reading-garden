/* Reading Garden, Round 5: welcome, StoryGraph import, keep a copy, gentle nudges, greenhouse shelf,
   pruning, wildflowers, rare blooms, pollinators and garden plots.
   Needs window.RG (Round 4) and window.RG5 (one line after it in app.js). Styles live in round5.css. */
(() => {
const G = window.RG, H = window.RG5; if (!G || !H) return;
const { V, esc } = G, $ = s => document.querySelector(s), S = () => G.S, num = H.num;
const R5 = () => { const s = S(); if (!s.r5 || typeof s.r5 !== 'object' || Array.isArray(s.r5)) s.r5 = {}; return s.r5 };
const WL = () => { const s = S(); if (!Array.isArray(s.r5w)) s.r5w = []; return s.r5w };
const saveMeta = () => G.save('meta');
const today = () => G.todayISO();
const pl = (n, w, p) => `${n} ${n === 1 ? w : p || w + 's'}`;
const hashOf = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };
const route = () => location.hash.slice(1) || 'home';
const openSeeds = () => (S().tbr || []).filter(t => t.status !== 'read');
const addedOf = t => { const d = t.added ? new Date(t.added) : null; return d && !isNaN(d) ? d : null };
const ageDays = t => { const d = addedOf(t); return d ? Math.max(0, Math.round((Date.now() - d) / 864e5)) : 0 };
const ageText = n => n < 1 ? 'added today' : n < 14 ? `waiting ${pl(n, 'day')}` : n < 60 ? `waiting ${pl(Math.round(n / 7), 'week')}` : n < 365 ? `waiting ${pl(Math.round(n / 30), 'month')}` : `waiting ${pl(Math.round(n / 365), 'year')}`;
const svgFlower = (b, h = 90) => `<svg viewBox="-60 ${-h - 60} 120 ${h + 64}" aria-hidden="true">${H.mini(b, h)}</svg>`;

/* ---------- a shared sheet ---------- */
function sheet(html, label) {
  let o = $('#r5ov'); if (!o) { o = document.createElement('div'); o.id = 'r5ov'; o.className = 'r4ov r5ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.append(o) }
  o.setAttribute('aria-label', label); o.innerHTML = `<div class="r4sheet r5sheet">${html}</div>`;
  const f = o.querySelector('input,button.p,button'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); return o;
}
const closeSheet = () => { const o = $('#r5ov'); if (o) o.remove() };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#r5ov') && !$('#r5ov.r5wel')) closeSheet() });

/* ================= 1. First-run welcome ================= */
let wStep = 0, wTitle = '', wShown = false;
const synced = () => !window.Cloud || !Cloud.on || (!Cloud.user && !$('#gate')) || (Cloud.user && /Synced/.test(($('#savestat') || {}).textContent || ''));
const wNeeded = () => { const s = S(); return !R5().w && !ls.get('rg5-welcomed') && !(s.books || []).length && !(s.tbr || []).length && !$('#gate') && !$('#r5ov') && synced() };
const potSVG = (col, stage, k = 0) => { const st = 10 + stage * 9, lf = (y, d, s) => `<path transform="translate(0 ${-y}) scale(${d * s} ${s})" d="M0 0C6-8 16-9 22-6C16 1 8 3 0 0Z" fill="${d > 0 ? '#5f8f62' : '#7fae7f'}"/>`;
  return `<path d="M0-24V${-24 - st}" stroke="#5f8f62" stroke-width="2.6" stroke-linecap="round"/>${lf(24 + st * .45, 1, .55 + stage * .12)}${stage ? lf(24 + st * .7, -1, .5 + stage * .1) : ''}${stage > 1 ? lf(24 + st * .9, 1, .45 + stage * .08) : ''}${stage > 2 ? `<circle cx="0" cy="${-26 - st}" r="3.4" fill="#d9b66a"/>` : ''}
  <path d="M-17-24H17L13 0H-13Z" fill="${col}"/><path d="M-19-28H19V-21H-19Z" rx="2" fill="${col}" opacity=".9"/><path d="M-19-28H19V-25H-19Z" fill="#fff" opacity=".28"/><path d="M-10-18L-8-4" stroke="#fff" stroke-width="2" opacity=".25" stroke-linecap="round"/>` };
const POTC = ['#c27c5c', '#b5705a', '#cf9573', '#9d7a66', '#7fa9a4', '#9e8fc0', '#c9a45a'];
const WSTEPS = [
  () => `<div class="r5art">${svgFlower({ title: 'Welcome', genre: ['Romance'] }, 96)}</div><h2 id="r5wt">Welcome to your reading garden</h2><p>Every book you read grows into a flower here. Planting your first one takes about half a minute.</p><div class="r4acts"><button class="btn p" data-r5="w-next">Show me</button><button class="btn" data-r5="w-skip">Skip</button></div>`,
  () => `<div class="r5art r5pots"><svg viewBox="-70 -64 140 68" aria-hidden="true">${[-44, 0, 44].map((x, i) => `<g transform="translate(${x} 0)">${potSVG(POTC[i], i)}</g>`).join('')}</svg></div><h2 id="r5wt">Books start as seeds</h2><p>Anything you might like to read goes in <b>Seeds</b>, your packet of maybes. When you start one, it’s planted and begins to grow.</p><div class="r4acts"><button class="btn p" data-r5="w-next">Next</button><button class="btn" data-r5="w-skip">Skip</button></div>`,
  () => `<h2 id="r5wt">Plant your first seed</h2><p>What are you reading now, or what would you like to read next?</p><div class="f"><label for="r5wti">Book title</label><input class="in" id="r5wti" maxlength="200" autocomplete="off"></div><div class="f"><label for="r5wau">Author, if you know it</label><input class="in" id="r5wau" maxlength="120" autocomplete="off"></div>
  <div class="r5seg" role="radiogroup" aria-label="When"><label><input type="radio" name="r5wn" value="now" checked>I’m reading it now</label><label><input type="radio" name="r5wn" value="later">Save it for later</label></div><p class="note" id="r5wmsg" role="status"></p>
  <div class="r4acts"><button class="btn p" data-r5="w-plant">Plant it</button><button class="btn" data-r5="w-import">Bring my books instead</button><button class="btn" data-r5="w-skip">Skip for now</button></div>`,
  () => `<div class="r5art">${svgFlower({ title: wTitle || 'First', genre: ['Fantasy'] }, 110)}</div><h2 id="r5wt">Water it as you read</h2><p>When you sit down with it, tap <b>Read</b> or <b>Listen</b>, and tap <b>Done</b> when you stop. Your time and pages help it grow. Finished books bloom in your meadow for good.</p><div class="r4acts"><button class="btn p" data-r5="w-done">Go to my garden</button></div>`
];
function welcome(step = 0) { wStep = step; wShown = true; const o = sheet(`<div class="r5dots" aria-hidden="true">${WSTEPS.map((_, i) => `<i${i === step ? ' class="on"' : ''}></i>`).join('')}</div>${WSTEPS[step]()}`, 'Welcome'); o.classList.add('r5wel'); o.setAttribute('aria-labelledby', 'r5wt') }
function wFinish(go) { const r = R5(); r.w = 1; saveMeta(); ls.set('rg5-welcomed', '1'); closeSheet(); if (go) location.hash = go; G.render() }
function wPlant() {
  const t = ($('#r5wti').value || '').trim(), a = ($('#r5wau').value || '').trim(), now = (document.querySelector('[name=r5wn]:checked') || {}).value !== 'later';
  if (!t) { $('#r5wmsg').textContent = 'Add a title first, or tap Skip for now.'; $('#r5wti').focus(); return }
  const s = S();
  if (now) { s.books.push({ id: G.uid(), title: t.slice(0, 200), author: a.slice(0, 120), status: 'currently reading', month: H.curMonth, started: today(), pages: '', format: [], tags: [], div: [] }); G.save('books') }
  else { s.tbr.push({ id: G.uid(), title: t.slice(0, 200), author: a.slice(0, 120), status: 'want to read', added: new Date().toLocaleDateString() }); G.save('tbr') }
  wTitle = t; welcome(3);
}
let wTries = 0; const wTimer = setInterval(() => { if (++wTries > 300 || wShown || R5().w || ls.get('rg5-welcomed')) { clearInterval(wTimer); return } if (wTries > 2 && wNeeded()) { clearInterval(wTimer); welcome(0) } }, 1000);

/* ================= 2. Import from StoryGraph ================= */
function csvRows(t) { const rows = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = '' } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(f); rows.push(r); r = []; f = '' } else f += c } if (f || r.length) { r.push(f); rows.push(r) } return rows }
const FMT = { paperback: 'Paperback', hardcover: 'Hardback', digital: 'eBook', audio: 'Audiobook' };
function importSG(text) {
  const rows = csvRows(String(text).replace(/^﻿/, '')), hd = (rows.shift() || []).map(x => x.trim()), col = n => hd.indexOf(n);
  if (col('Title') < 0 || col('Read Status') < 0) return 'That file doesn’t look like a StoryGraph export.';
  const s = S(), key = (t, a) => (String(t).toLowerCase().replace(/\s*\(.*\)\s*$/, '') + '|' + String(a || '').toLowerCase().split(',')[0]).trim();
  const have = new Set([...s.books, ...s.tbr].map(b => key(b.title, b.author))); let nb = 0, nt = 0, sk = 0, old = 0;
  for (const r of rows) {
    const g = n => { const i = col(n); return i < 0 ? '' : String(r[i] || '').trim() }; const title = g('Title'); if (!title) continue;
    const author = g('Authors').split(',')[0].trim(), st = g('Read Status').toLowerCase(), fm = FMT[g('Format').toLowerCase()], tags = [...g('Tags').split(','), ...g('Moods').split(',')].map(x => x.trim()).filter(Boolean).slice(0, 8);
    if (have.has(key(title, author))) { sk++; continue }
    const isbn = g('ISBN/UID').replace(/[^0-9Xx]/g, '');
    if (st === 'to-read') { s.tbr.push({ id: G.uid(), title, author, status: 'want to read', added: new Date().toLocaleDateString(), ...(fm ? { format: [fm] } : {}), ...(isbn.length >= 10 ? { isbn } : {}) }); nt++ }
    else if (st === 'read' || st === 'currently-reading' || st === 'did-not-finish') {
      const d = (g('Last Date Read') || g('Dates Read').split('-').pop() || '').trim().replace(/\//g, '-').replace(/^(\d{4})-(\d{1,2})-(\d{1,2}).*$/, (_, y, m, dd) => `${y}-${m.padStart(2, '0')}-${dd.padStart(2, '0')}`), mo = H.monthOf(d);
      if (st !== 'currently-reading' && !mo) { old++; continue }
      const rt = num(g('Star Rating'));
      s.books.push({ id: G.uid(), title, author, status: st === 'read' ? (num(g('Read Count')) > 1 ? 'reread' : 'read') : st === 'did-not-finish' ? 'did not finish' : 'currently reading', month: mo || H.curMonth, finished: st === 'read' ? d : '', pages: '', rj: rt || '', format: fm ? [fm] : [], tags, div: [], ...(isbn.length >= 10 ? { isbn } : {}) }); nb++
    } else continue;
    have.add(key(title, author));
  }
  G.save('books', 'tbr'); G.render();
  return `Added ${pl(nb, 'book')} and ${nt} to your seeds.${sk ? ` Skipped ${sk} already here.` : ''}${old ? ` Left out ${old} read before December 2026, since this garden starts then.` : ''}`;
}
const v0 = V.import; if (v0) V.import = (...a) => v0(...a).replace('<section class="panel" style="margin-top:14px"><h2>From the old tracker', `<section class="panel r5sg" style="margin-top:14px"><h2>From StoryGraph</h2><p>In StoryGraph, open your profile, then Manage account, then <b>Export StoryGraph library</b>. When the email arrives, download the file and pick it here.</p><input class="in" type="file" id="r5sgf" accept=".csv,text/csv" aria-label="StoryGraph file"><p class="note" id="r5sgmsg" aria-live="polite"></p></section><section class="panel" style="margin-top:14px"><h2>From the old tracker`);
document.addEventListener('change', e => { if (e.target.id === 'r5sgf' && e.target.files[0]) e.target.files[0].text().then(t => { const m = importSG(t); const x = $('#r5sgmsg'); if (x) x.textContent = m; else G.toast(m) }).catch(() => { const x = $('#r5sgmsg'); if (x) x.textContent = 'Couldn’t read that file.' }) });

/* ================= 3. Keep a copy ================= */
async function saveBlob(name, blob) { const D = G.DL; if (D && D.save) return D.save({ filename: name, data: blob });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
const cell = v => { v = Array.isArray(v) ? v.join('; ') : String(v ?? ''); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v };
function booksCSV() { const s = S(), H1 = ['Shelf', 'Title', 'Author', 'Status', 'Month', 'Started', 'Finished', 'Pages', 'Rating', 'Series', 'Number', 'Format', 'Genre', 'Tags', 'Kind', 'Date'];
  const L = [...s.books.map(b => ['Books', b.title, b.author, b.status, b.month, b.started, b.finished, b.pages, H.rating(b) ? H.rating(b).toFixed(2) : '', b.series, b.seriesNo, b.format, b.genre, b.tags, '', '']),
    ...openSeeds().map(t => ['Seeds', t.title, t.author, t.status, '', '', '', t.pages, '', t.series, t.seriesNo, t.format, t.genre, '', '', t.added]),
    ...WL().map(w => ['Short reads', w.t, w.a, 'read', '', '', '', '', '', '', '', '', '', '', w.k, w.d])];
  return '﻿' + [H1, ...L].map(r => r.map(cell).join(',')).join('\r\n') }
async function backup(kind) { const m = $('#r5bkmsg'); try {
  if (kind === 'json') await saveBlob(`Reading-Garden-backup-${today()}.json`, new Blob([JSON.stringify(S())], { type: 'application/json' }));
  else await saveBlob(`Reading-Garden-books-${today()}.csv`, new Blob([booksCSV()], { type: 'text/csv' }));
  ls.set('rg5-backup', today()); if (m) m.textContent = kind === 'json' ? 'Your copy is saved. Keep it somewhere safe, like Files or iCloud Drive.' : 'Spreadsheet saved. It opens in Numbers, Excel or Google Sheets.';
} catch (e) { if (m && e && e.name !== 'AbortError') m.textContent = 'The file wasn’t saved. Try again, or use Copy backup in Settings.' } }
V.backup = () => { const s = S(), last = ls.get('rg5-backup'), n = [[s.books.length, 'book'], [openSeeds().length, 'seed'], [(s.quotes || []).length, 'quote'], [(s.days || []).length, 'diary day'], [(s.journal || []).length, 'journal entry', 'journal entries'], [WL().length, 'short read']].filter(x => x[0]);
  return `<section class="panel"><h2>Download everything</h2><p>One file holds your whole garden: books, seeds, quotes, diary, journal, short reads and settings. It stays with you, and you can bring it back any time under <a href="#import">Bring my books</a>.</p><div class="r4acts"><button class="btn p" data-r5="bk-json">Download everything</button><button class="btn" data-r5="bk-csv">Download a spreadsheet</button></div><p class="note" id="r5bkmsg" role="status">${last ? `Last copy from this device: ${esc(H.prettyD(last))}.` : 'No copy saved from this device yet.'}</p></section>
  <section class="panel" style="margin-top:14px"><h2>What’s inside</h2>${n.length ? `<ul class="r5ul">${n.map(([c, w, p]) => `<li>${pl(c, w, p)}</li>`).join('')}</ul>` : '<p class="note">Nothing yet. Your first book will be in the next copy.</p>'}<p class="note">The spreadsheet has your books, seeds and short reads, for looking at elsewhere. Only the full file can be brought back in.</p></section>` };
const vs0 = V.settings; if (vs0) V.settings = (...a) => vs0(...a) + `<section class="panel r5set"><h2>Keep a copy</h2><p class="note">Download everything in one tap, so your garden is always yours.</p><a class="btn" href="#backup">Download everything</a></section><section class="panel r5set"><h2>Gentle nudges</h2><p class="note">${(R5().nudge || {}).on ? 'On, after ' + esc(t12((R5().nudge || {}).at || '20:30')) + '.' : 'Off.'}</p><a class="btn" href="#nudge">Change</a></section>`;

/* ================= 4. Gentle nudges ================= */
const t12 = hm => { const [h, m] = String(hm || '20:30').split(':').map(Number); return new Date(2000, 0, 1, h || 0, m || 0).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) };
const NMSG = ['Your garden is thirsty.', 'The seeds are waiting quietly.', 'A few pages would water the meadow.', 'The flowers are leaning toward you.'];
const readToday = () => { const s = S(), d = today(); return (s.days || []).some(x => x.d === d && (num(x.m) > 0 || num(x.p) > 0)) || (s.sess || []).some(x => x.d === d && ((x.segs || []).length || x.on)) };
const nudgeDue = () => { const n = R5().nudge; if (!n || !n.on || ls.get('rg5-nudge-off') === today() || readToday()) return false; const [h, m] = String(n.at || '20:30').split(':').map(Number), now = new Date(); return now.getHours() * 60 + now.getMinutes() >= h * 60 + m };
function icsLink(at) { const [h, m] = String(at || '20:30').split(':').map(Number), d = new Date(); d.setDate(d.getDate() + (d.getHours() * 60 + d.getMinutes() >= h * 60 + m ? 1 : 0));
  const p = n => String(n).padStart(2, '0'), st = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(h)}${p(m)}00`, en = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(h)}${p(Math.min(59, m + 15))}00`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Reading Garden//EN', 'BEGIN:VEVENT', `UID:reading-garden-nudge-${st}@reading-garden`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${st}`, `DTEND:${en}`, 'RRULE:FREQ=DAILY', 'SUMMARY:Your garden is thirsty', 'DESCRIPTION:A few quiet pages would water it.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Your garden is thirsty', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics) }
V.nudge = () => { const n = R5().nudge || {}, at = n.at || '20:30';
  return `<section class="panel"><h2>In your garden</h2><p>On evenings you haven’t read yet, your garden says so quietly when you open it. Nothing beeps, and it never nags twice in a day.</p>
  <label class="ck"><input type="checkbox" id="r5non"${n.on ? ' checked' : ''}>Show a gentle nudge</label><div class="f" style="max-width:220px;margin-top:10px"><label for="r5nat">After this time</label><input class="in" type="time" id="r5nat" value="${esc(at)}"></div>
  <p class="r5nudge r5prev" aria-hidden="true"><span>${NMSG[0]} Ten quiet minutes would water it.</span></p></section>
  <section class="panel" style="margin-top:14px"><h2>On your phone’s calendar</h2><p>For a reminder even when the app is closed, add a daily event at ${esc(t12(at))} to your own calendar. You can change or delete it there any time.</p><div class="r4acts"><a class="btn" id="r5ics" href="${icsLink(at)}" download="reading-garden-reminder.ics">Add a daily reminder</a></div>
  <p class="note">A true phone notification from the app needs a small push service on the server, which isn’t set up. The calendar reminder works today and costs nothing.</p></section>` };
document.addEventListener('change', e => { const id = e.target.id; if (id !== 'r5non' && id !== 'r5nat') return; const r = R5(); r.nudge = { on: $('#r5non').checked, at: $('#r5nat').value || '20:30' }; saveMeta(); const a = $('#r5ics'); if (a) a.href = icsLink(r.nudge.at); G.toast(r.nudge.on ? `Nudges on, after ${t12(r.nudge.at)}.` : 'Nudges off.') });

/* ================= 5. Greenhouse shelf ================= */
let ghSort = 'old';
const gc = t => { const g = String((Array.isArray(t.genre) ? t.genre[0] : t.genre) || t.title || ''); return POTC[hashOf(g) % POTC.length] };
const stageOf = d => d < 14 ? 0 : d < 60 ? 1 : d < 180 ? 2 : 3;
V.greenhouse = () => { const L = openSeeds().map((t, i) => ({ t, i, d: ageDays(t) })).sort((a, b) => ghSort === 'old' ? (b.d - a.d) || (a.i - b.i) : (a.d - b.d) || (b.i - a.i)), old = L.filter(x => x.d >= 365).length;
  if (!L.length) return `<div class="emptyv">The windowsill is empty. Add a seed and it sprouts here in a little pot.<div class="r4acts" style="justify-content:center"><button class="btn p" data-new="tbr">+ Add a seed</button></div></div>`;
  return `<p class="r5lead">${pl(L.length, 'seedling')} on the sill. The longer one waits, the more it grows. Tap a pot to see its details.</p>
  <div class="chips" role="group" aria-label="Order"><button class="chip" data-r5="gh-old" aria-pressed="${ghSort === 'old'}">Waiting longest</button><button class="chip" data-r5="gh-new" aria-pressed="${ghSort === 'new'}">Newest</button></div>
  <div class="r5sill">${L.map(({ t, d }) => `<button class="r5pot" data-edit="tbr" data-id="${esc(t.id)}" aria-label="${esc(t.title)}, ${ageText(d)}"><svg viewBox="-30 -74 60 76" aria-hidden="true">${potSVG(gc(t), stageOf(d))}</svg><b>${esc(t.title)}</b><span>${esc(ageText(d))}</span></button>`).join('')}</div>
  ${old ? `<p class="note r5c">${pl(old, 'seed has', 'seeds have')} waited over a year. <a href="#prune">Prune the tray</a> if any no longer call to you.</p>` : `<p class="note r5c"><a href="#prune">Prune old seeds</a> · <a href="#tbr">Pick one to plant</a></p>`}` };

/* ================= 6. Pruning ================= */
const prSel = new Set();
V.prune = () => { const L = openSeeds().map((t, i) => ({ t, i, d: ageDays(t) })).sort((a, b) => (b.d - a.d) || (a.i - b.i)), cp = R5().compost || [];
  return `<p class="r5lead">Some seeds were right for another season. Choose any you’re ready to let go, and they return to the soil. You can replant them from the compost later.</p>
  ${L.length ? `<div class="r5pr">${L.map(({ t, d }) => `<label class="r5prr"><input type="checkbox" data-r5p="${esc(t.id)}"${prSel.has(t.id) ? ' checked' : ''}><span><b>${esc(t.title)}</b><span class="note">${[t.author, ageText(d)].filter(Boolean).map(esc).join(' · ')}</span></span></label>`).join('')}</div>
  <div class="r4acts r5prgo"><button class="btn p" data-r5="pr-go"${prSel.size ? '' : ' disabled'}>${prSel.size ? `Let ${pl(prSel.size, 'seed')} go` : 'Choose seeds to let go'}</button></div>` : '<div class="emptyv">No seeds in the tray right now.</div>'}
  ${cp.length ? `<h2 class="mh">The compost heap</h2><p class="note">Seeds you let go. Replant one any time.</p><div class="list">${cp.slice().reverse().map(c => `<div class="r5cp"><span><b>${esc(c.title)}</b><span class="note">${esc(c.author || '')}${c.author ? ' · ' : ''}let go ${esc(H.prettyD(c.at))}</span></span><button class="btn sm" data-r5="pr-back" data-id="${esc(c.id)}">Replant</button></div>`).join('')}</div>` : ''}` };
function prune() { const s = S(), r = R5(), go = s.tbr.filter(t => prSel.has(t.id)); if (!go.length) return;
  s.tbr = s.tbr.filter(t => !prSel.has(t.id)); r.compost = [...(r.compost || []), ...go.map(t => ({ ...t, at: today() }))].slice(-80); r.pruned = num(r.pruned) + go.length; prSel.clear(); G.save('tbr', 'meta');
  const names = go.slice(0, 3).map(t => `“${esc(t.title)}”`).join(', ') + (go.length > 3 ? ` and ${go.length - 3} more` : '');
  sheet(`<div class="r5art r5fall" aria-hidden="true"><svg viewBox="-60 -70 120 80">${[0, 1, 2, 3, 4].map(i => `<path class="r5leaf" style="--i:${i}" transform="translate(${-36 + i * 18} -60)" d="M0 0C6-8 16-9 22-6C16 1 8 3 0 0Z" fill="${['#7fae7f', '#c9a45a', '#5f8f62', '#b5705a', '#9e8fc0'][i]}"/>`).join('')}<path d="M-56 4Q0-10 56 4V10H-56Z" fill="#8a6a4f" opacity=".55"/></svg></div>
  <h2>Returned to the soil</h2><p>Thank you, ${names}. Not every seed is meant for this season, and letting go makes room for the ones that are.</p><div class="r4acts"><button class="btn p" data-r5="x">Done</button><button class="btn" data-r5="pr-undo" data-n="${go.length}">Keep them after all</button></div>`, 'Pruned'); G.render() }
function replant(ids) { const s = S(), r = R5(), back = (r.compost || []).filter(c => ids.includes(c.id)); r.compost = (r.compost || []).filter(c => !ids.includes(c.id)); back.forEach(c => { const { at, ...t } = c; if (!s.tbr.some(x => x.id === t.id)) s.tbr.push(t) }); G.save('tbr', 'meta'); G.render(); return back.length }

/* ================= 7. Wildflowers ================= */
const WK = [['poem', 'Poem'], ['essay', 'Essay'], ['article', 'Article'], ['story', 'Short story']];
const wildSVG = (k, s = 1) => { const st = '<path d="M0 0Q1.5-12 0-24" stroke="#5f8f62" stroke-width="1.6" fill="none"/><path transform="translate(0 -9) scale(.35)" d="M0 0C6-8 16-9 22-6C16 1 8 3 0 0Z" fill="#7fae7f"/>', ring = (n, r, rx, ry, f, sk) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-r}" rx="${rx}" ry="${ry}" fill="${f}"${sk ? ` stroke="${sk}" stroke-width=".6"` : ''} transform="rotate(${i * 360 / n})"/>`).join('');
  const head = k === 'poem' ? ring(5, 3.2, 2.6, 2.6, '#7d9bd1') + '<circle r="1.6" fill="#f0d27a"/>' : k === 'essay' ? ring(5, 3.4, 2.8, 3.4, '#e5c24f') + '<circle r="1.8" fill="#c9962e"/>' : k === 'article' ? ring(10, 4, 1.2, 3.6, '#fffdf6', '#c9bd9c') + '<circle r="2" fill="#d9a93c"/>' : ring(7, 2.6, 2.2, 2.6, '#d58ca3') + ring(4, 1.2, 1.6, 1.6, '#e8a9bb');
  return `<g transform="scale(${s})">${st}<g transform="translate(0 -26)">${head}</g></g>` };
let wEdit = null;
V.wild = () => { const L = WL().slice().sort((a, b) => String(b.d).localeCompare(String(a.d))), mo = today().slice(0, 7), th = L.filter(w => String(w.d).startsWith(mo)).length;
  const strip = L.slice(0, 60).map((w, i) => { const h = hashOf(w.id); return `<g transform="translate(${(6 + (h % 1000) / 1000 * 88).toFixed(1)} ${(52 + (h >> 10) % 14).toFixed(0)})">${wildSVG(w.k, .9 + ((h >> 4) % 5) / 10)}</g>` }).join('');
  return `<p class="r5lead">Poems, essays, articles and short stories grow here as tiny wildflowers. They don’t count toward your yearly goal, so read as many as you like.</p>
  <div class="r5mead" role="img" aria-label="${pl(L.length, 'wildflower')}"><svg viewBox="0 0 100 70" preserveAspectRatio="xMidYMax meet">${strip}</svg>${L.length ? '' : '<p>Your first short read plants the first one.</p>'}</div>
  <div class="r5wk" aria-hidden="true">${WK.map(([k, n]) => `<span><svg viewBox="-8 -36 16 38">${wildSVG(k)}</svg>${n}</span>`).join('')}</div>
  <div class="row" style="margin:16px 0 0"><button class="btn p" data-r5="wl-new">+ Add a short read</button><span class="note">${L.length ? `${th} this month · ${L.length} in all` : ''}</span></div>
  ${L.length ? `<div class="list">${L.map(w => `<button class="r5wr" data-r5="wl-ed" data-id="${esc(w.id)}"><svg viewBox="-8 -36 16 38" aria-hidden="true">${wildSVG(w.k)}</svg><span><b>${esc(w.t)}</b><span class="note">${[(WK.find(x => x[0] === w.k) || [, 'Short read'])[1], w.a, H.prettyD(w.d)].filter(Boolean).map(esc).join(' · ')}</span></span></button>`).join('')}</div>` : ''}` };
function wildSheet(w) { wEdit = w || { id: G.uid(), t: '', a: '', k: 'poem', d: today(), n: '' }; const x = wEdit;
  sheet(`<h2>${w ? 'Short read' : 'Add a short read'}</h2><div class="r5seg" role="radiogroup" aria-label="Kind">${WK.map(([k, n]) => `<label><input type="radio" name="r5wk" value="${k}"${x.k === k ? ' checked' : ''}>${n}</label>`).join('')}</div>
  <div class="f"><label for="r5wlt">Title</label><input class="in" id="r5wlt" maxlength="200" value="${esc(x.t)}"></div><div class="f"><label for="r5wla">By</label><input class="in" id="r5wla" maxlength="120" value="${esc(x.a)}"></div>
  <div class="f"><label for="r5wld">Read on</label><input class="in" type="date" id="r5wld" value="${esc(x.d)}"></div><div class="f"><label for="r5wln">A line to remember (optional)</label><textarea class="in" id="r5wln" rows="2" maxlength="400">${esc(x.n || '')}</textarea></div><p class="note" id="r5wlm" role="status"></p>
  <div class="r4acts"><button class="btn p" data-r5="wl-save">${w ? 'Save' : 'Plant it'}</button><button class="btn" data-r5="x">Cancel</button>${w ? '<button class="btn r5del" data-r5="wl-del">Delete</button>' : ''}</div>`, 'Short read') }
function wildSave() { const t = $('#r5wlt').value.trim(); if (!t) { $('#r5wlm').textContent = 'Add a title first.'; return }
  const x = { ...wEdit, t: t.slice(0, 200), a: $('#r5wla').value.trim().slice(0, 120), k: (document.querySelector('[name=r5wk]:checked') || {}).value || 'poem', d: $('#r5wld').value || today(), n: $('#r5wln').value.trim().slice(0, 400) };
  const L = WL(), i = L.findIndex(w => w.id === x.id); if (i >= 0) L[i] = x; else L.push(x); saveMeta(); closeSheet(); G.render(); if (i < 0) G.toast(`A wildflower for “${x.t}”.`) }

/* ================= 8. Rare blooms ================= */
const petals = (n, r, rx, ry, f, o = '') => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-r}" rx="${rx}" ry="${ry}" fill="${f}" ${o} transform="rotate(${i * 360 / n + (o.includes('tw') ? 360 / n / 2 : 0)})"/>`).join('');
const RARE = [
  ['first', 'Snowdrop', 'The first flower through the snow.', 'Finish your first book of the year.', 'A small one, for beginnings.', () => `<path d="M0 40Q-2 0 8-22" stroke="#5f8f62" stroke-width="2.6" fill="none"/>${[[-10, 0], [8, -22], [18, -2]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0V6" stroke="#5f8f62" stroke-width="1.6"/><path d="M0 6C-7 10-7 22 0 28C7 22 7 10 0 6Z" fill="#fbfaf4" stroke="#c9c2a6" stroke-width=".8"/><path d="M-2 25Q0 29 2 25" stroke="#7fae7f" stroke-width="1.6" fill="none"/></g>`).join('')}`],
  ['ten', 'Jade vine', 'Hangs in turquoise claws in the rainforest.', 'Finish ten books in one month.', 'Something about one very full month.', () => `<path d="M0-44Q4 0 0 44" stroke="#5f8f62" stroke-width="2.4" fill="none"/>${Array.from({ length: 9 }, (_, i) => `<path transform="translate(${(i % 2 ? 4 : -4)} ${-36 + i * 9}) rotate(${i % 2 ? -35 : 215})" d="M0 0C4-2 12 0 16 8C10 6 4 6 0 0Z" fill="${i % 3 ? '#5fc0ab' : '#7fd3c0'}"/>`).join('')}`],
  ['big', 'Middlemist red', 'Only two plants are known in the world.', 'Finish a book of 1000 pages or more.', 'For the patient, and the very long.', () => `${petals(8, 18, 13, 16, '#9c2f3f')}${petals(7, 11, 10, 12, '#b8404f', 'tw')}${petals(5, 5, 7, 8, '#cf5a68')}<circle r="4" fill="#e6c36a"/>`],
  ['half', 'Ghost orchid', 'Seems to float in the swamp air.', 'Reach halfway to your yearly goal.', 'Somewhere in the middle of the year.', () => `<path d="M0 0C-6 16-22 30-34 44M0 0C6 16 22 30 34 44" stroke="#efeadb" stroke-width="2.6" fill="none" stroke-linecap="round"/>${petals(3, 12, 6, 14, '#fbfaf4', 'stroke="#cfc6a8" stroke-width=".8"')}<path d="M-12 2C-6 12 6 12 12 2C6 6-6 6-12 2Z" fill="#fbfaf4" stroke="#cfc6a8" stroke-width=".8"/><circle r="3" fill="#d6e6c4"/>`],
  ['goal', 'Kadupul', 'Opens at midnight and is gone by dawn.', 'Reach your yearly goal.', 'At the very end of something.', () => `${petals(9, 24, 6, 24, '#fbfaf4', 'stroke="#cfc6a8" stroke-width=".8"')}${petals(6, 10, 6, 11, '#f5efdc', 'tw stroke="#d9cfae" stroke-width=".6"')}<circle r="5" fill="#ead27d"/>`],
  ['streak', 'Queen of the night', 'Blooms for a single night each year.', 'Read thirty days in a row.', 'Many evenings, one after another.', () => `${petals(16, 26, 4.5, 20, '#fbfaf4', 'stroke="#d3c9a8" stroke-width=".6"')}${petals(12, 14, 5, 12, '#f7f1df', 'tw')}<circle r="7" fill="#efe2b4"/>${petals(10, 4, 1, 4, '#d7b85e')}`],
  ['wild', 'Edelweiss', 'Found only by those who climb.', 'Grow ten wildflowers.', 'Small things, gathered.', () => `${petals(10, 16, 6, 14, '#f2f1e8', 'stroke="#bfc2ae" stroke-width=".8"')}${petals(7, 6, 4, 5, '#dfe3cf')}<circle r="5" fill="#c9cfa8"/>`]
];
const PAST = { first: 'You found it by finishing your first book of the year.', ten: 'You found it by finishing ten books in one month.', big: 'You found it by finishing a book of 1000 pages or more.', half: 'You found it by reaching halfway to your yearly goal.', goal: 'You found it by reaching your yearly goal.', streak: 'You found it by reading thirty days in a row.', wild: 'You found it by growing ten wildflowers.' };
function earned() { const s = S(), yb = H.YB().filter(G.isRead), read = s.books.filter(G.isRead), byM = {}; yb.forEach(b => byM[b.month] = (byM[b.month] || 0) + 1); const goal = Math.max(1, num(s.goal) || 52), st = H.waterStreaks();
  return { first: yb.length >= 1, ten: Object.values(byM).some(n => n >= 10), big: read.some(b => num(b.pages) >= 1000), half: goal >= 4 && yb.length >= Math.ceil(goal / 2), goal: yb.length >= goal, streak: Math.max(st[0] || 0, st[1] || 0) >= 30, wild: WL().length >= 10 } }
const rareSVG = (r, on) => `<svg viewBox="-50 -50 100 100" aria-hidden="true"${on ? '' : ' class="r5lock"'}>${on ? r[5]() : `<circle r="30" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 5"/><path d="M0-9L2.6-2.6 9 0 2.6 2.6 0 9-2.6 2.6-9 0-2.6-2.6Z" fill="currentColor"/>`}</svg>`;
V.blooms = () => { const e = earned(), bl = R5().bl || {}, n = RARE.filter(r => e[r[0]] || bl[r[0]]).length;
  return `<p class="r5lead">${n ? `${pl(n, 'rare bloom')} found of ${RARE.length}.` : 'Rare flowers are hiding in your garden.'} Each one opens on its own when you reach something worth marking.</p>
  <div class="r5rare">${RARE.map(r => { const on = e[r[0]] || bl[r[0]]; return `<div class="r5rb${on ? ' on' : ''}">${rareSVG(r, on)}<b>${on ? esc(r[1]) : 'Still hidden'}</b><span>${on ? `${esc(r[2])} ${bl[r[0]] ? 'Found ' + esc(H.prettyD(bl[r[0]])) + '.' : ''}` : esc(r[4])}</span></div>` }).join('')}</div>` };
let rbT = 0;
function rareCheck() { if ($('#r5ov') || $('#gate') || ($('#ov') || {}).classList?.contains('open') || /on|open/.test(($('#joy') || {}).className || '')) return;
  const e = earned(), r = R5(), bl = r.bl || {}, nw = RARE.filter(x => e[x[0]] && !bl[x[0]]); if (!nw.length) return;
  r.bl = { ...bl }; nw.forEach(x => r.bl[x[0]] = today()); saveMeta();
  sheet(`<p class="r5eyebrow">${nw.length > 1 ? `${nw.length} rare blooms opened` : 'A rare bloom opened'}</p>${nw.map(x => `<div class="r5art r5open">${rareSVG(x, 1)}</div><h2>${esc(x[1])}</h2><p>${esc(x[2])} ${esc(PAST[x[0]])}</p>`).join('')}<div class="r4acts"><button class="btn p" data-r5="x">Lovely</button><a class="btn" href="#blooms" data-r5="x">See them all</a></div>`, 'Rare bloom') }

/* ================= 9. Pollinators ================= */
let PO = null, poAt = 0, poOff = false, SL = null, poMsg = '';
const signed = () => window.Cloud && Cloud.user;
async function poLoad(force) { if (!signed() || poOff || (!force && Date.now() - poAt < 3e5)) return; poAt = Date.now(); try { PO = await Cloud.rpc('my_pollinators') || []; decorate() } catch (e) { if (/my_pollinators|function|schema/i.test(String(e && (e.message || e.code)))) poOff = true } }
const BUG = { bee: `<g><ellipse rx="7" ry="5" fill="#e6b93f"/><path d="M-2-5V5M2.5-4.6V4.6" stroke="#3a2f1c" stroke-width="1.8"/><ellipse cx="-2" cy="-7" rx="4.5" ry="3" fill="#fff" opacity=".8"/><ellipse cx="3" cy="-7" rx="4" ry="2.6" fill="#fff" opacity=".7"/><circle cx="7" cy="-1" r="2.3" fill="#3a2f1c"/></g>`,
  butterfly: `<g><path d="M0 0C-4-12-16-14-14-3C-13 3-5 3 0 0ZM0 0C4-12 16-14 14-3C13 3 5 3 0 0Z" fill="#a796c9"/><path d="M0 0C-3 6-11 10-10 4C-9 1-4 1 0 0ZM0 0C3 6 11 10 10 4C9 1 4 1 0 0Z" fill="#7fb2ad"/><path d="M0-5V5" stroke="#3a3048" stroke-width="1.6"/></g>` };
function decorate() { const st = $('#stage'); if (!st || route() !== 'home') return; const old = st.querySelector('.r5bugs'); if (old) old.remove();
  const b = H.gCur(); if (!b || !PO || !PO.length) return; const k = G.tkey(b.title), L = PO.filter(p => G.tkey(p.t) === k && Date.now() - num(p.at) < 30 * 864e5).slice(0, 6); if (!L.length) return;
  const who = [...new Set(L.map(p => p.f))]; const d = document.createElement('div'); d.className = 'r5bugs'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', `${who.join(' and ')} sent ${L.length === 1 ? 'a pollinator' : 'pollinators'} to this flower`);
  d.innerHTML = L.map((p, i) => `<svg class="r5bug" style="--i:${i};left:${[38, 60, 30, 66, 46, 54][i]}%;top:${[24, 18, 40, 36, 12, 46][i]}%" viewBox="-16 -16 32 32">${BUG[p.k] || BUG.bee}</svg>`).join(''); st.append(d) }
const vf0 = V.friends; if (vf0) V.friends = (...a) => { const h = vf0(...a); if (!signed() || poOff) return h; const FR = H.FR; if (FR && FR.members && SL && SL.length && SL.length !== FR.members.length) SL = null; if (FR && FR.members && !SL) { SL = []; Cloud.rpc('circle_slots').then(x => { SL = x || []; if (route() === 'friends') G.render() }).catch(() => { poOff = true }) } poLoad();
  const others = FR && FR.members ? FR.members.map((m, i) => ({ m, s: (SL || [])[i] })).filter(x => !x.m.me) : [];
  const mine = (PO || []).slice(0, 12);
  return h + `<section class="panel r5po" style="margin-top:14px"><h2>Pollinators</h2><p class="note">Send a bee to cheer a friend on, or a butterfly when you love what they’re reading. It visits the flower in their garden.</p>
  ${others.length ? others.map(({ m, s }) => { const c = m.card || {}; return `<div class="r5por"><span><b>${esc(String(c.n || 'A reader').slice(0, 30))}</b><span class="note">${c.t ? esc(String(c.t).slice(0, 60)) : 'Between books'}</span></span>${c.t && s && !s.me ? `<span class="r5pob"><button class="btn sm" data-r5="po" data-k="bee" data-s="${esc(s.s)}" aria-label="Send a bee to ${esc(String(c.n || 'a reader').slice(0, 30))}"><svg viewBox="-16 -16 32 32" aria-hidden="true">${BUG.bee}</svg>Bee</button><button class="btn sm" data-r5="po" data-k="butterfly" data-s="${esc(s.s)}" aria-label="Send a butterfly to ${esc(String(c.n || 'a reader').slice(0, 30))}"><svg viewBox="-16 -16 32 32" aria-hidden="true">${BUG.butterfly}</svg>Butterfly</button></span>` : ''}</div>` }).join('') : `<p class="note">${FR ? 'When friends join your garden, you can send them pollinators here.' : 'Start or join a garden above to send pollinators.'}</p>`}
  <p class="note" role="status">${esc(poMsg)}</p>${mine.length ? `<h3 class="r5h3">Visitors to your garden</h3><ul class="r5ul">${mine.map(p => `<li>${esc(p.f)} sent a ${p.k === 'butterfly' ? 'butterfly' : 'bee'} to “${esc(p.t)}”</li>`).join('')}</ul>` : ''}</section>` };
async function sendPo(t) { t.disabled = true; try { const r = await Cloud.rpc('send_pollinator', { p_slot: t.dataset.s, p_kind: t.dataset.k }); poMsg = r === 'sent' ? `Your ${t.dataset.k} is on its way.` : r === 'already' ? `You’ve already sent a ${t.dataset.k} for this book.` : 'That friend isn’t reading anything right now.' } catch (e) { poMsg = 'Pollinators aren’t reachable right now.' } G.render() }

/* ================= 10. Garden plots ================= */
const RULES = [['classic', 'Classics', b => !!b.classic || (b.tags || []).includes('Classic')], ['women', 'Books by women', b => b.gender === 'Female'], ['nf', 'Nonfiction', b => H.isNF(b)], ['poetry', 'Poetry', b => [].concat(b.genre || []).includes('Poetry')], ['manual', 'My own picks', () => false]];
const plots = () => { const r = R5(); if (!Array.isArray(r.plots)) r.plots = []; return r.plots };
const inPlot = (p, b) => (b.plots || []).includes(p.id) || ((RULES.find(x => x[0] === p.r) || [])[2] || (() => false))(b);
let plOpen = '', plAdd = false;
const bed = L => L.length ? `<svg class="r5bed" viewBox="0 0 ${Math.max(5, L.length) * 46} 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M0 132Q${Math.max(5, L.length) * 23} 118 ${Math.max(5, L.length) * 46} 132V150H0Z" fill="#8a6a4f" opacity=".35"/>${L.slice(0, 24).map((b, i) => `<g transform="translate(${23 + i * 46} 136) scale(.62)">${H.mini(b, 120 + (hashOf(b.id) % 40))}</g>`).join('')}</svg>` : '<div class="r5soil" aria-hidden="true"></div>';
V.plots = () => { const P = plots(), s = S(), books = s.books;
  if (plOpen) { const p = P.find(x => x.id === plOpen); if (p) { const L = books.filter(b => inPlot(p, b)), done = L.filter(G.isRead).length, rn = (RULES.find(x => x[0] === p.r) || [, ''])[1];
    return `<p><button class="plainb r5back" data-r5="pl-close">‹ All plots</button></p><h2 class="r5pn">${esc(p.n)}</h2><p class="r5lead">${p.goal ? `${done} of ${p.goal} read` : pl(done, 'book') + ' read'}${L.length - done ? `, ${L.length - done} growing` : ''}.${p.r !== 'manual' ? ` Books join this plot by themselves when they’re ${esc(rn.toLowerCase())}.` : ''}</p>${p.goal ? `<div class="r5meter"><i style="width:${Math.min(100, done / p.goal * 100).toFixed(0)}%"></i></div>` : ''}
    <div class="r5plot big">${bed(L)}</div><div class="r4acts"><button class="btn p" data-r5="pl-add" data-id="${esc(p.id)}">${plAdd ? 'Done choosing' : 'Choose books for this plot'}</button><button class="btn r5del" data-r5="pl-del" data-id="${esc(p.id)}">Remove this plot</button></div>
    ${plAdd ? `<div class="r5pr">${books.length ? books.slice().reverse().map(b => { const auto = p.r !== 'manual' && RULES.find(x => x[0] === p.r)[2](b); return `<label class="r5prr"><input type="checkbox" data-r5b="${esc(b.id)}"${inPlot(p, b) ? ' checked' : ''}${auto ? ' disabled' : ''}><span><b>${esc(b.title)}</b><span class="note">${esc(b.author || '')}${auto ? ' · joined by itself' : ''}</span></span></label>` }).join('') : '<p class="note">Log a book first, then you can add it here.'}</div>` : ''}` } plOpen = '' }
  const used = new Set(P.map(p => p.r));
  return `<p class="r5lead">Give a theme or a challenge its own bed. Some plots fill by themselves from your book details, and any plot can take books you choose.</p>
  ${P.length ? `<div class="r5plots">${P.map(p => { const L = books.filter(b => inPlot(p, b)), d = L.filter(G.isRead).length; return `<button class="r5plot" data-r5="pl-open" data-id="${esc(p.id)}">${bed(L)}<b>${esc(p.n)}</b><span>${p.goal ? `${d} of ${p.goal}` : pl(L.length, 'book')}</span></button>` }).join('')}</div>` : ''}
  <section class="panel" style="margin-top:14px"><h2>Start a plot</h2><div class="chips">${RULES.filter(r => r[0] === 'manual' || !used.has(r[0])).map(r => `<button class="chip" data-r5="pl-tpl" data-r="${r[0]}">${esc(r[1])}</button>`).join('')}</div>
  <div class="fg" style="margin-top:10px"><div class="f"><label for="r5pln">Or name your own</label><input class="in" id="r5pln" maxlength="40" placeholder="Books set by the sea"></div><div class="f"><label for="r5plg">Goal, if you have one</label><input class="in" id="r5plg" type="number" min="1" max="365" inputmode="numeric" placeholder="12"></div></div>
  <div class="r4acts"><button class="btn p" data-r5="pl-make">Make this plot</button></div><p class="note" id="r5plm" role="status"></p></section>` };
function plMake(r) { const n = r ? RULES.find(x => x[0] === r)[1] : ($('#r5pln').value || '').trim(); if (!n) { $('#r5plm').textContent = 'Pick a kind of plot or give yours a name.'; return }
  const g = Math.round(num(($('#r5plg') || {}).value)); const p = { id: G.uid(), n: (r === 'manual' && ($('#r5pln').value || '').trim()) || n.slice(0, 40), r: r || 'manual', ...(g > 0 ? { goal: Math.min(365, g) } : {}) };
  plots().push(p); saveMeta(); plOpen = p.id; plAdd = p.r === 'manual' && S().books.length > 0; G.render() }

/* ================= menus, links and clicks ================= */
G.TABS.push(['backup', 'Keep a copy'], ['nudge', 'Gentle nudges'], ['greenhouse', 'Greenhouse shelf'], ['prune', 'Pruning'], ['wild', 'Wildflowers'], ['blooms', 'Rare blooms'], ['plots', 'Garden plots']);
const look = G.MOREG.findIndex(g => g[0] === 'Look back'); G.MOREG.splice(look < 0 ? G.MOREG.length : look + 1, 0, ['Garden ideas', [['greenhouse', 'Greenhouse shelf', 'Seeds waiting on the sill'], ['wild', 'Wildflowers', 'Poems, essays and articles'], ['plots', 'Garden plots', 'A bed for each theme'], ['blooms', 'Rare blooms', 'Hidden flowers to find'], ['prune', 'Pruning', 'Let old seeds go']]]);
const help = G.MOREG.find(g => g[0] === 'Helpful things'); if (help) help[1].splice(1, 0, ['backup', 'Keep a copy', 'Download everything'], ['nudge', 'Gentle nudges', 'A quiet evening reminder']);
const t0 = V.tbr; if (t0) V.tbr = (...a) => t0(...a).replace('<div class="row" style="justify-content:space-between"><h2 style="font-size:28px">All your seeds</h2>', '<div class="r5links"><a class="btn" href="#greenhouse">See them on the sill</a><a class="btn" href="#prune">Prune old seeds</a></div>$&');
const h0 = V.help; if (h0) V.help = (...a) => h0(...a).replace(/<\/div>$/, '<section class="panel"><h2>New here?</h2><p class="note">Take the short tour again.</p><button class="btn" data-r5="w-again">Show me around</button></section></div>');

document.addEventListener('change', e => { const t = e.target;
  if (t.dataset.r5p) { t.checked ? prSel.add(t.dataset.r5p) : prSel.delete(t.dataset.r5p); const b = $('[data-r5="pr-go"]'); if (b) { b.disabled = !prSel.size; b.textContent = prSel.size ? `Let ${pl(prSel.size, 'seed')} go` : 'Choose seeds to let go' } }
  if (t.dataset.r5b) { const b = S().books.find(x => x.id === t.dataset.r5b), id = ($('[data-r5="pl-del"]') || { dataset: {} }).dataset.id; if (!b || !id) return; const L = new Set(b.plots || []); t.checked ? L.add(id) : L.delete(id); b.plots = [...L]; G.save('books') } });
document.addEventListener('click', e => { const t = e.target.closest('[data-r5]'); if (!t) { const o = e.target.closest('#r5ov'); if (o && e.target === o && !o.classList.contains('r5wel')) closeSheet(); return }
  const a = t.dataset.r5;
  if (a === 'x') { closeSheet(); return }
  if (a === 'w-next') welcome(wStep + 1); if (a === 'w-skip') wFinish(); if (a === 'w-plant') wPlant(); if (a === 'w-import') wFinish('import'); if (a === 'w-done') wFinish('home'); if (a === 'w-again') welcome(0);
  if (a === 'bk-json' || a === 'bk-csv') backup(a.slice(3));
  if (a === 'nudge-off') { ls.set('rg5-nudge-off', today()); const n = t.closest('.r5nudge'); if (n) n.remove() }
  if (a === 'gh-old' || a === 'gh-new') { ghSort = a.slice(3); G.render() }
  if (a === 'pr-go') prune();
  if (a === 'pr-undo') { const ids = (R5().compost || []).slice(-num(t.dataset.n)).map(c => c.id); replant(ids); closeSheet(); G.toast('Back in the tray.') }
  if (a === 'pr-back') { replant([t.dataset.id]); G.toast('Replanted in your seeds.') }
  if (a === 'wl-new') wildSheet(); if (a === 'wl-ed') wildSheet(WL().find(w => w.id === t.dataset.id)); if (a === 'wl-save') wildSave();
  if (a === 'wl-del') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Tap again to delete'; return } S().r5w = WL().filter(w => w.id !== wEdit.id); saveMeta(); closeSheet(); G.render() }
  if (a === 'po') sendPo(t);
  if (a === 'pl-open') { plOpen = t.dataset.id; plAdd = false; G.render(); scrollTo(0, 0) } if (a === 'pl-close') { plOpen = ''; plAdd = false; G.render() }
  if (a === 'pl-tpl') plMake(t.dataset.r); if (a === 'pl-make') plMake('');
  if (a === 'pl-add') { plOpen = t.dataset.id; plAdd = !plAdd; G.render() }
  if (a === 'pl-del') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Tap again to remove'; return } const id = t.dataset.id, r = R5(); r.plots = plots().filter(p => p.id !== id); S().books.forEach(b => { if ((b.plots || []).includes(id)) b.plots = b.plots.filter(x => x !== id) }); saveMeta(); G.save('books'); plOpen = ''; G.render() }
});

/* after every screen is drawn: keep the plot id on its buttons, decorate the garden, nudge and look for rare blooms */
function after() { const r = route();
  if (r === 'home') { decorate(); poLoad(); const dk = $('#dock'); if (dk && nudgeDue() && !dk.querySelector('.r5nudge')) dk.insertAdjacentHTML('afterbegin', `<p class="r5nudge"><span>${NMSG[new Date().getDate() % NMSG.length]} Ten quiet minutes would water it.</span><button class="plainb" data-r5="nudge-off">Not tonight</button></p>`) }
  if (!wShown && !R5().w && wNeeded()) setTimeout(() => { if (!wShown && wNeeded()) welcome(0) }, 1500);
  clearTimeout(rbT); rbT = setTimeout(rareCheck, 900) }
window.addEventListener('hashchange', () => { plOpen = ''; plAdd = false });
const view = $('#view'); if (view) new MutationObserver(after).observe(view, { childList: true });
setTimeout(after, 1200);
window.R5 = { importSG, booksCSV, earned, icsLink };
})();
