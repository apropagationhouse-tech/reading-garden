/* Reading Garden, Round 4: scan a book with the camera, art from your days, and birth month flowers.
   Needs the one-line bridge (window.RG) at the end of app.js. Everything else lives in this file and round4.css. */
(() => {
const G = window.RG; if (!G) return;
const { V, esc } = G, $ = s => document.querySelector(s), S = () => G.S;
const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dOf = s => new Date(s + 'T12:00');
const night = () => S().night || {};
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s };

/* ================= 1. EAN-13 barcode reading (ISBN), no library ================= */
const LW = ['3211','2221','2122','1411','1132','1231','1114','1312','1213','3112'].map(s => [...s].map(Number));
const GW = LW.map(a => a.slice().reverse());
const PAR = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLG','LGLGLG','LGLGGL','LGGLGL'];
function digit(r, sets) {
  const t = r[0] + r[1] + r[2] + r[3]; let best = null, be = 9, second = 9;
  for (const [tag, set] of sets) set.forEach((p, d) => {
    let e = 0; for (let i = 0; i < 4; i++) e += Math.abs(r[i] * 7 / t - p[i]);
    if (e < be) { second = be; be = e; best = [d, tag] } else if (e < second) second = e;
  });
  return be < 1.9 && second - be > 0.1 ? best : null;
}
const ok13 = c => { let s = 0; for (let i = 0; i < 12; i++) s += +c[i] * (i % 2 ? 3 : 1); return (10 - s % 10) % 10 === +c[12] };
function runsOf(line) {
  const n = line.length, k = Math.max(6, n >> 5), P = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) P[i + 1] = P[i] + line[i];
  let lo = 255, hi = 0; for (let i = 0; i < n; i++) { if (line[i] < lo) lo = line[i]; if (line[i] > hi) hi = line[i] }
  if (hi - lo < 40) return null;
  const floor = (hi - lo) * 0.04, runs = []; let dark = null, len = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - k), b = Math.min(n, i + k + 1), m = (P[b] - P[a]) / (b - a), v = line[i];
    let d = dark; if (v < m - floor) d = true; else if (v > m + floor) d = false; else if (d === null) d = v < m;
    if (d === dark) len++; else { if (dark !== null) runs.push(dark ? len : -len); dark = d; len = 1 }
  }
  runs.push(dark ? len : -len); return runs;
}
function fromRuns(R) {
  for (let i = 1; i + 59 < R.length; i++) {
    if (R[i] <= 0) continue;
    const w = R.slice(i, i + 59).map(Math.abs), u = w.reduce((a, b) => a + b, 0) / 95;
    if (Math.abs(R[i - 1]) < 2.5 * u) continue;
    const g = j => w[j] > 0.35 * u && w[j] < 2 * u;
    if (![0,1,2,27,28,29,30,31,56,57,58].every(g)) continue;
    let code = '', par = '', bad = false;
    for (let j = 0; j < 6 && !bad; j++) { const r = digit(w.slice(3 + 4 * j, 7 + 4 * j), [['L', LW], ['G', GW]]); if (!r) bad = true; else { code += r[0]; par += r[1] } }
    for (let j = 0; j < 6 && !bad; j++) { const r = digit(w.slice(32 + 4 * j, 36 + 4 * j), [['R', LW]]); if (!r) bad = true; else code += r[0] }
    if (bad) continue;
    const f = PAR.indexOf(par); if (f < 0) continue;
    if (ok13(f + code)) return f + code;
  }
  return null;
}
/* gray: Uint8Array of w*h brightness values. Tries rows and columns, both directions. */
function readEAN(gray, w, h) {
  const seen = {}, lines = [];
  for (let k = 1; k < 14; k++) { const y = Math.max(1, Math.round(h * (0.18 + 0.64 * k / 14))), r = new Uint8Array(w); for (let x = 0; x < w; x++) r[x] = (gray[(y - 1) * w + x] + 2 * gray[y * w + x] + gray[(y + 1) * w + x]) >> 2; lines.push(r) }
  for (let k = 1; k < 10; k++) { const x = Math.max(1, Math.round(w * (0.2 + 0.6 * k / 10))), c = new Uint8Array(h); for (let y = 0; y < h; y++) c[y] = (gray[y * w + x - 1] + 2 * gray[y * w + x] + gray[y * w + x + 1]) >> 2; lines.push(c) }
  for (const L of lines) for (const line of [L, L.slice().reverse()]) {
    const R = runsOf(line), c = R && fromRuns(R); if (c) { seen[c] = (seen[c] || 0) + 1 }
  }
  const best = Object.entries(seen).sort((a, b) => b[1] - a[1])[0];
  return best ? { code: best[0], hits: best[1] } : null;
}
function grayOf(src, sw, sh, maxW) {
  const s = Math.min(1, maxW / sw), w = Math.round(sw * s), h = Math.round(sh * s), c = grayOf.c || (grayOf.c = document.createElement('canvas'));
  c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
  return { g, w, h };
}
window.R4 = { readEAN, ok13 };

/* ================= 2. Scan a book ================= */
let sc = { st: 'idle' }, stream = null, loop = 0, native = null, votes = {};
const cleanISBN = v => { const d = String(v || '').replace(/[^0-9Xx]/g, '').toUpperCase(); if (d.length === 13 && ok13(d)) return d;
  if (d.length === 10) { let s = 0; for (let i = 0; i < 9; i++) s += +d[i] * (10 - i); const x = d[9] === 'X' ? 10 : +d[9]; if ((s + x) % 11) return null; const t = '978' + d.slice(0, 9); for (let c = 0; c <= 9; c++) if (ok13(t + c)) return t + c } return null };
