/* Reading Garden, Round 21: a cut flower on the desk for each book.
   1. Choose a flower for each book: the 41 heritage plates on the shelf, a live search of
      Biodiversity Heritage Library images on Wikimedia Commons, or the seed list.
      A searched plate (or any plate) gets a square drawn around the bloom you want.
   2. The desk: the flower stands cut, in full bloom, in a small glass jar beside an easel.
      The easel painting starts as a pencil outline and fills with colour as you read.
   3. When the book is read, the bloom is pressed and the painting is saved. Both go into
      Keepsakes, and the Pressed flowers page uses the pressed bloom.
   Data: book.v7 (the flower, as before: 'h:' shelf plates, 'c:' Commons plates, or a seed name),
   book.hf (a Commons plate's details), book.r21 (the crop square and the pressing).
   Pictures are kept on the device (IndexedDB 'rg21') and, when signed in, a copy of each
   finished pair goes to the reader's own journal-files folder. No new SQL. */
(() => {
const G = window.RG; if (!G || !G.V) return;
const V = G.V, esc = G.esc, S = () => G.S;
const $ = s => document.querySelector(s);
const toast = m => { try { G.toast(m) } catch (e) {} };
const route = () => location.hash.slice(1) || 'home';
const R15 = () => G.r15 || {}, R7 = () => G.r7 || {};
const num = x => { const n = parseFloat(x); return isFinite(n) ? n : 0 };
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const sm = t => { t = clamp(t); return t * t * (3 - 2 * t) };
const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } };
const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };
const books = () => (S() && S().books) || [];
const bookBy = id => books().find(b => b.id === id);
const saveBooks = () => G.save('books');
const isRead = b => G.isRead ? G.isRead(b) : (b && (b.status === 'read' || b.status === 'reread'));
const today = () => (G.todayISO ? G.todayISO() : new Date().toISOString().slice(0, 10));
const prettyD = d => { try { return new Date(d + 'T12:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) } catch (e) { return d || '' } };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
const toBlob = (c, t, q) => new Promise(r => c.toBlob(r, t, q));
const okHttps = (u, hosts) => { try { const x = new URL(u); return x.protocol === 'https:' && (!hosts || hosts.includes(x.hostname)) ? x.href : '' } catch (e) { return '' } };

/* ================= pictures kept on this device ================= */
const IDB = (() => {
  let p = null;
  const db = () => p || (p = new Promise((ok, no) => { try { const r = indexedDB.open('rg21', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) } catch (e) { no(e) } }));
  const run = (m, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('img', m), q = f(t.objectStore('img')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error) }));
  return { get: k => run('readonly', s => s.get(k)).catch(() => null), put: (k, v) => run('readwrite', s => s.put(v, k)).catch(() => null), del: k => run('readwrite', s => s.delete(k)).catch(() => null) };
})();

/* ================= the reader's own synced files ================= */
const BUCKET = 'journal-files';
const store = () => window.Cloud && Cloud.files && Cloud.user ? Cloud.files.from(BUCKET) : null;
async function upload(path, blob, type) {
  const s = store(); if (!s || !blob) return false;
  try { const { error } = await s.upload(path, blob, { contentType: type, upsert: true, cacheControl: '31536000' }); return !error } catch (e) { return false }
}
async function download(path) {
  const s = store(); if (!s || !path || !path.startsWith(Cloud.user + '/')) return null;
  try { const { data, error } = await s.download(path); return error ? null : data } catch (e) { return null }
}

/* ================= Commons plates live on the book ================= */
const CM = new Map();
const IMGH = ['upload.wikimedia.org'], PAGEH = ['commons.wikimedia.org'];
function cClean(x, b) {
  if (!x || typeof x !== 'object' || typeof x.v !== 'string' || !x.v.startsWith('c:')) return null;
  const src = okHttps(x.src, IMGH); if (!src) return null;
  const hex = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '';
  return { v: x.v, c: 1, id: x.v, n: String(x.n || 'Heritage flower').slice(0, 60), l: String(x.l || '').slice(0, 60), k: /^[a-z]{2,6}$/.test(x.k || '') ? x.k : 'lis',
    a: hex(x.a) || '#f3dfe3', z: hex(x.z) || '#b0506a', t: false, src, sm: okHttps(x.sm, IMGH) || src, big: okHttps(x.big, IMGH) || src,
    page: okHttps(x.page, PAGEH) || 'https://commons.wikimedia.org/', credit: String(x.credit || 'From the Biodiversity Heritage Library, via Wikimedia Commons.').slice(0, 220),
    lic: String(x.lic || '').slice(0, 40), lu: okHttps(x.lu) || '', ti: String(x.ti || '').slice(0, 160) };
}
function cGet(v) {
  if (CM.has(v)) return CM.get(v);
  const s = S() || {}; for (const b of [...(s.books || []), ...(s.tbr || [])]) { const e = b && b.hf && b.hf.v === v ? cClean(b.hf, b) : null; if (e) { CM.set(v, e); return e } }
  return null;
}
if (G.hf && !G.hf.r21) {
  const get0 = G.hf.get; G.hf.get = v => get0(v) || (typeof v === 'string' && v.startsWith('c:') ? cGet(v) : null); G.hf.r21 = 1;
}
if (G.rhfcredit && !G.rhfcredit.r21) {
  const cr0 = G.rhfcredit;
  G.rhfcredit = h => h && h.c ? `<p class="rhf-cr">${esc(h.credit)} <a href="${esc(h.page)}" target="_blank" rel="noopener">See it on Wikimedia Commons</a>${h.lic ? ` · ${h.lu ? `<a href="${esc(h.lu)}" target="_blank" rel="noopener">${esc(h.lic)}</a>` : esc(h.lic)}` : ''}</p>` : cr0(h);
  G.rhfcredit.r21 = 1;
}

/* ================= what stands on the desk for a book ================= */
const vOf = b => { const f = R15().vFor; return f ? f(b) : (b && b.v7) || '' };
function deskOf(b) {
  const v = vOf(b), h = typeof v === 'string' && /^[hc]:/.test(v) && G.hf ? G.hf.get(v) : null;
  if (h) return { v, kind: 'plate', h, name: h.n, lat: h.l || '', posy: !!h.t, srcs: h.c ? [h.big, h.src] : [h.src.replace(/\.jpg$/, '_b.jpg'), h.src], cross: true };
  const f = R15(), name = f.nameOf ? f.nameOf(v) : v, lat = f.latOf ? f.latOf(v) : '';
  const pl = G.r18 && G.r18.plate ? G.r18.plate(v) : '';
  const art = R7().has && R7().has(v) && R7().slug ? (v === R7().ANIM ? 'art7/bloom-7.jpg' : `art7/v/${R7().slug(v)}.webp`) : '';
  if (pl || art) return { v, kind: 'art', name, lat, srcs: [pl || art], cross: false };
  return { v, kind: 'drawn', name, lat, srcs: [], cross: false };
}
const R21 = b => (b && b.r21 && typeof b.r21 === 'object') ? b.r21 : null;
const cropOf = (b, d) => { const r = R21(b), c = r && r.v === d.v && r.crop; return c && [c.x, c.y, c.s].every(n => typeof n === 'number' && n >= 0 && n <= 1) && c.s > .05 ? c : null };
const dkey = (b, d) => { const c = d.kind === 'plate' ? cropOf(b, d) : null; return `${d.v}|${c ? [c.x, c.y, c.s].map(n => n.toFixed(3)).join(',') : 'all'}` };

/* how far the painting has come: pages, else minutes against the book's length, else a little each sitting */
function progOf(b) {
  if (!b) return 0; if (isRead(b)) return 1;
  const pr = typeof G.prog === 'function' ? G.prog(b) : 0; if (pr > 0) return clamp(pr);
  const h = num(b.hours), R10 = window.RG10;
  if (h > 0 && R10 && R10.tmTotals) { const m = R10.tmTotals().get(b.id) || 0; if (m > 0) return clamp(m / (h * 60), 0, .99) }
  const n = ((S() || {}).sess || []).filter(x => x && x.book === b.id).length; return Math.min(.9, n * .06);
}
const paintedWords = p => p >= 1 ? 'The painting is finished' : p < .01 ? 'An outline sketch so far' : `${Math.round(p * 100)}% painted`;

/* ================= getting the picture ================= */
const IMG = new Map();
function loadImg(u, cross) {
  const k = (cross ? 'c|' : 'n|') + u; if (IMG.has(k)) return IMG.get(k);
  const p = new Promise((ok, no) => { const i = new Image(); if (cross) i.crossOrigin = 'anonymous'; i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => no(Error('load')); i.src = u });
  p.catch(() => IMG.delete(k)); IMG.set(k, p); return p;
}
const readable = im => { try { const c = mk(2, 2); c.getContext('2d').drawImage(im, 0, 0, 2, 2); c.getContext('2d').getImageData(0, 0, 1, 1); return true } catch (e) { return false } };
/* the whole picture, for the crop step; cors says whether its pixels can be painted from */
async function full(d) {
  for (const u of d.srcs) {
    if (d.cross) { try { const im = await loadImg(u, true); if (readable(im)) return { im, w: im.naturalWidth, h: im.naturalHeight, cors: true, u } } catch (e) {} }
    try { const im = await loadImg(u, false); return { im, w: im.naturalWidth, h: im.naturalHeight, cors: !d.cross || readable(im), u } } catch (e) {}
  }
  return null;
}
async function drawnSquare(b, d, n) {
  const f = R15(); if (!f.miniSVG) return null;
  const svg = f.miniSVG({ ...b, v7: d.v }, 120).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/class="[^"]*"/, `width="${n}" height="${n}"`));
  try { await im.decode() } catch (e) { return null }
  const c = mk(n, n), g = c.getContext('2d'); g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, n, n);
  const r = Math.min(n / im.width, n / im.height) * .92; g.drawImage(im, (n - im.width * r) / 2, (n - im.height * r) / 2, im.width * r, im.height * r); return c;
}
function squareFrom(src, crop, n) {
  const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, m = Math.min(w, h);
  const c0 = crop || { x: (w - m) / 2 / w, y: (h - m) / 2 / h, s: 1 };
  const s = c0.s * m, x = clamp(c0.x * w, 0, w - s), y = clamp(c0.y * h, 0, h - s);
  const c = mk(n, n), g = c.getContext('2d'); g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, s, s, 0, 0, n, n); return c;
}
const blobImg = async bl => { const u = URL.createObjectURL(bl); try { const im = new Image(); im.src = u; await im.decode(); return im } finally { setTimeout(() => URL.revokeObjectURL(u), 4000) } };
/* the square around the bloom, 720 pixels, kept on the device */
async function square(b, d) {
  const k = dkey(b, d), kept = await IDB.get('pl:' + b.id);
  if (kept && kept.k === k && kept.blob) { try { const im = await blobImg(kept.blob); const c = mk(720, 720); c.getContext('2d').drawImage(im, 0, 0, 720, 720); return { c } } catch (e) {} }
  /* a finished book can come back from the reader's synced files on a new device */
  const r = R21(b); if (r && r.done && r.done.p && r.done.p.pl && r.done.k === k) { const bl = await download(r.done.p.pl); if (bl) { IDB.put('pl:' + b.id, { k, blob: bl }); const im = await blobImg(bl); const c = mk(720, 720); c.getContext('2d').drawImage(im, 0, 0, 720, 720); return { c } } }
  let c = null;
  if (d.kind === 'drawn') c = await drawnSquare(b, d, 720);
  else { const f = await full(d); if (!f) return null; if (!f.cors) return { web: f }; c = squareFrom(f.im, d.kind === 'plate' ? cropOf(b, d) : null, 720) }
  if (!c) return null;
  try { c.getContext('2d').getImageData(0, 0, 1, 1) } catch (e) { return null }
  toBlob(c, 'image/jpeg', .88).then(bl => bl && IDB.put('pl:' + b.id, { k, blob: bl }));
  return { c };
}

