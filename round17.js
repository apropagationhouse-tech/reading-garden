/* Reading Garden, Round 17: the last two of Abbie's December 11 notes.
   1. Links with pictures (note 21). Every journal page, in any template, can hold links that show
      as small picture cards: a playlist, a video, an article. The picture is one you choose from your
      photos, or, for YouTube, the video's own picture. For Spotify and Vimeo links the garden asks
      that site's public oEmbed address for the cover and the title. Pictures you choose are made small
      and kept in your private journal files, the same place journal photos go; nobody else can see them.
   2. A quieter page (note 3). The painted flowers in the corners of the inner pages are gone, so the
      watercolor in the garden is the one picture on each screen. (Styles are in round17.css.)
   Loads after round16.js. Needs window.RG (app.js) and G.r16t (one line at the end of round16.js).
   No new SQL: it uses the journal-files bucket from Round 6, which is already set up. */
(() => {
const G = window.RG, T = G && G.r16t; if (!G || !T || !G.V) return;
const V = G.V, esc = G.esc, S = () => G.S;
const $ = s => document.querySelector(s);
const route = () => document.body.dataset.r || '';
const toast = m => { try { G.toast(m) } catch (e) {} };
const keep = () => G.save('meta');
const draw = () => { const y = window.scrollY; G.render(); window.scrollTo(0, y) };
const MAX = 12, BUCKET = 'journal-files';

/* ---------- where we are ---------- */
function page() {
  const tm = T.state(); if (!tm || tm.mode !== 'fill') return null;
  const e = T.entries()[tm.key]; if (!e) return null;
  const ps = T.pages(e); return ps[Math.min(ps.length - 1, Math.max(0, tm.p || 0))] || null;
}
const linksOf = pg => Array.isArray(pg.links) ? pg.links : (pg.links = []);

/* ---------- reading a link ---------- */
const cleanURL = u => { try { const x = new URL(String(u || '').trim()); return /^https?:$/.test(x.protocol) ? x.href : '' } catch (e) { return '' } };
const host = u => { try { return new URL(u).hostname.replace(/^www\.|^m\.|^open\./, '') } catch (e) { return '' } };
const SITE = { 'youtube.com': 'YouTube', 'youtu.be': 'YouTube', 'music.youtube.com': 'YouTube Music', 'spotify.com': 'Spotify', 'music.apple.com': 'Apple Music', 'podcasts.apple.com': 'Apple Podcasts', 'soundcloud.com': 'SoundCloud', 'vimeo.com': 'Vimeo', 'bandcamp.com': 'Bandcamp', 'goodreads.com': 'Goodreads', 'thestorygraph.com': 'StoryGraph', 'app.thestorygraph.com': 'StoryGraph', 'fable.co': 'Fable', 'pinterest.com': 'Pinterest', 'instagram.com': 'Instagram', 'tiktok.com': 'TikTok' };
const siteName = u => { const h = host(u); if (!h) return ''; const k = Object.keys(SITE).find(s => h === s || h.endsWith('.' + s)); return k ? SITE[k] : h };
const ytId = u => { try { const x = new URL(u), h = x.hostname.replace(/^www\.|^m\.|^music\./, ''); let id = '';
  if (h === 'youtu.be') id = x.pathname.slice(1).split('/')[0];
  else if (h === 'youtube.com') id = x.searchParams.get('v') || (x.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/) || [])[1] || '';
  return /^[\w-]{6,20}$/.test(id) ? id : '' } catch (e) { return '' } };
const ytPic = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const OEMBED = [[/(^|\.)spotify\.com$/, u => `https://open.spotify.com/oembed?url=${encodeURIComponent(u)}`], [/(^|\.)vimeo\.com$/, u => `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(u)}`]];
const okPic = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : '' } catch (e) { return '' } };
async function lookUp(u) {
  const h = host(u), y = ytId(u); if (y) return { pic: ytPic(y) };
  const o = OEMBED.find(([re]) => re.test(h)); if (!o) return {};
  try { const ac = new AbortController(), tid = setTimeout(() => ac.abort(), 5000);
    const r = await fetch(o[1](u), { signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); clearTimeout(tid); if (!r.ok) return {};
    const j = await r.json(); return { pic: okPic(j.thumbnail_url || ''), title: String(j.title || '').slice(0, 120) } } catch (e) { return {} }
}

/* ---------- pictures you choose: small, private, and shown at once from a tiny copy ---------- */
async function shrink(file, edge, q) {
  const u = URL.createObjectURL(file);
  try { const im = new Image(); im.src = u; await im.decode(); const w0 = im.naturalWidth, h0 = im.naturalHeight; if (!w0 || !h0) throw Error('size');
    const k = Math.min(1, edge / Math.max(w0, h0)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return { blob: await new Promise(r => c.toBlob(r, 'image/jpeg', q)), url: c.toDataURL('image/jpeg', q) } } finally { URL.revokeObjectURL(u) }
}
const store = () => window.Cloud && Cloud.files && Cloud.user ? Cloud.files.from(BUCKET) : null;
async function keepPic(file) {
  const small = await shrink(file, 96, .6), s = store();
  if (s) { try { const big = await shrink(file, 640, .78), p = `${Cloud.user}/link-${G.uid()}.jpg`;
    const { error } = await s.upload(p, big.blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '31536000' }); if (error) throw error;
    return { p, th: small.url } } catch (e) {} }
  /* not signed in, or the files are full: keep a modest copy in the journal itself */
  const mid = await shrink(file, 240, .7); return { th: mid.url, inline: 1 };
}
const dropPic = l => { const s = store(); if (s && l && l.img && l.img.p && l.img.p.startsWith(Cloud.user + '/')) s.remove([l.img.p]).catch(() => {}) };
const URLS = new Map(), urlOf = p => { const c = URLS.get(p); return c && Date.now() - c.at < 50 * 60000 ? c.u : '' };
let signT = null;
function fillPics() { clearTimeout(signT); signT = setTimeout(async () => {
  const L = [...document.querySelectorAll('img[data-r17p]')]; if (!L.length) return; const s = store(); if (!s) return;
  const need = [...new Set(L.map(i => i.dataset.r17p))].filter(p => p.startsWith(Cloud.user + '/') && !urlOf(p)).slice(0, 60);
  if (need.length) { try { const { data } = await s.createSignedUrls(need, 3600); (data || []).forEach(r => { if (r && r.signedUrl && !r.error) URLS.set(r.path, { u: r.signedUrl, at: Date.now() }) }) } catch (e) {} }
  L.forEach(i => { const u = urlOf(i.dataset.r17p); if (u && i.getAttribute('src') !== u) { const n = new Image(); n.onload = () => { if (i.isConnected) i.src = u }; n.src = u } }) }, 120) }

/* ---------- the cards ---------- */
let form = null, busy = false, sure = '';
const picOf = l => l.img ? (l.img.p ? l.img.th || '' : l.img.th || l.img.src || '') : '';
function card(l) {
  const src = picOf(l), nm = l.n || siteName(l.u) || 'A link', st = siteName(l.u);
  const pic = src ? `<img src="${esc(src)}" alt=""${l.img && l.img.p ? ` data-r17p="${esc(l.img.p)}"` : ''} loading="lazy" decoding="async" referrerpolicy="no-referrer">` : `<span class="r17-wash" aria-hidden="true">${esc((st || nm).slice(0, 1).toUpperCase())}</span>`;
  return `<li class="r17-card"><a href="${esc(l.u)}" target="_blank" rel="noopener noreferrer"><span class="r17-pic">${pic}</span><span class="r17-t">${esc(nm)}</span>${st && st !== nm ? `<span class="r17-s">${esc(st)}</span>` : ''}</a>
   <div class="r17-acts"><button type="button" class="plainb" data-r17="edit" data-x="${esc(l.id)}">Change</button><button type="button" class="plainb" data-r17="del" data-x="${esc(l.id)}">${sure === l.id ? 'Tap again to remove' : 'Remove'}</button></div></li>`;
}
function formHTML() {
  const f = form, pv = f.img ? picOf(f) : f.pic || '';
  return `<div class="r17-form"><div class="fg"><div class="f" style="grid-column:1/-1"><label for="r17u">Link</label><input class="in" id="r17u" data-r17f="u" inputmode="url" autocomplete="off" placeholder="Paste a playlist, video or page" value="${esc(f.u || '')}"></div>
   <div class="f" style="grid-column:1/-1"><label for="r17n">Name it (optional)</label><input class="in" id="r17n" data-r17f="n" maxlength="120" placeholder="Songs for the Tuning In chapter" value="${esc(f.n || '')}"></div></div>
   <div class="r17-pick"><span class="r17-pic r17-pv">${pv ? `<img src="${esc(pv)}" alt="">` : '<span class="r17-wash" aria-hidden="true">?</span>'}</span>
    <div><p class="note">${pv ? (f.img ? 'Your picture.' : 'The site’s own picture.') : 'No picture yet. Choose one, or leave it and the card shows a soft wash.'}</p>
    <div class="row"><label class="btn sm r17-file">Choose a picture<input type="file" accept="image/*" id="r17f"></label>${pv ? '<button type="button" class="btn sm" data-r17="nopic">No picture</button>' : ''}</div></div></div>
   <p class="note" role="status" id="r17m">${esc(f.msg || '')}</p>
   <div class="row"><button type="button" class="btn p" data-r17="save"${busy ? ' disabled' : ''}>${f.id ? 'Save the link' : 'Add the link'}</button><button type="button" class="btn" data-r17="cancel">Cancel</button></div></div>`;
}
function block() {
  const pg = page(); if (!pg) return '';
  const L = linksOf(pg);
  return `<div class="r16-fs r17-links"><h3>Links and playlists</h3><p class="note">Songs, videos or pages that go with this part. Each one shows as a picture card.</p>
   ${L.length ? `<ul class="r17-grid">${L.map(card).join('')}</ul>` : ''}
   ${form ? formHTML() : L.length < MAX ? `<div class="row"><button type="button" class="btn sm" data-r17="new">+ Add a link</button></div>` : '<p class="note">This page holds 12 links. Remove one to add another.</p>'}</div>`;
}

/* the block goes at the end of the journal page, above “Saved as you write” */
const t0 = V.tmpl;
V.tmpl = function () {
  const h = t0.apply(this, arguments);
  try { if (!page()) { form = null; return h } const mark = '<p class="note">Saved as you write.</p></section>', i = h.indexOf(mark);
    return i < 0 ? h : h.slice(0, i) + block() + h.slice(i) } catch (e) { console.error('[round17]', e); return h }
};
let lastPg = null;
const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments);
  try { const pg = route() === 'tmpl' ? page() : null, id = pg ? pg.id || '?' : null; if (id !== lastPg) { if (lastPg) form = null; lastPg = id; sure = '' } if (pg) fillPics() } catch (e) {} return out };

