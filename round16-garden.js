/* Reading Garden, Round 16: the record player and the purple martins.
   1. A retro wooden record player on a shelf inside the cottage, seen through the little window behind you.
      It plays every sound in the garden: Rain, Creek and Fire, the purple martins' chatter, and it spins
      along while a Listen session runs. When a sound starts, the arm swings over and the needle drops.
      When it stops, the arm lifts and goes back to its rest. The record has a soft pearly, rainbow sheen.
      Audiobooks themselves still play from the reader's own audiobook app; Listen is the garden's timer.
   2. A white martin house on a tall pole by the creek. The birds keep their real Arkansas calendar
      (see martinSeason in app.js): empty with snow in winter, a scout on the porch rail in late February,
      the colony from March, gliding low at dusk, then gathering in late summer and leaving.
   3. Their chatter is one of the garden's sounds, made in the browser, and it's off unless you turn it on.
   With Reduce Motion (the phone's setting or the garden's "Still" movement), the arm and the birds stay still.
   Needs window.RG (app.js); uses window.RG10S (round10.js) for Rain, Creek and Fire. */
(() => {
const G = window.RG; if (!G || !G.V) return;
const esc = G.esc, S = () => G.S, $ = s => document.querySelector(s);
const route = () => document.body.dataset.r || '';
const season = () => (G.martinSeason ? G.martinSeason() : 'colony');
const inSeason = () => ['scout', 'colony', 'gather', 'leave'].includes(season());
const SND = { rain: 'Rain', creek: 'Creek', fire: 'Fire' };
const ME = () => { const C = window.Cloud || {}; return (S().sess || []).find(x => !x.done && x.kind === 'listen' && x.on && (!C.dev || x.dev === C.dev)) };

/* ---------- the martins' chatter: liquid, gurgling chirps, made in the browser ---------- */
let AC = null, chat = null;
function chatter(on) {
  if (!on) { if (chat) { const c = chat; chat = null; clearInterval(c.t); try { c.g.gain.setTargetAtTime(0, AC.currentTime, .3) } catch (e) {} } return sync() }
  if (chat) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const g = AC.createGain(); g.gain.value = 0; g.connect(AC.destination); g.gain.setTargetAtTime(.16, AC.currentTime, .6);
    const chirp = (at, f0, f1, d) => { const o = AC.createOscillator(), m = AC.createOscillator(), mg = AC.createGain(), e = AC.createGain();
      o.type = 'sine'; m.frequency.value = 40 + Math.random() * 60; mg.gain.value = f0 * .08; m.connect(mg); mg.connect(o.frequency);
      o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + d);
      e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(.5 + Math.random() * .4, at + .012); e.gain.exponentialRampToValueAtTime(.001, at + d);
      o.connect(e); e.connect(g); o.start(at); m.start(at); o.stop(at + d + .02); m.stop(at + d + .02) };
    const burst = () => { if (!chat || document.hidden) return; let t = AC.currentTime + Math.random() * .2; const n = 2 + (Math.random() * 6 | 0);
      for (let i = 0; i < n; i++) { const f = 1700 + Math.random() * 1500, up = Math.random() < .5; chirp(t, f, up ? f * 1.35 : f * .7, .05 + Math.random() * .09); t += .06 + Math.random() * .11 }
      if (Math.random() < .25) chirp(t + .1, 900 + Math.random() * 300, 650, .22) };
    chat = { g, t: setInterval(() => { if (Math.random() < .6) burst() }, 700) }; burst();
  } catch (e) { chat = null; try { G.toast('Sounds aren’t available in this browser.') } catch (x) {} }
  sync();
}
document.addEventListener('visibilitychange', () => { if (document.hidden && chat) chatter(false) });

