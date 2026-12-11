/* Reading Garden, Round 5: the watercolor redesign.
   Small touches the stylesheet can't do alone: one name for each place, and the
   phone's status bar colour following day and evening. Needs the window.RG bridge. */
(() => {
const G = window.RG; if (!G) return;
/* one garden word for each place */
const name = (k, n) => { const t = G.TABS.find(x => x[0] === k); if (t) t[1] = n };
name('tbr', 'Seeds'); name('days', 'Reading diary');
G.MOREG.forEach(([, L]) => L.forEach(x => { if (x[0] === 'log') x[2] = 'Every book on your bench' }));
/* the status bar matches the paper: cream by day, purple-martin dusk by evening */
const meta = document.querySelector('meta[name="theme-color"]');
const tint = () => { if (meta) meta.content = document.documentElement.hasAttribute('data-eve') ? '#161a2b' : '#f8ecd4' };
new MutationObserver(tint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-eve'] }); tint();
G.render();
})();