function stopCam() { cancelAnimationFrame(loop); loop = 0; if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null } }
function closeScan() { stopCam(); const o = $('#r4ov'); if (o) o.remove(); sc = { st: 'idle' } }
function sheet(html) { let o = $('#r4ov'); if (!o) { o = document.createElement('div'); o.id = 'r4ov'; o.className = 'r4ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Scan a book'); document.body.append(o) } o.innerHTML = `<div class="r4sheet">${html}</div>`; return o }
const have = isbn => { const s = S(), t = sc.book && G.tkey(sc.book.title); const f = a => (s[a] || []).find(b => (b.isbn && String(b.isbn).replace(/\D/g, '') === isbn) || (t && G.tkey(b.title) === t)); return f('tbr') ? ['tbr', f('tbr')] : f('books') ? ['book', f('books')] : null };
function drawScan() {
  const b = sc.book, msg = sc.msg ? `<p class="note r4msg" role="status">${esc(sc.msg)}</p>` : '<p class="note r4msg" role="status"></p>';
  if (sc.st === 'cam') return sheet(`<h2>Point at the barcode</h2><p class="note">The one on the back with 978 under it. Hold the book flat and fill the window.</p><div class="r4cam"><video id="r4v" playsinline muted autoplay></video><i class="r4win" aria-hidden="true"></i></div>${msg}<div class="r4acts"><button class="btn" data-r4="close">Cancel</button></div>`);
  if (sc.st === 'look') return sheet(`<h2>Looking it up…</h2><p class="note">ISBN ${esc(sc.isbn)}</p>`);
  if (sc.st === 'found') { const h = have(sc.isbn);
    return sheet(`<div class="r4book">${b.cover ? `<img src="${esc(b.cover)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : '<span class="r4nocov" aria-hidden="true"></span>'}<div><h2>${esc(b.title)}</h2><p>${esc(b.author || 'Author unknown')}</p><p class="note">${[b.pages ? b.pages + ' pages' : '', b.year || '', 'ISBN ' + sc.isbn].filter(Boolean).join(' · ')}</p></div></div>
    ${h ? `<p class="note r4msg">This one is already in your ${h[0] === 'tbr' ? 'seeds' : 'books'}.</p><div class="r4acts"><button class="btn p" data-r4="open" data-t="${h[0]}" data-id="${esc(h[1].id)}">Open it</button><button class="btn" data-r4="again">Scan another</button><button class="btn" data-r4="close">Close</button></div>`
    : `<div class="r4acts"><button class="btn p" data-r4="add" data-t="tbr">Plant as a seed</button><button class="btn" data-r4="add" data-t="book">Add to my books</button></div><div class="r4acts"><button class="btn sm" data-r4="again">Scan another</button><button class="btn sm" data-r4="close">Close</button></div>`}<p class="note">Details from ${esc(b.from)}. You can check them before saving.</p>`) }
  return sheet(`<h2>Scan a book</h2>${msg}<div class="r4acts"><button class="btn p" data-r4="again">Try the camera again</button><button class="btn" data-r4="close">Close</button></div>`);
}
async function startCam() {
  sc = { st: 'cam' }; votes = {}; drawScan();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { sc = { st: 'err', msg: 'This browser can’t open the camera. Type the ISBN or use a photo instead.' }; drawScan(); return }
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }) }
  catch (e) { sc = { st: 'err', msg: e && e.name === 'NotAllowedError' ? (/iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document ? 'The camera is turned off for Reading Garden. You can allow it in Settings, then Safari, then Camera. Or type the ISBN instead.' : 'The camera is blocked for this page. Allow it from the camera or lock icon next to the address, or type the ISBN instead.') : 'The camera didn’t open. You can type the ISBN or use a photo instead.' }; drawScan(); return }
  if (sc.st !== 'cam') { stopCam(); return }
  const v = $('#r4v'); v.srcObject = stream; try { await v.play() } catch (e) {}
  if (native === null) { native = false; try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('ean_13')) native = new BarcodeDetector({ formats: ['ean_13'] }) } catch (e) {} }
  let last = 0, busy = false, t0 = Date.now();
  const tick = async now => { if (sc.st !== 'cam') return; loop = requestAnimationFrame(tick);
    if (busy || now - last < 120 || !v.videoWidth) return; last = now; busy = true;
    try { let c = null;
      if (native) { const r = await native.detect(v); c = r[0] && r[0].rawValue }
      else { const { g, w, h } = grayOf(v, v.videoWidth, v.videoHeight, 800), r = readEAN(g, w, h); c = r && r.code }
      if (c) { votes[c] = (votes[c] || 0) + 1; if (votes[c] >= (native ? 1 : 2)) gotCode(c) }
      else if (Date.now() - t0 > 12000 && !sc.msg) { sc.msg = 'Still looking. Try more light, or move a little closer or farther.'; const m = $('.r4msg'); if (m) m.textContent = sc.msg }
    } catch (e) {} busy = false };
  loop = requestAnimationFrame(tick);
}
function gotCode(c) { stopCam(); if (navigator.vibrate) navigator.vibrate(30);
  if (!/^97[89]/.test(c)) { sc = { st: 'err', msg: 'That barcode isn’t a book’s ISBN. Look for the one that starts with 978 or 979.' }; drawScan(); return }
  lookUp(c) }
async function lookUp(isbn) {
  sc = { st: 'look', isbn }; drawScan(); let b = null;
  try { const q = new URLSearchParams({ isbn, limit: '1', fields: 'title,subtitle,author_name,number_of_pages_median,first_publish_year,subject,cover_i' });
    const r = await fetch('https://openlibrary.org/search.json?' + q, { referrerPolicy: 'no-referrer' }); const d = r.ok && ((await r.json()).docs || [])[0];
    if (d && d.title) b = { title: d.title, author: (d.author_name || [])[0] || '', pages: d.number_of_pages_median || '', year: d.first_publish_year || '', subj: d.subject || [], cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : '', from: 'Open Library' } } catch (e) {}
  if (!b) try { const r = await fetch('https://www.googleapis.com/books/v1/volumes?q=isbn:' + isbn, { referrerPolicy: 'no-referrer' }); const v = r.ok && (((await r.json()).items || [])[0] || {}).volumeInfo;
    if (v && v.title) b = { title: v.title, author: (v.authors || [])[0] || '', pages: v.pageCount || '', year: (v.publishedDate || '').slice(0, 4), subj: v.categories || [], cover: ((v.imageLinks || {}).thumbnail || '').replace(/^http:/, 'https:'), from: 'Google Books' } } catch (e) {}
  if (sc.isbn !== isbn) return;
  if (!b) { sc = { st: 'err', msg: navigator.onLine === false ? 'You’re offline, so I couldn’t look it up. Try again when you’re back online.' : `I couldn’t find ISBN ${isbn}. You can add it by hand from Seeds.` }; drawScan(); return }
  sc = { st: 'found', isbn, book: b }; drawScan();
}
function addFrom(type) {
  const b = sc.book, isbn = sc.isbn; closeScan(); G.openEd(type); const F = G.E.F;
  F.title = b.title; if (b.author) F.author = b.author; if (b.pages) F.pages = +b.pages; F.isbn = isbn;
  const gs = (G.O.genre || []).filter(g => (b.subj || []).some(s => String(s).toLowerCase() === g.toLowerCase())); if (gs.length) F.genre = gs;
  G.E.msg = `Filled in from ${b.from}. Check before saving.`; G.drawEd();
}
async function fromPhoto(file) {
  sc = { st: 'look', isbn: '' }; drawScan(); $('#r4ov h2').textContent = 'Reading the photo…';
  try { const url = URL.createObjectURL(file), im = new Image(); im.src = url; await im.decode(); let c = null;
    if ('BarcodeDetector' in window) try { const r = await new BarcodeDetector({ formats: ['ean_13'] }).detect(im); c = r[0] && r[0].rawValue } catch (e) {}
    for (const mw of [1000, 1600, 700]) { if (c) break; const { g, w, h } = grayOf(im, im.naturalWidth, im.naturalHeight, mw), r = readEAN(g, w, h); c = r && r.code }
    URL.revokeObjectURL(url);
    if (c) gotCode(c); else { sc = { st: 'err', msg: 'I couldn’t read a barcode in that photo. Try one closer up, or type the ISBN.' }; drawScan() }
  } catch (e) { sc = { st: 'err', msg: 'That photo didn’t open. Try another one, or type the ISBN.' }; drawScan() }
}
V.scan = () => `<section class="panel r4scan"><h2>Add a book with the camera</h2><p>Scan the barcode on the back, and the title, author and pages fill in by themselves from Open Library.</p><div class="r4acts"><button class="btn p" data-r4="cam">Open the camera</button><label class="btn r4file">Use a photo<input type="file" accept="image/*" id="r4photo"></label></div></section>
<section class="panel r4scan"><h2>Or type the ISBN</h2><form class="r4isbn" id="r4isbnf"><input class="in" id="r4isbn" inputmode="numeric" autocomplete="off" placeholder="978…" aria-label="ISBN"><button class="btn p">Look it up</button></form><p class="note" id="r4im" role="status">It’s the 10 or 13 digits above the barcode or on the copyright page.</p></section>`;

/* ================= 3. Birth month flowers ================= */
const BF = [['Carnation','snowdrop','love and admiration'],['Violet','primrose','faithfulness'],['Daffodil','jonquil','new beginnings'],['Daisy','sweet pea','innocence and joy'],['Lily of the valley','hawthorn','the return of happiness'],['Rose','honeysuckle','love and gratitude'],['Larkspur','water lily','an open heart'],['Gladiolus','poppy','strength of character'],['Aster','morning glory','patience and wisdom'],['Marigold','cosmos','warmth and creativity'],['Chrysanthemum','peony','joy and long life'],['Narcissus','holly','hope and renewal']];
const GM = ['constancy','calm','courage','strength','renewal','wisdom','passion','light','clarity','imagination','warmth','protection'];
/* [kind, petals, petal length, petal width, colour, centre colour, layers] */
const FL = [['ruff',14,34,15,'#e2708a','#c94a68',3],['five',5,26,20,'#7a55b8','#f1d34a',1],['cup',6,36,17,'#f4cf3a','#e99a1f',1],['ray',20,36,7,'#ffffff','#f1c232',1],['bell'],['rose',0,0,0,'#d9435b','#a92b42'],['spike',0,0,0,'#5b7fd6'],['spike',0,0,0,'#e9607a'],['ray',26,30,4,'#9b7fd8','#f2c94c',1],['ruff',16,26,13,'#f08a24','#c75d0f',3],['ray',30,34,5,'#e9a33c','#c06c1a',3],['cup',6,34,16,'#fbf7ec','#f08a24',1]];
const petal = (l, w) => `M0 0C${w} ${-l * .3} ${w * .8} ${-l * .85} 0 ${-l}C${-w * .8} ${-l * .85} ${-w} ${-l * .3} 0 0Z`;
function flowerSVG(m, x, y, s = 1) {
  const [k, n, l, w, c, cc, ly] = FL[m], stem = `<path d="M0 30C-4 70 4 110 0 150" stroke="#3f7a45" stroke-width="5" fill="none"/><path d="M0 105C-24 92 -40 98 -50 112C-30 116 -12 114 0 105Z" fill="#4d8c50"/><path d="M1 80C22 66 38 70 46 84C28 90 12 88 1 80Z" fill="#5a9a5c"/>`;
  let h = '';
  if (k === 'bell') { h = `<path d="M0 150C0 90 10 40 40 -10" stroke="#3f7a45" stroke-width="4" fill="none"/><path d="M-6 150C-30 90 -26 20 -6 -30C10 30 8 100 -6 150Z" fill="#5a9a5c"/>` + [[36,-2],[30,22],[22,46],[15,70],[10,94]].map(([a, b], i) => `<path d="M${a} ${b - 12}V${b}" stroke="#3f7a45" stroke-width="2"/><path d="M${a - 9} ${b}C${a - 9} ${b - 12} ${a + 9} ${b - 12} ${a + 9} ${b}L${a + 11} ${b + 8}Q${a} ${b + 4} ${a - 11} ${b + 8}Z" fill="#fbfaf2" stroke="#d8dccb" stroke-width="1"/>`).join('') }
  else if (k === 'spike') { h = `<path d="M0 150V-40" stroke="#3f7a45" stroke-width="5"/>` + stem.slice(stem.indexOf('/>') + 2) + Array.from({ length: 8 }, (_, i) => { const yy = 40 - i * 14, r = 15 - i * 1.3, sx = i % 2 ? 9 : -9; return `<g transform="translate(${sx} ${yy})">${[0, 72, 144, 216, 288].map(a => `<path d="${petal(r, r * .7)}" transform="rotate(${a})" fill="${c}" opacity="${.78 + i * .02}"/>`).join('')}<circle r="3" fill="#fff4d6"/></g>` }).join('') }
  else if (k === 'rose') { h = stem + [32, 25, 18, 11].map((r, i) => `<path d="M${-r} 0C${-r} ${-r * 1.2} ${r} ${-r * 1.2} ${r} 0C${r} ${r * .9} ${-r} ${r * .9} ${-r} 0Z" transform="rotate(${i * 47})" fill="${i % 2 ? cc : c}" stroke="#7d1e30" stroke-width="1.2" opacity=".95"/>`).join('') + '<path d="M-6 -2C-2 -9 7 -6 5 1C3 6 -4 4 -2 -1" stroke="#7d1e30" stroke-width="1.6" fill="none"/>' }
  else { h = stem; for (let j = (ly || 1) - 1; j >= 0; j--) { const f = 1 - j * .22; h += Array.from({ length: n }, (_, i) => `<path d="${petal(l * f, w * f)}" transform="rotate(${i * 360 / n + j * 11})" fill="${j % 2 ? cc : c}" ${c === '#ffffff' || c === '#fbf7ec' ? 'stroke="#d9dccb" stroke-width="1"' : ''}/>`).join('') }
    h += k === 'cup' ? `<circle r="${l * .38}" fill="${cc}"/><circle r="${l * .26}" fill="${cc}" stroke="#00000022" stroke-width="2"/>` : k === 'ruff' ? `<circle r="${l * .18}" fill="${cc}"/>` : `<circle r="${l * .26}" fill="${cc}"/>`; }
  return `<g transform="translate(${x} ${y}) scale(${s})">${h}</g>`;
}
function gemSVG(m, x, y, s = 1) { const c = G.GEMS[m][2];
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 -14L-16 -30H16L30 -14L0 32Z" fill="${c}"/><path d="M-30 -14H30M-16 -30L-8 -14L0 32M16 -30L8 -14L0 32M-8 -14L0 -30L8 -14" stroke="#ffffff88" stroke-width="1.5" fill="none"/><path d="M-16 -30L-8 -14H-30Z" fill="#ffffff55"/><path d="M-30 -14L-16 -30H16L30 -14L0 32Z" stroke="#00000033" stroke-width="1.5" fill="none"/></g>` }
let bm = null;
const myMonth = () => { const d = (S().astro || {}).date; return d ? +d.slice(5, 7) - 1 : null };
function birthCard(m, P) { const [f, alt, fm] = BF[m], [, g] = G.GEMS[m], nm = myMonth() === m && S().name ? `${S().name}’s birth month` : 'Birth month';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 1500" width="1050" height="1500" role="img" aria-label="${esc(MON[m])}: ${esc(f)} and ${esc(g)}">${fontStyle()}<rect width="1050" height="1500" fill="${P.bg}"/><rect x="40" y="40" width="970" height="1420" rx="30" fill="${P.paper}" stroke="${P.line}" stroke-width="3"/><rect x="62" y="62" width="926" height="1376" rx="22" fill="none" stroke="${P.line}" stroke-width="1.5"/>
  <text x="525" y="170" text-anchor="middle" class="r4s" fill="${P.mute}" letter-spacing="6">${esc(nm.toUpperCase())}</text><text x="525" y="270" text-anchor="middle" class="r4t" font-size="104" fill="${P.ink}">${MON[m]}</text>
  ${P.art ? artImg('spray', 52, 56, 186, 'opacity=".92"') + artImg('bouquet', 742, 1150, 262, 'opacity=".95"') : ''}${artImg('butterfly', 800, 150, 74)}<circle cx="525" cy="620" r="270" fill="${P.halo}"/>${flowerSVG(m, 525, 560, 2.8)}${gemSVG(m, 830, 930, 1.6)}
  <text x="525" y="1090" text-anchor="middle" class="r4t" font-size="62" fill="${P.ink}">${esc(f)}</text><text x="525" y="1140" text-anchor="middle" class="r4b" font-size="30" fill="${P.mute}">or ${esc(alt)}, for ${esc(fm)}</text>
  <path d="M385 1195H665" stroke="${P.line}" stroke-width="2"/><text x="525" y="1270" text-anchor="middle" class="r4t" font-size="52" fill="${P.ink}">${esc(g)}</text><text x="525" y="1318" text-anchor="middle" class="r4b" font-size="30" fill="${P.mute}">the stone of ${esc(GM[m])}</text></svg>` }
V.birth = () => { const mine = myMonth(), m = bm != null ? bm : mine != null ? mine : new Date().getMonth(), [f, alt, fm] = BF[m];
  return `<div class="r4two"><div><section class="panel"><h2>${MON[m]}</h2><p><b>${esc(f)}</b>, or ${esc(alt)}. It stands for ${esc(fm)}.</p><p><b>${esc(G.GEMS[m][1])}</b> is the birthstone, the stone of ${esc(GM[m])}.</p>${mine == null ? '<p class="note">Add your birthday in <a href="#chart">Night, Chart</a> to see your own month first.</p>' : mine === m ? '<p class="note">This is your birth month.</p>' : ''}</section>
  <div class="chips r4months" role="group" aria-label="Month">${MON.map((x, i) => `<button class="chip" data-r4="bm" data-v="${i}" aria-pressed="${i === m}">${x.slice(0, 3)}${i === mine ? ' ★' : ''}</button>`).join('')}</div><p class="note">Pick any month to make a card for a friend’s birthday.</p>
  ${saveRow('birth')}</div><div class="r4poster">${birthCard(m, PAL[pal])}</div></div>` };

/* ================= 4. Art from your days ================= */
const PAL = { day: { bg: '#f3e6cc', paper: '#fdf3e1', ink: '#2b2d4a', mute: '#6a6656', leaf: '#4f6b3a', terra: '#a8322d', gold: '#c09235', line: '#dcc9a0', halo: '#efe0c2', slip: '#fffaf0', moon: '#e9dcc0', dark: '#3a3d5e', art: 1 },
  cloud: { bg: '#f4e4dc', paper: '#fffaf3', ink: '#5b3f47', mute: '#9a7a7c', leaf: '#a9ae94', terra: '#c9787f', gold: '#e8b394', line: '#efd6cc', halo: '#f9e3d8', slip: '#fffaf4', moon: '#fdf0e4', dark: '#cfa7a8', cloud: 1 },
  dusk: { bg: '#151829', paper: '#1d2236', ink: '#f1ead8', mute: '#b6b0c8', leaf: '#9cc28a', terra: '#e08a7a', gold: '#e2bf6c', line: '#3a3f5c', halo: '#262c46', slip: '#272d47', moon: '#f1e7c6', dark: '#0f1120' } };
let pal = 'day', mode = 'day', aDay = null, aMon = null, aYr = null, fontCSS = '', aWk = null, uSeed = 1;
let embed = false;
/* watercolor pieces from Keaton's art sheet. On screen they load from art/; for saving and printing they are inlined so the picture is complete. */
const ART = { bouquet: [445, 465], spray: [400, 550], butterfly: [74, 68] }, artData = {};
const artImg = (k, x, y, w, extra = '') => { const [aw, ah] = ART[k], h = w * ah / aw, href = embed && artData[k] ? artData[k] : `art/${k}.webp`;
  return `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet" ${extra}/>` };
async function loadArt() { await Promise.all(Object.keys(ART).filter(k => !artData[k]).map(async k => { try { const b = await (await fetch(`art/${k}.webp`)).blob(); artData[k] = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b) }) } catch (e) {} })) }
function fontStyle() { return embed ? `<style>.r4t{font-family:Marcellus,Georgia,serif}.r4b{font-family:Barlow,system-ui,sans-serif}.r4s{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:600;font-size:26px}${fontCSS}</style>` : '' }
async function loadFonts() { if (fontCSS) return; const one = async (f, fam, wt) => { const r = await fetch(f); const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return `@font-face{font-family:${fam};font-weight:${wt};src:url(data:font/woff2;base64,${btoa(s)}) format('woff2')}` };
  try { fontCSS = (await Promise.all([one('marcellus-latin-400-normal.woff2', 'Marcellus', 400), one('barlow-latin-400-normal.woff2', 'Barlow', 400), one('barlow-condensed-latin-600-normal.woff2', '"Barlow Condensed"', 600)])).join('') } catch (e) {} }
