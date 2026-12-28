"""Bundle only the documented practice files. Skip local files and build output."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo

here = Path(__file__).resolve().parent
files = [
    "README.md", "trace.mjs", "trace-affinity.mjs", "replay.mjs", "count.mjs", "run-checks.sh",
    "browser/app.js", "browser/catalog.js", "browser/style.css", "browser/index.html",
    "http/app.mjs", "http/client.mjs", "http/handler.mjs", "http/index.html",
    "http/lab.test.mjs", "http/server.mjs", "http/sonexo.test.mjs", "http/support.mjs",
    "map/export.mjs", "map/frames.json", "map/index.html", "map/map.css", "map/map.js",
    "map/map.test.mjs", "map/state.mjs", "feature/search-jump.patch",
    "feature/search-jump.test.mjs", "feature/search-jump.browser.mjs",
]
output = here.parent / "Sonexo-Examples.zip"
with ZipFile(output, "w", compression=ZIP_DEFLATED) as archive:
    for name in files:
        data = (here / "examples" / name).read_bytes()
        info = ZipInfo("Sonexo-Examples/examples/" + name)
        archive.writestr(info, data, compress_type=ZIP_DEFLATED)
print(f"{output.name} · {len(files)} files")
