"""Build the static site in ./site from the sources in ./src and ./docs.

    python tools/build_site.py

Outputs (all generated, all committed so the site deploys without a build step):
  site/index.html     landing page            <- src/landing.html
  site/app.html       the live tool            <- src/app.html, wrapped as a standalone page
  site/engine.js      generator, BIM, IFC      <- src/engine.js
  site/method.html    methodology              <- docs/method.md
  site/samples/       reference IFC and two DXF plots for the importer
  site/.nojekyll      lets GitHub Pages serve the folder as-is

Needs Node 18+ (to run the engine for the sample IFC) and: pip install markdown ezdxf
"""
import json, shutil, subprocess, pathlib
import markdown, ezdxf

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, DOCS, SITE = ROOT / "src", ROOT / "docs", ROOT / "site"
(SITE / "samples").mkdir(parents=True, exist_ok=True)

FAVICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' "
           "fill='%23c9463d'/%3E%3Cpath d='M9 26V12h5V8h5v4h4v14z' fill='%23fff'/%3E%3C/svg%3E")


def write(path, text):
    path.write_text(text, encoding="utf8", newline="\n")


# ---------------------------------------------------------------- landing + engine
shutil.copy(SRC / "landing.html", SITE / "index.html")
shutil.copy(SRC / "engine.js", SITE / "engine.js")

# ---------------------------------------------------------------- app.html
# src/app.html is written as a page body (title and style first, no <html>/<head>), the format the
# Claude artifact viewer expects. Here it is wrapped into a full standalone document with a site bar.
SITEBAR_CSS = """
[hidden]{display:none!important}
.sitebar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 16px;font:13px var(--f-body);
  padding:8px 16px;background:var(--panel);border-bottom:1px solid var(--line)}
.sitebar a{color:var(--accent);text-decoration:none;font-weight:600}
.sitebar span{color:var(--muted)}
"""
src = (SRC / "app.html").read_text(encoding="utf8")
head_end = src.index("</style>") + len("</style>")
head, body = src[:head_end], src[head_end:]
head = head.replace("</style>", SITEBAR_CSS + "</style>")
sitebar = ('<div class="sitebar"><a href="index.html">&larr; Product overview</a>'
           '<span>Live demo &middot; anonymised reference project &middot; nothing is uploaded, everything runs in your browser</span>'
           '<a href="method.html">How it works &rarr;</a></div>')
body = body.replace('<div class="wrap">', sitebar + '\n<div class="wrap">', 1)
write(SITE / "app.html",
      "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n"
      "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n"
      "<meta name=\"description\" content=\"Live demo: generate a compliant podium-and-tower scheme, cut its BIM model and export IFC.\">\n"
      f"<link rel=\"icon\" href=\"{FAVICON}\">\n" + head + "\n</head>\n<body>\n" + body + "\n</body>\n</html>\n")