function rng(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19 } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 } }
function wrapT(s, n, max) { const w = String(s || '').replace(/\s+/g, ' ').trim().split(' '), L = []; let c = '';
  for (const x of w) { if ((c + ' ' + x).trim().length > n) { if (c) L.push(c); c = x } else c = (c + ' ' + x).trim() } if (c) L.push(c);
  if (L.length > max) { L.length = max; L[max - 1] = L[max - 1].replace(/\s*\S*$/, '') + '…' } return L }
const tspans = (L, x, lh) => L.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('');
/* what happened on one day */
function dayInfo(d) { const s = S(), n = night(), day = (s.days || []).find(x => x.d === d) || {}, card = (n.cards || {})[d];
  return { d, card: card != null && G.DECK[card] ? card : null, pages: +day.p || 0, mins: +day.m || 0, note: day.n || '', dream: (n.dreams || {})[d] || '', syn: (n.syn || {})[d] || '',
    done: (s.books || []).filter(b => b.finished === d && G.isRead(b)).map(b => b.title),
    club: (s.club || []).filter(c => c.meet === d).map(c => c.title), jr: (s.journal || []).filter(j => j.d === d), deg: G.moonDeg(new Date(d + 'T21:00')) } }
function moments(I) { const m = [];
  I.done.forEach(t => m.push(['Finished', t])); I.club.forEach(t => m.push(['Book club', t]));
  if (I.pages || I.mins) m.push(['Read', [I.pages ? I.pages + ' pages' : '', I.mins ? Math.round(I.mins) + ' minutes' : ''].filter(Boolean).join(', ')]);
  if (I.syn) I.syn.split(/\n+/).filter(Boolean).forEach(t => m.push(['Synchronicity', t]));
  if (I.dream) m.push(['Dream', I.dream]); I.jr.slice(0, 2).forEach(j => m.push(['Journal', j.t])); if (I.note) m.push(['Diary', I.note]); return m }
