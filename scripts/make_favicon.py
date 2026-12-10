"""Make the browser-tab icon: bold "JP" on a white tile with a thin ink frame.

Writes, at the site root:
  favicon.ico           16, 32 and 48 px, each drawn at 16x and averaged down
  apple-touch-icon.png  180 px, without the frame (iOS and Safari round the corners)
  favicon-192.png       192 px, without the frame, letters well inside the circle that
                        Google Search crops its result icons to

Letters are Helvetica Bold, the macOS system font. Run on a Mac:
  python3 scripts/make_favicon.py
"""
import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
FONT = '/System/Library/Fonts/Helvetica.ttc'
BOLD = 1                     # face index of Helvetica Bold in the collection
INK = (29, 29, 29)           # the site's --ink
PAPER = (255, 255, 255)
SS = 16                      # supersampling factor


def tile(size, frame_px, ink_width=0.74, tracking=-0.02):
    """One icon of `size` px. The letters' ink spans `ink_width` of the tile width."""
    s = size * SS
    im = Image.new('RGB', (s, s), PAPER)
    d = ImageDraw.Draw(im)
    if frame_px:
        d.rectangle([0, 0, s - 1, s - 1], outline=INK, width=frame_px * SS)

    def layout(pt):
        font = ImageFont.truetype(FONT, pt, index=BOLD)
        gap = tracking * pt
        j, p = font.getbbox('J'), font.getbbox('P')
        p_x = font.getlength('J') + gap
        left, right = j[0], p_x + p[2]
        top, bottom = min(j[1], p[1]), max(j[3], p[3])
        return font, p_x, left, right, top, bottom

    lo, hi = 1, s
    while lo < hi:                       # largest size whose ink fits the target width
        mid = (lo + hi + 1) // 2
        _, _, left, right, _, _ = layout(mid)
        if right - left <= ink_width * s:
            lo = mid
        else:
            hi = mid - 1
    font, p_x, left, right, top, bottom = layout(lo)
    ox = (s - (right - left)) / 2 - left
    oy = (s - (bottom - top)) / 2 - top
    d.text((ox, oy), 'J', font=font, fill=INK)
    d.text((ox + p_x, oy), 'P', font=font, fill=INK)
    return im.resize((size, size), Image.BOX)


def main():
    icons = {16: tile(16, 1), 32: tile(32, 1), 48: tile(48, 2)}
    icons[48].save(ROOT / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)],
                   append_images=[icons[16], icons[32]])
    tile(180, 0, ink_width=0.62).save(ROOT / 'apple-touch-icon.png', optimize=True)
    tile(192, 0, ink_width=0.72).save(ROOT / 'favicon-192.png', optimize=True)
    preview = Image.new('RGB', (16 + 32 + 48 + 180 + 50, 190), (238, 238, 238))
    x = 10
    for size in (16, 32, 48):
        preview.paste(icons[size], (x, 10)); x += size + 10
    preview.paste(Image.open(ROOT / 'apple-touch-icon.png'), (x, 5))
    return preview


if __name__ == '__main__':
    import sys
    p = main()
    if len(sys.argv) > 1:
        p.save(sys.argv[1])
    print('wrote favicon.ico, apple-touch-icon.png and favicon-192.png')