/* ---------- what the record player is playing ---------- */
const playing = () => { const k = window.RG10S ? window.RG10S.k : ''; const L = []; if (k) L.push(SND[k]); if (chat) L.push('Purple martins'); if (ME()) L.push('Listen'); return L };
let wasOn = false, popOpen = false;
function sync(fresh) {
  const rp = $('#r16rp'); const L = playing(), on = !!L.length;
  if (rp) {
    if (fresh && on && wasOn) { rp.classList.add('on', 'now'); requestAnimationFrame(() => requestAnimationFrame(() => rp.classList.remove('now'))) }
    else if (fresh && on) requestAnimationFrame(() => requestAnimationFrame(() => rp.classList.add('on')));
    else rp.classList.toggle('on', on);
    wasOn = on; rp.setAttribute('aria-label', `The record player in the cottage window. ${L.length ? 'Playing ' + L.join(' and ') : 'Resting'}. Tap to choose a sound.`) }
  const c = $('[data-r16g="chat"]'); if (c) c.setAttribute('aria-pressed', String(!!chat));
  const pop = $('#r16gpop'); if (pop) pop.innerHTML = popHTML();
}
window.addEventListener('rg-sound', () => setTimeout(() => sync(), 0));

/* ---------- drawings ---------- */
const PLAYER = `<svg class="r16-rps" viewBox="0 0 100 64" aria-hidden="true"><defs>
 <linearGradient id="r16pearl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d2b3a"/><stop offset=".3" stop-color="#4c5d66"/><stop offset=".45" stop-color="#7a6f93"/><stop offset=".58" stop-color="#8f8466"/><stop offset=".72" stop-color="#5b4f6b"/><stop offset="1" stop-color="#26252f"/></linearGradient>
 <radialGradient id="r16sheen" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#e8f4f1" stop-opacity=".55"/><stop offset=".35" stop-color="#d8c9ef" stop-opacity=".25"/><stop offset=".6" stop-color="#f3dfa8" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <rect x="4" y="20" width="92" height="38" rx="4" fill="#8a5a36"/><rect x="4" y="20" width="92" height="7" rx="3" fill="#a06d45"/><rect x="4" y="52" width="92" height="6" rx="2" fill="#6e4528"/>
 <rect x="10" y="57" width="5" height="6" rx="1" fill="#5a3820"/><rect x="85" y="57" width="5" height="6" rx="1" fill="#5a3820"/>
 <ellipse cx="42" cy="34" rx="31" ry="11" fill="#3b2a1f"/>
 <clipPath id="r16clip"><ellipse cx="42" cy="33" rx="28" ry="9.6"/></clipPath>
 <g class="r16-rec"><g clip-path="url(#r16clip)"><rect x="8" y="-1" width="68" height="68" fill="#2b2a35"/><g class="r16-shine"><rect x="8" y="-1" width="68" height="68" fill="url(#r16pearl)"/></g><ellipse cx="42" cy="33" rx="28" ry="9.6" fill="url(#r16sheen)"/></g>
  <ellipse cx="42" cy="33" rx="22" ry="7.5" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".6"/><ellipse cx="42" cy="33" rx="15" ry="5.1" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width=".6"/>
  <ellipse cx="42" cy="33" rx="6" ry="2.1" fill="#c9a24a"/><ellipse cx="44" cy="32.4" rx="1.6" ry=".55" fill="#f1dca0"/></g>
 <circle cx="84" cy="27" r="4" fill="#c9b79a"/><circle cx="84" cy="27" r="1.6" fill="#6b5a44"/>
 <g class="r16-arm"><path d="M84 27L84 46L76 51" fill="none" stroke="#d6cfc2" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><rect x="72" y="49" width="6" height="3.4" rx="1" fill="#57504a" transform="rotate(-30 75 50.7)"/></g>
 <circle cx="88" cy="47" r="2" fill="#d8c08a"/><circle cx="88" cy="53" r="1.2" fill="#d8c08a"/></svg>`;