/* ================= cutting the bloom from its paper, and the painting's layers ================= */
function seeded(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000 } }
function noiseField(N, seed) {
  const R = seeded(seed), out = new Float32Array(N * N);
  [[6, .55], [13, .3], [29, .15]].forEach(([g, w]) => {
    const G2 = new Float32Array((g + 1) * (g + 1)).map(() => R());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x / N * g, fy = y / N * g, ix = fx | 0, iy = fy | 0, tx = sm(fx - ix), ty = sm(fy - iy), a = G2[iy * (g + 1) + ix], b2 = G2[iy * (g + 1) + ix + 1], c = G2[(iy + 1) * (g + 1) + ix], d = G2[(iy + 1) * (g + 1) + ix + 1];
      out[y * N + x] += w * ((a + (b2 - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty);
    }
  });
  return out;
}
function blur3(A, N) { const B = new Float32Array(A.length); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < N && Y < N) { s += A[Y * N + X]; n++ } } B[y * N + x] = s / n } return B }
const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
function analyse(sq, seed, posy) {
  const N = 360, c = mk(N, N), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(sq, 0, 0, N, N);
  const D = g.getImageData(0, 0, N, N).data, P = N * N;
  /* the paper's colour, from the border */
  const rs = [], gs = [], bs = []; for (let i = 0; i < N; i += 2) [[i, 0], [i, N - 1], [0, i], [N - 1, i], [i, 3], [3, i], [N - 4, i], [i, N - 4]].forEach(([x, y]) => { const o = (y * N + x) * 4; rs.push(D[o]); gs.push(D[o + 1]); bs.push(D[o + 2]) });
  const med = a => { a.sort((x, y) => x - y); return a[a.length >> 1] }, pr = med(rs), pg = med(gs), pb = med(bs);
  const dist = new Float32Array(P); for (let i = 0; i < P; i++) { const o = i * 4; dist[i] = Math.max(Math.abs(D[o] - pr), Math.abs(D[o + 1] - pg), Math.abs(D[o + 2] - pb)) }
  /* lift out the paper that reaches the edge, leaving pale petals inside alone */
  const bg = new Uint8Array(P), Q = new Int32Array(P); let qh = 0, qt = 0;
  const push = i => { if (!bg[i] && dist[i] < 40) { bg[i] = 1; Q[qt++] = i } };
  for (let i = 0; i < N; i++) { push(i); push((N - 1) * N + i); push(i * N); push(i * N + N - 1) }
  while (qh < qt) { const i = Q[qh++], x = i % N; if (x > 0) push(i - 1); if (x < N - 1) push(i + 1); if (i >= N) push(i - N); if (i < P - N) push(i + N) }
  let A = new Float32Array(P); for (let i = 0; i < P; i++) A[i] = bg[i] ? sm((dist[i] - 10) / 30) : 1;
  A = blur3(A, N);
  let cover = 0; for (let i = 0; i < P; i++) cover += A[i]; cover /= P;
  /* nothing came away cleanly (a dark or busy plate): keep a soft round vignette instead */
  if (cover > .93) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x - N / 2, y - N / 2) / (N / 2); A[y * N + x] = 1 - sm((d - .78) / .2) }
  /* where the colour starts: the middle of the bloom */
  let sx = 0, sy = 0, sw = 0, x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = A[y * N + x]; if (a > .5) { sx += x * a; sy += y * a; sw += a; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y } }
  const cx = sw ? sx / sw : N / 2, cy = sw ? sy / sw : N / 2; if (x1 <= x0) { x0 = 0; y0 = 0; x1 = N - 1; y1 = N - 1 }
  const maxd = Math.max(...[[0, 0], [N, 0], [0, N], [N, N]].map(([x, y]) => Math.hypot(x - cx, y - cy)));
  const nz = noiseField(N, seed), M = new Float32Array(P), PN = noiseField(N, seed + 'paper');
  let m0 = 1, m1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, m = .72 * Math.hypot(x - cx, y - cy) / maxd + .28 * nz[i]; M[i] = m; if (m < m0) m0 = m; if (m > m1) m1 = m }
  for (let i = 0; i < P; i++) M[i] = clamp((M[i] - m0) / Math.max(.01, m1 - m0) * .96);
  /* the pencil lines: edges in the plate, plus the outline of the bloom */
  const L = new Float32Array(P); for (let i = 0; i < P; i++) { const o = i * 4; L[i] = (.299 * D[o] + .587 * D[o + 1] + .114 * D[o + 2]) / 255 }
  const SK = new Float32Array(P);
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x, a = L[i - N - 1], b2 = L[i - N], c2 = L[i - N + 1], d = L[i - 1], f = L[i + 1], g2 = L[i + N - 1], h = L[i + N], k = L[i + N + 1];
    const gx = (c2 + 2 * f + k) - (a + 2 * d + g2), gy = (g2 + 2 * h + k) - (a + 2 * b2 + c2), e = clamp((Math.hypot(gx, gy) - .09) / .42);
    const ax = A[i + 1] - A[i - 1], ay = A[i + N] - A[i - N], o2 = clamp(Math.hypot(ax, ay) * 1.6);
    SK[i] = Math.max(e * (.2 + .8 * A[i]), o2) * (.75 + .25 * PN[i]);
  }
  /* its pale and deep colours, for the drawn flower and the garden */
  const sub = []; for (let i = 0; i < P; i += 3) if (A[i] > .85 && !bg[i]) { const o = i * 4, r = D[o], gg = D[o + 1], bb = D[o + 2], mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb); sub.push([r, gg, bb, mx ? (mx - mn) / mx : 0, (mx + mn) / 2, gg > r * 1.08 && gg > bb * 1.05]) }
  const fl = sub.filter(s => !s[5]), pool = fl.length > 40 ? fl : sub; let a = '#f3dfe3', z = '#b0506a';
  if (pool.length > 20) {
    const bySat = pool.slice().sort((p, q) => q[3] - p[3]).slice(0, Math.max(6, pool.length * .12 | 0)), byL = pool.slice().sort((p, q) => q[4] - p[4]).slice(0, Math.max(6, pool.length * .3 | 0));
    const mean = L2 => [0, 1, 2].map(j => L2.reduce((s, p) => s + p[j], 0) / L2.length), zz = mean(bySat), aa = mean(byL).map(v => v + (255 - v) * .4);
    z = hex(...zz); a = hex(...aa);
  }
  /* the cut bloom for the jar, trimmed to its edges */
  const pad = 6, bx = Math.max(0, x0 - pad), by = Math.max(0, y0 - pad), bw = Math.min(N, x1 + pad) - bx, bh = Math.min(N, y1 + pad) - by;
  const cut = mk(bw, bh), cg = cut.getContext('2d'), cd = cg.createImageData(bw, bh), O = cd.data;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = (y + by) * N + x + bx, o = (y * bw + x) * 4, s = i * 4; O[o] = D[s]; O[o + 1] = D[s + 1]; O[o + 2] = D[s + 2]; O[o + 3] = Math.round(255 * A[i]) }
  cg.putImageData(cd, 0, 0);
  return { N, D, A, M, SK, PN, a, z, cut, cutURL: cut.toDataURL('image/png'), box: [bx / N, by / N, bw / N, bh / N], posy };
}

