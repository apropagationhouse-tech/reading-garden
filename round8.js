/* Reading Garden, Round 8: friends.
   Friends you find by username or an invite link, a peek into a friend's garden, a calm friends
   feed, who's here now, messages between two friends (with quotes sent as seeds and notes that
   wait at a page), one-tap video, and more than one book club garden. Also: your own picture for
   the keepsake prints. Needs round8-social.sql run once in Supabase; until then the old Friends
   page shows as before. Needs the window.RG bridge from app.js. */
(() => {
const G = window.RG; if (!G || !G.NAV) return;
const C = window.Cloud || {}, esc = G.esc, V = G.V, H5 = window.RG5 || {};
const $ = s => document.querySelector(s);
const S = () => G.S;
const route = () => document.body.dataset.r || '';
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0 };
const low = s => String(s || '').trim().toLowerCase();
const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} }, del: k => { try { localStorage.removeItem(k) } catch (e) {} } };
const rpc = (f, a) => C.rpc(f, a);
const appURL = () => location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
const ago = ms => { if (!ms) return ''; const m = Math.round((Date.now() - ms) / 6e4); if (m < 2) return 'just now'; if (m < 60) return m + ' minutes ago'; const h = Math.round(m / 60); if (h < 24) return h === 1 ? 'an hour ago' : h + ' hours ago'; const d = Math.round(h / 24); return d === 1 ? 'yesterday' : d < 30 ? d + ' days ago' : new Date(ms).toLocaleDateString([], { month: 'short', day: 'numeric' }) };
const when = ms => { const d = new Date(ms); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) };
const TINTS = ['#e7c9a8', '#c9dcc0', '#d9cbe6', '#f0d39a', '#c6dbe0', '#ecc4c4'];
const tint = s => TINTS[[...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % TINTS.length];
const face = (p, sz = 44) => `<span class="r8-av" style="--t:${tint(p.id || p.name)};--s:${sz}px" aria-hidden="true">${esc(String(p.name || '?').trim().charAt(0).toUpperCase() || '?')}${p.here ? '<i class="r8-on"></i>' : ''}</span>`;
const room = () => 'https://meet.jit.si/ReadingGarden-' + Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 14);

/* ---------- where it lives: Book club > Friends, and Messages next to it ---------- */
G.TABS.push(['msgs', 'Messages'], ['visit', 'A friend’s garden']);
G.NAV[2][2].push('msgs', 'visit');
G.IC.club = G.IC.club || '';

/* ---------- state ---------- */
let SO = { ready: undefined, me: null, list: null, feed: [], circles: [], msg: '', asks: 0, unread: 0 };
let chatWith = ls.get('rg8-chat') || '', thread = null, tMsg = '', visitId = ls.get('rg8-visit') || '', visit = undefined, found = undefined, invite = null, extra = '', openMenu = '', report = null;
const signed = () => !!(C.on && C.user);
const friend = id => ((SO.list && SO.list.friends) || []).find(f => f.id === id);

/* someone opened an invite link: ?friend=CODE */
(() => { try { const u = new URL(location.href), code = u.searchParams.get('friend'); if (code && /^[A-Z0-9]{4,12}$/i.test(code)) { ls.set('rg8-inv', code.toUpperCase()); u.searchParams.delete('friend'); u.hash = 'friends'; history.replaceState(null, '', u.toString()) } } catch (e) {} })();

async function load(all) {
  if (!signed()) return;
  try {
    SO.me = await rpc('social_status'); SO.ready = true;
    const [list, feed, circles] = await Promise.all([rpc('friends_list'), all !== false ? rpc('friends_feed') : Promise.resolve(SO.feed), all !== false ? rpc('my_circles').catch(() => []) : Promise.resolve(SO.circles)]);
    SO.list = list; SO.feed = feed || []; SO.circles = circles || [];
    SO.unread = (list.friends || []).reduce((a, f) => a + num(f.unread), 0); SO.asks = (list.asked_me || []).length;
    const inv = ls.get('rg8-inv'); if (inv && !invite) { const w = await rpc('invite_info', { p_invite: inv }).catch(() => null); ls.del('rg8-inv'); if (w && !friend(w.id)) invite = w }
  } catch (e) { if (SO.ready === undefined) SO.ready = /function|schema|does not exist|not find/i.test(e.message || '') ? false : null; SO.msg = SO.ready === null ? 'Friends aren’t reachable right now. Check your connection.' : '' }
  live(); draw();
}
function draw() { if (['friends', 'msgs', 'visit'].includes(route())) { const y = scrollY; G.render(); scrollTo(0, y) } else badge() }

/* ---------- the Friends page ---------- */
const vf0 = V.friends;
const shareLine = f => f.here ? 'Here now' : f.card && f.card.t ? `Reading ${f.card.t}${f.card.g != null ? ' · ' + Math.round(num(f.card.g)) + '%' : ''}` : f.seen ? 'Here ' + ago(f.seen) : 'A friend';
const fRow = f => `<div class="r8-fr"><button class="r8-who" data-r8="chat" data-id="${esc(f.id)}">${face(f)}<span><b>${esc(f.name)}</b><small>${f.here ? '<span class="r8-here">Here now</span>' : esc(shareLine(f))}${f.here && f.card && f.card.t ? ' · ' + esc(f.card.t) : ''}</small></span>${num(f.unread) ? `<span class="r8-n" aria-label="${f.unread} new">${f.unread}</span>` : ''}</button>
  <div class="r8-acts"><button class="btn sm" data-r8="chat" data-id="${esc(f.id)}">Message</button>${f.garden ? `<button class="btn sm" data-r8="visit" data-id="${esc(f.id)}">Visit garden</button>` : ''}<button class="btn sm" data-r8="call" data-id="${esc(f.id)}">Video call</button><button class="btn sm r8-more" data-r8="menu" data-id="${esc(f.id)}" aria-expanded="${openMenu === f.id}" aria-label="More for ${esc(f.name)}">More</button></div>
  ${openMenu === f.id ? `<div class="r8-menu"><button class="btn sm" data-r8="unfriend" data-id="${esc(f.id)}">Remove friend</button><button class="btn sm" data-r8="block" data-id="${esc(f.id)}">Block</button><button class="btn sm" data-r8="report" data-id="${esc(f.id)}">Report</button></div>` : ''}</div>`;