const NOTE = '<svg class="r16-nt" viewBox="0 0 10 14" aria-hidden="true"><path d="M3 11.5a2.2 1.8 0 1 1 0-.1V1.5L9 0v3L3 4.4" fill="#c9a24a"/></svg>';
function windowHTML() {
  return `<button class="r16-rp" id="r16rp" data-r16g="rp" aria-haspopup="true"><span class="r16-win"><span class="r16-in">${PLAYER}</span><span class="r16-mull" aria-hidden="true"></span></span>${NOTE}${NOTE}</button>`;
}
const BIRD = (x, y, s, flip) => `<g transform="translate(${x} ${y - 3 * s}) scale(${flip ? -s : s} ${s})" class="r16-pb"><path d="M-4 1L-8.5 5M-4 1L-7 6" stroke="#2c2452" stroke-width="1.1" stroke-linecap="round"/><path d="M-5 1C-5-3-2-5.5 1.5-5.5C4.5-5.5 5.5-3 5-.5C4.5 2 1.5 3-1.5 3Z" fill="#33295e"/><circle cx="3.8" cy="-5.6" r="2.3" fill="#33295e"/><path d="M5.8-6.1L7.6-5.6L5.8-5Z" fill="#26203a"/><path d="M-3.5-.5C-1.5-3.5 1.5-4 3-3" stroke="#8a79cf" stroke-width=".8" fill="none" stroke-linecap="round"/><circle cx="4.4" cy="-6" r=".4" fill="#ece6ff"/></g>`;
function houseHTML() {
  const se = season(), eve = G.isEve ? G.isEve() : false, snow = se === 'winter';
  const holes = [[14, 44], [26, 44], [38, 44], [14, 60], [26, 60], [38, 60]].map(([x, y]) => `<path d="M${x - 3} ${y + 3}V${y - 1}a3 3 0 0 1 6 0V${y + 3}Z" fill="#3c3a4a"/>`).join('');
  let birds = '';
  if (se === 'scout') birds = BIRD(31, 51.5, .8, 1);
  else if (se === 'colony') birds = (eve ? [[16, 51.5, 0], [38, 67.5, 1]] : [[16, 51.5, 0], [33, 51.5, 1], [22, 67.5, 0], [40, 67.5, 1]]).map(([x, y, f]) => BIRD(x, y, .8, f)).join('');
  else if (se === 'gather') birds = [[10, 30], [17, 26], [24, 22], [33, 26], [41, 30], [12, 51.5], [22, 51.5], [32, 51.5], [42, 51.5], [17, 67.5], [36, 67.5]].map(([x, y], i) => BIRD(x, y, .7, i % 2)).join('');
  else if (se === 'leave') birds = BIRD(20, 51.5, .7, 0) + BIRD(35, 67.5, .7, 1);
  const label = { winter: 'The purple martin house stands empty, with snow on its roof. The martins winter in South America and come back in late February.', gone: 'The purple martin house stands empty. The martins have left for the winter and come back in late February.',
    scout: 'A single scout has landed on the martin house porch. The rest of the colony follows soon.', colony: eve ? 'The martins are out over the meadow at dusk, catching insects.' : 'The purple martin colony is home in their white house by the creek.',
    gather: 'The martins are gathering on their house before they leave for the winter.', leave: 'The last of the martins are leaving for the winter.' }[se];
  return `<div class="r16-mh" role="img" aria-label="${esc(label)}" data-se="${se}"><i class="r16-pole" aria-hidden="true"></i><svg viewBox="0 0 52 78" aria-hidden="true">
   <rect x="24.5" y="70" width="3" height="8" fill="#9a958b"/><rect x="20" y="74" width="12" height="3" rx="1" fill="#cfc8ba"/>
   <path d="M2 36L26 16L50 36Z" fill="#7f8a93"/><path d="M2 36L26 16L50 36" fill="none" stroke="#5d6770" stroke-width="1"/>
   ${snow ? '<path d="M1 37C3 32 8 29 12 27L26 15L40 27C44 29 49 32 51 37C47 35 44 36 41 34C37 36 33 33 30 35C26 32 22 35 19 33C15 36 11 33 8 35C5 34 3 36 1 37Z" fill="#fbfbf7"/>' : ''}
   <rect x="5" y="36" width="42" height="34" fill="#fbf8f0"/><rect x="5" y="36" width="42" height="34" fill="none" stroke="#d9d2c2" stroke-width=".8"/>
   <rect x="3" y="51" width="46" height="2.2" fill="#e8e1d1"/><rect x="3" y="67" width="46" height="2.2" fill="#e8e1d1"/>
   <path d="M4 49.5H48M4 65.5H48" stroke="#cfc8ba" stroke-width=".7"/>
   ${holes}${birds}</svg></div>`;
}
const CREEK = '<svg class="r16-creek" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34C160 18 300 46 480 30S800 14 1000 28V40C820 28 650 56 470 44S170 30 0 46Z" fill="#9cc5cf" opacity=".42"/><path d="M90 36C190 30 260 40 340 36M560 30C640 24 700 30 760 27" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';

