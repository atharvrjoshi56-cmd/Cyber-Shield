"""
Sentinel AI — Icon Generator
Converts icon.svg into icon16.png, icon48.png, icon128.png
Run: python generate_icons.py

Requires: pip install cairosvg  (or Pillow as fallback)
"""

import os, sys

SIZES = [16, 48, 128]
SVG_IN = os.path.join(os.path.dirname(__file__), "icon.svg")
OUT_DIR = os.path.dirname(__file__)

def generate_with_cairosvg():
    import cairosvg
    for size in SIZES:
        out = os.path.join(OUT_DIR, f"icon{size}.png")
        cairosvg.svg2png(url=SVG_IN, write_to=out, output_width=size, output_height=size)
        print(f"  ✓ icon{size}.png")

def generate_with_pillow_fallback():
    """Fallback: create simple colored placeholder PNGs"""
    from PIL import Image, ImageDraw
    for size in SIZES:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        # Dark background circle
        draw.ellipse([0, 0, size-1, size-1], fill=(10, 11, 30, 255))
        # Shield shape (simplified)
        cx, cy = size // 2, size // 2
        r = int(size * 0.38)
        draw.ellipse([cx-r, cy-r, cx+r, cy+r], fill=(59, 130, 246, 255))
        out = os.path.join(OUT_DIR, f"icon{size}.png")
        img.save(out)
        print(f"  ✓ icon{size}.png (placeholder)")

if __name__ == "__main__":
    print("🛡️  Generating Sentinel AI icons...")
    try:
        generate_with_cairosvg()
        print("✅ Done using cairosvg")
    except ImportError:
        print("⚠️  cairosvg not found, trying Pillow fallback...")
        try:
            generate_with_pillow_fallback()
            print("✅ Done using Pillow (placeholder icons)")
        except ImportError:
            print("❌ Neither cairosvg nor Pillow found.")
            print("   Install with: pip install cairosvg")
            print("   Or copy any 16x16, 48x48, 128x128 PNG files named icon16.png etc.")
            sys.exit(1)
