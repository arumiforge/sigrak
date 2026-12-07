#!/usr/bin/env python3
"""Check delivered visual assets of SIGRAK against their briefs (from the Fondasi template, now SIGRAK's own; rules in ai/style-guide.md).

Usage (from the repository root):
    python3 ai/tools/check_assets.py            # every brief with status "generated"
    python3 ai/tools/check_assets.py 015 019    # only these brief IDs, whatever their status
    python3 ai/tools/check_assets.py --all      # every brief that is not "done"

Kinds: "isometric" (SVG illustrations, D-516), "kit" (the shared isometric kit, brief 010), "logo" (round 2 final
set; round 1 is checked by hand), "svg" (masks, loaders, CSS), "painting" (older WebP briefs, kept for reference).
Needs Python 3.9+ and Pillow (pip install pillow) for the WebP/JPEG checks.
Exit code 1 when any check fails.
"""

from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
AI = ROOT / "ai"
GEN = AI / "generated"
INSTALL = GEN / "install"

# Longest side (px) and budget (KB) of installed paintings; see ai/style-guide.md → Sizes and budgets.
AREAS = {
    "hero": (1100, 220),
    "section": (800, 140),
    "guide": (1000, 180),
    "state": (480, 70),
    "share": (1200, 180),
    "ikon": (512, 60),
    "langkah": (640, 90),
}
SVG_BUDGET_KB = {"pola": 4, "pemisah": 3, "tombol": 6, "memuat": 4}
SVG_DEFAULT_KB = 6
# Paintings read on light and dark pages; no -dark copies (style guide §5, §6).
SUFFIX = {"light": ""}
# Isometric SVG illustrations: SVG budget (KB) per area; see ai/style-guide.md §6 (D-516).
ISO_BUDGET_KB = {"hero": 150, "section": 100, "guide": 120, "state": 40, "langkah": 60, "ikon": 30, "share": 150}
ISO_ALLOWED_TAGS = {"svg", "g", "path", "rect", "circle", "ellipse", "polygon", "polyline", "line", "defs",
                    "linearGradient", "stop", "clipPath", "title", "desc"}
ACCENT = "#0068db"
FORBIDDEN_SVG_TAGS = {"text", "script", "foreignObject", "image", "style-import", "font", "tspan", "textPath"}

failures: list[str] = []
passes = 0


def fail(brief: str, msg: str) -> None:
    failures.append(f"FAIL {brief}: {msg}")


def ok() -> None:
    global passes
    passes += 1


def front_matter(path: Path) -> dict[str, str]:
    text = path.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    data: dict[str, str] = {}
    if not m:
        return data
    for line in m.group(1).splitlines():
        line = line.split("#", 1)[0].rstrip()
        if ":" in line:
            key, value = line.split(":", 1)
            data[key.strip()] = value.strip()
    return data


def check_raster(brief: str, path: Path, width: int | None, budget_kb: int, alpha: bool, height: int | None = None, longest: int | None = None) -> tuple[int, int] | None:
    if not path.is_file():
        fail(brief, f"missing {path.relative_to(ROOT)}")
        return None
    try:
        from PIL import Image
    except ImportError:
        fail(brief, "Pillow is not installed (pip install pillow)")
        return None
    with Image.open(path) as img:
        rel = path.relative_to(ROOT)
        if width and img.width != width:
            fail(brief, f"{rel} is {img.width} px wide, expected {width}")
        if height and img.height != height:
            fail(brief, f"{rel} is {img.height} px high, expected {height}")
        if longest and max(img.size) > longest:
            fail(brief, f"{rel} is {img.width}×{img.height}, longest side must be ≤ {longest}")
        size = img.size
        if alpha:
            if "A" not in img.getbands():
                fail(brief, f"{rel} has no alpha channel (transparent background expected)")
            else:
                a = img.getchannel("A")
                corners = [a.getpixel((0, 0)), a.getpixel((img.width - 1, 0)), a.getpixel((0, img.height - 1)), a.getpixel((img.width - 1, img.height - 1))]
                if max(corners) > 8:
                    fail(brief, f"{rel} corners are not transparent (painted background or checkerboard?)")
    kb = path.stat().st_size / 1024
    if kb > budget_kb:
        fail(brief, f"{path.relative_to(ROOT)} is {kb:.0f} KB, budget {budget_kb} KB")
    ok()
    return size


