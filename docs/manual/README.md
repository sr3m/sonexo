# Publishing Inside Sonexo

[Read the course](../README.md) · [Run the exercises](examples/) · [Open the source index](Code-index.md)

## One master cover for every edition

Use [cover.jpg](cover.jpg) unchanged in the Markdown, EPUB and PDF. It contains the Sonexo header mark, wordmark and the map with the player from [the project's interface capture](../visuals/mapa.webp). [cover.html](cover.html) records the original composition using the header asset emitted by `npm run build`. The master has no edition labels. Keep the version, source commit and date on the interior title page. The EPUB builder checks the master cover against the fingerprint stored in `edition.json`. The PDF takes its cover directly from the EPUB.

## Update the course

1. Edit [the Markdown](../README.md). Each chapter starts with a `chapter` HTML comment, a unique reading label, a section type and a group name. Keep chapters in reading order. Level-two headings begin chapters and level-three headings become their navigation entries.
2. Update the contents links and [code index](Code-index.md) when the structure changes. The index is separate on GitHub to keep the main README within the preview size. The offline books include it in full.
3. Verify the cited paths and line numbers against the documented revision before changing any source links. Keep the source version in `edition.json` consistent with the examples. For a new edition, update the identifier, date and UTC modification time.
4. Update the matching files under `examples`. Run their tests and the course's browser exercises, including a narrow viewport. Keep the keyboard patch separate from the production source.

## Rebuild the reading formats

Start at the repository root with Python 3.12 and Pandoc 3.1 or later available. A virtual environment outside the repository avoids adding local packages to the project.

```sh
python3 -m venv "$HOME/.venvs/sonexo-manual"
. "$HOME/.venvs/sonexo-manual/bin/activate"
python -m pip install lxml playwright pymupdf
python -m playwright install chromium
python docs/manual/build.py
python docs/manual/print.py docs/Sonexo-Manual.epub docs/Sonexo-Manual.pdf
python docs/manual/package_examples.py
```

The scripts write the EPUB, PDF and exercise ZIP into `docs`. If Chromium is already installed, the PDF builder also accepts `CHROMIUM_PATH`. The print layout uses Inter when available. Confirm page numbers in the printed contents, open at least one chapter and one source link in each format, and check that every code sample wraps. The application build and these documentation tools run independently.
