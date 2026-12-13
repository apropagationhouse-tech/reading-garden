/* Reading Garden, Round 17: the heritage library.
   Any flower can stand for any genre. Each reader chooses, genre by genre, from Keaton's pet-safe seed
   list or from 41 botanical plates from the Biodiversity Heritage Library (BHL). The choice is saved with
   the reader's own garden (the "meta" part, which only that reader can read or change) and follows them
   to every device. Every book of that genre, read or growing, shows the chosen flower, unless the book
   has its own flower from the brush. "Use the default" puts the genre's first flower back.
   The plates are BHL originals cleaned up by rawpixel and shared on Flickr under CC BY 2.0, so each one
   keeps its credit line. They load from Flickr only when they are shown; with no connection, the garden
   draws the flower in ink and wash instead.
   Needs window.RG (app.js) and G.r15 (round15.js). Loads after round16-garden.js. No new SQL. */
(() => {
const G = window.RG; if (!G || !G.V) return;
const esc = G.esc, $ = s => document.querySelector(s), S = () => G.S, V = G.V;
const R15 = () => G.r15 || {};
const toast = m => { try { G.toast(m) } catch (e) {} };

/* ---------- the plates ----------
   id: the Flickr photo number. f: its image path on live.staticflickr.com. n: the name shown.
   l: Latin name, from the photo's own tags or title ('' when the source gives none). k: how the garden
   draws it in ink when the picture can't load. a, z: its pale and deep colours. t: a Language of
   Flowers bouquet by Robert Tyas (1896). */
const TYAS = 'The Language of Flowers, or, Floral Emblems of Thoughts, Feelings, and Sentiments (1896) by Robert Tyas';
const P = [
  [50934380496, '65535/50934380496_5853429a09', 'Sweet pea', 'Lathyrus odoratus', 'swp', '#f7d3e3', '#c0508a'],
  [50933693923, '65535/50933693923_afe511ac01', 'Wild pansy', 'Viola tricolor', 'ivy', '#e6dbf3', '#5d3d8c'],
  [50934384911, '65535/50934384911_8469da2b69', 'Blue statice', 'Statice imbricata', 'lav', '#d8def2', '#4d5fa8'],
  [50933692678, '65535/50933692678_e386d25c96', 'Sunflower', 'Helianthus', 'herb', '#f2cf63', '#e0a53a'],
  [50934502652, '65535/50934502652_39285f2a02', 'Yellow pheasant’s eye', 'Adonis vernalis', 'herb', '#fbefbe', '#dcae47'],
  [50934385096, '65535/50934385096_c40dddcf77', 'Blue columbine', 'Aquilegia', 'hell', '#d6dcf2', '#4a5aa8'],
  [50934385031, '65535/50934385031_60005f969a', 'Carnations', 'Dianthus caryophyllus', 'zin', '#f6d0d6', '#c03a5a'],
  [50934380486, '65535/50934380486_a9c5f313b0', 'Pink chrysanthemum', 'Chrysanthemum morifolium', 'dah', '#f8dde3', '#c86a8a'],
  [50933696688, '65535/50933696688_b7e186d46c', 'Chrysanthemums', 'Chrysanthemum', 'dah', '#f6dcc8', '#c8604a'],
  [50934381886, '65535/50934381886_2ed0aae3fe', 'Blue chrysanthemum', 'Chrysanthemum', 'dah', '#d8def2', '#4d5fa8'],
  [50934502787, '65535/50934502787_e7e3c3d78d', 'Pink cabbage rose', 'Rosa', 'lis', '#f8d3dc', '#c8607a'],
  [50934508077, '65535/50934508077_7bd22244ac', 'Red rose', 'Rosa', 'lis', '#f2a7b8', '#a8203a'],
  [50934380536, '65535/50934380536_6b33559552', 'Yellow rose', 'Rosa', 'lis', '#fbefbe', '#d8a83a'],
  [50934378716, '65535/50934378716_95da2f6f35', 'Burnet rose', 'Rosa pimpinellifolia', 'lis', '#fbf6ea', '#d9c9a0'],
  [50934386041, '65535/50934386041_61712e3fdc', 'Pink smooth rose', 'Rosa', 'lis', '#f8d3dc', '#d07090'],
  [50934380566, '65535/50934380566_7a4d748540', 'Tiger lily', 'Lilium lancifolium', 'lis', '#fbd3b0', '#d8582e'],
  [50934507422, '65535/50934507422_f1346b4ee3', 'Yellow lily', 'Lilium loddigesianum', 'lis', '#fbefbe', '#d8a83a'],
  [50933693818, '65535/50933693818_3a2c47fecf', 'Lilies', 'Lilium', 'lis', '#fbe6d6', '#d0704a'],
  [50933690773, '65535/50933690773_2e83e79b39', 'White blood lily', 'Haemanthus toxicarius', 'dah', '#fbfaf4', '#d9d2bd'],
  [50934381956, '65535/50934381956_b80b70148c', 'Red gladiolus', 'Gladiolus', 'lav', '#f6c0b8', '#b8302a'],
  [50933693968, '65535/50933693968_b6816af0a1', 'Pink azalea', 'Azalea ledifolia', 'lis', '#f8d3e0', '#c8507a'],
  [50934381811, '65535/50934381811_d7cefce265', 'Chilean bellflower', 'Lapageria', 'hell', '#f6c8cf', '#b8304a'],
  [50934381841, '65535/50934381841_463c466d52', 'Cape honeysuckle', 'Tecoma capensis', 'swp', '#fbd3b0', '#d8582e'],
  [50934504237, '65535/50934504237_64f2dcdbbf', 'Pink passion flower', 'Passiflora', 'herb', '#f6d0dc', '#b33a66'],
  [50934504527, '65535/50934504527_f19b1a5418', 'Passion flower', 'Passiflora edulis', 'herb', '#e6dbf3', '#6d4f8e'],
  [50933694003, '65535/50933694003_474f9fcc56', 'Blue hibiscus', 'Alyogyne huegelii', 'hell', '#dcd4f4', '#6d5bb5'],
  [50933696743, '65535/50933696743_048a0f756c', 'Petunias', 'Petunia', 'hell', '#f2d3e6', '#9a3f7a'],
  [50934384961, '65535/50934384961_56b8c153f7', 'Blue sage', 'Eranthemum pulchellum', 'lav', '#d6dcf2', '#3d4d94'],
  [50933692373, '65535/50933692373_3ff07cbbe6', 'Chinese wisteria', 'Wisteria sinensis', 'berry', '#dcd4f4', '#7a6ab8'],
  [50934507217, '65535/50934507217_c6fe7cff89', 'Gompholobium', 'Gompholobium virgatum', 'swp', '#fbefbe', '#d8a03a'],
  [50934508022, '65535/50934508022_1e13e046db', 'Pink quill', 'Tillandsia cyanea', 'lav', '#f6d0dc', '#b33a66'],
  [50639193918, '65535/50639193918_af76ced596', 'Columbine, marigold and pheasant’s eye', '', 'zin', '#fbe3cf', '#d8823a', 1],
  [50640023512, '65535/50640023512_3cc13aecd8', 'Lilac, marvel of Peru and spiderwort', '', 'berry', '#e6dbf3', '#8a5aa8', 1],
  [50640023367, '65535/50640023367_d8bab186a2', 'Hollyhock, hepatica and rest harrow', '', 'hell', '#f8dde3', '#c0508a', 1],
  [50639937891, '65535/50639937891_f8dea8cd50', 'Bluebottle, dog rose and garden anemone', '', 'cos', '#dcd4f4', '#5a6ab8', 1],
  [50640023717, '65535/50640023717_29ea46789b', 'Strawberry, mignonette, tulip and bluebell', '', 'zin', '#f6d0d6', '#c03a5a', 1],
  [50639937776, '65535/50639937776_01719a2a3b', 'Scarlet ipomoea, honeysuckle, white heath and sweet sultan', '', 'swp', '#fbd3c4', '#c8402e', 1],
  [50640023797, '65535/50640023797_3a376e4714', 'The rose, the myrtle and the ivy', '', 'lis', '#f8d3dc', '#c8607a', 1],
  [50639193568, '65535/50639193568_ecf7d8d602', 'Pompon rose, star of Bethlehem, primrose and wood sorrel', '', 'lis', '#fbefd0', '#d08a6a', 1],
  [50639193528, '65535/50639193528_9a6bd21a4c', 'Moss rose, sweet violet and white jasmine', '', 'lis', '#f6d0dc', '#8a5aa8', 1],
  [50639937696, '65535/50639937696_52be5c6e4f', 'Periwinkle, snowdrop, white rose and heath', '', 'hell', '#e6e8f6', '#6a72b8', 1],
  [50639193963, '65535/50639193963_b5c4bc7c8b', 'White violet, bindweed, rosebuds and ranunculus', '', 'lis', '#f8e6e6', '#c8506a', 1]];
const ST = 'https://live.staticflickr.com/';
const HL = P.map(([id, f, n, l, k, a, z, t]) => ({ v: 'h:' + id, id, n, l, k, a, z, t: !!t,
  src: ST + f + '.jpg',            /* about 500 pixels, for the plate */
  sm: ST + f + '_m.jpg',           /* about 240 pixels, for cards and tiles */
  page: 'https://www.flickr.com/photos/vintage_illustration/' + id + '/',
  credit: t ? `From ${TYAS}. Original from the Biodiversity Heritage Library, digitally enhanced by rawpixel.` : 'Original from the Biodiversity Heritage Library, digitally enhanced by rawpixel. The artist isn’t named in the source.' }));
const BY = new Map(HL.map(h => [h.v, h]));
const LIC = 'https://creativecommons.org/licenses/by/2.0/';

/* ---------- each reader's choices: genre -> flower ---------- */
const R = () => { const s = S(); if (!s.r16 || typeof s.r16 !== 'object') s.r16 = {}; return s.r16 };
const GF = () => { const r = R(); if (!r.gf || typeof r.gf !== 'object') r.gf = {}; return r.gf };
const okV = v => BY.has(v) || (G.r7 && G.r7.SEEDS.includes(v));
/* the chosen flower for a genre, or '' to use the default */
const pick = g => { const s = S(), r = s && s.r16, v = r && r.gf && r.gf[g]; return v && okV(v) ? v : '' };
const keep = () => G.save('meta');
G.hf = {
  list: HL, get: v => BY.get(v) || null, pick, LIC, TYAS,
  /* a picture with a drawn twin underneath: if the picture can't load, the drawing shows */
  img: (h, cls, big) => `<img class="${cls}" alt="" loading="lazy" decoding="async" src="${esc(big ? h.src : h.sm)}" onerror="this.parentNode.classList.add('rhf-off')">`
};

/* ---------- the picker ---------- */
const DEF = g => { const x = (R15().GN || []).find(y => y[0] === g); return x ? x[1] : '' };
const label = v => { const f = R15(), h = BY.get(v); if (h) return h.n; const cv = f.cvOf ? f.cvOf(v) : ''; return `${f.nameOf ? f.nameOf(v) : v}${cv ? ` ‘${cv}’` : ''}` };
const cur = g => pick(g) || DEF(g);
let ctx = null, back = null, q = '';
function tile(v, on) {
  const f = R15(), h = BY.get(v), cv = h ? '' : (f.cvOf ? f.cvOf(v) : '');
  const pic = h ? `<span class="rhf-tf">${G.hf.img(h, 'rhf-ti')}${f.miniSVG ? f.miniSVG({ v7: v }, 60, 'rhf-tm') : ''}</span>` : `<span class="rhf-tf rhf-drawnf">${f.miniSVG ? f.miniSVG({ v7: v }, 60) : ''}</span>`;
  const name = h ? h.n : (f.nameOf ? f.nameOf(v) : v);
  return `<button class="rhf-tile" data-rhf="pick" data-v="${esc(v)}" aria-pressed="${on ? 'true' : 'false'}" data-q="${esc((name + ' ' + cv + ' ' + (h ? h.l : (f.latOf ? f.latOf(v) : ''))).toLowerCase())}">${pic}<span class="rhf-tn">${esc(name)}</span>${cv ? `<span class="rhf-tc">‘${esc(cv)}’</span>` : ''}</button>`;
}
function close() { const o = $('#rhfov'); if (o) { o.remove(); if (back && back.isConnected) try { back.focus({ preventScroll: true }) } catch (e) {} back = null } ctx = null; q = '' }
function openPicker(g) {
  if (!g || !DEF(g)) return; ctx = g; q = '';
  let o = $('#rhfov'); if (!o) { back = document.activeElement; o = document.createElement('div'); o.id = 'rhfov'; o.className = 'r4ov rhfov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.append(o) }
  o.setAttribute('aria-labelledby', 'rhfpt'); draw();
  const s = o.querySelector('#rhfq'); if (s && matchMedia('(pointer:fine)').matches) setTimeout(() => s.focus({ preventScroll: true }), 30);
  else { const x = o.querySelector('.r6x'); if (x) setTimeout(() => x.focus({ preventScroll: true }), 30) }
}
function draw() {
  const o = $('#rhfov'); if (!o || !ctx) return; const g = ctx, v = cur(g), d = DEF(g), mine = !!pick(g), seeds = (G.r7 && G.r7.SEEDS) || [];
  o.innerHTML = `<div class="r4sheet rhfsheet"><button class="r6x" data-rhf="close" aria-label="Close">×</button>
   <p class="rhf-k">${esc(g)}</p><h2 id="rhfpt">Choose its flower</h2>
   <p class="note">Now: <b>${esc(label(v))}</b>${mine ? '' : ' (the default)'}. Every ${esc(g.toLowerCase())} book, read or growing, will show the flower you choose. A book with its own flower from the brush keeps it.</p>
   ${mine ? `<p><button class="btn sm" data-rhf="reset">Use the default, ${esc(label(d))}</button></p>` : ''}
   <label class="rhf-sl" for="rhfq">Find a flower</label><input class="in rhf-q" id="rhfq" type="search" autocomplete="off" placeholder="Rose, violet, Lilium…">
   <h3 class="rhf-sh">From the heritage library</h3><p class="note">Plates from the Biodiversity Heritage Library.</p>
   <div class="rhf-tiles">${HL.map(h => tile(h.v, h.v === v)).join('')}</div>
   <h3 class="rhf-sh">From your seed list</h3><p class="note">Keaton’s pet-safe varieties, drawn in ink and wash.</p>
   <div class="rhf-tiles">${seeds.map(x => tile(x, x === v)).join('')}</div>
   <p class="note rhf-none" hidden>No flower by that name. Try part of a name, like “rose”.</p></div>`;
}
function filter() {
  const o = $('#rhfov'); if (!o) return; const w = q.trim().toLowerCase(); let n = 0;
  o.querySelectorAll('.rhf-tile').forEach(t => { const on = !w || t.dataset.q.includes(w); t.hidden = !on; if (on) n++ });
  o.querySelectorAll('.rhf-tiles').forEach(t => { const any = [...t.children].some(c => !c.hidden); t.hidden = !any; const h = t.previousElementSibling, h3 = h && h.previousElementSibling; if (h) h.hidden = !any; if (h3) h3.hidden = !any });
  const z = o.querySelector('.rhf-none'); if (z) z.hidden = n > 0;
}
function choose(g, v) {
  if (!g || !DEF(g)) return; const d = DEF(g), m = GF();
  if (!v || v === d) delete m[g]; else if (okV(v)) m[g] = v; else return;
  keep(); G.render();
  const p = $('#r15ov'); if (p && R15().openPlate && p.dataset.v) R15().openPlate(p.dataset.v);
  toast(!v || v === d ? `${g} grows ${label(d)} again.` : `${g} now grows ${label(v)}.`);
}
document.addEventListener('input', e => { if (e.target.id === 'rhfq') { q = e.target.value; filter() } });
document.addEventListener('click', e => {
  if (e.target.id === 'rhfov') { close(); return }
  const t = e.target.closest('[data-rhf]'); if (!t) return; const a = t.dataset.rhf;
  if (a === 'choose') { e.preventDefault(); openPicker(t.dataset.g) }
  else if (a === 'close') close();
  else if (a === 'pick' && ctx) { const g = ctx; close(); choose(g, t.dataset.v) }
  else if (a === 'reset' && ctx) { const g = ctx; close(); choose(g, '') }
  else if (a === 'use') { const s = $('#rhfuse'); if (s && s.value) choose(s.value, t.dataset.v) }
  else if (a === 'resetall') {
    if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Tap again to use every default'; return }
    R().gf = {}; keep(); G.render(); toast('Every genre grows its first flower again.') }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#rhfov')) { e.stopPropagation(); close() } }, true);

/* ---------- inside a plate: grow this flower for a genre ---------- */
G.rhfplate = v => {
  if (!okV(v)) return ''; const gs = (R15().GN || []).map(x => x[0]);
  return `<div class="rhf-use"><label class="rhf-sl" for="rhfuse">Grow it for a genre</label><div class="row"><select class="in" id="rhfuse">${gs.map(g => `<option value="${esc(g)}"${cur(g) === v ? ' disabled' : ''}>${esc(g)}${cur(g) === v ? ' (already)' : ''}</option>`).join('')}</select><button class="btn sm" data-rhf="use" data-v="${esc(v)}">Use it</button></div></div>`;
};
/* the plate's credit line */
G.rhfcredit = h => `<p class="rhf-cr">${esc(h.credit)} <a href="${esc(h.page)}" target="_blank" rel="noopener">See it on Flickr</a> · <a href="${LIC}" target="_blank" rel="noopener">CC BY 2.0</a></p>`;

/* ---------- the Flower guide's sections ---------- */
G.rhfgenres = (cnt, card) => {
  const f = R15(), GN = f.GN || [], any = GN.some(x => pick(x[0]));
  return `<h2 class="r15-h">Your genre flowers</h2><p class="note rhf-gi">Tap a flower to see its plate, or Choose to give the genre a different flower.</p>
   <div class="r15-grid">${GN.map(([g]) => { const v = cur(g), mine = !!pick(g);
     return `<div class="rhf-gc">${card(v, g, cnt(v))}<button class="rhf-ch" data-rhf="choose" data-g="${esc(g)}" aria-label="Choose the flower for ${esc(g)}">${mine ? 'Your choice · Change' : 'Choose'}</button></div>` }).join('')}</div>
   ${any ? `<p class="rhf-ra"><button class="btn sm" data-rhf="resetall">Use every default</button></p>` : ''}`;
};
G.rhflib = card => `<h2 class="r15-h">The heritage library</h2><p class="note rhf-gi">Botanical plates from the Biodiversity Heritage Library. Tap one to see it larger and grow it for a genre.</p>
  <div class="r15-grid">${HL.map(h => card(h.v, h.t ? 'A Language of Flowers bouquet' : 'Heritage plate', 0)).join('')}</div>
  <details class="rhf-credits"><summary>Credits for the heritage plates</summary><p class="note">Every plate is a Biodiversity Heritage Library original, digitally enhanced by rawpixel and shared under <a href="${LIC}" target="_blank" rel="noopener">CC BY 2.0</a>. The eleven bouquets come from ${esc(TYAS)}.</p><ol>${HL.map(h => `<li><a href="${esc(h.page)}" target="_blank" rel="noopener">${esc(h.n)}</a>${h.l ? ` <i>${esc(h.l)}</i>` : ''}</li>`).join('')}</ol></details>`;

G.rhf = { pick, cur, openPicker, list: HL };
try { G.render() } catch (e) {}
})();