def check_painting(brief: str, fm: dict[str, str]) -> None:
    names = [n.strip() for n in fm.get("name", "").split(",") if n.strip()]
    area = fm.get("area", "")
    if not names:
        fail(brief, "brief has no name")
        return
    if area not in AREAS:
        fail(brief, f"unknown area '{area}'")
        return
    limit, budget = AREAS[area]
    sizes: dict[str, tuple[int, int]] = {}
    transparent = fm.get("background", "transparent") == "transparent"
    variants = [v.strip() for v in fm.get("variants", "light").split(",") if v.strip()]
    if area != "share" and not transparent:
        fail(brief, "paintings are delivered on real transparency (style guide §6)")
    for name, v in [(n, v) for n in names for v in variants]:
        if v not in SUFFIX:
            fail(brief, f"unknown variant '{v}' (only 'light'; no dark copies, style guide §5)")
            continue
        file = name + SUFFIX[v]
        need_alpha = transparent
        master = GEN / f"{file}.webp"
        if not master.is_file():
            fail(brief, f"missing master {master.relative_to(ROOT)}")
        if area == "share":
            check_raster(brief, INSTALL / "img" / area / f"{file}.webp", 1200, budget, False, 630)
            check_raster(brief, INSTALL / "img" / area / f"{file}.jpg", 1200, budget, False, 630)
        else:
            size = check_raster(brief, INSTALL / "img" / area / f"{file}.webp", None, budget, need_alpha, longest=limit)
            if size:
                sizes[f"{name}{SUFFIX[v]}"] = size
    if len(variants) > 1 and len(set(sizes.values())) > 1:
        fail(brief, f"variants differ in size {sizes}; use one crop box for all variants")


def check_svg(brief: str, path: Path) -> None:
    rel = path.relative_to(ROOT)
    raw = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as e:
        fail(brief, f"{rel} is not valid XML: {e}")
        return
    if root.get("viewBox") is None:
        fail(brief, f"{rel} has no viewBox")
    for el in root.iter():
        tag = el.tag.split("}", 1)[-1]
        if tag in FORBIDDEN_SVG_TAGS:
            fail(brief, f"{rel} contains <{tag}>")
        for key, value in el.attrib.items():
            k = key.split("}", 1)[-1]
            if k.lower().startswith("on"):
                fail(brief, f"{rel} has an event handler '{k}'")
            if k == "href" and not value.startswith("#"):
                fail(brief, f"{rel} references an external resource '{value}'")
    if re.search(r"@import|url\((?!#)", raw):
        fail(brief, f"{rel} loads an external resource")
    is_mask = path.parent.name in {"pola", "pemisah", "tombol"}
    if is_mask:
        colours = set(re.findall(r"#[0-9a-fA-F]{3,6}\b", raw)) - {"#000", "#000000"}
        if colours or "currentColor" in raw:
            fail(brief, f"{rel} is a mask and may only use #000 (found {', '.join(sorted(colours)) or 'currentColor'})")
    kind = path.parent.name
    budget = SVG_BUDGET_KB.get(kind, SVG_DEFAULT_KB)
    kb = path.stat().st_size / 1024
    if kb > budget:
        fail(brief, f"{rel} is {kb:.1f} KB, budget {budget} KB")
    if "@keyframes" in raw or "<animate" in raw:
        if "prefers-reduced-motion" not in raw:
            fail(brief, f"{rel} animates without a prefers-reduced-motion rule")
    ok()


