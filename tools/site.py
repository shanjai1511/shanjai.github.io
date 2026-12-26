#!/usr/bin/env python3
"""Site maintenance for shanjai.in. Standard library only; run from the repo root.

    py tools/site.py check            validate metadata, headings, links, JSON-LD, sitemap
    py tools/site.py sitemap          regenerate sitemap.xml from the indexable pages
    py tools/site.py drafts           list unpublished drafts
    py tools/site.py publish <slug>   move drafts/<slug>.html live, link it, update the sitemap
"""
import collections, datetime, html, json, os, re, subprocess, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://shanjai.in/"
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}

# Indexable, but deliberately not submitted: legal pages.
NOT_IN_SITEMAP = ("privacy", "terms")

# Where each draft goes when published: its section on the Thinking hub, its card text,
# and the pages whose "Related Reading" list should link to it.
DRAFTS = {
    "why-data-pipelines-fail-at-scale": {
        "pillar": "data-engineering", "badge": "Data Engineering",
        "title": "Why Data Pipelines Fail at Scale: Beyond the Code",
        "blurb": "Assumptions, retries and ownership usually give out before throughput does.",
        "from": ["sara", "web-scraping-pipeline", "what-ecommerce-data-taught-me", "reliable-data-pipelines-changing-websites", "organisational-knowledge-scalability-problem"]},
    "reliable-data-pipelines-changing-websites": {
        "pillar": "data-engineering", "badge": "Data Engineering",
        "title": "Designing Reliable Data Pipelines for Changing Websites",
        "blurb": "Notice changes quickly, limit the damage and make the repair cheap.",
        "from": ["sara", "web-scraping-pipeline", "competitor-intelligence", "why-data-pipelines-fail-at-scale"]},
    "cost-of-poor-data-quality-ecommerce-analytics": {
        "pillar": "decision-systems", "badge": "Data Quality",
        "title": "The Hidden Cost of Poor Data Quality in E-commerce Analytics",
        "blurb": "Where bad marketplace data costs money, and how to estimate it.",
        "from": ["price-intelligence", "the-most-expensive-data", "when-more-data-makes-a-product-worse", "raw-data-to-business-decisions"]},
    "raw-data-to-business-decisions": {
        "pillar": "decision-systems", "badge": "Decision Systems",
        "title": "From Raw Data to Business Decisions",
        "blurb": "One price signal followed from web page to action, and what gets lost on the way.",
        "from": ["knowledge-that-moves-decisions", "price-intelligence", "philosophy", "reporting-vs-analytics-vs-decision-intelligence"]},
    "reporting-vs-analytics-vs-decision-intelligence": {
        "pillar": "decision-systems", "badge": "Decision Systems",
        "title": "Reporting vs Analytics vs Decision Intelligence",
        "blurb": "Three kinds of work that share a name, and how to tell which one you need.",
        "from": ["why-dashboards-fail", "knowledge-that-moves-decisions", "search-intelligence", "raw-data-to-business-decisions"]},
    "organisational-knowledge-scalability-problem": {
        "pillar": "organisational-thinking", "badge": "Organisation",
        "title": "Why Organisational Knowledge Is a Scalability Problem",
        "blurb": "What a team understands has a throughput limit, just like any other service.",
        "from": ["hidden-cost-of-losing-organizational-knowledge", "why-dashboards-fail", "impact", "why-data-pipelines-fail-at-scale"]},
    "product-matching-more-than-string-similarity": {
        "pillar": "experiments", "badge": "Matching",
        "title": "Product Matching Is More Than String Similarity",
        "blurb": "Why nearly identical titles can be different products, and what to compare instead.",
        "from": ["product-matching", "competitor-intelligence", "cost-of-poor-data-quality-ecommerce-analytics"]},
}


def read(p):
    with open(p, encoding="utf-8", newline="") as f:
        return f.read()


