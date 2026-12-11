/* Reading Garden, Round 12: the Seed Sanctuary.
   A small seedling button on every screen opens a note sheet for catching a spark: a thought,
   a line to look up, an idea for later. Each spark keeps the date, the screen it came from and the
   book being read. Sparks live in their own synced list ("sparks"), saved to your own account
   like books and the journal, so a spark caught on the phone shows up on the iPad.
   Private: only you can read them. Friends never see them.
   Loads last. Needs window.RG from app.js. No new SQL. */
(() => {
const G = window.RG;
if (!G || !G.V) return;
const V = G.V, esc = G.esc, S = () => G.S, $ = s => document.querySelector(s);
const route = () => document.body.dataset.r || '';
const list = () => { const s = S(); if (!Array.isArray(s.sparks)) s.sparks = []; return s.sparks };
const MAX = 2000;

/* where a spark came from: the page name the person sees */
const NAMES = { home: 'Garden', log: 'Books', tbr: 'Seeds', club: 'Book club', quotes: 'Quotes', journal: 'Journal', days: 'Reading diary', night: 'Night', more: 'More', settings: 'Settings', friends: 'Friends', msgs: 'Messages', sparks: 'Seed Sanctuary' };
const fromName = r => { if (NAMES[r]) return NAMES[r]; const t = (G.TABS || []).find(x => x[0] === r); return t ? t[1] : 'Garden' };
const reading = () => { const b = (S().books || []).find(x => x.status === 'currently reading'); return b ? String(b.title || '') : '' };
const when = at => { try { return new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: new Date(at).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }) } catch (e) { return '' } };
const newest = () => list().slice().sort((a, b) => (b.at || 0) - (a.at || 0));

function keep(text) {
  const t = String(text || '').trim().slice(0, MAX); if (!t) return false;
  const r = route();
  list().push({ id: G.uid(), t, at: Date.now(), d: G.todayISO(), from: fromName(r), book: reading() });
  G.save('sparks'); return true;
}
function drop(id) { const s = S(); s.sparks = list().filter(x => x.id !== id); G.save('sparks') }

const item = x => `<li class="r12-it"><p class="r12-t">${esc(x.t)}</p><p class="r12-m">${esc([when(x.at), x.from, x.book].filter(Boolean).join(' · '))}</p><button class="btn sm r12-del" data-r12="del" data-id="${esc(x.id)}" aria-label="Delete this spark">Delete</button></li>`;

/* ---------- the seedling button ---------- */
const SVG = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 21v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 13c0-4 2.6-6.5 7-6.5 0 4.2-2.6 6.5-7 6.5z" fill="currentColor"/><path d="M12 15.5c0-3.2-2.2-5.2-5.8-5.2 0 3.4 2.2 5.2 5.8 5.2z" fill="currentColor" opacity=".75"/></svg>';
function button() {
  let b = $('#r12btn'); const hide = !!$('#gate');
  if (!b) { b = document.createElement('button'); b.id = 'r12btn'; b.className = 'r12-btn'; b.type = 'button'; b.setAttribute('aria-label', 'Catch a spark'); b.title = 'Catch a spark'; b.dataset.r12 = 'open'; b.innerHTML = SVG; document.body.appendChild(b) }
  b.hidden = hide;
  /* on the Garden screen it sits in the top row beside "Start a streak", so it never covers the week */
  const top = route() === 'home' && $('.hm-top');
  if (top) { if (b.parentNode !== top) { const st = top.querySelector('.str'); top.insertBefore(b, st && st.parentNode === top ? st : null) } b.classList.add('r12-in') }
  else { if (b.parentNode !== document.body) document.body.appendChild(b); b.classList.remove('r12-in') }
}