/* the painting at a point in the book */
function paint(an, p, cv) {
  const N = an.N; cv = cv || mk(N, N); if (cv.width !== N) { cv.width = N; cv.height = N }
  const g = cv.getContext('2d'), out = g.createImageData(N, N), O = out.data, { D, A, M, SK, PN } = an, done = p >= 1, k = p * 1.18;
  for (let i = 0, P = N * N; i < P; i++) {
    const o = i * 4, n = PN[i], pr = 248 - 9 * n, pg = 242 - 9 * n, pb = 229 - 11 * n;
    const r = done ? 1 : sm((k - M[i]) / .08), edge = done ? 0 : r * (1 - r) * 4, a = A[i] * r, dark = 1 - .14 * edge;
    let R = pr + ((D[o] * .9 + pr * .1) * dark - pr) * a, Gc = pg + ((D[o + 1] * .9 + pg * .1) * dark - pg) * a, B = pb + ((D[o + 2] * .9 + pb * .1) * dark - pb) * a;
    const s = SK[i] * (done ? .18 : 1 - .62 * r) * .8; R = R * (1 - s) + 74 * s; Gc = Gc * (1 - s) + 70 * s; B = B * (1 - s) + 66 * s;
    O[o] = R; O[o + 1] = Gc; O[o + 2] = B; O[o + 3] = 255;
  }
  g.putImageData(out, 0, 0); return cv;
}

/* ================= keeping track of what's been made ================= */
const AN = new Map();      /* desk key -> analysis */
const PT = new Map();      /* desk key + painted amount -> picture */
const WEB = new Map();     /* desk key -> the whole picture, when it can only be shown */
const BUSY = new Map();
const pkey = (k, p) => k + '@' + Math.round(clamp(p) * 200);
function prepare(b) {
  const d = deskOf(b), k = dkey(b, d) + '|' + b.id;
  if (AN.has(k) || WEB.has(k)) return Promise.resolve();
  if (BUSY.has(k)) return BUSY.get(k);
  const p = (async () => {
    const q = await square(b, d);
    if (!q) return;
    if (q.web) { WEB.set(k, q.web); return }
    const an = analyse(q.c, b.id, d.posy); AN.set(k, an);
    if (AN.size > 6) AN.delete(AN.keys().next().value);
    /* a searched plate learns its colours from the picture, so its drawn flower and the garden match */
    if (b.hf && b.hf.v === d.v && (b.hf.a !== an.a || b.hf.z !== an.z) && !b.hf.ac) { b.hf.a = an.a; b.hf.z = an.z; b.hf.ac = 1; CM.delete(d.v); saveBooks() }
  })().finally(() => BUSY.delete(k));
  BUSY.set(k, p); return p;
}
const keyOf = b => dkey(b, deskOf(b)) + '|' + b.id;
function paintingURL(b, p) {
  const k = keyOf(b), an = AN.get(k); if (!an) return '';
  const pk = pkey(k, p); if (PT.has(pk)) return PT.get(pk);
  const u = paint(an, p).toDataURL('image/jpeg', .86); PT.set(pk, u); if (PT.size > 24) PT.delete(PT.keys().next().value); return u;
}

/* ================= little drawings: the jar, the easel, the web fallback ================= */
const JAR = `<svg class="r21-glass" viewBox="0 0 100 110" aria-hidden="true"><defs><linearGradient id="r21gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".22" stop-color="#e6f0ee" stop-opacity=".18"/><stop offset=".8" stop-color="#d6e6e4" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient><clipPath id="r21jc"><path d="M24 14Q22 22 26 30Q14 44 14 70Q14 104 50 106Q86 104 86 70Q86 44 74 30Q78 22 76 14Z"/></clipPath></defs>
<g clip-path="url(#r21jc)"><rect x="0" y="52" width="100" height="60" fill="#cfe3e2" opacity=".45"/><path d="M0 52Q25 49 50 52T100 52" stroke="#fff" stroke-opacity=".7" fill="none" stroke-width="1.4"/><path class="r21-st" d="M50 -4Q49 40 47 74T45 104" stroke="#5f7d4a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path class="r21-st" d="M52 -4Q55 36 58 70T60 102" stroke="#6b8a52" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/></g>
<path d="M24 14Q22 22 26 30Q14 44 14 70Q14 104 50 106Q86 104 86 70Q86 44 74 30Q78 22 76 14Z" fill="url(#r21gl)" stroke="#fff" stroke-opacity=".85" stroke-width="1.6"/><ellipse cx="50" cy="14" rx="26" ry="4.2" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.6"/><path d="M22 46Q19 66 24 88" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const EASEL = `<svg class="r21-legs" viewBox="0 0 100 140" aria-hidden="true"><g stroke="#8a6a46" stroke-width="4" stroke-linecap="round"><path d="M50 2L18 138M50 2L82 138M50 6L56 138"/><path d="M14 98H86" stroke-width="5"/></g><circle cx="50" cy="4" r="3" fill="#6d5236"/></svg>`;
let wid = 0;
function webEasel(f, crop, p) {
  const id = 'r21w' + (++wid), w = f.w, h = f.h, m = Math.min(w, h), c = crop || { x: (w - m) / 2 / w, y: (h - m) / 2 / h, s: 1 };
  const s = c.s * m, x = c.x * w, y = c.y * h, u = esc(f.u), r = p >= 1 ? s * 2 : Math.max(.001, p * 1.15 * s * .72);
  return `<svg class="r21-web" viewBox="${x.toFixed(1)} ${y.toFixed(1)} ${s.toFixed(1)} ${s.toFixed(1)}" aria-hidden="true"><defs>
<filter id="${id}k" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/><feColorMatrix type="matrix" values="0 0 0 0 .29 0 0 0 0 .27 0 0 0 0 .26 4 4 4 0 0"/></filter>
<filter id="${id}d"><feTurbulence type="fractalNoise" baseFrequency="${(3 / s).toFixed(5)}" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${(s * .12).toFixed(1)}"/></filter>
<radialGradient id="${id}g"><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
<mask id="${id}m"><rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#000"/><circle cx="${(x + s / 2).toFixed(1)}" cy="${(y + s / 2).toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${id}g)" filter="url(#${id}d)"/></mask></defs>
<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#f7f1e3"/><image href="${u}" width="${w}" height="${h}" filter="url(#${id}k)" opacity=".8"/><image href="${u}" width="${w}" height="${h}" mask="url(#${id}m)" style="mix-blend-mode:multiply"/></svg>`;
}
function webBloom(f, crop) {
  const w = f.w, h = f.h, m = Math.min(w, h), c = crop || { x: (w - m) / 2 / w, y: (h - m) / 2 / h, s: 1 };
  return `<svg class="r21-bl r21-blw" viewBox="${(c.x * w).toFixed(1)} ${(c.y * h).toFixed(1)} ${(c.s * m).toFixed(1)} ${(c.s * m).toFixed(1)}" aria-hidden="true"><image href="${esc(f.u)}" width="${w}" height="${h}"/></svg>`;
}

