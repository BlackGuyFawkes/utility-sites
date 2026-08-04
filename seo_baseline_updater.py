#!/usr/bin/env python3
"""Apply a safe SEO/AdSense baseline to many static/Vite sites in one repository.

Default mode is a dry run. Use --apply to write changes.
The script does not rewrite React routes, page content, forms, or application logic.
"""
from __future__ import annotations

import argparse
import csv
import html
import json
import re
import shutil
import subprocess
import sys
from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

IGNORE_DIRS = {".git", ".github", ".wrangler", "node_modules"}
LEGAL_FILES = {
    "about.html": "About",
    "contact.html": "Contact",
    "privacy.html": "Privacy Policy",
    "terms.html": "Terms of Service",
    "cookies.html": "Cookie Policy",
    "disclaimer.html": "Disclaimer",
}

@dataclass
class Result:
    site: str
    kind: str
    base_url: str
    changed: str
    warnings: str
    status: str


def slugify(value: str) -> str:
    value = re.sub(r"^site\d+-", "", value.lower())
    value = re.sub(r"[^a-z0-9]+", "-", value).strip("-")
    return value or "site"


def humanize(value: str) -> str:
    return " ".join(word.capitalize() for word in re.split(r"[-_]+", value) if word)


def find_projects(root: Path) -> list[Path]:
    out = []
    for p in sorted(root.iterdir(), key=lambda x: x.name.lower()):
        if not p.is_dir() or p.name.startswith(".") or p.name in IGNORE_DIRS:
            continue
        if (p / "package.json").exists() or (p / "index.html").exists():
            out.append(p)
    return out


def load_domain_map(path: Path | None) -> dict[str, str]:
    if not path:
        return {}
    result: dict[str, str] = {}
    with path.open(newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            site = (row.get("site") or row.get("project") or row.get("folder") or "").strip()
            domain = (row.get("domain") or row.get("url") or "").strip()
            if not site or not domain:
                continue
            if not domain.startswith(("http://", "https://")):
                domain = "https://" + domain
            result[site] = domain.rstrip("/")
    return result


def extract_tag(text: str, pattern: str) -> str | None:
    m = re.search(pattern, text, re.I | re.S)
    return html.unescape(re.sub(r"\s+", " ", m.group(1)).strip()) if m else None


def infer_metadata(site: Path, index_text: str) -> tuple[str, str]:
    title = extract_tag(index_text, r"<title[^>]*>(.*?)</title>")
    if not title or title.lower() in {"vite + react + ts", "vite + react", "react app", "my app"}:
        title = humanize(slugify(site.name))
    desc = None
    for pat in [
        r'<meta[^>]+name=["\']description["\'][^>]+content=["\'](.*?)["\']',
        r'<meta[^>]+content=["\'](.*?)["\'][^>]+name=["\']description["\']',
    ]:
        desc = extract_tag(index_text, pat)
        if desc:
            break
    if not desc or len(desc) < 35:
        desc = f"Explore {title}, a free online resource with practical information, tools, and clear explanations."
    return title[:65], desc[:160]


def replace_or_insert(text: str, regex: str, replacement: str, before: str = "</head>") -> tuple[str, bool]:
    if re.search(regex, text, re.I | re.S):
        new = re.sub(regex, replacement, text, count=1, flags=re.I | re.S)
        return new, new != text
    pos = text.lower().find(before.lower())
    if pos < 0:
        return text, False
    return text[:pos] + "  " + replacement + "\n" + text[pos:], True


def ensure_meta(index_text: str, title: str, desc: str, base_url: str) -> tuple[str, list[str]]:
    changed: list[str] = []
    safe_title = html.escape(title, quote=True)
    safe_desc = html.escape(desc, quote=True)
    safe_url = html.escape(base_url + "/", quote=True)

    operations = [
        (r"<title[^>]*>.*?</title>", f"<title>{safe_title}</title>", "title"),
        (r'<meta[^>]+name=["\']description["\'][^>]*>', f'<meta name="description" content="{safe_desc}">', "description"),
        (r'<meta[^>]+name=["\']viewport["\'][^>]*>', '<meta name="viewport" content="width=device-width, initial-scale=1">', "viewport"),
        (r'<link[^>]+rel=["\']canonical["\'][^>]*>', f'<link rel="canonical" href="{safe_url}">', "canonical"),
        (r'<meta[^>]+property=["\']og:title["\'][^>]*>', f'<meta property="og:title" content="{safe_title}">', "og:title"),
        (r'<meta[^>]+property=["\']og:description["\'][^>]*>', f'<meta property="og:description" content="{safe_desc}">', "og:description"),
        (r'<meta[^>]+property=["\']og:type["\'][^>]*>', '<meta property="og:type" content="website">', "og:type"),
        (r'<meta[^>]+property=["\']og:url["\'][^>]*>', f'<meta property="og:url" content="{safe_url}">', "og:url"),
        (r'<meta[^>]+name=["\']twitter:card["\'][^>]*>', '<meta name="twitter:card" content="summary">', "twitter:card"),
        (r'<meta[^>]+name=["\']twitter:title["\'][^>]*>', f'<meta name="twitter:title" content="{safe_title}">', "twitter:title"),
        (r'<meta[^>]+name=["\']twitter:description["\'][^>]*>', f'<meta name="twitter:description" content="{safe_desc}">', "twitter:description"),
        (r'<link[^>]+rel=["\'](?:icon|shortcut icon)["\'][^>]*>', '<link rel="icon" type="image/svg+xml" href="/favicon.svg">', "favicon-link"),
    ]
    text = index_text
    for regex, repl, label in operations:
        text2, did = replace_or_insert(text, regex, repl)
        if did:
            changed.append(label)
        text = text2

    schema = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": title,
        "url": base_url + "/",
        "description": desc,
    }
    schema_tag = '<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False) + "</script>"
    schema_regex = r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>.*?</script>'
    if not re.search(schema_regex, text, re.I | re.S):
        text2, did = replace_or_insert(text, r"(?!)", schema_tag)
        if did:
            changed.append("schema")
        text = text2
    return text, changed


