/* Reading Garden, Round 5: watercolor flowers for the living garden.
   Paints the daffodil, hellebore and winter berries from Keaton's art sheet in layered SVG:
   soft pigment gradients, darker wet edges, fine veins and hand-drawn wobble in every petal.
   No filters on anything that moves, so the sway stays smooth on phones.
   Needs the window.RG bridge line in app.js (Round 5 version). */
(() => {
const G = window.RG; if (!G || !G.BLOOM) return;
const { BLOOM, FK, STEM, GLEAF, hexMix } = G, GA = 137.50776;
const f1 = v => (+v).toFixed(1), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/* small seeded random, so a petal keeps the same hand-drawn wobble every frame */
const rnd = s => () => { s = Math.imul(s ^ s >>> 15, 2246822507) ^ Math.imul(s ^ s >>> 13, 3266489909); return ((s ^= s >>> 16) >>> 0) / 4294967296 };
const hash = str => { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };

/* ---------- the three watercolor kinds ---------- */
Object.assign(BLOOM, {
 daff: { n: 6, a: '#fdf5e1', z: '#f0a62c', seed: 0 },   /* cream perianth, golden trumpet */
 hell: { n: 5, a: '#ecd6e8', z: '#93508c', seed: 0 },   /* blush petals, mauve veins */
 berry: { n: 0, a: '#d23b33', z: '#7d1c1d', seed: 0 } }); /* holly-red berries */
Object.assign(STEM, { daff: ['#5f7748', '#8da27a'], hell: ['#4f6a3a', '#7c9460'], berry: ['#55683f', '#7f9460'] });
/* leaves: daffodil straps, hellebore toothed blades, holly. Each carries a thin reversed sliver, so a pale midrib shows through. */
Object.assign(GLEAF, {
 daff: 'M0 0C9-6 22-16 50-24C40-12 24-3 0 0Z M4-1C18-7 32-14 44-20C30-12 18-6 4-1Z',
 hell: 'M0 0C4-9 10-14 16-16L19-13L23-19L27-15L32-21L35-16L41-20L42-14L48-15C42-4 22 6 0 0Z M5-1C16-6 28-10 40-13C28-8 16-4 5-1Z',
 berry: 'M0 0C3-7 6-9 10-10L11-15L15-11L20-16L22-10L28-14L28-8L35-10L33-4L40-3C30 4 14 6 0 0Z M4-1C14-4 24-5 34-5C24-3 14-2 4-1Z' });
/* the picker lists the watercolor kinds first */
const old = { ...FK }; Object.keys(FK).forEach(k => delete FK[k]);
Object.assign(FK, { daff: 'Daffodil', hell: 'Hellebore', berry: 'Winter berries' }, old);

/* by genre: lush petals become hellebores, bright ones daffodils, lavender becomes berries */
const MAP = { rose: 'hell', leaf: 'hell', lis: 'hell', dah: 'hell', ivy: 'hell', cos: 'hell', swp: 'hell', zin: 'hell', herb: 'daff', fern: 'daff', succ: 'daff', lav: 'berry' };
G.fkOf = b => b && b.fl && BLOOM[b.fl.k] ? b.fl.k : MAP[G.species(b)] || 'hell';

/* ---------- shared gradients, one set per colour pair ---------- */
const defs = (id, html) => `<defs>${html}</defs>`;
const gid = (k, a, z) => 'wc' + k + hash(a + z).toString(36);

/* a petal outline: base at 0,0, tip at 0,-l. w is half width; wob gives each one its own hand */
function petalPath(l, w, r, tip = .14, round = .6) {
  const j = () => (r() - .5) * .12, a = w * (1 + j()), b = w * (1 + j());
  return `M0 0C${f1(a * .55)} ${f1(-l * .08)} ${f1(a * 1.02)} ${f1(-l * (.38 + j()))} ${f1(a * round)} ${f1(-l * (.78 + j() * .4))}C${f1(a * .35)} ${f1(-l * .92)} ${f1(w * tip)} ${f1(-l * .985)} 0 ${f1(-l)}C${f1(-b * tip)} ${f1(-l * .985)} ${f1(-b * .35)} ${f1(-l * .92)} ${f1(-b * round)} ${f1(-l * (.78 + j() * .4))}C${f1(-b * 1.02)} ${f1(-l * (.38 + j()))} ${f1(-b * .55)} ${f1(-l * .08)} 0 0Z` }

/* ---------- daffodil ---------- */
/* dry-brush streaks along a petal, like the brush marks in the art */
function streaks(l, w, r, c, op, n = 5) { let s = '';
  for (let i = 0; i < n; i++) { const x = (r() - .5) * w * 1.1, y0 = -l * (.08 + r() * .12), y1 = -l * (.45 + r() * .4); s += `M${f1(x * .3)} ${f1(y0)}Q${f1(x * 1.05)} ${f1((y0 + y1) / 2)} ${f1(x * .7)} ${f1(y1)}` }
  return `<path d="${s}" stroke="${c}" stroke-width=".7" stroke-opacity="${op}" fill="none" stroke-linecap="round"/>` }
/* the shadow side of a petal: a wash down one half */
const side = (l, w, c, op, dir = 1) => `<path d="M0 0C${f1(dir * w * .55)} ${f1(-l * .1)} ${f1(dir * w * 1)} ${f1(-l * .4)} ${f1(dir * w * .55)} ${f1(-l * .8)}C${f1(dir * w * .3)} ${f1(-l * .92)} ${f1(dir * w * .08)} ${f1(-l * .97)} 0 ${f1(-l)}C${f1(dir * w * .2)} ${f1(-l * .6)} ${f1(dir * w * .15)} ${f1(-l * .3)} 0 0Z" fill="${c}" opacity="${op}"/>`;
function daffodil(o, g, pal, seed) {
  const a = pal ? pal.a : BLOOM.daff.a, z = pal ? pal.z : BLOOM.daff.z, id = gid('d', a, z), r = rnd(seed);
  const ink = hexMix(a, '#5a3d18', .62), warm = hexMix(a, '#e2a560', .38), ochre = hexMix(z, '#8a4a10', .3), deep = hexMix(z, '#6a2c06', .5), rim = hexMix(z, '#fff0b8', .35);
  let h = defs(id, `<linearGradient id="${id}p" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${warm}"/><stop offset=".3" stop-color="${hexMix(a, warm, .35)}"/><stop offset=".7" stop-color="${a}"/><stop offset="1" stop-color="${hexMix(a, '#ffffff', .3)}"/></linearGradient>
   <radialGradient id="${id}c" cx="0" cy="0" r="16" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${deep}"/><stop offset=".38" stop-color="${ochre}"/><stop offset=".72" stop-color="${z}"/><stop offset="1" stop-color="${rim}"/></radialGradient>
   <radialGradient id="${id}s" cx="0" cy="0" r="22" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8a5a1a" stop-opacity=".4"/><stop offset="1" stop-color="#8a5a1a" stop-opacity="0"/></radialGradient>`);
  const open = .35 + .65 * o, L = 41 * open, W = 15 + 5 * o;
  const one = (rot, l, w, back) => { const d = petalPath(l, w, r, .03, .5), dir = r() < .5 ? -1 : 1;
    return `<g transform="rotate(${f1(rot)})"><g class="pt" style="--a:1.2deg;animation-delay:-${f1(r() * 6)}s"><path d="${d}" fill="url(#${id}p)"/>
     ${side(l, w, warm, back ? .45 : .3, dir)}${back ? `<path d="${d}" fill="${hexMix(warm, '#c08a50', .3)}" opacity=".14"/>` : ''}
     <path d="${petalPath(l * .7, w * .38, r, .2, .5)}" transform="translate(${f1(-dir * w * .25)} ${f1(-l * .16)})" fill="#ffffff" opacity=".42"/>
     ${streaks(l, w, r, ink, .16, 6)}<path d="M0 ${f1(-l * .1)}Q${f1((r() - .5) * 2)} ${f1(-l * .5)} 0 ${f1(-l * .86)}" stroke="${ink}" stroke-width=".55" stroke-opacity=".35" fill="none"/>
     <path d="${d}" fill="none" stroke="${ink}" stroke-width=".85" stroke-opacity=".72" stroke-linejoin="round"/></g></g>` };
  /* three outer sepals behind, three petals in front, a little turned like the ones in the art */
  [30, 150, 270].forEach(a2 => h += one(a2 + (r() - .5) * 8, L * 1.04, W * 1.04, 1));
  [90, 210, 330].forEach(a2 => h += one(a2 + (r() - .5) * 8, L * .97, W, 0));
  if (o > .25) { const k = smooth((o - .25) / .6), R = 13 * k + 3, n = 26; let ruff = '', fr = '', tips = '';
    const pt = i => { const t = i / n * Math.PI * 2, rr = R * (i % 2 ? .93 : 1.04) * (1 + (r() - .5) * .07); return [Math.cos(t) * rr, Math.sin(t) * rr] };
    const P = Array.from({ length: n }, (_, i) => pt(i)); ruff = `M${f1(P[0][0])} ${f1(P[0][1])}`;
    for (let i = 0; i < n; i++) { const q = P[(i + 1) % n], m = [(P[i][0] + q[0]) / 2, (P[i][1] + q[1]) / 2]; ruff += `Q${f1(P[i][0])} ${f1(P[i][1])} ${f1(m[0])} ${f1(m[1])}` }
    for (let i = 0; i < n; i++) { const t = (i + .5) / n * Math.PI * 2, a1 = R * (.35 + r() * .1), a2 = R * (.88 + r() * .08); fr += `M${f1(Math.cos(t) * a1)} ${f1(Math.sin(t) * a1)}L${f1(Math.cos(t) * a2)} ${f1(Math.sin(t) * a2)}`;
      if (i % 2) tips += `<circle cx="${f1(Math.cos(t) * R * .98)}" cy="${f1(Math.sin(t) * R * .98)}" r=".9" fill="${rim}"/>` }
    h += `<circle r="${f1(R * 1.5)}" fill="url(#${id}s)"/><path d="${ruff}Z" fill="url(#${id}c)"/>
     <path d="${fr}" stroke="${deep}" stroke-width=".65" stroke-opacity=".45"/>${tips}
     <path d="${ruff}Z" fill="none" stroke="${hexMix(deep, '#3a1a04', .3)}" stroke-width=".9" stroke-opacity=".7" stroke-linejoin="round"/>
     <circle r="${f1(R * .4)}" fill="${deep}" opacity=".6"/>`;
    for (let i = 0; i < 6; i++) { const t = i * 60 + 20, x = Math.cos(t * Math.PI / 180) * R * .27, y = Math.sin(t * Math.PI / 180) * R * .27; h += `<path d="M0 0L${f1(x)} ${f1(y)}" stroke="#f3dc93" stroke-width=".7"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.25" fill="#f7df8e" stroke="${ochre}" stroke-width=".3"/>` }
    h += `<circle r="1.4" fill="#a9b45c"/>` }
  return h }

/* ---------- hellebore ---------- */
function hellebore(o, g, pal, seed) {
  const a = pal ? pal.a : BLOOM.hell.a, z = pal ? pal.z : BLOOM.hell.z, id = gid('h', a, z), r = rnd(seed);
  const ink = hexMix(z, '#2a0e28', .45), dark = hexMix(z, '#3a1238', .18), cream = hexMix(a, '#fbf1d8', .55);
  let h = defs(id, `<radialGradient id="${id}p" cx="0" cy="0" r="40" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${dark}"/><stop offset=".28" stop-color="${z}"/><stop offset=".52" stop-color="${hexMix(z, a, .55)}"/><stop offset=".8" stop-color="${a}"/><stop offset="1" stop-color="${cream}"/></radialGradient>
   <radialGradient id="${id}b" cx="0" cy="0" r="40" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${hexMix(dark, '#1a0818', .2)}"/><stop offset=".4" stop-color="${hexMix(z, a, .25)}"/><stop offset="1" stop-color="${hexMix(a, z, .3)}"/></radialGradient>`);
  const open = .3 + .7 * o, L = 38 * open, W = 21 + 6 * o;
  const one = (rot, l, w, fill, k, front) => { const d = petalPath(l, w, r, .06, .82); let v = '', v2 = '';
    for (let i = -4; i <= 4; i++) { const x = i * w * .17, bend = (r() - .5) * 3, end = .5 + r() * .3; const seg = `M${f1(x * .12)} ${f1(-l * .06)}Q${f1(x * .75 + bend)} ${f1(-l * end * .55)} ${f1(x * .95)} ${f1(-l * end)}`; if (Math.abs(i) % 2) v2 += seg; else v += seg }
    return `<g transform="rotate(${f1(rot)}) scale(${k})"><g class="pt" style="--a:1deg;animation-delay:-${f1(r() * 6)}s"><path d="${d}" fill="url(#${fill})"/>
     <path d="${v}" stroke="${dark}" stroke-width="1.3" stroke-opacity=".32" fill="none" stroke-linecap="round"/><path d="${v2}" stroke="${ink}" stroke-width=".5" stroke-opacity=".45" fill="none" stroke-linecap="round"/>
     ${front ? `<path d="${petalPath(l * .5, w * .55, r, .2, .8)}" transform="translate(${f1((r() - .5) * w * .5)} ${f1(-l * .42)})" fill="#fff4cf" opacity=".16"/>` : ''}
     <path d="${d}" fill="none" stroke="${ink}" stroke-width=".85" stroke-opacity=".7" stroke-linejoin="round"/></g></g>` };
  /* a quieter back layer gives the semi-double look of the hellebores in the art */
  for (let i = 0; i < 5; i++) h += one(i * 72 + 36 + (r() - .5) * 10, L * .9, W * .8, id + 'b', .98, 0);
  for (let i = 0; i < 5; i++) h += one(i * 72 + (r() - .5) * 10, L, W, id + 'p', 1, 1);
  if (o > .2) { const k = smooth((o - .2) / .6);
    h += `<circle r="${f1(11 * k)}" fill="${hexMix(dark, '#3a2a10', .4)}" opacity=".35"/>`;
    for (let i = 0; i < 10; i++) { const t = i * 36 * Math.PI / 180, x = Math.cos(t) * 7.5 * k, y = Math.sin(t) * 7.5 * k; h += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(2 * k)}" ry="${f1(1.3 * k)}" transform="rotate(${f1(i * 36)} ${f1(x)} ${f1(y)})" fill="#b7bf62" stroke="#5f6a26" stroke-width=".4"/>` }
    for (let i = 0; i < 46; i++) { const t = i * GA * Math.PI / 180, rr = (4.5 + (i % 5) * 1.9) * k, x = Math.cos(t) * rr, y = Math.sin(t) * rr; h += `<path d="M${f1(x * .25)} ${f1(y * .25)}L${f1(x)} ${f1(y)}" stroke="#e9dc9c" stroke-width=".55"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.05 * k + .2)}" fill="${i % 4 ? '#ecd062' : '#d1a83a'}" stroke="#8a6a1e" stroke-width=".3"/>` }
    for (let i = 0; i < 5; i++) h += `<ellipse cx="0" cy="${f1(-2.2 * k)}" rx="${f1(1.25 * k)}" ry="${f1(2.5 * k)}" transform="rotate(${i * 72})" fill="#9db25e" stroke="#556828" stroke-width=".35"/>` }
  return h }

/* ---------- winter berries ---------- */
function berry(x, y, rad, c, id, hi = 1) { return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad)}" fill="url(#${id})"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad)}" fill="none" stroke="${hexMix(c, '#200808', .45)}" stroke-width=".55" stroke-opacity=".6"/>${hi ? `<ellipse cx="${f1(x - rad * .35)}" cy="${f1(y - rad * .38)}" rx="${f1(rad * .28)}" ry="${f1(rad * .2)}" fill="#fff" opacity=".75"/>` : ''}<circle cx="${f1(x + rad * .1)}" cy="${f1(y + rad * .82)}" r="${f1(rad * .12)}" fill="#3a2418" opacity=".55"/>` }
const berryDef = (id, c) => `<radialGradient id="${id}" cx=".38" cy=".34" r=".72"><stop offset="0" stop-color="${hexMix(c, '#ffffff', .45)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${hexMix(c, '#2a0a0a', .45)}"/></radialGradient>`;
function berries(o, g, pal, seed) {
  const a = pal ? pal.a : BLOOM.berry.a, z = pal ? pal.z : BLOOM.berry.z, id = gid('b', a, z), r = rnd(seed);
  let h = defs(id, berryDef(id, a)), st = ''; const n = Math.round(3 + 6 * clamp(o * 1.2 + g * .15)), ripe = clamp(o * 1.4);
  const col = ripe > .5 ? a : hexMix('#9db86a', a, ripe * 2);
  for (let i = 0; i < n; i++) { const t = i * GA * Math.PI / 180, rr = 5.4 * Math.sqrt(i + .4), x = Math.cos(t) * rr, y = Math.sin(t) * rr * .85 - 6;
    st += `<path d="M0 6Q${f1(x * .4)} ${f1(y * .2 + 4)} ${f1(x)} ${f1(y)}" stroke="#6a4a30" stroke-width=".7" fill="none"/>`;
    h += berry(x, y, 4.6 + r() * 1.1, col, id, 1) }
  return st + h }

/* ---------- companions: berry sprig and a resting butterfly ---------- */
const BE = [['Holly red', '#c9362f'], ['Snowberry', '#f4efe2'], ['Blueberry', '#6f86b8'], ['Mistletoe', '#eef0d6']];
function sprig(c, seed) { const r = rnd(seed), id = 'wcs' + hash(c).toString(36); let h = `<defs>${berryDef(id, c)}</defs><path d="M0 0C-8-6-16-8-26-16" stroke="#6a4a30" stroke-width="1.1" fill="none"/>`;
  [[-26, -16], [-18, -10], [-30, -10], [-22, -22], [-12, -6]].forEach(([x, y]) => h += berry(x + (r() - .5) * 2, y + (r() - .5) * 2, 3.4 + r(), c, id));
  return h }
function butterfly() { return `<g class="wcbf"><g class="wcw"><path d="M0 0C-6-12-20-16-22-6C-23 2-12 4 0 0Z" fill="#e9a93a"/><path d="M0 0C-8 4-16 10-12 16C-8 19-2 10 0 0Z" fill="#f0bd52"/><path d="M0 0C-6-12-20-16-22-6C-23 2-12 4 0 0ZM0 0C-8 4-16 10-12 16C-8 19-2 10 0 0Z" fill="none" stroke="#6b4314" stroke-width=".8"/><path d="M-4-2C-10-7-15-9-18-6M-3 2C-7 6-10 10-10 13" stroke="#6b4314" stroke-width=".5" fill="none" opacity=".7"/><circle cx="-17" cy="-6" r="1.3" fill="#fff6d8"/><circle cx="-13" cy="-10" r="1" fill="#fff6d8"/></g>
  <g class="wcw r"><path d="M0 0C6-12 20-16 22-6C23 2 12 4 0 0Z" fill="#e39f30"/><path d="M0 0C8 4 16 10 12 16C8 19 2 10 0 0Z" fill="#eab148"/><path d="M0 0C6-12 20-16 22-6C23 2 12 4 0 0ZM0 0C8 4 16 10 12 16C8 19 2 10 0 0Z" fill="none" stroke="#6b4314" stroke-width=".8"/></g>
  <path d="M0-6V8" stroke="#3b2a1a" stroke-width="2" stroke-linecap="round"/><path d="M0-6C-2-12-4-14-6-15M0-6C2-12 4-14 6-15" stroke="#3b2a1a" stroke-width=".6" fill="none"/></g>` }

/* ---------- plugging in ---------- */
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x) };
const base = G.headSVG;
let cur = null; /* the book being painted, for companions and the per-book wobble */
G.headSVG = function (kind, o, g, pal) {
  const paint = kind === 'daff' ? daffodil : kind === 'hell' ? hellebore : kind === 'berry' ? berries : null;
  if (!paint) return base(kind, o, g, pal);
  const seed = hash((cur && cur.id || '') + kind), F = (cur && cur.fl) || {};
  let h = '';
  if (o <= .02 && kind !== 'berry') { /* the bud: a papery green sheath, like the closed buds in the art */
    const B = BLOOM[kind], c = (STEM[kind] || STEM.hell)[0], k = .4 + clamp(g * 1.4) * .7;
    return `<g class="bud" transform="scale(${f1(k)})"><path d="M0 3C-10-2-10-22 0-34C10-22 10-2 0 3Z" fill="${pal ? pal.a : B.a}" stroke="${hexMix(pal ? pal.z : B.z, '#5a4a20', .3)}" stroke-width=".8" stroke-opacity=".6"/><path d="M0 5C-12 1-13-14-8-22C-6-12-3-7 0-3C3-7 6-12 8-22C13-14 12 1 0 5Z" fill="${c}"/><path d="M0 5C-12 1-13-14-8-22C-6-12-3-7 0-3C3-7 6-12 8-22C13-14 12 1 0 5Z" fill="none" stroke="${hexMix(c, '#1a2a10', .4)}" stroke-width=".6"/></g>` }
  if (F.be != null && BE[F.be] && o > .1) h += `<g transform="translate(-8 12) scale(${f1(1 + .5 * o)})">${sprig(BE[F.be][1], seed)}</g><g transform="translate(8 14) scale(${f1(-.9 - .4 * o)} ${f1(.9 + .4 * o)})">${sprig(BE[F.be][1], seed + 7)}</g>`;
  h += paint(o, g, pal, seed);
  if (F.bf && o > .5) h += `<g transform="translate(${f1(26 + 10 * o)} ${f1(-30 - 8 * o)}) rotate(18) scale(.62)">${butterfly()}</g>`;
  return `<g transform="scale(${f1(.62 + .98 * o)})">${h}</g>` };
