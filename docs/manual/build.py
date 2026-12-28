"""Build Inside Sonexo from docs/README.md, the code index and shared cover."""
from html import escape as esc
from pathlib import Path as P
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
import collections
import hashlib
import json
import re
import subprocess

from lxml import etree as E, html as H

w = P(__file__).resolve().parent
out = w.parent / 'Sonexo-Manual.epub'
edition = json.loads((w / 'edition.json').read_text(encoding='utf8'))
uid = edition['identifier']
ns = "http://www.w3.org/1999/xhtml"
title = 'Inside Sonexo — Learn web development with the music map'
if hashlib.sha256((w / 'cover.jpg').read_bytes()).hexdigest() != edition['cover_sha256']:
    raise ValueError("The master cover changed. Restore manual/cover.jpg before building.")

# Section markers preserve the published chapter labels and reading order.
source = (w.parent / 'README.md').read_text(encoding='utf8')
if 'src="manual/cover.jpg"' not in source:
    raise ValueError("The Markdown must reference the master cover.")
sections = source.split('<!-- chapter ')[1:]
chap = []
for i, chunk in enumerate(sections, 1):
    data, content = chunk.split(' -->', 1)
    num, kind, part = data.split(' | ')
    header, body = content.strip().split('\n', 1)
    if not header.startswith('## '):
        raise ValueError(f'Missing heading in {num}')
    if i == len(sections):
        body = body.split('\n## Code index\n', 1)[0]
    body = re.sub(r'^###', '##', body, flags=re.M)
    body = body.replace('](manual/slots.png)', '](slots.png)')
    chap.append(dict(num=num, kind=kind, part=part, title=header[3:],
                     name=f'chapter{i:02}.xhtml', body=body.strip()))
index_file = f'chapter{len(chap)+1:02}.xhtml'
reference_file = next(c['name'] for c in chap if c['num'] == 'R01')
index_body = (w / 'Code-index.md').read_text(encoding='utf8').split('# Code index\n', 1)[1]
chap.append(dict(num='Index', kind='index', part='Source directory', title='Code index',
                 name=index_file, body=index_body.strip()))
if len({c['num'] for c in chap}) != len(chap):
    raise ValueError('Chapter labels must be unique.')


def doc(t, b, cl='', typ='bodymatter'):
    string = '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="' + ns + '" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en"><head><meta charset="utf-8"/><title>' + esc(t) + '</title><link href="book.css" rel="stylesheet" type="text/css"/></head><body class="' + cl + '" epub:type="' + typ + '">' + b + '</body></html>'
    E.fromstring(string.encode())
    return string


def text(node):
    return ''.join(node.itertext()).strip()


def fragment(c):
    res = subprocess.run(['pandoc', '-f', 'gfm-autolink_bare_uris', '-t', 'html5', '--wrap=none', '--no-highlight'], input=('# ' + c['title'] + '\n\n' + c['body']).encode(), stdout=subprocess.PIPE, check=True)
    h = H.fragment_fromstring(res.stdout.decode(), create_parent='div')
    return h


def tag(e, n):
    return E.SubElement(e, n)


def xhtml(n):
    return E.tostring(n, encoding='unicode', method='xml')


def cell_to(el, cell):
    el.text = cell.text
    for z in list(cell):
        el.append(z)
X = {}
X['cover.xhtml'] = doc('Cover', '<img src="cover.jpg" alt="Inside Sonexo. Learn web development by building a music map, one feature at a time."/>', 'front', 'cover')
X['title.xhtml'] = doc(title, f'''<section epub:type="titlepage" class="titleblock">\n<p class="eyebrow">Sonexo &#160; / &#160; Technical manual</p>\n<h1>Inside Sonexo</h1><p class="deck">Learn web development by building a music map, one feature at a time.</p><p><strong>Workshop edition</strong><br/>{edition['date']}<br/>Version {edition['version']} · Revision {edition['revision'][:7]}</p>\n<p class="browse"><a href="chapter01.xhtml">Start the course</a><br/><a href="contents.xhtml">Browse the contents</a><br/><a href="{reference_file}">Open the field reference</a><br/><a href="{index_file}">Find a source file</a></p></section>''', 'title', 'frontmatter')

# Collect anchors before rewriting cross-chapter links.
ids = {}
doms = []
groups = collections.OrderedDict()
for i, c in enumerate(chap):
    dom = fragment(c)
    doms.append(dom)
    groups.setdefault(c['part'], []).append(i)
    for n in dom.xpath('//*[@id]'):
        ids.setdefault(n.get('id'), c['name'])
    c['sections'] = [(text(n), n.get('id')) for n in dom.findall('h2')]
