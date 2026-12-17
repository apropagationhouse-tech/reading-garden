/* Reading Garden, Round 19: Round 18's field look and collector's seals, carried onto the live garden.
   The live picture links (round17.js) and heritage flowers (round17-flowers.js) stay exactly as they are.
   Seals are kept inside r16 so they travel with the rest of the garden between devices.
   Needs window.RG (app.js). No new SQL. */
(() => {
const G = window.RG; if (!G || !G.V) return;
const V = G.V, esc = G.esc, S = () => G.S;
const H6 = window.RG6H || {};
const $ = s => document.querySelector(s);
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0 };
const R = () => { const s = S(); if (!s.r16 || typeof s.r16 !== 'object') s.r16 = {}; const r = s.r16; if (!r.r18 || typeof r.r18 !== 'object' || Array.isArray(r.r18)) r.r18 = {}; return r.r18 };
const keep = () => G.save('meta');
const toast = m => { try { G.toast(m) } catch (e) {} };
const today = () => (G.todayISO ? G.todayISO() : new Date().toISOString().slice(0, 10));
const prettyD = d => { try { return new Date(d + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) } catch (e) { return d } };
const tab = (k, n) => { const t = G.TABS.find(x => x[0] === k); if (t) t[1] = n; else G.TABS.push([k, n]) };
tab('seals', 'Collector’s seals');
const grp = n => G.MOREG.find(g => g[0] === n);
{ const g = grp('Your reading'); if (g && !g[1].some(x => x[0] === 'seals')) g[1].push(['seals', 'Collector’s seals', 'Quiet milestones, pressed like seals']) }

/* =========================================================================
   2. Collector's seals
   ========================================================================= */
const IC = {
  flower: 'M53.5 41.0a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0M62.1 47.2a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0M58.8 57.3a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0M48.2 57.3a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0M44.9 47.2a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0M56.8 50.0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0M60 60v24M60 74c-6-6-12-6-14-4M60 78c5-5 10-6 13-4',
  bouquet: 'M60 82V58M60 58l-12-14M60 58l12-14M60 58V40M48 44a6 6 0 1 1 0-.1M72 44a6 6 0 1 1 0-.1M60 40a6 6 0 1 1 0-.1M50 70h20l-10 14z',
  meadow: 'M36 80h48M42 80c0-10 2-18 6-24M48 80c2-12 6-20 12-26M66 80c0-8 3-16 8-20M78 80c-1-7-3-12-6-16M48 56a4 4 0 1 1 0-.1M60 54a4 4 0 1 1 0-.1M74 60a4 4 0 1 1 0-.1',
  guide: 'M40 42h16c3 0 4 2 4 4v34c0-2-1-4-4-4H40zM80 42H64c-3 0-4 2-4 4v34c0-2 1-4 4-4h16zM45 52h9M45 60h9M66 52h9M66 60h9',
  quill: 'M78 38C62 40 50 54 46 76l4 2c4-8 10-14 18-18-6 0-10 0-12-2 8 0 14-4 18-10-4 0-7 0-9-1 6-2 10-5 13-9zM46 76l-4 8',
  page: 'M44 38h24l10 10v34H44zM68 38v10h10M50 56h22M50 64h22M50 72h14',
  path: 'M48 84c0-10 22-10 22-20s-18-8-18-18 14-10 18-10M44 84h8M66 64h8M48 46h8M66 36h8',
  sun: 'M60 50a10 10 0 1 1 0 20 10 10 0 1 1 0-20zM60 38v6M60 76v6M38 60h6M76 60h6M45 45l4 4M71 71l4 4M45 75l4-4M71 49l4-4',
  moon: 'M70 40a20 20 0 1 0 8 30 16 16 0 1 1-8-30z',
  bird: 'M38 58c8-6 16-6 22 0 6-8 14-12 24-12-4 4-6 8-8 12l10 2-10 4c-4 8-12 12-22 12l-4 8-2-8c-4-2-8-6-10-12z',
  record: 'M60 40a20 20 0 1 1 0 40 20 20 0 1 1 0-40zM60 54a6 6 0 1 1 0 12 6 6 0 1 1 0-12zM74 34l8 4-12 18',
  heart: 'M60 80C46 70 38 62 38 52c0-6 5-11 11-11 5 0 9 3 11 7 2-4 6-7 11-7 6 0 11 5 11 11 0 10-8 18-22 28z',
  mic: 'M60 40a7 7 0 0 1 7 7v12a7 7 0 0 1-14 0V47a7 7 0 0 1 7-7zM46 58a14 14 0 0 0 28 0M60 72v10M52 82h16'
};
const SEALS = [
  ['Blooms', 'Books that finished growing.', [
    ['b1', 'First bloom', 'flower', 'sage', 'Your first finished book.', st => st.read >= 1],
    ['b10', 'Ten blooms', 'flower', 'moss', 'Ten finished books.', st => st.read >= 10],
    ['b25', 'A full bed', 'flower', 'terra', 'Twenty-five finished books.', st => st.read >= 25],
    ['b50', 'Fifty blooms', 'bouquet', 'amber', 'Fifty finished books.', st => st.read >= 50],
    ['b100', 'A hundred blooms', 'bouquet', 'martin', 'A hundred finished books.', st => st.read >= 100],
    ['b150', 'A walled garden', 'meadow', 'moss', 'A hundred and fifty finished books.', st => st.read >= 150, st => st.read >= 100],
    ['b200', 'An orchard of books', 'meadow', 'terra', 'Two hundred finished books.', st => st.read >= 200, st => st.read >= 150]]],
  ['The thrill of noticing', 'A range of kinds, not a race.', [
    ['v3', 'A mixed bouquet', 'bouquet', 'periw', 'Three kinds of flower, from three genres.', st => st.kinds >= 3],
    ['v6', 'A wild meadow', 'meadow', 'olive', 'Six kinds of flower.', st => st.kinds >= 6],
    ['v10', 'A whole field guide', 'guide', 'teal', 'Ten kinds of flower.', st => st.kinds >= 10],
    ['rr', 'An old friend', 'heart', 'terra', 'A book you came back to and read again.', st => st.reread >= 1]]],
  ['Keepsakes', 'What you kept along the way.', [
    ['q1', 'First pressed line', 'quill', 'martin', 'One line kept in Quotes.', st => st.quotes >= 1],
    ['q25', 'A full flower press', 'quill', 'periw', 'Twenty-five lines kept.', st => st.quotes >= 25],
    ['j1', 'First page written', 'page', 'umber', 'A journal page, or a page of a template journal.', st => st.pages >= 1],
    ['path', 'Walked the whole path', 'path', 'moss', 'Every box ticked on a journal’s tracker, like all 78 areas of thought.', st => st.paths >= 1],
    ['d7', 'Seven reading days', 'sun', 'amber', 'Seven days with reading logged.', st => st.days >= 7],
    ['d30', 'A month of reading days', 'moon', 'martin', 'Thirty days with reading logged.', st => st.days >= 30]]],
  ['Seasons and sounds', 'Things that only happen if you’re there.', [
    ['pod', 'Heard it on the air', 'mic', 'olive', 'A podcast episode in your podcast log.', st => st.pods >= 1],
    ['rec', 'Needle on the record', 'record', 'teal', 'A sound played on the cottage record player.', st => !!R().rec],
    ['mar', 'The martins came home', 'bird', 'periw', 'Opened your garden while the purple martins are here, mid-February to July.', st => !!R().mar]]]];
const ALL = SEALS.flatMap(g => g[2]);
const statsNow = () => {
  const s = S(), books = s.books || [], read = books.filter(G.isRead), gl = H6.gl || (g => Array.isArray(g) ? g : g ? [g] : []);
  const kinds = new Set(); read.forEach(b => gl(b.genre).forEach(g => kinds.add(String(g).trim().toLowerCase())));
  const te = (s.r16 && s.r16.te && typeof s.r16.te === 'object') ? Object.values(s.r16.te).filter(Boolean) : [];
  const tpl = id => ((s.r16 && s.r16.tp) || []).find(x => x.id === id);
  let paths = 0; te.forEach(e => { const n = e.t === 'b-chapter' ? 78 : num(((tpl(e.t) || {}).tracker || {}).n); if (n > 0) { const d = Object.values(e.tr || {}).filter(x => x && x.done).length; if (d >= n) paths++ } });
  const tPages = te.reduce((a, e) => a + (Array.isArray(e.pages) ? e.pages.filter(p => p && p.a && Object.values(p.a).some(v => v && (typeof v === 'string' ? v.trim() : Object.values(v).some(Boolean)))).length : 0), 0);
  return { read: read.length, reread: books.filter(b => b.status === 'reread').length, kinds: kinds.size, quotes: (s.quotes || []).length,
    pages: (s.journal || []).length + tPages, paths, days: new Set((s.days || []).filter(x => num(x.m) > 0 || num(x.p) > 0).map(x => x.d)).size,
    pods: ((s.r16 && s.r16.pods) || []).length };
};
const SC = { sage: '#6f8160', moss: '#4e5d42', olive: '#77753f', amber: '#c98a34', terra: '#a8664f', periw: '#6a6f9a', martin: '#34386e', teal: '#4f8481', umber: '#635a4e' };
const scallop = (cx, cy, r, n, d) => { let p = ''; for (let i = 0; i <= n * 2; i++) { const a = Math.PI * i / n, rr = i % 2 ? r - d : r; p += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}` } return p + 'Z' };
const EDGE = scallop(60, 60, 56, 30, 2.6);
function sealSVG(def, no, on, size) {
  const [id, name, ic, col] = def, c = SC[col] || SC.moss, pid = 'r17p-' + id + (size || ''), up = name.toUpperCase();
  return `<svg class="r17-seal${on ? ' on' : ''}" viewBox="0 0 120 120" width="${size || 112}" height="${size || 112}" role="img" aria-label="${esc(name)}${on ? '' : ', not yet'}" style="--sc:${c}">
   <defs><path id="${pid}" d="M60 60m-41 0a41 41 0 1 1 82 0a41 41 0 1 1-82 0"/></defs>
   ${on ? `<path d="${EDGE}" class="r17-wax"/><circle cx="60" cy="60" r="49" class="r17-r1"/><circle cx="60" cy="60" r="34" class="r17-r2"/>`
        : `<circle cx="60" cy="60" r="54" class="r17-slot"/><circle cx="60" cy="60" r="46" class="r17-slot2"/>`}
   <text class="r17-st"><textPath href="#${pid}" startOffset="25%" text-anchor="middle">${esc(up.length > 26 ? up.slice(0, 26) : up)}  ·  ${String(no).padStart(2, '0')}</textPath></text>
   <g class="r17-ic" transform="translate(60 61) scale(.62) translate(-60 -60)"><path d="${IC[ic] || IC.flower}"/></g></svg>`;
}
let fresh = [], primed = false;
function checkSeals() {
  const r = R(); let first = false; if (!r.seals || typeof r.seals !== 'object' || Array.isArray(r.seals)) { r.seals = {}; first = true }
  try { if (G.martinSeason && !sessionStorage.getItem('rg16-ms') && /^(scout|colony)$/.test(G.martinSeason()) && !r.mar) r.mar = today() } catch (e) {}
  const st = statsNow(), got = [];
  ALL.forEach(d => { if (!r.seals[d[0]] && d[5](st)) { r.seals[d[0]] = first ? 'early' : today(); if (!first) got.push(d) } });
  if (first || got.length) keep();
  if (got.length && primed) { fresh.push(...got.map(d => d[0])); const n = got[got.length - 1][1]; if (!$('#r10cel')) toast(got.length > 1 ? `${got.length} new seals pressed. They’re under More, Collector’s seals.` : `A new seal: ${n}. It’s under More, Collector’s seals.`) }
  primed = true;
  /* the quiet milestone card from Round 10 shows the matching seal */
  const cel = $('#r10cel'); if (cel && !cel.querySelector('.r17-seal')) { const m = (cel.querySelector('.r10-big') || {}).textContent || '', n = parseInt(m, 10), d = ALL.find(x => x[0] === 'b' + n);
    if (d) { const no = ALL.indexOf(d) + 1; cel.querySelector('.r10-big').insertAdjacentHTML('beforebegin', `<div class="r17-celseal">${sealSVG(d, no, true, 96)}</div>`); const b = cel.querySelector('[data-r10="celok"]'); if (b) b.insertAdjacentHTML('afterend', ' <a class="btn" href="#seals" data-r10="celok">See your seals</a>') } }
}
window.addEventListener('rg-sound', e => { if (e.detail && !R().rec) { R().rec = today(); checkSeals() } });
V.seals = () => {
  const r = R(), sd = r.seals || {}, n = ALL.filter(d => sd[d[0]]).length;
  const out = `<div class="r17-case"><p class="r17-count"><b>${n}</b> of ${ALL.filter(d => !d[6] || d[6](statsNow()) || sd[d[0]]).length} seals pressed</p>
   ${SEALS.map(([h, sub, L]) => `<section class="panel r17-sg"><h2>${esc(h)}</h2><p class="note">${esc(sub)}</p><div class="r17-sl">${L.filter(d => !d[6] || sd[d[0]] || d[6](statsNow())).map(d => { const on = !!sd[d[0]], no = ALL.indexOf(d) + 1;
     return `<figure class="r17-sf${on ? ' on' : ''}${fresh.includes(d[0]) ? ' fresh' : ''}" style="--tilt:${((no * 37) % 11 - 5) * .9}deg">${sealSVG(d, no, on)}<figcaption><b>${esc(d[1])}</b><small>${on ? (sd[d[0]] === 'early' ? 'Already yours' : `Pressed ${esc(prettyD(sd[d[0]]))}`) : esc(d[4])}</small></figcaption></figure>` }).join('')}</div></section>`).join('')}
   <p class="note">Seals stay once they’re pressed, even if a book moves or a line is deleted. There’s no clock on any of them.</p></div>`;
  setTimeout(() => { fresh = [] }, 2400); return out;
};

/* =========================================================================
   3. The field-journal look. From Round 18 it is the garden's look on every device
   (index.html also carries data-field, so the page never flashes the old colors).
   ========================================================================= */
document.documentElement.setAttribute('data-field', '');
try { localStorage.removeItem('rg17-field') } catch (e) {}

const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { checkSeals() } catch (e) { console.error('[round18-seals]', e) } return out };
G.render();
})();
