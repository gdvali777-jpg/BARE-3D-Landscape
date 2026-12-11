#!/usr/bin/env python3
"""Build public/data/render-frames.json for Bare from the measured facade geometry.

The hero is the Bare cover render from biograpi.ge (1600x1029). The building shows two
faces that meet at the corner at x=CORNER: the long Niko Lomouri St facade to the right
and the Abdushelishvili St facade to the left. Both are flat planes, so every floor line
is straight and all lines of one face meet at that face's vanishing point on the horizon
(y=HORIZON). The lines were fitted to the render's own horizontal edges: the balcony
slabs sit exactly on them.

Floors 2-5 are residential (5 is the mansard under the pitched roof), floor 1 is
commercial and -1 is parking, so only 2-5 get an outline.

Usage: python3 -I scripts/geom-bare.py [--overlay out.png]
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'data' / 'render-frames.json'

W, H = 1600, 1029
HORIZON = 868.5
XREF = 640.0          # the x the floor-line heights below are measured at
VP_RIGHT = 3553.0     # vanishing point of the Lomouri St facade
VP_LEFT = -3698.0     # vanishing point of the Abdushelishvili St facade
CORNER = 605.0        # the vertical edge where the two faces meet
X_RIGHT = 1596.0      # the render cuts the facade off at its right edge
X_LEFT = 95.0         # the left face runs out at the neighbouring plot
X_LEFT_5 = 330.0      # the mansard stops here: the Abdushelishvili wing is four storeys

# Height of each floor line at XREF, from the roof down to the pavement.
LINES = {'roof': 195.0, 5: 315.0, 4: 465.0, 3: 616.0, 2: 766.0, 'base': 916.0}
FLOORS = [(5, 'roof', 5), (4, 5, 4), (3, 4, 3), (2, 3, 2)]  # floor, top line, bottom line


def y_right(y_ref, x):
    """The height of a Lomouri St floor line at x (y_ref is its height at XREF)."""
    return y_ref + (HORIZON - y_ref) * (x - XREF) / (VP_RIGHT - XREF)


def y_left(y_ref, x):
    """The same line carried round the corner onto the Abdushelishvili St face."""
    y_c = y_right(y_ref, CORNER)
    return y_c + (HORIZON - y_c) * (x - CORNER) / (VP_LEFT - CORNER)


def band(top, bottom, x_left=X_LEFT):
    """One floor as a closed polygon across both faces, left edge first."""
    t, b = LINES[top], LINES[bottom]
    return [
        [x_left, y_left(t, x_left)], [CORNER, y_right(t, CORNER)], [X_RIGHT, y_right(t, X_RIGHT)],
        [X_RIGHT, y_right(b, X_RIGHT)], [CORNER, y_right(b, CORNER)], [x_left, y_left(b, x_left)],
    ]


def build():
    floors = {
        str(f): [[round(x, 1), round(y, 1)] for x, y in band(t, b, X_LEFT_5 if f == 5 else X_LEFT)]
        for f, t, b in FLOORS
    }
    outline = [
        [X_LEFT, y_left(LINES['roof'], X_LEFT)], [CORNER, y_right(LINES['roof'], CORNER)],
        [X_RIGHT, y_right(LINES['roof'], X_RIGHT)], [X_RIGHT, y_right(LINES['base'], X_RIGHT)],
        [CORNER, y_right(LINES['base'], CORNER)], [X_LEFT, y_left(LINES['base'], X_LEFT)],
    ]
    return {
        'version': 2,
        'floorMin': 2,
        'floorMax': 5,
        'note': (
            'Hero is the Bare cover render from biograpi.ge (project page), 1600x1029. '
            'frames[hero].floors holds the measured floor outlines in image pixels. The building shows two '
            f'flat faces meeting at the corner at x={CORNER:.0f}: Niko Lomouri St to the right, Abdushelishvili St '
            'to the left. Each face has one vanishing point on the horizon (y=868.5), fitted to the render\'s own '
            'horizontal edges, so the balcony slabs sit on the floor lines. Floors 2-5 are residential '
            '(5 is the mansard under the pitched roof); floor 1 is commercial and -1 is parking, so neither is '
            'outlined. See docs/RENDER-FRAMES.md.'
        ),
        'blockFloorMax': {'BR': 5},
        'frames': [{
            'id': 'hero',
            'floorK': 0,
            'roofLift': 0.0,
            'src': 'renders/hero.webp',
            'small': 'renders/hero-1280.webp',
            'thumb': 'renders/hero-thumb.webp',
            'w': W,
            'h': H,
            'stop': True,
            'placeholder': False,
            'focal': [0.52, 0.5],
            'label': {'ka': 'საილუსტრაციო ხედი', 'en': 'Illustrative view', 'ru': 'Иллюстративный вид'},
            'blocks': {'BR': [[round(x, 1), round(y, 1)] for x, y in outline]},
            'floors': {'BR': floors},
        }],
    }


def main():
    doc = build()
    if '--overlay' in sys.argv:
        from PIL import Image, ImageDraw
        src = sys.argv[sys.argv.index('--overlay') + 1]
        dst = sys.argv[sys.argv.index('--overlay') + 2]
        im = Image.open(src).convert('RGB')
        d = ImageDraw.Draw(im, 'RGBA')
        colours = [(255, 80, 80), (80, 255, 120), (90, 170, 255), (255, 220, 80)]
        for (f, _, _), c in zip(FLOORS, colours):
            pts = [tuple(p) for p in doc['frames'][0]['floors']['BR'][str(f)]]
            d.polygon(pts, fill=c + (70,), outline=c + (255,))
            d.text((pts[1][0] + 240, (pts[1][1] + pts[4][1]) / 2 - 8), str(f), fill=(0, 0, 0))
        im.save(dst)
        print('overlay →', dst)
        return
    OUT.write_text(json.dumps(doc, ensure_ascii=False, separators=(', ', ': ')), encoding='utf-8')
    print('wrote', OUT, 'floors', sorted(doc['frames'][0]['floors']['BR']))


if __name__ == '__main__':
    main()