def check_css(brief: str, path: Path) -> None:
    rel = path.relative_to(ROOT)
    css = path.read_text(encoding="utf-8")
    body = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    if "@layer components" not in body:
        fail(brief, f"{rel} is not wrapped in @layer components")
    if "@apply" in body:
        fail(brief, f"{rel} uses @apply (plain CSS only)")
    if re.search(r"text-transform\s*:\s*uppercase", body):
        fail(brief, f"{rel} uses uppercase text (no eyebrows, style guide §9)")
    if re.search(r"border-(top|left|right|inline-start|inline-end)(-width)?\s*:\s*([2-9]|\d{2,})px", body):
        fail(brief, f"{rel} has a thick top/side border (no accent borders, style guide §9)")
    if re.search(r"(animation|transition)\s*:", body) and "prefers-reduced-motion" not in body:
        fail(brief, f"{rel} animates without a prefers-reduced-motion rule")
    if re.search(r"mask(-image)?\s*:", body) and "-webkit-mask" not in body:
        fail(brief, f"{rel} uses mask without the -webkit-mask fallback")
    if re.search(r"https?://|@import", body):
        fail(brief, f"{rel} loads an external resource")
    for colour in re.findall(r"#(?:0068db|409cff|007aff|0a84ff|0f766e|2dd4bf)\b", body, re.I):
        fail(brief, f"{rel} hard-codes a brand colour {colour}; use var(--primary)")
    ok()


def check_svg_brief(brief: str, fm: dict[str, str]) -> None:
    files = [f.strip() for f in fm.get("files", "").split(",") if f.strip()]
    if not files:
        fail(brief, "brief lists no files")
    for f in files:
        path = INSTALL / f
        if not path.is_file():
            fail(brief, f"missing {path.relative_to(ROOT)}")
        elif path.suffix == ".svg":
            check_svg(brief, path)
        elif path.suffix == ".css":
            check_css(brief, path)
    if not (GEN / "demo" / "index.html").is_file():
        fail(brief, "missing ai/generated/demo/index.html")


def check_isometric_svg(brief: str, path: Path, budget_kb: int, ratio: str) -> None:
    rel = path.relative_to(ROOT)
    raw = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as e:
        fail(brief, f"{rel} is not valid XML: {e}")
        return
    vb = (root.get("viewBox") or "").replace(",", " ").split()
    if len(vb) != 4:
        fail(brief, f"{rel} has no viewBox")
    elif ratio:
        try:
            rw, rh = (float(x) for x in ratio.split(":"))
            w, h = float(vb[2]), float(vb[3])
            if abs((w / h) / (rw / rh) - 1) > 0.01:
                fail(brief, f"{rel} viewBox is {w:g}×{h:g}, expected ratio {ratio}")
        except (ValueError, ZeroDivisionError):
            fail(brief, f"brief ratio '{ratio}' or {rel} viewBox cannot be read")
    for el in root.iter():
        tag = el.tag.split("}", 1)[-1]
        if tag not in ISO_ALLOWED_TAGS:
            fail(brief, f"{rel} contains <{tag}> (allowed: style guide §6)")
        for key, value in el.attrib.items():
            k = key.split("}", 1)[-1]
            if k.lower().startswith("on"):
                fail(brief, f"{rel} has an event handler '{k}'")
            if k == "href" and not value.startswith("#"):
                fail(brief, f"{rel} references an external resource '{value}'")
            if k in {"filter", "mask"} or (k == "style" and re.search(r"filter|mask|url\((?!#)", value)):
                fail(brief, f"{rel} uses '{k}' (no filters or masks in illustrations)")
    if re.search(r"@import|url\((?!#)", raw):
        fail(brief, f"{rel} loads an external resource")
    if ACCENT not in raw.lower():
        fail(brief, f"{rel} has no accent object in {ACCENT.upper()} (style guide §5)")
    kb = path.stat().st_size / 1024
    if kb > budget_kb:
        fail(brief, f"{rel} is {kb:.0f} KB, budget {budget_kb} KB")
    ok()