const feedItem = e => { const d = e.d || {}, who = e.me ? 'You' : esc(e.name);
  const what = e.k === 'finished' ? `finished <b>${esc(d.t)}</b>${d.a ? ' by ' + esc(d.a) : ''}${num(d.r) ? ` · ${num(d.r).toFixed(1)} stars` : ''}` : e.k === 'started' ? `planted <b>${esc(d.t)}</b>${d.a ? ' by ' + esc(d.a) : ''}` : `kept a line from <b>${esc(d.t)}</b>`;
  return `<li class="r8-fe">${face({ id: e.id + e.name, name: e.me ? (SO.me && SO.me.name) || 'You' : e.name }, 34)}<div><p>${who} ${what}</p>${e.k === 'quote' && d.q ? `<blockquote>${esc(d.q)}</blockquote>` : ''}<small>${ago(e.at)}${e.me ? ` · <button class="r8-link" data-r8="fdel" data-id="${e.id}">Remove</button>` : ''}</small></div></li>` };

function hub() {
  const me = SO.me, L = SO.list || { friends: [], asked_me: [], i_asked: [], blocked: [] }, here = L.friends.filter(f => f.here);
  const setup = !me.username;
  return `<div class="r8">
  ${invite ? `<section class="panel r8-inv"><h2>${esc(invite.name)} invited you</h2><p class="note">Add ${esc(invite.name)} as a friend? You’ll see each other’s name, and only what each of you chooses to share.</p><div class="row"><button class="btn p" data-r8="ask" data-id="${esc(invite.id)}">Add friend</button><button class="btn" data-r8="invno">Not now</button></div></section>` : ''}
  ${setup ? `<section class="panel"><h2>Choose your name for friends</h2><p class="note">Friends find you by your username. Your garden stays private until you choose what to share.</p>
    <div class="f"><label for="r8un">Username</label><input class="in" id="r8un" maxlength="20" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="for example abbie_reads" value="${esc(ls.get('rg8-un') || '')}"></div>
    <div class="f"><label for="r8dn">Name friends see</label><input class="in" id="r8dn" maxlength="40" value="${esc(me.name && me.name !== 'A reader' ? me.name : S().name || '')}"></div>
    <div class="row"><button class="btn p" data-r8="prof">Save</button></div><p class="note" role="status">${esc(SO.msg)}</p></section>` : ''}
  <section class="panel r8-now"><h2>Here now</h2>${here.length ? `<div class="r8-faces">${here.map(f => `<button class="r8-face" data-r8="chat" data-id="${esc(f.id)}">${face(f, 52)}<span>${esc(f.name)}</span></button>`).join('')}</div>` : `<p class="note">${L.friends.length ? 'None of your friends are here right now.' : 'When friends join you, you’ll see who’s here.'}</p>`}
    <label class="ck r8-ck"><input type="checkbox" id="r8inv"${me.invisible ? ' checked' : ''}>Appear offline</label></section>
  ${L.asked_me.length ? `<section class="panel"><h2>Friend requests</h2>${L.asked_me.map(p => `<div class="r8-fr"><div class="r8-who">${face(p)}<span><b>${esc(p.name)}</b><small>@${esc(p.username || '')}</small></span></div><div class="r8-acts"><button class="btn p sm" data-r8="yes" data-id="${esc(p.id)}">Accept</button><button class="btn sm" data-r8="no" data-id="${esc(p.id)}">Not now</button><button class="btn sm" data-r8="block" data-id="${esc(p.id)}">Block</button></div></div>`).join('')}</section>` : ''}
  <section class="panel"><h2>Friends</h2>${L.friends.length ? `<div class="r8-list">${L.friends.map(fRow).join('')}</div>` : '<p class="note">No friends here yet. Add someone below, or send your invite link.</p>'}</section>
  <section class="panel"><h2>Add a friend</h2>${me.username ? `<p class="note">Your username is <b>@${esc(me.username)}</b>.</p>` : ''}
    <div class="nowf"><input class="in" id="r8q" maxlength="20" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="Their username" aria-label="Their username"><button class="btn" data-r8="find">Find</button></div>
    ${found === null ? '<p class="note">No reader by that username.</p>' : found ? `<div class="r8-fr"><div class="r8-who">${face(found)}<span><b>${esc(found.name)}</b><small>@${esc(found.username)}</small></span></div><div class="r8-acts">${friend(found.id) ? '<span class="note">Already friends</span>' : `<button class="btn p sm" data-r8="ask" data-id="${esc(found.id)}">Ask to be friends</button>`}</div></div>` : ''}
    <div class="row"><button class="btn p" data-r8="invite">Share my invite link</button></div>
    ${L.i_asked.length ? `<p class="note">Waiting for: ${L.i_asked.map(p => esc(p.name)).join(', ')}</p>` : ''}<p class="note" role="status">${esc(setup ? '' : SO.msg)}</p></section>
  <section class="panel"><h2>From your friends</h2>${SO.feed.length ? `<ul class="r8-feed">${SO.feed.map(feedItem).join('')}</ul>` : `<p class="note">${me.feed ? 'When friends finish or start a book, it shows here.' : 'Turn on “Books I start and finish” below to share yours. Friends who share theirs show here.'}</p>`}</section>
  <section class="panel"><h2>What friends see</h2><p class="note">Friends always see your name. Everything else is off until you turn it on.</p>
    ${[['r8sb', 'book', 'My current book and how far I’ve read'], ['r8sg', 'garden', 'My garden, so friends can visit'], ['r8sf', 'feed', 'Books I start and finish, in the friends feed']].map(([id, k, t]) => `<label class="ck r8-ck"><input type="checkbox" id="${id}"${me[k] ? ' checked' : ''}>${t}</label>`).join('')}
    ${L.blocked.length ? `<details class="r8-bl"><summary>Blocked (${L.blocked.length})</summary>${L.blocked.map(p => `<p class="r8-blr"><span>${esc(p.name)}</span><button class="btn sm" data-r8="unblock" data-id="${esc(p.id)}">Unblock</button></p>`).join('')}</details>` : ''}</section>
  <section class="panel r8-clubs" id="r8clubs"><h2>Book club gardens</h2>${SO.circles.length > 1 ? `<p class="note">You’re in ${SO.circles.length} gardens. Club talk and the video call below are for the open one.</p><div class="chips">${SO.circles.map(c => `<button class="chip" data-r8="club" data-v="${esc(c.code)}" aria-pressed="${!!c.open}">${esc(c.name)}</button>`).join('')}</div>` : '<p class="note">Start a garden for your book club, or join one with its code. You can be part of more than one.</p>'}
    ${SO.circles.length ? '<details class="r8-add"><summary>Start or join another garden</summary><div class="nowf"><input class="in" id="r8cn" maxlength="60" placeholder="Name a new garden" aria-label="New garden name"><button class="btn" data-r8="cstart">Start</button></div><div class="nowf"><input class="in" id="r8cc" maxlength="12" autocapitalize="characters" placeholder="Or enter a code" aria-label="Garden code"><button class="btn" data-r8="cjoin">Join</button></div></details>' : ''}</section>
  <div class="r8-old" id="r8old">${vf0 ? vf0() : ''}</div>
  ${report ? reportSheet() : ''}</div>`;
}
V.friends = function () {
  if (!C.on) return vf0 ? vf0() : '';
  if (!signed()) return `<section class="panel"><h2>Grow with friends</h2><p class="note">Sign in to add friends, see who’s here, send messages and start a video call.</p><div class="row"><button class="btn p" data-r8="signin">Sign in</button></div></section>`;
  if (SO.ready === undefined) { load(); return '<section class="panel"><p class="note">Opening your friends…</p></section>' }
  if (!SO.ready) return (vf0 ? vf0() : '') + (SO.msg ? `<p class="note">${esc(SO.msg)}</p>` : '');
  return hub();
};
const reportSheet = () => { const f = friend(report) || ((SO.list && SO.list.asked_me) || []).find(p => p.id === report) || { name: 'this reader' };
  return `<div class="r6-sheet" id="r8rep"><div class="r6-card" role="dialog" aria-modal="true" aria-labelledby="r8rt"><h2 id="r8rt">Report ${esc(f.name)}</h2><p class="note">The gardener reads every report. ${esc(f.name)} isn’t told.</p>
  <div class="chips" role="group" aria-label="Reason">${[['unkind', 'Unkind'], ['unsafe', 'Makes me feel unsafe'], ['spam', 'Spam'], ['other', 'Something else']].map(([k, n]) => `<button class="chip" data-r8="rr" data-v="${k}" aria-pressed="${extra === k}">${n}</button>`).join('')}</div>
  <textarea class="in" id="r8rb" rows="3" maxlength="2000" placeholder="Anything that would help (optional)" aria-label="Details"></textarea><label class="ck r8-ck"><input type="checkbox" id="r8rk">Block ${esc(f.name)} too</label>
  <div class="row r6-act"><button class="btn p" data-r8="rsend">Send report</button><button class="btn" data-r8="rclose">Cancel</button></div></div></div>` };