def write_if_changed(path: Path, content: str, apply: bool) -> bool:
    old = path.read_text(encoding="utf-8", errors="replace") if path.exists() else None
    if old == content:
        return False
    if apply:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
    return True


def favicon_svg(title: str) -> str:
    initials = "".join(w[0] for w in title.split()[:2]).upper() or "S"
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="{html.escape(title)}">
<rect width="64" height="64" rx="14" fill="#111827"/>
<text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="white">{html.escape(initials)}</text>
</svg>\n'''


def page_template(title: str, site_title: str, body: str, base_url: str) -> str:
    full_title = f"{title} | {site_title}"
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(full_title)}</title>
  <meta name="description" content="{html.escape(title + ' information for ' + site_title)}">
  <link rel="canonical" href="{html.escape(base_url + '/' + slugify(title) + '.html')}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <style>body{{font-family:system-ui,sans-serif;line-height:1.65;max-width:760px;margin:0 auto;padding:32px 20px;color:#172033}}a{{color:#0759c7}}nav{{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:32px}}footer{{margin-top:48px;padding-top:20px;border-top:1px solid #ddd}}</style>
</head>
<body>
<nav><a href="/">Home</a><a href="/about.html">About</a><a href="/contact.html">Contact</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></nav>
<main><h1>{html.escape(title)}</h1>{body}</main>
<footer><small>&copy; {datetime.now().year} {html.escape(site_title)}.</small></footer>
</body>
</html>\n'''


def legal_body(filename: str, site_title: str, contact_email: str) -> str:
    email = html.escape(contact_email)
    site = html.escape(site_title)
    updated = datetime.now(timezone.utc).date().isoformat()
    bodies = {
        "about.html": f"<p>{site} provides free online information and tools intended to help visitors understand the topics covered by this website.</p><p>Content is reviewed for clarity, but users should verify important decisions with appropriate official or professional sources.</p>",
        "contact.html": f'<p>Questions, corrections, and feedback are welcome.</p><p>Email: <a href="mailto:{email}">{email}</a></p>',
        "privacy.html": f"<p>Last updated: {updated}</p><p>{site} may receive standard technical information such as browser type, device type, IP-derived region, and pages visited through hosting, security, analytics, or advertising services.</p><p>Do not submit sensitive personal information through this website. Third-party services may use cookies according to their own policies.</p><p>Privacy questions may be sent to <a href=\"mailto:{email}\">{email}</a>.</p>",
        "terms.html": f"<p>Last updated: {updated}</p><p>By using {site}, you agree to use the website lawfully and at your own discretion. The website is provided on an as-is basis without a guarantee that every result is complete, current, or suitable for a specific purpose.</p><p>You remain responsible for decisions made using information from this website.</p>",
        "cookies.html": f"<p>Last updated: {updated}</p><p>{site} may use essential cookies and may use analytics or advertising cookies when those services are enabled. Browser settings can be used to limit or delete cookies.</p>",
        "disclaimer.html": f"<p>Information and calculations on {site} are for general informational purposes only. They are not a substitute for legal, financial, medical, engineering, safety, tax, or other professional advice.</p><p>Verify important information with qualified professionals or official sources before acting.</p>",
    }
    return bodies[filename]


def add_footer_to_static(index_text: str) -> tuple[str, bool]:
    if re.search(r'href=["\']/(?:about|privacy|terms)\.html', index_text, re.I):
        return index_text, False
    footer = '''<footer class="seo-legal-footer" style="padding:24px;text-align:center;font:14px system-ui,sans-serif">
  <a href="/about.html">About</a> · <a href="/contact.html">Contact</a> · <a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a> · <a href="/cookies.html">Cookies</a> · <a href="/disclaimer.html">Disclaimer</a>
</footer>'''
    pos = index_text.lower().rfind("</body>")
    if pos < 0:
        return index_text, False
    return index_text[:pos] + footer + "\n" + index_text[pos:], True


