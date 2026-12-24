"""Build the standalone offline page without network access or third-party packages."""
from pathlib import Path

web = Path(__file__).resolve().parent
root = web.parent
read = lambda filename: (web / filename).read_text(encoding="utf-8")
scripts = ("engine.js", "exports.js", "bundle.js", "app.js", "files.js")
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