/* ---------- Messages ---------- */
const myBook = t => (S().books || []).find(b => low(b.title) === low(t));
const opened = m => { if (m.me || m.k !== 'page') return true; const b = myBook((m.m || {}).b); return !!b && (G.isRead(b) || num(b.curPage) >= num((m.m || {}).p)) };
const bubble = m => {
  const mm = m.m || {}; let body;
  if (m.k === 'call') body = /^https:\/\//i.test(m.t) ? `<p>${m.me ? 'You started a video call.' : 'Video call'}</p><a class="btn p sm" href="${esc(m.t)}" target="_blank" rel="noopener noreferrer">Join the video call</a>` : `<p>${esc(m.t)}</p>`;
  else if (m.k === 'seed') body = `<div class="r8-seed"><small>A quote, sent as a seed</small><blockquote>${esc(m.t)}</blockquote>${mm.b ? `<cite>${esc(mm.b)}${mm.a ? ', ' + esc(mm.a) : ''}</cite>` : ''}</div>`;
  else if (m.k === 'page') body = opened(m) ? `<div class="r8-seed"><small>${m.me ? 'Your note' : 'A note'} for page ${esc(mm.p)} of ${esc(mm.b)}</small><p>${esc(m.t)}</p></div>` : `<div class="r8-seed r8-lock"><small>A note waits at page ${esc(mm.p)} of ${esc(mm.b)}</small><p>It opens when you reach that page, so it won’t spoil anything.</p></div>`;
  else if (m.k === 'visit') body = `<div class="r8-seed"><small>${m.me ? 'You left a note in their garden' : 'A note left in your garden'}</small><p>${esc(m.t)}</p></div>`;
  else body = `<p>${esc(m.t)}</p>`;
  return `<div class="r8-m${m.me ? ' me' : ''}">${body}<small>${when(m.at)}${m.me && m.seen ? ' · Seen' : ''}${m.me ? ` · <button class="r8-link" data-r8="mdel" data-id="${m.id}">Delete</button>` : ''}</small></div>` };