const cardBox = (k, x, y, w, P, label = true) => { const h = w * 1.62; return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="${w * .07}" fill="${P.slip}" stroke="${P.gold}" stroke-width="${w * .012}"/><rect x="${w * .05}" y="${w * .05}" width="${w * .9}" height="${h - w * .1}" rx="${w * .05}" fill="none" stroke="${P.line}" stroke-width="${w * .006}"/>${k == null ? '' : `<g transform="translate(${w * .14} ${h * .16}) scale(${w * .0072})" fill="none" stroke="${P.ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${G.DECK[k][2]}"/></g>${label ? `<text x="${w / 2}" y="${h * .86}" text-anchor="middle" class="r4t" font-size="${w * .1}" fill="${P.ink}">${esc(G.DECK[k][0])}</text>` : ''}`}</g>` };
const moonAt = (deg, x, y, r, P) => { const w = Math.cos(deg * Math.PI / 180), wax = deg < 180, rx = Math.abs(w) * r;
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${P.dark}" opacity=".55"/><path d="M0 ${-r}A${r} ${r} 0 0 ${wax ? 1 : 0} 0 ${r}A${rx.toFixed(1)} ${r} 0 0 ${(w > 0) === wax ? 0 : 1} 0 ${-r}Z" fill="${P.moon}"/></g>` };
const sprig = (x, y, s, P, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${P.leaf}"><path d="M0 0C10 -30 10 -70 0 -110" stroke="${P.leaf}" stroke-width="3" fill="none"/>${[-20, -45, -70, -92].map((yy, i) => `<path d="M${i % 2 ? 2 : -2} ${yy}C${i % 2 ? 24 : -24} ${yy - 14} ${i % 2 ? 30 : -30} ${yy - 2} ${i % 2 ? 26 : -26} ${yy + 6}C${i % 2 ? 16 : -16} ${yy + 6} ${i % 2 ? 6 : -6} ${yy + 2} ${i % 2 ? 2 : -2} ${yy}Z" opacity=".85"/>`).join('')}</g>`;
const bloom = (x, y, r, c, P) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="${-r * .55}" rx="${r * .38}" ry="${r * .58}" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="${r * .3}" fill="${P.gold}"/></g>`;
function slip(x, y, w, kind, text, P, rot) { const L = wrapT(text, Math.floor(w / 12.5), 3), h = 58 + L.length * 30;
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect width="${w}" height="${h}" rx="6" fill="${P.slip}" stroke="${P.line}" stroke-width="2"/><rect x="${w / 2 - 34}" y="-10" width="68" height="22" fill="${P.gold}" opacity=".35"/><text x="18" y="38" class="r4s" font-size="20" fill="${kind === 'Synchronicity' ? P.terra : P.mute}" letter-spacing="2">${esc(kind.toUpperCase())}</text><text x="18" y="72" class="r4b" font-size="24" fill="${P.ink}">${tspans(L, 18, 30)}</text></g>` }
const PHASE = deg => ['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'][Math.floor(((deg + 22.5) % 360 + 360) % 360 / 45)];
/* Round 19: the cloud mural (Abbie's note 25): a soft portrait sky of rose, ivory and peach behind the paper */
function mural(P, W, H) { const r = rng('clouds' + W + H), puffs = [];
  for (let i = 0; i < 9; i++) { const cx = 60 + r() * (W - 120), cy = 60 + r() * (H - 120), w = 220 + r() * 320;
    puffs.push(`<g opacity="${(.5 + r() * .4).toFixed(2)}" fill="${[P.slip, P.halo, '#fbe9df', '#f6d9cf'][i % 4]}">${[0, 1, 2, 3].map(j => `<ellipse cx="${(cx + (j - 1.5) * w * .28).toFixed(0)}" cy="${(cy - (j % 2 ? w * .1 : 0)).toFixed(0)}" rx="${(w * (.26 + r() * .12)).toFixed(0)}" ry="${(w * (.16 + r() * .08)).toFixed(0)}"/>`).join('')}</g>`) }
  return `<defs><linearGradient id="r19sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7dcd3"/><stop offset=".45" stop-color="#fbeee4"/><stop offset="1" stop-color="#f3d3c4"/></linearGradient><filter id="r19soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="26"/></filter></defs>
   <rect width="${W}" height="${H}" fill="url(#r19sky)"/><circle cx="${W * .72}" cy="${H * .18}" r="${W * .2}" fill="#fff4e6" opacity=".7" filter="url(#r19soft)"/><g filter="url(#r19soft)">${puffs.join('')}</g>` }
/* the little seedling and flower that sit on every print */
const seedling = (x, y, s, P) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${P.leaf}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0V-26"/><path d="M0 -16C-4 -28 -16 -30 -22 -26C-18 -16 -8 -14 0 -16Z" fill="${P.leaf}" fill-opacity=".45"/><path d="M0 -22C4 -34 16 -36 22 -32C18 -22 8 -20 0 -22Z" fill="${P.leaf}" fill-opacity=".45"/><path d="M-14 0H14"/></g>`;
const blossom = (x, y, s, P) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-24" stroke="${P.leaf}" stroke-width="3" stroke-linecap="round" fill="none"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-9" rx="6" ry="9" transform="translate(0 -30) rotate(${a})" fill="${P.terra}" opacity=".85"/>`).join('')}<circle cy="-30" r="4.5" fill="${P.gold}"/></g>`;
const frame = (P, W, H) => P.cloud
  ? mural(P, W, H) + `<rect x="36" y="36" width="${W - 72}" height="${H - 72}" rx="26" fill="${P.paper}" fill-opacity=".5" stroke="${P.line}" stroke-width="3"/>` + [[70, 140, .9], [W - 92, 300, .7], [66, H * .55, .7], [W - 70, H * .7, .9]].map(([x, y, k], i) => i % 2 ? blossom(x, y, k, P) : seedling(x, y, k, P)).join('')
  : `<rect width="${W}" height="${H}" fill="${P.bg}"/><rect x="36" y="36" width="${W - 72}" height="${H - 72}" rx="26" fill="${P.paper}" stroke="${P.line}" stroke-width="3"/>`;
