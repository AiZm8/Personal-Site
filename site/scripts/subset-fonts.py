"""Make the small font files the site ships, and the seal favicon.

Needs:  pip install fonttools brotli
Usage:  python3 scripts/subset-fonts.py <folder of downloaded fonts> src/assets/fonts public/favicon.svg

The downloaded fonts can be .ttf or .woff2. Name them as in JOBS below.
"""
import pathlib
import sys

from fontTools import subset
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

src, out, favicon = (pathlib.Path(arg) for arg in sys.argv[1:4])
out.mkdir(parents=True, exist_ok=True)

# Every character the site's Latin text may use.
LATIN = ''.join(chr(c) for c in range(0x20, 0x7F)) + '’‘“”–—·…é×°•'
# Every Japanese character on the site. Add to this when a stop is renamed.
JAPANESE = ''.join(sorted(set('ホームプロジェクトプロフィール艾')))

# (source file, output file, axis limits or None to keep the font's axes as they are, characters)
JOBS = [
    ('anybody', 'anybody-subset.woff2', {'wdth': (75, 150), 'wght': (400, 900)}, LATIN),
    # Lora's file already holds only weight 400 to 700, which is what the site uses.
    # Leave it as it is: giving it limits makes the subsetter fail.
    ('lora', 'lora-subset.woff2', None, LATIN),
    ('zenmaru-500', 'zenmaru-500-subset.woff2', None, JAPANESE),
    ('zenmaru-900', 'zenmaru-900-subset.woff2', None, JAPANESE),
]

# Lora's licence reserves the name "Lora" for unmodified copies. A subset is a
# modified copy, so it carries another name inside the file. Nothing on screen changes.
RENAME = {'lora': ('Lora', 'Reading Serif')}

# Name records to keep: the copyright line (0), the font's names (1, 2, 4, 6) and the
# licence's description and address (13, 14). The licence does not allow the copyright
# line or the licence information to be removed from a copy.
NAME_IDS = [0, 1, 2, 4, 6, 13, 14]


def find(stem: str) -> pathlib.Path:
    for ext in ('.ttf', '.otf', '.woff2'):
        if (src / (stem + ext)).exists():
            return src / (stem + ext)
    sys.exit(f'Missing {stem}.ttf (or .otf, .woff2) in {src}')


def make(stem, name, limits, text):
    font = TTFont(find(stem))
    if limits:
        # Narrow each axis to the range the site uses, or pin it to one value.
        font = instancer.instantiateVariableFont(font, limits)
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'lnum', 'pnum', 'case', 'ss01']
    options.name_IDs = NAME_IDS
    options.notdef_outline = True
    options.desubroutinize = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    missing = [ch for ch in text if ord(ch) not in font.getBestCmap()]
    if missing:
        sys.exit(f'{stem} has no glyph for: {"".join(missing)}')
    if stem in RENAME:
        rename(font, *RENAME[stem])
    font.flavor = 'woff2'
    font.save(out / name)
    print(f'{name}: {(out / name).stat().st_size:,} bytes')


def rename(font, old, new):
    """Give the font another name. The copyright line keeps the old name, exactly as it was."""
    for record in font['name'].names:
        if record.nameID in (1, 4, 6):
            # A PostScript name (record 6) may not contain spaces.
            text = record.toUnicode().replace(old, new.replace(' ', '') if record.nameID == 6 else new)
            font['name'].setName(text, record.nameID, record.platformID, record.platEncID, record.langID)
    left = sorted({r.nameID for r in font['name'].names if r.nameID not in (0, 13, 14) and old in r.toUnicode()})
    if left:
        sys.exit(f'The name {old} is still in name records {left}.')


def seal(stem):
    """The 艾 seal as an SVG with the character drawn as a path, so it needs no font."""
    font = TTFont(find(stem))
    glyphs = font.getGlyphSet()
    glyph = glyphs[font.getBestCmap()[ord('艾')]]
    bounds = BoundsPen(glyphs)
    glyph.draw(bounds)
    x0, y0, x1, y1 = bounds.bounds
    size, ink = 64, 40  # a 64-unit square with the character 40 units across
    scale = ink / max(x1 - x0, y1 - y0)
    dx = (size - (x1 - x0) * scale) / 2 - x0 * scale
    dy = (size + (y1 - y0) * scale) / 2 + y0 * scale  # fonts draw upwards, SVG draws downwards
    pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, dx, dy)))
    favicon.parent.mkdir(parents=True, exist_ok=True)
    favicon.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">'
        '<rect x="3" y="3" width="58" height="58" rx="8" fill="#d73721"/>'
        f'<path fill="#fdfcf8" d="{pen.getCommands()}"/></svg>\n',
        encoding='utf-8',
    )
    print(f'{favicon}: {favicon.stat().st_size:,} bytes')


for job in JOBS:
    make(*job)
seal('zenmaru-900')
