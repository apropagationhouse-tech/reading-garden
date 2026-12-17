/* Reading Garden, Round 6: photos and files on journal entries, the flower key, and keepsakes made from the daily art.
   Needs window.RG and window.RG5 (app.js), window.RG6H (one bridge line in app.js) and window.RG4 (round4.js).
   Styles live in round6.css. Files need round6-journal-files.sql run once in Supabase; until then the upload button stays hidden. */
(() => {
const G = window.RG, H = window.RG5, X = window.RG6H; if (!G || !H || !X) return;
const { V, esc } = G, $ = s => document.querySelector(s), S = () => G.S;
const route = () => location.hash.slice(1) || 'home';
const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };
const pl = (n, w, p) => `${n} ${n === 1 ? w : p || w + 's'}`;
const mb = b => b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + ' MB';
const say = t => G.toast(t);

/* ---------- a shared sheet ---------- */
let back = null;
function sheet(html, label) {
  let o = $('#r6ov'); if (!o) { back = document.activeElement; o = document.createElement('div'); o.id = 'r6ov'; o.className = 'r4ov r6ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.append(o) }
  o.setAttribute('aria-label', label); o.innerHTML = `<div class="r4sheet r6sheet"><button class="r6x" data-r6="close" aria-label="Close">×</button>${html}</div>`;
  const f = o.querySelector('.r6sheet button:not(.r6x),.r6sheet a,.r6x'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); return o;
}
function closeSheet() { const o = $('#r6ov'); if (o) { o.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); back = null } }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#r6ov')) closeSheet() });
document.addEventListener('click', e => { if (e.target.id === 'r6ov') closeSheet() });
addEventListener('hashchange', closeSheet);

/* ================= 1. Photos, PDFs and files on journal entries ================= */
const BUCKET = 'journal-files', MAXF = 10 * 1048576;
const OK = /^(image\/(jpeg|png|webp|gif|heic|heif)|application\/pdf|text\/(plain|markdown)|audio\/(mpeg|mp4|x-m4a|aac|wav)|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/;
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/heic': 'heic', 'image/heif': 'heif', 'application/pdf': 'pdf', 'text/plain': 'txt', 'text/markdown': 'md', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/wav': 'wav', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx' };
const BYEXT = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif', pdf: 'application/pdf', txt: 'text/plain', md: 'text/markdown', mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const kindOf = t => /^image\//.test(t) ? 'photo' : t === 'application/pdf' ? 'PDF' : /^audio\//.test(t) ? 'sound' : /word/.test(t) ? 'Word file' : 'note';
const st = { ready: null, who: null, used: 0, cap: 100 * 1048576, at: 0 };
const store = () => window.Cloud && Cloud.files ? Cloud.files.from(BUCKET) : null;
let pend = []; try { const p = JSON.parse(ls.get('rg6-pend') || '[]'); if (Array.isArray(p)) pend = p.filter(x => x && x.p) } catch (e) {}
const keepPend = () => ls.set('rg6-pend', JSON.stringify(pend.filter(x => !x.busy)));
let busy = 0, upMsg = '', asking = null;

/* asks Supabase once whether the bucket is set up; hides everything quietly if not */
async function check() {
  const C = window.Cloud, who = C && C.on && C.user;
  if (!who || !C.files) { st.ready = false; st.who = null; return }
  if (st.who === who && st.ready !== null && (st.ready || Date.now() - st.at < 300000)) return;
  if (asking) return asking; st.who = who; st.at = Date.now();
  return asking = (async () => { try { const r = await C.rpc('journal_files_status'); st.ready = !!(r && r.ready); if (r) { st.used = +r.used || 0; st.cap = +r.cap || st.cap } } catch (e) { st.ready = false } asking = null; drawUp() })();
}
const lift = () => { const C = window.Cloud; return !!(C && C.on && C.user && C.files && st.ready && st.who === C.user) };

function tile(f, ent, small) {
  const im = /^image\//.test(f.t), u = urlOf(f.p);
  return `<button class="r6f${im ? ' r6im' : ' r6doc'}${small ? ' r6sm' : ''}" data-r6="${ent ? 'fopen' : 'pend'}" data-e="${esc(ent || '')}" data-i="${esc(f.i)}" aria-label="${esc((im ? 'Photo: ' : kindOf(f.t) + ': ') + f.n)}">${im ? `<img alt="" ${f.th ? `src="${esc(u || f.th)}"` : u ? `src="${esc(u)}"` : ''} data-r6p="${esc(f.p)}" loading="lazy">` : `<span class="r6ic" aria-hidden="true">${icon(f.t)}</span><span class="r6fn">${esc(f.n)}</span><span class="r6fz">${esc(kindOf(f.t))} · ${mb(f.s)}</span>`}${f.busy ? '<span class="r6busy">Sending…</span>' : ''}</button>`;
}
const icon = t => t === 'application/pdf' ? '<svg viewBox="0 0 24 24"><path d="M6 2h8l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 2v5h5" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="12.5" y="18" font-size="6" text-anchor="middle" fill="currentColor" font-family="Barlow,sans-serif" font-weight="700">PDF</text></svg>'
  : /^audio/.test(t) ? '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="6.5" cy="18" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.5" cy="16" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
  : '<svg viewBox="0 0 24 24"><path d="M6 2h8l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 12h7M9 15h7M9 18h4" stroke="currentColor" stroke-width="1.6"/></svg>';

/* the part under the Write box */
function jWrite() {
  check();
  const p = pend.length ? `<div class="r6fs">${pend.map(f => tile(f, '', true)).join('')}</div>` : '';
  if (!lift()) return `<div id="r6up">${p}</div>`;
  const left = Math.max(0, st.cap - st.used);
  return `<div id="r6up">${p}<div class="r6add"><label class="btn r6pick">Add a photo or file<input type="file" id="r6file" multiple accept="image/*,application/pdf,.pdf,.txt,.md,.docx,audio/*"></label><span class="note">Photos are made smaller first. PDFs and other files up to 10 MB. Only you can see them. ${mb(left)} of room left.</span></div><p class="note" id="r6um" role="status">${esc(upMsg)}</p></div>`;
}
function drawUp() { const x = $('#r6up'); if (x) x.outerHTML = jWrite() }

/* entry files, shown under each entry and in the flower key */
function jFiles(x) { const L = (x && Array.isArray(x.f)) ? x.f : []; if (L.some(f => /^image\//.test(f.t))) fill(); return L.length ? `<div class="r6fs">${L.map(f => tile(f, x.id)).join('')}</div>` : '' }

/* photos: shrink on the phone, about 1600 pixels on the long side, and keep a tiny preview in the entry */
async function picOf(file) {
  const u = URL.createObjectURL(file);
  try { const im = new Image(); im.src = u; await im.decode(); const w0 = im.naturalWidth, h0 = im.naturalHeight; if (!w0 || !h0) throw Error('size');
    const draw = (edge, q, type = 'image/jpeg') => { const k = Math.min(1, edge / Math.max(w0, h0)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); return [c, new Promise(r => c.toBlob(r, type, q))] };
    let blob = null; for (const [e, q] of [[1600, .82], [1600, .7], [1280, .7], [1024, .65]]) { blob = await draw(e, q)[1]; if (blob && blob.size <= 320 * 1024) break }
    const [tc] = draw(72, .55), th = tc.toDataURL('image/jpeg', .55);
    return { blob, th, t: 'image/jpeg', w: w0, h: h0 };
  } finally { URL.revokeObjectURL(u) }
}
async function addFiles(list) {
  if (!lift()) return; const Fs = [...list].slice(0, 12);
  for (const file of Fs) {
    let t = file.type || BYEXT[(file.name.split('.').pop() || '').toLowerCase()] || '';
    if (t === 'audio/x-m4a') t = 'audio/mp4';
    if (!OK.test(t)) { upMsg = `${file.name} isn’t a kind of file the journal keeps. Photos, PDFs, notes, sound and Word files work.`; drawUp(); continue }
    let blob = file, th = '', w = 0, h = 0;
    if (/^image\/(jpeg|png|webp|heic|heif)$/.test(t)) { try { const r = await picOf(file); blob = r.blob; th = r.th; t = r.t; w = r.w; h = r.h } catch (e) { blob = file } }
    if (blob.size > MAXF) { upMsg = `${file.name} is over 10 MB, so it can’t go up.`; drawUp(); continue }
    if (st.used + blob.size > st.cap) { upMsg = 'Your journal is out of room for files. Remove a few to make space.'; drawUp(); break }
    const i = G.uid(), p = `${Cloud.user}/${i}.${EXT[t] || 'bin'}`, n = String(file.name || 'file').slice(0, 120).replace(/\.(heic|heif|png|webp)$/i, '.jpg');
    const f = { i, p, n, t, s: blob.size, th, w, h, busy: 1 }; pend.push(f); busy++; upMsg = ''; drawUp();
    try { const { error } = await store().upload(p, blob, { contentType: t, upsert: false, cacheControl: '31536000' }); if (error) throw error;
      delete f.busy; st.used += f.s; keepPend() }
    catch (e) { pend = pend.filter(x => x !== f); upMsg = /exceed|size|quota|policy|row-level/i.test(String(e && e.message)) ? `${n} didn’t go up. The journal may be out of room.` : `${n} didn’t go up. Check the connection and try again.` }
    busy--; drawUp();
  }
}
document.addEventListener('change', e => { const t = e.target; if (t.id !== 'r6file' || !t.files.length) return; const L = [...t.files]; t.value = ''; addFiles(L) });
/* Save waits while a file is still going up */
document.addEventListener('click', e => { const t = e.target.closest('[data-j="save"]'); if (t && busy) { e.stopImmediatePropagation(); e.preventDefault(); say('One moment, a file is still going up.') } }, true);

function jHas() { return pend.some(f => !f.busy) }
function jAttach(x) { const done = pend.filter(f => !f.busy); if (!done.length) return; x.f = [...(Array.isArray(x.f) ? x.f : []), ...done.map(({ busy, ...f }) => f)].slice(0, 40); pend = pend.filter(f => f.busy); keepPend() }
function drop(paths) { const s = store(); if (s && paths.length) s.remove(paths).then(() => {}).catch(() => {}) }
function jGone(x) { if (!x || !Array.isArray(x.f) || !x.f.length) return; drop(x.f.map(f => f.p)); st.used = Math.max(0, st.used - x.f.reduce((a, f) => a + (+f.s || 0), 0)) }

/* private links last an hour; asked for in batches */
const URLS = new Map(), urlOf = p => { const c = URLS.get(p); return c && Date.now() - c.at < 50 * 60000 ? c.u : '' };
let signQ = null;
async function sign(paths) { const s = store(); if (!s || !window.Cloud || !Cloud.user) return; const need = [...new Set(paths)].filter(p => p && !urlOf(p) && p.startsWith(Cloud.user + '/')).slice(0, 80); if (!need.length) return;
  try { const { data, error } = await s.createSignedUrls(need, 3600); if (error) throw error; (data || []).forEach(r => { if (r && r.signedUrl && !r.error) URLS.set(r.path, { u: r.signedUrl, at: Date.now() }) }) } catch (e) {} }
function fill() { clearTimeout(signQ); signQ = setTimeout(async () => { const L = [...document.querySelectorAll('img[data-r6p]')]; if (!L.length) return; await sign(L.map(i => i.dataset.r6p));
  L.forEach(i => { const u = urlOf(i.dataset.r6p); if (u && i.getAttribute('src') !== u) { const n = new Image(); n.onload = () => { if (i.isConnected) i.src = u }; n.src = u } }) }, 120) }

const findF = (eid, fid) => { const x = (S().journal || []).find(j => j.id === eid); return [x, x && (x.f || []).find(f => f.i === fid)] };
async function openFile(eid, fid) {
  const [x, f] = findF(eid, fid); if (!f) return; const im = /^image\//.test(f.t), cap = `${esc(f.n)} · ${esc(kindOf(f.t))} · ${mb(f.s)}`;
  const can = !!(window.Cloud && Cloud.user && Cloud.files);
  const draw = u => sheet(`<h2 class="r6h">${im ? 'Photo' : esc(kindOf(f.t)[0].toUpperCase() + kindOf(f.t).slice(1))}</h2><p class="note">${cap}${x && x.d ? ' · ' + esc(X.prettyD(x.d)) : ''}</p>
    ${im ? `<img class="r6big" src="${esc(u || f.th || '')}" alt="${esc(f.n)}">` : /^audio\//.test(f.t) && u ? `<audio controls src="${esc(u)}" style="width:100%;margin:12px 0"></audio>` : ''}
    <div class="row r6acts">${u ? `<a class="btn p" href="${esc(u)}" target="_blank" rel="noopener">${im ? 'Open full size' : 'Open it'}</a>` : can ? '<span class="note" role="status">Getting it ready…</span>' : '<span class="note">Sign in on this device to open it.</span>'}${can ? `<button class="btn" data-r6="frm" data-e="${esc(eid)}" data-i="${esc(fid)}">Remove from entry</button>` : ''}</div>`, im ? 'Photo' : 'File');
  const u0 = urlOf(f.p); draw(u0); if (!u0 && can) { await sign([f.p]); if ($('#r6ov')) draw(urlOf(f.p)) }
}
function removeFile(eid, fid) { const [x, f] = findF(eid, fid); if (!x || !f) return; x.f = x.f.filter(y => y !== f); if (!x.f.length) delete x.f; drop([f.p]); st.used = Math.max(0, st.used - (+f.s || 0)); G.save('journal'); closeSheet(); G.render(); say('Removed from the entry.') }

/* ================= 2. The flower key ================= */
const MEAN = { rose: 'Love and devotion', leaf: 'Good fortune and a happy life', lis: 'Gratitude', dah: 'Grace through change', zin: 'Thoughts of friends far away', cos: 'Peace and harmony', swp: 'Thank you for a lovely time', fern: 'Dreams and the hidden hours', ivy: 'Something to look forward to', succ: 'Staying power', herb: 'Warmth and loyalty', lav: 'Calm and quiet devotion' };
const GROW = { rose: 'Romance and romantasy', fern: 'Fantasy', succ: 'Sci-fi, dystopian and climate fiction', ivy: 'Mystery, thriller, horror and true crime', lav: 'Memoirs, essays and poetry', herb: 'Nonfiction, self-help and spiritual books', leaf: 'Every other genre' };
const ORDER = ['rose', 'fern', 'succ', 'ivy', 'lav', 'herb', 'leaf', 'lis', 'dah', 'zin', 'cos', 'swp'];
const flSVG = (b, h = 90, cls = '') => `<svg class="r6fl ${cls}" viewBox="-52 ${-h - 50} 104 ${h + 56}" aria-hidden="true">${H.mini(b, h)}</svg>`;
const yearRead = () => H.YB().filter(G.isRead);
let kOpen = '';
function keyHTML() {
  const R = yearRead(), by = new Map(); R.forEach(b => { const k = H.fkOf(b); if (!by.has(k)) by.set(k, []); by.get(k).push(b) });
  const grown = ORDER.filter(k => by.has(k)).sort((a, b) => by.get(b).length - by.get(a).length);
  if (kOpen && !by.has(kOpen)) kOpen = '';
  const tileK = (k, L) => `<button class="r6kt" data-r6="kind" data-k="${k}" aria-expanded="${kOpen === k}">${flSVG(L ? L[0] : { fl: { k } }, 70)}<span class="r6kn">${esc(X.FK[k])}</span><span class="r6km">${esc(MEAN[k])}</span>${L ? `<span class="r6kc">${pl(L.length, 'book')}</span>` : ''}</button>`;
  const list = kOpen ? `<div class="r6kb" id="r6kb"><h3>${esc(X.FK[kOpen])}</h3><p class="note">${esc(MEAN[kOpen])}. ${GROW[kOpen] ? 'Grows from ' + esc(GROW[kOpen].toLowerCase()) + '.' : 'Chosen for a book in the flower studio.'}</p><div class="r6bl">${by.get(kOpen).map(b => `<button class="r6br" data-r6="book" data-id="${esc(b.id)}">${flSVG(b, 54)}<span><b>${esc(b.title)}</b><span class="note">${esc([b.author, H.rating(b) ? '★ ' + H.rating(b).toFixed(2) : '', b.finished ? X.prettyD(b.finished) : ''].filter(Boolean).join(' · '))}</span></span></button>`).join('')}</div></div>` : '';
  return `<section class="panel r6key" id="r6key"><h2>Flower key</h2><p class="note">Every genre grows its own flower. Tap one to see its books, then a book for everything it left behind.</p>
    ${grown.length ? `<div class="r6kg">${grown.map(k => tileK(k, by.get(k))).join('')}</div>${list}` : '<p class="note">Your first finished book will plant the first flower here.</p>'}
    <details class="r6all"><summary>The whole key</summary><div class="r6kg r6kgs">${ORDER.map(k => `<div class="r6kt r6ks">${flSVG({ fl: { k } }, 60)}<span class="r6kn">${esc(X.FK[k])}</span><span class="r6km">${esc(MEAN[k])}</span><span class="r6kc">${esc(GROW[k] || 'Choose it in the flower studio')}</span></div>`).join('')}</div><p class="note">You can give any book a different flower in its flower studio.</p></details></section>`;
}
const vh0 = V.harvest; if (vh0) V.harvest = (...a) => { const h = vh0(...a), i = h.indexOf('</section>'); return i < 0 ? h + keyHTML() : h.slice(0, i + 10) + keyHTML() + h.slice(i + 10) };

function bookSheet(id) {
  const s = S(), b = (s.books || []).find(x => x.id === id); if (!b) return; const k = H.fkOf(b), r = H.rating(b), tk = G.tkey(b.title);
  const Q = (s.quotes || []).filter(q => G.tkey(q.title || '') === tk), J = (s.journal || []).filter(j => G.tkey(j.book || '') === tk).sort((a, c) => (c.at || 0) - (a.at || 0));
  const gen = X.gl(b.genre), fact = [['Started', b.started ? X.prettyD(b.started) : ''], ['Finished', b.finished ? X.prettyD(b.finished) : ''], ['Pages', H.num(b.pages) ? X.fmtN(H.num(b.pages)) : ''], ['Rating', r ? r.toFixed(2) + ' of 5' : ''], ['Format', b.format || ''], ['Genre', gen.join(', ')]].filter(x => x[1]);
  sheet(`<div class="r6bh">${flSVG(b, 130, 'r6flb')}<div><p class="r6pill">${esc(X.FK[k])} · ${esc(MEAN[k])}</p><h2 id="r6bt">${esc(b.title)}</h2><p class="note">${esc(b.author || '')}</p></div></div>
    ${fact.length ? `<dl class="r6dl">${fact.map(([a, v]) => `<div><dt>${a}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${b.memory ? `<h3>What you’ll remember</h3><blockquote class="r6q">${esc(b.memory)}</blockquote>` : ''}
    ${Q.length ? `<h3>${pl(Q.length, 'quote')}</h3>${Q.slice(0, 4).map(q => `<blockquote class="r6q">${esc(q.quote)}</blockquote>`).join('')}${Q.length > 4 ? `<a class="r6more" href="#quotes">See all ${Q.length}</a>` : ''}` : ''}
    ${J.length ? `<h3>From your journal</h3>${J.slice(0, 6).map(j => `<div class="r6je"><p class="note">${esc(X.prettyD(j.d))}</p>${j.t ? `<p class="r6jt">${esc(j.t.length > 420 ? j.t.slice(0, 420).replace(/\s+\S*$/, '') + '…' : j.t)}</p>` : ''}${jFiles(j)}</div>`).join('')}` : ''}
    ${!b.memory && !Q.length && !J.length ? '<p class="note">No quotes or journal entries for this book yet.</p>' : ''}
    <div class="row r6acts"><button class="btn p" data-r6="bedit" data-id="${esc(b.id)}">Open the book</button><button class="btn" data-r6="bjour" data-id="${esc(b.id)}">Write about it</button></div>`, b.title);
  fill();
}

/* ================= 3. Keepsakes made from the daily art ================= */
const A = () => window.RG4;
const FMT = {
  post: { n: 'Postcard', W: 1800, H: 1200, d: '6 by 4 inches at 300 dpi, the usual postcard and photo size.', pr: '6in 4in' },
  sq: { n: 'Square print', W: 2400, H: 2400, d: '8 by 8 inches at 300 dpi. Prints well smaller too.', pr: '8in 8in' },
  wall: { n: 'Phone wallpaper', W: 1290, H: 2796, d: 'Sized for a phone screen, with room at the top for the clock.' },
  can: { n: 'Canvas', W: 2400, H: 3000, d: '16 by 20 inches. Ask the shop to mirror the edges for the wrap.' },
  stk: { n: 'Sticker sheet', W: 2550, H: 3300, d: 'A letter-size sheet with cut lines, for sticker paper.', pr: '8.5in 11in' },
  tee: { n: 'Shirt design', W: 3000, H: 3600, d: 'A see-through background, ready for a shirt or tote print shop.' } };
const EDGE = { plain: 'Plain', circle: 'Circle', stamp: 'Postage stamp', torn: 'Torn paper' };
let ks = { f: 'post', e: 'torn' }; try { const v = JSON.parse(ls.get('rg6-ks') || 'null'); if (v && FMT[v.f] && EDGE[v.e]) ks = v } catch (e) {}
let note = { to: '', msg: '', from: '' }; try { const v = JSON.parse(ls.get('rg6-note') || 'null'); if (v) note = { ...note, ...v } } catch (e) {}
const keepKs = () => ls.set('rg6-ks', JSON.stringify(ks)), keepNote = () => ls.set('rg6-note', JSON.stringify(note));
const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const label = () => { const a = A(), M = a.MON; if (a.mode === 'week' && a.wk) { const [y, m, d] = a.wk.split('-').map(Number); return [`The week of ${M[m - 1]} ${d}, ${y}`, 'week-of-' + a.wk] } if (a.mode === 'uni') return ['Twelve keepsake days', 'twelve-days']; if (a.mode === 'day') { const [y, m, d] = a.day.split('-').map(Number); return [`${M[m - 1]} ${d}, ${y}`, a.day] } return a.mode === 'month' ? [`${M[a.mon]} ${a.yr}`, `${M[a.mon]}-${a.yr}`] : [String(a.yr), String(a.yr)] };
const inRange = d => { const a = A(); if (!d) return false; if (a.mode === 'week' && a.wk) { const e = new Date(a.wk + 'T12:00'); e.setDate(e.getDate() + 6); return d >= a.wk && d <= isoOf(e) } if (a.mode === 'uni') return (a.uDays || []).includes(d); if (a.mode === 'day') return d === a.day; if (a.mode === 'month') return d.slice(0, 7) === `${a.yr}-${String(a.mon + 1).padStart(2, '0')}`; return d.slice(0, 4) === String(a.yr) };
const stampVal = () => { const a = A(); if (a.mode === 'week' && a.wk) return String(+a.wk.slice(8)); if (a.mode === 'uni') return '12'; return a.mode === 'day' ? String(+a.day.slice(8)) : a.mode === 'month' ? a.MON[a.mon].slice(0, 3) : '’' + String(a.yr).slice(2) };
const finishedIn = () => (S().books || []).filter(b => G.isRead(b) && inRange(b.finished));

function rng(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000 } }
const fonts = async () => { try { await Promise.all(['60px Marcellus', '40px Barlow', '600 40px "Barlow Condensed"'].map(f => document.fonts.load(f))) } catch (e) {} };
async function svgImg(svg, w, h) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); return c }
let artC = null, artK = '';
async function artCanvas() { if (window.RG8 && RG8.ownCanvas) { const o = await RG8.ownCanvas(); if (o) return o } const svg = await A().svg(), key = svg.length + ':' + svg.slice(-400) + svg.slice(0, 600); if (artK === key && artC) return artC;
  artC = await svgImg(svg.replace(/width="1200" height="1500"/, 'width="2400" height="3000"'), 2400, 3000); artK = key; return artC }
const cover = (g, im, x, y, w, h, fy = .45) => { const iw = im.width, ih = im.height, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k; g.drawImage(im, (iw - sw) / 2, (ih - sh) * fy, sw, sh, x, y, w, h) };
const fit = (iw, ih, w, h) => { const k = Math.min(w / iw, h / ih); return [iw * k, ih * k] };
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h) }
function shadow(g, on, k) { if (on) { g.shadowColor = 'rgba(40,30,15,.22)'; g.shadowBlur = 28 * k; g.shadowOffsetY = 10 * k } else { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0 } }
function tornPath(g, x, y, w, h, r, amp) { const pts = [], step = Math.max(10, (w + h) / 90), P = (px, py) => pts.push([px, py]);
  for (let t = 0; t < w; t += step) P(x + t, y + (r() - .5) * amp); for (let t = 0; t < h; t += step) P(x + w + (r() - .5) * amp, y + t);
  for (let t = w; t > 0; t -= step) P(x + t, y + h + (r() - .5) * amp); for (let t = h; t > 0; t -= step) P(x + (r() - .5) * amp, y + t);
  g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath() }
/* one piece of art inside its edge, drawn into the box x,y,w,h (full-size units, scaled by k) */
function framed(g, im, x, y, w, h, edge, P, k, seed, sh = true) {
  g.save();
  if (edge === 'circle') { const d = Math.min(w, h), cx = x + w / 2, cy = y + h / 2;
    shadow(g, sh, k); g.fillStyle = P.slip; g.beginPath(); g.arc(cx, cy, d / 2, 0, 7); g.fill(); shadow(g, false, k);
    g.save(); g.beginPath(); g.arc(cx, cy, d / 2 - d * .035, 0, 7); g.clip(); cover(g, im, cx - d / 2, cy - d / 2, d, d, .42); g.restore();
    g.strokeStyle = P.gold; g.lineWidth = d * .006; g.beginPath(); g.arc(cx, cy, d / 2 - d * .018, 0, 7); g.stroke() }
  else if (edge === 'stamp') { const [sw, shh] = fit(4, 5, w, h), sx = x + (w - sw) / 2, sy = y + (h - shh) / 2, rad = sw * .022, gap = rad * 2.6;
    const c = document.createElement('canvas'); c.width = Math.ceil(sw * k); c.height = Math.ceil(shh * k); const s = c.getContext('2d'); s.scale(k, k);
    s.fillStyle = '#fffdf6'; s.fillRect(0, 0, sw, shh); s.globalCompositeOperation = 'destination-out';
    for (let t = gap / 2; t < sw; t += gap) [0, shh].forEach(yy => { s.beginPath(); s.arc(t, yy, rad, 0, 7); s.fill() });
    for (let t = gap / 2; t < shh; t += gap) [0, sw].forEach(xx => { s.beginPath(); s.arc(xx, t, rad, 0, 7); s.fill() });
    s.globalCompositeOperation = 'source-over'; const m = sw * .075; cover(s, im, m, m, sw - 2 * m, shh - m * 2.6, .4);
    s.strokeStyle = P.line; s.lineWidth = sw * .004; s.strokeRect(m, m, sw - 2 * m, shh - m * 2.6);
    s.fillStyle = P.mute; s.font = `600 ${sw * .045}px "Barlow Condensed",sans-serif`; s.textAlign = 'left'; s.fillText('READING GARDEN', m, shh - m * .62);
    s.textAlign = 'right'; s.fillStyle = P.terra; s.font = `${sw * .07}px Marcellus,serif`; s.fillText(stampVal(), sw - m, shh - m * .5);
    shadow(g, sh, k); g.drawImage(c, sx, sy, sw, shh) }
  else if (edge === 'torn') { const [tw, th] = fit(4, 5, w, h), tx = x + (w - tw) / 2, ty = y + (h - th) / 2, r = rng(seed), amp = tw * .02;
    g.translate(tx + tw / 2, ty + th / 2); g.rotate(((r() - .5) * 3) * Math.PI / 180); g.translate(-(tx + tw / 2), -(ty + th / 2));
    shadow(g, sh, k); g.fillStyle = '#fbf6ea'; tornPath(g, tx, ty, tw, th, r, amp); g.fill(); shadow(g, false, k);
    g.save(); tornPath(g, tx + tw * .025, ty + tw * .025, tw - tw * .05, th - tw * .05, r, amp * .8); g.clip(); cover(g, im, tx, ty, tw, th, .45); g.restore() }
  else { const [pw, ph] = fit(4, 5, w, h), px = x + (w - pw) / 2, py = y + (h - ph) / 2; shadow(g, sh, k); g.fillStyle = P.paper; rr(g, px, py, pw, ph, pw * .02); g.fill(); shadow(g, false, k); g.save(); rr(g, px, py, pw, ph, pw * .02); g.clip(); cover(g, im, px, py, pw, ph); g.restore() }
  g.restore();
}
function wash(g, W, H, P, r) { g.fillStyle = P.bg; g.fillRect(0, 0, W, H); [[P.halo, .5], [P.slip, .45], [P.line, .25]].forEach(([c, a], i) => { const x = W * (.2 + r() * .6), y = H * (.15 + i * .3 + r() * .1), rad = Math.max(W, H) * (.35 + r() * .2), gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(0, 0, W, H) }); g.globalAlpha = 1 }
function wrapLines(g, t, max, n) { const w = String(t || '').replace(/\s+/g, ' ').trim().split(' '), L = []; let c = ''; for (const x of w) { const tt = c ? c + ' ' + x : x; if (g.measureText(tt).width > max && c) { L.push(c); c = x } else c = tt } if (c) L.push(c); if (L.length > n) { L.length = n; L[n - 1] = L[n - 1].replace(/\s*\S*$/, '') + '…' } return L }
async function flowerCanvas(b, px) { const h = 110, svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 ${-h - 50} 104 ${h + 56}" width="${px}" height="${Math.round(px * (h + 56) / 104)}">${H.mini(b, h)}</svg>`; try { return await svgImg(svg, px, Math.round(px * (h + 56) / 104)) } catch (e) { return null } }

async function compose(fmt, edge, k) {
  await fonts(); const a = A(), P = a.PAL[a.pal], F = FMT[fmt], W = F.W, Hh = F.H, im = await artCanvas(), [title] = label(), seed = title + fmt + edge;
  const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(Hh * k); const g = c.getContext('2d'); g.scale(k, k); const r = rng(seed);
  if (fmt === 'post') { wash(g, W, Hh, P, r); framed(g, im, 70, 70, 820, 1060, edge, P, k, seed);
    g.fillStyle = P.mute; g.font = '600 34px "Barlow Condensed",sans-serif'; g.textAlign = 'left'; g.fillText(a.mode === 'day' ? 'A DAY IN THE GARDEN' : a.mode === 'month' ? 'A MONTH IN THE GARDEN' : 'A YEAR IN THE GARDEN', 980, 230);
    g.fillStyle = P.ink; g.font = '88px Marcellus,serif'; wrapLines(g, title, 720, 2).forEach((l, i) => g.fillText(l, 980, 340 + i * 100));
    g.strokeStyle = P.gold; g.lineWidth = 3; g.beginPath(); g.moveTo(980, 420); g.lineTo(1300, 420); g.stroke();
    const M = a.mode === 'day' ? a.moments(a.dayInfo(a.day)) : finishedIn().map(b => ['Finished', b.title]); let y = 500;
    M.slice(0, 5).forEach(([kind, t]) => { if (y > 1030) return; g.fillStyle = kind === 'Synchronicity' ? P.terra : P.mute; g.font = '600 26px "Barlow Condensed",sans-serif'; g.fillText(kind.toUpperCase(), 980, y); g.fillStyle = P.ink; g.font = '34px Barlow,sans-serif'; const L = wrapLines(g, t, 720, 2); L.forEach((l, i) => g.fillText(l, 980, y + 44 + i * 42)); y += 70 + L.length * 42 });
    g.fillStyle = P.mute; g.font = '600 24px "Barlow Condensed",sans-serif'; g.fillText('READING GARDEN', 980, 1120) }
  else if (fmt === 'sq') { wash(g, W, Hh, P, r); framed(g, im, 200, 160, 2000, 2080, edge, P, k, seed) }
  else if (fmt === 'wall') { const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, P.slip); gr.addColorStop(.5, P.bg); gr.addColorStop(1, P.halo); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); framed(g, im, 95, 1020, 1100, 1380, edge, P, k, seed) }
  else if (fmt === 'can') { if (edge === 'plain') cover(g, im, 0, 0, W, Hh); else { wash(g, W, Hh, P, r); framed(g, im, 230, 260, 1940, 2480, edge, P, k, seed) } }
  else if (fmt === 'tee') { framed(g, im, 100, 100, 2800, 3400, edge === 'plain' ? 'plain' : edge, P, k, seed, false) }
  else if (fmt === 'stk') { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Hh); const e2 = edge === 'plain' ? 'circle' : edge, cut = (path) => { g.save(); g.setLineDash([14, 12]); g.strokeStyle = '#b7b7b7'; g.lineWidth = 3; path(); g.stroke(); g.restore() };
    const box = [[150, 150], [1350, 150], [150, 1380], [1350, 1380]]; box.forEach(([x, y], i) => { const w = 1050, h = 1130;
      if (e2 === 'circle') { cut(() => { g.beginPath(); g.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2 + 26, 0, 7) }) } else cut(() => { const [pw, ph] = fit(4, 5, w, h); rr(g, x + (w - pw) / 2 - 26, y + (h - ph) / 2 - 26, pw + 52, ph + 52, 40) });
      framed(g, im, x, y, w, h, i === 3 && e2 !== 'circle' ? 'circle' : e2, P, k, seed + i, false) });
    const B = finishedIn().slice(0, 6), n = B.length, d = 330, gap = 40;
    for (let i = 0; i < n; i++) { const b = B[i], cx = (W - (n * d + (n - 1) * gap)) / 2 + i * (d + gap) + d / 2, cy = 2770;
      cut(() => { g.beginPath(); g.arc(cx, cy, d / 2 + 18, 0, 7) }); g.fillStyle = P.slip; g.beginPath(); g.arc(cx, cy, d / 2, 0, 7); g.fill(); g.strokeStyle = P.gold; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, d / 2 - 12, 0, 7); g.stroke();
      const fc = await flowerCanvas(b, 170); if (fc) g.drawImage(fc, cx - 85, cy - fc.height / 2 - 30, 170, fc.height);
      g.fillStyle = P.ink; g.font = '600 30px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; wrapLines(g, b.title, d - 70, 2).forEach((l, j) => g.fillText(l, cx, cy + 92 + j * 32)) }
    if (!n) { g.fillStyle = '#6b6b6b'; g.font = '34px Barlow,sans-serif'; g.textAlign = 'center'; g.fillText('Books you finish in this stretch of time become little flower stickers here.', W / 2, 2800) } }
  return c;
}
async function noteCard(k) { await fonts(); const a = A(), P = a.PAL[a.pal], W = 1800, Hh = 1200, c = document.createElement('canvas'); c.width = W * k; c.height = Hh * k; const g = c.getContext('2d'); g.scale(k, k); const r = rng(note.to + note.msg);
  wash(g, W, Hh, P, r); g.strokeStyle = P.gold; g.globalAlpha = .7; g.lineWidth = 3; g.strokeRect(50, 50, W - 100, Hh - 100); g.globalAlpha = 1;
  const B = finishedIn()[0] || (S().books || []).filter(G.isRead).slice(-1)[0] || { fl: { k: 'lis' } }, fc = await flowerCanvas(B, 300); if (fc) g.drawImage(fc, 1380, Hh - 130 - fc.height, 300, fc.height);
  g.textAlign = 'left'; g.fillStyle = P.ink; g.font = '84px Marcellus,serif'; g.fillText(note.to ? 'For ' + note.to : 'A little note', 140, 250);
  g.font = '46px Barlow,sans-serif'; const L = wrapLines(g, note.msg || 'Write a few words and they’ll appear here.', 1150, 9); L.forEach((l, i) => g.fillText(l, 140, 360 + i * 64));
  if (note.from) { g.fillStyle = P.terra; g.font = '60px Marcellus,serif'; g.fillText('From ' + note.from, 140, Math.min(1010, 380 + L.length * 64 + 90)) }
  g.fillStyle = P.mute; g.font = '600 24px "Barlow Condensed",sans-serif'; g.fillText('MADE IN READING GARDEN', 140, 1090); return c }