/* remember which book each flower belongs to (bigFlower and the meadow both go through fkOf first) */
const fk = G.fkOf; G.fkOf = b => { cur = b; return fk(b) };

/* the flower studio gains companions */
const studio = G.studio;
G.studio = function () { studio(); const b = G.gCur(), x = document.querySelector('.gc.st'); if (!b || !x) return; const F = b.fl || {};
  const vase = [...x.querySelectorAll('h3')].find(h => /vase/i.test(h.textContent)); if (!vase) return;
  const sw = (v, n, c, on) => `<button data-wc="be" data-v="${v}" aria-pressed="${on}" aria-label="${n}" title="${n}" style="background:radial-gradient(circle at 36% 32%,#fff 0 12%,${c} 40%,${hexMix(c, '#2a0a0a', .4)})"></button>`;
  vase.insertAdjacentHTML('beforebegin', `<h3>Berries</h3><div class="sws"><button data-wc="be" data-v="" aria-pressed="${F.be == null}" aria-label="No berries">✕</button>${BE.map(([n, c], i) => sw(i, n, c, F.be === i)).join('')}</div><p class="note">${BE[F.be] ? BE[F.be][0] + ' tucked under the bloom' : 'Just the flower'}</p>
   <h3>Visitor</h3><div class="chips"><button class="chip" data-wc="bf" data-v="" aria-pressed="${!F.bf}">None</button><button class="chip" data-wc="bf" data-v="1" aria-pressed="${!!F.bf}">A resting butterfly</button></div>`) };
document.addEventListener('click', e => { const t = e.target.closest('[data-wc]'); if (!t) return; const b = G.gCur(); if (!b) return; const f = { ...(b.fl || {}) }, v = t.dataset.v;
  if (t.dataset.wc === 'be') { if (v === '') delete f.be; else f.be = +v } else { if (v) f.bf = 1; else delete f.bf }
  b.fl = f; G.save('books'); G.studio() });
G.render();
})();
