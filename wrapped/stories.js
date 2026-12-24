/* ═══════════════════════════════════════════════════════════════
   WRAPPED — pop-up story deck
   Reads window.WRAPPED (wrapped/<year>/content.js) and plays the
   year as full-screen story cards over whatever page opened it.

   API   window.WrappedStories.open({ root, closeHref, start })
           root       path from the current page to the site root
           closeHref  if set, closing navigates there (standalone page)
         window.WrappedStories.close()

   Controls  tap right / left side · swipe · ← → keys · hold to
             pause · Space pauses · Esc closes. Passive cards
             auto-advance; interactive cards wait for the visitor.
   ═══════════════════════════════════════════════════════════════ */
(function () {
    "use strict";

    const D = window.WRAPPED;
    if (!D) return;

    const REVIEW = /[?&]review\b/.test(location.search);
    const RM = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* ── helpers ─────────────────────────────────────────────── */
    const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const em = s => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");
    const pad = n => String(n).padStart(2, "0");
    const fmt = n => Number(n).toLocaleString("en-US");
    const proj = id => D.projects.find(p => p.id === id);
    const projNo = id => pad(D.projects.findIndex(p => p.id === id) + 1);
    const eyebrow = (n, l) => `<p class="wr-eye pop"><b>${esc(n)}</b><span>${esc(l)}</span></p>`;
    let ROOT = "";

    function countUp(el, delay) {
        const target = +el.dataset.count, suffix = el.dataset.suffix || "";
        if (RM.matches) { el.textContent = fmt(target) + suffix; return; }
        el.textContent = "0" + suffix;
        setTimeout(() => {
            const dur = target > 1000 ? 1700 : 1100, t0 = performance.now();
            const step = t => {
                const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
                el.textContent = fmt(Math.round(target * e)) + suffix;
                if (k < 1 && el.isConnected) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        }, delay || 0);
    }

    /* Project header + the expandable "details" sheet shared by project cards */
    function projHead(p) {
        return `
            ${eyebrow("II", "The work · " + projNo(p.id) + " / " + pad(D.projects.length))}
            <p class="wr-per pop" style="--d:1">${esc(p.period)}</p>
            <h2 class="wr-ptitle pop" style="--d:2">${esc(p.title)}</h2>
            <p class="wr-psum pop" style="--d:3">${esc(p.summary)}</p>`;
    }
    function details(p) {
        const ms = (p.metrics || []).filter(m => m.verified !== false || REVIEW);
        return `
            <button type="button" class="wr-more pop" style="--d:6" data-sheet aria-expanded="false">+ What I built</button>
            <div class="wr-sheet" role="region" aria-label="Project details">
                <button type="button" class="wr-sheet-x" data-sheet-close aria-label="Close details">✕</button>
                <p class="wr-sheet-k">${esc(p.period)}</p>
                <h3>${esc(p.title)}</h3>
                <ul class="wr-hl">${p.highlights.map(h => `<li>${esc(h)}</li>`).join("")}</ul>
                ${ms.length ? `<dl class="wr-ms">${ms.map(m => `<div class="${m.verified === false ? "pending" : ""}"><dt>${esc(m.v)}</dt><dd>${esc(m.k)}${m.verified === false ? '<span class="wr-pend">Pending verification</span>' : ""}</dd></div>`).join("")}</dl>` : ""}
                ${p.tech && p.tech.length ? `<p class="wr-tech">${p.tech.map(t => `<span>${esc(t)}</span>`).join("")}</p>` : ""}
                ${p.link ? `<a class="wr-link" href="${esc(ROOT + p.link.href)}">${esc(p.link.label)} →</a>` : ""}
            </div>`;
    }
    function wireSheet(el) {
        const btn = el.querySelector("[data-sheet]"), sheet = el.querySelector(".wr-sheet");
        if (!btn || !sheet) return;
        const set = open => {
            sheet.classList.toggle("open", open);
            btn.setAttribute("aria-expanded", String(open));
            if (open) sheet.querySelector("[data-sheet-close]").focus(); else btn.focus();
        };
        btn.addEventListener("click", () => set(true));
        sheet.querySelector("[data-sheet-close]").addEventListener("click", () => set(false));
    }

    /* ── the cards ───────────────────────────────────────────── */
    function buildCards() {
        const P = D.professional, W = D.work, S = D.shift, C = D.closing, L = D.learning, PE = D.personal;
        const study = proj("price-leadership");
        const cards = [];

        /* 01 — opening */
        cards.push({
            tone: "ink", label: "Opening", wait: true,
            html: () => {
                const y = String(D.year), last = y.slice(-1), prev = String((+last + 9) % 10);
                return `
                <div class="wr-center">
                    <p class="wr-kicker pop">${esc(D.opening.kicker)}</p>
                    <h2 class="wr-year" aria-label="${esc(y)}">${y.slice(0, -1).split("").map((d, i) => `<span class="dg" style="--i:${i}"><span>${d}</span></span>`).join("")}<span class="dg reel" style="--i:3"><span><span>${prev}</span><span>${last}</span></span></span></h2>
                    <p class="wr-wrapped pop" style="--d:9"><i></i>${esc(D.opening.title)}</p>
                    <p class="wr-line pop" style="--d:11">${esc(D.opening.line)}</p>
                    <button type="button" class="wr-cta pop" style="--d:13" data-next>${esc(D.opening.cta)} <span aria-hidden="true">→</span></button>
                </div>`;
            }
        });

        /* 02 — cover */
        cards.push({
            tone: "paper", label: "A year of becoming", dur: 6500,
            html: () => `
                <div class="wr-bottom">
                    <p class="wr-big-y pop">${esc(D.year)}.</p>
                    <h2 class="wr-cover-h pop" style="--d:2">${D.cover.headline.map(em).join("<br>")}</h2>
                    <p class="wr-sub pop" style="--d:4">${esc(D.cover.subtitle)}</p>
                </div>`
        });

        /* 03 — role reveal tiles */
        cards.push({
            tone: "char", label: P.label, wait: true,
            html: () => `
                ${eyebrow(P.chapter, P.label)}
                <h2 class="wr-h pop" style="--d:1">${em(P.title)}</h2>
                <p class="wr-hint-in pop" style="--d:2">Tap each tile to reveal it.</p>
                <div class="wr-flips">${P.facts.map((f, i) => `
                    <button type="button" class="wr-flip pop ${f.award ? "award" : ""}" style="--d:${3 + i}" aria-pressed="false">
                        <span class="front"><span class="k">${esc(f.k)}</span><span class="q">Tap to reveal</span></span>
                        <span class="back"><span class="k">${esc(f.k)}</span><span class="v">${esc(f.v)}</span></span>
                        ${f.award ? '<span class="spark" aria-hidden="true">' + "<i></i>".repeat(10) + "</span>" : ""}
                    </button>`).join("")}
                </div>`,
            mount: (el, api) => {
                const tiles = [...el.querySelectorAll(".wr-flip")];
                tiles.forEach(t => t.addEventListener("click", () => {
                    t.classList.add("on"); t.setAttribute("aria-pressed", "true");
                    if (tiles.every(x => x.classList.contains("on"))) api.done();
                }));
            }
        });

        /* 04 — narrative, words light up with the card timer */
        cards.push({
            tone: "ink", label: "In my words", dur: 10000,
            html: () => {
                const ws = P.narrative.split(/\s+/), step = 7600 / ws.length;
                return `
                ${eyebrow(P.chapter, "In my words")}
                <blockquote class="wr-quote"><p>${ws.map((w, i) => `<span style="animation-delay:${Math.round(400 + i * step)}ms">${esc(w)}</span>`).join(" ")}</p></blockquote>`;
            }
        });

        /* 05 — ownership */
        cards.push({
            tone: "char", label: "Where the scope grew", dur: 9000,
            html: () => `
                ${eyebrow(P.chapter, P.label)}
                <h2 class="wr-h pop" style="--d:1">${em(P.ownershipTitle)}</h2>
                <ol class="wr-own">${P.ownership.map((o, i) => `<li class="pop" style="--d:${3 + i * 2}"><span>${pad(i + 1)}</span><p>${esc(o)}</p></li>`).join("")}</ol>`
        });

        /* 06 — timeline */
        cards.push({
            tone: "ink", label: W.label, wait: true,
            html: () => `
                ${eyebrow(W.chapter, W.label)}
                <h2 class="wr-h pop" style="--d:1">${em(W.title)}</h2>
                <div class="wr-tl pop" style="--d:3">
                    <div class="wr-tl-m" aria-hidden="true">${"JFMAMJJASOND".split("").map(m => `<span>${m}</span>`).join("")}</div>
                    <div class="wr-tl-rows" role="group" aria-label="Projects by month">${D.projects.map((p, i) => `
                        <button type="button" class="wr-tl-bar${i === 0 ? " sel" : ""}" style="--s:${p.start};--e:${p.end + 1};--i:${i}" data-i="${i}" aria-pressed="${i === 0}" aria-label="${esc(p.period)}: ${esc(p.title)}"><span>${projNo(p.id)}</span></button>`).join("")}
                    </div>
                </div>
                <div class="wr-tl-detail pop" style="--d:6" aria-live="polite"></div>
                <p class="wr-hint-in pop" style="--d:7">${esc(W.hint)}</p>`,
            mount: (el) => {
                const det = el.querySelector(".wr-tl-detail"), bars = [...el.querySelectorAll(".wr-tl-bar")];
                const show = i => {
                    const p = D.projects[i];
                    bars.forEach((b, k) => { b.classList.toggle("sel", k === i); b.setAttribute("aria-pressed", String(k === i)); });
                    det.innerHTML = `<p class="k">${projNo(p.id)} · ${esc(p.period)}${p.featured ? ' · <b>Highlight</b>' : ""}</p><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>`;
                };
                bars.forEach(b => b.addEventListener("click", () => show(+b.dataset.i)));
                show(0);
            }
        });

        /* 07 — price intelligence: scrub the price line */
        const pi = proj("price-intelligence");
        cards.push({
            tone: "char", label: "Price intelligence", wait: true,
            html: () => `
                ${projHead(pi)}
                <figure class="wr-price pop" style="--d:4">
                    <svg viewBox="0 0 400 200" aria-hidden="true">
                        <rect class="promo" x="120" y="14" width="78" height="168"/>
                        <text class="lbl" x="159" y="30" text-anchor="middle">promotion</text>
                        <line class="floor" x1="8" y1="90" x2="392" y2="90"/>
                        <text class="lbl" x="10" y="80">authorised price</text>
                        <path class="ln" d="M8 70 L60 66 L104 72 L124 70 L132 140 L188 142 L198 72 L244 68 L270 74 L286 148 L316 150 L330 72 L392 66"/>
                        <line class="cur" x1="0" y1="10" x2="0" y2="186"/>
                        <circle class="dot" r="6"/>
                    </svg>
                    <label class="wr-range"><span class="sr-only">Move along the price line</span><input type="range" min="0" max="1000" value="80"></label>
                    <figcaption class="wr-read" aria-live="polite"></figcaption>
                </figure>
                <p class="wr-hint-in pop" style="--d:5">${esc(pi.interaction)}</p>
                ${details(pi)}`,
            mount: (el, api) => {
                const path = el.querySelector(".ln"), dot = el.querySelector(".dot"), cur = el.querySelector(".cur");
                const input = el.querySelector("input"), read = el.querySelector(".wr-read");
                const len = path.getTotalLength();
                const seen = new Set();
                const upd = () => {
                    // find the point on the path at this x (path is monotonic in x)
                    const tx = 8 + (input.value / 1000) * 384;
                    let lo = 0, hi = len, pt = path.getPointAtLength(0);
                    for (let k = 0; k < 22; k++) { const mid = (lo + hi) / 2; pt = path.getPointAtLength(mid); if (pt.x < tx) lo = mid; else hi = mid; }
                    dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y);
                    cur.setAttribute("x1", pt.x); cur.setAttribute("x2", pt.x);
                    let state, txt;
                    if (pt.y <= 92) { state = "ok"; txt = "At the authorised price · no issue"; }
                    else if (pt.x >= 120 && pt.x <= 198) { state = "promo"; txt = "Below price, inside a promotion window · legitimate promotion"; }
                    else { state = "bad"; txt = "Below price, no promotion running · violation"; }
                    read.textContent = txt; read.dataset.state = state; dot.dataset.state = state;
                    seen.add(state); if (seen.has("promo") && seen.has("bad")) api.done();
                };
                let raf = 0;
                input.addEventListener("input", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; upd(); }); });
                upd();
                wireSheet(el);
            }
        });

        /* 08 — product matching: run the passes */
        const pm = proj("product-matching");
        cards.push({
            tone: "ink", label: "Product matching", wait: true,
            html: () => `
                ${projHead(pm)}
                <ul class="wr-plats pop" style="--d:4" aria-label="The ${pm.platforms.length} platforms">${pm.platforms.map((pl, i) => `
                    <li style="--i:${i}" data-pl="${esc(pl)}"><span class="n">${esc(pl)}</span><b></b></li>`).join("")}
                </ul>
                <div class="wr-passes pop" style="--d:5">
                    <button type="button" class="wr-btn" data-pass="1">Run primary search</button>
                    <button type="button" class="wr-btn" data-pass="2" disabled>Run secondary retrieval</button>
                </div>
                <p class="wr-read" aria-live="polite">${esc(pm.interaction)}</p>
                ${details(pm)}`,
            mount: (el, api) => {
                const lis = [...el.querySelectorAll(".wr-plats li")], read = el.querySelector(".wr-read");
                const b1 = el.querySelector('[data-pass="1"]'), b2 = el.querySelector('[data-pass="2"]');
                b1.addEventListener("click", () => {
                    b1.disabled = true;
                    lis.forEach(li => {
                        li.classList.add("scan");
                        if (pm.strongPlatforms.includes(li.dataset.pl)) { li.classList.add("strong"); li.querySelector("b").textContent = "99%+"; }
                    });
                    read.textContent = "Primary search done: 99%+ matched on Amazon.in and Flipkart.";
                    b2.disabled = false; b2.focus();
                });
                b2.addEventListener("click", () => {
                    b2.disabled = true;
                    const li = lis.find(x => x.dataset.pl === pm.recovered.platform);
                    li.classList.add("rec"); li.querySelector("b").textContent = pm.recovered.label;
                    read.textContent = "Secondary retrieval recovered 300+ additional AJIO URLs.";
                    api.done();
                });
                wireSheet(el);
            }
        });

        /* 09 — competitor engine: step a listing through */
        const ci = proj("competitor-intelligence");
        cards.push({
            tone: "char", label: "Competitor intelligence", wait: true,
            html: () => `
                ${projHead(ci)}
                <div class="wr-engine pop" style="--d:4">
                    <ol class="wr-steps">${ci.stages.map((s, i) => `<li class="${i === 0 ? "on" : ""}"><span>${esc(s.name)}</span></li>`).join("")}</ol>
                    <div class="wr-listing" aria-live="polite"></div>
                    <p class="wr-illus">Illustrative listing</p>
                </div>
                <button type="button" class="wr-btn pop" style="--d:5" data-step>Next stage →</button>
                ${details(ci)}`,
            mount: (el, api) => {
                let k = 0;
                const steps = [...el.querySelectorAll(".wr-steps li")], box = el.querySelector(".wr-listing"), btn = el.querySelector("[data-step]");
                const show = () => {
                    steps.forEach((s, i) => { s.classList.toggle("on", i <= k); s.classList.toggle("cur", i === k); });
                    const st = ci.stages[k];
                    box.innerHTML = `<p class="k">${pad(k + 1)} · ${esc(st.name)}</p>${st.lines.map(l => `<p class="${k === 0 ? "raw" : ""}">${esc(l)}</p>`).join("")}`;
                    box.classList.remove("swap"); void box.offsetWidth; box.classList.add("swap");
                    if (k === ci.stages.length - 1) { btn.textContent = "Start again ↺"; api.done(); }
                    else btn.textContent = "Next stage →";
                };
                btn.addEventListener("click", () => { k = k === ci.stages.length - 1 ? 0 : k + 1; show(); });
                show();
                wireSheet(el);
            }
        });

        /* 10 — offers: classify snippets */
        const oi = proj("offers-intelligence");
        cards.push({
            tone: "ink", label: "Offers intelligence", wait: true,
            html: () => `
                ${projHead(oi)}
                <div class="wr-offers pop" style="--d:4">
                    <p class="wr-illus">Illustrative offer text · tap a piece</p>
                    <div class="wr-snips">${oi.snippets.map((s, i) => `<button type="button" class="wr-snip" data-i="${i}" aria-pressed="false">“${esc(s.text)}”</button>`).join("")}</div>
                    <p class="wr-llm" aria-hidden="true"><span>LLM extraction &amp; classification</span></p>
                    <ul class="wr-classes">${oi.offerClasses.map(c => `<li data-c="${esc(c)}">${esc(c)}</li>`).join("")}</ul>
                </div>
                ${details(oi)}`,
            mount: (el, api) => {
                const snips = [...el.querySelectorAll(".wr-snip")], cls = [...el.querySelectorAll(".wr-classes li")];
                const used = new Set();
                snips.forEach(b => b.addEventListener("click", () => {
                    const s = oi.snippets[+b.dataset.i];
                    snips.forEach(x => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", String(x === b)); });
                    cls.forEach(li => { const hit = s.classes.includes(li.dataset.c); li.classList.toggle("hit", hit); if (hit) li.classList.add("seen"); });
                    used.add(b.dataset.i); if (used.size === snips.length) api.done();
                }));
            }
        });

        /* 11 — study: highlight of the year */
        cards.push({
            tone: "gold", label: "Highlight of the year", dur: 10000,
            html: () => `
                <p class="wr-eye pop"><b>${projNo(study.id)}</b><span>Highlight of the year · ${esc(study.period)}</span></p>
                <h2 class="wr-ptitle big pop" style="--d:1">${esc(study.title)}</h2>
                <div class="wr-dots pop" style="--d:3" aria-hidden="true">${Array.from({ length: 100 }, (_, k) => `<i style="--k:${k}"></i>`).join("")}</div>
                <dl class="wr-method">${study.method.map((m, i) => `<div class="pop" style="--d:${5 + i}"><dt>${esc(m.v)}</dt><dd>${esc(m.k)}</dd></div>`).join("")}</dl>
                <p class="wr-techs pop" style="--d:10">${study.techniques.map(esc).join(" · ")}</p>`
        });

        /* 12–15 — study findings, one passive card each */
        study.findings.forEach((f, fi) => cards.push({
            tone: fi % 2 ? "char" : "ink", label: "What the data said", dur: 8000,
            html: () => {
                let viz = "";
                if (f.duration) viz = `<div class="wr-dur"><div><span>Amazon</span><i style="--w:${100 / f.duration}%"></i><b>1×</b></div><div><span>Flipkart</span><i class="g" style="--w:100%"></i><b>≈${f.duration}×</b></div></div>`;
                if (f.ring) viz = `<div class="wr-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" pathLength="100" style="--v:${f.ring}"/></svg><span>${f.ring}%</span></div>`;
                return `
                <p class="wr-eye pop"><b>${pad(fi + 1)}/${pad(study.findings.length)}</b><span>What the data said · Amazon vs Flipkart</span></p>
                <h2 class="wr-q pop" style="--d:1">${esc(f.topic)}</h2>
                <div class="wr-reveal open pop" style="--d:3">
                    <h3>${em(f.head)}</h3>
                    <p>${esc(f.finding)}</p>
                    ${viz}
                </div>`;
            }
        }));

        /* 16–17 — the numbers */
        D.numbers.groups.forEach((g, gi) => cards.push({
            tone: gi ? "char" : "ink", label: D.numbers.label, dur: 8000,
            html: () => `
                ${eyebrow(D.numbers.chapter, D.numbers.label)}
                <p class="wr-num-p pop" style="--d:1">${esc(g.project)}</p>
                <ul class="wr-nums">${g.stats.map((s, i) => `
                    <li class="pop" style="--d:${3 + i * 2}"><span class="v" data-count="${+s.value}" data-suffix="${esc(s.suffix)}" aria-hidden="true">${fmt(s.value)}${esc(s.suffix)}</span><span class="sr-only">${fmt(s.value)}${esc(s.suffix)}</span><span class="l">${esc(s.label)}</span></li>`).join("")}
                </ul>`,
            mount: (el) => el.querySelectorAll("[data-count]").forEach((n, i) => countUp(n, 350 + i * 250))
        }));

        /* 18 — learning */
        cards.push({
            tone: "ink", label: L.label, dur: 9000,
            html: () => `
                ${eyebrow(L.chapter, L.label)}
                <h2 class="wr-h pop" style="--d:1">${em(L.title)}</h2>
                <div class="wr-prog pop" style="--d:3"><p class="k">In progress</p><h3>${esc(L.programme.name)}</h3><p>${esc(L.programme.school)}</p><p class="n">${esc(L.programme.note)}</p></div>
                <dl class="wr-threads">${L.threads.map((t, i) => `<div class="pop" style="--d:${5 + i * 2}"><dt>${esc(t.k)}</dt><dd>${esc(t.v)}</dd></div>`).join("")}</dl>`
        });

        /* 19 — personal: photo stack when photos exist, otherwise theme tiles.
           Empty photo slots are only shown (as placeholders) in ?review mode. */
        const shots = PE.photos.filter(ph => ph.src || REVIEW);
        if (!shots.length) cards.push({
            tone: "char", label: PE.label, dur: 8000,
            html: () => `
                ${eyebrow(PE.chapter, PE.label)}
                <h2 class="wr-h pop" style="--d:1">${em(PE.title)}</h2>
                <ul class="wr-theme-tiles">${PE.themes.map((t, i) => `<li class="pop" style="--d:${3 + i}">${esc(t)}</li>`).join("")}</ul>`
        });
        else cards.push({
            tone: "char", label: PE.label, wait: shots.length > 1, dur: shots.length > 1 ? null : 8000,
            html: () => `
                ${eyebrow(PE.chapter, PE.label)}
                <h2 class="wr-h pop" style="--d:1">${em(PE.title)}</h2>
                <div class="wr-stack pop" style="--d:3">${shots.map((ph, i) => `
                    <figure class="wr-photo" style="--i:${i}">
                        ${ph.src ? `<img src="${esc(ROOT + ph.src)}" alt="${esc(ph.alt)}" loading="lazy" decoding="async">`
                                 : `<div class="ph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.6l1.6-2h6.6l1.6 2h2.6A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.6"/></svg><span>Photograph · ${esc(D.year)}</span>${REVIEW ? `<small>content.js → personal.photos[${i}].src</small>` : ""}</div>`}
                        <figcaption>${esc(ph.caption)}</figcaption>
                    </figure>`).join("")}
                </div>
                ${shots.length > 1 ? '<button type="button" class="wr-btn pop" style="--d:5" data-flick>Next photo →</button>' : ""}
                <ul class="wr-themes pop" style="--d:6">${PE.themes.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`,
            mount: (el, api) => {
                const stack = el.querySelector(".wr-stack"), btn = el.querySelector("[data-flick]");
                const photos = [...stack.children];
                let top = 0, flicked = 0;
                const order = () => photos.forEach((p, i) => { const pos = (i - top + photos.length) % photos.length; p.style.setProperty("--pos", pos); p.classList.toggle("top", pos === 0); p.setAttribute("aria-hidden", String(pos !== 0)); });
                // a photo whose file is missing is dropped rather than shown broken
                stack.querySelectorAll("img").forEach(img => img.addEventListener("error", () => {
                    const fig = img.closest(".wr-photo");
                    if (photos.length > 1) {
                        photos.splice(photos.indexOf(fig), 1); fig.remove(); top = 0; order();
                        if (photos.length < 2 && btn) btn.remove();
                    } else img.remove();
                }));
                const flick = () => {
                    if (photos.length < 2) return;
                    const t = photos[top]; t.classList.add("fly");
                    setTimeout(() => { t.classList.remove("fly"); top = (top + 1) % photos.length; order(); }, RM.matches ? 0 : 380);
                    if (++flicked >= 2) api.done();
                };
                if (btn) btn.addEventListener("click", flick);
                stack.addEventListener("click", flick);
                order();
            }
        });

        /* 20 — the defining shift: press and hold */
        cards.push({
            tone: "paper", label: S.label, wait: true,
            html: () => `
                ${eyebrow(S.chapter, S.label)}
                <h2 class="wr-shift">
                    <span class="from">From <s>${esc(S.from)}</s></span>
                    <span class="to">to <em>${esc(S.to)}</em></span>
                </h2>
                <button type="button" class="wr-hold pop" style="--d:3"><i aria-hidden="true"></i><span>${esc(S.holdLabel)}</span></button>
                <ol class="wr-pillars">${S.pillars.map((p, i) => `<li style="--j:${i}"><span>${pad(i + 1)}</span><div><h3>${esc(p.k)}</h3><p>${esc(p.v)}</p></div></li>`).join("")}</ol>`,
            mount: (el, api) => {
                const btn = el.querySelector(".wr-hold"); let t = null;
                const finish = () => { clearTimeout(t); el.classList.add("shifted"); btn.disabled = true; btn.querySelector("span").textContent = "Shifted."; api.done(); };
                const start = e => { if (e.button > 0) return; btn.classList.add("holding"); t = setTimeout(finish, RM.matches ? 0 : 1300); };
                const stop = () => { btn.classList.remove("holding"); if (!el.classList.contains("shifted")) clearTimeout(t); };
                btn.addEventListener("pointerdown", start);
                ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, stop));
                btn.addEventListener("click", e => { if (e.detail === 0) finish(); }); // keyboard activation
                btn.addEventListener("contextmenu", e => e.preventDefault());
            }
        });

        /* 21 — closing */
        cards.push({
            tone: "ink", label: "A direction", wait: true, last: true,
            html: () => `
                <div class="wr-center">
                    <p class="wr-close-y pop">${esc(C.year)}</p>
                    <h2 class="wr-close-h pop" style="--d:2">${C.headline.map(em).join("<br>")}</h2>
                    <blockquote class="wr-close-q pop" style="--d:4"><p>${esc(C.quote)}</p></blockquote>
                    <div class="wr-next pop" style="--d:7" role="img" aria-label="${esc(C.next)}, ${esc(C.nextLine)}">
                        <span class="y" aria-hidden="true">${esc(C.next)} <b>→</b></span>
                        <span class="l" aria-hidden="true">${esc(C.nextLine)}<i>.</i><i>.</i><i>.</i></span>
                        <span class="bar" aria-hidden="true"><i></i></span>
                    </div>
                    <div class="wr-actions pop" style="--d:9">
                        <button type="button" class="wr-btn" data-replay>↺ ${esc(C.replay)}</button>
                        <button type="button" class="wr-btn solid" data-home>${esc(C.back)} →</button>
                    </div>
                </div>`,
            mount: (el, api) => {
                el.querySelector("[data-replay]").addEventListener("click", () => api.go(0));
                el.querySelector("[data-home]").addEventListener("click", () => api.close());
            }
        });

        return cards;
    }

    /* ── deck ────────────────────────────────────────────────── */
    let built = false, root, frame, stage, bars, countEl, liveEl, pauseBtn, cards, cur = -1, opts = {}, lastFocus = null;
    let paused = false, holdTimer = null, heldPause = false, down = null;

    function build() {
        cards = buildCards();
        root = document.createElement("div");
        root.className = "wr";
        root.setAttribute("role", "dialog");
        root.setAttribute("aria-modal", "true");
        root.setAttribute("aria-label", D.year + " Wrapped");
        root.hidden = true;
        root.innerHTML = `
            <div class="wr-backdrop" data-close></div>
            <button type="button" class="wr-side prev" data-prev aria-label="Previous card"><span aria-hidden="true">‹</span></button>
            <div class="wr-frame" tabindex="-1">
                <div class="wr-top">
                    <div class="wr-bars" aria-hidden="true">${cards.map(() => "<span><i></i></span>").join("")}</div>
                    <div class="wr-ctrl">
                        <span class="wr-brand">Wrapped ’${String(D.year).slice(2)}</span>
                        <span class="wr-count"></span>
                        <button type="button" class="wr-ic" data-pause aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pa" d="M8 5v14M16 5v14"/><path class="pl" d="M7 5l12 7-12 7z"/></svg></button>
                        <button type="button" class="wr-ic" data-close aria-label="Close Wrapped"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                    </div>
                </div>
                <div class="wr-stage"></div>
                <p class="wr-tapnext" aria-hidden="true">Tap to continue →</p>
            </div>
            <button type="button" class="wr-side next" data-next-side aria-label="Next card"><span aria-hidden="true">›</span></button>
            <p class="wr-sr" aria-live="polite"></p>`;
        document.body.appendChild(root);
        frame = root.querySelector(".wr-frame");
        stage = root.querySelector(".wr-stage");
        bars = [...root.querySelectorAll(".wr-bars > span")];
        countEl = root.querySelector(".wr-count");
        liveEl = root.querySelector(".wr-sr");
        pauseBtn = root.querySelector("[data-pause]");

        root.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", close));
        root.querySelector("[data-prev]").addEventListener("click", prev);
        root.querySelector("[data-next-side]").addEventListener("click", next);
        pauseBtn.addEventListener("click", () => setPaused(!paused));
        bars.forEach(b => b.querySelector("i").addEventListener("animationend", () => { if (!paused) next(); }));

        // tap / hold / swipe on the card surface
        frame.addEventListener("pointerdown", e => {
            if (e.target.closest("button, a, input, label, .wr-sheet, .wr-stack") || !e.target.closest(".wr-stage")) return;
            down = { x: e.clientX, y: e.clientY, t: Date.now() };
            heldPause = false;
            holdTimer = setTimeout(() => { if (!paused) { heldPause = true; setPaused(true); } }, 260);
        });
        frame.addEventListener("pointerup", e => {
            clearTimeout(holdTimer);
            if (!down) return;
            const dx = e.clientX - down.x, dy = e.clientY - down.y, d = down; down = null;
            if (heldPause) { setPaused(false); heldPause = false; return; }
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : prev(); return; }
            if (Date.now() - d.t < 400 && Math.abs(dx) < 10 && Math.abs(dy) < 10) {
                const r = frame.getBoundingClientRect();
                (e.clientX - r.left) < r.width * 0.3 ? prev() : next();
            }
        });
        frame.addEventListener("pointercancel", () => { clearTimeout(holdTimer); down = null; if (heldPause) { setPaused(false); heldPause = false; } });

        root.addEventListener("keydown", e => {
            const inField = e.target.matches("input");
            if (e.key === "Escape") { const s = root.querySelector(".wr-sheet.open"); if (s) { s.querySelector("[data-sheet-close]").click(); } else close(); e.preventDefault(); }
            else if (e.key === "ArrowRight" && !inField) { next(); e.preventDefault(); }
            else if (e.key === "ArrowLeft" && !inField) { prev(); e.preventDefault(); }
            else if (e.key === " " && !e.target.closest("button, input, a")) { setPaused(!paused); e.preventDefault(); }
            else if (e.key === "Tab") trapTab(e);
        });
        RM.addEventListener && RM.addEventListener("change", () => { if (!root.hidden && cur >= 0) go(cur); });
        document.addEventListener("visibilitychange", () => { if (document.hidden && !root.hidden) setPaused(true); });
        built = true;
    }

    function trapTab(e) {
        const f = [...root.querySelectorAll("button:not([disabled]), a[href], input:not([disabled]), [tabindex='-1'].wr-frame")].filter(x => x.offsetParent !== null && !x.closest("[inert]"));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    function setPaused(v) {
        paused = v;
        root.classList.toggle("paused", v);
        pauseBtn.setAttribute("aria-label", v ? "Play" : "Pause");
    }

    const api = {
        done: () => { root.classList.add("can-next"); bars[cur] && bars[cur].classList.add("full"); },
        go: n => go(n, 1),
        close: () => close()
    };

    function go(n, dir) {
        n = Math.max(0, Math.min(cards.length - 1, n));
        const c = cards[n];
        dir = dir || (n >= cur ? 1 : -1);
        const old = stage.querySelector(".wr-card.is-on");
        if (old) {
            old.classList.remove("is-on");
            old.classList.add(dir > 0 ? "out-l" : "out-r");
            old.setAttribute("inert", "");
            setTimeout(() => old.remove(), RM.matches ? 0 : 520);
        }
        const el = document.createElement("section");
        el.className = `wr-card t-${c.tone}`;
        el.setAttribute("aria-roledescription", "card");
        el.setAttribute("aria-label", `${n + 1} of ${cards.length}: ${c.label}`);
        el.innerHTML = `<div class="wr-in">${c.html()}</div>`;
        stage.appendChild(el);
        void el.offsetWidth;
        el.classList.add("is-on");
        cur = n;
        root.classList.remove("can-next");
        root.dataset.tone = c.tone;
        setPaused(false);

        // progress
        const auto = c.dur && !c.wait && !RM.matches;
        bars.forEach((b, i) => {
            b.className = i < n ? "full" : "";
            const fill = b.querySelector("i");
            fill.style.animation = "none"; void fill.offsetWidth; fill.style.animation = "";
            if (i === n) { b.classList.add(auto ? "run" : "wait"); fill.style.animationDuration = (c.dur || 1) + "ms"; }
        });
        if (!c.wait && !auto) api.done();
        countEl.textContent = `${pad(n + 1)} / ${pad(cards.length)}`;
        liveEl.textContent = `Card ${n + 1} of ${cards.length}: ${c.label}`;
        root.querySelector("[data-prev]").disabled = n === 0;
        root.querySelector("[data-next-side]").disabled = n === cards.length - 1;

        const sheet = el.querySelector(".wr-in .wr-sheet");
        if (sheet) el.appendChild(sheet); // keep the off-screen sheet out of the scroll area
        el.querySelectorAll("[data-next]").forEach(b => b.addEventListener("click", next));
        if (c.mount) c.mount(el, api);
        const focusTarget = el.querySelector("[data-next]") || frame;
        focusTarget.focus({ preventScroll: true });
    }
    function next() { if (cur < cards.length - 1) go(cur + 1, 1); }
    function prev() { if (cur > 0) go(cur - 1, -1); }

    function loadFonts() {
        if (document.getElementById("wr-fonts")) return;
        const l = document.createElement("link");
        l.id = "wr-fonts"; l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";
        document.head.appendChild(l);
    }

    function open(o) {
        opts = o || {};
        ROOT = opts.root || "";
        loadFonts();
        if (!built) build();
        lastFocus = document.activeElement;
        document.documentElement.classList.add("wr-lock");
        root.hidden = false;
        requestAnimationFrame(() => root.classList.add("show"));
        if (!opts.closeHref && location.hash !== "#wrapped") history.replaceState(null, "", "#wrapped");
        go(opts.start || 0, 1);
    }

    function close() {
        if (opts.closeHref) { location.href = opts.closeHref; return; }
        root.classList.remove("show");
        setPaused(true);
        setTimeout(() => { root.hidden = true; stage.innerHTML = ""; cur = -1; }, RM.matches ? 0 : 350);
        document.documentElement.classList.remove("wr-lock");
        if (location.hash === "#wrapped") history.replaceState(null, "", location.pathname + location.search);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    window.WrappedStories = { open, close };
})();
