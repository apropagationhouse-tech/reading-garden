/* Reading Garden, Round 7: the Ace look.
   The garden flower is a painted Ace bloom. The calendula plays Keaton's own video: it warms
   from pale apricot to deep gold as the book is read, and plays forward each time pages grow.
   Every book can grow as any of the 57 pet-safe seed varieties. A variety shows its own
   painting when art7/v/<name>.webp exists, and the animated calendula until then.
   Needs the window.RG bridge from app.js. */
(() => {
const G = window.RG; if (!G) return;
const esc = G.esc, $ = s => document.querySelector(s), S = () => G.S;
const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Keaton's 57 pet-safe varieties, from the seed inventory */
const SEEDS = ["Calendula Ivory Princess", "Calendula Orange Flash", "Calendula Pacific Apricot Beauty", "Celosia Flamingo Purple", "Celosia Shimmer OG", "Citrus Basil Mrs. Burns' Lemon", "Dill Bouquet", "Lisianthus Corelli III Light Pink", "Lisianthus Corelli Sugoi III White", "Lisianthus Lisadora Apricot III", "Lisianthus Rosanne 2 Terracotta", "Lisianthus Voyage 2 Lavender", "Pansy Got the Blues", "Pansy Matrix Rose Blotch", "Snapdragon Avignon Apricot II", "Snapdragon Cannes Mix II-III", "Snapdragon Chantilly Light Salmon", "Snapdragon Potomac Ivory", "Statice Hipster Apricot", "Statice Johnny's Pastel Mix", "Stock Iron Pastel Mix", "Stock Katz Apricot", "Stock Katz Yellow", "Sunflower Daydream Mixture", "Sunflower Sunrich Lime", "Viola Imperial Antique Shades", "Zinnia Agave", "Zinnia Ballerina", "Zinnia Benary's Giant Coral", "Zinnia Benary's Giant White", "Zinnia Coral", "Zinnia Jazzy Mix", "Zinnia Oklahoma Salmon", "Zinnia Queeny Lemon Peach", "Zinnia Queeny Lime with Blush", "Zinnia Zinderella Pastels Blend", "Zinnia Zinderella Peach", "Cosmos Apricotta", "Cosmos Double Click Cranberries", "Cosmos Versailles Flush", "Gomphrena Raspberry Cream", "Lavender Ellagance White", "Morning Glory Chocolate", "Morning Glory Pinwheel Blend", "Morning Glory Sunrise Blend", "Mountain Mint", "Poppy Breadseed Lauren's Grape", "Poppy California Sparky Apricot", "Poppy Corn Amazing Grey", "Poppy Corn Pandora", "Strawflower King Size Silvery Rose", "Sweet Pea Elegance Lipstick", "Sweet Pea Perfume Delight", "Sweet Pea Spencer Princess Elizabeth", "Verbena Brazilian Vervain", "Viola Floral Power Plum Antique F1", "Wild Marjoram OG"];
const slug = n => n.toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ANIM = 'Calendula Pacific Apricot Beauty';           // the one with a video
const PAINTED = new Set(['Calendula Ivory Princess', 'Calendula Orange Flash', 'Celosia Flamingo Purple']); // art7/v/ ships with these
const pref = () => ls.get('r7-default') || ANIM;
const vOf = b => (b && b.v7) || pref();

/* ---------- the bloom ---------- */
const lvl = g => Math.max(0, Math.min(10, Math.round(g * 10)));
const plate = (b, g) => {
  const v = vOf(b), id = esc((b && b.id) || 'demo'), cap = `<span class="r7-cap"><i>Growing as</i> ${esc(v)}</span>`;
  if (v === ANIM || !PAINTED.has(v) && !ls.get('r7-has-' + slug(v)))
    return `<span class="r7-bloom r7-anim" data-b="${id}" data-g="${g.toFixed(3)}" style="--g:${g.toFixed(3)}"><span class="r7-win"><video class="r7-v" muted playsinline preload="auto" poster="art7/bloom-${lvl(g)}.jpg" aria-hidden="true"><source src="art7/bloom-calendula.mp4" type="video/mp4"></video><i class="r7-light"></i></span>${v === ANIM ? '' : `<img class="r7-try" alt="" src="art7/v/${slug(v)}.webp" data-v="${esc(slug(v))}" hidden>`}${cap}</span>`;
  return `<span class="r7-bloom r7-still" data-b="${id}" style="--g:${g.toFixed(3)}"><span class="r7-win"><img class="r7-img" alt="" src="art7/v/${slug(v)}.webp"><i class="r7-light"></i></span>${cap}</span>`;
};
/* a painting someone adds later shows up by itself: remember which ones exist */
document.addEventListener('load', e => { const t = e.target; if (t.classList && t.classList.contains('r7-try')) { ls.set('r7-has-' + t.dataset.v, '1'); G.render() } }, true);

const b0 = G.bigFlower;
G.bigFlower = (b, g) => plate(b, num(g));
function num(v) { const n = parseFloat(v); return isFinite(n) ? n : 0 }

/* play the calendula forward from where it was to where it is now.
   Round 8: it also grows from bud the first time the garden opens each day, it waits until a frame
   is ready before choosing one (it used to show the bud by mistake), and when a phone won't play
   video (iPhone Low Power Mode) it steps through the painted frames instead. */
const today = () => new Date().toDateString();
function steps(v, from, to, D) {
  const a = lvl(from), z = lvl(to); let i = a;
  const step = () => { v.poster = 'art7/bloom-' + i + '.jpg'; if (v.readyState >= 2) { try { v.currentTime = Math.min(D - .05, i / 10 * D) } catch (e) {} } if (i < z) { i++; setTimeout(step, 170) } else { try { v.currentTime = Math.min(D - .05, to * D) } catch (e) {} } };
  step();
}
function wake() {
  document.querySelectorAll('.r7-anim').forEach(el => {
    const v = el.querySelector('video'); if (!v || v.dataset.on) return; v.dataset.on = 1;
    const id = el.dataset.b, g = num(el.dataset.g), key = 'r7g-' + id, dk = 'r7d-' + id;
    let was = ls.get(key) == null ? g : num(ls.get(key));
    if (!still && ls.get(dk) !== today() && g > .02) was = Math.min(was, 0);
    ls.set(key, String(g)); ls.set(dk, today());
    const D0 = 5.16, at = t => { try { v.currentTime = t } catch (e) {} };
    const settle = to => { at(to); v.addEventListener('seeked', () => { if (Math.abs(v.currentTime - to) > .2) at(to) }, { once: true }) };
    const go = () => {
      const D = v.duration || D0, to = Math.min(D - .05, g * D);
      if (still || g <= was + .001) { settle(to); return }
      at(Math.max(0, was * D)); el.classList.add('r7-grow');
      const end = () => { v.pause(); el.classList.remove('r7-grow'); settle(to) };
      const tick = () => { if (v.currentTime >= to - .02 || v.paused) { end(); return } requestAnimationFrame(tick) };
      v.play().then(() => requestAnimationFrame(tick)).catch(() => { el.classList.remove('r7-grow'); steps(v, was, g, D) });
    };
    let done = false; const once = () => { if (done) return; done = true; go() };
    if (v.readyState >= 2) once(); else {
      v.addEventListener('loadeddata', once, { once: true }); v.addEventListener('canplay', once, { once: true });
      v.addEventListener('error', () => { if (!done) { done = true; if (!still && g > was + .001) steps(v, was, g, D0) } }, { once: true });
      /* iPhones may load nothing until asked: a quick play and pause wakes the first frame */
      setTimeout(() => { if (done || v.readyState >= 2) return; v.play().then(() => { v.pause(); once() }).catch(() => { if (!done) { done = true; if (!still && g > was + .001) steps(v, was, g, D0); else v.poster = 'art7/bloom-' + lvl(g) + '.jpg' } }) }, 1500);
    }
  });
}
/* a tap on the flower: a little breath of light, and the bloom replays its last moment */
document.addEventListener('click', e => {
  const f = e.target.closest('#fbtn'); if (!f) return;
  const el = f.querySelector('.r7-bloom'); if (!el) return;
  el.classList.remove('r7-tap'); void el.offsetWidth; el.classList.add('r7-tap');
  const v = el.querySelector('video'); if (!v || still || !v.duration) return;
  const to = Math.min(v.duration - .05, num(el.dataset.g) * v.duration);
  try { v.currentTime = Math.max(0, to - 1.2) } catch (x) {} v.play().catch(() => {});
  const tick = () => { if (v.currentTime >= to || v.paused) { v.pause(); return } requestAnimationFrame(tick) }; requestAnimationFrame(tick);
}, true);

/* ---------- choose the flower: the brush in the garden opens this ---------- */
let pick = null, pq = '';
function openPick() { const b = G.gCur && G.gCur(); pick = { id: b ? b.id : null }; drawPick() }
function drawPick() {
  let el = $('#r7pick'); if (!pick) { if (el) el.remove(); return }
  if (!el) { el = document.createElement('div'); el.id = 'r7pick'; el.className = 'r6-sheet r7-sheet'; document.body.appendChild(el) }
  const b = pick.id && S().books.find(x => x.id === pick.id), cur = b ? vOf(b) : pref(), t = pq.trim().toLowerCase();
  const L = SEEDS.filter(n => !t || n.toLowerCase().includes(t));
  const has = n => n === ANIM || PAINTED.has(n) || ls.get('r7-has-' + slug(n));
  el.innerHTML = `<div class="r6-card r7-pc" role="dialog" aria-modal="true" aria-labelledby="r7pt"><h2 id="r7pt">${b ? 'Choose this book’s flower' : 'Choose a flower'}</h2><p class="note">${b ? esc(b.title) + ' · ' : ''}From your pet-safe seed inventory</p>
  <input class="in" id="r7pq" type="search" placeholder="Search 57 varieties" value="${esc(pq)}" aria-label="Search varieties" autocomplete="off">
  <div class="r7-vl" role="listbox" aria-label="Varieties">${L.map(n => `<button class="r7-vo${n === cur ? ' on' : ''}" role="option" aria-selected="${n === cur}" data-r7v="${esc(n)}">${has(n) ? `<img alt="" loading="lazy" src="${n === ANIM ? 'art7/bloom-7.jpg' : `art7/v/${slug(n)}.webp`}">` : '<span class="r7-ph" aria-hidden="true">✿</span>'}<span><b>${esc(n)}</b><small>${n === ANIM ? 'Animated, warms as you read' : has(n) ? 'Painted' : 'Painting on its way'}</small></span></button>`).join('') || '<p class="note">No variety by that name.</p>'}</div>
  <div class="row r6-act"><button class="btn" data-r7="pclose">Done</button>${b ? `<button class="btn sm r6-more" data-r7="pdef">Use for new books too</button>` : ''}</div></div>`;
}
document.addEventListener('input', e => { if (e.target.id === 'r7pq') { pq = e.target.value; const pos = e.target.selectionStart; drawPick(); const n = $('#r7pq'); n.focus(); n.setSelectionRange(pos, pos) } });
document.addEventListener('click', e => {
  const br = e.target.closest('[data-st]');
  if (br && document.body.dataset.r === 'home' && !br.dataset.r7skip) { e.preventDefault(); e.stopImmediatePropagation(); openPick(); return }
  const t = e.target.closest('[data-r7v],[data-r7]'); if (!t) return;
  if (t.dataset.r7v) {
    const n = t.dataset.r7v, b = pick.id && S().books.find(x => x.id === pick.id);
    if (b) { b.v7 = n; G.save('books') } else ls.set('r7-default', n);
    drawPick(); G.render(); G.toast(`Growing as ${n}.`); return;
  }
  if (t.dataset.r7 === 'pclose') { pick = null; pq = ''; drawPick() }
  if (t.dataset.r7 === 'pdef') { const b = S().books.find(x => x.id === pick.id); if (b) { ls.set('r7-default', vOf(b)); G.toast('New books will grow as ' + vOf(b) + '.') } }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pick) { pick = null; drawPick() } });

/* ---------- the record and songbird, playing in the corner ---------- */
const songbird = () => `<span class="r7-song" aria-hidden="true">${still ? '<img src="art7/record-loop.jpg" alt="">' : '<video autoplay loop muted playsinline preload="auto" poster="art7/record-loop.jpg"><source src="art7/record-loop.mp4" type="video/mp4"></video>'}</span>`;

/* ---------- after each render ---------- */
const r0 = G.render;
G.render = function () {
  const out = r0.apply(this, arguments);
  try {
    const r = document.body.dataset.r, view = $('#view');
    document.documentElement.classList.add('r7');
    if (view && ['home', 'sky', 'club', 'journal'].includes(r) && !view.querySelector('.r7-song')) {
      const top = view.querySelector('.hm-top, h1.vt, nav.subs'); if (top) top.insertAdjacentHTML(top.matches('nav.subs') ? 'afterend' : 'beforeend', songbird());
    }
    wake();
  } catch (e) { console.error('[round7]', e) }
  return out;
};
/* status bar colour follows the paper */
const meta = document.querySelector('meta[name="theme-color"]');
const tint = () => { if (meta) meta.content = document.documentElement.hasAttribute('data-eve') ? '#2a2233' : '#f1e3c6' };
new MutationObserver(tint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-eve'] }); tint();
G.render();
})();
