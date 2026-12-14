"""Read archived game inputs. The film uses anonymous projected segments and shapes only."""
import xml.etree.ElementTree as ET
import json
from pathlib import Path

base=Path("evidence")
root=ET.parse(base/"area.osm")
nodes={n.get('id'):((float(n.get('lon'))-34.83674)*94310,(float(n.get('lat'))-32.17627)*110890) for n in root.findall('node')}
ways=[]
for way in root.findall('way'):
    tags={k.get('k'):k.get('v') for k in way.findall('tag')}
    kind='boundary' if way.get('id')=='365951344' else 'building' if 'building' in tags else 'road' if 'highway' in tags else None
    if not kind:continue
    pts=[nodes[n.get('ref')] for n in way.findall('nd')]
    # Same survey basis as the exterior study, keeping east down and north to the right.
    proj=[[round((.9925*n+.122*e+24.89)/1.209-7,2),round((.9925*e-.122*n+33.37)/1.338+5,2)] for e,n in pts]
    ways.append([kind,way.get('id'),proj])

svg=ET.parse(base/'comparison.svg')
def shape(el):
    k=el.tag.split('}')[-1]
    if k=='path':return el.get('d')
    if k=='polygon':return 'M '+el.get('points')+' Z'
    if k=='rect':
        x,y,w,h=[float(el.get(i)) for i in ['x','y','width','height']]
        return f'M{x} {y} h{w} v{h} h{-w} Z'
    if k=='ellipse':
        x,y,a,b=[float(el.get(i)) for i in ['cx','cy','rx','ry']]
        return f'M{x-a} {y} a{a} {b} 0 1 0 {2*a} 0 a{a} {b} 0 1 0 {-2*a} 0'
    raise ValueError(k)
panels=svg.findall('{*}g')
plan=[shape(v) for v in panels[0].findall('{*}path')]
old,new=[[shape(v) for v in p.find('{*}g')] for p in panels]
assert len(plan)==12 and len(ways)>100
(base/'survey.json').write_text(json.dumps(dict(ways=ways,plan=plan,old=old,new=new),separators=(',',':')))
print(len(ways),len(old),len(new))