def check_isometric(brief: str, fm: dict[str, str]) -> None:
    names = [n.strip() for n in fm.get("name", "").split(",") if n.strip()]
    area = fm.get("area", "")
    if not names:
        fail(brief, "brief has no name")
        return
    if area not in ISO_BUDGET_KB:
        fail(brief, f"unknown area '{area}'")
        return
    for name in names:
        path = INSTALL / "img" / area / f"{name}.svg"
        if not path.is_file():
            fail(brief, f"missing {path.relative_to(ROOT)}")
            continue
        check_isometric_svg(brief, path, ISO_BUDGET_KB[area], fm.get("ratio", ""))
        if area == "share":
            check_raster(brief, INSTALL / "img" / area / f"{name}.jpg", 1200, 180, False, 630)
            check_raster(brief, INSTALL / "img" / area / f"{name}.webp", 1200, 180, False, 630)
    if not (GEN / "demo" / "index.html").is_file():
        fail(brief, "missing ai/generated/demo/index.html")


KIT = GEN / "kit"
KIT_CAST = ["guru-a", "guru-b", "guru-c", "guru-d", "guru-e", "kepsek", "murid-1", "murid-2", "murid-3", "murid-4",
            "murid-5", "murid-6", "operator", "pengawas"]
KIT_POSES = ["berdiri", "duduk", "menunjuk", "ponsel"]
KIT_BANNED = ("kursi-roda", "alat-bantu", "tongkat")  # no disabilities or assistive devices (D-518)
KIT_PROPS = ["meja-murid", "meja-guru", "kursi", "papan-tulis", "jendela-nako", "pintu", "rak-buku", "lemari-arsip",
             "tanaman", "kipas-angin", "papan-gabus", "rak-sepatu", "tas-sekolah", "buku", "buku-terbuka", "map",
             "tumpukan-kertas", "ponsel", "laptop", "gelas-teh", "termos", "kotak-kue", "tempat-pensil",
             "kaca-pembesar", "lonceng", "kotak-kartu", "pensil", "bendera", "keran-wudu", "mushola", "pohon",
             "peci-murid"]
KIT_PART_KB = 12


def check_part_svg(brief: str, path: Path, budget_kb: float) -> None:
    """Isometric SVG rules without the accent requirement (kit parts)."""
    rel = path.relative_to(ROOT)
    raw = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as e:
        fail(brief, f"{rel} is not valid XML: {e}")
        return
    if root.get("viewBox") is None:
        fail(brief, f"{rel} has no viewBox")
    for el in root.iter():
        tag = el.tag.split("}", 1)[-1]
        if tag not in ISO_ALLOWED_TAGS:
            fail(brief, f"{rel} contains <{tag}> (allowed: style guide §6)")
        for key, value in el.attrib.items():
            k = key.split("}", 1)[-1]
            if k.lower().startswith("on"):
                fail(brief, f"{rel} has an event handler '{k}'")
            if k == "href" and not value.startswith("#"):
                fail(brief, f"{rel} references an external resource '{value}'")
            if k in {"filter", "mask"}:
                fail(brief, f"{rel} uses '{k}'")
    if re.search(r"@import|url\((?!#)", raw):
        fail(brief, f"{rel} loads an external resource")
    kb = path.stat().st_size / 1024
    if kb > budget_kb:
        fail(brief, f"{rel} is {kb:.1f} KB, budget {budget_kb:g} KB")
    ok()