/* ================= the desk row in the garden's dock ================= */
function deskRow(b) {
  const d = deskOf(b), k = keyOf(b), an = AN.get(k), web = WEB.get(k), p = progOf(b), crop = d.kind === 'plate' ? cropOf(b, d) : null, card = R21(b) && R21(b).card;
  const bloom = an ? `<img class="r21-bl" alt="" src="${an.cutURL}">` : web ? webBloom(web, crop) : '<span class="r21-bl r21-wait"></span>';
  const pic = an ? `<img alt="" src="${paintingURL(b, p)}">` : web ? webEasel(web, crop, p) : '';
  return `<button class="r21-row" data-r21="desk" data-id="${esc(b.id)}" aria-label="${esc(`On the desk: ${d.name}. ${paintedWords(p)}. Open the desk`)}">
<span class="r21-mj${card ? ' card' : ''}" aria-hidden="true">${bloom}${JAR}</span><span class="r21-me" aria-hidden="true"><span class="r21-mc">${pic}</span></span>
<span class="r21-rt"><b>${esc(d.name)}</b><small>${esc(paintedWords(p))}</small></span></button>`;
}
function dockAfter() {
  const dock = $('#dock'); if (!dock) return; const b = G.gCur && G.gCur(); const old = dock.querySelector('.r21-row');
  if (!b || isRead(b)) { if (old) old.remove(); return }
  const html = deskRow(b), gp = dock.querySelector('.gp');
  if (old && old.dataset.id === b.id && old.dataset.h === String(html.length)) return;
  const t = document.createElement('template'); t.innerHTML = html.trim(); const row = t.content.firstChild; row.dataset.h = String(html.length);
  if (old) old.replaceWith(row); else if (gp) gp.after(row); else dock.append(row);
  const k = keyOf(b); if (!AN.has(k) && !WEB.has(k)) prepare(b).then(() => { if (route() === 'home') dockAfter(); const o = $('#r21ov'); if (o && o.dataset.id === b.id) deskDraw() });
}

