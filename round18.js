/* Reading Garden, Round 18: the field-journal look for everyone.
   1. Fraunces and Inter are the garden's only two fonts (round18.css points the old names at them).
   2. Moss carries green text, sage stays in leaves and fills, amber buttons have dark lettering.
   3. The record player, the purple martins and the new palette share one set of colors.
   4. Evening is a soft dusk in the same colors.
   5. The painted botanical plates become the flower pages, with names and labels in real type.
   Loads last. Needs window.RG (app.js). No new SQL. */
(() => {
const G = window.RG; if (!G) return;
/* the plates that have been painted so far (tools/plates.py rewrites this line) */
const PLATES = ["calendula-ivory-princess"]; // plates.py
const slug = n => String(n || '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const has = new Set(PLATES);
G.r18 = { plate: v => has.has(slug(v)) ? `plates/${slug(v)}.webp` : '', PLATES };
/* the phone's status bar follows the paper, by day and at dusk */
const meta = document.querySelector('meta[name="theme-color"]');
const tint = () => { if (meta) meta.content = document.documentElement.hasAttribute('data-cel') ? '#14163a' : document.documentElement.hasAttribute('data-eve') ? '#1c2420' : '#efe6d5' };
new MutationObserver(tint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-eve', 'data-cel'] }); setTimeout(tint, 0);
})();