# ---------------------------------------------------------------- method.html
md = markdown.Markdown(extensions=["tables", "fenced_code", "toc", "sane_lists"], extension_configs={"toc": {"toc_depth": "2"}})
html_body = md.convert((DOCS / "method.md").read_text(encoding="utf8"))
write(SITE / "method.html", f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Method · Tower Feasibility Engine</title>
<meta name="description" content="How the Tower Feasibility Engine was reverse-engineered from a completed feasibility study, and how it generates, scores and exports schemes.">
<link rel="icon" href="{FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Condensed:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>
:root{{--bg:#f4f5f3;--paper:#fff;--ink:#171c20;--muted:#59646a;--line:#d5dad7;--faint:#e9ecea;--accent:#2c4f86;--mark:#c9463d;
  --f-display:"IBM Plex Sans Condensed","Arial Narrow",Arial,sans-serif;--f-body:"IBM Plex Sans",system-ui,sans-serif;--f-mono:"IBM Plex Mono",ui-monospace,Consolas,monospace;color-scheme:light}}
@media (prefers-color-scheme: dark){{:root:not([data-theme="light"]){{--bg:#111518;--paper:#181d21;--ink:#e6ebe8;--muted:#9aa6ab;--line:#2f3a3d;--faint:#20272a;--accent:#8fb1e6;--mark:#ef8a7f;color-scheme:dark}}}}
:root[data-theme="dark"]{{--bg:#111518;--paper:#181d21;--ink:#e6ebe8;--muted:#9aa6ab;--line:#2f3a3d;--faint:#20272a;--accent:#8fb1e6;--mark:#ef8a7f;color-scheme:dark}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 var(--f-body)}}
a{{color:var(--accent)}}
.bar{{position:sticky;top:0;z-index:5;background:var(--paper);border-bottom:1px solid var(--line);padding:10px 24px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:14px}}
.bar a{{text-decoration:none;font-weight:600}}
.layout{{max-width:1180px;margin:0 auto;padding:32px 24px 80px;display:grid;grid-template-columns:240px minmax(0,1fr);gap:48px}}
@media (max-width:900px){{.layout{{grid-template-columns:minmax(0,1fr);padding-inline:16px}} nav.toc{{position:static!important;max-height:none!important}}}}
nav.toc{{position:sticky;top:64px;align-self:start;max-height:calc(100vh - 90px);overflow:auto;font-size:13.5px}}
nav.toc ul{{list-style:none;margin:0;padding:0}} nav.toc li{{margin:5px 0}} nav.toc ul ul{{display:none}}
nav.toc a{{color:var(--muted);text-decoration:none}} nav.toc a:hover{{color:var(--ink)}}
article{{min-width:0;max-width:78ch}}
h1,h2,h3{{font-family:var(--f-display);text-wrap:balance;line-height:1.15}}
h1{{font-size:clamp(32px,4.5vw,48px);margin:0 0 4px}}
h3:first-of-type{{color:var(--muted);font-family:var(--f-body);font-weight:500;font-size:18px}}
h2{{font-size:30px;margin:56px 0 12px;padding-top:12px;border-top:2px solid var(--mark)}}
h3{{font-size:21px;margin:32px 0 8px}}
table{{border-collapse:collapse;width:100%;font-size:14px;display:block;overflow-x:auto;margin:16px 0}}
th,td{{border-bottom:1px solid var(--faint);padding:7px 10px;text-align:left;vertical-align:top}}
th{{font:500 12px var(--f-mono);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);border-bottom:1px solid var(--line)}}
code{{font-family:var(--f-mono);font-size:.88em;background:var(--faint);padding:1px 5px;border-radius:4px}}
pre{{background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:14px 16px;overflow-x:auto;font-size:13px;line-height:1.5}}
pre code{{background:none;padding:0}}
hr{{border:0;border-top:1px solid var(--line);margin:40px 0}}
.intro{{background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:16px 20px;color:var(--muted);font-size:15px;margin-bottom:28px}}
</style>
</head>
<body>
<div class="bar"><a href="index.html">&larr; Product overview</a><a href="app.html">Open the live demo &rarr;</a></div>
<div class="layout">
<nav class="toc" aria-label="Contents"><p style="font:500 12px var(--f-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:0 0 8px">Contents</p>{md.toc}</nav>
<article>
<p class="intro">This is the working specification the engine was built from. It records what was observed in the reference study, what was inferred, and which rules were confirmed by the project team. Client and plot names are withheld.</p>
{html_body}
</article>
</div>
</body>
</html>
""")

# ---------------------------------------------------------------- samples
node = r"""
const fs=require('fs'),c={};require('vm').runInNewContext(fs.readFileSync(process.argv[1],'utf8'),c);const E=c.Engine;
const site=E.referenceSite(),p={...E.DEFAULTS},S=E.build(site,p),M=E.buildBIM(S,site);
const txt=E.writeIFC(M,{seed:E.hashStr(JSON.stringify(p)),org:'ONÈO Urbantech',author:'Tower Feasibility Engine',time:1791500000,
 project:'Reference project - G+29 commercial tower',siteName:'Reference plot, Ahmedabad',building:'Commercial tower',fileName:'reference_g29_tower.ifc',
 schemeProps:{PlotArea:+S.A.toFixed(2),FSI:+(S.FSI/S.A).toFixed(3),FSIArea:+S.FSI.toFixed(2),CarpetArea:+S.carpet.toFixed(2),Height:+S.H.toFixed(2),
  Floors:'G+'+(S.fl.length-1),Basements:S.park.nB,CarParksRequired:S.park.req,RefugeArea:+S.refuge.toFixed(2)}});
fs.writeFileSync(process.argv[2],txt);
console.log(JSON.stringify(site.pts));
"""
out = subprocess.run(["node", "-e", node, str(SRC / "engine.js"), str(SITE / "samples" / "reference_g29_tower.ifc")],
                     capture_output=True, text=True, check=True).stdout
ref_pts = json.loads(out.strip().splitlines()[-1])


def write_dxf(path, pts, label, roads):
    doc = ezdxf.new("R2010", setup=True)
    doc.header["$INSUNITS"] = 6  # metres
    for name, col in [("SITE_BOUNDARY", 1), ("ROAD", 8), ("TEXT", 7)]:
        doc.layers.add(name, color=col)
    msp = doc.modelspace()
    msp.add_lwpolyline(pts, close=True, dxfattribs={"layer": "SITE_BOUNDARY"})
    for a, b in roads:
        msp.add_line(a, b, dxfattribs={"layer": "ROAD"})
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    msp.add_text(label, height=2.5, dxfattribs={"layer": "TEXT"}).set_placement((cx - 20, cy))
    doc.saveas(path)


write_dxf(SITE / "samples" / "reference_plot.dxf", [tuple(p) for p in ref_pts], "REFERENCE PLOT 6753.00 SQ.M",
          [((92, -5), (92, 95)), ((-10, -4), (85, -14))])
write_dxf(SITE / "samples" / "demo_corner_plot.dxf", [(0, 0), (78, 0), (86, 48), (62, 76), (0, 68)], "DEMO CORNER PLOT",
          [((-5, -8), (90, -8)), ((-8, -5), (-8, 75))])

(SITE / ".nojekyll").write_text("", encoding="utf8")

for f in sorted(SITE.rglob("*")):
    if f.is_file():
        print(f"{f.relative_to(SITE)}  {f.stat().st_size / 1024:,.0f} KB")