V.msgs = function () {
  if (!signed()) return V.friends();
  if (SO.ready === undefined) { load(); return '<section class="panel"><p class="note">Opening your messages…</p></section>' }
  if (!SO.ready) return '<section class="panel"><h2>Messages</h2><p class="note">Messages between friends are almost ready. Once the gardener finishes setting them up, they’ll appear here.</p></section>';
  const F = (SO.list.friends || []).slice().sort((a, b) => num((b.last || {}).at) - num((a.last || {}).at)), f = friend(chatWith);
  if (!f) return `<section class="panel"><h2>Messages</h2>${F.length ? `<div class="r8-list">${F.map(x => `<button class="r8-who r8-in" data-r8="chat" data-id="${esc(x.id)}">${face(x)}<span><b>${esc(x.name)}</b><small>${x.last ? esc((x.last.me ? 'You: ' : '') + (x.last.k === 'call' ? 'Video call' : x.last.k === 'page' && !x.last.me ? 'A note waits at a page' : x.last.t)) + ' · ' + ago(x.last.at) : 'Say hello'}</small></span>${num(x.unread) ? `<span class="r8-n">${x.unread}</span>` : ''}</button>`).join('')}</div>` : '<p class="note">Add a friend on the Friends page, and you can write to them here.</p>'}</section>`;
  if (!thread || thread.id !== f.id) { thread = { id: f.id, L: null }; loadThread() }
  const qs = (S().quotes || []).slice(-30).reverse(), cur = (f.card && f.card.t) || '';
  return `<section class="panel r8-chat"><div class="r8-ch"><button class="r8-link" data-r8="inbox">‹ All messages</button></div>
  <div class="r8-chh">${face(f, 48)}<div><h2>${esc(f.name)}</h2><p class="note">${esc(shareLine(f))}</p></div><div class="r8-acts"><button class="btn p sm" data-r8="call" data-id="${esc(f.id)}">Video call</button>${f.garden ? `<button class="btn sm" data-r8="visit" data-id="${esc(f.id)}">Visit garden</button>` : ''}</div></div>
  <div class="r8-msgs" id="r8msgs">${thread.L === null ? '<p class="note">Opening…</p>' : thread.L.length ? thread.L.map(bubble).join('') : `<p class="note">Say hello to ${esc(f.name)}, or send a line you loved.</p>`}</div>
  <div class="nowf"><textarea class="in" id="r8mt" rows="2" maxlength="2000" placeholder="Write to ${esc(f.name)}" aria-label="Message to ${esc(f.name)}"></textarea><button class="btn p" data-r8="send">Send</button></div>
  <div class="chips"><button class="chip" data-r8="x" data-v="seed" aria-pressed="${extra === 'seed'}">Send a quote</button><button class="chip" data-r8="x" data-v="page" aria-pressed="${extra === 'page'}">Note for a page</button></div>
  ${extra === 'seed' ? `<div class="r8-x">${qs.length ? `<p class="note">Pick a line from your quote bank. It arrives like a seed packet.</p><div class="r8-ql">${qs.map(q => `<button class="r8-q" data-r8="seed" data-id="${esc(q.id)}"><span>${esc(String(q.quote || '').slice(0, 160))}</span><small>${esc(q.title || '')}</small></button>`).join('')}</div>` : '<p class="note">Save a quote in your Journal’s quote bank first, then it can be sent here.</p>'}</div>` : ''}
  ${extra === 'page' ? `<div class="r8-x"><p class="note">Write the note above, then choose the page. ${esc(f.name)} can open it once they reach that page.</p><div class="nowf"><input class="in" id="r8pb" maxlength="120" placeholder="Book title" aria-label="Book title" value="${esc(cur)}"><input class="in r8-pg" id="r8pp" type="number" min="1" max="5000" inputmode="numeric" placeholder="Page" aria-label="Page"><button class="btn" data-r8="page">Send note</button></div></div>` : ''}
  <p class="note" role="status">${esc(tMsg)}</p></section>`;
};
async function loadThread() { const id = thread && thread.id; if (!id) return; try { const L = await rpc('dm_thread', { p_with: id }); if (!thread || thread.id !== id) return; const was = thread.L && thread.L.length; thread.L = L || []; const f = friend(id); if (f && num(f.unread)) { SO.unread = Math.max(0, SO.unread - num(f.unread)); f.unread = 0 } if (route() === 'msgs') { const box = $('#r8msgs'); if (box) { box.innerHTML = thread.L.length ? thread.L.map(bubble).join('') : `<p class="note">Say hello, or send a line you loved.</p>`; if (thread.L.length !== was) box.scrollTop = box.scrollHeight } badge() } } catch (e) { tMsg = e.message || 'Messages didn’t open.'; if (route() === 'msgs') draw() } }
async function send(kind, body, meta) {
  const id = chatWith; if (!id) return; tMsg = '';
  try { await rpc('send_dm', { p_to: id, p_kind: kind, p_body: body, p_meta: meta || {} }); extra = ''; await loadThread(); if (route() === 'msgs') draw(); load(false) }
  catch (e) { tMsg = e.message || 'That didn’t send. Try again.'; draw() }
}

