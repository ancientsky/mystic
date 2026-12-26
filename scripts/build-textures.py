#!/usr/bin/env python3
"""Earth textures: retouches one cloud mass and writes the 2K set for the low tier. Needs Pillow and numpy.

  python3 scripts/build-textures.py [--retouch]

The 2K files are resampled from the 8K ones (the star map from its 4K file). `--retouch` was run ONCE on the original
NASA cloud maps: the composite has a storm parked right on the sea south of Taiwan, which at the game's most common
viewpoint read as a flat pale patch. Open-ocean cloud from the same latitudes, 38.5 degrees further east, is blended over it.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

T = Path(__file__).resolve().parent.parent / 'assets' / 'textures'
Image.MAX_IMAGE_PIXELS = None
LON, LAT, RX, RY, SHIFT = 122.7, 20.8, 9.0, 7.6, 38.5      # centre and half-axes of the patch, distance to the donor (degrees)


def retouch(path):
    im = Image.open(path); q = im.quantization
    a = np.asarray(im).astype(np.float32); h, w = a.shape; s = w / 360
    x0, x1 = int((LON - RX + 180) * s), int((LON + RX + 180) * s); y0, y1 = int((90 - LAT - RY) * s), int((90 - LAT + RY) * s)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    r = np.hypot((xx / s - 180 - LON) / RX, (90 - yy / s - LAT) / RY)
    m = np.clip((1 - r) / 0.42, 0, 1); m = m * m * (3 - 2 * m)
    d = int(round(SHIFT * s)); donor = np.minimum(a[y0:y1, x0 + d:x1 + d], 205)      # no second storm by accident
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - m) + donor * m
    Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(path, qtables=q, optimize=True, progressive=bool(im.info.get('progressive')))
    print('retouched', path.name, path.stat().st_size)


def small(src, dst, quality):
    im = Image.open(T / src).resize((2048, 1024), Image.LANCZOS)
    im.save(T / dst, quality=quality, optimize=True, progressive=True); print(dst, (T / dst).stat().st_size)


if '--retouch' in sys.argv:
    for n in ('earth-clouds-4k.jpg', 'earth-clouds-8k.jpg'):
        retouch(T / n)
small('earth-day-8k.jpg', 'earth-day-2k.jpg', 86)
small('earth-lights-8k.jpg', 'earth-lights-2k.jpg', 88)
small('earth-clouds-8k.jpg', 'earth-clouds-2k.jpg', 84)
small('earth-topo-8k.jpg', 'earth-topo-2k.jpg', 88)
small('starmap-4k.jpg', 'starmap-2k.jpg', 84)