/* ================= the desk, opened ================= */
let deskId = '', back = null, anim = false;
function sheet(id, html, label) {
  let o = $('#' + id); if (!o) { if (!back) back = document.activeElement; o = document.createElement('div'); o.id = id; o.className = 'r4ov r21ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.append(o) }
  o.setAttribute('aria-label', label); o.innerHTML = `<div class="r4sheet r21sheet"><button class="r6x" data-r21="close" aria-label="Close">×</button>${html}</div>`; return o;
}
function closeAll() { ['r21ov', 'r21pk', 'r21cr'].forEach(i => { const o = $('#' + i); if (o) o.remove() }); deskId = ''; pk = null; crop = null; if (back && back.isConnected) try { back.focus({ preventScroll: true }) } catch (e) {} back = null }
function closeOne(id) { const o = $('#' + id); if (o) o.remove(); if (id === 'r21pk') pk = null; if (id === 'r21cr') crop = null; if (id === 'r21ov') deskId = ''; if (!$('.r21ov') && back && back.isConnected) { try { back.focus({ preventScroll: true }) } catch (e) {} back = null } }
function openDesk(id) { deskId = id; anim = true; deskDraw(true); const b = bookBy(id); if (b) prepare(b).then(() => { if (deskId === id) deskDraw() }) }
function deskDraw(first) {
  const b = bookBy(deskId); if (!b) return; const d = deskOf(b), k = keyOf(b), an = AN.get(k), web = WEB.get(k), p = progOf(b), r = R21(b) || {}, crop = d.kind === 'plate' ? cropOf(b, d) : null;
  const h = d.h, read = isRead(b), card = !!r.card;
  const bloom = read ? '' : an ? `<img class="r21-bl${d.posy ? ' posy' : ''}" alt="" src="${an.cutURL}">` : web ? webBloom(web, crop) : '<span class="r21-bl r21-wait"></span>';
  const cardPic = an ? `<img alt="" src="${an.cutURL}">` : web ? webBloom(web, crop) : '';
  const pg = num(b.pages) && num(b.curPage) ? ` · page ${esc(b.curPage)} of ${esc(b.pages)}` : '';
  const credit = h ? `${G.rhfcredit ? G.rhfcredit(h) : ''}<p class="note r21-cr2">Cut out, painted and pressed in Reading Garden from the plate.</p>` : d.kind === 'art' ? '<p class="note r21-cr2">Painted for Reading Garden.</p>' : '<p class="note r21-cr2">Drawn in ink and wash for Reading Garden.</p>';
  const o = sheet('r21ov', `<p class="rhf-k">${esc(b.title)}</p><h2 id="r21dt">${read ? 'Pressed and painted' : 'On the desk'}</h2>
<div class="r21-scene${read ? ' done' : ''}"><div class="r21-ez">${EASEL}<div class="r21-cv">${an ? `<canvas class="r21-pc" width="${an.N}" height="${an.N}" aria-hidden="true"></canvas>` : web ? webEasel(web, crop, p) : '<span class="r21-wait"></span>'}</div></div>
<div class="r21-jar${card ? ' card' : ''}">${card && !read ? `<span class="r21-card">${cardPic}</span>` : bloom}${JAR}</div><div class="r21-top"></div></div>
<p class="r21-nm"><b>${esc(d.name)}</b>${d.lat ? ` <i>${esc(d.lat)}</i>` : ''}${d.posy ? ' <span class="pill">A posy</span>' : ''}</p>
<p class="note" aria-live="polite">${esc(paintedWords(p))}${pg}${!an && !web && d.kind !== 'drawn' ? '. The plate is loading, or it can’t be reached just now.' : ''}${web ? '. This plate can only be shown, not painted from, so it stays on screen without being kept.' : ''}</p>
<div class="row r21-act">${read ? '' : '<button class="btn p" data-r21="pick">Change the flower</button>'}${!read && d.kind === 'plate' ? '<button class="btn" data-r21="recrop">Move the square</button>' : ''}${!read && d.kind === 'plate' ? `<button class="btn" data-r21="card">${card ? 'Put it in the jar' : 'Show the plate as a card'}</button>` : ''}${d.v && R15().openPlate ? '<button class="btn" data-r21="plate">See the whole plate</button>' : ''}</div>
${credit}`, 'The desk');
  o.dataset.id = b.id;
  const cv = o.querySelector('.r21-pc');
  if (cv && an) {
    const seenK = 'r21-seen-' + b.id, seen = clamp(num(ls.get(seenK))), to = p;
    const go = anim; anim = false;
    if (!go || still() || Math.abs(to - seen) < .005) paint(an, to, cv);
    else { const t0 = performance.now(), dur = 1400; const step = t => { if (!cv.isConnected) return; const f = clamp((t - t0) / dur), e = 1 - Math.pow(1 - f, 3); paint(an, seen + (to - seen) * e, cv); if (f < 1) setTimeout(() => requestAnimationFrame(step), 40) }; paint(an, seen, cv); requestAnimationFrame(step) }
    ls.set(seenK, String(to));
  }
  if (first) { const f = o.querySelector('.r21-act .btn, .r6x'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30) }
}

/* ================= choosing the flower ================= */
let pk = null, seq = 0;
const CHIPS = [['Rose', 'rose', '#f6d3dc', '#c0405a'], ['Peony', 'leaf', '#f7d6e0', '#c4507a'], ['Camellia', 'rose', '#f8d8dc', '#c03848'], ['Tulip', 'lis', '#f8d8c8', '#d0483a'], ['Iris', 'lav', '#dcdcf4', '#5a4aa8'], ['Poppy', 'cos', '#f8d6c8', '#d03a2a'], ['Dahlia', 'dah', '#f6d6c8', '#c8503a'], ['Orchid', 'lis', '#efd8ef', '#9a4a9a'], ['Magnolia', 'lis', '#f6e8ea', '#c88a9a'], ['Lily', 'lis', '#f8e6d6', '#d0703a'], ['Sweet pea', 'swp', '#f7d3e3', '#c0508a'], ['Violet', 'ivy', '#e6dbf3', '#5d3d8c'], ['Anemone', 'ivy', '#e8dcef', '#7a3a8a'], ['Clematis', 'hell', '#e2def4', '#6a5aa8'], ['Hibiscus', 'cos', '#f8d6d6', '#c8283a'], ['Fuchsia', 'swp', '#f4d0e4', '#a8286a']];
const chipOf = q => CHIPS.find(c => c[0].toLowerCase() === String(q || '').trim().toLowerCase());
function openPicker(id, fresh) {
  const b = bookBy(id); if (!b) return; pk = { id, q: '', res: [], st: '', next: null, fresh: !!fresh }; pkDraw(true);
}
const shelfTile = (h, on) => `<button class="r21-t" data-r21="hpick" data-v="${esc(h.v)}" aria-pressed="${on}" data-q="${esc((h.n + ' ' + (h.l || '')).toLowerCase())}"><img alt="" loading="lazy" decoding="async" src="${esc(h.sm)}" onerror="this.classList.add('off')"><span>${esc(h.n)}</span>${h.t ? '<small>A posy</small>' : ''}</button>`;
function pkDraw(first) {
  if (!pk) return; const b = bookBy(pk.id); if (!b) return; const d = deskOf(b), own = !!b.v7, list = (G.hf && G.hf.list) || [];
  const f = R15(), gv = f.vFor ? f.vFor({ ...b, v7: '' }) : '', gname = gv ? (G.hf && G.hf.get(gv) ? G.hf.get(gv).n : f.nameOf ? f.nameOf(gv) : gv) : '';
  const res = pk.res.map((x, i) => `<button class="r21-t" data-r21="cpick" data-i="${i}"><img alt="" loading="lazy" decoding="async" src="${esc(x.sm)}" onerror="this.classList.add('off')"><span>${esc(x.ti)}</span><small>${esc(x.lic)}</small></button>`).join('');
  const o = sheet('r21pk', `<p class="rhf-k">${esc(b.title)}</p><h2>Choose this book’s flower</h2>
<p class="note">It stands cut in a glass jar on the desk, the easel paints it as you read, and it’s pressed when you finish. Now: <b>${esc(d.name)}</b>${own ? '' : ' (the flower for its genre)'}.</p>
${own && gname ? `<p><button class="btn sm" data-r21="genre">Use the genre flower, ${esc(gname)}</button></p>` : ''}
<form class="r21-sf" data-r21f="1" role="search"><label class="rhf-sl" for="r21q">Search the Biodiversity Heritage Library</label><div class="row"><input class="in" id="r21q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Rose, Camellia japonica, sweet pea…" value="${esc(pk.q)}"><button class="btn p" type="submit">Search</button></div></form>
<div class="r21-chips" role="group" aria-label="Flowers to look for">${CHIPS.map(c => `<button class="r21-chip" data-r21="chip" data-q="${esc(c[0])}" aria-pressed="${pk.q === c[0]}">${esc(c[0])}</button>`).join('')}</div>
<p class="note" aria-live="polite">${esc(pk.st)}</p>
${pk.res.length ? `<div class="r21-tiles">${res}</div>${pk.next != null ? '<p><button class="btn sm" data-r21="more">Show more</button></p>' : ''}<p class="note">From Wikimedia Commons, which holds the library’s scans. Only public domain and freely licensed plates are shown. You’ll draw a square around the bloom next.</p>` : ''}
<h3 class="rhf-sh">On the shelf</h3><p class="note">Heritage plates from the library, cleaned up by rawpixel. The posies are small mixed bouquets.</p>
<div class="r21-tiles" id="r21shelf">${list.map(h => shelfTile(h, h.v === d.v)).join('')}</div>
<details class="r21-sd"><summary>From your seed list (${(R7().SEEDS || []).length})</summary><p class="note">Keaton’s pet-safe varieties, drawn in ink and wash.</p><div class="r21-tiles">${(R7().SEEDS || []).map(n => `<button class="r21-t r21-ts" data-r21="spick" data-v="${esc(n)}" aria-pressed="${n === d.v}" data-q="${esc(n.toLowerCase())}">${R15().thumb ? R15().thumb(n, 70) : ''}<span>${esc(n)}</span></button>`).join('')}</div></details>
${pk.fresh ? `<div class="row r21-act"><button class="btn" data-r21="later">Not now</button><button class="btn sm r6-more" data-r21="noask">Don’t ask when I plant</button></div>` : ''}`, 'Choose this book’s flower');
  shelfFilter();
  if (first) { const x = o.querySelector(matchMedia('(pointer:fine)').matches ? '#r21q' : '.r6x'); if (x) setTimeout(() => x.focus({ preventScroll: true }), 30) }
}
function shelfFilter() {
  const sh = $('#r21shelf'); if (!sh || !pk) return; const w = pk.q.trim().toLowerCase();
  const L = [...sh.children], hit = L.filter(t => !w || t.dataset.q.includes(w));
  L.forEach(t => { t.hidden = hit.length ? !hit.includes(t) : false }); }

/* ---------- the live search ---------- */
const CAT = 'Files from the Biodiversity Heritage Library';
const strip = s => { try { return (new DOMParser().parseFromString(String(s || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim() } catch (e) { return '' } };
function okLic(l) { const s = l.toLowerCase().replace(/[-_]/g, ' '); if (/\bsa\b|\bnc\b|\bnd\b|share ?alike|non ?commercial|no ?deriv/.test(s)) return false; return /public domain|^pd\b|\bcc0\b|\bcc by\b|no restrictions|attribution/.test(s) }
const THUMB = (u, wNow, w) => u.replace(new RegExp('/' + wNow + 'px-'), '/' + w + 'px-');
function cOne(pg, q) {
  const ii = pg && pg.imageinfo && pg.imageinfo[0]; if (!ii) return null; const md = ii.extmetadata || {}, val = k => strip(md[k] && md[k].value);
  const lic = val('LicenseShortName') || val('UsageTerms'); if (!okLic(lic)) return null;
  const url = okHttps(ii.url, IMGH), th = okHttps(ii.thumburl, IMGH); if (!url) return null;
  const w = num(ii.width), hasTh = th && th.includes('/330px-');
  const sm2 = th || url, src = w > 960 && hasTh ? THUMB(th, 330, 960) : url, big = w > 1280 && hasTh ? THUMB(th, 330, 1280) : src;
  const ti = String(pg.title || '').replace(/^File:/, '').replace(/\.[a-z]{3,4}$/i, '').replace(/\s*\(\d{6,}\)\s*$/, '').slice(0, 140);
  const au = val('Artist').slice(0, 80), cr = val('Credit').slice(0, 80);
  const ch = chipOf(q);
  return { v: 'c:' + String(pg.title || '').replace(/^File:/, '').replace(/\s/g, '_').slice(0, 180), ti, sm: sm2, src, big, page: okHttps(ii.descriptionurl, PAGEH) || ('https://commons.wikimedia.org/wiki/' + encodeURIComponent(String(pg.title || '').replace(/\s/g, '_'))),
    lic: lic.slice(0, 40), lu: okHttps(val('LicenseUrl')) || '', w, h: num(ii.height), k: ch ? ch[1] : 'lis', a: ch ? ch[2] : '#f3dfe3', z: ch ? ch[3] : '#b0506a',
    credit: `“${ti}”${au && !/unknown/i.test(au) ? `, by ${au}` : ''}. From the Biodiversity Heritage Library${cr && !/biodiversity heritage/i.test(cr) ? ` (${cr})` : ''}, via Wikimedia Commons.`.slice(0, 220) };
}
async function cSearch(q, off) {
  const u = new URL('https://commons.wikimedia.org/w/api.php');
  Object.entries({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '30', gsroffset: String(off || 0),
    gsrsearch: `incategory:"${CAT}" filetype:bitmap ${q}`, prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '330', iiextmetadatafilter: 'LicenseShortName|LicenseUrl|UsageTerms|Artist|Credit' }).forEach(([k, v]) => u.searchParams.set(k, v));
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 10000);
  try { const r = await fetch(u.href, { signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw Error('http');
    const j = await r.json(), pages = ((j.query && j.query.pages) || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0));
    return { list: pages.map(p => cOne(p, q)).filter(Boolean), next: j.continue && j.continue.gsroffset != null ? j.continue.gsroffset : null } } finally { clearTimeout(t) }
}
async function runSearch(more) {
  if (!pk) return; const q = pk.q.trim(); if (q.length < 2) { pk.res = []; pk.next = null; pk.st = ''; pkDraw(); return }
  if (!navigator.onLine) { pk.st = 'Searching needs a connection. The shelf below works offline.'; pkDraw(); return }
  const my = ++seq; pk.st = more ? 'Finding more…' : `Looking for ${q}…`; if (!more) { pk.res = []; pk.next = null } pkDraw();
  try { const r = await cSearch(q, more ? pk.next : 0); if (!pk || my !== seq) return;
    pk.res = more ? pk.res.concat(r.list) : r.list; pk.next = r.next;
    pk.st = pk.res.length ? `${pk.res.length} plates for ${q}.` : `No free-to-use plates for “${q}”. Try another name, or the Latin name.`; pkDraw();
  } catch (e) { if (!pk || my !== seq) return; pk.st = 'The library didn’t answer just now. The shelf below still works.'; pkDraw() }
}

/* ---------- the square around the bloom ---------- */
let crop = null;
function openCrop(id, item) {
  /* item: a shelf plate {v} or a search result */
  const b = bookBy(id); if (!b) return;
  const h = item.v.startsWith('h:') ? G.hf.get(item.v) : null;
  const srcs = h ? [h.src.replace(/\.jpg$/, '_b.jpg'), h.src] : [item.big, item.src];
  const r = R21(b), old = r && r.v === item.v && r.crop;
  crop = { id, item, h, srcs, f: null, c: old ? { ...old } : null, n: h ? h.n : (item.n || (pk && pk.q ? pk.q.trim().replace(/^./, m => m.toUpperCase()) : '')), l: h ? (h.l || '') : (item.l || '') };
  cropDraw(); full({ srcs, cross: true }).then(f => { if (!crop || crop.id !== id) return; if (!f) { crop.err = 1; cropDraw(); return } crop.f = f; if (!crop.c) { const m = Math.min(f.w, f.h), s = .86; crop.c = { x: (f.w - m * s) / 2 / f.w, y: (f.h - m * s) / 2 / f.h, s } } cropDraw() });
}
function cropDraw() {
  if (!crop) return; const f = crop.f, c = crop.c, isC = !crop.h;
  const o = sheet('r21cr', `<h2>Frame the bloom</h2><p class="note">Drag the square onto the flower you want in the jar. Pull its corner, or use the size slider, to fit it. Everything outside the square is left on the plate.</p>
<div class="r21-crop" id="r21crop"${f ? ` style="aspect-ratio:${f.w}/${f.h};width:min(100%,calc(60vh * ${(f.w / f.h).toFixed(4)}))"` : ''}>${f ? `<div class="r21-sq" id="r21sq" tabindex="0" role="group" aria-label="The square around the bloom. Use the arrow keys to move it."><span class="r21-hd" data-r21h="1" aria-hidden="true"></span></div>` : `<p class="note">${crop.err ? 'This plate couldn’t be opened just now. Try another, or try again later.' : 'Opening the plate…'}</p>`}</div>
${f ? `<label class="rhf-sl" for="r21cs">Size of the square</label><input id="r21cs" type="range" min="15" max="100" value="${Math.round(c.s * 100)}">` : ''}
${isC ? `<div class="f"><label for="r21nm">Its name</label><input class="in" id="r21nm" maxlength="60" value="${esc(crop.n)}" placeholder="Camellia"></div><div class="f"><label for="r21lt">Latin name, if you know it</label><input class="in" id="r21lt" maxlength="60" value="${esc(crop.l)}" placeholder="Camellia japonica"></div><p class="note">${esc(crop.item.credit)} ${esc(crop.item.lic)}.</p>` : ''}
${f && !f.cors ? '<p class="note">This plate can be shown but not painted from on this device, so the easel will use a simpler wash.</p>' : ''}
<div class="row r21-act"><button class="btn p" data-r21="usecrop"${f ? '' : ' disabled'}>Put it on the desk</button><button class="btn" data-r21="wholeplate"${f ? '' : ' disabled'}>Use the whole plate</button></div>`, 'Frame the bloom');
  if (f) { const box = o.querySelector('#r21crop'); f.im.className = 'r21-ci'; f.im.alt = ''; box.prepend(f.im); place() }
}
function place() {
  const sq = $('#r21sq'); if (!sq || !crop || !crop.f) return; const { w, h } = crop.f, m = Math.min(w, h), c = crop.c;
  c.s = clamp(c.s, .12, 1); c.x = clamp(c.x, 0, Math.max(0, 1 - c.s * m / w)); c.y = clamp(c.y, 0, Math.max(0, 1 - c.s * m / h));
  sq.style.left = c.x * 100 + '%'; sq.style.top = c.y * 100 + '%'; sq.style.width = c.s * m / w * 100 + '%'; sq.style.height = c.s * m / h * 100 + '%';
  const r = $('#r21cs'); if (r && document.activeElement !== r) r.value = Math.round(c.s * 100);
}
let drag = null;
document.addEventListener('pointerdown', e => {
  const sq = e.target.closest('#r21sq'); if (!sq || !crop || !crop.f) return; e.preventDefault();
  const box = $('#r21crop').getBoundingClientRect(); drag = { h: !!e.target.closest('[data-r21h]'), x: e.clientX, y: e.clientY, c: { ...crop.c }, bw: box.width, bh: box.height }; try { sq.setPointerCapture(e.pointerId) } catch (er) {}
});
document.addEventListener('pointermove', e => {
  if (!drag || !crop || !crop.f) return; const { w, h } = crop.f, m = Math.min(w, h), dx = (e.clientX - drag.x) / drag.bw, dy = (e.clientY - drag.y) / drag.bh;
  if (drag.h) { const ds = Math.max(dx * w, dy * h) / m; crop.c.s = drag.c.s + ds } else { crop.c.x = drag.c.x + dx; crop.c.y = drag.c.y + dy } place();
});
const endDrag = () => { drag = null }; document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);
document.addEventListener('keydown', e => {
  if (e.target.id !== 'r21sq' || !crop || !crop.c) return; const st = e.shiftKey ? .05 : .01, M2 = { ArrowLeft: ['x', -st], ArrowRight: ['x', st], ArrowUp: ['y', -st], ArrowDown: ['y', st], '+': ['s', st], '=': ['s', st], '-': ['s', -st] }[e.key];
  if (!M2) return; e.preventDefault(); crop.c[M2[0]] += M2[1]; place();
});
document.addEventListener('input', e => {
  if (e.target.id === 'r21cs' && crop && crop.c) { const c = crop.c, cx = c.x + 0, s0 = c.s; c.s = num(e.target.value) / 100; const { w, h } = crop.f, m = Math.min(w, h); c.x = cx - (c.s - s0) * m / w / 2; c.y -= (c.s - s0) * m / h / 2; place() }
  else if (e.target.id === 'r21nm' && crop) crop.n = e.target.value;
  else if (e.target.id === 'r21lt' && crop) crop.l = e.target.value;
  else if (e.target.id === 'r21q' && pk) { pk.q = e.target.value; shelfFilter() }
});
function forget(b) { IDB.del('pl:' + b.id); [...AN.keys()].filter(k => k.endsWith('|' + b.id)).forEach(k => AN.delete(k)); [...WEB.keys()].filter(k => k.endsWith('|' + b.id)).forEach(k => WEB.delete(k)) }
function useCrop(whole) {
  if (!crop || !crop.f) return; const b = bookBy(crop.id); if (!b) return; const it = crop.item, f = crop.f;
  if (!crop.h) {
    const n = String(crop.n || '').trim() || 'Heritage flower';
    b.hf = { v: it.v, n: n.slice(0, 60), l: String(crop.l || '').trim().slice(0, 60), k: it.k, a: it.a, z: it.z, src: it.src, sm: it.sm, big: it.big, page: it.page, credit: it.credit, lic: it.lic, lu: it.lu, ti: it.ti };
    CM.delete(it.v);
  }
  b.v7 = it.v;
  const m = Math.min(f.w, f.h), c = whole ? { x: (f.w - m) / 2 / f.w, y: (f.h - m) / 2 / f.h, s: 1 } : crop.c;
  const r = R21(b) || {}; b.r21 = { ...r, v: it.v, crop: { x: +c.x.toFixed(4), y: +c.y.toFixed(4), s: +c.s.toFixed(4) }, nw: f.w, nh: f.h, at: r.at || Date.now() }; delete b.r21.card;
  forget(b); saveBooks(); const id = b.id, name = crop.h ? crop.h.n : b.hf.n;
  closeOne('r21cr'); closeOne('r21pk'); G.render(); toast(`${name} is on the desk for ${b.title}.`);
  if ($('#r21ov')) deskDraw(); else openDesk(id);
}
function pickSeedOrGenre(b, v) {
  if (v) b.v7 = v; else delete b.v7;
  const r = R21(b); if (r) { delete r.crop; delete r.card; r.v = vOf(b) } forget(b); saveBooks(); G.render();
}

/* ---------- planting asks, the brush offers it ---------- */
const askOn = () => { const r = S() && S().r16; return !(r && r.r21 && r.r21.ask === false) };
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#plant,[data-mplant]') || !askOn()) return;
  const ids = new Set(books().map(b => b.id));
  setTimeout(() => { const nb = books().find(b => !ids.has(b.id)); if (nb && !isRead(nb) && !(R21(nb) && R21(nb).crop)) { if (!R21(nb)) { nb.r21 = { at: Date.now() }; saveBooks() } openPicker(nb.id, true) } }, 500);
}, true);
new MutationObserver(() => {
  const el = document.getElementById('r7pick'); if (!el || el.querySelector('[data-r21="frombrush"]')) return; const act = el.querySelector('.r6-act'); if (!act) return;
  act.insertAdjacentHTML('beforebegin', '<p class="r21-br"><button class="btn sm" data-r21="frombrush">Heritage plates and the desk flower</button></p>');
}).observe(document.body, { childList: true, subtree: true });

/* ================= pressing and saving ================= */
const PRESSING = new Set(), RETRY = new Set(), WAIT = new Map();
function wrapText(g, t, x, y, w, lh, max) { const ws = String(t || '').split(/\s+/); let ln = '', n = 0; for (const wd of ws) { if (g.measureText(ln + ' ' + wd).width > w && ln) { g.fillText(ln, x, y); y += lh; ln = wd; if (++n >= max - 1) { ln += '…'; break } } else ln = ln ? ln + ' ' + wd : wd } if (ln) { g.fillText(ln, x, y); y += lh } return y }
function creditLine(d) {
  const h = d.h; if (!h) return d.kind === 'art' ? 'Painted for Reading Garden. Pressed in Reading Garden.' : 'Drawn in ink and wash, and pressed, in Reading Garden.';
  if (h.c) return `After ${h.credit} ${h.lic}. Cut out, painted and pressed in Reading Garden.`;
  return `After a plate from the Biodiversity Heritage Library, enhanced by rawpixel (CC BY 2.0). Cut out, painted and pressed in Reading Garden.`;
}
async function pressedCard(b, d, an) {
  try { await document.fonts.load('40px Marcellus') } catch (e) {}
  const W = 900, H = 1125, c = mk(W, H), g = c.getContext('2d'), R = seeded(b.id + 'fibre');
  const bgr = g.createLinearGradient(0, 0, 0, H); bgr.addColorStop(0, '#f8f1e0'); bgr.addColorStop(1, '#efe5cd'); g.fillStyle = bgr; g.fillRect(0, 0, W, H);
  g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const x = R() * W, y = R() * H, a = R() * Math.PI, l = 6 + R() * 22; g.strokeStyle = `rgba(${150 + R() * 40},${130 + R() * 30},${100 + R() * 30},${.08 + R() * .1})`; g.lineWidth = .6 + R() * .8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + (R() - .5) * 6, y + Math.sin(a) * l / 2 + (R() - .5) * 6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke() }
  g.strokeStyle = 'rgba(160,124,70,.55)'; g.lineWidth = 2; g.strokeRect(36, 36, W - 72, H - 72);
  /* the bloom, flattened: colour softened and a little browned, a faint shadow under it */
  const cut = an.cut, cw = cut.width, ch = cut.height, k = Math.min(600 / cw, 560 / ch), dw = cw * k, dh = ch * k * .94;
  const fl = mk(cw, ch), fg = fl.getContext('2d'); fg.drawImage(cut, 0, 0); const id = fg.getImageData(0, 0, cw, ch), P2 = id.data;
  for (let i = 0; i < P2.length; i += 4) { const r = P2[i], gg = P2[i + 1], bb = P2[i + 2], l = .3 * r + .59 * gg + .11 * bb; let nr = r * .62 + l * .38, ng = gg * .62 + l * .38, nb = bb * .62 + l * .38; nr = nr * .9 + 26; ng = ng * .88 + 16; nb = nb * .8 + 4; P2[i] = nr; P2[i + 1] = ng; P2[i + 2] = nb; P2[i + 3] = P2[i + 3] * .94 }
  fg.putImageData(id, 0, 0);
  g.save(); g.translate(W / 2, 70 + 300); g.rotate(-.07);
  g.shadowColor = 'rgba(90,60,30,.22)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.drawImage(fl, -dw / 2, -dh / 2, dw, dh); g.restore();
  g.fillStyle = '#2f3a2c'; g.textAlign = 'center'; g.font = '54px Marcellus, Georgia, serif'; let y = wrapText(g, b.title, W / 2, 760, W - 180, 62, 2);
  g.font = '32px Marcellus, Georgia, serif'; g.fillStyle = '#4a5a44'; y = wrapText(g, b.author || '', W / 2, y + 6, W - 180, 40, 1);
  g.font = 'italic 28px Georgia, serif'; g.fillStyle = '#6a5a3c'; y = wrapText(g, `${d.name}${d.lat ? ', ' + d.lat : ''} · pressed ${prettyD(b.finished || today())}`, W / 2, y + 14, W - 180, 36, 2);
  g.font = '17px Georgia, serif'; g.fillStyle = 'rgba(70,60,44,.8)'; wrapText(g, creditLine(d), W / 2, H - 112, W - 200, 22, 3);
  return toBlob(c, 'image/jpeg', .9);
}
async function finishedPainting(b, an) {
  const N = an.N, W = 720, c = mk(W, W), g = c.getContext('2d'); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, W, W);
  g.imageSmoothingQuality = 'high'; g.drawImage(paint(an, 1), 24, 24, W - 48, W - 48); g.strokeStyle = 'rgba(120,90,50,.35)'; g.lineWidth = 2; g.strokeRect(24, 24, W - 48, W - 48);
  return toBlob(c, 'image/jpeg', .9);
}
async function press(b) {
  if (PRESSING.has(b.id) || Date.now() < (WAIT.get(b.id) || 0)) return; PRESSING.add(b.id); WAIT.set(b.id, Date.now() + 90000);
  try {
    const d = deskOf(b), k = dkey(b, d); await prepare(b); const an = AN.get(keyOf(b));
    const r = R21(b); if (!r || r.done) return;
    if (!an) { if (WEB.has(keyOf(b))) { r.done = { at: Date.now(), v: d.v, k, web: 1 }; saveBooks() } return }
    const [pr, pt] = await Promise.all([pressedCard(b, d, an), finishedPainting(b, an)]); if (!pr || !pt) return;
    await IDB.put('pr:' + b.id, { k, blob: pr }); await IDB.put('pt:' + b.id, { k, blob: pt });
    const pl = await IDB.get('pl:' + b.id);
    r.done = { at: Date.now(), v: d.v, k, n: d.name }; saveBooks();
    syncPair(b, pl && pl.blob);
    if (!still()) flyPress(an); toast(`${d.name} is pressed and the painting is saved. Both are in Keepsakes.`);
    if (route() === 'art' || route() === 'press') G.render();
  } catch (e) { console.error('[round21] press', e) } finally { PRESSING.delete(b.id) }
}
async function syncPair(b, plBlob) {
  const r = R21(b); if (!r || !r.done || !store()) return; if (r.done.p && r.done.p.pr) return;
  const u = Cloud.user, base = `${u}/desk/${String(b.id).replace(/[^\w-]/g, '')}`;
  const pr = await IDB.get('pr:' + b.id), pt = await IDB.get('pt:' + b.id); if (!pr || !pt) return;
  const pl = plBlob || ((await IDB.get('pl:' + b.id)) || {}).blob;
  const ok = await upload(base + '-pressed.jpg', pr.blob, 'image/jpeg') && await upload(base + '-painting.jpg', pt.blob, 'image/jpeg') && (!pl || await upload(base + '-plate.jpg', pl, 'image/jpeg'));
  if (ok) { r.done.p = { pr: base + '-pressed.jpg', pt: base + '-painting.jpg', ...(pl ? { pl: base + '-plate.jpg' } : {}) }; saveBooks() }
}
function flyPress(an) { const f = document.createElement('img'); f.className = 'r21-fly'; f.alt = ''; f.src = an.cutURL; document.body.append(f); setTimeout(() => f.remove(), 2200) }
function pressAfter() {
  const L = books().filter(b => isRead(b) && R21(b) && !R21(b).done); L.slice(0, 2).forEach(b => press(b));
  if (store() && navigator.onLine) books().filter(b => { const r = R21(b); return r && r.done && !r.done.web && !(r.done.p && r.done.p.pr) && !RETRY.has(b.id) }).slice(0, 2).forEach(b => { RETRY.add(b.id); syncPair(b) });
}

