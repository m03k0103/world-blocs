"""
Generate static OGP image (1200x630px) for World Blocs -> public/ogp.png
Uses TopoJSON geometry from src/data/countries-110m.json and Pillow with 2x supersampling.
"""

import json
import sys
from pathlib import Path
from typing import List, Tuple
from PIL import Image, ImageDraw, ImageFont

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

ROOT_DIR = Path(__file__).resolve().parent.parent
TOPO_PATH = ROOT_DIR / "src" / "data" / "countries-110m.json"
OUT_PATH = ROOT_DIR / "public" / "ogp.png"

WIDTH = 1200
HEIGHT = 630
SCALE = 2
W2 = WIDTH * SCALE
H2 = HEIGHT * SCALE

FONT_BOLD_CANDIDATES = [
    r"C:\Windows\Fonts\YuGothB.ttc",
    r"C:\Windows\Fonts\meiryob.ttc",
    r"C:\Windows\Fonts\BIZ-UDGothicB.ttc",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
]
FONT_REG_CANDIDATES = [
    r"C:\Windows\Fonts\YuGothM.ttc",
    r"C:\Windows\Fonts\meiryo.ttc",
    r"C:\Windows\Fonts\BIZ-UDGothicR.ttc",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
]


def load_font(candidates: List[str], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path_str in candidates:
        p = Path(path_str)
        if p.exists():
            try:
                return ImageFont.truetype(str(p), size * SCALE)
            except Exception:
                continue
    return ImageFont.load_default()


def decode_topojson_polygons(topo_path: Path) -> List[Tuple[str, List[List[Tuple[float, float]]]]]:
    """Decode TopoJSON arcs and transform into (country_id, list of rings in lon/lat)."""
    data = json.loads(topo_path.read_text(encoding="utf-8"))
    transform = data.get("transform", {})
    scale = transform.get("scale", [1.0, 1.0])
    translate = transform.get("translate", [0.0, 0.0])

    decoded_arcs: List[List[Tuple[float, float]]] = []
    for arc in data.get("arcs", []):
        x, y = 0, 0
        pts: List[Tuple[float, float]] = []
        for dx, dy in arc:
            x += dx
            y += dy
            lon = x * scale[0] + translate[0]
            lat = y * scale[1] + translate[1]
            pts.append((lon, lat))
        decoded_arcs.append(pts)

    def resolve_ring(arc_indices: List[int]) -> List[Tuple[float, float]]:
        ring: List[Tuple[float, float]] = []
        for idx in arc_indices:
            pts = decoded_arcs[~idx][::-1] if idx < 0 else decoded_arcs[idx]
            if ring and pts:
                ring.extend(pts[1:])
            else:
                ring.extend(pts)
        return ring

    results: List[Tuple[str, List[List[Tuple[float, float]]]]] = []
    countries_obj = data.get("objects", {}).get("countries", {})
    for geom in countries_obj.get("geometries", []):
        cid = str(geom.get("id", ""))
        gtype = geom.get("type")
        arcs = geom.get("arcs", [])
        rings: List[List[Tuple[float, float]]] = []
        if gtype == "Polygon":
            if arcs:
                rings.append(resolve_ring(arcs[0]))
        elif gtype == "MultiPolygon":
            for poly in arcs:
                if poly:
                    rings.append(resolve_ring(poly[0]))
        if rings:
            results.append((cid, rings))
    return results


def project_lon_lat(lon: float, lat: float, x0: float, y0: float, map_w: float, map_h: float) -> Tuple[float, float]:
    px = x0 + ((lon + 180.0) / 360.0) * map_w
    py = y0 + ((84.0 - max(-60.0, min(84.0, lat))) / 144.0) * map_h
    return px, py


def main() -> None:
    img = Image.new("RGBA", (W2, H2), (15, 23, 42, 255))
    draw = ImageDraw.Draw(img)

    # Diagonal-like gradient background (slate-900 -> indigo-950 -> slate-900)
    for y in range(H2):
        t = y / H2
        r = int(15 + 15 * (1 - abs(2 * t - 1)))
        g = int(23 + 8 * (1 - abs(2 * t - 1)))
        b = int(42 + 44 * (1 - abs(2 * t - 1)))
        draw.line([(0, y), (W2, y)], fill=(r, g, b, 255))

    # Subtle ambient glow on right side for map area
    glow = Image.new("RGBA", (W2, H2), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    cx, cy = int(880 * SCALE), int(310 * SCALE)
    for rad in range(360 * SCALE, 40 * SCALE, -16 * SCALE):
        alpha = int(10 * (1 - rad / (360 * SCALE)))
        gdraw.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(37, 99, 235, alpha))
    img = Image.alpha_composite(img, glow)
    draw = ImageDraw.Draw(img)

    # Map frame coordinates (right half, extending gently to right edge)
    map_x0 = 490 * SCALE
    map_y0 = 78 * SCALE
    map_w = 720 * SCALE
    map_h = 460 * SCALE

    # Subtle latitude / longitude grid lines behind map
    for lon in range(-150, 181, 30):
        x, _ = project_lon_lat(lon, 0, map_x0, map_y0, map_w, map_h)
        draw.line([(x, map_y0), (x, map_y0 + map_h)], fill=(51, 65, 85, 70), width=1 * SCALE)
    for lat in range(-40, 81, 20):
        _, y = project_lon_lat(0, lat, map_x0, map_y0, map_w, map_h)
        draw.line([(map_x0, y), (map_x0 + map_w, y)], fill=(51, 65, 85, 70), width=1 * SCALE)

    # Highlighted sample bloc numeric IDs (blue / indigo / sky accent for visual depth)
    blue_bloc = {"840", "124", "826", "250", "276", "380", "392", "036", "554", "410", "528", "724", "616", "578", "752", "246"}
    sky_bloc = {"076", "356", "156", "710", "682", "784", "360", "704", "458", "764", "608", "702", "484", "152"}

    if TOPO_PATH.exists():
        countries = decode_topojson_polygons(TOPO_PATH)
        for cid, rings in countries:
            if cid == "010":  # Skip Antarctica
                continue
            if cid in blue_bloc:
                fill_color = (37, 99, 235, 205)
                outline_color = (96, 165, 250, 220)
            elif cid in sky_bloc:
                fill_color = (14, 165, 233, 175)
                outline_color = (56, 189, 248, 200)
            else:
                fill_color = (51, 65, 85, 160)
                outline_color = (71, 85, 105, 180)

            for ring in rings:
                # Skip antimeridian-wrapping rings cleanly
                if any(abs(ring[i][0] - ring[i - 1][0]) > 180 for i in range(1, len(ring))):
                    continue
                pts = [project_lon_lat(lon, lat, map_x0, map_y0, map_w, map_h) for lon, lat in ring]
                if len(pts) >= 3:
                    draw.polygon(pts, fill=fill_color, outline=outline_color)

    # Left readability scrim
    scrim = Image.new("RGBA", (W2, H2), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(scrim)
    for x in range(0, int(680 * SCALE)):
        ratio = max(0.0, min(1.0, 1.0 - (x - 400 * SCALE) / (280 * SCALE))) if x > 400 * SCALE else 1.0
        alpha = int(235 * ratio)
        sdraw.line([(x, 0), (x, H2)], fill=(15, 23, 42, alpha))
    img = Image.alpha_composite(img, scrim)
    draw = ImageDraw.Draw(img)

    # Outer accent border bar (top)
    draw.rectangle([(0, 0), (W2, 6 * SCALE)], fill=(37, 99, 235, 255))

    # Typography
    font_badge = load_font(FONT_BOLD_CANDIDATES, 15)
    font_title = load_font(FONT_BOLD_CANDIDATES, 66)
    font_sub = load_font(FONT_BOLD_CANDIDATES, 28)
    font_desc = load_font(FONT_REG_CANDIDATES, 20)
    font_pill = load_font(FONT_BOLD_CANDIDATES, 18)
    font_url = load_font(FONT_REG_CANDIDATES, 18)

    left_x = 68 * SCALE

    # Top badge
    badge_text = "INTERNATIONAL RELATIONS VISUALIZER"
    draw.rounded_rectangle(
        [(left_x, 76 * SCALE), (left_x + 410 * SCALE, 112 * SCALE)],
        radius=18 * SCALE,
        fill=(30, 58, 138, 180),
        outline=(59, 130, 246, 160),
        width=1 * SCALE,
    )
    draw.text((left_x + 18 * SCALE, 85 * SCALE), badge_text, font=font_badge, fill=(147, 197, 253, 255))

    # Main Title
    draw.text((left_x, 142 * SCALE), "World Blocs", font=font_title, fill=(248, 250, 252, 255))

    # Japanese Subtitle
    draw.text(
        (left_x, 236 * SCALE),
        "国際枠組み・条約・同盟の",
        font=font_sub,
        fill=(226, 232, 240, 255),
    )
    draw.text(
        (left_x, 276 * SCALE),
        "可視化＆比較プラットフォーム",
        font=font_sub,
        fill=(96, 165, 250, 255),
    )

    # Description line
    draw.text(
        (left_x, 344 * SCALE),
        "G7 / NATO / EU / CPTPP / パリ協定など主要国際枠組みの",
        font=font_desc,
        fill=(148, 163, 184, 255),
    )
    draw.text(
        (left_x, 374 * SCALE),
        "参加国・歴史的拡大タイムライン・世界銀行統計を一覧探索",
        font=font_desc,
        fill=(148, 163, 184, 255),
    )

    # Metric pills
    pills = [
        ("40+ 国際枠組み", (37, 99, 235, 210)),
        ("205 カ国・地域", (14, 165, 233, 200)),
        ("比較・統計マップ", (79, 70, 229, 210)),
    ]
    px = left_x
    py = 440 * SCALE
    for label, pcolor in pills:
        bbox = draw.textbbox((0, 0), label, font=font_pill)
        tw = bbox[2] - bbox[0]
        pw = tw + 34 * SCALE
        ph = 44 * SCALE
        draw.rounded_rectangle(
            [(px, py), (px + pw, py + ph)],
            radius=12 * SCALE,
            fill=(30, 41, 59, 230),
            outline=pcolor,
            width=2 * SCALE,
        )
        draw.text((px + 17 * SCALE, py + 11 * SCALE), label, font=font_pill, fill=(241, 245, 249, 255))
        px += pw + 14 * SCALE

    # Bottom footer bar inside card
    draw.line([(left_x, 534 * SCALE), (1132 * SCALE, 534 * SCALE)], fill=(51, 65, 85, 160), width=1 * SCALE)
    draw.text(
        (left_x, 554 * SCALE),
        "m03k0103.github.io/world-blocs",
        font=font_url,
        fill=(148, 163, 184, 255),
    )
    draw.text(
        (960 * SCALE, 554 * SCALE),
        "Open Data Explorer",
        font=font_url,
        fill=(100, 116, 139, 255),
    )

    # Downsample with LANCZOS to 1200x630 RGB
    final_img = img.convert("RGB").resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    final_img.save(OUT_PATH, format="PNG", optimize=True)
    print(f"[OK] Generated {OUT_PATH} ({final_img.size[0]}x{final_img.size[1]})")


if __name__ == "__main__":
    main()
