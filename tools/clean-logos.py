"""Sanitise the vendored logo SVGs in static/logos/ in place.

Keeps only drawing elements and attributes from an allowlist, drops anything else
(scripts, links, styles, event handlers, foreign content) and reports what it dropped,
so every published logo is plain vector artwork.
usage: python3 tools/clean-logos.py
"""
import pathlib, re, sys
import xml.etree.ElementTree as ET

SVG = 'http://www.w3.org/2000/svg'
TAGS = {'svg', 'title', 'g', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line',
        'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'mask'}
ATTRS = {'viewBox', 'd', 'fill', 'fill-rule', 'clip-rule', 'fill-opacity', 'opacity', 'transform',
         'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'points', 'x1', 'y1', 'x2', 'y2',
         'fx', 'fy', 'gradientUnits', 'gradientTransform', 'offset', 'stop-color', 'stop-opacity',
         'id', 'clip-path', 'mask', 'maskUnits', 'stroke', 'stroke-width', 'stroke-linecap',
         'stroke-linejoin', 'stroke-opacity', 'stroke-miterlimit'}
SAFE = re.compile(r'^[\w\s.,#%()+\-:/]*$')  # no quotes, angle brackets or semicolons

def clean(el, dropped):
    for child in list(el):
        tag = child.tag.split('}')[-1]
        if tag not in TAGS:
            dropped.append(f'<{tag}>'); el.remove(child); continue
        clean(child, dropped)
    for k in list(el.attrib):
        name = k.split('}')[-1]
        v = el.attrib[k]
        bad = name not in ATTRS or not SAFE.match(v) or ('url(' in v and not re.fullmatch(r'url\(#[\w\-]+\)', v.strip()))
        if bad:
            dropped.append(f'{name}="{v[:40]}"'); del el.attrib[k]
    if el.tag.split('}')[-1] == 'title' and el.text and not re.fullmatch(r'[\w .\-]+', el.text):
        dropped.append(f'title "{el.text}"'); el.text = ''

ET.register_namespace('', SVG)
root = pathlib.Path(__file__).resolve().parent.parent / 'static' / 'logos'
report = []
for f in sorted(root.glob('*.svg')):
    tree = ET.parse(f)
    dropped = []
    clean(tree.getroot(), dropped)
    tree.getroot().set('viewBox', tree.getroot().get('viewBox', '0 0 24 24'))
    tree.write(f, encoding='unicode', xml_declaration=False)
    title = tree.getroot().find(f'{{{SVG}}}title')
    tags = sorted({e.tag.split('}')[-1] for e in tree.iter()})
    report.append((f.name, title.text if title is not None else '-', ','.join(tags), dropped))
for name, title, tags, dropped in report:
    print(f'{name:28} {title:18} {tags}' + (f'  DROPPED {dropped}' if dropped else ''))
print(f'{len(report)} logos checked')