for i, (c, h) in enumerate(zip(chap, doms)):
    head = h.find('h1')
    k = E.Element('p', {'class': 'eyebrow'})
    k.text = c['num'] + '   /   ' + c['part']
    h.insert(0, k)
    if len(h) > 2 and h[2].tag == 'p' and (len(text(h[2])) > 90):
        h[2].set('class', 'intro')
    for a in h.findall('.//a'):
        href = a.get('href')
        if href.startswith('#'):
            dest = ids.get(href[1:])
            assert dest, (href, c['title'])
            a.set('href', dest + href)
        elif 'github.com' in href and '#L' in href and (c['kind'] != 'index'):
            a.set('class', 'source')
    for e in h.xpath('.//p'):
        if len(e) and e[0].tag == 'strong' and ((e.text or '').strip() == '') and re.match('Exercise|Answer|Boundary|Check your understanding|A common trap|Breakpoint|Diagnostic|Recovery check|Why a breakpoint|Device check|Change one variable|Change exercise|Try it', text(e[0])):
            e.set('class', 'callout')
        if c['kind'] == 'index' and len(e.findall('a')):
            e.set('class', 'links')
    for im in h.findall('.//img'):
        assert im.get('src') == 'slots.png'
        im.getparent().set('class', 'figure')
        im.set('alt', 'Six initial slots around (195, 225). At y = 225, the left slot moves from x = 57 to x = 69.42. The coordinate origin is at the top left.')
    for el in h.xpath('.//pre//code'):
        if el.get('class', '').startswith('language-'):
            del el.attrib['class']

    # Keep wide tables readable by labeling each value in its own row.
    for table in h.xpath('.//table'):
        cols = table.xpath('./thead/tr/th')
        headnames = [text(e) for e in cols]
        for el in cols:
            el.set('scope', 'col')
        if len(cols) > 4 or (len(cols) >= 3 and (max(map(len, headnames)) > 20 or max((len(text(el)) for el in table.findall('.//td'))) > 42)):
            block = E.Element('div')
            for row in table.xpath('./tbody/tr'):
                line = E.SubElement(block, 'div', {'class': 'datum'})
                for j, td in enumerate(row.findall('td')):
                    p = E.SubElement(line, 'p')
                    if j == 0:
                        p.set('class', 'rowname')
                        if headnames[0] == 'HTTP':
                            p.text = 'HTTP ' + text(td)
                        else:
                            cell_to(p, td)
                    else:
                        strong = tag(p, 'strong')
                        strong.text = headnames[j] + '  ·  '
                        span = tag(p, 'span')
                        cell_to(span, td)
            table.getparent().replace(table, block)
    for e in h.xpath('.//td|.//th'):
        if 'align' in e.attrib:
            e.set('style', 'text-align:' + e.attrib.pop('align'))
    if c['kind'] == 'index':
        sub = E.Element('p', {'class': 'links'})
        for name, eid in c['sections']:
            a = tag(sub, 'a')
            a.set('href', '#' + eid)
            a.text = name
            a.tail = '   ·   '
        sub[-1].tail = ''
        h.insert(3, sub)
    for e in h.xpath('.//del|.//s'):
        print('Review strikethrough', text(e)[:70])
    body = ''.join((xhtml(n) for n in h))
    foot = '<p class="browse"><a href="contents.xhtml">Contents</a>'
    if c['kind'] != 'index':
        foot += f' &#160; · &#160; <a href="{index_file}">Code index</a>'
    if i + 1 < len(chap):
        foot += '<br/><a href="' + chap[i + 1]['name'] + '">Next &#160;→&#160; ' + esc(chap[i + 1]['title']) + '</a>'
    foot += '</p>'
    X[c['name']] = doc(c['title'], '<section epub:type="chapter">' + body + foot + '</section>', c['kind'], 'backmatter' if c['kind'] in ('ref', 'index') else 'bodymatter')

# Offer both the EPUB 3 table of contents and a compatible NCX.
nav = '<nav epub:type="toc" id="toc"><h1>Contents</h1><ol>'
ncx = '<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="en"><head><meta name="dtb:uid" content="' + uid + '"/><meta name="dtb:depth" content="2"/><meta name="dtb:totalPageCount" content="0"/><meta name="dtb:maxPageNumber" content="0"/></head><docTitle><text>' + esc(title) + '</text></docTitle><navMap>'
k = 0


def point(t, url):
    global k
    k += 1
    return f'<navPoint id="p{k}" playOrder="{k}"><navLabel><text>{esc(t)}</text></navLabel><content src="{url}"/>'