def run_build(site: Path) -> tuple[bool, str]:
    if not (site / "package.json").exists():
        return True, "static"
    if not (site / "node_modules").exists():
        return False, "node_modules missing; build skipped"
    proc = subprocess.run(["npm", "run", "build"], cwd=site, capture_output=True, text=True)
    if proc.returncode == 0:
        return True, "build passed"
    tail = (proc.stdout + "\n" + proc.stderr)[-1200:].replace("\n", " ")
    return False, "build failed: " + tail


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("repo", nargs="?", default=".", help="Repository root")
    ap.add_argument("--apply", action="store_true", help="Write changes (default: dry run)")
    ap.add_argument("--contact-email", help="Required with --apply when generating legal pages")
    ap.add_argument("--domain-map", type=Path, help="CSV columns: site,domain")
    ap.add_argument("--no-legal-pages", action="store_true")
    ap.add_argument("--no-static-footer", action="store_true")
    ap.add_argument("--build", action="store_true", help="Run npm build only where node_modules already exists")
    args = ap.parse_args()

    root = Path(args.repo).expanduser().resolve()
    if not root.is_dir():
        print(f"ERROR: repository not found: {root}", file=sys.stderr)
        return 2
    if args.apply and not args.no_legal_pages and not args.contact_email:
        print("ERROR: --contact-email is required with --apply unless --no-legal-pages is used.", file=sys.stderr)
        return 2

    domain_map = load_domain_map(args.domain_map)
    projects = find_projects(root)
    if not projects:
        print("No deployable projects found.")
        return 1

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    if args.apply:
        backup = root.parent / f"{root.name}-before-seo-{stamp}"
        shutil.copytree(root, backup, ignore=shutil.ignore_patterns(".git", "node_modules", "dist", "build", ".wrangler"))
        print(f"Backup created: {backup}")

    results: list[Result] = []
    for site in projects:
        index = site / "index.html"
        if not index.exists():
            results.append(Result(site.name, "unknown", "", "", "index.html missing", "SKIP"))
            continue
        kind = "node" if (site / "package.json").exists() else "static"
        asset_dir = site / "public" if kind == "node" else site
        original = index.read_text(encoding="utf-8", errors="replace")
        title, desc = infer_metadata(site, original)
        base_url = domain_map.get(site.name, f"https://{slugify(site.name)}.pages.dev")
        parsed = urlparse(base_url)
        if not parsed.scheme or not parsed.netloc:
            results.append(Result(site.name, kind, base_url, "", "invalid base URL", "ERROR"))
            continue

        updated, changes = ensure_meta(original, title, desc, base_url)
        if kind == "static" and not args.no_static_footer:
            updated, footer_changed = add_footer_to_static(updated)
            if footer_changed:
                changes.append("legal-footer")
        if write_if_changed(index, updated, args.apply):
            changes.append("index.html")

        files_changed: list[str] = []
        robots = f"User-agent: *\nAllow: /\n\nSitemap: {base_url}/sitemap.xml\n"
        if write_if_changed(asset_dir / "robots.txt", robots, args.apply):
            files_changed.append("robots.txt")

        sitemap_paths = ["/"]
        if not args.no_legal_pages:
            sitemap_paths.extend("/" + x for x in LEGAL_FILES)
        sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
            f"  <url><loc>{html.escape(base_url + p)}</loc></url>\n" for p in sitemap_paths
        ) + "</urlset>\n"
        if write_if_changed(asset_dir / "sitemap.xml", sitemap, args.apply):
            files_changed.append("sitemap.xml")
        if write_if_changed(asset_dir / "favicon.svg", favicon_svg(title), args.apply):
            files_changed.append("favicon.svg")

        not_found = page_template("Page Not Found", title, '<p>The requested page could not be found.</p><p><a href="/">Return to the homepage</a>.</p>', base_url)
        if write_if_changed(asset_dir / "404.html", not_found, args.apply):
            files_changed.append("404.html")

        if not args.no_legal_pages:
            for filename, heading in LEGAL_FILES.items():
                page = page_template(heading, title, legal_body(filename, title, args.contact_email or ""), base_url)
                if write_if_changed(asset_dir / filename, page, args.apply):
                    files_changed.append(filename)

        warnings: list[str] = []
        if kind == "node":
            warnings.append("SPA route-level titles/canonicals are not automatically fixed")
            warnings.append("legal pages are static public files; add app navigation if needed")
        if args.build:
            ok, msg = run_build(site)
            if not ok:
                warnings.append(msg)
            else:
                warnings.append(msg)
        all_changes = sorted(set(changes + files_changed))
        results.append(Result(site.name, kind, base_url, ";".join(all_changes), ";".join(warnings), "UPDATED" if all_changes else "UNCHANGED"))
        print(f"[{results[-1].status}] {site.name}: {', '.join(all_changes) or 'nothing'}")

    report = root / "seo-update-report.csv"
    if args.apply:
        with report.open("w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=list(asdict(results[0]).keys()))
            writer.writeheader()
            writer.writerows(asdict(r) for r in results)
        print(f"Report: {report}")
    else:
        print("\nDRY RUN ONLY. Re-run with --apply to write changes.")
    print("\nNot automated: unique metadata for every dynamic route, content quality, button/form behavior, dark mode, broken-link validation, HTTP status checks, schema validation, Lighthouse 90+, or Search Console submission.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
