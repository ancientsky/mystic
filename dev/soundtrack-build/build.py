import sys, importlib
from concurrent.futures import ProcessPoolExecutor
def go(n):
    from parts import run
    m = importlib.import_module('songs.s' + n); run(m.make())
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: list(ex.map(go, sys.argv[1:]))