/* ---------- the note sheet ---------- */
let open = false, back = null;
function sheet() {
  let el = $('#r12sheet');
  if (!open) { if (el) el.remove(); return }
  const first = !el;
  if (first) {
    el = document.createElement('div'); el.id = 'r12sheet'; el.className = 'r6-sheet r12-sheet'; document.body.appendChild(el);
    const bk = reading();
    el.innerHTML = `<div class="r6-card r12-card" role="dialog" aria-modal="true" aria-labelledby="r12h"><h2 id="r12h">Catch a spark</h2>
    <p class="note">A thought, a line to look up, an idea for later.${bk ? ` It will be kept with ${esc(bk)}.` : ''}</p>
    <label class="r12-lab" for="r12tx">Your spark</label><textarea class="in r12-tx" id="r12tx" rows="3" maxlength="${MAX}" placeholder="What just sparked?"></textarea>
    <div class="row r6-act"><button class="btn p" data-r12="keep">Keep it</button><button class="btn" data-r12="close">Close</button><a class="btn sm r12-all" href="#sparks" data-r12="all">All sparks</a></div>
    <div id="r12recent"></div></div>`;
  }
  const r = newest().slice(0, 3), box = el.querySelector('#r12recent');
  box.innerHTML = r.length ? `<h3 class="r12-sub">Recent sparks</h3><ul class="r12-list">${r.map(item).join('')}</ul>` : '';
  if (first) setTimeout(() => { const t = $('#r12tx'); if (t) t.focus() }, 30);
}
function show() { back = document.activeElement; open = true; sheet() }
function hideSheet() { open = false; sheet(); const f = back && back.isConnected ? back : $('#r12btn'); if (f && f.focus) try { f.focus() } catch (e) {} back = null }

/* ---------- the Seed Sanctuary page ---------- */
V.sparks = () => {
  const all = newest(), groups = [];
  all.forEach(x => { const k = x.d || ''; const g = groups[groups.length - 1]; if (g && g[0] === k) g[1].push(x); else groups.push([k, [x]]) });
  const day = d => { try { return new Date(d + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) } catch (e) { return d } };
  return `<section class="panel"><p class="note">Ideas you caught while reading. Tap the seedling on any screen to add one. They sync to your phone, iPad and computer when you're signed in, and only you can see them.</p>
  <label class="r12-lab" for="r12pg">New spark</label><textarea class="in r12-tx" id="r12pg" rows="2" maxlength="${MAX}" placeholder="What just sparked?"></textarea>
  <div class="row"><button class="btn p" data-r12="pgkeep">Keep it</button></div></section>
  ${all.length ? groups.map(([d, xs]) => `<section class="panel"><h2>${esc(day(d))}</h2><ul class="r12-list">${xs.map(item).join('')}</ul></section>`).join('')
    : '<section class="panel"><p class="note">No sparks yet. The seedling button in the corner is always there when one comes.</p></section>'}`;
};
if (G.TABS && !G.TABS.some(t => t[0] === 'sparks')) G.TABS.push(['sparks', 'Seed Sanctuary']);
const yo = (G.MOREG || []).find(g => g[0] === 'Your reading');
if (yo && !yo[1].some(x => x[0] === 'sparks')) yo[1].splice(1, 0, ['sparks', 'Seed Sanctuary', 'Ideas you caught while reading']);

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-r12]'); if (!t) { if (open && e.target.id === 'r12sheet') hideSheet(); return }
  const a = t.dataset.r12;
  if (a === 'open') { show(); return }
  if (a === 'close') { hideSheet(); return }
  if (a === 'all') { open = false; sheet(); return }
  if (a === 'keep') { const tx = $('#r12tx'); if (!tx || !tx.value.trim()) { if (tx) tx.focus(); return } if (keep(tx.value)) { tx.value = ''; sheet(); G.toast('Spark kept.'); if (route() === 'sparks') G.render() } return }
  if (a === 'pgkeep') { const tx = $('#r12pg'); if (!tx || !tx.value.trim()) { if (tx) tx.focus(); return } if (keep(tx.value)) { G.render(); G.toast('Spark kept.') } return }
  if (a === 'del') {
    if (!t.dataset.sure) { t.dataset.sure = '1'; t.textContent = 'Tap again to delete'; setTimeout(() => { if (t.isConnected) { delete t.dataset.sure; t.textContent = 'Delete' } }, 4000); return }
    drop(t.dataset.id); if (open) sheet(); if (route() === 'sparks') { const y = scrollY; G.render(); scrollTo(0, y) } G.toast('Spark deleted.');
  }
});
document.addEventListener('keydown', e => {
  if (!open) return;
  if (e.key === 'Escape') { e.preventDefault(); hideSheet(); return }
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && e.target.id === 'r12tx') { e.preventDefault(); const b = $('[data-r12=keep]'); if (b) b.click(); return }
  if (e.key === 'Tab') { const f = [...document.querySelectorAll('#r12sheet button, #r12sheet a, #r12sheet textarea')].filter(x => !x.disabled); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus() } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() } }
});

/* redraw the button and an open sheet after each render, so a spark that arrives from another device shows up */
const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { button(); if (open) sheet() } catch (e) { console.error('[round12]', e) } return out };
button();
})();
