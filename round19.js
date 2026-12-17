/* Reading Garden, Round 19: Abbie's December ideas.
   1. Journal: a Templates tab beside Journal, Quote bank, Highlights and Prompts.
   2. Journal entries with a photo show it big, as a header picture.
   3. Abbie's own Creative Act template: her setup, her 78 areas of thought with pages,
      a random pick that skips the ones she's done, revisit after 7 days, and copy as text.
   4. Search the whole garden: books, seeds, journal, quotes, template pages, dreams, notes.
   5. Dream readings on the Night page, from her chart and the night's moon. Offline.
   Everything new is kept inside r16, so it travels between devices. No new SQL. */
(() => {
const G = window.RG; if (!G || !G.V) return;
const V = G.V, esc = G.esc, S = () => G.S;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const keep = () => G.save('meta');
const toast = m => { try { G.toast(m) } catch (e) {} };
const today = () => (G.todayISO ? G.todayISO() : new Date().toISOString().slice(0, 10));
const route = () => location.hash.slice(1);
const H6 = () => window.RG6H || {};
const prettyD = d => { try { return new Date(d + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) } catch (e) { return d } };
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const addDays = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` };
const tab = (k, n) => { const t = G.TABS.find(x => x[0] === k); if (t) t[1] = n; else G.TABS.push([k, n]) };
const T16 = () => G.r16t;
async function copyText(s, ok) { try { await navigator.clipboard.writeText(s); toast(ok) } catch (e) { try { const t = document.createElement('textarea'); t.value = s; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); const done = document.execCommand('copy'); t.remove(); toast(done ? ok : 'Copying was blocked here.') } catch (er) { toast('Copying was blocked here.') } } }

/* =========================================================================
   1. Templates sit inside the Journal section
   ========================================================================= */
const JN = G.NAV.find(n => n[0] === 'journal');
if (JN && !JN[2].includes('tmpl')) JN[2].push('tmpl');
function journalTabs(r) {
  const nav = $('#view nav.subs[aria-label="Journal"]'); if (!nav) return;
  if (!nav.querySelector('a[href="#tmpl"]')) nav.insertAdjacentHTML('beforeend', '<a href="#tmpl">Templates</a>');
  nav.querySelectorAll('a').forEach(a => { if (a.getAttribute('href') === '#' + r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') });
  const c = nav.querySelector('[aria-current]'); if (c && r === 'tmpl') nav.scrollLeft = Math.max(0, c.offsetLeft - nav.offsetLeft - 60);
}

/* =========================================================================
   2. Photo headers on journal entries
   ========================================================================= */
function heroWrap() {
  const R6 = window.RG6; if (!R6 || !R6.jFiles || R6.jFiles.r19) return;
  const j0 = R6.jFiles;
  const j1 = function (x) {
    const L = (x && Array.isArray(x.f)) ? x.f : [], i = L.findIndex(f => /^image\//.test(f.t || ''));
    if (i < 0) return j0(x);
    const one = j0({ ...x, f: [L[i]] }).replace('class="r6fs"', 'class="r19-hero"'), rest = L.filter((_, k) => k !== i);
    return one + (rest.length ? j0({ ...x, f: rest }) : '');
  };
  j1.r19 = 1; R6.jFiles = j1;
}
heroWrap();

/* =========================================================================
   3. Abbie's Creative Act template
   ========================================================================= */
const CH = [["Everyone Is a Creator", "1"], ["Tuning In", "5"], ["The Source of Creativity", "13"], ["Awareness", "19"], ["The Vessel and the Filter", "25"], ["The Unseen", "31"], ["Look for Clues", "37"], ["Practice", "43"], ["Submerge (The Great Works)", "49"], ["Nature as Teacher", "51"], ["Nothing Is Static", "55"], ["Look Inward", "59"], ["Memories and the Subconscious", "63"], ["It’s Always There", "67"], ["Setting", "69"], ["Self-Doubt", "73"], ["Make It Up", "77"], ["Distraction", "85"], ["Collaboration", "89"], ["Intention", "93"], ["Rules", "97"], ["The Opposite Is True", "107"], ["Listening", "109"], ["Patience", "113"], ["Beginner’s Mind", "117"], ["Inspiration", "127"], ["Habits", "133"], ["Seeds", "143"], ["Experimentation", "149"], ["Try Everything", "157"], ["Crafting", "163"], ["Momentum", "169"], ["Point of View", "177"], ["Breaking the Sameness", "183"], ["Completion", "191"], ["The Abundant Mindset", "201"], ["The Experimenter and the Finisher", "205"], ["Temporary Rules", "207"], ["Greatness", "215"], ["Success", "219"], ["Connected Detachment (Possibility)", "225"], ["The Ecstatic", "229"], ["Point of Reference", "235"], ["Non-Competition", "237"], ["Essence", "241"], ["Apocrypha", "247"], ["Tuning Out (Undermining Voices)", "253"], ["Self-Awareness", "257"], ["Right Before Our Eyes", "263"], ["A Whisper Out of Time", "269"], ["Expect a Surprise", "273"], ["Great Expectations", "277"], ["Openness", "283"], ["Surrounding the Lightning Bolt", "289"], ["24/7 (Staying In It)", "295"], ["Spontaneity (Special Moments)", "299"], ["How to Choose", "305"], ["Shades and Degrees", "309"], ["Implications (Purpose)", "313"], ["Freedom", "317"], ["The Possessed", "323"], ["What Works for You (Believing)", "325"], ["Adaptation", "327"], ["Translation", "331"], ["Clean Slate", "335"], ["Context", "339"], ["The Energy (In the Work)", "343"], ["Ending to Start Anew (Regeneration)", "349"], ["Play", "353"], ["The Art Habit (Sangha)", "359"], ["The Prism of Self", "363"], ["Let It Be", "369"], ["Cooperation", "371"], ["The Sincerity Dilemma", "379"], ["The Gatekeeper", "385"], ["Why Make Art?", "391"], ["Harmony", "397"], ["What We Tell Ourselves", "403"]];
const PARTS = [['all', 'Anywhere', 0, 77], ['early', 'Early (1–26)', 0, 25], ['mid', 'Middle (27–52)', 26, 51], ['late', 'Late (53–78)', 52, 77]];
const SETUP = ['A quiet spot where no one will interrupt', 'Phone silenced or in another room', 'Pen or notes ready, a drink, good light', 'Time set aside (20 to 30 minutes is plenty for one chapter)', 'Three slow breaths before you begin'];
function upgradeCA() {
  const t = T16() && T16().template('b-chapter'); if (!t || t.r19) return;
  t.r19 = 1;
  t.name = 'The Creative Act reading journal';
  t.about = 'Abbie’s own template for Rick Rubin’s The Creative Act. One page for each of the 78 areas of thought: set your space, read, annotate, process, act, and come back in a week.';
  const old = id => t.secs.find(x => x.id === id) || {};
  t.secs = [
    { ...old('s1'), id: 's1', kind: 'check', title: 'Set your space', help: 'Before you open the book.', items: SETUP },
    { ...old('s2'), id: 's2', kind: 'fields', title: 'Choose an area of thought', help: 'Pick one below, or let the garden pick at random.', items: ['Number', 'Title', 'Page', 'How I picked it'] },
    { id: 's7', kind: 'text', title: 'The opening poem', help: 'Each chapter opens with a short poem. Jot a phrase or how it landed.' },
    { ...old('s3'), id: 's3', kind: 'text', title: 'Annotations', help: 'One per line, like “p. 253: your note”.' },
    { id: 's8', kind: 'text', title: 'What stood out', help: 'An idea, line or moment, in your own words.' },
    { ...old('s4'), id: 's4', kind: 'qs', title: 'Process', help: 'Sit with it.', items: ['What did this stir up in me?', 'How does it connect to my life or work?', 'What do I want to remember?'] },
    { id: 's9', kind: 'text', title: 'Questions to carry forward', help: 'What are you still wondering? What would you ask the author?' },
    { ...old('s5'), id: 's5', kind: 'text', title: 'Act: one small action', help: 'Make it specific: “If it’s [time or place], I will [action].”' },
    { ...old('s6'), id: 's6', kind: 'text', title: 'Revisit after 7 days', help: 'Did you do it, partly, or not yet? What changed?' }];
  t.tracker = { title: 'Areas of thought', n: 78, names: CH.map(([n, p]) => `${n} (p. ${p})`) };
}
let ca = { part: 'all', pick: -1, how: '' };
const curEntry = () => { const st = T16() && T16().state(); if (!st || st.mode !== 'fill') return null; const en = T16().entries()[st.key]; if (!en) return null; const ps = T16().pages(en); return { st, en, ps, pi: Math.min(ps.length - 1, Math.max(0, st.p || 0)), t: T16().template(en.t) } };
const chOfPage = pg => pg && pg.ch != null ? +pg.ch : pg && /^Chapter (\d+)/.exec(pg.label || '') ? +RegExp.$1 - 1 : -1;
const doneSet = en => new Set(Object.entries(en.tr || {}).filter(([, v]) => v && v.done).map(([k]) => +k));
function randomPick(en) {
  const p = PARTS.find(x => x[0] === ca.part) || PARTS[0], done = doneSet(en), L = [];
  for (let i = p[2]; i <= p[3]; i++) if (!done.has(i)) L.push(i);
  return L.length ? L[(Math.random() * L.length) | 0] : -1;
}
function caPanel(c) {
  const { en, ps, pi } = c, pg = ps[pi], done = doneSet(en), here = chOfPage(pg), td = today();
  const due = ps.map((p, i) => [p, i]).filter(([p]) => p.ad && daysBetween(p.ad, td) >= 7 && !((p.a || {}).s6 || '').trim());
  const sel = ca.pick >= 0 ? ca.pick : here;
  const left = PARTS.map(p => { let n = 0; for (let i = p[2]; i <= p[3]; i++) if (!done.has(i)) n++; return n });
  return `<section class="r19-ca" aria-label="Choose an area of thought">
   <h3>Choose an area of thought <small class="note">${done.size} of 78 done</small></h3>
   <div class="chips" role="group" aria-label="Which part of the book">${PARTS.map((p, i) => `<button type="button" class="chip" data-r19="part" data-x="${p[0]}" aria-pressed="${ca.part === p[0]}">${esc(p[1])}${i ? ` <small>${left[i]} left</small>` : ''}</button>`).join('')}</div>
   <div class="r19-carow"><button type="button" class="btn p" data-r19="rand">Pick a random chapter</button>
   <label class="sr" for="r19ch">Or choose one</label><select class="in" id="r19ch" data-r19c="1"><option value="-1">Or choose one…</option>${CH.map(([n, p], i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${done.has(i) ? '✓ ' : ''}${i + 1}. ${esc(n)} (p. ${p})</option>`).join('')}</select></div>
   ${sel >= 0 ? `<div class="r19-pick"><p><b>Chapter ${sel + 1}: ${esc(CH[sel][0])}</b><span class="note"> · starts on page ${CH[sel][1]}${done.has(sel) ? ' · done' : ''}</span></p><div class="row" style="margin:6px 0 0">${here !== sel ? `<button type="button" class="btn sm p" data-r19="use" data-i="${sel}">Use it for this page</button>` : ''}${done.has(sel) ? '' : `<button type="button" class="btn sm" data-r19="fin" data-i="${sel}">I finished this chapter</button>`}</div></div>` : ''}
   ${pg.ad ? (daysBetween(pg.ad, td) >= 7 ? `<p class="note r19-rv">It’s been a week since you set your action. Revisit it at the end of this page.</p>` : `<p class="note r19-rv">Come back on ${esc(prettyD(addDays(pg.ad, 7)))} to revisit your action.</p>`) : ''}
   ${due.length ? `<div class="r19-due"><p class="note">Ready to revisit</p><div class="chips">${due.map(([p, i]) => `<button type="button" class="chip" data-r19="pg" data-i="${i}">${esc(p.label || 'Page ' + (i + 1))}</button>`).join('')}</div></div>` : ''}
  </section>`;
}

/* copy as text, for any template */
function ansText(x, a) {
  const v = a[x.id];
  if (x.kind === 'text') return (typeof v === 'string' ? v : '').trim();
  if (x.kind === 'check') return (x.items || []).filter((it, j) => v && v[j]).map(it => `[x] ${it}`).join('\n');
  return (x.items || []).map((it, j) => [it, ((v || {})[j] || '').toString().trim()]).filter(r => r[1]).map(([it, w]) => x.kind === 'qs' ? `${it}\n${w}` : `${it}: ${w}`).join(x.kind === 'qs' ? '\n\n' : '\n');
}
function blankText(t) {
  const L = [t.name.toUpperCase(), ''];
  t.secs.forEach((x, i) => { L.push(`${i + 1}. ${x.title}`); if (x.help) L.push(x.help);
    if (x.kind === 'check') (x.items || []).forEach(it => L.push(`[ ] ${it}`)); else if (x.kind === 'text') L.push('', '', '');
    else (x.items || []).forEach(it => L.push(x.kind === 'qs' ? `${it}\n\n` : `${it}: ______`));
    if (x.id === 's2' && t.id === 'b-chapter') L.push('', 'Areas of thought:', ...CH.map(([n, p], k) => `  ${k + 1}. ${n} (p. ${p})`));
    L.push('') });
  return L.join('\n').replace(/\n{4,}/g, '\n\n\n');
}
function fullText(c) {
  const { en, ps, t } = c, bk = [...(S().books || []), ...(S().tbr || [])].find(b => b.id === en.b), L = [`${t.name}`, bk ? `${bk.title}${bk.author ? ' by ' + bk.author : ''}` : '', ''];
  ps.forEach((p, i) => { const a = p.a || {}; L.push('━━━━━━━━', p.label || (ps.length > 1 ? `Page ${i + 1}` : ''), p.d ? prettyD(p.d) : '', '');
    t.secs.forEach(x => { const s = ansText(x, a); if (s) L.push(x.title.toUpperCase(), s, '') }) });
  if (t.tracker) { const d = Object.entries(en.tr || {}).filter(([, v]) => v && v.done).map(([k]) => +k).sort((a, b) => a - b); L.push('━━━━━━━━', `${t.tracker.title}: ${d.length} of ${t.tracker.n} done`, ...d.map(k => `  ✓ ${(t.tracker.names || [])[k] || k + 1}`)) }
  return L.filter((x, i, A) => !(x === '' && A[i - 1] === '')).join('\n').trim();
}
function tmplAfter() {
  const c = curEntry(); const view = $('#view'); if (!view) return;
  if (!c) return;
  const box = view.querySelector('.r16-tf'); if (!box) return;
  if (c.t && c.t.id === 'b-chapter' && !box.querySelector('.r19-ca')) {
    const anchor = box.querySelector('#r16tpl'); const at = anchor ? anchor.closest('.f') : box.querySelector('.r16-pgs') || box.querySelector('h2');
    at.insertAdjacentHTML('afterend', caPanel(c));
  }
  const row = [...view.querySelectorAll('.row')].find(r => r.querySelector('[data-r16="tback"]'));
  if (row && !row.querySelector('[data-r19="cpall"]')) row.insertAdjacentHTML('afterbegin', '<button type="button" class="btn" data-r19="cpall">Copy this journal as text</button><button type="button" class="btn" data-r19="cpblank">Copy the blank template</button>');
}

/* =========================================================================
   4. Search the whole garden
   ========================================================================= */
tab('find', 'Search');
{ const g = G.MOREG.find(x => x[0] === 'Helpful things') || G.MOREG[G.MOREG.length - 1]; if (g && !g[1].some(x => x[0] === 'find')) g[1].unshift(['find', 'Search', 'Find any book, line, page or dream']) }
let fq = '';
const norm = s => (s || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const SKIP = /^(id|img|cover|f|th|pic|photo|art|url|link)$/;
const strs = o => { const out = []; const walk = (v, d) => { if (d > 4 || v == null) return; if (typeof v === 'string') { if (v && !/^(data:|https?:)/.test(v)) out.push(v) } else if (Array.isArray(v)) v.forEach(x => walk(x, d + 1)); else if (typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!SKIP.test(k)) walk(x, d + 1) }) }; walk(o, 0); return out };
function snip(txt, q) {
  const t = (txt || '').replace(/\s+/g, ' ').trim(), i = norm(t).indexOf(q); if (i < 0) return esc(t.slice(0, 120)) + (t.length > 120 ? '…' : '');
  const a = Math.max(0, i - 50), b = Math.min(t.length, i + q.length + 70);
  return (a ? '…' : '') + esc(t.slice(a, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length, b)) + (b < t.length ? '…' : '');
}
function hitOf(list, q) { for (const s of list) if (norm(s).includes(q)) return s; return null }
function findAll(q0) {
  const q = norm(q0.trim()); if (q.length < 2) return null;
  const s = S(), G0 = [];
  const add = (name, rows) => { if (rows.length) G0.push([name, rows]) };
  const bk = (arr, type) => (arr || []).map(b => { const h = hitOf([b.title, b.author, b.series, ...strs(b)], q); return h ? { t: b.title || 'Untitled', m: b.author || '', s: h === b.title ? '' : snip(h, q), go: `data-edit="${type}" data-id="${esc(b.id)}"` } : null }).filter(Boolean);
  add('Books', bk(s.books, 'book'));
  add('Seeds', bk(s.tbr, 'tbr'));
  add('Journal entries', (s.journal || []).map(j => { const h = hitOf([j.t, j.book], q); return h ? { t: j.book || 'Journal', m: j.d ? prettyD(j.d) : '', s: snip(h, q), go: `data-r19="gojr" data-x="${esc(j.book || '')}" data-id="${esc(j.id || '')}"` } : null }).filter(Boolean));
  add('Quotes', (s.quotes || []).map(x => { const h = hitOf([x.quote, x.note, x.title, x.author, x.who], q); return h ? { t: x.title || x.who || 'A line', m: x.author || '', s: snip(x.quote && norm(x.quote).includes(q) ? x.quote : h, q), go: 'data-r19="goto" data-x="quotes"' } : null }).filter(Boolean));
  const r16 = T16(); if (r16) { const rows = []; Object.entries(r16.entries() || {}).forEach(([k, e]) => { const t = e && r16.template(e.t); if (!t) return; const b = [...(s.books || []), ...(s.tbr || [])].find(x => x.id === e.b);
    r16.pages(e).forEach((p, i) => { const h = hitOf([p.label, ...strs(p.a || {})], q); if (h) rows.push({ t: (b ? b.title : 'A journal') + (p.label ? ' · ' + p.label : ''), m: t.name, s: snip(h, q), go: `data-r19="gotm" data-x="${esc(k)}" data-i="${i}"` }) }) });
    add('Template journals', rows) }
  const n = s.night || {};
  add('Dreams', Object.entries(n.dreams || {}).filter(([, t]) => t && norm(t).includes(q)).sort().reverse().map(([d, t]) => ({ t: prettyD(d), m: '', s: snip(t, q), go: 'data-r19="goto" data-x="sky"' })));
  add('Synchronicities', Object.entries(n.syn || {}).filter(([, t]) => t && norm(t).includes(q)).sort().reverse().map(([d, t]) => ({ t: prettyD(d), m: '', s: snip(t, q), go: 'data-r19="goto" data-x="sky"' })));
  add('Reading diary', (s.days || []).filter(d => d && d.n && norm(d.n).includes(q)).map(d => ({ t: prettyD(d.d), m: '', s: snip(d.n, q), go: 'data-r19="goto" data-x="days"' })));
  return G0;
}
function findHTML() {
  const R = findAll(fq); if (!R) return `<p class="note">Type two letters or more. Search looks through every book and seed, your journal, quotes, template pages, dreams and diary notes, all on this device.</p>`;
  if (!R.length) return `<p class="note">Nothing in the garden matches “${esc(fq.trim())}”. Try a shorter word.</p>`;
  const n = R.reduce((a, g) => a + g[1].length, 0);
  return `<p class="note">${n} ${n === 1 ? 'match' : 'matches'}</p>` + R.map(([name, rows]) => `<section class="panel r19-fg"><h2>${esc(name)} <small class="note">${rows.length}</small></h2><ul>${rows.slice(0, 40).map(r => `<li><button type="button" class="plainb r19-hit" ${r.go}><b>${esc(r.t)}</b>${r.m ? `<span class="note">${esc(r.m)}</span>` : ''}${r.s ? `<span class="r19-fs">${r.s}</span>` : ''}</button></li>`).join('')}${rows.length > 40 ? `<li class="note">and ${rows.length - 40} more. Add a word to narrow it.</li>` : ''}</ul></section>`).join('');
}
V.find = () => `<div class="r19-sb"><input class="in" id="r19q" type="search" enterkeyhint="search" autocomplete="off" placeholder="A title, a word, a feeling…" aria-label="Search the garden" value="${esc(fq)}"></div><div id="r19res" aria-live="polite">${findHTML()}</div>`;
document.addEventListener('input', e => { if (e.target.id !== 'r19q') return; fq = e.target.value; const r = $('#r19res'); if (r) r.innerHTML = findHTML() });
function searchBtn() { const h = $('.hdb'); if (h && !h.querySelector('[href="#find"]')) h.insertAdjacentHTML('afterbegin', '<a class="btn sm r19-sbtn" href="#find" aria-label="Search the garden"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Search</span></a>') }

/* =========================================================================
   5. Dream readings, from her chart and the night's moon
   ========================================================================= */
const SIGNS = [['Aries', 'fire'], ['Taurus', 'earth'], ['Gemini', 'air'], ['Cancer', 'water'], ['Leo', 'fire'], ['Virgo', 'earth'], ['Libra', 'air'], ['Scorpio', 'water'], ['Sagittarius', 'fire'], ['Capricorn', 'earth'], ['Aquarius', 'air'], ['Pisces', 'water']];
const PHASES = ['new moon', 'waxing crescent', 'first quarter moon', 'waxing gibbous moon', 'full moon', 'waning gibbous moon', 'last quarter moon', 'waning crescent'];
const PHASE_SAY = ['A new moon dream is a seed. It tends to point at something you haven’t started yet.', 'Under a waxing crescent, dreams often carry a small first step, half hidden.', 'A first quarter moon dream can show a push and pull: the thing you want, and what stands in the way.', 'A waxing gibbous dream tends to polish. Something is almost ready.', 'Full moon dreams are loud and bright. Feelings come to the surface to be seen.', 'Under a waning gibbous moon, dreams tend to share what you’ve learned.', 'A last quarter dream often asks what you’re ready to set down.', 'A waning crescent dream is a quiet clearing out before the next new moon.'];
const MOON_SAY = { fire: 'Your Moon is in a fire sign, so you may feel dreams as heat and urgency: chases, stages, things to do', earth: 'Your Moon is in an earth sign, so your dreams may lean on places, bodies, food and things you can hold', air: 'Your Moon is in an air sign, so your dreams may come as talk, messages and ideas, sometimes a little detached', water: 'Your Moon is in a water sign, so your dreams may arrive as pure feeling, and they tend to stay with you after you wake' };
const NEP_SAY = { fire: 'Neptune, the planet of dreams, sat in a fire sign when you were born, so you dream in bold, heroic pictures.', earth: 'Neptune, the planet of dreams, sat in an earth sign when you were born, so practical dreams can carry real messages for you.', air: 'Neptune, the planet of dreams, sat in an air sign when you were born, so your dreams often play with ideas and people.', water: 'Neptune, the planet of dreams, sat in a water sign when you were born, so dreams speak to you most clearly through feeling.' };
const SYM = [
  [/\bwater|ocean|sea\b|river|lake|swim|wave|rain|flood/, 'Water', 'water', 'feelings, and how deep you’re willing to go into them'],
  [/\bfly|flying|flew|float|wings?\b/, 'Flying', 'air', 'freedom, or rising above something that felt heavy'],
  [/\bfall|falling|fell\b|drop/, 'Falling', 'earth', 'letting go of control, or wanting firmer ground'],
  [/\bhouse|home|room|door|hallway|attic|basement/, 'A house', 'earth', 'yourself. New rooms often mean new parts of you'],
  [/\bteeth|tooth/, 'Teeth', 'earth', 'how you come across, or worry about being seen'],
  [/\bchase|chased|running|run from|hunted/, 'Being chased', 'fire', 'something you’ve been avoiding that wants your attention'],
  [/\bsnake|serpent/, 'A snake', 'water', 'change, healing, a skin being shed'],
  [/\bfire|flame|burn|candle/, 'Fire', 'fire', 'passion, anger, or something being transformed'],
  [/\bbaby|babies|child|pregnan/, 'A baby', 'water', 'a new beginning or a young part of you that needs care'],
  [/\bdeath|dead|dying|funeral|grave/, 'Death', 'water', 'an ending that makes room. Rarely about real death'],
  [/\bexam|test|school|class|late for/, 'A test or being late', 'air', 'feeling judged, or unready for something coming up'],
  [/\bcar|drive|driving|train|bus|plane|trip|travel/, 'A journey', 'air', 'where your life is heading, and who is steering'],
  [/\bflower|garden|bloom|plant|tree|seed|forest/, 'A garden', 'earth', 'growth, patience, something you’re tending'],
  [/\bmoon|stars?\b|night sky/, 'The night sky', 'water', 'intuition and the parts of you that work in the dark'],
  [/\bsun\b|sunlight|light\b|bright/, 'Light', 'fire', 'clarity, hope, something becoming plain'],
  [/\bdog|cat|bird|horse|wolf|bear|animal|fox|deer|owl/, 'An animal', 'earth', 'instinct, and a quality that animal carries for you'],
  [/\bnaked|undressed|clothes/, 'Clothes or nakedness', 'air', 'how exposed or protected you feel'],
  [/\blost|can'?t find|searching|maze/, 'Being lost', 'air', 'a choice that hasn’t settled yet'],
  [/\bbook|read|library|letter|words|writing/, 'Books and words', 'air', 'a message you’re trying to hear, or a story you’re still writing'],
  [/\bmirror|reflection/, 'A mirror', 'water', 'how you see yourself right now'],
  [/\bkiss|love|wedding|married|partner/, 'Love', 'water', 'closeness, and what you long to be held by'],
  [/\bmom|mother|dad|father|grandma|grandpa|family|sister|brother/, 'Family', 'earth', 'roots, old patterns, and what you carry from them'],
  [/\bstorm|thunder|lightning|tornado|wind/, 'A storm', 'air', 'a big feeling or change moving through'],
  [/\bkey|lock|locked|gate/, 'A key or a lock', 'earth', 'access: what you are opening, or keeping shut'],
  [/\bstairs|ladder|climb|mountain|hill/, 'Climbing', 'fire', 'effort, ambition, a goal in view'],
  [/\bbridge\b/, 'A bridge', 'air', 'a change between two parts of your life']];
const PROMPTS = { fire: ['What in the dream wanted you to act?', 'Where in your waking life is there heat right now?'], earth: ['What was the most solid, real thing in the dream?', 'Is there something in your body or home asking for care?'], air: ['What was said, or almost said?', 'Which idea from the dream is still in your head this morning?'], water: ['What feeling did you wake up with?', 'Who or what did the dream make you miss?'] };
function zoned(date, time, tz) { const [y, m, d] = date.split('-').map(Number), [h, n] = (time || '12:00').split(':').map(Number), want = Date.UTC(y, m - 1, d, h, n); let t = want; try { for (let i = 0; i < 3; i++) { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(t)).forEach(x => p[x.type] = +x.value); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) } } catch (e) {} return new Date(t) }
const nrm = x => ((x % 360) + 360) % 360;
function lonOf(p, d) { const A = window.Astronomy, t = A.MakeTime(d); if (p === 'Moon') return A.EclipticGeoMoon(t).lon; return A.Ecliptic(A.GeoVector(p, t, true)).elon }
const signAt = lon => SIGNS[Math.floor(nrm(lon) / 30)];
function dreamReading(date, text) {
  const txt = (text || '').trim(); if (!txt) return '<p class="note">Write the dream first, then ask for a reading.</p>';
  const lo = txt.toLowerCase(), found = SYM.filter(s => s[0].test(lo)).slice(0, 4);
  const L = [], el = { fire: 0, earth: 0, air: 0, water: 0 }; found.forEach(s => el[s[2]]++);
  let night = null, natMoon = null, nep = null;
  try { const d = new Date(addDays(date, -1) + 'T23:30'), deg = G.moonDeg ? G.moonDeg(d) : 0; night = { ph: Math.floor(nrm(deg + 22.5) / 45), sign: signAt(lonOf('Moon', d)) } } catch (e) {}
  const a = S().astro || {};
  if (a.date && window.Astronomy) try { const d = zoned(a.date, a.time, a.tz || Intl.DateTimeFormat().resolvedOptions().timeZone); natMoon = signAt(lonOf('Moon', d)); nep = signAt(lonOf('Neptune', d)) } catch (e) {}
  if (night) { L.push(`<p><b>The night of this dream</b> the moon was a ${PHASES[night.ph]} in ${night.sign[0]}. ${PHASE_SAY[night.ph]}</p>`); el[night.sign[1]]++ }
  if (found.length) L.push(`<p><b>What showed up</b></p><ul>${found.map(s => `<li><b>${esc(s[1])}:</b> often ${esc(s[3])}.</li>`).join('')}</ul>`);
  else L.push('<p><b>What showed up</b> doesn’t match the usual dream symbols, which often means it’s personal. Notice the one picture you keep coming back to.</p>');
  if (natMoon) { L.push(`<p><b>Your chart.</b> ${MOON_SAY[natMoon[1]]}. ${NEP_SAY[nep[1]]}</p>`); el[natMoon[1]] += 1 }
  else L.push('<p class="note">Add your birth date further down this page, and readings will bring in your own Moon and Neptune.</p>');
  const top = Object.entries(el).sort((x, y) => y[1] - x[1])[0][0];
  if (natMoon && night && natMoon[1] === night.sign[1]) L.push(`<p>The night’s moon and your own Moon were both in ${night.sign[1]} signs, so this dream may be speaking your language more clearly than usual.</p>`);
  const pq = PROMPTS[top];
  L.push(`<p><b>To sit with</b></p><ul>${pq.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`);
  return `<div class="r19-dr"><h3>A reading for ${esc(prettyD(date))}</h3>${L.join('')}<p class="note">For reflection and fun. You’re the one who decides what a dream means.</p></div>`;
}
let drOpen = '';
function skyAfter() {
  const box = $('#dream'); if (!box) return; const sec = box.closest('section'); if (!sec || sec.querySelector('.r19-drb')) return;
  const dr = (S().night || {}).dreams || {}, past = Object.keys(dr).filter(d => d !== today() && dr[d]).sort().reverse().slice(0, 5);
  sec.querySelector('.row').insertAdjacentHTML('afterend', `<div class="r19-drb"><button type="button" class="btn sm" data-r19="dread" data-x="${today()}">Read this dream with my chart</button>${past.length ? `<span class="note">or an earlier one:</span>${past.map(d => `<button type="button" class="chip" data-r19="dread" data-x="${d}">${esc(prettyD(d))}</button>`).join('')}` : ''}</div><div id="r19dr" aria-live="polite"></div>`);
  if (drOpen) { const o = $('#r19dr'); if (o) o.innerHTML = dreamReading(drOpen, drOpen === today() ? box.value || dr[drOpen] : dr[drOpen]) }
}

/* =========================================================================
   clicks
   ========================================================================= */
document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.r19c) { ca.pick = +t.value; ca.how = 'By choice'; G.render() } });
document.addEventListener('input', e => {
  const t = e.target; if (route() !== 'tmpl' || !t.dataset || t.dataset.r16a !== 's5') return;
  const c = curEntry(); if (!c || !c.t || c.t.id !== 'b-chapter') return; const pg = c.ps[c.pi];
  if (t.value.trim() && !pg.ad) { pg.ad = today(); keep() }
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-r19]'); if (!t) return; const a = t.dataset.r19, x = t.dataset.x;
  try {
    if (a === 'part') { ca.part = x; G.render(); return }
    if (a === 'rand' || a === 'use' || a === 'fin' || a === 'pg') { const c = curEntry(); if (!c) return; const { en, ps, pi, st } = c, pg = ps[pi];
      if (a === 'rand') { const i = randomPick(en); if (i < 0) { toast('Every chapter in this part is done. What a garden.'); return } ca.pick = i; ca.how = 'At random'; G.render(); return }
      if (a === 'pg') { st.p = +t.dataset.i; st.pdel = 0; ca.pick = -1; G.render(); window.scrollTo({ top: 0 }); return }
      const i = +t.dataset.i; if (!(i >= 0 && i < 78)) return;
      if (a === 'use') { pg.label = `Chapter ${i + 1}: ${CH[i][0]}`; pg.ch = i; pg.a = pg.a || {}; pg.a.s2 = { ...(pg.a.s2 || {}), 0: String(i + 1), 1: CH[i][0], 2: CH[i][1], 3: ca.how || 'By choice' }; pg.at = Date.now(); ca.pick = -1; keep(); G.render(); toast(`This page is for chapter ${i + 1}.`); return }
      if (a === 'fin') { en.tr = en.tr || {}; en.tr[i] = { ...(en.tr[i] || {}), done: true, p: (en.tr[i] || {}).p || CH[i][1] }; keep(); G.render(); toast(`Chapter ${i + 1} is done. ${doneSet(en).size} of 78.`); return }
    }
    if (a === 'cpall') { const c = curEntry(); if (c) copyText(fullText(c), 'Copied the whole journal.'); return }
    if (a === 'cpblank') { const c = curEntry(); if (c) copyText(blankText(c.t), 'Copied the blank template.'); return }
    if (a === 'goto') { location.hash = x; return }
    if (a === 'gojr') { const h = H6(); if (h.setLook && x) h.setLook('jb', x); location.hash = 'journal'; return }
    if (a === 'gotm') { const st = T16() && T16().state(); if (!st) return; Object.assign(st, { mode: 'fill', key: x, p: +t.dataset.i || 0, del: 0, pdel: 0 }); if (route() === 'tmpl') G.render(); else location.hash = 'tmpl'; window.scrollTo({ top: 0 }); return }
    if (a === 'dread') { const box = $('#dream'), dr = (S().night || {}).dreams || {}; drOpen = x; const o = $('#r19dr'); if (o) { o.innerHTML = dreamReading(x, x === today() ? (box && box.value) || dr[x] : dr[x]); o.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) } return }
  } catch (er) { console.error('[round19]', er) }
});
addEventListener('hashchange', () => { if (route() !== 'tmpl') ca = { part: ca.part, pick: -1, how: '' }; if (route() !== 'sky') drOpen = '' });