const foot = (P, W, H) => P ? seedling(W / 2 - 22, H - 52, .8, P) + blossom(W / 2 + 22, H - 50, .8, P) : ''; /* no watermark, only the seedling and the flower */
const tap = d => embed ? '' : ` class="r4tap" data-r4d="${d}" role="button" tabindex="0" aria-label="Open the print for ${esc(d)}"`;
function dayArt(d, P) { const I = dayInfo(d), W = 1200, H = 1500, r = rng(d), M = moments(I), dt = dOf(d);
  let s = frame(P, W, H) + `<text x="${W / 2}" y="150" text-anchor="middle" class="r4s" fill="${P.mute}" letter-spacing="6">${dt.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}</text><text x="${W / 2}" y="240" text-anchor="middle" class="r4t" font-size="84" fill="${P.ink}">${MON[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}</text>`;
  s += moonAt(I.deg, W / 2 - 96, 283, 15, P) + `<text x="${W / 2 - 70}" y="292" class="r4b" font-size="24" fill="${P.mute}">${PHASE(I.deg)}</text>`;
  s += P.art ? artImg('spray', 44, 1080, 250, 'opacity=".9"') + artImg('bouquet', 890, 1150, 270, 'opacity=".92"') + artImg('butterfly', 980, 96, 70) : sprig(150, 1360, 1.5, P, -14) + sprig(1060, 1380, 1.3, P, 18) + artImg('butterfly', 980, 96, 70);
  if (I.card != null) s += cardBox(I.card, 410, 345, 380, P) + `<text x="${W / 2}" y="1000" text-anchor="middle" class="r4b" font-size="26" fill="${P.mute}">${tspans(wrapT(G.DECK[I.card][1], 52, 2), W / 2, 34)}</text>`;
  else s += `<circle cx="${W / 2}" cy="620" r="230" fill="${P.halo}"/>` + moonAt(I.deg, W / 2, 620, 170, P) + `<text x="${W / 2}" y="930" text-anchor="middle" class="r4t" font-size="40" fill="${P.ink}">${PHASE(I.deg)}</text>`;
  const spots = [[90, 1080], [640, 1080], [90, 330], [850, 330], [90, 700], [850, 700]], wid = [470, 470, 280, 270, 280, 270];
  M.slice(0, 6).forEach(([k, t], i) => { s += slip(spots[i][0], spots[i][1] + r() * 20, wid[i], k, t, P, (r() - .5) * 7) });
  if (!M.length) s += `<text x="${W / 2}" y="1160" text-anchor="middle" class="r4b" font-size="28" fill="${P.mute}">A quiet day. Add a synchronicity, a dream or some pages, and they’ll land here.</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Art for ${esc(d)}">${fontStyle()}${s}${foot(P, W, H)}</svg>` }
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
const topCard = L => { const c = {}; L.forEach(I => { if (I.card != null) c[I.card] = (c[I.card] || 0) + 1 }); const b = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return b ? +b[0] : null };
function monthArt(y, m, P) { const W = 1200, H = 1500, n = daysIn(y, m), first = new Date(y, m, 1).getDay(), L = Array.from({ length: n }, (_, i) => dayInfo(iso(new Date(y, m, i + 1)))), r = rng(y + '-' + m), tw = 146, th = 118, x0 = 89, y0 = 300, mx = Math.max(1, ...L.map(I => I.pages));
  let s = frame(P, W, H) + `<text x="${W / 2}" y="160" text-anchor="middle" class="r4s" fill="${P.mute}" letter-spacing="6">${y}</text><text x="${W / 2}" y="250" text-anchor="middle" class="r4t" font-size="96" fill="${P.ink}">${MON[m]}</text>` + artImg('butterfly', 960, 120, 76);
  ['S','M','T','W','T','F','S'].forEach((c, i) => s += `<text x="${x0 + i * (tw + 6) + tw / 2}" y="${y0 - 14}" text-anchor="middle" class="r4s" font-size="20" fill="${P.mute}">${c}</text>`);
  L.forEach((I, i) => { const p = first + i, x = x0 + (p % 7) * (tw + 6), yy = y0 + Math.floor(p / 7) * (th + 6), busy = I.pages || I.done.length || I.syn || I.card != null;
    s += `<g transform="translate(${x} ${yy})"${tap(I.d)}><rect width="${tw}" height="${th}" rx="12" fill="${busy ? P.slip : P.paper}" stroke="${P.line}" stroke-width="1.5"/><text x="12" y="28" class="r4b" font-size="20" fill="${P.mute}">${i + 1}</text>`;
    if (I.pages) s += `<rect x="${tw - 16}" y="${th - 10 - 80 * I.pages / mx}" width="6" height="${80 * I.pages / mx}" rx="3" fill="${P.leaf}" opacity=".7"/>`;
    if (I.card != null) s += `<g transform="translate(${tw / 2 - 30} ${th / 2 - 34}) scale(.6)" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${G.DECK[I.card][2]}"/></g>`;
    else s += moonAt(I.deg, tw / 2, th / 2 + 6, 18, P);
    I.done.slice(0, 3).forEach((_, j) => s += bloom(22 + j * 22, th - 20, 11, P.terra, P));
    if (I.syn) s += `<path d="M${tw - 26} 16l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="${P.gold}"/>`;
    s += '</g>' });
  const rows = Math.ceil((first + n) / 7), by = y0 + rows * (th + 6) + 30, tc = topCard(L), M = []; L.forEach(I => moments(I).filter(([k]) => k === 'Synchronicity' || k === 'Finished' || k === 'Book club').forEach(x => M.push([x[0], x[1]])));
  const cw = rows >= 6 ? 150 : 180; if (tc != null) s += cardBox(tc, 1110 - cw, by, cw, P) + `<text x="${1110 - cw / 2}" y="${by + cw * 1.62 + 26}" text-anchor="middle" class="r4s" font-size="18" fill="${P.mute}" letter-spacing="2">CARD OF THE MONTH</text>`;
  const sw = tc != null ? 820 : 1030, per = M.length > 2 ? 3 : Math.max(1, M.length), w = (sw - 20 * (per - 1)) / per;
  M.slice(0, rows >= 6 ? per : 6).forEach(([k, t], i) => s += slip(x0 + (i % per) * (w + 20), by + 10 + Math.floor(i / per) * 150 + r() * 10, w, k, t, P, (r() - .5) * 6));
  if (!M.length && tc == null) s += `<text x="${W / 2}" y="${by + 90}" text-anchor="middle" class="r4b" font-size="28" fill="${P.mute}">Finished books, club nights and synchronicities gather here.</text>`;
  const tot = L.reduce((a, I) => a + I.pages, 0), bks = L.reduce((a, I) => a + I.done.length, 0);
  s += `<text x="${W / 2}" y="${H - 108}" text-anchor="middle" class="r4b" font-size="24" fill="${P.ink}">${[bks ? bks + (bks === 1 ? ' book finished' : ' books finished') : '', tot ? tot.toLocaleString() + ' pages' : '', L.filter(I => I.card != null).length ? L.filter(I => I.card != null).length + ' cards drawn' : ''].filter(Boolean).join('  ·  ')}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Collage for ${MON[m]} ${y}">${fontStyle()}${s}${foot(P, W, H)}</svg>` }
