#!/usr/bin/env python3
"""Builds compact game geodata from Natural Earth (public domain).
Usage: python3 scripts/build-geo.py <dir-with-ne_*.geojson>
Outputs assets/geo/{countries,cities,airports}.json"""
import json, sys, os
src = sys.argv[1] if len(sys.argv) > 1 else 'scripts/raw'
def rnd(ring): 
    out=[]; last=None
    for x,y in ring:
        p=[round(x,2),round(y,2)]
        if p!=last: out.append(p); last=p
    return out
d=json.load(open(os.path.join(src,'ne_countries.geojson')))
countries=[]
for f in d['features']:
    p=f['properties']
    if p['ADM0_A3']=='ATA': continue
    g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    countries.append({
        'id':p['ADM0_A3'],'en':p['NAME_EN'] or p['NAME'],'zh':p['NAME_ZHT'] or p['NAME'],'ja':p['NAME_JA'] or p['NAME'],
        'pop':int(p['POP_EST']),'gdp':int(p['GDP_MD']),'income':int(p['INCOME_GRP'][0]),
        'continent':p['CONTINENT'],'subregion':p['SUBREGION'],
        'lat':round(p['LABEL_Y'],2),'lon':round(p['LABEL_X'],2),
        'polys':[[rnd(r) for r in poly] for poly in polys]})
countries.sort(key=lambda c:-c['pop'])
json.dump(countries,open('assets/geo/countries.json','w'),ensure_ascii=False,separators=(',',':'))
ids={c['id'] for c in countries}
c=json.load(open(os.path.join(src,'ne_places.geojson')))
cities=[{'name':f['properties']['name'],'c':f['properties']['adm0_a3'],'lat':round(f['properties']['latitude'],2),'lon':round(f['properties']['longitude'],2),'pop':int(f['properties']['pop_max']),'cap':int(f['properties']['adm0cap'] or 0)} for f in c['features'] if f['properties']['adm0_a3'] in ids]
cities.sort(key=lambda x:-x['pop'])
json.dump(cities,open('assets/geo/cities.json','w'),ensure_ascii=False,separators=(',',':'))
a=json.load(open(os.path.join(src,'ne_airports.geojson')))
air=[{'iata':f['properties']['iata_code'],'name':f['properties']['name_en'] or f['properties']['name'],'lat':round(f['geometry']['coordinates'][1],2),'lon':round(f['geometry']['coordinates'][0],2),'scale':f['properties']['natlscale'],'type':f['properties']['type']} for f in a['features'] if f['properties']['type'] in('major','major and military') and f['properties']['iata_code']]
air.sort(key=lambda x:-x['scale'])
json.dump(air,open('assets/geo/airports.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(countries),'countries',len(cities),'cities',len(air),'airports')