/* a pressed picture, from the device or the reader's synced files */
const URLS = new Map();
async function pic(b, kind) {
  const ck = kind + ':' + b.id; if (URLS.has(ck)) return URLS.get(ck);
  let x = await IDB.get(ck); const r = R21(b);
  if ((!x || !x.blob) && r && r.done && r.done.p && r.done.p[kind]) { const bl = await download(r.done.p[kind]); if (bl) { x = { k: r.done.k, blob: bl }; IDB.put(ck, x) } }
  if (!x || !x.blob) return ''; const u = URL.createObjectURL(x.blob); URLS.set(ck, u); return u;
}
function fillPics(root) {
  (root || document).querySelectorAll('img[data-r21p]').forEach(async i => { const [kind, id] = i.dataset.r21p.split('|'), b = bookBy(id); if (!b) return; const u = await pic(b, kind); if (u && i.isConnected) { i.src = u; i.closest('.r21-pair,.prc') && i.closest('.r21-pair,.prc').classList.add('r21-has') } else if (i.isConnected) i.classList.add('off') });
}
async function savePic(b, kind) {
  const u = await pic(b, kind); if (!u) { toast('That picture isn’t on this device yet.'); return }
  const bl = await (await fetch(u)).blob(), name = `${String(b.title || 'book').replace(/[^\w]+/g, '-').toLowerCase().slice(0, 40)}-${kind === 'pr' ? 'pressed' : 'painting'}.jpg`;
  try { await window.claude.use('downloads').then(dl => dl.save({ filename: name, data: bl })) }
  catch (e) { if (e && e.name === 'AbortError') return; try { const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove() } catch (er) { toast('It couldn’t be saved. Try a screenshot.') } }
}