/* Round 19: a week collage (Abbie's note 24) */
const weekOf = d => { const t = dOf(d); t.setDate(t.getDate() - t.getDay()); return iso(t) };
const addD = (d, n) => { const t = dOf(d); t.setDate(t.getDate() + n); return iso(t) };
const shortD = d => { const t = dOf(d); return `${MON[t.getMonth()].slice(0, 3)} ${t.getDate()}` };
function weekArt(w, P) { const W = 1200, H = 1500, L = Array.from({ length: 7 }, (_, i) => dayInfo(addD(w, i))), r = rng('w' + w), tw = 500, th = 242, x0 = 90, y0 = 300, mx = Math.max(1, ...L.map(I => I.pages)), end = dOf(addD(w, 6));
  let s = frame(P, W, H) + `<text x="${W / 2}" y="150" text-anchor="middle" class="r4s" fill="${P.mute}" letter-spacing="6">A WEEK IN THE GARDEN</text><text x="${W / 2}" y="240" text-anchor="middle" class="r4t" font-size="70" fill="${P.ink}">${shortD(w)} to ${shortD(addD(w, 6))}, ${end.getFullYear()}</text>` + artImg('butterfly', 990, 96, 66);
  L.forEach((I, i) => { const x = x0 + (i % 2) * (tw + 20), yy = y0 + Math.floor(i / 2) * (th + 16), dt = dOf(I.d), M = moments(I).filter(([k]) => k !== 'Read');
    s += `<g transform="translate(${x} ${yy}) rotate(${((r() - .5) * 1.6).toFixed(2)} ${tw / 2} ${th / 2})"${tap(I.d)}><rect width="${tw}" height="${th}" rx="16" fill="${P.slip}" stroke="${P.line}" stroke-width="2"/>
     <text x="22" y="40" class="r4s" font-size="20" fill="${P.mute}" letter-spacing="3">${dt.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}</text><text x="22" y="82" class="r4t" font-size="38" fill="${P.ink}">${MON[dt.getMonth()]} ${dt.getDate()}</text>`;
    if (I.card != null) s += `<g transform="translate(${tw - 92} 16) scale(.72)" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${G.DECK[I.card][2]}"/></g>`; else s += moonAt(I.deg, tw - 58, 52, 22, P);
    if (I.pages) s += `<rect x="22" y="${th - 26}" width="${(tw - 44) * I.pages / mx}" height="8" rx="4" fill="${P.leaf}" opacity=".7"/><text x="22" y="${th - 36}" class="r4b" font-size="18" fill="${P.mute}">${I.pages} pages</text>`;
    I.done.slice(0, 4).forEach((_, j) => s += bloom(tw - 30 - j * 26, th - 34, 11, P.terra, P));
    M.slice(0, 2).forEach(([k, t], j) => s += `<text x="22" y="${118 + j * 46}" class="r4s" font-size="16" fill="${k === 'Synchronicity' ? P.terra : P.mute}" letter-spacing="2">${esc(k.toUpperCase())}</text><text x="22" y="${140 + j * 46}" class="r4b" font-size="21" fill="${P.ink}">${esc(clip(t, 40))}</text>`);
    if (!M.length && !I.pages) s += `<text x="22" y="132" class="r4b" font-size="20" fill="${P.mute}">A quiet day</text>`;
    s += '</g>' });
  { const x = x0 + tw + 20, yy = y0 + 3 * (th + 16), tc = topCard(L), bks = L.reduce((a, I) => a + I.done.length, 0), pg = L.reduce((a, I) => a + I.pages, 0), syn = L.filter(I => I.syn).length;
    s += `<g transform="translate(${x} ${yy})"><rect width="${tw}" height="${th}" rx="16" fill="${P.halo}" stroke="${P.gold}" stroke-width="2"/><text x="22" y="44" class="r4s" font-size="20" fill="${P.mute}" letter-spacing="3">THE WEEK</text>
     <text x="22" y="92" class="r4b" font-size="24" fill="${P.ink}">${bks} ${bks === 1 ? 'book' : 'books'} finished</text><text x="22" y="128" class="r4b" font-size="24" fill="${P.ink}">${pg.toLocaleString()} pages</text><text x="22" y="164" class="r4b" font-size="24" fill="${P.ink}">${syn} ${syn === 1 ? 'day' : 'days'} with a little sign</text>
     ${tc != null ? cardBox(tc, tw - 132, 26, 108, P, false) + `<text x="${tw - 78}" y="${th - 22}" text-anchor="middle" class="r4s" font-size="15" fill="${P.mute}" letter-spacing="2">CARD OF THE WEEK</text>` : ''}</g>` }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Collage for the week of ${esc(w)}">${fontStyle()}${s}${foot(P, W, H)}</svg>` }
/* Round 19: the universe picks twelve keepsake days (Abbie's note 24), with a playful numerology note */
function keepDays() { const s = S(), n = night(), set = new Set();
  (s.days || []).forEach(x => { if (+x.p || +x.m || x.n) set.add(x.d) }); Object.keys(n.dreams || {}).forEach(d => set.add(d)); Object.keys(n.syn || {}).forEach(d => set.add(d)); Object.keys(n.cards || {}).forEach(d => set.add(d));
  (s.journal || []).forEach(j => j.d && set.add(j.d)); (s.books || []).forEach(b => { if (G.isRead(b) && /^\d{4}-\d\d-\d\d$/.test(b.finished || '')) set.add(b.finished) }); (s.club || []).forEach(c => c.meet && set.add(c.meet));
  const T = G.todayISO(); return [...set].filter(d => /^\d{4}-\d\d-\d\d$/.test(d) && d <= T).sort() }
const uDays = seed => { const L = keepDays(), r = rng('u' + seed), a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a.slice(0, 12).sort() };
const NUM = { 0: ['the open circle', 'Everything is still possible. The first theme is waiting to be noticed.'], 1: ['beginnings', 'A new chapter is asking to be started, and you get to go first.'], 2: ['partnership', 'Balance and quiet company. Something wants to be shared with someone.'],
  3: ['joy and expression', 'Play, color and talk. Say the lovely thing out loud.'], 4: ['roots', 'Steady ground. The habits you’re building are holding you up.'], 5: ['change', 'Curiosity and a little adventure. Try the book you wouldn’t usually pick.'],
  6: ['home and care', 'Tending, nesting and love. Let your reading corner hold you.'], 7: ['inner wisdom', 'Solitude and deep questions. The answer is in the margins.'], 8: ['abundance', 'Things are growing on their own. Notice how much you already have.'],
  9: ['completion', 'A circle closing gently. Something can be finished and let go.'], 11: ['intuition', 'A master number. Your hunches are louder than usual, so listen.'], 22: ['the master builder', 'A master number. Big dreams with real roots under them.'], 33: ['the master teacher', 'A master number. What you love is meant to be shared.'] };
const reduceN = n => { const steps = [n]; while (n > 9 && n !== 11 && n !== 22 && n !== 33) { n = String(n).split('').reduce((a, c) => a + +c, 0); steps.push(n) } return [n, steps] };
function uniArt(seed, P) { const W = 1200, H = 1500, D = uDays(seed), r = rng('ua' + seed), tw = 320, th = 196, x0 = 80, y0 = 290, all = keepDays(), themes = all.reduce((a, d) => a + moments(dayInfo(d)).length, 0), [nn, steps] = reduceN(themes), [nm, msg] = NUM[nn];
  let s = frame(P, W, H) + `<text x="${W / 2}" y="150" text-anchor="middle" class="r4s" fill="${P.mute}" letter-spacing="6">CHOSEN BY THE UNIVERSE</text><text x="${W / 2}" y="240" text-anchor="middle" class="r4t" font-size="80" fill="${P.ink}">${D.length === 12 ? 'Twelve' : D.length || 'No'} keepsake ${D.length === 1 ? 'day' : 'days'}</text>` + artImg('butterfly', 990, 96, 66);
  D.forEach((d, i) => { const I = dayInfo(d), x = x0 + (i % 3) * (tw + 20), yy = y0 + Math.floor(i / 3) * (th + 16), M = moments(I), top = M.find(([k]) => k === 'Synchronicity') || M.find(([k]) => k !== 'Read') || M[0], dt = dOf(d);
    s += `<g transform="translate(${x} ${yy}) rotate(${((r() - .5) * 2.4).toFixed(2)} ${tw / 2} ${th / 2})"${tap(d)}><rect width="${tw}" height="${th}" rx="16" fill="${P.slip}" stroke="${P.line}" stroke-width="2"/><text x="20" y="42" class="r4t" font-size="30" fill="${P.ink}">${MON[dt.getMonth()].slice(0, 3)} ${dt.getDate()}</text><text x="20" y="70" class="r4b" font-size="18" fill="${P.mute}">${dt.getFullYear()}</text>`;
    s += I.card != null ? `<g transform="translate(${tw - 78} 14) scale(.62)" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${G.DECK[I.card][2]}"/></g>` : moonAt(I.deg, tw - 48, 46, 20, P);
    if (top) s += `<text x="20" y="${th - 74}" class="r4s" font-size="15" fill="${top[0] === 'Synchronicity' ? P.terra : P.mute}" letter-spacing="2">${esc(top[0].toUpperCase())}</text><text x="20" y="${th - 46}" class="r4b" font-size="19" fill="${P.ink}">${tspans(wrapT(top[1], 28, 2), 20, 24)}</text>`;
    s += '</g>' });
  if (!D.length) s += `<text x="${W / 2}" y="700" text-anchor="middle" class="r4b" font-size="28" fill="${P.mute}">Log a day, a dream or a little sign, and the universe will have something to choose from.</text>`;
  const by = 1150; s += `<g transform="translate(90 ${by})"><rect width="1020" height="210" rx="20" fill="${P.halo}" stroke="${P.gold}" stroke-width="2"/><text x="40" y="58" class="r4s" font-size="20" fill="${P.mute}" letter-spacing="3">${themes.toLocaleString()} ${themes === 1 ? 'THEME' : 'THEMES'} LOGGED${steps.length > 1 ? '  ·  ' + steps.join(' → ') : ''}</text>
   <text x="40" y="112" class="r4t" font-size="44" fill="${P.ink}">${nn}, ${esc(nm)}</text><text x="40" y="160" class="r4b" font-size="24" fill="${P.ink}">${tspans(wrapT(msg, 76, 2), 40, 30)}</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Twelve keepsake days chosen at random">${fontStyle()}${s}${foot(P, W, H)}</svg>` }
function yearArt(y, P) { const W = 1200, H = 1500, r = rng('y' + y), tw = 320, th = 250, x0 = 80, y0 = 290, bm2 = myMonth();
  let s = frame(P, W, H) + `<text x="${W / 2}" y="160" text-anchor="middle" class="r4s" fill="${P.mute}" letter-spacing="6">A YEAR IN THE GARDEN</text><text x="${W / 2}" y="250" text-anchor="middle" class="r4t" font-size="100" fill="${P.ink}">${y}</text>` + artImg('butterfly', 960, 120, 76), tb = 0, tp = 0, tcd = 0;
  for (let m = 0; m < 12; m++) { const L = Array.from({ length: daysIn(y, m) }, (_, i) => dayInfo(iso(new Date(y, m, i + 1)))), x = x0 + (m % 3) * (tw + 20), yy = y0 + Math.floor(m / 3) * (th + 16), tc = topCard(L), bks = L.flatMap(I => I.done), pg = L.reduce((a, I) => a + I.pages, 0), syn = L.find(I => I.syn);
    tb += bks.length; tp += pg; tcd += L.filter(I => I.card != null).length;
    s += `<g transform="translate(${x} ${yy}) rotate(${((r() - .5) * 2.4).toFixed(2)} ${tw / 2} ${th / 2})"><rect width="${tw}" height="${th}" rx="16" fill="${P.slip}" stroke="${P.line}" stroke-width="2"/><text x="20" y="44" class="r4t" font-size="34" fill="${P.ink}">${MON[m]}</text>${m === bm2 ? flowerSVG(m, tw - 34, th - 74, .3) : ''}`;
    if (tc != null) s += `<g transform="translate(${tw - 84} 18) scale(.7)" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".85"><path d="${G.DECK[tc][2]}"/></g>`;
    bks.slice(0, 8).forEach((_, j) => s += bloom(30 + (j % 4) * 34, 92 + Math.floor(j / 4) * 34, 13, j % 2 ? P.terra : P.gold, P));
    if (bks.length > 8) s += `<text x="168" y="${130}" class="r4b" font-size="20" fill="${P.mute}">+${bks.length - 8}</text>`;
    s += `<text x="20" y="${th - 64}" class="r4b" font-size="20" fill="${P.mute}">${bks.length ? bks.length + (bks.length === 1 ? ' book' : ' books') : 'No books yet'}${pg ? ' · ' + pg.toLocaleString() + ' pages' : ''}</text>`;
    if (syn) s += `<text x="20" y="${th - 30}" class="r4b" font-size="19" fill="${P.terra}">${esc(clip(syn.syn.split('\n')[0], 26))}</text>`;
    s += '</g>' }
  s += `<text x="${W / 2}" y="${H - 108}" text-anchor="middle" class="r4b" font-size="24" fill="${P.ink}">${tb} ${tb === 1 ? 'book' : 'books'}  ·  ${tp.toLocaleString()} pages  ·  ${tcd} cards drawn</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Collage for ${y}">${fontStyle()}${s}${foot(P, W, H)}</svg>` }
const saveRow = k => `<div class="chips r4pal" role="group" aria-label="Colours"><button class="chip" data-r4="pal" data-v="day" aria-pressed="${pal === 'day'}">Cream paper</button><button class="chip" data-r4="pal" data-v="dusk" aria-pressed="${pal === 'dusk'}">Purple-martin dusk</button><button class="chip" data-r4="pal" data-v="cloud" aria-pressed="${pal === 'cloud'}">Cloud mural</button></div><div class="r4acts"><button class="btn p" data-r4="png" data-v="${k}">Save picture</button><button class="btn" data-r4="print" data-v="${k}">Print</button>${k === 'art' ? `<button class="btn" data-r4="hang">Hang on the gallery wall</button>` : ''}</div><p class="note" id="r4sm" role="status">${k === 'birth' ? 'Saves a large picture, sharp enough for a 5 by 7 print.' : 'Saves a large picture, sharp enough for an 8 by 10 print.'}</p>`;
function artSVG(k) { const P = PAL[pal]; if (k === 'birth') { const mine = myMonth(); return birthCard(bm != null ? bm : mine != null ? mine : new Date().getMonth(), P) }
  return mode === 'day' ? dayArt(aDay, P) : mode === 'week' ? weekArt(aWk, P) : mode === 'uni' ? uniArt(uSeed, P) : mode === 'month' ? monthArt(aYr, aMon, P) : yearArt(aYr, P) }
V.art = () => { const T = G.todayISO(), now = new Date(); if (!aDay) aDay = T; if (!aWk) aWk = weekOf(T); if (aMon == null) aMon = now.getMonth(); if (aYr == null) aYr = now.getFullYear();
  const syn = (night().syn || {})[aDay] || '', yrs = []; for (let y = Math.max(2027, now.getFullYear()); y >= 2026; y--) yrs.push(y);
  const ctl = mode === 'week' ? `<label class="r4f">Any day in the week<input class="in" type="date" id="r4wk" value="${aWk}" max="${T}"></label><p class="note">Seven days on one page, Sunday to Saturday. Tap a day to open its print.</p>`
    : mode === 'uni' ? `<p class="note">Twelve of your keepsake days, picked at random, with a note on the number of themes you’ve logged. Tap a day to open its print.</p><div class="row" style="margin:10px 0 0"><button class="btn" data-r4="shuffle">Ask the universe again</button></div>`
    : mode === 'day' ? `<label class="r4f">Day<input class="in" type="date" id="r4day" value="${aDay}" max="${T}"></label><label class="r4f">Synchronicities and little signs<textarea class="in" id="r4syn" rows="3" placeholder="The word from the book showed up on a sign…">${esc(syn)}</textarea></label><p class="note">One per line. They’re saved to this day and show on the print and in the month and year collages.</p>`
    : `<div class="row r4f">${mode === 'month' ? `<select class="in" id="r4mon" aria-label="Month">${MON.map((x, i) => `<option value="${i}"${i === aMon ? ' selected' : ''}>${x}</option>`).join('')}</select>` : ''}<select class="in" id="r4yr" aria-label="Year">${yrs.map(y => `<option${y === aYr ? ' selected' : ''}>${y}</option>`).join('')}</select></div><p class="note">${mode === 'month' ? 'Each day shows its oracle card or the moon, a bar for pages, a bloom for every book finished, and a star for a synchronicity. Tap a day to open its print.' : 'Each month shows its most drawn card and a bloom for every book finished.'}</p>`;
  return `<div class="r4two"><div><div class="chips r4mode" role="group" aria-label="Kind of art">${[['day', 'Day print'], ['week', 'Week collage'], ['month', 'Month collage'], ['year', 'Year collage'], ['uni', 'The universe picks']].map(([k, n]) => `<button class="chip" data-r4="mode" data-v="${k}" aria-pressed="${mode === k}">${n}</button>`).join('')}</div><section class="panel">${ctl}</section>${saveRow('art')}${wallN() ? `<p class="note"><a href="#wall">See your gallery wall (${wallN()})</a></p>` : ''}</div><div class="r4poster" id="r4art">${artSVG('art')}</div></div>` };
async function toPNG(k) { const m = $('#r4sm'), say = t => { if (m) m.textContent = t }; say('Painting…');
  try { await Promise.all([loadFonts(), loadArt()]); embed = true; let svg; try { svg = artSVG(k) } finally { embed = false } const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode();
    const c = document.createElement('canvas'); c.width = im.naturalWidth * 2; c.height = im.naturalHeight * 2; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const bl = await new Promise(r => c.toBlob(r, 'image/png')), name = k === 'birth' ? `Birth-month-${MON[bm != null ? bm : myMonth() != null ? myMonth() : new Date().getMonth()]}.png` : mode === 'day' ? `Reading-Garden-${aDay}.png` : mode === 'week' ? `Reading-Garden-week-of-${aWk}.png` : mode === 'uni' ? `Reading-Garden-twelve-days.png` : mode === 'month' ? `Reading-Garden-${MON[aMon]}-${aYr}.png` : `Reading-Garden-${aYr}.png`;
    const file = typeof File === 'function' ? new File([bl], name, { type: 'image/png' }) : null;
    if (G.DL) { await G.DL.save({ filename: name, data: bl }); say('Saved.') }
    else if (file && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name.replace(/\.png$/, '').replace(/-/g, ' ') }); say('Ready. Choose “Save Image” to keep it in Photos.') }
    else { const a = document.createElement('a'), u = URL.createObjectURL(bl); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); say('Saved.') } }
  catch (e) { say(e && e.name === 'AbortError' ? '' : 'It wasn’t saved. Try again in a moment.') } }