/* ---------- a friend's garden ---------- */
V.visit = function () {
  if (!signed() || !SO.ready) return V.friends();
  const f = friend(visitId); if (!f) return '<section class="panel"><p class="note">That garden isn’t open to you.</p><a class="btn" href="#friends">Back to friends</a></section>';
  if (visit === undefined || (visit && visit.id !== f.id)) { visit = undefined; rpc('visit_garden', { p_id: f.id }).then(v => { visit = v || null; draw() }).catch(() => { visit = null; draw() }); return '<section class="panel"><p class="note">Walking over…</p></section>' }
  if (!visit || !visit.snap) return `<section class="panel"><h2>${esc(f.name)}’s garden</h2><p class="note">${esc(f.name)} isn’t sharing their garden right now.</p><a class="btn" href="#friends">Back to friends</a></section>`;
  const s = visit.snap, c = s.cur, B = (s.books || []).slice(0, 120), fl = (b, h) => H5.mini ? `<svg viewBox="-52 ${-h - 50} 104 ${h + 56}" aria-hidden="true">${H5.mini({ title: b.t, genre: b.gn || '', fl: { k: b.k, c: b.c } }, h)}</svg>` : '';
  return `<div class="r8"><p><a class="r8-link" href="#friends">‹ Friends</a></p><section class="panel r8-vis"><h2>${esc(f.name)}’s garden</h2><p class="note">A peek, as of ${esc(ago(visit.at))}. You can look, but nothing here can change.</p>
  ${c ? `<div class="r8-cur">${fl(c, 120)}<div><small>Growing now</small><b>${esc(c.t)}</b>${c.a ? `<span>${esc(c.a)}</span>` : ''}${c.g != null ? `<span class="pbar" style="max-width:220px"><i style="width:${Math.round(num(c.g))}%"></i></span>` : ''}</div></div>` : ''}
  ${B.length ? `<h3 class="r6h3">In bloom this year · ${B.length}</h3><div class="r8-meadow">${B.map(b => `<div class="r8-bl1">${fl(b, 70)}<b>${esc(b.t)}</b>${num(b.r) ? `<small>${num(b.r).toFixed(1)} stars</small>` : ''}${Array.isArray(b.w) && b.w.length ? `<small class="r10-cw">Content notes: ${b.w.map(esc).join(', ')}</small>` : ''}</div>`).join('')}</div>` : '<p class="note">No blooms yet this year.</p>'}</section>
  <section class="panel"><h2>Leave a little note</h2><p class="note">${esc(f.name)} finds it in their messages.</p><textarea class="in" id="r8vn" rows="3" maxlength="600" placeholder="Your garden looks lovely…" aria-label="A note for ${esc(f.name)}"></textarea><div class="row"><button class="btn p" data-r8="vnote">Leave the note</button><button class="btn" data-r8="chat" data-id="${esc(f.id)}">Message instead</button></div><p class="note" role="status">${esc(tMsg)}</p></section></div>`;
};

/* ---------- live: new messages arrive, and a quiet "I'm here" ---------- */
let ch = null, chUid = '';
function live() {
  if (!SO.ready || !C.sb || chUid === C.user) return; chUid = C.user;
  try { if (ch) C.sb.removeChannel(ch);
    ch = C.sb.channel('rg8-dm-' + C.user).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rg_dm', filter: 'to_user=eq.' + C.user }, m => {
      const r = m.new || {}; if (route() === 'msgs' && thread && thread.id === r.from_user && document.visibilityState === 'visible') loadThread(); else { const f = friend(r.from_user); if (f) G.toast(`New message from ${f.name}.`) } load(false) }).subscribe();
  } catch (e) {}
}
async function here() { if (!signed() || !SO.ready || document.visibilityState !== 'visible') return; try { const r = await rpc('social_here'); const ch2 = num(r.unread) !== SO.unread || num(r.asks) !== SO.asks; SO.unread = num(r.unread); SO.asks = num(r.asks); if (ch2) load(false); else badge() } catch (e) {} }
setInterval(here, 60000);
setInterval(() => { if (document.visibilityState !== 'visible' || !SO.ready) return; if (route() === 'msgs' && thread) loadThread(); else if (route() === 'friends') load(false) }, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { here(); if (route() === 'msgs' && thread) loadThread() } });

/* ---------- what's shared, only when she turned it on ---------- */
let sharing = 0;
async function shareOut() {
  if (!SO.ready || !SO.me || sharing) return; sharing = 1;
  try {
    const s = S(), yr = String(new Date().getFullYear()), read = (s.books || []).filter(b => G.isRead(b) && !b.priv); /* Round 10: private seeds stay home */
    if (SO.me.feed) {
      let fed; try { fed = JSON.parse(ls.get('rg8-fed') || 'null') } catch (e) {}
      const cur = (s.books || []).filter(b => b.status === 'currently reading' && !b.priv);
      if (!fed || fed.u !== C.user) fed = { u: C.user, r: read.map(b => b.id), c: cur.map(b => b.id) };
      else {
        for (const b of read.filter(b => !fed.r.includes(b.id)).slice(0, 3)) { await rpc('post_feed', { p_kind: 'finished', p_data: { t: String(b.title).slice(0, 120), a: String(b.author || '').slice(0, 80), r: num(H5.rating ? H5.rating(b) : 0) } }); fed.r.push(b.id) }
        for (const b of cur.filter(b => !fed.c.includes(b.id)).slice(0, 3)) { await rpc('post_feed', { p_kind: 'started', p_data: { t: String(b.title).slice(0, 120), a: String(b.author || '').slice(0, 80) } }); fed.c.push(b.id) }
      }
      fed.r = fed.r.slice(-400); fed.c = fed.c.slice(-100); ls.set('rg8-fed', JSON.stringify(fed));
    }
    if (SO.me.garden) {
      const fk = b => { try { return G.fkOf ? G.fkOf(b) : '' } catch (e) { return '' } }, gc = H5.gCur ? H5.gCur() : null;
      const snap = { cur: gc && SO.me.book && !gc.priv ? { t: String(gc.title).slice(0, 120), a: String(gc.author || '').slice(0, 80), k: fk(gc), c: gc.fl && gc.fl.c != null ? gc.fl.c : null, g: Math.round((H5.growth ? H5.growth(gc) : 0) * 100) } : null,
        books: read.filter(b => String(b.finished || '').startsWith(yr) || !b.finished).slice(-120).reverse().map(b => ({ t: String(b.title).slice(0, 90), k: fk(b), c: b.fl && b.fl.c != null ? b.fl.c : null, r: Math.round(num(H5.rating ? H5.rating(b) : 0) * 10) / 10, ...(Array.isArray(b.cw) && b.cw.length ? { w: b.cw.slice(0, 8).map(x => String(x).slice(0, 30)) } : {}) })) };
      const h = JSON.stringify(snap), last = ls.get('rg8-snap') || '';
      if (h !== last || Date.now() - num(ls.get('rg8-snap-at')) > 6 * 36e5) { await rpc('share_garden', { p_snap: snap }); ls.set('rg8-snap', h); ls.set('rg8-snap-at', String(Date.now())) }
    }
  } catch (e) {}
  sharing = 0;
}
setInterval(shareOut, 120000);

