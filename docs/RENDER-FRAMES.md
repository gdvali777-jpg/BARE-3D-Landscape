# Render frame

The `?view=render` view shows one still, `hero`: the Bare cover render from biograpi.ge (`public/renders/hero.webp`, 1600 × 1029). It is a stop-frame, not a 360° turn.

## Floors

`frame.floors.BR` holds one outline per residential floor (2–5), 6 points each: the top line across both faces, then the bottom line back. The building is seen from its corner, so each floor line runs along two flat faces that meet at x = 605:

- Niko Lomouri St, to the right: lines meet at the vanishing point (3553, 868.5);
- Abdushelishvili St, to the left: lines meet at (-3698, 868.5).

Both vanishing points sit on the same horizon, y = 868.5. The lines were fitted to the render's own horizontal edges, so the balcony slabs sit on them. At x = 640 the floor lines are: roof 195, 4/5 315, 3/4 465, 2/3 616, 1/2 766, pavement 916 — about 150 px a floor.

Floor 5 is the mansard under the pitched roof. It stops at x = 330, because the Abdushelishvili wing is four storeys and has no mansard. Floor 1 (commercial) and floor -1 (parking) are not outlined.

`scripts/geom-bare.py` builds `public/data/render-frames.json` from those numbers, and `python3 -I scripts/geom-bare.py --overlay <render> <out.png>` draws the bands over the render to check them.
