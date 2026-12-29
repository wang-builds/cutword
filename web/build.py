"""Build the standalone offline page without network access or third-party packages."""
from pathlib import Path

web = Path(__file__).resolve().parent
root = web.parent
read = lambda filename: (web / filename).read_text(encoding="utf-8")
scripts = ("engine.js", "caption-help.js", "exports.js", "bundle.js", "ferry.js", "share.js", "app.js", "files.js")
code = "\n;\n".join(map(read, scripts))
assert "</script" not in code.lower()
page = read("page.html")
for marker, value in (("/* CSS */", read("style.css")), ("<!-- SCENE -->", read("scene.svg")),
                      ("/* JS */", code)):
    assert page.count(marker) == 1
    page = page.replace(marker, value)
license_text = read("../LICENSE")
page = page.replace("</head>", f"<!--\n{license_text}-->\n</head>", 1)
target = root / "docs" / "index.html"
target.parent.mkdir(exist_ok=True)
target.write_text(page, encoding="utf-8")
print(f"docs/index.html: {target.stat().st_size} bytes")

# A separately downloadable editor for people who already have a cut list.
sync = read("retime.html")
sync_js = "\n;\n".join(map(read, ("engine.js", "caption-help.js", "exports.js", "bundle.js", "ferry.js",
                                 "retime.js", "share.js", "retime-ui.js")))
assert "</script" not in sync_js.lower()
for marker, value in (("/* CSS */", read("retime.css")), ("/* JS */", sync_js)):
    assert sync.count(marker) == 1
    sync = sync.replace(marker, value)
sync = sync.replace("</head>", f"<!--\n{license_text}-->\n</head>", 1)
target = root / "docs" / "sync.html"
target.write_text(sync, encoding="utf-8")
print(f"docs/sync.html: {target.stat().st_size} bytes")