for group, items in groups.items():
    nav += '<li><span>' + esc(group) + '</span><ol>'
    for i in items:
        c = chap[i]
        label = (c['num'] + ' · ' if c['kind'] != 'index' else '') + c['title']
        nav += '<li><a href="' + c['name'] + '">' + esc(label) + '</a>'
        ncx += point(label, c['name'])
        if c['sections']:
            nav += '<ol>'
            for label2, eid in c['sections']:
                url = c['name'] + '#' + eid
                nav += '<li><a href="' + url + '">' + esc(label2) + '</a></li>'
                ncx += point(label2, url) + '</navPoint>'
            nav += '</ol>'
        nav += '</li>'
        ncx += '</navPoint>'
    nav += '</ol></li>'
ncx += '</navMap></ncx>'
nav += f'</ol></nav><nav epub:type="landmarks" hidden="hidden"><h2>Landmarks</h2><ol><li><a epub:type="cover" href="cover.xhtml">Cover</a></li><li><a epub:type="titlepage" href="title.xhtml">Title page</a></li><li><a epub:type="toc" href="contents.xhtml">Contents</a></li><li><a epub:type="bodymatter" href="chapter01.xhtml">Start reading</a></li><li><a epub:type="index" href="{index_file}">Code index</a></li></ol></nav>'
X['contents.xhtml'] = doc('Contents', nav, 'contents', 'frontmatter')

# Reading order, package manifest and metadata.
spine = ['cover.xhtml', 'title.xhtml', 'contents.xhtml'] + [c['name'] for c in chap]
opf = '<?xml version="1.0" encoding="utf-8"?>\n<package version="3.0" xmlns="http://www.idpf.org/2007/opf" xml:lang="en" unique-identifier="pubid">\n<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">\n<dc:identifier id="pubid">' + uid + '</dc:identifier>\n<dc:title>' + title + '</dc:title><dc:language>en</dc:language><dc:creator>Sonexo</dc:creator>\n<dc:date>2026-12-28</dc:date><dc:subject>Software architecture</dc:subject>\n<dc:description>Trace one song through search, scoring, map geometry, playback, account storage and the iOS bridge. Includes reproducible exercises, a field reference and a source index at revision 34b544f.</dc:description>\n<dc:source>https://github.com/sr3m/sonexo/tree/34b544fbee7715351776eaca4b1c2310545c5908</dc:source>\n<meta property="dcterms:modified">2026-12-28T17:58:00Z</meta>\n<meta name="cover" content="coverimg"/>\n<meta property="schema:accessMode">textual</meta><meta property="schema:accessMode">visual</meta>\n<meta property="schema:accessModeSufficient">textual</meta>\n<meta property="schema:accessibilityFeature">alternativeText</meta><meta property="schema:accessibilityFeature">structuralNavigation</meta><meta property="schema:accessibilityFeature">tableOfContents</meta>\n<meta property="schema:accessibilityHazard">none</meta>\n</metadata><manifest>\n<item id="css" href="book.css" media-type="text/css"/>\n<item id="coverimg" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>\n<item id="slots" href="slots.png" media-type="image/png"/>\n<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>'
for f in spine:
    opf += '<item id="' + f.split('.')[0] + '" href="' + f + '" media-type="application/xhtml+xml"' + (' properties="nav"' if f == 'contents.xhtml' else '') + '/>'
opf += '</manifest><spine toc="ncx">' + ''.join(('<itemref idref="' + f.split('.')[0] + '"/>' for f in spine)) + '</spine></package>'

# EPUB requires the uncompressed mimetype entry first.
with ZipFile(out, 'w', compression=ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr('mimetype', 'application/epub+zip', compress_type=ZIP_STORED)
    z.writestr('META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="EPUB/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
    opf = opf.replace('2026-12-28T17:58:00Z', edition['modified']).replace('2026-12-28', edition['modified'][:10]).replace('34b544fbee7715351776eaca4b1c2310545c5908', edition['revision']).replace('revision 34b544f.', 'revision ' + edition['revision'][:7] + '.')
    z.writestr('EPUB/content.opf', opf)
    z.writestr('EPUB/toc.ncx', ncx)
    for f in spine:
        z.writestr('EPUB/' + f, X[f])
    for f, name in [('book.css', 'book.css'), ('cover.jpg', 'cover.jpg'), ('slots.png', 'slots.png')]:
        z.write(w / f, 'EPUB/' + name)
print(out, out.stat().st_size, 'bytes,', k, 'navigation entries')
