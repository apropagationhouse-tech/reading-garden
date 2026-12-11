/* Reading Garden, Round 9: tidier tabs and menu, and a lighter first open.
   - Book club: Calendar moves inside Picks, so the tabs fit on a phone.
   - More: Your year, Months and Harvest become one entry, and so do Bouquets and Pressed flowers.
     Each page gets a small switch to its neighbours.
   - The star-chart code (astronomy.js) loads after the first screen is up, not before it.
   Loads last. Needs the window.RG bridge from app.js. */
(() => {
const G = window.RG; if (!G || !G.NAV) return;
const V = G.V, $ = s => document.querySelector(s), route = () => document.body.dataset.r || '';

/* ---------- More: fewer, fuller entries ---------- */
const GROUPS = [
  { into: ['stats', 'Your year', 'Numbers, months and your harvest'], pages: [['stats', 'Your year'], ['month', 'Months'], ['harvest', 'Harvest']] },
  { into: ['bouquet', 'Bouquets and pressed flowers', 'Flowers from the books you finished'], pages: [['bouquet', 'Bouquets'], ['press', 'Pressed flowers']] }];
const lb = G.MOREG.find(g => g[0] === 'Look back');
if (lb) GROUPS.forEach(({ into, pages }) => {
  const L = lb[1], keys = pages.map(p => p[0]), at = L.findIndex(x => keys.includes(x[0]));
  if (at < 0) return; for (let i = L.length - 1; i >= 0; i--) if (keys.includes(L[i][0])) L.splice(i, 1);
  L.splice(at, 0, into);
});

/* ---------- Book club: the calendar opens from Picks ---------- */
const vc0 = V.club;
if (vc0) V.club = (...a) => `<p class="r9-cal"><a class="btn sm" href="#cal">Calendar</a><span class="note">Club nights, and the days you started, finished or logged reading</span></p>` + vc0(...a);

/* ---------- the star chart loads once the garden is showing ---------- */
const NIGHT = ['sky', 'cycle', 'chart', 'cards', 'school'];
let astro = window.Astronomy ? 2 : 0;
function loadAstro() {
  if (astro) return; astro = 1;
  const s = document.createElement('script'); s.src = 'astronomy.js';
  s.onload = () => { astro = 2; const a = document.activeElement; if (NIGHT.includes(route()) || !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) G.render() };
  s.onerror = () => { astro = 0 };
  document.head.appendChild(s);
}
NIGHT.forEach(k => { const v0 = V[k]; if (v0) V[k] = (...a) => { if (window.Astronomy) return v0(...a); loadAstro(); return '<section class="panel"><p class="note">Opening the night sky…</p></section>' } });
const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 1200)))(loadAstro);
if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });

/* ---------- after each render ---------- */
const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { after() } catch (e) { console.error('[round9]', e) } return out };
function after() {
  const r = route(), view = $('#view'); if (!view) return;
  if (r === 'cal') { const p = view.querySelector('nav.subs a[href="#club"]'); if (p) p.setAttribute('aria-current', 'page') }
  const grp = GROUPS.find(g => g.pages.some(p => p[0] === r));
  if (grp && !view.querySelector('.r9-sw')) {
    const nav = `<nav class="subs r9-sw" aria-label="${G.esc(grp.into[1])}">${grp.pages.map(([k, n]) => `<a href="#${k}"${k === r ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
    const h = view.querySelector('h1.vt'); if (h) h.insertAdjacentHTML('afterend', nav); else view.insertAdjacentHTML('afterbegin', nav);
  }
}
G.render();
})();
