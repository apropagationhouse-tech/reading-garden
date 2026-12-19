/* Reading Garden, Round 15: Abbie's five ideas.
   1. Every genre grows its own flower, chosen from Keaton's 57 pet-safe seed varieties.
   2. The record and songbird in the corner are gone (round7.js), for a simpler page.
   3. An Ideas and feedback button sits beside the seedling spark button.
   4. Quotes open as one folder per book: tap a book to see its quotes.
   5. Each flower shows its name and genre, in the manner of an old botanical plate. A tap opens
      the plate and every book that grew that flower. The Flower guide shows all of them.
   Loads last. Needs window.RG (app.js) and G.r7 (round7.js). No new SQL. */
(() => {
const G = window.RG, R7 = G && G.r7; if (!G || !R7 || !G.V) return;
const esc = G.esc, $ = s => document.querySelector(s), S = () => G.S, V = G.V;
const route = () => document.body.dataset.r || '';
const gl = g => Array.isArray(g) ? g.filter(Boolean) : g ? [g] : [];
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0 };
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const ROM = n => { let s = ''; for (const [v, r] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v } return s };
const HC = { yellow: '#f2d03b', pink: '#f07ba6', orange: '#f09246', green: '#72b24c', aqua: '#3cb8c6' };

/* ---------- the plants: seed name prefix, common name, Latin name, family, how it is drawn, its usual colours ---------- */
const SP = [
  ['Calendula', 'Pot marigold', 'Calendula officinalis', 'Asteraceae', 'herb', '#fbd9b4', '#dd8256'],
  ['Celosia', 'Cockscomb', 'Celosia argentea', 'Amaranthaceae', 'lav', '#e6c3e6', '#8e3f8e'],
  ['Citrus Basil', 'Lemon basil', 'Ocimum × citriodorum', 'Lamiaceae', 'lav', '#f3f0f6', '#b7aacb'],
  ['Dill', 'Dill', 'Anethum graveolens', 'Apiaceae', 'cos', '#f4efb0', '#c7b23a'],
  ['Lisianthus', 'Lisianthus', 'Eustoma grandiflorum', 'Gentianaceae', 'lis', '#f8dde3', '#d98aa0'],
  ['Pansy', 'Pansy', 'Viola × wittrockiana', 'Violaceae', 'ivy', '#cdd6f2', '#3d4d94'],
  ['Snapdragon', 'Snapdragon', 'Antirrhinum majus', 'Plantaginaceae', 'swp', '#fbd9c0', '#e0906a'],
  ['Statice', 'Sea lavender', 'Limonium sinuatum', 'Plumbaginaceae', 'lav', '#f6e1e6', '#c9a0c0'],
  ['Stock', 'Stock', 'Matthiola incana', 'Brassicaceae', 'leaf', '#fbe0c4', '#d99060'],
  ['Sunflower', 'Sunflower', 'Helianthus annuus', 'Asteraceae', 'herb', '#f2cf63', '#e0a53a'],
  ['Viola', 'Viola', 'Viola cornuta', 'Violaceae', 'hell', '#e6dbf3', '#6d4f8e'],
  ['Zinnia', 'Zinnia', 'Zinnia elegans', 'Asteraceae', 'zin', '#fbe3cf', '#e08f84'],
  ['Cosmos', 'Cosmos', 'Cosmos bipinnatus', 'Asteraceae', 'cos', '#f8dbe6', '#d0739a'],
  ['Gomphrena', 'Globe amaranth', 'Gomphrena', 'Amaranthaceae', 'dah', '#f6d0dc', '#b33a66'],
  ['Lavender', 'English lavender', 'Lavandula angustifolia', 'Lamiaceae', 'lav', '#e6dbf3', '#9477bd'],
  ['Morning Glory', 'Morning glory', 'Ipomoea', 'Convolvulaceae', 'hell', '#dcd4f4', '#6d5bb5'],
  ['Mountain Mint', 'Mountain mint', 'Pycnanthemum', 'Lamiaceae', 'lav', '#f1eef4', '#a99bb8'],
  ['Poppy Breadseed', 'Breadseed poppy', 'Papaver somniferum', 'Papaveraceae', 'ivy', '#cbb0d6', '#5e3470'],
  ['Poppy California', 'California poppy', 'Eschscholzia californica', 'Papaveraceae', 'ivy', '#fdd9a6', '#e8822e'],
  ['Poppy Corn', 'Corn poppy', 'Papaver rhoeas', 'Papaveraceae', 'ivy', '#e7a3b0', '#8a2c45'],
  ['Strawflower', 'Strawflower', 'Xerochrysum bracteatum', 'Asteraceae', 'zin', '#eedde0', '#9b6b78'],
  ['Sweet Pea', 'Sweet pea', 'Lathyrus odoratus', 'Fabaceae', 'swp', '#f7d3e3', '#c0508a'],
  ['Verbena', 'Brazilian vervain', 'Verbena bonariensis', 'Verbenaceae', 'berry', '#b99ad6', '#5d3d8c'],
  ['Wild Marjoram', 'Wild marjoram', 'Origanum vulgare', 'Lamiaceae', 'berry', '#e8c6dc', '#9a4f80']];
const LAT = { 'Viola Imperial Antique Shades': 'Viola × wittrockiana', 'Morning Glory Chocolate': 'Ipomoea nil' };
/* Round 17: a heritage plate (its name starts "h:") reads its names and colours from round17-flowers.js */
const HF = v => G.hf && typeof v === 'string' && /^[hc]:/.test(v) ? G.hf.get(v) : null, HR = new Map();  /* Round 21: 'c:' plates come from a live search */
const spOf = v => { const h = HF(v); if (h) { if (!HR.has(v)) HR.set(v, [v, h.n, h.l, '', h.k, h.a, h.z]); return HR.get(v) } return SP.find(s => v === s[0] || String(v).startsWith(s[0] + ' ')) || SP[0] };
const cvOf = v => { const s = spOf(v); return String(v).startsWith(s[0]) ? String(v).slice(s[0].length).replace(/\s+OG$/, '').trim() : '' };
const latOf = v => LAT[v] || spOf(v)[2];

/* ---------- each genre's flower: the variety, its colours and a line about it ---------- */
const GN = [
  ['Romance', 'Sweet Pea Perfume Delight', '#f7d3e3', '#c0508a', 'Sweet peas climb by curling tendrils toward one another, and they are grown for their scent.'],
  ['Romantasy', 'Lisianthus Corelli III Light Pink', '#f8dde3', '#d98aa0', 'Lisianthus looks like a rose but is a prairie gentian, a little magic in disguise.'],
  ['Fantasy', 'Morning Glory Pinwheel Blend', '#dcd4f4', '#6d5bb5', 'Morning glories open at dawn and close by afternoon, like a spell that lasts one day.'],
  ['Sci-Fi', 'Celosia Flamingo Purple', '#e6c3e6', '#8e3f8e', 'Feathery plumes that look as if they grew on another planet.'],
  ['Dystopian Fiction', 'Strawflower King Size Silvery Rose', '#eedde0', '#9b6b78', 'Papery petals that keep their colour long after the flower is dried.'],
  ['Climate Fiction', 'Sunflower Sunrich Lime', '#e8e8a0', '#9aa63a', 'Young sunflowers turn to follow the sun across the sky.'],
  ['Contemporary Fiction', 'Cosmos Versailles Flush', '#f8dbe6', '#d0739a', 'An easy, everyday flower that keeps blooming all summer.'],
  ['Literary Fiction', 'Lisianthus Rosanne 2 Terracotta', '#f1cdb8', '#b0634a', 'Lisianthus lasts for weeks in a vase, a flower for slow reading.'],
  ['Historical Fiction', 'Stock Katz Apricot', '#fbe0c4', '#d99060', 'Stock has filled cottage gardens for centuries with its clove scent.'],
  ['Anthology / Collection', 'Zinnia Zinderella Pastels Blend', '#fbe3cf', '#e08f84', 'A blend sows many colours in one row, the way a collection gathers many voices.'],
  ['Genre Mash-Up', 'Zinnia Queeny Lime with Blush', '#e5efc4', '#d68a8a', 'Lime and blush in a single flower, two things at once.'],
  ['Graphic Novels', 'Poppy California Sparky Apricot', '#fdd9a6', '#e8822e', 'Bold and bright, and it folds its petals closed at night.'],
  ['Horror', 'Morning Glory Chocolate', '#c9a8a0', '#5a2e2a', 'A dark morning glory, the colour of a midnight read.'],
  ['Mystery', 'Pansy Got the Blues', '#cdd6f2', '#3d4d94', 'Every pansy wears a dark face at its centre, a small mystery in each bloom.'],
  ['Thriller', 'Poppy Corn Pandora', '#e7a3b0', '#8a2c45', 'Corn poppies drop their petals quickly, a fast and dramatic flower.'],
  ['True Crime', 'Verbena Brazilian Vervain', '#b99ad6', '#5d3d8c', 'Tall, wiry stems that stand above the rest of the border.'],
  ['Memoirs / Essays', 'Lavender Ellagance White', '#f3f0f6', '#b7aacb', 'Lavender keeps its scent when dried, the way a memory keeps.'],
  ['Poetry', 'Viola Imperial Antique Shades', '#f2dfc8', '#9a6a7a', 'Small faces in many shades, and no two quite alike.'],
  ['General Nonfiction', 'Sunflower Daydream Mixture', '#f2cf63', '#e0a53a', 'Each sunflower head is hundreds of small flowers set in spirals.'],
  ['Self-Help', 'Calendula Pacific Apricot Beauty', '#fbd9b4', '#dd8256', 'Calendula is a gentle healing herb, grown in kitchen gardens for centuries.'],
  ['Religious/Spiritual', 'Calendula Ivory Princess', '#fffdf4', '#e9dcb9', 'A pale calendula. Marigolds have long been offered at shrines and festivals.'],
  ['Short Stories', 'Gomphrena Raspberry Cream', '#f6d0dc', '#b33a66', 'Small round blooms that last and last.'],
  ['Other', 'Calendula Orange Flash', '#fdd9a6', '#e8822e', 'A bright calendula for the books that fit no shelf.']];
const GV = new Map(GN.map(x => [x[0], x])), VP = new Map(GN.map(x => [x[1], { a: x[2], z: x[3] }]));
/* colours for a variety someone chose that no genre uses, read from its name */
const COL = [['chocolate', '#c9a8a0', '#5a2e2a'], ['terracotta', '#f1cdb8', '#b0634a'], ['lipstick', '#f2a7b8', '#b8204a'], ['cranberr', '#e7a3b0', '#8a2c45'], ['raspberry', '#f6d0dc', '#b33a66'], ['grape', '#cbb0d6', '#5e3470'], ['plum', '#b784b7', '#54264f'], ['blue', '#cdd6f2', '#3d4d94'], ['lavender', '#e6dbf3', '#9477bd'], ['purple', '#e6c3e6', '#8e3f8e'], ['grey', '#e2dcdf', '#8a7f88'], ['salmon', '#fbd3c4', '#e0806a'], ['coral', '#fbc9b8', '#e06c56'], ['apricot', '#fbd9b4', '#dd8256'], ['peach', '#fcdcc4', '#e9946a'], ['orange', '#fdd9a6', '#e8822e'], ['lemon', '#fbefbe', '#dcae47'], ['yellow', '#fbefbe', '#dcae47'], ['lime', '#e8eeb0', '#9aa63a'], ['rose', '#f4d3d3', '#c27b88'], ['pink', '#f8dde3', '#d98aa0'], ['ivory', '#fffdf4', '#e9dcb9'], ['white', '#fbfaf4', '#d9d2bd'], ['pastel', '#f6e1e6', '#c9a0c0']];
const palV = v => { const h = HF(v); if (h) return { a: h.a, z: h.z }; if (VP.has(v)) return VP.get(v); const n = String(v).toLowerCase(), c = COL.find(x => n.includes(x[0])); if (c) return { a: c[1], z: c[2] }; const s = spOf(v); return { a: s[5], z: s[6] } };
const kindV = v => spOf(v)[4];

/* which variety a book grows as: the one chosen for it, else its genre's, else the garden's default */
/* Round 17: each reader can give a genre a different flower (saved in their own garden); this is the one it grows now */
const effG = g => (G.hf && G.hf.pick && G.hf.pick(g)) || GV.get(g)[1];
const genreV = b => { for (const g of gl(b && b.genre)) if (GV.has(g)) return effG(g); return '' };
/* Round 16: books in a series move through the varieties of their genre's flower, one per book number
   (Book 1 is the genre's own flower, Book 2 the next variety of the same plant, and so on). */
const serOn = () => !(S().r16 && S().r16.serOff);
const famOf = v => { const sp = spOf(v); return R7.SEEDS.filter(x => spOf(x) === sp) };
const serV = b => { const n = Math.round(num(b && b.seriesNo)), g = genreV(b); if (!serOn() || !g || n < 2 || !(b.series || '').trim()) return ''; const F = famOf(g); if (F.length < 2) return ''; const i = Math.max(0, F.indexOf(g)); return F[(i + n - 1) % F.length] };
const vFor = b => (b && b.v7) || serV(b) || genreV(b) || R7.pref();
const genresOf = v => GN.filter(x => effG(x[0]) === v).map(x => x[0]);
const nameOf = v => spOf(v)[1];

/* the meadow, the harvest and every small flower follow the variety too */
const BLOOM = G.BLOOM, PALS = G.PALS;
G.fkOf = b => b && b.fl && BLOOM[b.fl.k] ? b.fl.k : (BLOOM[kindV(vFor(b || {}))] ? kindV(vFor(b || {})) : 'herb');
G.palOf = b => b && b.fl && PALS[b.fl.c] ? { a: PALS[b.fl.c][1], z: PALS[b.fl.c][2] } : palV(vFor(b || {}));

/* ---------- the garden flower ---------- */
const SPACER = '<span class="r15-sp" aria-hidden="true"></span>';
G.bigFlower = (b, g) => {
  g = num(g); const v = vFor(b || {});
  if (R7.has(v)) return R7.plate({ ...(b || {}), v7: v }, g).replace(/<span class="r7-cap">[\s\S]*?<\/span>/, SPACER);
  /* Round 17: a heritage plate develops from a faint print to full colour as the book is read; drawn in ink if it can't load */
  const H = HF(v);
  if (H) { const off = `onerror="this.parentNode.classList.add('rhf-off')"`;
    return `<span class="r7-bloom rhf-grow" data-b="${esc((b && b.id) || 'demo')}" style="--g:${g.toFixed(3)}"><span class="r7-win r15-win rhf-win" role="img" aria-label="${esc(H.n)}, a heritage plate"><img class="rhf-gh" alt="" decoding="async" src="${esc(H.src)}" ${off}><img class="rhf-lit" alt="" decoding="async" src="${esc(H.src)}" ${off}><span class="rhf-fall" aria-hidden="true">${R7.b0(b, g)}</span><i class="r7-light"></i></span>${SPACER}</span>` }
  /* until a painting exists, the plant is drawn in ink and wash over a faint pencil sketch of the grown flower */
  const ghost = g < .99 ? `<span class="r15-ghost" aria-hidden="true">${R7.b0(b, 1).replace(/ role="img" aria-label="[^"]*"/, '')}</span>` : '';
  return `<span class="r7-bloom r15-drawn" data-b="${esc((b && b.id) || 'demo')}" style="--g:${g.toFixed(3)}"><span class="r7-win r15-win">${ghost}${R7.b0(b, g)}<i class="r7-light"></i></span>${SPACER}</span>`;
};

/* the name under the flower: common name, cultivar, genre and Latin name, like the label on a plate */
function nameBtn(b) {
  const v = vFor(b), gs = gl(b.genre).filter(g => GV.has(g) && effG(g) === v), gen = gs[0] || gl(b.genre)[0] || '', cv = cvOf(v);
  return `<button class="r15-name" data-r15="plate" data-v="${esc(v)}" data-id="${esc(b.id || '')}" aria-label="${esc(`${nameOf(v)}${cv ? ' ' + cv : ''}${gen ? ', the flower for ' + gen : ''}. Open its plate`)}"><span class="r15-n1"><b>${esc(nameOf(v))}</b>${cv ? ` <span class="r15-cv">‘${esc(cv)}’</span>` : ''}</span><span class="r15-n2">${gen ? `${esc(gen)} · ` : ''}<i>${esc(latOf(v))}</i></span></button>`;
}

/* ---------- small drawings for plates, folders and the guide ---------- */
const H5 = window.RG5 || {};
const miniSVG = (b, h = 90, cls = '') => H5.mini ? `<svg class="r15-mini ${cls}" viewBox="-62 ${-h - 92} 124 ${h + 98}" aria-hidden="true">${H5.mini(b, h)}</svg>` : '';
const art = v => R7.has(v) ? `art7/v/${R7.slug(v)}.webp` : '';
/* Round 18: a painted botanical plate, when one has been made for this flower (round18.js keeps the list) */
const P18 = v => (G.r18 && G.r18.plate(v)) || '';
const thumb = (v, h = 90) => HF(v) ? `<span class="rhf-th">${G.hf.img(HF(v), 'r15-art rhf-img')}${miniSVG({ v7: v }, h, 'rhf-fb')}</span>` : art(v) ? `<img class="r15-art" alt="" loading="lazy" src="${art(v)}">` : P18(v) ? `<img class="r15-art r18-thumb" alt="" loading="lazy" src="${P18(v)}">` : miniSVG({ v7: v, genre: genresOf(v) }, h);
/* a plate's figure: a whole plant in ink and wash, with a still watercolour edge */
const WASH = '<filter id="r15wash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>';
function figure(v) {
  const k = kindV(v), pal = palV(v), [c1, c2] = (G.STEM[k] || G.STEM.rose), lf = G.GLEAF[k] || G.GLEAF.def, H = 150;
  const leaves = [.2, .36, .52, .66].map((t, i) => `<path transform="translate(0 ${(-H * t).toFixed(0)}) scale(${i % 2 ? -.85 : .85} .85) rotate(${i % 2 ? 6 : -6})" d="${lf}" fill="${i % 2 ? c2 : c1}" opacity=".92"/>`).join('');
  const side = `<g transform="translate(0 ${-H * .58}) rotate(24)"><path d="M0 0Q4 -20 2 -42" stroke="${c1}" stroke-width="2.4" fill="none" stroke-linecap="round"/><g transform="translate(2 -42) scale(.55)">${G.headSVG(k, .05, .5, pal)}</g></g>`;
  return `<svg class="r15-fig" viewBox="-80 -235 160 250" aria-hidden="true"><g filter="url(#r15wash)"><path d="M0 4Q-4 ${-H / 2} 0 ${-H}" stroke="${c1}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${leaves}${side}<g transform="translate(0 ${-H})">${G.headSVG(k, 1, 1, pal)}</g><path d="M-26 6q26 6 52 0" stroke="#a48a63" stroke-width="1" fill="none" opacity=".6"/></g></svg>`;
}
const det = (v, part) => { const k = kindV(v), pal = palV(v), [c1, c2] = (G.STEM[k] || G.STEM.rose);
  const inner = part === 'flower' ? G.headSVG(k, 1, 1, pal) : part === 'bud' ? `<path d="M0 30V6" stroke="${c1}" stroke-width="2.4"/>${G.headSVG(k, 0, .45, pal)}` : `<path d="M-26 22C-8 4 8-6 30-22" stroke="${c2}" stroke-width="1.2" fill="none"/><g transform="translate(-26 22) rotate(-34)"><path d="${G.GLEAF[k] || G.GLEAF.def}" fill="${c1}"/></g>`;
  return `<svg viewBox="-40 -40 80 80" aria-hidden="true"><g filter="url(#r15wash)">${inner}</g></svg>` };

/* ---------- the plate ---------- */
const booksWith = v => (S().books || []).filter(b => vFor(b) === v);
const seedsWith = v => (S().tbr || []).filter(t => t.status !== 'read' && vFor(t) === v);
const plateNo = v => { const h = HF(v); if (h) return GN.length + R7.SEEDS.length + G.hf.list.indexOf(h) + 1; const i = GN.findIndex(x => x[1] === v); return i >= 0 ? i + 1 : GN.length + Math.max(1, R7.SEEDS.indexOf(v) + 1) };
let back = null;
function closePlate() { const o = $('#r15ov'); if (o) { o.remove(); if (back && back.isConnected) try { back.focus({ preventScroll: true }) } catch (e) {} back = null } }
function openPlate(v) {
  if (!v) return; const H = HF(v), gs = genresOf(v), notes = GN.filter(x => x[1] === v && effG(x[0]) === v).map(x => x[4]), cv = cvOf(v), L = booksWith(v), SD = seedsWith(v);
  const read = L.filter(G.isRead), now = L.filter(b => !G.isRead(b));
  let o = $('#r15ov'); if (!o) { back = document.activeElement; o = document.createElement('div'); o.id = 'r15ov'; o.className = 'r4ov r15ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.append(o) }
  o.setAttribute('aria-label', `${nameOf(v)}, botanical plate`); o.dataset.v = v;
  const sn = b => b.series && num(b.seriesNo) ? `${b.series} #${num(b.seriesNo)}` : '';
  const row = b => `<button class="r15-br" data-r6="book" data-r15="book" data-id="${esc(b.id)}">${miniSVG(b, 54)}<span><b>${esc(b.title)}</b><span class="note">${esc([b.author, sn(b), G.isRead(b) ? (b.finished ? 'Finished ' + String(b.finished) : 'Read') : 'Growing now'].filter(Boolean).join(' · '))}</span></span></button>`;
  const srow = t => `<button class="r15-br r16-seedrow" data-edit="tbr" data-r15="book" data-id="${esc(t.id)}"><span class="r16-seedic" aria-hidden="true"></span><span><b>${esc(t.title)}</b><span class="note">${esc([t.author, sn(t), 'A seed, waiting'].filter(Boolean).join(' · '))}</span></span></button>`;
  o.innerHTML = `<div class="r4sheet r15sheet"><button class="r6x" data-r15="close" aria-label="Close">×</button>
   <div class="r15-plate"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${WASH}</defs></svg><p class="r15-pn">Plate ${ROM(plateNo(v))}</p>
    ${H ? `<div class="r15-pf rhf-pf"><img class="r15-pimg rhf-pimg" alt="A botanical plate of ${esc(H.n)}" decoding="async" src="${esc(H.src)}" onerror="this.parentNode.classList.add('rhf-off')"><span class="rhf-fb">${figure(v)}</span></div>
    <h2 class="r15-lat" id="r15pt">${esc(H.l || H.n)}</h2><p class="r15-fam">${H.l ? `${esc(H.n)} · ` : ''}Biodiversity Heritage Library</p>${G.rhfcredit(H)}</div>`
    : P18(v) ? `<div class="r15-pf r18-pf"><img class="r18-pimg" alt="A botanical plate of ${esc(nameOf(v))}" src="${P18(v)}"></div>
    <div class="r15-dets">${[['I', 'Flower', 'flower'], ['II', 'Bud', 'bud'], ['III', 'Leaf', 'leaf']].map(([n, w, p]) => `<figure>${det(v, p)}<figcaption>${n}. ${w}</figcaption></figure>`).join('')}</div>`
    : `<div class="r15-pf">${art(v) ? `<img class="r15-pimg" alt="A painting of ${esc(nameOf(v))}" src="${art(v)}">` : figure(v)}</div>
    <div class="r15-dets">${[['I', 'Flower', 'flower'], ['II', 'Bud', 'bud'], ['III', 'Leaf', 'leaf']].map(([n, w, p]) => `<figure>${det(v, p)}<figcaption>${n}. ${w}</figcaption></figure>`).join('')}</div>
    <h2 class="r15-lat" id="r15pt">${esc(latOf(v))}</h2>${cv ? `<p class="r15-pcv">‘${esc(cv)}’</p>` : ''}<p class="r15-fam">${esc(spOf(v)[3])} · ${esc(nameOf(v))}</p></div>`}
   <p class="r15-grows">${gs.length ? `The flower for <b>${esc(gs.join(' and '))}</b>.` : H ? 'From the heritage library. No genre grows it yet.' : GN.some(x => x[1] === v) ? `The first flower for <b>${esc(GN.filter(x => x[1] === v).map(x => x[0]).join(' and '))}</b>. You gave ${GN.filter(x => x[1] === v).length > 1 ? 'those genres' : 'it'} a different flower.` : 'Chosen for a book in your garden.'}</p>${notes.length ? `<p class="note">${esc(notes[0])}</p>` : ''}
   <h3>In your garden</h3>${L.length ? `<p class="note">${[read.length ? pl(read.length, 'book') + ' read' : '', now.length ? now.length + ' growing now' : ''].filter(Boolean).join(', ')}.</p><div class="r15-bl">${[...now, ...read.sort((a, c) => String(c.finished || '').localeCompare(String(a.finished || '')))].map(row).join('')}</div>` : `<p class="note">No books have grown this flower yet. ${gs.length ? `The next ${esc(gs[0].toLowerCase())} book you plant will.` : ''}</p>`}
   ${SD.length ? `<h3>Seeds waiting to grow it</h3><p class="note">${pl(SD.length, 'book')} in your Seeds (your TBR). Tap one to open it.</p><div class="r15-bl">${SD.map(srow).join('')}</div>` : ''}${famOf(v).length > 1 ? `<p class="note r16-famn">In a series, each book grows the next variety of ${esc(nameOf(v).toLowerCase())}: ${famOf(v).map(x => `‘${esc(cvOf(x) || nameOf(x))}’`).join(', ')}.</p>` : ''}
   ${G.rhfplate ? G.rhfplate(v) : ''}<div class="row r15-acts"><a class="btn" href="#flora" data-r15="guide">See every flower</a></div></div>`;
  const f = o.querySelector('.r6x'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
}
document.addEventListener('click', e => {
  if (e.target.id === 'r15ov') { closePlate(); return }
  const t = e.target.closest('[data-r15]'); if (!t) return; const a = t.dataset.r15;
  if (a === 'plate') { e.preventDefault(); openPlate(t.dataset.v) }
  else if (a === 'close' || a === 'guide') closePlate();
  else if (a === 'book') { const o = $('#r15ov'); if (o) o.remove(); back = null }
  else if (a === 'qf') { qf = t.dataset.k; G.render(); window.scrollTo({ top: 0 }) }
  else if (a === 'qback') { qf = null; G.render() }
  else if (a === 'fb') { location.hash = 'feedback' }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#r15ov')) closePlate() });

/* ---------- the Flower guide ---------- */
const tab = (k, n) => { const t = G.TABS.find(x => x[0] === k); if (t) t[1] = n; else G.TABS.push([k, n]) };
tab('flora', 'Flower guide');
const lb = G.MOREG.find(g => g[0] === 'Look back'); if (lb && !lb[1].some(x => x[0] === 'flora')) lb[1].splice(1, 0, ['flora', 'Flower guide', 'Which flower grows from each genre']);
const nv = (G.NAV || []).find(n => n[0] === 'look'); if (nv && Array.isArray(nv[2]) && !nv[2].includes('flora')) nv[2].push('flora');
const card = (v, gs, n) => `<button class="r15-card" data-r15="plate" data-v="${esc(v)}"><span class="r15-cf">${thumb(v, 80)}</span><span class="r15-ct"><span class="r15-cg">${esc(gs)}</span><b>${esc(nameOf(v))}</b>${cvOf(v) ? `<span class="r15-cv">‘${esc(cvOf(v))}’</span>` : ''}<i>${esc(latOf(v))}</i>${n ? `<span class="r15-cc">${pl(n, 'book')}</span>` : ''}</span></button>`;
V.flora = () => {
  const B = S().books || [], T = (S().tbr || []).filter(t => t.status !== 'read'), cnt = v => B.filter(b => vFor(b) === v).length + T.filter(t => vFor(t) === v).length, seen = new Set();
  const rows = GN.filter(x => { if (seen.has(x[1])) return false; seen.add(x[1]); return true }).map(x => card(x[1], genresOf(x[1]).join(' · '), cnt(x[1])));
  const own = [...new Set(B.map(vFor).filter(v => !VP.has(v) && !genresOf(v).length))];
  if (G.rhfgenres) return `<section class="panel r15-intro"><p>Every genre grows its own flower. You can give any genre a different one, from your pet-safe seed list or from the heritage library of old botanical plates.</p><p class="note">Your choices are saved with your garden. To grow one book as a different flower, open the garden and tap the brush.</p></section>
   ${G.rhfgenres(cnt, card)}${G.r16guide ? G.r16guide() : ''}${own.length ? `<h2 class="r15-h">Chosen by you</h2><div class="r15-grid">${own.map(v => card(v, 'Your choice', cnt(v))).join('')}</div>` : ''}${G.rhflib(card)}`;
  return `<section class="panel r15-intro"><p>Every genre grows its own flower, chosen from your pet-safe seed list. Tap a plate to see which books grew it.</p><p class="note">To grow a book as a different flower, open the garden and tap the brush.</p></section>
   <div class="r15-grid">${rows.join('')}</div>${G.r16guide ? G.r16guide() : ''}${own.length ? `<h2 class="r15-h">Chosen by you</h2><div class="r15-grid">${own.map(v => card(v, 'Your choice', cnt(v))).join('')}</div>` : ''}`;
};

/* the harvest's flower key now shows the plates */
const hv0 = V.harvest;
if (hv0) V.harvest = (...a) => {
  let h = hv0(...a); const i = h.indexOf('<section class="panel r6key"'), j = i < 0 ? -1 : h.indexOf('</details></section>', i);
  const y = new Date().getFullYear(), read = (S().books || []).filter(b => G.isRead(b) && (!b.finished || String(b.finished).includes(String(y))));
  const by = new Map(); read.forEach(b => { const v = vFor(b); by.set(v, (by.get(v) || 0) + 1) });
  const vs = [...by.keys()].sort((a, c) => by.get(c) - by.get(a));
  const key = `<section class="panel r15key" id="r15key"><h2>Flower key</h2><p class="note">Every genre grows its own flower. Tap one to see its plate and the books that grew it.</p>${vs.length ? `<div class="r15-grid r15-gs">${vs.map(v => card(v, genresOf(v).join(' · ') || 'Your choice', by.get(v))).join('')}</div>` : '<p class="note">Your first finished book will plant the first flower here.</p>'}<p style="margin:12px 0 0"><a class="btn sm" href="#flora">See the whole flower guide</a></p></section>`;
  return i >= 0 && j >= 0 ? h.slice(0, i) + key + h.slice(j + 20) : h + key;
};

/* ---------- quotes as folders, one for each book ---------- */
let qf = null;
addEventListener('hashchange', () => { qf = null });
const bookFor = k => { if (String(k).startsWith('~')) return null; const s = S(); return [...(s.books || []), ...(s.tbr || [])].find(b => G.tkey(b.title || '') === k) };
/* Round 16: lines that didn't come from a book get a folder for where they came from */
const SRCF = { 'My therapist': 'From my therapist', 'A podcast': 'From podcasts', 'A synchronicity': 'Synchronicities', 'A friend': 'From friends', 'Something I overheard': 'Overheard', 'Other': 'Other lines' };
const qk = q => q.src && q.src !== 'A book' && SRCF[q.src] ? '~' + q.src : G.tkey(q.title || '');
const qName = q => q.src && q.src !== 'A book' && SRCF[q.src] ? SRCF[q.src] : (q.title || 'Untitled');
const qWho = (q, b) => q.src && q.src !== 'A book' && SRCF[q.src] ? (q.who || '') : (q.author || (b && b.author) || '');
const q0 = V.quotes;
if (q0) V.quotes = (...a) => {
  const s = S(), all = s.quotes || [];
  if (qf) {
    const L = all.filter(q => qk(q) === qf);
    if (L.length) { let h; s.quotes = L; try { h = q0(...a) } finally { s.quotes = all }
      const q1 = L[0], b = bookFor(qf), v = b ? vFor(b) : '';
      return `<div class="r15-qh"><button class="btn sm" data-r15="qback">‹ All books</button><div class="r15-qhb">${b ? miniSVG(b, 70, 'r15-qhf') : ''}<div><h2>${esc(qName(q1))}</h2><p class="note">${esc([qf.startsWith('~') ? '' : qWho(q1, b), pl(L.length, 'quote'), v ? nameOf(v) : ''].filter(Boolean).join(' · '))}</p></div></div></div>${h}`;
    }
    qf = null;
  }
  let h; s.quotes = []; try { h = q0(...a) } finally { s.quotes = all }
  const col = (h.match(/data-qc="([^"]*)" aria-pressed="true"/) || [])[1] || '', i = h.lastIndexOf('<div class="emptyv">');
  if (i >= 0) h = h.slice(0, i);
  const qs = all.filter(q => !col || q.color === col), by = new Map();
  for (let n = qs.length - 1; n >= 0; n--) { const q = qs[n], k = qk(q); if (!by.has(k)) by.set(k, []); by.get(k).push(q) }
  if (!by.size) return h + `<div class="emptyv">${col ? 'No quotes in this colour yet.' : 'Lines you want to keep go here.'}</div>`;
  const fold = ([k, L]) => { const b = bookFor(k), q = L[0], cs = [...new Set(L.map(x => x.color).filter(c => HC[c]))];
    return `<button class="r15-fold" data-r15="qf" data-k="${esc(k)}"><span class="r15-ff">${b ? miniSVG(b, 70) : '<span class="r15-fq" aria-hidden="true">“</span>'}</span><span class="r15-ft"><b>${esc(qName(q))}</b><span class="note">${esc(qWho(q, b))}</span><span class="r15-fc">${pl(L.length, 'quote')}${cs.map(c => `<i style="background:${HC[c]}" title="${c}"></i>`).join('')}</span></span></button>` };
  return h + `<p class="note r15-qn">${pl(by.size, 'folder')}. Tap one to open its quotes.</p><div class="r15-folds">${[...by.entries()].map(fold).join('')}</div>`;
};
/* inside a book's folder, a new quote starts with that book's title */
document.addEventListener('click', e => {
  if (!qf || route() !== 'quotes' || !e.target.closest('[data-new="quote"]')) return;
  setTimeout(() => { const E = G.E; if (!E || !E.isNew || E.type !== 'quote') return; const q = (S().quotes || []).find(x => qk(x) === qf); if (!q) return; if (qf.startsWith('~')) { E.F.src = q.src; G.drawEd(); return } if (!E.F.title) E.F.title = q.title; if (!E.F.author && q.author) E.F.author = q.author; G.drawEd() }, 0);
});

/* ---------- the feedback button, beside the seedling ---------- */
/* Round 16: the feedback flower, a little sister to the spark seedling */
const FBSVG = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 22v-8.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 18.6c-.4-2.6-2.4-3.9-5-3.6.4 2.4 2.3 3.8 5 3.6z" fill="currentColor" opacity=".7"/><g fill="#d98aa0"><ellipse cx="12" cy="5.2" rx="2.3" ry="3"/><ellipse cx="12" cy="5.2" rx="2.3" ry="3" transform="rotate(72 12 9)"/><ellipse cx="12" cy="5.2" rx="2.3" ry="3" transform="rotate(144 12 9)"/><ellipse cx="12" cy="5.2" rx="2.3" ry="3" transform="rotate(216 12 9)"/><ellipse cx="12" cy="5.2" rx="2.3" ry="3" transform="rotate(288 12 9)"/></g><circle cx="12" cy="9" r="1.9" fill="#e9b949"/></svg>';
function fbButton() {
  let f = $('#r15fb'); const s = $('#r12btn');
  if (!f) { f = document.createElement('button'); f.id = 'r15fb'; f.className = 'r12-btn r15-fb'; f.type = 'button'; f.dataset.r15 = 'fb'; f.setAttribute('aria-label', 'Feedback flower: send an idea'); f.title = 'Feedback flower'; f.innerHTML = FBSVG }
  f.hidden = !!$('#gate') || !s;
  if (s && s.classList.contains('r12-in')) { if (s.nextElementSibling !== f) s.insertAdjacentElement('afterend', f); f.classList.add('r12-in') }
  else { if (f.parentNode !== document.body) document.body.appendChild(f); f.classList.remove('r12-in') }
  if (route() === 'feedback') f.setAttribute('aria-current', 'page'); else f.removeAttribute('aria-current');
}

/* ---------- after each render ---------- */
function nameTag() {
  const st = $('#stage'), fb = $('#fbtn'), old = st && st.querySelector('.r15-name');
  const b = route() === 'home' && fb && G.gCur && G.gCur();
  if (!b) { if (old) old.remove(); return }
  const html = nameBtn(b); if (old && old.outerHTML === html) return;
  if (old) old.outerHTML = html; else fb.insertAdjacentHTML('afterend', html);
}
const r0 = G.render;
G.render = function () {
  const out = r0.apply(this, arguments);
  try { document.documentElement.classList.add('r15'); fbButton(); nameTag() } catch (e) { console.error('[round15]', e) }
  return out;
};
/* the garden redraws its flower every few seconds; keep the label in step */
setInterval(() => { if (route() === 'home') try { nameTag() } catch (e) {} }, 1500);
G.r15 = { qk, get qf() { return qf }, vFor, genreV, serV, famOf, nameOf, cvOf, latOf, spOf, genresOf, palV, miniSVG, thumb, openPlate, GN };
G.render();
})();