async function printIt(k) { await Promise.all([loadFonts(), loadArt()]); let p = $('#r4print'); if (!p) { p = document.createElement('div'); p.id = 'r4print'; document.body.append(p) } embed = true; try { p.innerHTML = artSVG(k) } finally { embed = false } document.body.classList.add('r4printing');
  /* iPhone and iPad return from print() before the sheet closes, so clear only on afterprint, or when someone comes back to the page */
  const done = () => { removeEventListener('afterprint', done); removeEventListener('focus', late); document.body.classList.remove('r4printing'); p.innerHTML = '' }, late = () => setTimeout(() => { if (!matchMedia('print').matches) done() }, 800);
  addEventListener('afterprint', done); setTimeout(() => { print(); setTimeout(() => addEventListener('focus', late), 500) }, 60) }
function saveSyn(v) { const s = S(); s.night = s.night || {}; const syn = { ...(s.night.syn || {}) }; v = v.slice(0, 1500); if (v.trim()) syn[aDay] = v; else delete syn[aDay]; s.night.syn = syn; G.save('meta') }
const redrawArt = () => { const a = $('#r4art'); if (a) a.innerHTML = artSVG('art') };

/* ================= 4b. Round 19: the gallery wall ================= */
/* saved prints are kept as a few settings, not pictures, so they stay small and travel with the garden */
const WALL = () => { const s = S(); if (!s.r16 || typeof s.r16 !== 'object') s.r16 = {}; if (!Array.isArray(s.r16.wall)) s.r16.wall = []; return s.r16.wall };
const wallN = () => { const s = S(); return (s.r16 && Array.isArray(s.r16.wall)) ? s.r16.wall.length : 0 };
const specNow = () => ({ id: G.uid(), k: mode, d: aDay, w: aWk, m: aMon, y: aYr, u: uSeed, p: pal, at: Date.now() });
const okSpec = x => x && ['day', 'week', 'month', 'year', 'uni'].includes(x.k) && PAL[x.p];
function specSVG(x) { const was = [mode, aDay, aWk, aMon, aYr, uSeed, pal]; try { mode = x.k; aDay = x.d || G.todayISO(); aWk = x.w || weekOf(aDay); aMon = +x.m || 0; aYr = +x.y || new Date().getFullYear(); uSeed = +x.u || 1; pal = x.p; return artSVG('art') } finally { [mode, aDay, aWk, aMon, aYr, uSeed, pal] = was } }
const specName = x => x.k === 'day' ? (() => { const t = dOf(x.d); return `${MON[t.getMonth()]} ${t.getDate()}, ${t.getFullYear()}` })() : x.k === 'week' ? `The week of ${shortD(x.w || weekOf(x.d || G.todayISO()))}` : x.k === 'month' ? `${MON[+x.m]} ${x.y}` : x.k === 'uni' ? 'Twelve days from the universe' : String(x.y);
let wallDel = '';
V.wall = () => { const L = WALL().filter(okSpec);
  return L.length ? `<p class="note r19-wn">Every print you hang stays up to date as your days fill in. Tap one to open it.</p><div class="r19-wall" role="list">${L.map((x, i) => `<figure class="r19-fr${i % 5 === 0 ? ' big' : ''}" role="listitem" style="--tilt:${((i * 37) % 7 - 3) * .35}deg"><button class="r19-fo" data-r4="wopen" data-x="${esc(x.id)}" aria-label="Open ${esc(specName(x))}"><span class="r19-mat">${specSVG(x)}</span></button><figcaption>${esc(specName(x))}<button class="plainb" data-r4="wdel" data-x="${esc(x.id)}">${wallDel === x.id ? 'Tap again to take it down' : 'Take down'}</button></figcaption></figure>`).join('')}</div>`
    : `<section class="panel"><h2>Your gallery wall is empty</h2><p>Make a print under Keepsake prints, then choose “Hang on the gallery wall”. Day prints, weeks, months, years and the universe’s picks can all hang here in gold frames.</p><div class="row"><a class="btn p" href="#art">Make a print</a></div></section>` };

