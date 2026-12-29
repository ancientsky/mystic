import sys,importlib; sys.path.insert(0, '.')
import numpy as np
N="C C# D Eb E F F# G Ab A Bb B".split()
for n in range(17,33):
    s=importlib.import_module(f'songs.s{n}').make(); bad={}
    dk=60/s.bpm
    ev=[e for e in s.ev if e[2]*dk>=.45]
    for tr,b,d,m,v,o in ev:
        for tr2,b2,d2,m2,v2,o2 in ev:
            if m2<=m or tr==tr2: continue
            ov=min(b+d,b2+d2)-max(b,b2)
            if ov*dk<.45: continue
            i=m2-m
            if i in(1,13):
                c=s.ch(max(b,b2)); t=lambda q:c and (q-c.r)%12 in c.t+c.c
                if c and t(m) and t(m2) and i==1 and False: continue
                if c and t(m) and t(m2): continue
                k=(int(max(b,b2)//s.meter)+1,c.name if c else '-'); bad.setdefault(k,set()).add(f'{tr}:{N[m%12]}{m//12-1}/{tr2}:{N[m2%12]}{m2//12-1}')
    print(n,len(bad)); [print('   ',k,sorted(v)[:4]) for k,v in list(bad.items())[:14]]