/* ---------- Keepsakes: the pressed flower and its painting, side by side ---------- */
function pairsHTML() {
  const L = books().filter(b => R21(b) && R21(b).done).sort((a, b) => (b.finished || '').localeCompare(a.finished || ''));
  if (!L.length) return `<section class="panel r21-ks"><h2>Pressed and painted</h2><p class="note">When you finish a book, its desk flower is pressed and its painting is saved here.</p></section>`;
  return `<section class="panel r21-ks"><h2>Pressed and painted</h2><p class="note">${L.length === 1 ? 'One book' : L.length + ' books'}, each with the flower from its desk.</p><div class="r21-pairs">${L.map(b => {
    const r = R21(b), web = r.done.web, d = deskOf(b);
    return `<article class="r21-pair"><div class="r21-two">${web ? `<p class="note">${esc(d.name)} could only be shown, not pressed, on this device.</p>` : `<img alt="${esc(`${r.done.n || d.name}, pressed`)}" data-r21p="pr|${esc(b.id)}" src="data:,"><img alt="The finished painting" data-r21p="pt|${esc(b.id)}" src="data:,">`}</div>
<h3>${esc(b.title)}</h3><p class="note">${esc(r.done.n || d.name)} · ${esc(prettyD(b.finished || ''))}${r.done.p && r.done.p.pr ? ' · synced' : ''}</p>${web ? '' : `<div class="row"><button class="btn sm" data-r21="savepr" data-id="${esc(b.id)}">Save the pressed flower</button><button class="btn sm" data-r21="savept" data-id="${esc(b.id)}">Save the painting</button></div>`}</article>`
  }).join('')}</div></section>`;
}
const va0 = V.art; if (va0 && !va0.r21) { V.art = (...a) => { const h = va0(...a); try { return h + pairsHTML() } catch (e) { return h } }; V.art.r21 = 1 }

