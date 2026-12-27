"""Masters (out/*.wav) -> MP3 for the game and FLAC for release, tagged. python3 encode.py <mp3 dir> <flac dir>"""
import json, sys, glob, subprocess as sp
from concurrent.futures import ThreadPoolExecutor
MP3, FLAC = sys.argv[1:3]
T = json.load(open('tracks.json'))
def go(r):
    n, slug, zh, en, ja, genre = r; w = glob.glob(f'out/{n:02d}-*.wav')[0]
    tags = dict(title=f'{zh} {en}', artist='MYSTIC: Outbreak Command', album_artist='MYSTIC: Outbreak Command', album='夜班電台 Night Shift Radio', track=f'{n}/16', date='2026', genre=genre,
                comment='Composed and rendered by software. Piano samples: Salamander Grand Piano V3 by Alexander Holm, CC BY 3.0')
    meta = [x for k, v in tags.items() for x in ('-metadata', f'{k}={v}')]
    base = ['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-i', 'cover/tag.jpg', '-map', '0:a', '-map', '1:v', '-c:v', 'copy', '-disposition:v', 'attached_pic', '-metadata:s:v', 'title=Cover', '-metadata:s:v', 'comment=Cover (front)', *meta]
    sp.run([*base, '-c:a', 'libmp3lame', '-q:a', '2', '-id3v2_version', '3', f'{MP3}/{n:02d}-{slug}.mp3'], check=True)
    sp.run([*base, '-c:a', 'flac', '-sample_fmt', 's32', '-bits_per_raw_sample', '24', '-compression_level', '8', f'{FLAC}/{n:02d} {en}.flac'.replace(',', '')], check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(go, T))