function ksHTML() { const F = FMT[ks.f], pr = !!F.pr;
  return `<section class="panel r6ksp" id="r6ks"><h2>Make a keepsake</h2><p class="note">Turn the art above into something to print, frame, wear or give.</p>
    <h3 class="r6h3">Shape</h3><div class="chips" role="group" aria-label="Shape">${Object.entries(FMT).map(([k, f]) => `<button class="chip" data-r6="kf" data-v="${k}" aria-pressed="${ks.f === k}">${f.n}</button>`).join('')}</div>
    <h3 class="r6h3">Edge</h3><div class="chips" role="group" aria-label="Edge">${Object.entries(EDGE).map(([k, n]) => `<button class="chip" data-r6="ke" data-v="${k}" aria-pressed="${ks.e === k}">${n}</button>`).join('')}</div>
    <div class="r6kprev" id="r6kprev" aria-live="polite"><p class="note">Painting the preview…</p></div><p class="note" id="r6kd">${esc(F.d)}</p>
    <div class="r4acts"><button class="btn p" data-r6="ksave">Save picture</button>${pr ? '<button class="btn" data-r6="kprint">Print</button>' : ''}</div><p class="note" id="r6km" role="status"></p>
    <details class="r6gift"${note.msg ? ' open' : ''}><summary>Add a gift note</summary><div class="r6gf"><label class="r6lbl">To<input class="in" id="r6to" maxlength="40" value="${esc(note.to)}" autocomplete="off"></label><label class="r6lbl">Note<textarea class="in" id="r6msg" rows="3" maxlength="420">${esc(note.msg)}</textarea></label><label class="r6lbl">From<input class="in" id="r6from" maxlength="40" value="${esc(note.from)}" autocomplete="off"></label></div>
    <div class="r6kprev r6np" id="r6nprev"></div><div class="r4acts"><button class="btn p" data-r6="nsave">Save note card</button><button class="btn" data-r6="nprint">Print note card</button></div><p class="note">A 6 by 4 inch card to tuck in with the gift.</p></details></section>` }
