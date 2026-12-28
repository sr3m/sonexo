"""Build the Inside Sonexo print edition from the matching EPUB.

    python3 -m pip install playwright pymupdf
    python3 -m playwright install chromium
    python3 print.py input.epub output.pdf

Set CHROMIUM_PATH to use an existing Chromium installation.
"""
import argparse
import base64
import html
import mimetypes
import os
import posixpath
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET
from zipfile import ZipFile

import pymupdf
from playwright.sync_api import sync_playwright

TITLE = "Inside Sonexo"
DECK = "Learn web development by building a music map, one feature at a time."


def path_in_book(parent, link):
    return posixpath.normpath(posixpath.join(posixpath.dirname(parent), unquote(link)))


def anchor(path):
    return "book-" + re.sub("[^a-zA-Z0-9_-]", "-", path)


def body(archive, path, cover):
    """Flatten each XHTML document into a section with document-local IDs."""
    root = ET.fromstring(archive.read(path)).find("{*}body")
    root.tag = "article"
    key = anchor(path)
    for node in root.iter():
        node.tag = node.tag.split("}")[-1]
        for attr in list(node.attrib):
            if attr.startswith("{"):
                del node.attrib[attr]
        if "id" in node.attrib:
            node.set("id", key + "-" + node.get("id"))
        if node.tag == "a" and not node.get("href", "").startswith(("https:", "http:")):
            link = urlsplit(node.get("href", ""))
            if not link.scheme and not link.netloc:
                target = path_in_book(path, link.path) if link.path else path
                fragment = "-" + unquote(link.fragment) if link.fragment else ""
                node.set("href", "#" + anchor(target) + fragment)
        if node.tag == "img":
            name = path_in_book(path, node.get("src"))
            if cover and root.get("class") == "front":
                content, name = cover.read_bytes(), cover.name
            else:
                content = archive.read(name)
            mime = mimetypes.guess_type(name)[0]
            node.set("src", f"data:{mime};base64," + base64.b64encode(content).decode())
        if node.get("class") == "deck":
            node.text = DECK
        if node.tag == "pre":
            lines = "".join(node.itertext()).splitlines()
            if sum(1 + len(line) // 80 for line in lines) < 18:
                node.set("class", "short")
    # Put navigation beside the chapter number. A trailing navigation block
    # could otherwise consume a new page by itself in the print edition.
    if root.get("class") not in ("title", "front", "contents"):
        eyebrow = root.find('.//p[@class="eyebrow"]')
        footer = root.find('.//p[@class="browse"]')
        if eyebrow is not None and footer is not None:
            nav = ET.SubElement(eyebrow, "span")
            for link in footer.findall("a")[:2]:
                link.tail = None
                nav.append(link)
    root.set("id", key)
    return root


def toc(root):
    """Keep the complete chapter list. Subsections appear in PDF bookmarks."""
    nav = root.find("nav")
    index = ET.Element("article", {"class": "contents", "id": root.get("id")})
    ET.SubElement(index, "p", {"class": "eyebrow"}).text = "Reading guide"
    ET.SubElement(index, "h1").text = "Contents"
    for part in nav.findall("ol/li"):
        group = None
        for n, link in enumerate(part.findall("ol/li/a")):
            if n % 8 == 0:
                group = ET.SubElement(index, "div", {"class": "group"})
                heading = part.findtext("span", "Chapters")
                ET.SubElement(group, "p").text = heading + ("  ·  continued" if n else "")
            entry = ET.SubElement(group, "a", {"href": link.get("href")})
            number, _, title = "".join(link.itertext()).partition(" · ")
            ET.SubElement(entry, "b").text = number if title else "•"
            ET.SubElement(entry, "span").text = title or number
            ET.SubElement(entry, "strong").text = "000"
    return index


def document(source, cover):
    css = Path(__file__).with_name("print.css").read_text(encoding="utf-8")
    pages = []
    with ZipFile(source) as archive:
        xml = ET.fromstring(archive.read("META-INF/container.xml"))
        package = xml.find(".//{*}rootfile").get("full-path")
        opf = ET.fromstring(archive.read(package))
        manifest = {e.get("id"): path_in_book(package, e.get("href"))
                    for e in opf.find("{*}manifest")}
        for el in opf.find("{*}spine"):
            path = manifest[el.get("idref")]
            article = body(archive, path, cover)
            if article.get("class") == "contents":
                article = toc(article)
            pages.append(ET.tostring(article, encoding="unicode", method="html"))
    return (f'<!doctype html><html lang="en"><meta charset="utf-8">'
            f'<title>{html.escape(TITLE)}</title><style>{css}</style><body>'
            + "".join(pages) + "</body></html>")


def render(source, output, cover=None):
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),
                                    args=["--disable-gpu"])
        page = browser.new_page()
        page.route("**/*", lambda route: route.abort())
        page.emulate_media(media="print")
        page.set_content(document(source, cover))
        page.evaluate("document.fonts.ready")
        missing = page.evaluate("""() => Array.from(document.links)
          .filter(a => a.getAttribute('href').startsWith('#') &&
            !document.getElementById(decodeURIComponent(a.hash.slice(1))))
          .map(a => a.getAttribute('href'))""")
        if missing:
            raise ValueError(f"Missing internal links: {missing[:5]}")
        options = dict(print_background=True, prefer_css_page_size=True, outline=True, tagged=True)
        # The fixed-width page column keeps both render passes identically paginated.
        with pymupdf.open(stream=page.pdf(**options), filetype="pdf") as draft:
            names = draft.resolve_names()
            chapters = page.eval_on_selector_all(".group a", "links => links.map(a => a.hash.slice(1))")
            numbers = [names[name]["page"] + 1 for name in chapters]
            total = len(draft)
        page.eval_on_selector_all(".group strong",
                                  "(els, ns) => els.forEach((e,i) => e.textContent = ns[i])", numbers)
        headings = page.eval_on_selector_all("h1,h2,h3,h4,h5,h6",
                                             "els => els.map(e => e.textContent.trim())")
        final = page.pdf(**options)
        browser.close()
    with pymupdf.open(stream=final, filetype="pdf") as pdf:
        if len(pdf) != total or not pdf.get_toc():
            raise ValueError("Check pagination and the PDF outline.")
        names = pdf.resolve_names()
        if numbers != [names[name]["page"] + 1 for name in chapters]:
            raise ValueError("Contents page numbers changed.")
        print(f"{len(pdf)} pages, {len(chapters)} chapter entries, {len(pdf.get_toc())} bookmarks")
        # Line wrapping in Chrome can remove spaces from bookmark titles.
        outline = pdf.get_toc()
        if len(outline) == len(headings):
            for i, (_, label, _) in enumerate(outline):
                if label != headings[i]:
                    pdf.set_toc_item(i, title=headings[i])
        metadata = pdf.metadata
        metadata.update(title=TITLE, author="Sonexo", subject=DECK)
        pdf.set_metadata(metadata)
        output.write_bytes(pdf.tobytes(deflate=True))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Create the PDF edition of Inside Sonexo.")
    parser.add_argument("epub", type=Path)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--cover", type=Path, help="Preview alternative cover artwork")
    args = parser.parse_args()
    render(args.epub, args.pdf, args.cover)