def write(p, s):
    with open(p, "w", encoding="utf-8", newline="") as f:
        f.write(s)


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.title, self.meta, self.canonical = "", {}, None
        self.headings, self.links, self.ids, self.imgs, self.ld = [], [], [], [], []
        self.has_main, self.refresh, self._cap, self._stack, self.nesting = False, False, None, [], []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag not in VOID and not (self._stack and "svg" in self._stack):
            self._stack.append(tag)
        if "id" in a: self.ids.append(a["id"])
        if tag == "main": self.has_main = True
        if tag == "title" and "svg" not in self._stack: self._cap = "title"
        elif tag == "meta":
            k = (a.get("name") or a.get("property") or "").lower()
            if k: self.meta[k] = a.get("content", "")
            if a.get("http-equiv", "").lower() == "refresh": self.refresh = True
        elif tag == "link":
            if a.get("rel") == "canonical": self.canonical = a.get("href")
            elif a.get("rel") != "preconnect" and a.get("href"): self.links.append(a["href"])
        elif re.fullmatch("h[1-6]", tag):
            self.headings.append([int(tag[1]), ""]); self._cap = "h"
        elif tag == "script":
            if a.get("type") == "application/ld+json": self.ld.append(""); self._cap = "ld"
            if a.get("src"): self.links.append(a["src"])
        elif tag == "a" and a.get("href"): self.links.append(a["href"])
        elif tag in ("img", "video", "source"):
            if a.get("src"): self.links.append(a["src"])
            self.links += [x.split()[0] for x in (a.get("srcset") or "").split(", ") if x]
            if tag == "img": self.imgs.append(a)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID: self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in ("title", "script") or re.fullmatch("h[1-6]", tag): self._cap = None
        if "svg" in self._stack and tag != "svg": return
        if tag in VOID: return
        if self._stack and self._stack[-1] == tag: self._stack.pop()
        else: self.nesting.append((tag, self.getpos()[0]))

    def handle_data(self, d):
        if self._cap == "title": self.title += d
        elif self._cap == "h": self.headings[-1][1] += d
        elif self._cap == "ld": self.ld[-1] += d


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout


def pages():
    names = git("ls-files", "-co", "--exclude-standard", "*.html").splitlines()
    return {n: Page(read(ROOT / n)) for n in sorted(set(names)) if (ROOT / n).exists()}


def url_of(name):
    return SITE + (name[:-10] if name.endswith("index.html") else name)


def in_sitemap(name, p):
    return ("noindex" not in p.meta.get("robots", "") and not p.refresh and p.canonical == url_of(name)
            and not name.startswith(NOT_IN_SITEMAP))