const va0 = V.art; if (va0) V.art = (...a) => va0(...a) + ksHTML();
let pT = 0, pN = 0;
function preview() { clearTimeout(pT); pT = setTimeout(async () => { const n = ++pN, box = $('#r6kprev'); if (!box || !A()) return;
  try { const F = FMT[ks.f], c = await compose(ks.f, ks.e, Math.min(.36, 900 / Math.max(F.W, F.H))); if (n !== pN || !box.isConnected) return; c.className = 'r6kc' + (ks.f === 'tee' ? ' r6tee' : ''); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Preview: ${F.n} with a ${EDGE[ks.e].toLowerCase()} edge`); box.replaceChildren(c) }
  catch (e) { box.innerHTML = '<p class="note">The preview didn’t paint. Try another shape.</p>' }
  const nb = $('#r6nprev'); if (nb && $('.r6gift[open]')) { try { const c = await noteCard(.3); c.className = 'r6kc'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Preview of the gift note card'); nb.replaceChildren(c) } catch (e) {} } }, 160) }
async function saveCanvas(c, name, msgEl) { const m = $(msgEl), t = x => { if (m) m.textContent = x };
  try { const bl = await new Promise(r => c.toBlob(r, 'image/png')); if (!bl) throw Error('blob'); if (G.DL) await G.DL.save({ filename: name, data: bl }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) } t('Saved.') }
  catch (e) { t(e && e.name === 'AbortError' ? '' : 'It wasn’t saved. Try again in a moment.') } }
async function printCanvas(c, size) { const bl = await new Promise(r => c.toBlob(r, 'image/png')), u = URL.createObjectURL(bl); let p = $('#r6print'); if (!p) { p = document.createElement('div'); p.id = 'r6print'; document.body.append(p) }
  p.innerHTML = `<style>@media print{@page{size:${size};margin:0}}</style><img src="${u}" alt="">`; await p.querySelector('img').decode().catch(() => {}); document.body.classList.add('r6printing');
  const done = () => { document.body.classList.remove('r6printing'); p.innerHTML = ''; URL.revokeObjectURL(u) }; addEventListener('afterprint', done, { once: true }); setTimeout(() => { print(); setTimeout(() => { if (!matchMedia('print').matches && document.body.classList.contains('r6printing')) done() }, 1500) }, 60) }
const fileName = (what) => `Reading-Garden-${label()[1]}-${what}.png`;
async function bigOne(m) { const box = $(m); if (box) box.textContent = 'Painting…'; return compose(ks.f, ks.e, 1) }

/* ================= Wiring ================= */
document.addEventListener('click', async e => {
  const g = e.target.closest('.gdn [data-bk]'); if (g) { bookSheet(g.dataset.bk); return }
  const t = e.target.closest('[data-r6]'); if (!t) return; const a = t.dataset.r6;
  if (a === 'close') closeSheet();
  else if (a === 'pend') { const f = pend.find(x => x.i === t.dataset.i); if (!f || f.busy) return; if (!t.dataset.sure) { t.dataset.sure = 1; t.setAttribute('aria-label', 'Tap again to remove ' + f.n); t.classList.add('r6sure'); return } pend = pend.filter(x => x !== f); drop([f.p]); st.used = Math.max(0, st.used - f.s); keepPend(); drawUp() }
  else if (a === 'fopen') openFile(t.dataset.e, t.dataset.i);
  else if (a === 'frm') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Tap again to remove'; return } removeFile(t.dataset.e, t.dataset.i) }
  else if (a === 'kind') { kOpen = kOpen === t.dataset.k ? '' : t.dataset.k; const k = $('#r6key'); if (k) { k.outerHTML = keyHTML(); const b = $(`#r6key [data-k="${kOpen || t.dataset.k}"]`); if (b) b.focus({ preventScroll: true }); if (kOpen) { const l = $('#r6kb'); if (l) l.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) } } }
  else if (a === 'book') bookSheet(t.dataset.id);
  else if (a === 'bedit') { const id = t.dataset.id; closeSheet(); G.openEd('book', id) }
  else if (a === 'bjour') { const b = (S().books || []).find(x => x.id === t.dataset.id); closeSheet(); if (b) { X.setLook('jb', String(b.title).slice(0, 150)); location.hash = 'journal'; G.render() } }
  else if (a === 'kf' || a === 'ke') { ks[a === 'kf' ? 'f' : 'e'] = t.dataset.v; keepKs(); t.parentNode.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === t)); const F = FMT[ks.f], d = $('#r6kd'); if (d) d.textContent = F.d; const acts = t.closest('.r6ksp').querySelector('.r4acts'); if (acts) acts.innerHTML = `<button class="btn p" data-r6="ksave">Save picture</button>${F.pr ? '<button class="btn" data-r6="kprint">Print</button>' : ''}`; preview() }
  else if (a === 'ksave') { try { const c = await bigOne('#r6km'); await saveCanvas(c, fileName(FMT[ks.f].n.replace(/\s+/g, '-') + (ks.e === 'plain' ? '' : '-' + EDGE[ks.e].replace(/\s+/g, '-'))), '#r6km') } catch (x) { const m = $('#r6km'); if (m) m.textContent = 'It wasn’t saved. Try again in a moment.' } }
  else if (a === 'kprint') { const m = $('#r6km'); try { const c = await bigOne('#r6km'); if (m) m.textContent = ''; printCanvas(c, FMT[ks.f].pr) } catch (x) { if (m) m.textContent = 'It didn’t print. Try again in a moment.' } }
  else if (a === 'nsave') { const c = await noteCard(1); saveCanvas(c, fileName('gift-note'), '#r6km') }
  else if (a === 'nprint') { const c = await noteCard(1); printCanvas(c, '6in 4in') }
});
document.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('.gdn [data-bk]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bookSheet(g.dataset.bk) } });
let nT = 0; document.addEventListener('input', e => { const id = e.target.id; if (!['r6to', 'r6msg', 'r6from'].includes(id)) return; note[{ r6to: 'to', r6msg: 'msg', r6from: 'from' }[id]] = e.target.value; clearTimeout(nT); nT = setTimeout(() => { keepNote(); preview() }, 300) });
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('r6gift') && e.target.open) preview() }, true);
/* the art page redraws its poster on its own; follow it */
document.addEventListener('change', e => { if (['r4day', 'r4mon', 'r4yr'].includes(e.target.id)) setTimeout(preview, 50) });
document.addEventListener('input', e => { if (e.target.id === 'r4syn') setTimeout(preview, 700) });

function after() { const r = route();
  if (r === 'journal') { fill(); if (st.ready === null || (window.Cloud && Cloud.user && st.who !== Cloud.user)) check() }
  if (r === 'harvest') { document.querySelectorAll('.gdn [data-bk]').forEach(g => { const b = (S().books || []).find(x => x.id === g.dataset.bk); g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); if (b) g.setAttribute('aria-label', `${b.title}, tap for details`) }) }
  if (r === 'art' && $('#r6ks')) preview() }
const view = $('#view'); if (view) new MutationObserver(() => { clearTimeout(after.t); after.t = setTimeout(after, 30) }).observe(view, { childList: true });
window.RG6 = { jWrite, jFiles, jHas, jAttach, jGone, keyHTML, bookSheet, compose, noteCard, st, get pend() { return pend } };
if (['journal', 'harvest', 'art'].includes(route())) G.render();
})();
