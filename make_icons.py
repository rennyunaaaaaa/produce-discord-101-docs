"""Cut the pyramid logo out of banner.png and export favicons.

usage: python make_icons.py <docs-folder>
"""
import sys, os
from PIL import Image, ImageChops

out = sys.argv[1]
src = Image.open(os.path.join(out, 'banner.png')).convert('RGBA')
w, h = src.size
bg = src.getpixel((5, 5))[:3]  # the light grey background

# Bounding box of everything that isn't background.
diff = ImageChops.difference(src.convert('RGB'), Image.new('RGB', src.size, bg)).convert('L')
mask = diff.point(lambda v: 255 if v > 24 else 0)
left, top, right, bottom = mask.getbbox()
print('logo bbox:', (left, top, right, bottom))

# Square crop around the logo with a little padding.
side = int(max(right - left, bottom - top) * 1.06)
cx, cy = (left + right) // 2, (top + bottom) // 2
box = (cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)
logo = src.crop(box)

# Transparent background: alpha follows the distance from the background color,
# so anti-aliased edges stay smooth.
px = logo.load()
for y in range(logo.height):
    for x in range(logo.width):
        r, g, b, _ = px[x, y]
        d = max(abs(r - bg[0]), abs(g - bg[1]), abs(b - bg[2]))
        a = 0 if d < 10 else min(255, int((d - 10) * 255 / 50))
        if min(r, g, b) >= 247:  # the white Discord mascot: keep it solid
            a = 255
        if a < 255 and a > 0:
            # un-mix the background so edges don't keep a grey halo
            k = a / 255
            r = int(max(0, min(255, (r - bg[0] * (1 - k)) / k)))
            g = int(max(0, min(255, (g - bg[1] * (1 - k)) / k)))
            b = int(max(0, min(255, (b - bg[2] * (1 - k)) / k)))
        px[x, y] = (r, g, b, a)

from PIL import ImageFilter
PINK = (240, 100, 122)

def sized(n):
    if n > 64:
        return logo.resize((n, n), Image.LANCZOS)
    # Small icons: thicken the thin lines first so they survive the downscale.
    k = 15 if n <= 16 else 11
    alpha = logo.getchannel('A')
    grown = alpha.filter(ImageFilter.MaxFilter(k))
    bold = Image.new('RGBA', logo.size, PINK + (0,))
    bold.putalpha(grown)
    bold.alpha_composite(logo)
    return bold.resize((n, n), Image.LANCZOS)

sized(512).save(os.path.join(out, 'logo.png'))
sized(32).save(os.path.join(out, 'favicon-32.png'))
sized(64).save(os.path.join(out, 'logo-small.png'))  # header logo (2x for sharp screens)
sized(16).save(os.path.join(out, 'favicon-16.png'))
sized(64).save(os.path.join(out, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# Apple touch icon: iOS doesn't do transparency well, so keep a solid background.
touch = Image.new('RGBA', (180, 180), bg + (255,))
inner = logo.resize((150, 150), Image.LANCZOS)
touch.alpha_composite(inner, (15, 15))
touch.convert('RGB').save(os.path.join(out, 'apple-touch-icon.png'))

print('wrote logo.png, logo-small.png, favicon.ico, favicon-32.png, favicon-16.png, apple-touch-icon.png')