/* ---------- Pressed flowers: the pressed bloom stands in for the drawing ---------- */
function pressAfterView() {
  const sel = $('#prs'), prc = $('.prc'); if (!sel || !prc) return; const b = bookBy(sel.value); if (!b || !R21(b) || !R21(b).done || R21(b).done.web) return;
  const svg = prc.querySelector(':scope > svg'); if (!svg || prc.querySelector('.r21-prc')) return;
  svg.insertAdjacentHTML('afterend', `<img class="r21-prc" alt="${esc(b.title)}, pressed" data-r21p="pr|${esc(b.id)}" src="data:,">`); prc.classList.add('r21-pp'); fillPics(prc);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-so="press"]'); if (!t) return; const b = bookBy(t.dataset.id); if (!b || !R21(b) || !R21(b).done || R21(b).done.web) return;
  const prc = $('.prc.r21-has'); if (!prc) return; e.preventDefault(); e.stopImmediatePropagation(); savePic(b, 'pr');
}, true);

/* ================= taps ================= */
document.addEventListener('submit', e => { if (!e.target.dataset || !e.target.dataset.r21f) return; e.preventDefault(); if (pk) { const i = $('#r21q'); pk.q = i ? i.value : pk.q; runSearch() } });
document.addEventListener('click', e => {
  if (e.target.classList && e.target.classList.contains('r21ov') && e.target.id) { closeOne(e.target.id); return }
  const t = e.target.closest('[data-r21]'); if (!t) return; const a = t.dataset.r21;
  if (a === 'close') { const o = t.closest('.r21ov'); if (o) closeOne(o.id); return }
  if (a === 'desk') { openDesk(t.dataset.id); return }
  if (a === 'pick') { if (deskId) openPicker(deskId); return }
  if (a === 'frombrush') { const b = G.gCur && G.gCur(); const x = document.querySelector('#r7pick [data-r7="pclose"]'); if (x) x.click(); if (b) openPicker(b.id); return }
  if (a === 'chip' && pk) { pk.q = t.dataset.q; runSearch(); return }
  if (a === 'more' && pk) { runSearch(true); return }
  if (a === 'cpick' && pk) { const it = pk.res[num(t.dataset.i)]; if (it) openCrop(pk.id, it); return }
  if (a === 'hpick' && pk) { const h = G.hf.get(t.dataset.v); if (h) openCrop(pk.id, h); return }
  if (a === 'genre' && pk) { const b = bookBy(pk.id); if (b) { pickSeedOrGenre(b, ''); toast(`${b.title} grows its genre flower again.`); pkDraw(); if (deskId) deskDraw() } return }
  if (a === 'spick' && pk) { const b = bookBy(pk.id), v = t.dataset.v; if (b && (R7().SEEDS || []).includes(v)) { pickSeedOrGenre(b, v); closeOne('r21pk'); toast(`${v} is on the desk for ${b.title}.`); if ($('#r21ov')) deskDraw(); else openDesk(b.id) } return }
  if (a === 'later') { closeOne('r21pk'); return }
  if (a === 'noask') { const s = S(); s.r16 = s.r16 && typeof s.r16 === 'object' ? s.r16 : {}; s.r16.r21 = { ...(s.r16.r21 || {}), ask: false }; G.save('meta'); closeOne('r21pk'); toast('I won’t ask when you plant. The flower can still be changed from the desk.'); return }
  if (a === 'usecrop') { useCrop(false); return }
  if (a === 'wholeplate') { useCrop(true); return }
  if (a === 'recrop' && deskId) { const b = bookBy(deskId), d = b && deskOf(b); if (d && d.h) openCrop(deskId, d.h.c ? { ...cGet(d.v), ...(b.hf || {}), v: d.v, credit: d.h.credit } : d.h); return }
  if (a === 'card' && deskId) { const b = bookBy(deskId); if (b) { const r = R21(b) || (b.r21 = { at: Date.now() }); r.card = r.card ? 0 : 1; if (!r.card) delete r.card; saveBooks(); deskDraw(); if (route() === 'home') dockAfter() } return }
  if (a === 'plate' && deskId) { const b = bookBy(deskId); if (b && R15().openPlate) R15().openPlate(vOf(b)); return }
  if (a === 'savepr' || a === 'savept') { const b = bookBy(t.dataset.id); if (b) savePic(b, a === 'savepr' ? 'pr' : 'pt'); return }
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const L = [...document.querySelectorAll('.r21ov')]; if (!L.length) return; e.stopPropagation(); closeOne(L[L.length - 1].id) }, true);
addEventListener('hashchange', closeAll);
addEventListener('online', () => { if (route() === 'home') dockAfter() });

/* ================= after each render ================= */
/* every book that's growing gets a desk flower, so it's pressed when it's read */
function enrol() { let ch = false; books().forEach(b => { if (b && !isRead(b) && !R21(b)) { b.r21 = { at: Date.now() }; ch = true } }); if (ch) saveBooks() }
function after() {
  const r = route(); enrol();
  if (r === 'home') dockAfter();
  if (r === 'press') pressAfterView();
  if (r === 'art') fillPics($('#view'));
  pressAfter();
}
const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { after() } catch (e) { console.error('[round21]', e) } return out };
G.r21 = { deskOf, progOf, openPicker, openDesk, analyse, paint, okLic, cOne, press, pressedCard, finishedPainting };
G.render();
})();
