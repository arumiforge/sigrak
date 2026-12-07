# SIGRAK isometric kit

Use this kit to keep the same scale, light and cast across SIGRAK illustrations. See the
[cast and prop preview](../demo/kit.html) and the assembled [classroom](sample.svg).

## Grid and placement

One grid unit is 16 SVG units. The (+x) axis runs down-right at 30°, (+y) down-left at 30°, and (+z)
straight up. The top face takes the lightest tone, the (+y) face the middle tone, and the (+x) face
the darkest. A door is 13 units high, a desk 5, a chair seat 3, a standing adult about 11 and a pupil about 8.

- `iso(x, y, z)` returns a projected SVG point. `box(x, y, z, w, d, h, colour)` draws its three faces
  from the minimum corner. `slab(x, y, z, w, d)` puts its walkable surface at `z` and extends one unit below it.
- `cast/<code>-<pose>-<facing>.svg` and `props/<name>-<facing>.svg` are drawn at the same scale. Use `kiri`
  for facing (+y) or `kanan` for facing (+x). `place()` selects the drawn facing or the common file for a
  symmetric prop. `pintu` is open and `pintu-tutup` is closed.
- Each part is anchored at the origin under its centre. Mount wall pieces by their bottom centre and
  raise countertop pieces to the height of the surface. Set `kipas-angin` by the bottom of its motor housing.
  The door anchor is at the centre of the threshold. Pair seated figures with a chair at the same anchor and
  paint the desk in front. The wheelchair poses include their chair. For a pupil in a peci, use the cap as a
  separate prop on the head and layer it over the hair.
- Pass the assembled parts to `write_svg(path, view_box, parts)` in back-to-front paint order. Set a
  `view_box` for the brief's crop. `tight_view_box(parts)` returns the smallest canvas with a little padding.

## Example

A batch script under `ai/generated/src/<batch>/` can import the helper by path. Place and recolour only the
named accent object. The palette stores the top, left and right tones in that order.

```python
from pathlib import Path
import sys

generated = Path(__file__).resolve().parents[2]
kit = generated / "kit"
sys.path.insert(0, str(kit))

from iso import place, recolour, slab, tight_view_box, write_svg

parts = list(slab(-5, -4, 0, 10, 8))
parts.append(place(kit / "props" / "meja-guru", 0, 0, 0, "kanan"))
folder = place(kit / "props" / "map", 0, 0, 5, "kanan")
parts.append(recolour(folder, "terracotta", "accent"))
write_svg(Path(__file__).with_name("example.svg"), tight_view_box(parts, 5), parts)
```

`recolour(part, source, target, name)` can also target a named group inside an SVG. For example, set
`name="phone"` to recolour a held phone, `"book-spine"` for a closed book's spine, `"handle"` for the
magnifier, or `"divider"` for the index-card box. For an MI uniform, swap `chalk-white` to `sage` in the
`shirt` groups and `terracotta` to `sage` in `bottoms`. The group names are stored as `data-part` attributes
and can also be edited in a batch script. The operator's lanyard uses the accent tones already.

Rebuild the kit from the repository root with `python3 ai/generated/src/iso-kit/build.py`. To rebuild just
the classroom, run `python3 ai/generated/kit/iso.py`.