/* ---------- typing, choosing and saving ---------- */
let lookT = null;
document.addEventListener('input', e => { const t = e.target; if (!form || !t.dataset || !t.dataset.r17f) return; form[t.dataset.r17f] = t.value.slice(0, t.dataset.r17f === 'u' ? 2000 : 120);
  if (t.dataset.r17f === 'u') { clearTimeout(lookT); lookT = setTimeout(async () => { const u = cleanURL(form && form.u); if (!u || !form || form.img) return; const r = await lookUp(u); if (!form || cleanURL(form.u) !== u) return;
    let ch = false; if (r.pic && form.pic !== r.pic) { form.pic = r.pic; ch = true } if (r.title && !form.n) { form.n = r.title; ch = true } if (ch) draw() }, 600) } });
document.addEventListener('change', async e => { const t = e.target; if (t.id !== 'r17f' || !form || !t.files || !t.files[0]) return; const f = t.files[0]; t.value = '';
  if (!/^image\//.test(f.type || '') && !/\.(heic|heif)$/i.test(f.name || '')) { form.msg = 'That isn’t a picture.'; draw(); return }
  busy = true; form.msg = 'Getting the picture ready…'; draw();
  try { const was = form.img; form.img = await keepPic(f); if (was && was !== (form.orig || {}).img) dropPic({ img: was }); form.msg = form.img.inline ? 'Kept on this page. Sign in to keep pictures in your private journal files.' : '' }
  catch (er) { form.msg = 'That picture couldn’t be read. Try a JPEG or PNG.' }
  busy = false; draw() });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-r17]'); if (!t) return; const a = t.dataset.r17, pg = page(); if (!pg) return; const L = linksOf(pg);
  if (!form && !['new', 'edit', 'del'].includes(a)) return;
  if (a === 'new') { form = { u: '', n: '' }; sure = ''; draw(); setTimeout(() => { const i = $('#r17u'); if (i) i.focus() }, 30); return }
  if (a === 'edit') { const l = L.find(x => x.id === t.dataset.x); if (!l) return; form = { id: l.id, u: l.u, n: l.n || '', img: l.img && (l.img.p || l.img.inline) ? l.img : null, pic: l.img && l.img.src || '', orig: l }; sure = ''; draw(); return }
  if (a === 'nopic') { if (form.img && form.img !== (form.orig || {}).img) dropPic({ img: form.img }); form.img = null; form.pic = ''; form.nopic = 1; draw(); return }
  if (a === 'cancel') { if (form && form.img && form.img !== (form.orig || {}).img) dropPic({ img: form.img }); form = null; draw(); return }
  if (a === 'save') { if (busy) return; const u = cleanURL(form.u); if (!u) { form.msg = 'Paste a link that starts with https://'; draw(); return }
    const img = form.img ? form.img : form.pic && !form.nopic ? { src: form.pic } : null, l = { id: form.id || G.uid(), u, n: (form.n || '').trim().slice(0, 120), img, at: Date.now() };
    if (form.orig && form.orig.img && form.orig.img !== form.img) dropPic(form.orig);
    const i = L.findIndex(x => x.id === l.id); if (i >= 0) L[i] = l; else L.push(l);
    pg.links = L.slice(0, MAX); pg.at = Date.now(); form = null; keep(); draw(); toast(i >= 0 ? 'Link saved.' : 'Link added.'); return }
  if (a === 'del') { const id = t.dataset.x; if (sure !== id) { sure = id; draw(); return } const l = L.find(x => x.id === id); dropPic(l); pg.links = L.filter(x => x.id !== id); sure = ''; pg.at = Date.now(); keep(); draw(); return }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && form && route() === 'tmpl') { form = null; draw() } });

/* ---------- the garden's story ---------- */
try { const st = T.story; if (Array.isArray(st) && !st.some(x => /Round 17/.test(x[1]))) st.push(['December 13, 2026', 'Round 17: a quieter page', ['Links with pictures on every journal page, for playlists and videos', 'The painted corner flowers are gone from the inner pages, so each screen has one picture']]) } catch (e) {}

G.render();
})();