/* =========================================================================
   after each render
   ========================================================================= */
function after() {
  const r = route(); document.body.dataset.r19 = r;
  searchBtn(); heroWrap(); upgradeCA();
  if (JN && JN[2].includes(r)) journalTabs(r);
  if (r === 'tmpl') tmplAfter();
  if (r === 'sky') skyAfter();
  if (r === 'more') moreSearch();
}
function moreSearch() { const v = $('#view'); if (!v || v.querySelector('.r19-msb')) return; const h = v.querySelector('h1'); const html = '<form class="r19-msb" role="search" data-r19f="1"><input class="in" type="search" id="r19mq" placeholder="Search the whole garden" aria-label="Search the whole garden" enterkeyhint="search"><button class="btn p" type="submit">Search</button></form>'; if (h) h.insertAdjacentHTML('afterend', html); else v.insertAdjacentHTML('afterbegin', html) }
document.addEventListener('submit', e => { if (!e.target.dataset || !e.target.dataset.r19f) return; e.preventDefault(); fq = ($('#r19mq') || {}).value || ''; location.hash = 'find' });
document.addEventListener('focusin', e => { if (e.target.id === 'r19q' && !e.target.dataset.r19) e.target.dataset.r19 = 1 });
upgradeCA();
const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { after() } catch (e) { console.error('[round19]', e) } return out };
G.render();
addEventListener('hashchange', () => { if (route() === 'find') setTimeout(() => { const i = $('#r19q'); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n) } catch (e) {} } }, 60) });
})();