/* ================= 5. Wiring ================= */
G.TABS.push(['scan', 'Scan a book'], ['art', 'Keepsake prints'], ['birth', 'Birth flowers'], ['wall', 'Gallery wall']);
G.MOREG.splice(1, 0, ['Make something', [['scan', 'Scan a book', 'Add one with the camera'], ['art', 'Keepsake prints', 'Your days as prints and collages'], ['wall', 'Gallery wall', 'Your saved prints, framed in gold'], ['birth', 'Birth flowers', 'A flower and stone for every month']]]);
const t0 = V.tbr; if (t0) V.tbr = (...a) => t0(...a).replace(/(<button class="btn p" data-new="tbr">[^<]*<\/button>)/, '$1<a class="btn r4sb" href="#scan">Scan a book</a>');
document.addEventListener('click', e => { const t = e.target.closest('[data-r4]'); if (!t) { if (e.target.id === 'r4ov') closeScan(); return } const a = t.dataset.r4, v = t.dataset.v;
  if (a === 'cam' || a === 'again') startCam(); else if (a === 'close') closeScan(); else if (a === 'add') addFrom(t.dataset.t);
  else if (a === 'open') { closeScan(); G.openEd(t.dataset.t, t.dataset.id) }
  else if (a === 'mode') { mode = v; G.render() } else if (a === 'pal') { pal = v; G.render() } else if (a === 'bm') { bm = +v; G.render() }
  else if (a === 'png') toPNG(v); else if (a === 'print') printIt(v)
  else if (a === 'shuffle') { uSeed = (uSeed % 9973) + 1 + Math.floor(Math.random() * 50); redrawArt() }
  else if (a === 'hang') { const L = WALL(); if (L.length >= 40) { G.toast('The wall holds 40 prints. Take one down to hang another.'); return } L.unshift(specNow()); G.save('meta'); G.toast('Hung on your gallery wall.'); G.render() }
  else if (a === 'wopen') { const x = WALL().find(y => y.id === t.dataset.x); if (!x) return; mode = x.k; aDay = x.d || aDay; aWk = x.w || aWk; aMon = +x.m; aYr = +x.y; uSeed = +x.u || 1; pal = x.p; location.hash = '#art' }
  else if (a === 'wdel') { if (wallDel !== t.dataset.x) { wallDel = t.dataset.x; G.render(); return } const L = WALL(), i = L.findIndex(y => y.id === t.dataset.x); if (i >= 0) L.splice(i, 1); wallDel = ''; G.save('meta'); G.render() } });
/* Round 19: a day on a collage opens its own print (Abbie's note 23) */
const openDay = el => { const d = el.dataset.r4d; if (!/^\d{4}-\d\d-\d\d$/.test(d)) return; aDay = d; mode = 'day'; G.render(); const p = $('#r4art'); if (p && p.getBoundingClientRect().top < 0) p.scrollIntoView({ block: 'start' }) };
document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-r4d]'); if (g && g.closest('#r4art')) openDay(g) });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.r4d) { e.preventDefault(); openDay(e.target) } });
document.addEventListener('submit', e => { if (e.target.id !== 'r4isbnf') return; e.preventDefault(); const c = cleanISBN($('#r4isbn').value); if (!c) { $('#r4im').textContent = 'That doesn’t look like an ISBN. Check the digits and try again.'; return } lookUp(c) });
document.addEventListener('change', e => { const t = e.target;
  if (t.id === 'r4photo' && t.files[0]) { fromPhoto(t.files[0]); t.value = '' }
  else if (t.id === 'r4day' && t.value) { aDay = t.value > G.todayISO() ? G.todayISO() : t.value; G.render() }
  else if (t.id === 'r4wk' && t.value) { aWk = weekOf(t.value > G.todayISO() ? G.todayISO() : t.value); G.render() }
  else if (t.id === 'r4mon') { aMon = +t.value; redrawArt() } else if (t.id === 'r4yr') { aYr = +t.value; redrawArt() } });
let synT = 0; document.addEventListener('input', e => { if (e.target.id !== 'r4syn') return; const v = e.target.value; clearTimeout(synT); synT = setTimeout(() => { saveSyn(v); redrawArt() }, 500) });
document.addEventListener('focusout', e => { if (e.target.id === 'r4syn') { clearTimeout(synT); saveSyn(e.target.value); redrawArt() } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#r4ov')) closeScan() });
addEventListener('hashchange', closeScan); document.addEventListener('visibilitychange', () => { if (document.hidden && sc.st === 'cam') { closeScan() } });
/* bridge for the keepsakes add-on (round6-keepsakes.js) */
window.RG4 = { svg: async () => { await loadFonts(); if (typeof loadArt === 'function') await loadArt()
 embed = true
 try { return artSVG('art') } finally { embed = false } }, get mode() { return mode }, get day() { return aDay }, get wk() { return aWk }, get uDays() { return uDays(uSeed) }, get mon() { return aMon }, get yr() { return aYr }, get pal() { return pal }, PAL, dayInfo, moments, MON }
if (['scan', 'art', 'birth', 'wall'].includes(location.hash.slice(1)) || location.hash === '#more' || location.hash === '#tbr') G.render();
})();
