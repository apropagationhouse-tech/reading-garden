/* Reading Garden, Round 11: tidier Settings and More.
   - Settings: the garden name and sign-in stay on top, and the rest folds into six groups.
     The three backup sections become one, the evening settings sit together,
     and the yearly and daily goals sit together.
   - More: Greenhouse shelf, Pruning, Keep a copy and Gentle nudges come off the list.
     They're still reached from Seeds and Settings.
   - The December 2026 practice month hides itself from January 1, 2027.
   Loads last. Needs window.RG from app.js. */
(() => {
const G = window.RG; if (!G || !G.render) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const route = () => document.body.dataset.r || '';
const afterTest = () => new Date() >= new Date(2027, 0, 1);

/* ---------- More: four entries that live elsewhere now ---------- */
const OFF = ['greenhouse', 'prune', 'backup', 'nudge'];
(G.MOREG || []).forEach(g => { const L = g[1]; for (let i = L.length - 1; i >= 0; i--) if (OFF.includes(L[i][0])) L.splice(i, 1) });

/* ---------- Settings in six groups ---------- */
const GROUPS = [
  ['goal', 'Your reading', 'Yearly and daily goals, and your library'],
  ['look', 'Look and feel', 'Text size, companion and weather'],
  ['eve', 'Evenings', 'Evening look, wind-down and nudges'],
  ['save', 'Saving and backups', 'Sync, backups and importing'],
  ['rate', 'Rating rubrics', 'What each petal means'],
  ['priv', 'Private, on this phone', 'Check-ins and cycle-aware goals']];
const OPEN = new Set();
const PLACE = { 'Reading goal': 'goal', 'Test month': 'goal', 'Evening greenhouse': 'eve', 'Gentle nudges': 'eve',
  'Saving to your account': 'save', 'Back up': 'save', 'Sync another copy': 'save', 'Import from Goodreads': 'save',
  'Fiction rubric': 'rate', 'Nonfiction rubric': 'rate' };
const FIELDS = { r10gn: 'goal', r10lk: 'goal', r10ll: 'goal', r10tx: 'look', r10pet: 'look', r10pn: 'look', r10tw: 'look', r10wt: 'eve' };

function sub(sec) { // a section becomes a part of a group
  const d = document.createElement('div'); d.className = ['r11-sub', ...[...sec.classList].filter(c => c !== 'panel')].join(' ');
  [...sec.childNodes].forEach(n => d.appendChild(n));
  const h = $('h2', d); if (h) { const h3 = document.createElement('h3'); h3.className = 'r11-h'; h3.innerHTML = h.innerHTML; h.replaceWith(h3) }
  sec.remove(); return d }

function regroup() {
  const v = $('#view'); if (!v || $('.r11-set', v)) return;
  const secs = $$('section.panel', v).filter(s => $(':scope>h2', s));
  const by = {}; GROUPS.forEach(g => by[g[0]] = []);
  const name = s => $(':scope>h2', s).textContent.trim();
  // the three backup sections become one
  const bk = secs.find(s => name(s) === 'Back up'), kc = secs.find(s => name(s) === 'Keep a copy');
  if (bk && kc) { const a = $('a.btn', kc), row = $(':scope>.row', bk); if (a) { a.classList.add('sm'); (row || bk).appendChild(a) } kc.remove() }
  secs.forEach(s => { if (!s.isConnected) return; const n = name(s), g = PLACE[n]; if (!g) return;
    if (n === 'Test month' && afterTest()) { s.remove(); return }
    by[g].push(s) });
  // Round 10's Little extras splits up
  const x = $('section.r10-set', v), xs = [];
  if (x) {
    Object.entries(FIELDS).forEach(([id, g]) => { const el = $('#' + id, x); const f = el && el.closest('.f'); if (f && !xs.includes(f)) { xs.push(f); by[g].push(f) } });
    const ph = $('h3', x); if (ph) { const d = document.createElement('div'); let n = ph.nextSibling; ph.remove(); while (n) { const nx = n.nextSibling; d.appendChild(n); n = nx } by.priv.push(d) }
  }
  const box = document.createElement('div'); box.className = 'r11-set';
  GROUPS.forEach(([k, t, hint]) => { if (!by[k].length) return;
    const d = document.createElement('details'); d.className = 'panel r11-g'; d.dataset.g = k; if (OPEN.has(k)) d.open = true;
    d.innerHTML = `<summary><span><b>${t}</b><small>${hint}</small></span></summary><div class="r11-in"></div>`;
    const inn = $('.r11-in', d);
    by[k].forEach(s => inn.appendChild(s.tagName === 'SECTION' ? sub(s) : s.classList.contains('f') ? s : s));
    if (k === 'goal') { const f = $('#r10gn', inn); if (f) { const ff = f.closest('.f'), rg = [...inn.children].find(c => /Reading goal/.test(c.textContent.slice(0, 20))); if (rg && ff) rg.after(ff) } }
    box.appendChild(d) });
  if (x) { const rest = [...x.childNodes].filter(n => n.nodeType === 1 && n.tagName !== 'H2'); if (!rest.length) x.remove() }
  // the garden name and sign-in stay in view, above the groups
  const gd = secs.find(s => s.isConnected && name(s) === 'Garden'), h1 = $('h1', v);
  if (gd) { gd.classList.add('r11-top'); h1 ? h1.after(gd) : v.prepend(gd); gd.after(box) } else if (h1) h1.after(box); else v.prepend(box);
  $$('.grid', v).forEach(g => { if (!g.children.length) g.remove() });
}
document.addEventListener('toggle', e => { const d = e.target; if (!d.classList || !d.classList.contains('r11-g')) return; d.open ? OPEN.add(d.dataset.g) : OPEN.delete(d.dataset.g) }, true);

const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { if (route() === 'settings') regroup() } catch (e) { console.error('[round11]', e) } return out };
if (route() === 'settings') try { regroup() } catch (e) { console.error('[round11]', e) }
})();
