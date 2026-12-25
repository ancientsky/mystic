#!/usr/bin/env python3
"""Builds assets/geo/taiwan.json (22 counties/cities) from the taiwan-atlas TopoJSON
(MIT redistribution of Ministry of the Interior open data). Usage: build-taiwan-geo.py <counties-10t.json>"""
import json, sys
t=json.load(open(sys.argv[1]))
sc=t['transform']['scale']; tr=t['transform']['translate']
arcs=[]
for a in t['arcs']:
    x=y=0; pts=[]
    for dx,dy in a:
        x+=dx; y+=dy; pts.append((x*sc[0]+tr[0], y*sc[1]+tr[1]))
    arcs.append(pts)
def ring(idx):
    out=[]
    for i in idx:
        a=arcs[i] if i>=0 else arcs[~i][::-1]
        out.extend(a if not out else a[1:])
    return out
def simp(r, tol=0.004):
    out=[r[0]]
    for p in r[1:-1]:
        if abs(p[0]-out[-1][0])+abs(p[1]-out[-1][1])>=tol: out.append(p)
    out.append(r[-1])
    return [[round(x,3),round(y,3)] for x,y in out]
def area(r): return abs(sum(r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1] for i in range(len(r)-1)))/2
obj=t['objects'][list(t['objects'].keys())[0]]
out=[]
for g in obj['geometries']:
    p=g['properties']; polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]
    ps=[]
    for poly in polys:
        rings=[simp(ring(r)) for r in poly]
        if len(rings[0])>=4 and area(rings[0])>2e-5: ps.append(rings)
    out.append({'id':p['COUNTYCODE'],'zh':p['COUNTYNAME'],'en':p['COUNTYENG'],'polys':ps})
json.dump(out,open('assets/geo/taiwan.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),[ (o['id'],o['zh'],o['en'],len(o['polys']),sum(len(r) for q in o['polys'] for r in q)) for o in out])
