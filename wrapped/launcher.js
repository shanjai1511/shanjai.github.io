/* ═══════════════════════════════════════════════════════════════
   WRAPPED — launcher (kept tiny: this is all the homepage loads)
   Drop on any page:
     <script src="wrapped/launcher.js" data-root="" data-year="2026" defer></script>
   • data-root      path from that page to the site root ("" or "../")
   • data-tile      "off" to skip the floating tile
   • data-autoplay  "off" to stop the deck opening on a first visit
   The deck itself (stories.css, content.js, stories.js) is only
   downloaded when it is actually opened.
   ═══════════════════════════════════════════════════════════════ */
(function () {
    "use strict";
    const me = document.currentScript;
    const ROOT = (me && me.dataset.root) || "";
    const YEAR = (me && me.dataset.year) || "2026";
    const BASE = ROOT + "wrapped/";

    // first visit: remembered per year, so a 2027 edition auto-opens once again
    const SEEN = "wr_seen_" + YEAR;
    let seen = true; // if storage is unavailable, never auto-open (we couldn't remember)
    try { seen = localStorage.getItem(SEEN) === "1"; } catch (e) { /* private mode */ }
    const markSeen = () => { try { localStorage.setItem(SEEN, "1"); } catch (e) { /* private mode */ } };

    const add = (tag, attrs) => new Promise((ok, fail) => {
        const el = Object.assign(document.createElement(tag), attrs);
        el.onload = ok; el.onerror = fail;
        document.head.appendChild(el);
    });
    let loading = null;
    const load = () => window.WrappedStories ? Promise.resolve() : (loading = loading || Promise.all([
        add("link", { rel: "stylesheet", href: BASE + "stories.css" }),
        add("script", { src: BASE + YEAR + "/content.js" }).then(() => add("script", { src: BASE + "stories.js" }))
    ]));

    function open(e) {
        if (e) e.preventDefault();
        markSeen();
        load().then(() => window.WrappedStories.open({ root: ROOT }))
              .catch(() => { location.href = BASE + YEAR + "/"; });
    }

    document.addEventListener("click", e => {
        const t = e.target.closest("[data-wrapped-open]");
        if (t) open(e);
    });

    // floating tile — static styles, no looping animation
    let hidden = false;
    try { hidden = sessionStorage.getItem("wr_tile_hidden") === "1"; } catch (e) { /* private mode */ }
    if (!(me && me.dataset.tile === "off") && !hidden) {
        const css = document.createElement("style");
        css.textContent =
            ".wrl{position:fixed;right:1.5rem;bottom:2rem;z-index:930;width:230px;opacity:0;transform:translateY(24px);pointer-events:none;transition:opacity .4s,transform .5s cubic-bezier(.2,1.25,.35,1)}" +
            ".wrl.in{opacity:1;transform:none;pointer-events:auto}" +
            ".wrl-tile{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:14px;width:100%;padding:12px 16px 12px 12px;border-radius:18px;cursor:pointer;background:#0B0A09;color:#F2EDE4;box-shadow:0 12px 30px -12px rgba(11,10,9,.5),0 0 0 1px rgba(184,155,99,.4);transition:transform .25s}" +
            ".wrl-tile:hover{transform:translateY(-3px)}.wrl-tile:focus-visible{outline:2px solid #D4BA88;outline-offset:3px}" +
            ".wrl-y{flex:none;width:54px;height:68px;border-radius:12px;background:#B89B63;color:#0B0A09;display:grid;place-items:center;font:400 24px/1 Georgia,serif}" +
            ".wrl-t{display:grid;gap:3px}.wrl-t b{font:400 20px/1.05 Georgia,serif}.wrl-t b i{color:#D4BA88}" +
            ".wrl-t span{font:500 10px/1.3 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#A1998C}" +
            ".wrl-x{all:unset;position:absolute;top:-9px;right:-9px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:#F2EDE4;color:#0B0A09;font:600 12px/1 system-ui,sans-serif;box-shadow:0 3px 8px rgba(0,0,0,.25)}" +
            ".wrl-x:focus-visible{outline:2px solid #B89B63;outline-offset:2px}" +
            "@media(max-width:768px){.wrl{right:1rem;bottom:calc(1.25rem + 66px);width:210px}}" +
            "@media(prefers-reduced-motion:reduce){.wrl{transition:none;transform:none}}";
        document.head.appendChild(css);

        const tile = document.createElement("div");
        tile.className = "wrl";
        tile.setAttribute("role", "complementary");
        tile.setAttribute("aria-label", YEAR + " Wrapped");
        tile.innerHTML =
            '<button type="button" class="wrl-tile" data-wrapped-open>' +
                '<span class="wrl-y" aria-hidden="true">’' + YEAR.slice(2) + '</span>' +
                '<span class="wrl-t"><b>' + YEAR + ' <i>Wrapped</i></b><span>My year in cards · Play ▸</span></span>' +
            '</button>' +
            '<button type="button" class="wrl-x" aria-label="Hide ' + YEAR + ' Wrapped">✕</button>';
        document.body.appendChild(tile);
        tile.querySelector(".wrl-x").addEventListener("click", () => {
            tile.classList.remove("in");
            try { sessionStorage.setItem("wr_tile_hidden", "1"); } catch (e) { /* private mode */ }
            setTimeout(() => tile.remove(), 500);
        });
        setTimeout(() => tile.classList.add("in"), 1400);
    }

    if (location.hash === "#wrapped") open();
    // Auto-open once for first-time visitors. Skipped when the visitor
    // arrived on a deep link (#contact, #projects…) or data-autoplay="off".
    else if (!seen && !location.hash && !(me && me.dataset.autoplay === "off")) {
        // counted from page load, so the deck never competes with the page itself
        const start = () => setTimeout(open, 1200);
        if (document.readyState === "complete") start(); else window.addEventListener("load", start);
    }
})();