/* ---------- clicks and changes ---------- */
const go = h => { if (location.hash.slice(1) === h) draw(); else location.hash = h };
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-r8]'); if (!t) return; const a = t.dataset.r8, id = t.dataset.id;
  try {
    if (a === 'signin') { C.signIn && C.signIn(); return }
    if (a === 'chat') { chatWith = id; ls.set('rg8-chat', id); thread = null; extra = ''; tMsg = ''; go('msgs'); return }
    if (a === 'inbox') { chatWith = ''; ls.del('rg8-chat'); thread = null; draw(); return }
    if (a === 'visit') { visitId = id; ls.set('rg8-visit', id); visit = undefined; tMsg = ''; go('visit'); return }
    if (a === 'menu') { openMenu = openMenu === id ? '' : id; draw(); return }
    if (a === 'call') { const u = room(), w = window.open(u, '_blank', 'noopener'); chatWith = id; ls.set('rg8-chat', id); await rpc('send_dm', { p_to: id, p_kind: 'call', p_body: u, p_meta: {} }); if (!w) G.toast('Your video room is ready. Tap Join the video call.'); thread = null; go('msgs'); return }
    if (a === 'prof') { SO.msg = ''; ls.set('rg8-un', $('#r8un').value); SO.me = await rpc('set_profile', { p_username: $('#r8un').value, p_name: $('#r8dn').value }); draw(); return }
    if (a === 'find') { const q = $('#r8q').value.trim().replace(/^@/, ''); if (!q) return; found = await rpc('find_reader', { p_username: q }); draw(); return }
    if (a === 'ask') { const r = await rpc('ask_friend', { p_id: id }); SO.msg = r === 'friends' ? 'You’re friends now.' : r === 'asked' ? 'Asked. You’ll be friends once they say yes.' : 'That reader can’t be added.'; if (invite && invite.id === id) invite = null; found = undefined; await load(); return }
    if (a === 'invno') { invite = null; draw(); return }
    if (a === 'yes' || a === 'no') { await rpc('answer_friend', { p_id: id, p_yes: a === 'yes' }); await load(); return }
    if (a === 'unfriend' || a === 'block') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = a === 'block' ? 'Tap again to block' : 'Tap again to remove'; return } await rpc(a === 'block' ? 'block_reader' : 'remove_friend', { p_id: id }); openMenu = ''; if (chatWith === id) { chatWith = ''; ls.del('rg8-chat') } await load(); G.toast(a === 'block' ? 'Blocked. They can’t find you or write to you.' : 'Removed.'); return }
    if (a === 'unblock') { await rpc('unblock_reader', { p_id: id }); await load(); return }
    if (a === 'report') { report = id; extra = 'unkind'; openMenu = ''; draw(); return }
    if (a === 'rr') { extra = t.dataset.v; t.parentNode.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === t)); return }
    if (a === 'rclose') { report = null; draw(); return }
    if (a === 'rsend') { await rpc('report_reader', { p_id: report, p_reason: extra, p_body: $('#r8rb').value }); if ($('#r8rk').checked) await rpc('block_reader', { p_id: report }); report = null; G.toast('Thank you. Your report was sent.'); await load(); return }
    if (a === 'invite') { const u = appURL() + '?friend=' + SO.me.invite + '#friends', txt = `Grow a reading garden with me. Open this link, make an account, and we’ll be friends: ${u}`; try { if (navigator.share) { await navigator.share({ title: 'Reading Garden', text: txt }); return } } catch (x) { if (x.name === 'AbortError') return } try { await navigator.clipboard.writeText(txt); G.toast('Invite link copied.') } catch (x) { SO.msg = u; draw() } return }
    if (a === 'fdel') { await rpc('delete_feed', { p_id: +id }); await load(); return }
    if (a === 'club') { await rpc('switch_circle', { p_code: t.dataset.v }); location.reload(); return }
    if (a === 'cstart' || a === 'cjoin') { const r = a === 'cstart' ? await rpc('start_circle', { p_name: $('#r8cn').value.trim() || 'Our garden' }) : await rpc('join_circle', { p_code: $('#r8cc').value }); if (!r) { SO.msg = 'That code didn’t match a garden.'; draw(); return } location.reload(); return }
    if (a === 'send') { const v = $('#r8mt').value.trim(); if (!v) return; $('#r8mt').value = ''; await send('text', v); return }
    if (a === 'x') { extra = extra === t.dataset.v ? '' : t.dataset.v; const v = ($('#r8mt') || {}).value || ''; draw(); const m = $('#r8mt'); if (m) m.value = v; return }
    if (a === 'seed') { const q = (S().quotes || []).find(x => x.id === id); if (q) await send('seed', String(q.quote || '').slice(0, 1500), { b: String(q.title || '').slice(0, 120), a: String(q.author || '').slice(0, 80) }); return }
    if (a === 'page') { const v = $('#r8mt').value.trim(), b = $('#r8pb').value.trim(), p = Math.round(num($('#r8pp').value)); if (!v || !b || p < 1) { tMsg = 'Write the note, the book and the page.'; draw(); return } const keep = v; $('#r8mt').value = ''; await send('page', keep, { b: b.slice(0, 120), p }); return }
    if (a === 'mdel') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Tap again to delete'; return } await rpc('delete_dm', { p_id: +id }); await loadThread(); return }
    if (a === 'vnote') { const v = $('#r8vn').value.trim(); if (!v) return; await rpc('send_dm', { p_to: visitId, p_kind: 'visit', p_body: v, p_meta: {} }); $('#r8vn').value = ''; tMsg = 'Your note is waiting for them.'; draw(); return }
  } catch (x) { const m = x && x.message || ''; SO.msg = tMsg = /sign in/i.test(m) ? 'Sign in first.' : m || 'That didn’t work. Check your connection and try again.'; draw() }
}, true);
document.addEventListener('change', async e => {
  const id = e.target.id; if (!['r8inv', 'r8sb', 'r8sg', 'r8sf'].includes(id) || !SO.me) return;
  const v = { r8inv: 'invisible', r8sb: 'book', r8sg: 'garden', r8sf: 'feed' }[id], me = { ...SO.me, [v]: e.target.checked };
  try { SO.me = await rpc('set_privacy', { p_book: me.book, p_garden: me.garden, p_feed: me.feed, p_invisible: me.invisible }); if (v === 'garden' && me.garden) ls.del('rg8-snap'); if (v === 'feed' && me.feed) ls.del('rg8-fed'); G.toast(v === 'invisible' ? (me.invisible ? 'You appear offline to friends.' : 'Friends can see when you’re here.') : e.target.checked ? 'Shared with friends.' : 'No longer shared.'); shareOut(); here() }
  catch (x) { e.target.checked = !e.target.checked; G.toast('That didn’t save. Try again.') }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'r8mt' && extra !== 'page') { e.preventDefault(); const b = $('[data-r8="send"]'); if (b) b.click() } if (e.key === 'Enter' && e.target.id === 'r8q') { e.preventDefault(); const b = $('[data-r8="find"]'); if (b) b.click() } if (e.key === 'Escape' && report) { report = null; draw() } });