def cmd_sitemap():
    dirty = {l[3:].strip('"') for l in git("status", "--porcelain", "-uall").splitlines()}
    today, rows = datetime.date.today().isoformat(), []
    for name, p in pages().items():
        if in_sitemap(name, p):
            mod = today if name in dirty else git("log", "-1", "--format=%cs", "--", name).strip() or today
            rows.append((url_of(name), mod))
    rows.sort(key=lambda r: (r[0].count("/"), r[0]))
    body = "".join(f"  <url>\n    <loc>{u}</loc>\n    <lastmod>{m}</lastmod>\n  </url>\n" for u, m in rows)
    write(ROOT / "sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + body + "</urlset>\n")
    print(f"sitemap.xml: {len(rows)} URLs")


def cmd_check():
    ps, errors, notes = pages(), [], []
    listed = re.findall(r"<loc>(.*?)</loc>", read(ROOT / "sitemap.xml"))
    titles, descs = collections.defaultdict(list), collections.defaultdict(list)
    for name, p in ps.items():
        err = lambda m: errors.append(f"{name}: {m}")
        indexable = "noindex" not in p.meta.get("robots", "") and not p.refresh
        for l in p.ld:
            try: json.loads(l)
            except ValueError as e: err(f"invalid JSON-LD ({e})")
        if p.nesting: err(f"unbalanced tags {p.nesting[:3]}")
        for i in [k for k, v in collections.Counter(p.ids).items() if v > 1]: err(f"duplicate id #{i}")
        for a in p.imgs:
            if "alt" not in a: err(f"img without alt: {a.get('src')}")
        if indexable:
            if not p.title.strip(): err("no title")
            if not p.meta.get("description"): err("no meta description")
            if not p.canonical: err("no canonical")
            if not p.has_main: err("no <main>")
            if [h[0] for h in p.headings].count(1) != 1: err("needs exactly one h1")
            for k in ("og:title", "og:description", "og:image", "twitter:card"):
                if not p.meta.get(k): err(f"no {k}")
            if p.canonical == url_of(name):
                titles[p.title.strip()].append(name); descs[p.meta.get("description")].append(name)
                if len(p.title.strip()) > 65: notes.append(f"{name}: title is {len(p.title.strip())} characters, may be cut off")
            if in_sitemap(name, p) != (url_of(name) in listed): err("sitemap out of date, run: site.py sitemap")
        for link in p.links:
            u = urlparse(link)
            if u.scheme not in ("", "http", "https") or (u.netloc and u.netloc != "shanjai.in"): continue
            path = unquote(u.path)
            if not path: t = name
            elif path.startswith("/"): t = path[1:]
            else: t = os.path.normpath(os.path.join(os.path.dirname(name), path)).replace("\\", "/")
            if t in ("", ".") or (ROOT / t).is_dir(): t = os.path.normpath(os.path.join(t, "index.html")).replace("\\", "/")
            if not (ROOT / t).exists(): err(f"broken link {link}")
            elif u.fragment and t in ps and u.fragment not in ps[t].ids: err(f"missing anchor {link}")
    for kind, d in (("title", titles), ("description", descs)):
        errors += [f"duplicate {kind}: {v}" for k, v in d.items() if len(v) > 1]
    known = {url_of(n) for n in ps}
    errors += [f"sitemap lists a missing page: {u}" for u in listed if u not in known]
    for n in notes: print("note ", n)
    icons = set(re.findall(r"\.lni-([a-z0-9-]+)::before", (ROOT / "styles/fonts.css").read_text(encoding="utf-8")))
    for f in [*ROOT.glob("*.html"), *ROOT.glob("*/**/*.html"), *ROOT.glob("scripts/*.js")]:
        if ".bak" in f.name: continue
        for i in set(re.findall(r"\blni lni-([a-z0-9-]+)", f.read_text(encoding="utf-8"))) - icons:
            errors.append(f"{f.relative_to(ROOT).as_posix()}: icon lni-{i} is missing, run tools/fonts.py")
    for e in errors: print("ERROR", e)
    print(f"{len(ps)} pages, {len(listed)} in sitemap, {len(errors)} errors, {len(notes)} notes")
    return 1 if errors else 0


def link_published():
    """Make sure every published article is linked from the pages that should mention it."""
    for slug, d in DRAFTS.items():
        if not (ROOT / f"{slug}.html").exists(): continue
        for src in d["from"]:
            f = ROOT / f"{src}.html"
            if not f.exists(): continue
            s = read(f)
            block = re.search(r'(<div class="more-writing-list">)(.*?)(\r?\n[ \t]*</div>)', s, re.S)
            if block and f'href="{slug}.html"' not in block.group(2):
                nl = "\r\n" if "\r\n" in s else "\n"
                s = s[:block.end(2)] + f'{nl}                <a href="{slug}.html">{html.escape(d["title"])}</a>' + s[block.end(2):]
                write(f, s)


def cmd_publish(slug):
    d, src, dst = DRAFTS.get(slug), ROOT / "drafts" / f"{slug}.html", ROOT / f"{slug}.html"
    if not d or not src.exists(): sys.exit(f"No draft called {slug!r}. Try: site.py drafts")
    if dst.exists(): sys.exit(f"{dst.name} already exists")
    today = datetime.date.today()
    s = read(src)
    s = re.sub(r'[ \t]*<base href="\.\./">\r?\n', "", s)
    s = s.replace('content="noindex, nofollow"', 'content="index, follow"')
    s = s.replace("DRAFT-DATE", today.isoformat()).replace("Draft, not published", today.strftime("%b %Y"))
    write(dst, s)
    hub = ROOT / "thinking" / "index.html"
    h = read(hub)
    mark = f'<!-- pillar:{d["pillar"]} -->'
    assert h.count(mark) == 1, f"{mark} not found on the Thinking hub"
    nl = "\r\n" if "\r\n" in h else "\n"
    card = nl.join([f'<a href="../{slug}.html" class="glass-card pub-card">',
        f'                    <div class="pub-top"><span class="pub-badge">{d["badge"]}</span></div>',
        f'                    <h3>{html.escape(d["title"])}</h3>', f'                    <p>{html.escape(d["blurb"])}</p>',
        '                    <div class="pub-footer"><span class="pub-journal">Article</span><span class="pub-arrow"><i class="lni lni-arrow-right"></i></span></div>',
        "                </a>", "                "])
    write(hub, h.replace(mark, card + mark))
    src.unlink()
    link_published()
    cmd_sitemap()
    print(f"Published {dst.name}. Review with git diff, then run: py tools/site.py check")


def cmd_drafts():
    for slug, d in DRAFTS.items():
        state = "draft" if (ROOT / "drafts" / f"{slug}.html").exists() else "live" if (ROOT / f"{slug}.html").exists() else "missing"
        print(f"{state:8}{slug}\n        {d['title']}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a == ["check"]: sys.exit(cmd_check())
    elif a == ["sitemap"]: cmd_sitemap()
    elif a == ["drafts"]: cmd_drafts()
    elif len(a) == 2 and a[0] == "publish": cmd_publish(a[1])
    else: print(__doc__)