def check_kit(brief: str, fm: dict[str, str]) -> None:
    for f in ("iso.py", "palette.json", "README.md"):
        if not (KIT / f).is_file():
            fail(brief, f"missing ai/generated/kit/{f}")
    pal = KIT / "palette.json"
    if pal.is_file():
        try:
            data = json.loads(pal.read_text(encoding="utf-8"))
            accent = [c.lower() for c in data.get("accent", [])]
            if accent[:1] != [ACCENT]:
                fail(brief, f"palette.json accent must start with {ACCENT.upper()} (style guide §5)")
        except (ValueError, AttributeError) as e:
            fail(brief, f"palette.json cannot be read: {e}")
    for folder in ("cast", "props"):
        for path in sorted((KIT / folder).glob("*.svg")) if (KIT / folder).is_dir() else []:
            if any(word in path.name for word in KIT_BANNED):
                fail(brief, f"{path.relative_to(ROOT)}: no disabilities or assistive devices in images (D-518)")
    for code in KIT_CAST:
        for pose in KIT_POSES:
            for facing in ("kiri", "kanan"):
                path = KIT / "cast" / f"{code}-{pose}-{facing}.svg"
                if not path.is_file():
                    fail(brief, f"missing {path.relative_to(ROOT)}")
                else:
                    check_part_svg(brief, path, KIT_PART_KB)
    for name in KIT_PROPS:
        found = sorted((KIT / "props").glob(f"{name}.svg")) + sorted((KIT / "props").glob(f"{name}-*.svg"))
        found = [f for f in found if f.stem == name or f.stem[len(name) + 1:] in {"kiri", "kanan", "tutup", "tutup-kiri", "tutup-kanan"}]
        if not found:
            fail(brief, f"missing ai/generated/kit/props/{name}[-kiri|-kanan].svg")
        for path in found:
            check_part_svg(brief, path, KIT_PART_KB)
    if not (GEN / "demo" / "kit.html").is_file():
        fail(brief, "missing ai/generated/demo/kit.html")


LOGO_SUFFIXES = ["", "-gelap", "-hitam", "-putih", "-app"]
LOGO_PNG = {"tanda": [64, 256, 1024], "logo": [320, 640, 1280, 2560], "logo-tumpuk": [256, 512, 1024], "tulisan": [320, 1280]}


def check_logo_svg(brief: str, path: Path, suffix: str, budget_kb: float) -> None:
    rel = path.relative_to(ROOT)
    raw = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as e:
        fail(brief, f"{rel} is not valid XML: {e}")
        return
    if root.get("viewBox") is None:
        fail(brief, f"{rel} has no viewBox")
    for el in root.iter():
        tag = el.tag.split("}", 1)[-1]
        if tag in FORBIDDEN_SVG_TAGS or tag in {"style", "filter", "mask", "linearGradient", "radialGradient"}:
            fail(brief, f"{rel} contains <{tag}>")
        for key, value in el.attrib.items():
            k = key.split("}", 1)[-1]
            if k.lower().startswith("on"):
                fail(brief, f"{rel} has an event handler '{k}'")
            if k == "href" and not value.startswith("#"):
                fail(brief, f"{rel} references an external resource '{value}'")
            if k == "stroke" and value not in {"none"}:
                fail(brief, f"{rel} uses a stroke (expand strokes to fills)")
    if re.search(r"@import|@font-face|url\(", raw):
        fail(brief, f"{rel} loads an external resource or a font")
    colours = {c.lower() for c in re.findall(r"#[0-9a-fA-F]{3,6}\b", raw)}
    allowed = {
        "-app": set(),
        "-hitam": {"#000", "#000000"},
        "-putih": {"#fff", "#ffffff"},
    }.get(suffix)
    if allowed is not None and not colours <= allowed:
        fail(brief, f"{rel} may only use {', '.join(sorted(allowed)) or 'currentColor'} (found {', '.join(sorted(colours - allowed))})")
    if suffix == "-app" and "currentColor" not in raw:
        fail(brief, f"{rel} must use currentColor")
    kb = path.stat().st_size / 1024
    if kb > budget_kb:
        fail(brief, f"{rel} is {kb:.1f} KB, budget {budget_kb:g} KB")
    ok()


def check_png(brief: str, path: Path, size: tuple[int, int] | None, width: int | None, opaque: bool | None, budget_kb: float | None = None) -> None:
    if not path.is_file():
        fail(brief, f"missing {path.relative_to(ROOT)}")
        return
    try:
        from PIL import Image
    except ImportError:
        fail(brief, "Pillow is not installed (pip install pillow)")
        return
    rel = path.relative_to(ROOT)
    with Image.open(path) as img:
        if size and img.size != size:
            fail(brief, f"{rel} is {img.width}×{img.height}, expected {size[0]}×{size[1]}")
        if width and img.width != width:
            fail(brief, f"{rel} is {img.width} px wide, expected {width}")
        has_alpha = "A" in img.getbands()
        if opaque is True and has_alpha and img.getchannel("A").getextrema()[0] < 255:
            fail(brief, f"{rel} must be fully opaque")
        if opaque is False and not has_alpha:
            fail(brief, f"{rel} must have a transparent background")
    if budget_kb and path.stat().st_size / 1024 > budget_kb:
        fail(brief, f"{rel} is {path.stat().st_size / 1024:.0f} KB, budget {budget_kb:g} KB")
    ok()


