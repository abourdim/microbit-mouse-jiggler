#!/usr/bin/env python3
"""Convert all .md files in the project to styled standalone HTML."""
import markdown
from pathlib import Path

CSS = """
:root {
    --bg: #ffffff;
    --fg: #1f2328;
    --muted: #59636e;
    --border: #d1d9e0;
    --code-bg: #f6f8fa;
    --accent: #0969da;
    --accent-bg: #ddf4ff;
}
@media (prefers-color-scheme: dark) {
    :root {
        --bg: #0d1117;
        --fg: #e6edf3;
        --muted: #9198a1;
        --border: #30363d;
        --code-bg: #161b22;
        --accent: #4493f8;
        --accent-bg: #132236;
    }
}
* { box-sizing: border-box; }
body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans",
                 Helvetica, Arial, sans-serif;
    max-width: 820px;
    margin: 0 auto;
    padding: 2.5rem 1.5rem 6rem;
    background: var(--bg);
    color: var(--fg);
    line-height: 1.6;
    font-size: 16px;
}
h1, h2, h3, h4 {
    border-bottom: 1px solid var(--border);
    padding-bottom: .3em;
    margin-top: 2em;
    line-height: 1.25;
}
h1 { font-size: 2em; margin-top: 0; }
h2 { font-size: 1.5em; }
h3 { font-size: 1.2em; border-bottom: none; }
h4 { font-size: 1em; border-bottom: none; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
code {
    background: var(--code-bg);
    padding: .2em .4em;
    border-radius: 6px;
    font-size: 85%;
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas,
                 "Liberation Mono", monospace;
}
pre {
    background: var(--code-bg);
    padding: 1rem;
    border-radius: 6px;
    overflow-x: auto;
    font-size: 85%;
    line-height: 1.45;
}
pre code { background: transparent; padding: 0; font-size: 100%; }
table {
    border-collapse: collapse;
    margin: 1em 0;
    display: block;
    overflow-x: auto;
}
th, td {
    border: 1px solid var(--border);
    padding: .5em .75em;
    text-align: left;
}
th { background: var(--code-bg); font-weight: 600; }
blockquote {
    border-left: .3em solid var(--border);
    color: var(--muted);
    margin: 1em 0;
    padding: .3em 1em;
}
hr { border: none; border-top: 1px solid var(--border); margin: 2em 0; }
ul, ol { padding-left: 2em; }
li + li { margin-top: .2em; }
.nav {
    font-size: 14px;
    color: var(--muted);
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border);
}
.nav a { margin-right: 1rem; }
"""

NAV_FILES = [
    ("README.html", "README"),
    ("USER_GUIDE.html", "User Guide"),
    ("PUSH.html", "Push"),
    ("CHANGELOG.html", "Changelog"),
]

def build_nav(current):
    links = []
    for href, label in NAV_FILES:
        if href == current:
            links.append(f'<strong>{label}</strong>')
        else:
            links.append(f'<a href="{href}">{label}</a>')
    return '<div class="nav">' + " · ".join(links) + '</div>'

def convert(md_path: Path, out_path: Path):
    text = md_path.read_text(encoding="utf-8")
    html_body = markdown.markdown(
        text,
        extensions=["tables", "fenced_code", "toc", "sane_lists"],
    )
    # Rewrite .md links to .html so cross-document links work
    for name, _ in NAV_FILES:
        md_name = name.replace(".html", ".md")
        html_body = html_body.replace(f'href="{md_name}"', f'href="{name}"')
    title = md_path.stem.replace("_", " ").title()
    nav = build_nav(out_path.name)
    full = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — micro:bit Mouse Jiggler</title>
<style>{CSS}</style>
</head>
<body>
{nav}
{html_body}
</body>
</html>
"""
    out_path.write_text(full, encoding="utf-8")
    print(f"  {md_path.name} -> {out_path.name}")

def main():
    root = Path(__file__).resolve().parent.parent
    print(f"Converting markdown to HTML in {root}:")
    for md in sorted(root.glob("*.md")):
        html = md.with_suffix(".html")
        convert(md, html)
    print("Done.")

if __name__ == "__main__":
    main()