/* ---------- the record player's little menu ---------- */
function popHTML() {
  const k = window.RG10S ? window.RG10S.k : '', ls = !!ME(), ok = inSeason();
  return `<p class="r16-gh">The record player</p><div class="r16-gc">${Object.entries(SND).map(([x, n]) => `<button class="chip" data-r16g="snd" data-k="${x}" aria-pressed="${k === x}">${n}</button>`).join('')}
   <button class="chip" data-r16g="chat" aria-pressed="${!!chat}"${ok ? '' : ' disabled'}>Purple martins</button></div>
   ${ok ? '' : '<p class="note">The martins are wintering in South America, so their chatter comes back with them in late February.</p>'}
   <p class="note">${ls ? 'Your Listen session is playing on the record too. The audiobook itself plays from your audiobook app.' : 'Listening to an audiobook? Tap Listen and the record plays along while it times you. The audiobook itself plays from your audiobook app.'}</p>
   ${k || chat ? '<button class="btn sm" data-r16g="stop">Lift the needle</button>' : ''}`;
}
const closePop = () => { popOpen = false; const p = $('#r16gpop'); if (p) p.remove(); const b = $('#r16rp'); if (b) b.setAttribute('aria-expanded', 'false') };
function openPop() {
  if ($('#r16gpop')) { closePop(); return }
  const st = $('#stage'); if (!st) return; popOpen = true;
  st.insertAdjacentHTML('beforeend', `<div class="r16-pop" id="r16gpop" role="dialog" aria-label="The record player">${popHTML()}</div>`);
  const b = $('#r16rp'); if (b) b.setAttribute('aria-expanded', 'true');
  const f = $('#r16gpop button:not([disabled])'); if (f) f.focus();
}

/* ---------- placing it all in the garden ---------- */
function place() {
  if (route() !== 'home') { popOpen = false; return }
  const st = $('#stage'); if (!st) return;
  if (!st.querySelector('.r16-creek')) st.insertAdjacentHTML('afterbegin', CREEK);
  if (!st.querySelector('.r16-mh')) st.insertAdjacentHTML('afterbegin', houseHTML());
  let fresh = false; if (!st.querySelector('#r16rp')) { st.insertAdjacentHTML('beforeend', windowHTML()); fresh = true }
  if (popOpen && !st.querySelector('#r16gpop')) { st.insertAdjacentHTML('beforeend', `<div class="r16-pop" id="r16gpop" role="dialog" aria-label="The record player">${popHTML()}</div>`); const b = $('#r16rp'); if (b) b.setAttribute('aria-expanded', 'true') }
  /* the martins' chatter joins the reading sounds on the Today panel */
  const ch = document.querySelector('.r10-chips');
  if (ch && !ch.querySelector('[data-r16g="chat"]')) ch.insertAdjacentHTML('beforeend', `<button class="chip" data-r16g="chat" aria-pressed="${!!chat}"${inSeason() ? '' : ' disabled title="The martins come back in late February"'}>Purple martins</button>`);
  sync(fresh);
}
const r0 = G.render;
G.render = function () { const out = r0.apply(this, arguments); try { place() } catch (e) { console.error('[round16 garden]', e) } return out };

document.addEventListener('click', e => {
  const t = e.target.closest('[data-r16g]');
  if (!t) { if ($('#r16gpop') && !e.target.closest('#r16gpop')) closePop(); return }
  const a = t.dataset.r16g;
  if (a === 'rp') { openPop(); return }
  if (a === 'snd') { if (window.RG10S) window.RG10S.sound(t.dataset.k); setTimeout(() => sync(), 0); return }
  if (a === 'chat') { if (!inSeason() && !chat) return; chatter(!chat); return }
  if (a === 'stop') { if (window.RG10S && window.RG10S.k) window.RG10S.sound(window.RG10S.k); chatter(false); setTimeout(() => sync(), 0); return }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#r16gpop')) { closePop(); const b = $('#r16rp'); if (b) b.focus() } });

/* Read and Listen update only the dock, so the record player checks in on a Listen session every little while */
setInterval(() => { if (route() === 'home' && !document.hidden && $('#r16rp')) sync() }, 1200);

G.r16garden = { season, playing, get chat() { return !!chat } };
G.render();
})();
