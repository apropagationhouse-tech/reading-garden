/* Account and syncing. Gives the app the small "db" it expects, kept in the owner's own Supabase project. */
(() => {
  const C = window.GARDEN || {}, on = !!(C.url && C.key && window.supabase);
  const PARTS = ['meta', 'books', 'series', 'tbr', 'quotes', 'club', 'journal', 'sess', 'days', 'sparks'], KEY = 'reading-tracker-2027', UID = 'garden-uid';
  const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} }, del: k => { try { localStorage.removeItem(k) } catch (e) {} } };
  const sb = on ? window.supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
  const cache = new Map(), seen = new Map(), subs = new Map();
  let uid = null, chan = null, go, started = false, pulling = null;
  const ready = new Promise(r => go = r);
  const snap = p => { const c = cache.get(p); return { exists: !!c, data: () => ({ json: c.json, rev: c.rev }), metadata: { fromCache: false } } };
  const keep = row => { const c = cache.get(row.part); if (c && c.rev >= row.rev) return false; cache.set(row.part, { json: row.json, rev: row.rev }); return true };
  const tell = p => (subs.get(p) || []).forEach(f => f(snap(p)));
  async function pull(only) {
    const q = sb.from('docs').select('part,json,rev'); const { data, error } = await (only ? q.eq('part', only) : q);
    if (error) throw error;
    data.sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part)).forEach(r => { if (keep(r)) tell(r.part) });
  }
  const refresh = () => { if (!uid || pulling) return; pulling = pull().catch(() => {}).finally(() => pulling = null) };
  function listen() {
    if (chan) sb.removeChannel(chan);
    chan = sb.channel('docs-' + uid).on('postgres_changes', { event: '*', schema: 'public', table: 'docs', filter: 'user_id=eq.' + uid }, m => {
      const r = m.new || {}, c = cache.get(r.part); if (r.part && (!c || c.rev < r.rev)) pull(r.part).catch(() => {}) }).subscribe(s => { if (s === 'SUBSCRIBED') refresh() });
  }
  async function begin(user) {
    if (started) return; started = true;
    const was = ls.get(UID);
    if (was && was !== user.id) { ls.del(KEY); ls.set(UID, user.id); location.reload(); return }
    ls.set(UID, user.id); gate(false); uid = user.id;
    for (let wait = 2000; ; wait = Math.min(wait * 2, 60000)) {
      try { await pull(); break } catch (e) { await new Promise(r => { const t = setTimeout(r, wait); window.addEventListener('online', () => { clearTimeout(t); r() }, { once: true }) }) }
    }
    listen(); go({ collection: () => ({ doc }), doc });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh() });
    window.addEventListener('online', refresh); setInterval(() => { if (document.visibilityState === 'visible') refresh() }, 60000);
  }
  const doc = p => ({
    get: async () => { await pull(p); const s = snap(p); if (s.exists) seen.set(p, s.data().rev); return s },
    set: async v => {
      /* only save over a version this device has already merged */
      const { data, error } = await sb.rpc('save_doc', { p_part: p, p_json: v.json, p_rev: seen.get(p) || 0 });
      if (error) throw error;
      if (Number(data) < 0) throw Object.assign(new Error('conflict'), { code: 'conflict' });
      seen.set(p, Number(data)); keep({ part: p, json: v.json, rev: Number(data) });
    },
    onSnapshot: f => { if (!subs.has(p)) subs.set(p, []); subs.get(p).push(f); if (cache.has(p)) f(snap(p)); return () => {} }
  });
  const save = async ({ filename, data }) => {
    const b = data instanceof Blob ? data : new Blob([data], { type: 'application/json' }), f = new File([b], filename, { type: b.type });
    if (navigator.maxTouchPoints > 1 && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  window.claude = { use: async n => n === 'db' ? (on ? ready : null) : n === 'user' ? (on ? ready.then(() => ({ id: async () => uid })) : null) : n === 'downloads' ? { save } : null };
  const ua = navigator.userAgent, touch = navigator.maxTouchPoints > 1;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch), alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let dev = ls.get('garden-dev'); if (!dev) { dev = Math.random().toString(36).slice(2, 9); ls.set('garden-dev', dev) }
  window.Cloud = { sb, files: sb ? sb.storage : null, rpc: async (f, a) => { if (!sb || !uid) throw new Error('Sign in first.'); const { data, error } = await sb.rpc(f, a || {}); if (error) throw error; return data }, url: C.url, key: C.key, seen: (p, rev) => rev > (seen.get(p) || 0) && !!seen.set(p, rev), on, dev, ios, alone, name: /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && touch) ? 'iPad' : /Android/.test(ua) ? 'phone' : 'computer',
    get user() { return uid },
    signIn: () => gate('in'),
    signOut: async () => { await sb.auth.signOut({ scope: 'local' }); ls.del(KEY); ls.del(UID); location.reload() } };
  /* sign-in card */
  let mode = 'in';
  function gate(m) {
    let g = document.getElementById('gate'); if (!m) { if (g) g.remove(); return }
    mode = m; if (!g) { g = document.createElement('div'); g.id = 'gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'gt'); document.body.append(g) }
    const T = { in: ['Welcome back', 'Sign in'], up: ['Plant your garden', 'Create account'], pw: ['Choose a new password', 'Save password'], fg: ['Reset your password', 'Email me a link'] }[m];
    g.innerHTML = `<form class="gc"><img src="icon-192.png" width="84" height="84" alt=""><h2 id="gt">${T[0]}</h2><p>${m === 'in' ? 'One account keeps your phone, iPad and computer growing together.' : m === 'up' ? 'Use the same email and password on every device.' : ''}</p>
      ${m !== 'pw' ? '<label>Email<input class="in" name="email" type="email" autocomplete="username" required></label>' : ''}${m !== 'fg' ? `<label>Password<input class="in" name="password" type="password" minlength="8" autocomplete="${m === 'in' ? 'current' : 'new'}-password" required></label>` : ''}
      <p class="ge" role="alert"></p><button class="btn p">${T[1]}</button>
      <div class="gl">${m === 'in' ? '<button type="button" data-g="up">Create an account</button><button type="button" data-g="fg">Forgot password</button>' : m === 'pw' ? '' : '<button type="button" data-g="in">Back to sign in</button>'}${m === 'in' ? '<button type="button" data-g="look">Look around first</button>' : ''}</div>
      ${ios && !alone ? '<p class="gi">For the full app, tap <b>Share</b> and then <b>Add to Home Screen</b>. Open it from there and sign in.</p>' : ''}</form>`;
    g.onclick = e => { const b = e.target.closest('[data-g]'); if (b) gate(b.dataset.g === 'look' ? false : b.dataset.g) };
    g.querySelector('form').onsubmit = async e => {
      e.preventDefault(); const F = e.target, er = F.querySelector('.ge'), bt = F.querySelector('.btn.p'), email = F.email && F.email.value.trim(), password = F.password && F.password.value, here = location.href.split('#')[0];
      bt.disabled = true; er.textContent = '';
      try {
        const r = mode === 'in' ? await sb.auth.signInWithPassword({ email, password }) : mode === 'up' ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: here } }) : mode === 'fg' ? await sb.auth.resetPasswordForEmail(email, { redirectTo: here }) : await sb.auth.updateUser({ password });
        if (r.error) throw r.error;
        if (mode === 'up' && !r.data.session) er.textContent = 'Almost there. Open the link in your email, then come back and sign in.';
        else if (mode === 'fg') er.textContent = 'Check your email for the link.';
        else if (mode === 'pw') gate(false);
      } catch (x) { const t = String(x.message || x); er.textContent = /invalid login/i.test(t) ? 'That email and password don’t match.' : /not confirmed/i.test(t) ? 'Open the link in your confirmation email first.' : /fetch|network/i.test(t) ? 'You seem to be offline. Try again in a moment.' : t }
      bt.disabled = false;
    };
  }
  if (on) {
    sb.auth.onAuthStateChange((ev, s) => { setTimeout(() => { if (ev === 'PASSWORD_RECOVERY') gate('pw'); if (s && s.user) begin(s.user); else if (ev === 'INITIAL_SESSION' && (navigator.onLine || !ls.get(UID))) gate('in') }, 0) });
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
