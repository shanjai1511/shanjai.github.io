/* ═══════════════════════════════════════════════════════════════
   2026 WRAPPED — CONTENT  (the only file you need to edit)
   ---------------------------------------------------------------
   The year is told as a deck of pop-up story cards. Text, figures,
   quiz questions and photos all live here.

   Conventions
   • *word*          renders as an emphasised (gold italic) word.
   • verified:false  figure is hidden on the public deck; it shows
                     with a "Pending verification" tag only in review
                     mode:  /wrapped/2026/?review
                     Flip to true once you have confirmed it.
   • photos[].src    "" shows a placeholder frame. Use a path from
                     the site root, e.g. "assets/2026/gokarna.jpg".
   Only things from calendar year 2026 belong in this file.
   ═══════════════════════════════════════════════════════════════ */
window.WRAPPED = {
    year: 2026,
    owner: "Shanjai R",

    opening: {
        kicker: "Shanjai R · Year in review",
        title: "The Year Wrapped",
        line: "A year of building, learning, exploring and becoming.",
        cta: "Explore my year"
    },

    cover: {
        headline: ["A year of", "*becoming.*"],
        subtitle: "From building things to deciding what gets built."
    },

    /* ── Chapter I ─────────────────────────────────────────── */
    professional: {
        chapter: "I",
        label: "The professional chapter",
        title: "More than *implementation.*",
        facts: [
            { k: "Continued at", v: "PromptCloud / 42Signals" },
            { k: "Progressed into", v: "Software Engineer II" },
            { k: "Recognised with", v: "The Emerging Leader award", award: true }
        ],
        narrative: "I increasingly found myself doing more than implementing requirements. I was figuring out what was technically possible, how systems should work, and how product ideas could become reliable engineering solutions.",
        ownershipTitle: "Where the scope *grew.*",
        ownership: [
            "Took increasing ownership of data delivery and analytics operations.",
            "Became more involved in technical feasibility and implementation decisions.",
            "Worked across product requirements, engineering constraints and business outcomes.",
            "Expanded my involvement in translating product concepts into working engineering solutions."
        ]
    },

    /* ── Chapter II — projects, in chronological order ─────── */
    work: {
        chapter: "II",
        label: "The work",
        title: "Five problems. *One year.*",
        hint: "Tap a project to see when it happened."
    },
    projects: [
        {
            id: "price-intelligence",
            start: 2, end: 3,
            period: "February – March",
            title: "Price Intelligence & Revenue Leakage Detection",
            summary: "A data intelligence solution that identifies price violations across online marketplaces.",
            interaction: "Drag along the price line. Is it a promotion or a violation?",
            highlights: [
                "Consolidated pricing signals from different sources.",
                "Standardised product and seller information.",
                "Identified unauthorised price undercutting.",
                "Distinguished legitimate promotions from actual violations.",
                "Identified recurring offenders and high-risk marketplaces.",
                "Enabled brand protection and revenue leakage analysis."
            ],
            metrics: [],
            tech: [],
            link: { href: "price-intelligence.html", label: "Read the case study" }
        },
        {
            id: "product-matching",
            start: 2, end: 5,
            period: "February – May",
            title: "Automated Product Matching for a Fashion Retailer",
            summary: "Found live product URLs across 9 Indian e-commerce platforms for approximately 3,300 SKUs.",
            interaction: "Run the pipeline, one pass at a time.",
            platforms: ["Amazon.in", "Flipkart", "AJIO", "Myntra", "TataCliq", "Luxury TataCliq", "Nykaa Fashion", "Shoppers Stop", "Lifestyle"],
            strongPlatforms: ["Amazon.in", "Flipkart"],
            recovered: { platform: "AJIO", label: "300+ recovered" },
            highlights: [
                "Multi-pass retrieval architecture.",
                "Playwright-based automation.",
                "DuckDuckGo and Google Search integration.",
                "AI-assisted diagnostics.",
                "Intelligent retries and error classification.",
                "Automated recovery and reporting."
            ],
            metrics: [
                { v: "99%+", k: "match rate on major marketplaces, including Amazon.in and Flipkart", verified: true },
                { v: "300+", k: "additional AJIO URLs recovered through secondary retrieval", verified: true }
            ],
            tech: ["Python", "Playwright", "BeautifulSoup", "Groq API", "ScraperAPI", "Google Sheets API"],
            link: { href: "product-matching.html", label: "Read the case study" }
        },
        {
            id: "competitor-intelligence",
            start: 5, end: 7,
            period: "May – July",
            title: "Competitor Intelligence Engine for E-commerce",
            summary: "A scalable engine that turns product data into actionable market insights.",
            interaction: "Step a messy listing through the engine.",
            /* Illustrative listing only — not a real product or client record. */
            stages: [
                { name: "Raw listing", lines: ["brandx MENS run-pro Shoe BLK uk9 **BEST PRICE**", "seller: shop_123 · cat: 'Sports>>Misc'"] },
                { name: "Standardise", lines: ["Brand · BrandX", "Category · Men › Footwear › Running", "Colour · Black   Size · UK 9"] },
                { name: "Enrich", lines: ["+ metadata filled from the listing", "+ duplicate listings merged", "+ price normalised"] },
                { name: "Match", lines: ["Similar products found by", "brand · category · price · metadata"] },
                { name: "Competitor map", lines: ["Assortment and pricing compared", "against the competitor set"] }
            ],
            highlights: [
                "Product data standardisation and enrichment.",
                "Product similarity and competitor discovery.",
                "Brand, category, pricing and metadata-based matching.",
                "Handling inconsistent marketplace taxonomies.",
                "Resolving duplicate listings and noisy product data.",
                "Automated competitor assortment and pricing intelligence."
            ],
            /* ⚠ From the project record, NOT yet confirmed. Hidden until verified:true. */
            metrics: [
                { v: "2.45M", k: "product records", verified: false },
                { v: "7", k: "domains", verified: false },
                { v: "84%", k: "competitor mapping accuracy", verified: false },
                { v: "90%", k: "reduction in manual analysis time", verified: false }
            ],
            tech: ["Python", "SQL", "ETL pipelines", "Product matching", "Data analytics", "Business intelligence"],
            link: { href: "competitor-intelligence.html", label: "Read the case study" }
        },
        {
            id: "offers-intelligence",
            start: 9, end: 11,
            period: "September – November",
            title: "E-commerce Offers & Promotional Intelligence",
            summary: "LLMs put to practical work: monitoring coupons, discounts and payment offers across platforms.",
            interaction: "Tap a piece of offer text to classify it.",
            offerClasses: ["Bank discount", "Card offer", "Cashback", "Coupon", "EMI", "No-cost EMI"],
            /* Illustrative offer text — not scraped from a real listing. */
            snippets: [
                { text: "10% instant discount on select bank credit cards", classes: ["Bank discount", "Card offer"] },
                { text: "No-cost EMI on 3 & 6 months", classes: ["EMI", "No-cost EMI"] },
                { text: "Extra cashback with code SAVE", classes: ["Cashback", "Coupon"] }
            ],
            highlights: [
                "LLM-based extraction of unstructured offer descriptions.",
                "Classification of bank discounts, card offers, cashback and coupons.",
                "EMI and no-cost EMI classification.",
                "Standardisation of fragmented promotional information.",
                "Cross-platform offer comparison.",
                "Product-level promotional intelligence.",
                "Analytics dashboards for offer distribution and availability."
            ],
            metrics: [],
            tech: [],
            link: null
        },
        {
            id: "price-leadership",
            start: 11, end: 12,
            period: "November – December",
            featured: true,
            title: "Amazon vs Flipkart: Price Leadership & Competitive Pricing",
            summary: "Empirical research combining data engineering, statistical inference and competitive intelligence.",
            method: [
                { v: "100", k: "identical products" },
                { v: "10 min", k: "monitoring interval" },
                { v: "1 week", k: "of observation" },
                { v: "156,106", k: "price observations" }
            ],
            techniques: [
                "Time-series analysis",
                "Lead-lag analysis",
                "Permutation testing with multiple-testing correction",
                "Panel lead-lag modelling",
                "Survival analysis"
            ],
            /* Key findings, one card each. "duration" draws the ≈4× bars; "ring" draws a percentage ring. */
            findings: [
                {
                    topic: "Who moves first?",
                    head: "Amazon, *on the surface.*",
                    finding: "Amazon initiated more first-observed sustained price drops, but its higher price-change frequency explained much of the apparent lead."
                },
                {
                    topic: "Do they match each other?",
                    head: "No *rapid matching.*",
                    finding: "There was no statistically significant evidence of rapid competitor price matching."
                },
                {
                    topic: "How long do drops last?",
                    head: "About *four times* longer.",
                    finding: "Flipkart's sustained price drops lasted approximately four times longer.",
                    duration: 4
                },
                {
                    topic: "How often should you look?",
                    head: "Hourly is *enough.*",
                    finding: "Hourly monitoring captured an estimated 99.5% of sustained price drops.",
                    ring: 99.5
                }
            ],
            link: null
        }
    ],

    /* ── Chapter III — the numbers, one card per project ───── */
    numbers: {
        chapter: "III",
        label: "The numbers",
        groups: [
            {
                project: "Amazon vs Flipkart pricing study",
                stats: [
                    { value: 156106, suffix: "", label: "price observations" },
                    { value: 100, suffix: "", label: "products on both platforms" },
                    { value: 10, suffix: " min", label: "between observations" }
                ]
            },
            {
                project: "Fashion retail product matching",
                stats: [
                    { value: 9, suffix: "", label: "Indian e-commerce platforms" },
                    { value: 300, suffix: "+", label: "additional AJIO URLs recovered" },
                    { value: 99, suffix: "%+", label: "match rate on major marketplaces" }
                ]
            }
        ]
    },

    /* ── Chapter IV ─────────────────────────────────────────── */
    learning: {
        chapter: "IV",
        label: "Learning",
        title: "Investing in the *next version.*",
        programme: {
            name: "M.Tech, Data Science and Engineering",
            school: "BITS Pilani · Work Integrated Learning Programme",
            note: "Continued alongside full-time work."
        },
        threads: [
            { k: "Grew into", v: "Statistical analysis, data modelling and system design." },
            { k: "Explored", v: "Where data engineering, analytics and business intelligence meet." },
            { k: "Kept reading", v: "Organisational leadership and management research." }
        ]
    },

    /* ── Chapter V ──────────────────────────────────────────── */
    personal: {
        chapter: "V",
        label: "Personal",
        title: "Beyond the *workspace.*",
        themes: ["Travel & exploration", "Karnataka", "Beaches & sunsets", "Photography", "Creative experiments", "Personal projects"],
        /* Replace src with your own 2026 photographs (path from the site root). */
        photos: [
            { src: "", alt: "", caption: "Karnataka" },
            { src: "", alt: "", caption: "Beaches & sunsets" },
            { src: "", alt: "", caption: "Travel & exploration" },
            { src: "", alt: "", caption: "Photography" },
            { src: "", alt: "", caption: "Creative experiments" },
            { src: "", alt: "", caption: "Personal projects" }
        ]
    },

    /* ── Chapter VI — the centrepiece ──────────────────────── */
    shift: {
        chapter: "VI",
        label: "The defining shift",
        from: "figuring out how to build it",
        to: "deciding how it should be built.",
        holdLabel: "Press and hold to shift",
        pillars: [
            { k: "Technical feasibility", v: "Working out what is possible before the commitment, not after." },
            { k: "Product → engineering", v: "Turning product ideas into systems a team can build and rely on." },
            { k: "Architecture decisions", v: "Choosing how a system should work, not only making it work." },
            { k: "Cross-functional ownership", v: "Holding the problem across product, engineering and the people who depend on it." },
            { k: "Business-oriented engineering", v: "Measuring the work by the outcome it creates." }
        ]
    },

    closing: {
        year: "2026.",
        headline: ["Not a destination.", "A *direction.*"],
        quote: "I started the year focused on getting things done. I'm ending it increasingly interested in deciding what should be done, why it matters, and how to make it happen.",
        next: "2027",
        nextLine: "Loading next chapter",
        replay: "Replay",
        back: "Back to portfolio"
    }
};