def check_logo(brief: str, fm: dict[str, str]) -> None:
    if fm.get("round") != "2":
        print(f"skip {brief}: logo round {fm.get('round')} is checked by hand")
        return
    case = fm.get("case", "")
    if case not in {"kecil", "kapital"}:
        fail(brief, f"case must be kecil or kapital, not '{case}'")
        return
    logo = INSTALL / "img" / "logo"
    layouts = {"tanda": "sigrak-tanda", "logo": f"sigrak-logo-{case}", "logo-tumpuk": f"sigrak-logo-tumpuk-{case}", "tulisan": f"sigrak-tulisan-{case}"}
    for key, base in layouts.items():
        for suffix in LOGO_SUFFIXES:
            path = logo / f"{base}{suffix}.svg"
            if not path.is_file():
                fail(brief, f"missing {path.relative_to(ROOT)}")
            else:
                check_logo_svg(brief, path, suffix, 8)
        for suffix in LOGO_SUFFIXES[:4]:
            for w in LOGO_PNG[key]:
                check_png(brief, logo / "png" / f"{base}{suffix}-{w}.png", None, w, False, 60 if w <= 640 else None)
    fav = logo / "favicon.svg"
    if not fav.is_file():
        fail(brief, f"missing {fav.relative_to(ROOT)}")
    else:
        check_logo_svg(brief, fav, "", 2)
    ico = INSTALL / "favicon.ico"
    if not ico.is_file():
        fail(brief, "missing ai/generated/install/favicon.ico")
    else:
        try:
            from PIL import Image
            with Image.open(ico) as img:
                sizes = set(img.info.get("sizes", set()))
            if not {(16, 16), (32, 32), (48, 48)} <= sizes:
                fail(brief, f"favicon.ico must hold 16, 32 and 48 px (has {sorted(sizes)})")
            ok()
        except ImportError:
            fail(brief, "Pillow is not installed (pip install pillow)")
    check_png(brief, logo / "apple-touch-icon.png", (180, 180), None, True)
    for s in (192, 512):
        check_png(brief, logo / f"ikon-{s}.png", (s, s), None, False)
        check_png(brief, logo / f"ikon-maskable-{s}.png", (s, s), None, True)
    for f in (GEN / "logo" / "final" / "lembar.png", GEN / "demo" / "logo.html"):
        if not f.is_file():
            fail(brief, f"missing {f.relative_to(ROOT)}")


def main(argv: list[str]) -> int:
    ids = [a for a in argv if a.isdigit()]
    every = "--all" in argv
    briefs = sorted((AI / "prompts").glob("[0-9][0-9][0-9]-*.md"))
    checked = 0
    for path in briefs:
        fm = front_matter(path)
        bid = fm.get("id", path.name[:3])
        status = fm.get("status", "")
        if ids and bid not in ids:
            continue
        if not ids and not (status == "generated" or (every and status != "done")):
            continue
        kind = fm.get("kind", "painting")
        checked += 1
        if kind == "isometric":
            check_isometric(bid, fm)
        elif kind == "kit":
            check_kit(bid, fm)
        elif kind == "logo":
            check_logo(bid, fm)
        elif kind == "painting":
            check_painting(bid, fm)
        elif kind == "svg":
            check_svg_brief(bid, fm)
        else:
            print(f"skip {bid}: kind '{kind}' is checked by hand")
    for line in failures:
        print(line)
    print(f"{checked} brief(s) checked, {passes} file(s) passed, {len(failures)} failure(s)")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
