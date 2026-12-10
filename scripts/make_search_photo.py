"""Make the square photo that search results and link previews show for the site.

Google puts a small square thumbnail beside a result and takes the preferred one from
the page's metadata (og:image and schema.org primaryImageOfPage in index.html). The
source is the portrait the old site used, img/photo.jpg (2400 x 3000 px). A square of
its full width, from the top edge down, keeps the whole head in frame: the hair stops
about 50 px below the top edge, the chin sits near 2160 px, and the collar fills the
rest. The face is centred to within 2% of the width. No retouching.

Writes img/photo_square.jpg: 1200 x 1200 px, sRGB profile kept, camera EXIF dropped.

  python3 scripts/make_search_photo.py
"""
import pathlib

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'img' / 'photo.jpg'
TARGET = ROOT / 'img' / 'photo_square.jpg'
SIZE = 1200


def main():
    src = Image.open(SOURCE)
    side = src.width                      # the widest square the portrait allows
    square = src.convert('RGB').crop((0, 0, side, side))
    square = square.resize((SIZE, SIZE), Image.LANCZOS)
    square.save(TARGET, quality=86, optimize=True, progressive=True,
                icc_profile=src.info.get('icc_profile'))
    print(f'wrote {TARGET.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