/* ---------- your own picture for the keepsake prints ---------- */
const IDB = () => new Promise((ok, no) => { const r = indexedDB.open('rg8', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) });
const idb = async (op, v) => { const d = await IDB(); return new Promise((ok, no) => { const tx = d.transaction('kv', op === 'get' ? 'readonly' : 'readwrite'), s = tx.objectStore('kv'), r = op === 'get' ? s.get('own') : op === 'put' ? s.put(v, 'own') : s.delete('own'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) }) };
let own = undefined, ownOn = ls.get('rg8-own') === '1';
async function ownCanvas() {
  if (!ownOn) return null;
  if (own === undefined) { own = null; try { const b = await idb('get'); if (b) { const im = await createImageBitmap(b); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); own = c } } catch (e) { own = null } }
  return own;
}
async function takeOwn(file) {
  const m = $('#r8km'); if (m) m.textContent = 'Getting your picture ready…';
  try {
    if (!/^image\//.test(file.type)) throw Error('type');
    const im = await createImageBitmap(file), k = Math.min(1, 3000 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); await idb('put', blob); own = c; ownOn = true; ls.set('rg8-own', '1');
    ownBox(c.width < 1200 && c.height < 1200 ? 'Your picture is small, so big prints may look soft.' : 'Your picture is in. It stays on this device.'); repaint();
  } catch (e) { if (m) m.textContent = 'That picture didn’t open. Try a JPEG or PNG photo.' }
}
const repaint = () => { const c = $('#r6ks [data-r6="kf"][aria-pressed="true"]'); if (c) c.click() };
function ownBox(msg) {
  const ks = $('#r6ks'); if (!ks) return; let b = $('#r8own');
  const html = `<h3 class="r6h3">Picture</h3><div class="chips" role="group" aria-label="Picture"><button class="chip" data-r8k="art" aria-pressed="${!ownOn}">The art above</button><button class="chip" data-r8k="own" aria-pressed="${ownOn}">${own || ls.get('rg8-own-has') ? 'My own picture' : 'Upload my own'}</button></div>
    <div class="row r8-up"><label class="btn sm">${own || ls.get('rg8-own-has') ? 'Choose another picture' : 'Choose a photo or painting'}<input type="file" id="r8kf" accept="image/*" class="r8-file"></label>${own || ls.get('rg8-own-has') ? '<button class="btn sm" data-r8k="rm">Remove it</button>' : ''}</div><p class="note" id="r8km" role="status">${esc(msg || 'Your picture stays on this device. It isn’t uploaded anywhere.')}</p>`;
  if (!b) { const edge = ks.querySelectorAll('.chips')[1]; if (!edge) return; b = document.createElement('div'); b.id = 'r8own'; edge.after(b) }
  b.innerHTML = html;
}
document.addEventListener('change', e => { if (e.target.id === 'r8kf' && e.target.files && e.target.files[0]) { ls.set('rg8-own-has', '1'); takeOwn(e.target.files[0]) } });
document.addEventListener('click', async e => { const t = e.target.closest('[data-r8k]'); if (!t) return; const a = t.dataset.r8k;
  if (a === 'art') { ownOn = false; ls.set('rg8-own', '0') }
  if (a === 'own') { if (!(await (ownOn = true, ownCanvas()))) { ownOn = false; const f = $('#r8kf'); if (f) f.click(); return } ls.set('rg8-own', '1') }
  if (a === 'rm') { try { await idb('del') } catch (x) {} own = null; ownOn = false; ls.set('rg8-own', '0'); ls.del('rg8-own-has') }
  ownBox(); repaint() });

/* ---------- a little about the pressed flowers and the bouquets ---------- */
const about = (h, L) => `<section class="panel r8-about"><h2>${h}</h2><ul>${L.map(([b, t]) => `<li><b>${b}</b> ${t}</li>`).join('')}</ul></section>`;
const vp0 = V.press, vb0 = V.bouquet;
if (vp0) V.press = (...a) => vp0(...a) + about('About pressed flowers', [
  ['One card for each book you finish.', 'It holds the book’s flower, its title and author, its stars, and the one sentence you wrote to remember it by.'],
  ['The flower comes from the genre.', 'Each genre grows its own flower, and the Flower key on the Harvest page shows them all. While you’re reading a book, you can choose its flower and petal colour in the flower studio on the Garden page.'],
  ['The stars are your scores, averaged.', 'They come from the parts you rated, like the story, the characters and the writing, rounded to the nearest quarter star. A book you didn’t rate shows no stars.'],
  ['The line underneath is your memory of it.', 'It’s the “One sentence to remember it by” in the book’s notes. Add one there and it appears on the card.'],
  ['Share this card makes a picture.', 'Save it to your photos, print it, or send it to a friend.']]);
if (vb0) V.bouquet = (...a) => vb0(...a) + about('About bouquets', [
  ['One bouquet for each month.', 'Every book you finished that month is gathered in and tied with a ribbon. Choose a month above to see its bouquet.'],
  ['Each flower is one book.', 'It’s the same flower as on that book’s pressed card, so a month of mysteries looks different from a month of romance.'],
  ['It holds up to 21 flowers.', 'In a busy month the flowers get a little smaller so they all fit, and after 21 the rest stay on their pressed cards.'],
  ['Only finished books count.', 'A book joins the bouquet for the month you finished it.'],
  ['Share this bouquet makes a picture.', 'It’s sized to print or post, with the month and how many books you read.']]);

/* ---------- after each render ---------- */
function badge() {
  const n = SO.unread + SO.asks, a = $('#tabs a[data-k="club"], #tabs a[href="#club"]');
  if (a) { let d = a.querySelector('.r8-dot'); if (n && !d) { a.insertAdjacentHTML('beforeend', '<i class="r8-dot" aria-hidden="true"></i>'); a.setAttribute('aria-label', 'Book club, new for you') } else if (!n && d) { d.remove(); a.removeAttribute('aria-label') } }
  const m = $('nav.subs a[href="#msgs"]'); if (m) m.textContent = SO.unread ? `Messages (${SO.unread})` : 'Messages';
  const f = $('nav.subs a[href="#friends"]'); if (f) f.textContent = SO.asks ? `Friends (${SO.asks})` : 'Friends';
}
const r0 = G.render;
G.render = function () {
  const out = r0.apply(this, arguments);
  try { after() } catch (e) { console.error('[round8]', e) }
  return out;
};
let dayKey = '';
function after() {
  const r = route(), view = $('#view'); if (!view) return;
  document.body.classList.toggle('r8-home', r === 'home');
  /* Book club's sub-menu gains Messages */
  const sub = view.querySelector('nav.subs[aria-label="Book club"]');
  if (sub && signed() && SO.ready !== false && !sub.querySelector('a[href="#msgs"]')) { const fa = sub.querySelector('a[href="#friends"]'); if (fa) fa.insertAdjacentHTML('afterend', `<a href="#msgs"${r === 'msgs' ? ' aria-current="page"' : ''}>Messages</a>`); if (r === 'visit') { const x = sub.querySelector('a[href="#friends"]'); if (x) x.setAttribute('aria-current', 'page') } }
  if (r === 'friends' && SO.ready) {
    /* the older garden-code section and club talk move into Book club gardens */
    const old = $('#r8old'), slot = $('#r8clubs'), talk = $('#r6club');
    if (old && slot) { const first = old.querySelector('section.panel'); if (first) { first.classList.add('r8-oldp'); const h = first.querySelector('h2'); if (h && SO.circles.length) h.remove() } slot.after(old) }
    if (talk && old && talk.parentNode !== old) old.prepend(talk);
  }
  if (r === 'msgs') { const box = $('#r8msgs'); if (box && !box.dataset.s) { box.dataset.s = 1; box.scrollTop = box.scrollHeight } }
  if (r === 'art') setTimeout(ownBox, 0);
  if (signed() && SO.ready === undefined) load();
  badge();
  const d = new Date().toDateString(); if (d !== dayKey && SO.ready) { dayKey = d; shareOut() }
}
/* the keepsakes ask for the picture here first */
window.RG8 = { ownCanvas, get SO() { return SO }, load };
if (signed()) load(); else if (C.on) { let n = 0; const w = setInterval(() => { if (C.user) { clearInterval(w); load() } else if (++n > 40) clearInterval(w) }, 500) }
G.render();
})();
