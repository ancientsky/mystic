#!/usr/bin/env python3
"""Builds assets/geo/countries-hi.json: higher-detail (Natural Earth 1:50m) outlines for rendering only.
Usage: build-geo-hi.py <ne_50m_admin_0_countries.geojson>. Each entry {id, known, polys}; `known` = id exists in countries.json."""
import json, sys
known={c['id'] for c in json.load(open('assets/geo/countries.json'))}
d=json.load(open(sys.argv[1])); out=[]
def rnd(r):
    o=[]
    for x,y in r:
        p=[round(x,3),round(y,3)]
        if not o or p!=o[-1]: o.append(p)
    return o
for f in d['features']:
    p=f['properties']
    if p['ADM0_A3']=='ATA': continue
    g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    out.append({'id':p['ADM0_A3'],'known':p['ADM0_A3'] in known,'polys':[[rnd(r) for r in poly] for poly in polys]})
json.dump(out,open('assets/geo/countries-hi.json','w'),separators=(',',':'))
print(len(out),sum(o['known'] for o in out),[o['id'] for o in out if not o['known']][:80], known-{o['id'] for o in out})
